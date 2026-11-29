import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { AgentContext } from '#/agent/agentContext/agentContext';
import { IAgentLoopService } from '#/agent/loop/loop';
import { IAgentScopeContext } from '#/agent/scopeContext/scopeContext';
import { IAgentPermissionModeService } from '#/agent/permissionMode/permissionMode';
import {
  GitError,
  MISSIONS_DIR,
  TOWER_NAME,
  TowerProtocolError,
  TowerStore,
  WORKTREES_DIR,
  isReservedTowerAgentName,
  missionFileName,
  parseFrontmatter,
  resolveMissionByBranch,
  type TowerInboxItem,
  type TowerMission,
  type TowerState,
} from '#/features/tower/protocol/index';
import { IAgentTowerService, TOWER_WORKER_PROFILE } from '#/features/tower/tower';
import { ITowerRateLimitService } from '#/features/tower/towerRateLimit';
import { IConfigService } from '#/app/config/config';
import { resolveKimiHome } from '#/app/bootstrap/bootstrap';
import { ILogService } from '#/_base/log/log';
import { toInputJsonSchema } from '#/tool/input-schema';
import {
  type ExecutableToolContext,
  type ExecutableToolResult,
  type ToolExecution,
} from '#/tool/toolContract';
import { IAgentLifecycleService, MAIN_AGENT_ID } from '#/session/agentLifecycle/agentLifecycle';
import { subagentLabels } from '#/session/agentLifecycle/subagentMetadata';
import { ISessionContext } from '#/session/sessionContext/sessionContext';
import {
  resolveSubagentBinding,
  resolveSubagentThinking,
  resolveSubagentTimeoutMs,
  wrapSubagentModelError,
} from '#/session/subagent/configSection';
import { emitAgentRunSpawned, mirrorAgentRun } from '#/session/subagent/mirrorAgentRun';
import { ISessionSubagentService } from '#/session/subagent/subagent';

import type { SubagentHandle } from '#/agent/tools/agent/agentTool';

import { newTowerStore, TOWER_MAIN_AGENT_ONLY, TOWER_MODE_USER_ENABLED_ONLY } from '../support';
import { ITowerSpawnTool, TowerSpawnToolInputSchema, type TowerSpawnToolInput } from './spawn';
import DESCRIPTION from './spawn.md?raw';
import { IProviderCatalogService } from '#/provider-catalog/providerCatalogService';

type SubagentBinding = ReturnType<typeof resolveSubagentBinding>;

const TOWER_SPAWN_PARAMETERS = toInputJsonSchema(TowerSpawnToolInputSchema);
const REVIEW_REQUEST_SCAN_LIMIT = 50;
const REVIEW_HISTORY_ROUNDS = 5;
const REVIEW_EXCERPT_MAX_CHARS = 8000;

function truncateSection(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, maxChars)}\n…(已截断)`;
}

async function reviewExcerpt(store: TowerStore, file: string): Promise<string> {
  const { body } = parseFrontmatter(await readFile(store.abs(file), 'utf8'));
  return truncateSection(body.trim(), REVIEW_EXCERPT_MAX_CHARS);
}

function resolveSpawnBinding(
  config: IConfigService,
  args: TowerSpawnToolInput,
  own: { modelAlias: string; thinkingLevel: string },
): SubagentBinding {
  if (args.kind === 'reviewer' && args.model === undefined) {
    return { model: own.modelAlias, thinking: own.thinkingLevel, modelSource: 'inherited' };
  }
  return resolveSubagentBinding(config, own, args.model);
}

async function findCompletionReport(
  store: TowerStore,
  author: string,
  subject: 'review-request' | 'acceptance-request' = 'review-request',
): Promise<TowerInboxItem | undefined> {
  return (await store.readInbox(TOWER_NAME, REVIEW_REQUEST_SCAN_LIMIT)).find(
    (item) => item.from === author && item.subject.startsWith(subject),
  );
}

export class TowerSpawnTool implements ITowerSpawnTool {
  declare readonly _serviceBrand: undefined;
  readonly name = 'TowerSpawn' as const;

  get description(): string {
    return DESCRIPTION;
  }

  get parameters(): Record<string, unknown> {
    return TOWER_SPAWN_PARAMETERS;
  }

  private readonly callerAgentId: string;

  constructor(
    @IAgentTowerService private readonly tower: IAgentTowerService,
    @ITowerRateLimitService private readonly rateLimit: ITowerRateLimitService,
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentScopeContext scopeContext: IAgentScopeContext,
    @IAgentLifecycleService private readonly agentLifecycle: IAgentLifecycleService,
    @ISessionSubagentService private readonly subagents: ISessionSubagentService,
    @IAgentLoopService private readonly profile: IAgentLoopService,
    @IConfigService private readonly config: IConfigService,
    @IProviderCatalogService private readonly modelCatalog: IProviderCatalogService,
    @ILogService private readonly log: ILogService,
  ) {
    this.callerAgentId = scopeContext.agentId;
  }

  private async readUserSystemPrompt(): Promise<string | undefined> {
    const path = join(resolveKimiHome(), 'SYSTEM.md');
    try {
      const raw = await readFile(path, 'utf8');
      const trimmed = raw.trim();
      if (trimmed.length === 0) {
        this.log.warn(`TOWER SYSTEM.md 内容为空,worker 任务书退回纯基线:${path}`);
        return undefined;
      }
      return trimmed;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return undefined;
      }
      this.log.warn(`TOWER SYSTEM.md 读取失败,worker 任务书退回纯基线:${path}`, error);
      return undefined;
    }
  }

  resolveExecution(args: TowerSpawnToolInput): ToolExecution {
    if (this.callerAgentId !== MAIN_AGENT_ID) {
      return {
        isError: true,
        output: TOWER_MAIN_AGENT_ONLY,
      };
    }
    let stop: ((context: {
      readonly reason: unknown;
      readonly abandon: (result?: ExecutableToolResult) => void;
    }) => void) | undefined;
    return {
      description: `正在派发 tower ${args.kind} "${args.name}"`,
      approvalRule: this.name,
      stopping: (context) => stop?.(context),
      execute: (ctx) => this.execution(args, ctx, (next) => {
        stop = next;
      }),
    };
  }

  private newStore(): TowerStore {
    return newTowerStore(this.sessionContext);
  }

  private async execution(
    args: TowerSpawnToolInput,
    ctx: ExecutableToolContext,
    setStop: (stop: (context: {
      readonly reason: unknown;
      readonly abandon: (result?: ExecutableToolResult) => void;
    }) => void) => void,
  ): Promise<ExecutableToolResult> {
    const { toolCallId, signal, taskId = toolCallId, write, set, detach, onDetach } = ctx;
    let pendingSpawnAbort: AbortController | undefined;
    try {
      if (!this.tower.isActive) {
        return {
          output: TOWER_MODE_USER_ENABLED_ONLY,
          isError: true,
        };
      }
      const store = this.newStore();
      const state = await store.load();

      if (args.name.trim().length === 0 || args.name.trim() !== args.name) {
        return {
          output: `tower agent 名称 "${args.name}" 不能为空,也不能带首尾空白`,
          isError: true,
        };
      }

      if (isReservedTowerAgentName(args.name)) {
        return {
          output: `tower agent 名称 "${args.name}" 被 tower 协议保留——请换一个名字`,
          isError: true,
        };
      }

      const existing = store.findByName(state, args.name);
      if (existing !== undefined) {
        return {
          output:
            `tower agent "${args.name}" 已注册(agent_id: ${existing.agentId},kind: ${existing.kind}) —— ` +
            (existing.kind === 'worker'
              ? `改为恢复它而不是派发重复体:Agent(resume="${existing.agentId}", run_in_background=true, prompt="...") ——只有后台任务工具不可用时才退回前台`
              : 'reviewer 是一次性的:排查上一轮,然后用新名字派发一个新 reviewer,不要恢复名册里的 agent'),
          isError: true,
        };
      }

      let mission: TowerMission | undefined;
      let reviewTarget: string | undefined;
      if (args.kind === 'worker') {
        const missionId = args.mission_id;
        if (missionId === undefined) {
          return { output: '派发 worker 必须提供 mission_id', isError: true };
        }
        mission = state.missions.find((candidate) => candidate.id === missionId);
        if (mission === undefined) {
          const known = state.missions.map((candidate) => candidate.id).join(', ');
          return {
            output: `未知任务 "${missionId}"——已知任务:${known.length > 0 ? known : '(尚无已规划任务)'}`,
            isError: true,
          };
        }
        if (mission.status === 'merged' || mission.status === 'abandoned') {
          return {
            output: `任务 ${mission.id} 状态为 ${mission.status}——终态任务不能派发 worker;未创建工作树与 agent`,
            isError: true,
          };
        }
      } else {
        reviewTarget = args.review_target;
        if (reviewTarget === undefined) {
          return { output: '派发 reviewer 必须提供 review_target', isError: true };
        }
      }
      const leaseBranch = mission?.branch ?? reviewTarget;
      if (leaseBranch === undefined) {
        throw new TowerProtocolError('tower 派发无法解析分支租用');
      }

      const own = this.profile.data();
      if (args.model !== undefined && own.modelAlias === undefined) {
        return { output: '调用方 agent 未绑定模型', isError: true };
      }
      let binding: SubagentBinding | undefined;
      try {
        binding =
          own.modelAlias === undefined
            ? undefined
            : resolveSpawnBinding(this.config, args, {
                modelAlias: own.modelAlias,
                thinkingLevel: own.thinkingLevel,
              });
      } catch (error) {
        return {
          output: error instanceof Error ? error.message : String(error),
          isError: true,
        };
      }

      return await this.tower.withBranchLease(leaseBranch, async () => {
        const notes: string[] = [];
        if (mission !== undefined) {
          try {
            const added = await store.addWorktree(mission.worktree, mission.branch, state.base);
            if (added.spawnBase !== undefined) {
              await store.updateMission(
                TOWER_NAME,
                mission.id,
                { spawnBase: added.spawnBase },
                { silent: true },
              );
              mission = { ...mission, spawnBase: added.spawnBase };
              notes.push(
                `base 快照:${added.spawnBase.slice(0, 7)} —— base 检出当时有未提交改动;它们已作为该分支的第一个提交被提交(检出本身未被改动)`,
              );
            }
          } catch (error) {
            if (error instanceof TowerProtocolError) throw error;
            notes.push(
              `工作树设置警告(继续执行):${error instanceof Error ? error.message : String(error)}`,
            );
          }
        }

        const reviewMission =
          reviewTarget !== undefined ? resolveMissionByBranch(state, reviewTarget) : undefined;
        const prompt = await this.buildPrompt(
          args,
          store,
          state,
          mission,
          reviewTarget,
          reviewMission,
        );
        const description =
          mission !== undefined
            ? `${mission.id} ${args.name}: ${mission.title}`
            : reviewMission !== undefined
              ? `${reviewMission.id} 评审: ${reviewTarget ?? ''}`
              : `评审 ${args.name}: ${reviewTarget ?? ''}`;

        const gate = this.rateLimit.acquire();
        if (!gate.ok) {
          return { output: gate.reason, isError: true };
        }
        let slotHeld = true;
        try {
          const controller = new AbortController();
          const abortBeforeStart = (): void => {
            controller.abort(signal.reason);
          };
          if (signal.aborted) abortBeforeStart();
          else signal.addEventListener('abort', abortBeforeStart, { once: true });
          let handle: SubagentHandle;
          try {
            handle = await this.launch(prompt, description, toolCallId, controller, binding);
          } catch (error) {
            return {
              output: `tower 派发失败:${error instanceof Error ? error.message : String(error)}`,
              isError: true,
            };
          } finally {
            signal.removeEventListener('abort', abortBeforeStart);
          }
          pendingSpawnAbort = controller;

          const timeoutMs = resolveSubagentTimeoutMs(this.config);
          let timedOut = false;
          let stopReason: string | undefined;
          let forceHandle: ReturnType<typeof setTimeout> | undefined;
          const setFields = (): void => {
            set?.({
              task: {
                kind: 'agent',
                description,
                agentId: handle.agentId,
                subagentType: handle.profileName,
                parentToolCallId: toolCallId,
                model: handle.model,
                thinkingEffort: handle.thinkingEffort,
                timeoutMs,
                timedOut: timedOut || undefined,
                stopReason,
              },
            });
          };
          setFields();
          const timeoutHandle =
            timeoutMs > 0
              ? setTimeout(() => {
                  timedOut = true;
                  stopReason = '超时';
                  controller.abort(stopReason);
                }, timeoutMs)
              : undefined;
          timeoutHandle?.unref?.();
          setStop(({ reason, abandon }) => {
            stopReason = typeof reason === 'string' ? reason : reason instanceof Error ? reason.message : undefined;
            controller.abort(reason);
            forceHandle = setTimeout(() => {
              setFields();
              abandon({ output: stopReason ?? 'tower agent 已停止', isError: true });
            }, 5_000);
            forceHandle.unref?.();
          });

          let terminal: {
            readonly status: 'completed' | 'failed' | 'timed_out' | 'killed';
            readonly stopReason?: string;
          } | undefined;
          const requestAbort = (): void => {
            controller.abort(signal.reason);
          };
          if (signal.aborted) requestAbort();
          else signal.addEventListener('abort', requestAbort, { once: true });
          const completion = handle.completion.then((outcome) => {
            write?.(outcome.result);
            return outcome;
          }).finally(() => {
            signal.removeEventListener('abort', requestAbort);
          });
          const settled = completion.then(
            (outcome): ExecutableToolResult => {
              terminal = { status: 'completed' };
              setFields();
              return { output: outcome.result };
            },
            (error: unknown): ExecutableToolResult => {
              const status = timedOut ? 'timed_out' : signal.aborted ? 'killed' : 'failed';
              stopReason ??= error instanceof Error ? error.message : String(error);
              terminal = { status, stopReason };
              setFields();
              return { output: stopReason, isError: true };
            },
          );
          void settled.finally(() => {
            this.rateLimit.release();
          });
          slotHeld = false;

          await store.registerSpawnedAgent(
            {
              name: args.name,
              agentId: handle.agentId,
              sessionId: this.sessionContext.sessionId,
              kind: args.kind,
              missionId: mission?.id,
              reviewTarget,
              reviewMissionId: reviewMission?.id,
              worktree: mission?.worktree,
              branch: mission?.branch,
              spawnedAt: new Date().toISOString(),
            },
            mission === undefined ? undefined : { id: mission.id, owner: args.name },
          );
          if (terminal !== undefined && terminal.status !== 'completed') {
            await store.markAgentDied(
              handle.agentId,
              terminal.status,
              terminal.stopReason,
              this.sessionContext.sessionId,
            );
          }
          await store.appendLog(
            TOWER_NAME,
            'spawn',
            {
              name: args.name,
              kind: args.kind,
              agent: handle.agentId,
              mission: mission?.id,
              target: reviewTarget,
              model: binding?.model,
            },
            mission !== undefined
              ? join(MISSIONS_DIR, missionFileName(mission.id, mission.slug))
              : undefined,
          );

          const acknowledgement = [
            `name: ${args.name}`,
            `kind: ${args.kind}`,
            `agent_id: ${handle.agentId}`,
            `task_id: ${taskId}`,
            'status: running',
            ...(binding !== undefined ? [`model: ${binding.model}`] : []),
            ...(mission !== undefined
              ? [
                  `mission: ${mission.id} — ${mission.title}`,
                  `branch: ${mission.branch}`,
                  `worktree: ${store.abs(join(WORKTREES_DIR, mission.worktree))}`,
                ]
              : [`review_target: ${reviewTarget ?? ''}`]),
            ...notes,
            '',
            args.kind === 'worker'
              ? `worker 在后台分离运行;它的完成会以通知送达。只在需要做决策时才用 TowerInbox/TowerStatus。若它终止,先排查终止原因(它的终止状态与原因、任务状态),仅对瞬时原因(失联、超时、OOM)恢复或改派它的工作;系统性原因(代码或环境缺陷)要先修复或上报给使用者。恢复用 Agent(resume="${handle.agentId}", run_in_background=true, prompt="...")(只有后台任务工具不可用时才用前台)。被使用者停止的 worker 属于有意终止:直接问使用者是否需要恢复或改派,不猜测意图、不自行恢复、改派或替换。`
              : 'reviewer 在后台分离运行;它的完成会以通知送达。若它终止,先排查终止状态与原因、任务状态。reviewer 是一次性的——不要恢复它或另一个名册 agent;排查之后,只有任务仍需要时才派发一个新的 reviewer。被使用者停止的 reviewer 属于有意终止:直接问使用者是否需要重新派发,不猜测意图、不自行替换。',
          ].join('\n');
          onDetach?.(() => ({ content: [{ type: 'text', text: acknowledgement }] }));
          detach?.(acknowledgement);
          try {
            return await settled;
          } finally {
            if (timeoutHandle !== undefined) clearTimeout(timeoutHandle);
            if (forceHandle !== undefined) clearTimeout(forceHandle);
          }
        } finally {
          if (slotHeld) this.rateLimit.release();
        }
      });
    } catch (error) {
      pendingSpawnAbort?.abort(error);
      if (error instanceof TowerProtocolError || error instanceof GitError) {
        return { output: error.message, isError: true };
      }
      throw error;
    }
  }

  private async launch(
    prompt: string,
    description: string,
    toolCallId: string,
    controller: AbortController,
    binding: SubagentBinding | undefined,
  ): Promise<SubagentHandle> {
    const requester = this.agentLifecycle.handleOf(this.callerAgentId);
    if (requester === undefined) {
      throw new Error(`Caller agent "${this.callerAgentId}" does not exist`);
    }

    let createdContext: AgentContext;
    try {
      const model = binding === undefined ? undefined : this.modelCatalog.get(binding.model);
      createdContext = await this.agentLifecycle.create({
        binding: {
          profile: TOWER_WORKER_PROFILE,
          model: binding?.model,
          thinking: resolveSubagentThinking(this.config, model, binding?.thinking),
        },
        labels: subagentLabels(this.callerAgentId),
      });
    } catch (error) {
      throw binding === undefined
        ? error
        : wrapSubagentModelError(error, binding.model, this.profile.data().modelAlias);
    }
    const created = this.agentLifecycle.handleOf(createdContext.agentId)!;
    created.accessor.get(IAgentPermissionModeService).setMode('auto');
    const agentId = createdContext.agentId;

    emitAgentRunSpawned(requester, agentId, {
      profileName: TOWER_WORKER_PROFILE,
      parentToolCallId: toolCallId,
      description,
      runInBackground: true,
      model: binding?.model,
      modelSource: binding?.modelSource,
    });

    const run = await this.subagents.run(
      createdContext,
      { kind: 'prompt', prompt },
      { signal: controller.signal },
    );
    const mirrored = mirrorAgentRun(requester, run, {
      profileName: TOWER_WORKER_PROFILE,
      prompt,
      signal: controller.signal,
      cancel: (reason) => {
        controller.abort(reason);
      },
    });
    const completion = mirrored.then((r) => ({ result: r.summary, usage: r.usage }));
    void completion.catch(() => {});
    return {
      agentId,
      profileName: TOWER_WORKER_PROFILE,
      model: binding?.model,
      thinkingEffort: created.accessor.get(IAgentLoopService).getEffectiveThinkingLevel(),
      completion,
    };
  }

  private async buildPrompt(
    args: TowerSpawnToolInput,
    store: TowerStore,
    state: TowerState,
    mission: TowerMission | undefined,
    reviewTarget: string | undefined,
    targetMission: TowerMission | undefined,
  ): Promise<string> {
    const extra =
      args.instructions !== undefined && args.instructions.trim().length > 0
        ? `\n\n# tower 的附加指令\n${args.instructions.trim()}`
        : '';
    if (mission !== undefined) {
      const missionText = await readFile(
        store.abs(join(MISSIONS_DIR, missionFileName(mission.id, mission.slug))),
        'utf8',
      );
      const worktreeAbs = store.abs(join(WORKTREES_DIR, mission.worktree));
      const systemPrompt = await this.readUserSystemPrompt();
      const systemSection =
        systemPrompt === undefined ? '' : `# 使用者长期规则\n\n${systemPrompt}\n\n`;
      const workplace =
        `# 你的工作场所\n` +
        `- 你的私有 git 工作树:${worktreeAbs}\n` +
        `- 你的分支:${mission.branch}(base:${state.base})\n` +
        (mission.spawnBase !== undefined
          ? `- 你的分支起始于快照提交 ${mission.spawnBase.slice(0, 7)}:base 检出的未提交改动(WIP),在派发时被采集,供你在其上构建。该提交是你的基础——绝不恢复、改写或把它当作你自己的工作;你自己的提交叠在它之上。\n`
          : '') +
        `- 你的工作目录是主检出,不是你的工作树——请显式指定工作树:每个 Read/Write/Edit/Grep/Glob 路径必须是绝对路径且位于 ${worktreeAbs} 之下,每条 Bash 命令必须先 \`cd ${worktreeAbs}\`。你的改动属于你自己的工作树;若某个任务确实需要写到它之外,那是 tower 需要判断的范围问题,不是权限障碍——读取不受限制,协调需要时你可以读主检出(${store.repoRoot})或另一个 agent 的工作树。\n` +
        (mission.kind === 'survey'
          ? `- 范围——你调查的内容(只读;不预留范围):${mission.scope.join(', ')}\n\n`
          : `- 范围——你唯一可以改动的文件:${mission.scope.join(', ')}\n\n`);
      if (mission.kind === 'survey') {
        return (
          `你是 "${args.name}",多 agent 工作区里的 tower worker agent,被指派了一个只读的 survey 任务。\n\n` +
          workplace +
          `# 你的任务\n\n${missionText.trim()}\n\n` +
          systemSection +
          `# 只读纪律\n` +
          '- 你的范围标明的是你调查的内容,不是你可以改动的内容。你绝不可以修改、新增或删除仓库里的任何文件,你的分支最终必须是零提交——出现改动文件会让合并检查以只读违规为由拒绝你的任务。\n' +
          '- 你的交付物是知识:用 TowerMission 记录发现,用 TowerSend 把总结发给 tower 与依赖它的 agent,范围之外的发现用 TowerFinding 提交。\n\n' +
          `# 通信协议\n` +
          '- 有疑问就上报,不要猜:若任务在"调查什么"上留有实质疑问,先 TowerSend(to="tower", subject="clarify-request", body=需要落实的内容)再行动——tower 会转达给使用者;你不要直接问使用者。\n\n' +
          `# survey 完成后\n` +
          '1. 调用一次 TowerInbox,把新内容并入你的总结——收件箱里有未读信息时 TowerComplete 会拒绝。\n' +
          '2. 调用 TowerComplete(report=完整的 survey 结果)。它会在一个协议流程里记录完成并向 tower 存入 survey-summary——不要用 TowerMission 状态补丁或手工 TowerSend 代替。\n' +
          '3. 以结构化的最终总结收尾:覆盖了哪些内容、带 file:line 引用的关键事实、未决问题。' +
          extra
        );
      }
      const historySection = await this.workerHistorySection(store, mission, args.name);
      return (
        `你是 "${args.name}",多 agent 工作区里的 tower worker agent。\n\n` +
        workplace +
        `# 你的任务\n\n${missionText.trim()}\n\n` +
        systemSection +
        historySection +
        `# 通信协议\n` +
        '- 在范围之外发现了值得注意的事?用 TowerFinding 记录它,不要直接修。\n' +
        '- 用 TowerMission 让你的任务保持最新:完成任务项用 task_done,记录决策用 note,受阻时用 blocker。\n' +
        (mission.kind === 'artifact'
          ? '- 有疑问就上报,不要猜:若任务及其 Context 在"交付什么"上留有实质疑问,先 TowerSend(to="tower", subject="clarify-request", body=需要落实的内容)再行动——tower 会转达给使用者;你不要直接问使用者。\n\n'
          : '- 有疑问就上报,不要猜:若任务及其 Context 在"构建什么"上留有实质疑问,先 TowerSend(to="tower", subject="clarify-request", body=需要落实的内容)再行动——tower 会转达给使用者;你不要直接问使用者。\n\n') +
        `# 任务完成后\n` +
        (mission.kind === 'artifact'
          ? '1. 在工作树里用 `git add` + `git commit` 提交验收所需的每个产物,保持在你的范围内。未提交的文件不纳入验收与合并。\n'
          : "1. 在工作树里用 `git add` + `git commit` 提交你的任务改动(只提交源码文件——不含构建产物)。\n") +
        `2. 完成之前,调用一次 TowerInbox 并把新内容并入交付——收件箱里有未读信息时 TowerComplete 会拒绝。也重读你的任务(TowerMission(id="${mission.id}") 不带任何补丁字段):tower 可能在中途改动了它的任务项。\n` +
        (mission.kind === 'artifact'
          ? '3. 调用 TowerComplete(report=你交付了什么、为什么,与任务项逐条对照,key_artifacts=[使用者应检查的关键交付物的已提交路径])。每个关键路径必须已提交、在当前 tip 存在为文件、且在你的范围内,但清单不必覆盖整个 diff。它会在一个协议流程里记录完成并向 tower 存入 acceptance-request——不要用 TowerMission 状态补丁或手工 TowerSend 代替。tower 会提交这些关键产物并说明批准覆盖整个 tip(含附加的已提交文件);不需要独立 reviewer。若你在 TowerComplete 之后又有提交,在 tower 请求验收前用更新后的 report 与 key_artifacts 再运行一次——验收绑定到最后一次完成 tip。\n'
          : '3. 调用 TowerComplete(report=你改了什么、为什么,与任务项逐条对照——reviewer 会把每个任务映射到你的差异)。它会在一个协议流程里记录完成并向 tower 存入 review-request——不要用 TowerMission 状态补丁或手工 TowerSend 代替。\n') +
        (mission.kind === 'artifact'
          ? '4. 以结构化的最终总结收尾:关键产物路径、关键决策、后续跟进事项。'
          : '4. 以结构化的最终总结收尾:改动的文件、关键决策、后续跟进事项。') +
        extra
      );
    }
    const target = reviewTarget ?? '';
    const author = targetMission?.owner;
    const reviewBase =
      targetMission !== undefined ? await store.diffBase(state, targetMission) : state.base;
    const missionSection =
      targetMission !== undefined
        ? `# 受审任务——请按这个意图核对差异,不只看代码质量\n\n${(
            await readFile(
              store.abs(join(MISSIONS_DIR, missionFileName(targetMission.id, targetMission.slug))),
              'utf8',
            )
          ).trim()}\n\n`
        : '';
    const completionReport =
      author !== undefined
        ? await findCompletionReport(
            store,
            author,
            targetMission?.kind === 'artifact' ? 'acceptance-request' : 'review-request',
          )
        : undefined;
    const selfReportSection =
      completionReport !== undefined
        ? `# 作者自己的陈述(他给 tower 的 ${targetMission?.kind === 'artifact' ? 'acceptance-request' : 'review-request'})\n${completionReport.body.trim()}\n\n`
        : '';
    const historySection = await this.reviewHistorySection(store, target);
    const checklist =
      targetMission !== undefined
        ? '1. 意图——差异是否交付了上面这个任务?把每个任务映射到改动上;代码质量再好,若答错了需求或悄悄丢了一个任务项,那是发现,不是通过。\n2. 安全\n3. 数据完整性\n4. 性能\n5. 错误处理\n6. 代码质量\n\n'
        : '1. 安全\n2. 数据完整性\n3. 性能\n4. 错误处理\n5. 代码质量\n\n';
    return (
      `你是 "${args.name}",多 agent 工作区里的 tower reviewer agent。\n\n` +
      `# 你的指派\n` +
      `对照 base "${reviewBase}" 审查分支 "${target}"。\n` +
      `- 在主检出(${store.repoRoot})里只读工作:\`git diff ${reviewBase}...${target}\`、\`git log ${reviewBase}..${target}\`,并按需读文件。\n` +
      '- 不要修改任何代码。\n\n' +
      missionSection +
      selfReportSection +
      historySection +
      `# 审查检查表(按优先级排列)\n` +
      checklist +
      `# 完成后——TowerReview 是唯一必须的协议步骤\n` +
      (targetMission?.kind === 'artifact'
        ? `1. 用 TowerReview 提交你的结论:{ target: "${target}", status: "clean" | "p1-Nitems" | "p2-Nitems", merge: "merge" | "fix-then-merge" | "hold", findings, checks, decision }。这次独立审查仅供参考:它不能替代由 reviewer=tower 在确切分支 tip 上记录的产物验收。标准的评审结果通知会自动存入——不要再发一次手工 TowerSend。\n`
        : `1. 用 TowerReview 提交你的结论:{ target: "${target}", status: "clean" | "p1-Nitems" | "p2-Nitems", merge: "merge" | "fix-then-merge" | "hold", findings, checks, decision }。只有在确切分支 tip 上的干净评审且合并结论为 "merge",tower 才能合并。标准的评审结果通知会自动存入——不要再发一次手工 TowerSend。\n`) +
      '然后以结构化的审查总结收尾。' +
      extra
    );
  }

  private async workerHistorySection(
    store: TowerStore,
    mission: TowerMission,
    agentName: string,
  ): Promise<string> {
    const latest = await store.latestReview(mission.branch);
    const predecessor =
      mission.owner !== undefined && mission.owner !== agentName ? mission.owner : undefined;
    const completionReport =
      predecessor !== undefined
        ? await findCompletionReport(
            store,
            predecessor,
            mission.kind === 'artifact' ? 'acceptance-request' : 'review-request',
          )
        : undefined;
    if (latest === undefined && completionReport === undefined) return '';
    const parts = [
      '# 本分支上的前序工作',
      mission.kind === 'artifact'
        ? '此前已有 worker 在这个分支上工作过——从它的工作继续,不要从头开始;处理下面最新的使用者反馈,不要重开它已定的事项。'
        : '此前已有 worker 在这个分支上工作过——从它的工作继续,不要从头开始;处理下面的评审结论,不要重开它已定的事项。',
    ];
    if (latest !== undefined) {
      parts.push(
        mission.kind === 'artifact'
          ? `## 最新反馈——第 ${String(latest.round)} 轮,来自 ${latest.reviewer}:${latest.status},合并结论 "${latest.merge}"`
          : `## 最新评审——第 ${String(latest.round)} 轮,来自 ${latest.reviewer}:${latest.status},合并结论 "${latest.merge}"`,
        await reviewExcerpt(store, latest.file),
      );
    }
    if (completionReport !== undefined) {
      parts.push(
        mission.kind === 'artifact'
          ? '## 前一个 worker 给 tower 的 acceptance-request'
          : '## 前一个 worker 给 tower 的 review-request',
        truncateSection(completionReport.body.trim(), REVIEW_EXCERPT_MAX_CHARS),
      );
    }
    return `${parts.join('\n\n')}\n\n`;
  }

  private async reviewHistorySection(store: TowerStore, target: string): Promise<string> {
    const reviews = await store.reviewsFor(target);
    if (reviews.length === 0) return '';
    const recent = reviews.slice(-REVIEW_HISTORY_ROUNDS);
    const omitted = reviews.length - recent.length;
    const parts = [
      '# 本分支上的评审历史',
      '本分支此前已有评审轮次——对着当前 tip 复核它们的发现,不要重复报告;只报告仍能复现的部分。',
    ];
    if (omitted > 0) {
      parts.push(
        `(省略了 ${String(omitted)} 个较早轮次——完整记录在 .tower/comms/reviews/ 里。)`,
      );
    }
    for (const review of recent) {
      parts.push(
        `## 第 ${String(review.round)} 轮,来自 ${review.reviewer}:${review.status},合并结论 "${review.merge}"`,
        await reviewExcerpt(store, review.file),
      );
    }
    return `${parts.join('\n\n')}\n\n`;
  }
}
