import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { textToolContent } from '@moonshot-ai/core/tool/tool-executor';
import type {
  ToolExecuteContext,
  ToolPrepareContext,
  ToolPreparation,
  ToolReturn,
  ToolStoppingContext,
} from '@moonshot-ai/core/tool/types';
import type { AgentContext } from '#/agent/agentContext/agentContext';
import { IAgentLoopService } from '#/agent/loop/loop';
import { ToolsSettled } from '#/agent/loop/turnOps';
import { type ProfileUpdateData } from '#/agent/profile/profile';
import { IAgentScopeContext } from '#/agent/scopeContext/scopeContext';
import { IAgentPermissionModeService } from '#/agent/permissionMode/permissionMode';
import { IAgentToolActivationService } from '#/agent/toolActivation/toolActivation';
import {
  type AgentCoreTool,
  type AgentToolContext,
  type AgentToolFields,
  IAgentToolExecutorService,
} from '#/agent/toolExecutor/toolExecutor';
import {
  stopPreparedTool,
  failedToolReturn,
  syntheticToolFailure,
  textToolReturn,
  timedToolReturn,
  type AgentToolPrepared,
} from '#/agent/toolExecutor/toolPrepared';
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
  tryGit,
  type TowerInboxItem,
  type TowerMission,
  type TowerState,
} from '#/features/tower/protocol/index';
import { IAgentTowerService, TOWER_WORKER_PROFILE } from '#/features/tower/tower';
import { ITowerRateLimitService } from '#/features/tower/towerRateLimit';
import { intersectTowerWorkerToolPolicy } from '#/features/tower/workerProfile';
import { IConfigService } from '#/app/config/config';
import { IEventDispatcher } from '#/state/eventDispatcher';
import { resolveKimiHome } from '#/app/bootstrap/bootstrap';
import { ILogService } from '#/_base/log/log';
import { toInputJsonSchema } from '#/tool/input-schema';
import { IAgentLifecycleService, MAIN_AGENT_ID } from '#/session/agentLifecycle/agentLifecycle';
import { subagentLabels } from '#/session/agentLifecycle/subagentMetadata';
import { ISessionContext } from '#/session/sessionContext/sessionContext';
import {
  resolveSubagentBinding,
  resolveSubagentTimeoutMs,
  wrapSubagentModelError,
} from '#/features/subagent/session/configSection';
import { emitAgentRunSpawned, mirrorAgentRun } from '#/features/subagent/session/mirrorAgentRun';
import { trackSubagentSpawnFailed } from '#/features/subagent/session/secondaryModelTelemetry';
import { ISessionSubagentService } from '#/features/subagent/session/subagent';

import type { SubagentHandle } from '#/features/subagent/tools/agent/agentTool';

import { newTowerStore, runningTowerAgentIds, TOWER_MAIN_AGENT_ONLY, TOWER_MODE_USER_ENABLED_ONLY } from './support';
import { TowerSpawnInputSchema, type TowerSpawnInput } from '../schemas';
import { IProviderCatalogService } from '#/features/providerCatalog/catalog/providerCatalogService';

type SubagentBinding = ReturnType<typeof resolveSubagentBinding>;

const REVIEW_REQUEST_SCAN_LIMIT = 50;
const REVIEW_HISTORY_ROUNDS = 5;
const REVIEW_EXCERPT_MAX_CHARS = 8000;

function stopReasonText(reason: unknown): string {
  if (typeof reason === 'string') return reason;
  if (reason instanceof Error) return reason.message;
  if (reason === undefined || reason === null) return 'Tower agent stopped';
  if (typeof reason === 'object') {
    const message = (reason as { readonly message?: unknown }).message;
    if (typeof message === 'string' && message.length > 0) return message;
    try {
      const json = JSON.stringify(reason);
      if (json !== undefined) return json;
    } catch {
      return 'Tower agent stopped';
    }
  }
  if (typeof reason === 'number' || typeof reason === 'boolean' || typeof reason === 'bigint') {
    return String(reason);
  }
  return 'Tower agent stopped';
}

function truncateSection(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, maxChars)}\n…(truncated)`;
}

function sameToolList(a: readonly string[] | undefined, b: readonly string[] | undefined): boolean {
  if (a === b) return true;
  if (a === undefined || b === undefined) return false;
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

async function reviewExcerpt(store: TowerStore, file: string): Promise<string> {
  const { body } = parseFrontmatter(await readFile(store.abs(file), 'utf8'));
  return truncateSection(body.trim(), REVIEW_EXCERPT_MAX_CHARS);
}

function resolveSpawnBinding(
  config: IConfigService,
  modelCatalog: IProviderCatalogService,
  args: TowerSpawnInput,
  own: { modelAlias: string; thinkingLevel: string },
): SubagentBinding {
  if (args.kind === 'reviewer' && args.model === undefined) {
    return { model: own.modelAlias, thinking: own.thinkingLevel, modelSource: 'inherited' };
  }
  return resolveSubagentBinding(config, modelCatalog, own, args.model);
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

interface TowerSpawnStopContext {
  readonly reason: unknown;
  readonly abandon: (result?: ToolReturn) => void;
}

export interface TowerSpawnPrepared extends AgentToolPrepared {
  stop?: (context: TowerSpawnStopContext) => void;
}

export class TowerSpawnOp implements AgentCoreTool<TowerSpawnInput, TowerSpawnPrepared> {
  readonly name = 'TowerSpawn' as const;
  readonly description = '派发一个 tower worker 或 reviewer agent';
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerSpawnInputSchema);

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
    @IAgentToolExecutorService private readonly tasks: IAgentToolExecutorService,
    @ILogService private readonly log: ILogService,
  ) {
    this.callerAgentId = scopeContext.agentId;
  }

  prepare({ args }: ToolPrepareContext<TowerSpawnInput>): ToolPreparation<TowerSpawnPrepared> {
    if (this.callerAgentId !== MAIN_AGENT_ID) {
      return syntheticToolFailure(TOWER_MAIN_AGENT_ONLY, { approvalRule: this.name });
    }
    return {
      type: 'execute',
      prepared: {
        description: `正在派发 tower ${args.kind} "${args.name}"`,
        approvalRule: this.name,
      },
    };
  }

  stopping(context: ToolStoppingContext<AgentToolFields, TowerSpawnPrepared>): void {
    stopPreparedTool(context);
  }

  private newStore(): TowerStore {
    return newTowerStore(this.sessionContext);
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

  async execute(
    ctx: ToolExecuteContext<TowerSpawnInput, AgentToolContext, AgentToolFields, TowerSpawnPrepared>,
  ): Promise<ToolReturn> {
    const { args, call, signal, taskId, prepared } = ctx;
    const toolCallId = call.id;
    let pendingSpawnAbort: AbortController | undefined;
    try {
      if (!this.tower.isActive) {
        return timedToolReturn(ctx, failedToolReturn(TOWER_MODE_USER_ENABLED_ONLY));
      }
      const store = this.newStore();
      const state = await store.load();

      if (args.name.trim().length === 0 || args.name.trim() !== args.name) {
        return timedToolReturn(ctx, failedToolReturn(`tower agent 名称 "${args.name}" 不能为空,也不能带首尾空白`));
      }

      if (isReservedTowerAgentName(args.name)) {
        return timedToolReturn(ctx, failedToolReturn(`tower agent 名称 "${args.name}" 被 tower 协议保留——请换一个名字`));
      }

      const existing = store.findByName(state, args.name);
      if (existing !== undefined) {
        return timedToolReturn(ctx, failedToolReturn(
          `tower agent "${args.name}" 已注册(agent_id: ${existing.agentId}, kind: ${existing.kind}) —— ` +
          (existing.kind === 'worker'
            ? `请恢复它,不要重复派发:Agent(resume="${existing.agentId}", run_in_background=true, prompt="...") —— 仅当后台任务工具不可用时才用前台`
            : 'reviewer 是一次性的:诊断上一轮,然后用新名字派发新的 reviewer,不要恢复名册里的 agent'),
        ));
      }

      let mission: TowerMission | undefined;
      let reviewTarget: string | undefined;
      if (args.kind === 'worker') {
        const missionId = args.mission_id;
        if (missionId === undefined) {
          return timedToolReturn(ctx, failedToolReturn('worker 派发需要 mission_id'));
        }
        mission = state.missions.find((candidate) => candidate.id === missionId);
        if (mission === undefined) {
          const known = state.missions.map((candidate) => candidate.id).join(', ');
          return timedToolReturn(ctx, failedToolReturn(`未知任务 "${missionId}" —— 已知任务:${known.length > 0 ? known : '(尚未规划任务)'}`));
        }
        if (mission.status === 'merged' || mission.status === 'abandoned') {
          return timedToolReturn(ctx, failedToolReturn(`任务 ${mission.id} 是 ${mission.status} —— 终态任务不能派发 worker;未创建工作树或 agent`));
        }
        const assigned = mission;
        const runningIds = runningTowerAgentIds(this.tasks);
        const busyOwner = state.roster.agents.find((agent) => {
          if (agent.kind !== 'worker' || agent.diedAt !== undefined) return false;
          if (agent.missionId !== assigned.id && agent.worktree !== assigned.worktree) return false;
          if (runningIds.has(agent.agentId)) return true;
          return (
            this.agentLifecycle
              .handleOf(agent.agentId)
              ?.accessor.get(IAgentLoopService).snapshot().state === 'running'
          );
        });
        if (busyOwner !== undefined) {
          return timedToolReturn(ctx, failedToolReturn(
            `任务 ${assigned.id} 已有存活 worker "${busyOwner.name}"(agent_id: ${busyOwner.agentId})在工作树 "${assigned.worktree}" 中运行 —— ` +
            `再派发一个 worker 会在同一工作树里竞争编辑与提交;请用 tower.send({ to: "${busyOwner.name}", ... }) 引导它,` +
            `或在后台恢复它(Agent(resume="${busyOwner.agentId}", run_in_background=true))`,
          ));
        }
      } else {
        reviewTarget = args.review_target;
        if (reviewTarget === undefined) {
          return timedToolReturn(ctx, failedToolReturn('reviewer 派发需要 review_target'));
        }
      }
      const own = this.profile.data();
      if (args.model !== undefined && own.modelAlias === undefined) {
        return timedToolReturn(ctx, failedToolReturn('调用方 agent 没有绑定模型'));
      }
      let binding: SubagentBinding | undefined;
      try {
        binding =
          own.modelAlias === undefined
            ? undefined
            : resolveSpawnBinding(this.config, this.modelCatalog, args, {
                modelAlias: own.modelAlias,
                thinkingLevel: own.thinkingLevel,
              });
      } catch (error) {
        const requester = this.agentLifecycle.handleOf(this.callerAgentId);
        if (requester !== undefined) {
          trackSubagentSpawnFailed(
            requester,
            this.config,
            this.modelCatalog,
            {
              profileName: TOWER_WORKER_PROFILE,
              callerModel: own.modelAlias,
              requestedModel: args.model,
            },
            error,
          );
        }
        return timedToolReturn(ctx, failedToolReturn(error instanceof Error ? error.message : String(error)));
      }

  const notes: string[] = [];
  if (mission !== undefined) {
    try {
      const { branch, worktree } = mission;
      const added = await this.tower.withBranchLease(branch, () =>
        store.addWorktree(worktree, branch, state.base, { signal }),
      );
      if (added.spawnBase !== undefined) {
        await store.updateMission(
          TOWER_NAME,
          mission.id,
          { spawnBase: added.spawnBase },
          { silent: true },
        );
        mission = { ...mission, spawnBase: added.spawnBase };
        notes.push(
          `base 快照:${added.spawnBase.slice(0, 7)} —— base 检出有未提交改动;这些改动已作为该分支的第一个提交提交(检出本身未动)`,
        );
      }
    } catch (error) {
      if (error instanceof TowerProtocolError || signal.aborted) throw error;
      notes.push(
        `工作树设置警告(继续):${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  const reviewMission =
    reviewTarget !== undefined ? resolveMissionByBranch(state, reviewTarget) : undefined;
  const reviewTargetTip =
    reviewTarget === undefined
      ? undefined
      : ((await tryGit(store.repoRoot, ['rev-parse', reviewTarget])) ?? undefined);
  const prompt = await this.buildPrompt(
    args,
    store,
    state,
    mission,
    reviewTarget,
    reviewMission,
    reviewTargetTip,
  );
  const description =
    mission !== undefined
      ? `${mission.id} ${args.name}: ${mission.title}`
      : reviewMission !== undefined
        ? `${reviewMission.id} review: ${reviewTarget ?? ''}`
        : `review ${args.name}: ${reviewTarget ?? ''}`;

  const gate = this.rateLimit.acquire();
  if (!gate.ok) {
    return timedToolReturn(ctx, failedToolReturn(gate.reason));
  }
  let slotHeld = true;
  try {
    const controller = new AbortController();
    let createdContext: AgentContext;
    try {
      createdContext = await this.createWorker(binding);
    } catch (error) {
      return timedToolReturn(ctx, failedToolReturn(`tower 派发失败:${error instanceof Error ? error.message : String(error)}`));
    }
    const createdAgentId = createdContext.agentId;

    try {
      await store.registerSpawnedAgent(
        {
          name: args.name,
          agentId: createdAgentId,
          sessionId: this.sessionContext.sessionId,
          kind: args.kind,
          missionId: mission?.id,
          reviewTarget,
          ...(reviewTargetTip === undefined ? {} : { reviewTargetTip }),
          reviewMissionId: reviewMission?.id,
          worktree: mission?.worktree,
          branch: mission?.branch,
          spawnedAt: new Date().toISOString(),
        },
        mission === undefined ? undefined : { id: mission.id, owner: args.name },
      );
      await store.appendLog(
        TOWER_NAME,
        'spawn',
        {
          name: args.name,
          kind: args.kind,
          agent: createdAgentId,
          mission: mission?.id,
          target: reviewTarget,
          model: binding?.model,
        },
        mission !== undefined
          ? join(MISSIONS_DIR, missionFileName(mission.id, mission.slug))
          : undefined,
      );
    } catch (error) {
      controller.abort(error);
      await this.agentLifecycle.remove(createdContext).catch(() => {});
      await store
        .markAgentDied(
          createdAgentId,
          'failed',
          error instanceof Error ? error.message : String(error),
          this.sessionContext.sessionId,
        )
        .then(
          () => undefined,
          () => undefined,
        );
      throw error;
    }

    let handle: SubagentHandle;
    {
      const abortBeforeStart = (): void => {
        controller.abort(signal.reason);
      };
      if (signal.aborted) abortBeforeStart();
      else signal.addEventListener('abort', abortBeforeStart, { once: true });
      try {
        handle = await this.startWorkerTurn(
          createdContext,
          prompt,
          description,
          toolCallId,
          controller,
          binding,
        );
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        controller.abort(error);
        await store
          .markAgentDied(createdAgentId, 'failed', message, this.sessionContext.sessionId)
          .then(
            () => undefined,
            () => undefined,
          );
        return timedToolReturn(ctx, failedToolReturn(`tower 派发失败:${message}`));
      } finally {
        signal.removeEventListener('abort', abortBeforeStart);
      }
    }
    pendingSpawnAbort = controller;

    const timeoutMs = resolveSubagentTimeoutMs(this.config);
    let timedOut = false;
    let stopReason: string | undefined;
    let forceHandle: ReturnType<typeof setTimeout> | undefined;
    const setFields = (): void => {
      ctx.set({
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
            stopReason = 'Timed out';
            controller.abort(stopReason);
          }, timeoutMs)
        : undefined;
    timeoutHandle?.unref?.();
    prepared.stop = ({ reason, abandon }) => {
      stopReason = stopReasonText(reason);
      controller.abort(reason);
      this.cancelOrphanedWorkerTurns(handle.agentId, stopReason);
      forceHandle = setTimeout(() => {
        setFields();
        abandon(failedToolReturn(stopReason ?? 'Tower agent stopped'));
      }, 5_000);
      forceHandle.unref?.();
    };

    const requestAbort = (): void => {
      controller.abort(signal.reason);
    };
    if (signal.aborted) requestAbort();
    else signal.addEventListener('abort', requestAbort, { once: true });
    const completion = handle.completion.then((outcome) => {
      ctx.write(outcome.result);
      return outcome;
    }).finally(() => {
      signal.removeEventListener('abort', requestAbort);
    });
    const settled = completion.then(
      (outcome): ToolReturn => {
        setFields();
        return timedToolReturn(ctx, textToolReturn(outcome.result));
      },
      async (error: unknown): Promise<ToolReturn> => {
        const status = timedOut ? 'timed_out' : signal.aborted ? 'killed' : 'failed';
        stopReason ??= stopReasonText(error);
        this.cancelOrphanedWorkerTurns(handle.agentId, stopReason);
        setFields();
        await store
          .markAgentDied(handle.agentId, status, stopReason, this.sessionContext.sessionId)
          .then(
            () => undefined,
            () => undefined,
          );
        return timedToolReturn(ctx, failedToolReturn(stopReason));
      },
    );
    void settled.finally(() => {
      this.rateLimit.release();
    });
    slotHeld = false;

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
        : [
            `review_target: ${reviewTarget ?? ''}`,
            ...(reviewTargetTip === undefined ? [] : [`review_tip: ${reviewTargetTip}`]),
          ]),
      ...notes,
      '',
      args.kind === 'worker'
        ? `worker 在后台分离运行;其完成会以通知送达。只有在做决定需要时,才用 tower.inbox.list()/tower.status()。若它终止,先诊断:在恢复任何东西之前,先查清它为何终止(已终止条目的状态/原因、它的任务状态)。仅当原因属瞬时故障(失联、超时、OOM)时,才用 Agent(resume="${handle.agentId}", run_in_background=true, prompt="...") 恢复(仅当后台任务工具不可用时才用前台)或改派它的工作;系统性原因(代码或环境缺陷)须先修复或上报使用者,再做任何恢复。被使用者停止的 worker 永不恢复、不改派、不替换。`
        : 'reviewer 在后台分离运行;其完成会以通知送达。若它终止,先诊断:检查终止状态/原因与任务状态。reviewer 是一次性的 —— 不要恢复它或名册里的其他 agent;诊断之后,只有在任务仍需要时才派发新的 reviewer。被使用者停止的 reviewer 永不替换。',
    ].join('\n');
    ctx.onDetach(() => ({ content: textToolContent(acknowledgement) }));
    ctx.detach(acknowledgement, { content: textToolContent(acknowledgement) });
    try {
      return await settled;
    } finally {
      if (timeoutHandle !== undefined) clearTimeout(timeoutHandle);
      if (forceHandle !== undefined) clearTimeout(forceHandle);
    }
  } finally {
    if (slotHeld) this.rateLimit.release();
  }
    } catch (error) {
      pendingSpawnAbort?.abort(error);
      if (error instanceof TowerProtocolError || error instanceof GitError) {
        return timedToolReturn(ctx, failedToolReturn(error.message));
      }
      throw error;
    }
  }

  private cancelOrphanedWorkerTurns(agentId: string, reason: string): void {
    const child = this.agentLifecycle.handleOf(agentId);
    if (child === undefined) return;
    const loop = child.accessor.get(IAgentLoopService);
    for (const entry of loop.snapshot().queue) {
      const promptId = entry.attributes?.promptId;
      if (promptId === undefined) continue;
      const state = loop.promptSnapshot(promptId)?.state;
      if (state === 'completed' || state === 'failed' || state === 'cancelled' || state === 'blocked') {
        continue;
      }
      loop.cancel({ promptId }, reason);
    }
    loop.cancel(undefined, reason);
  }

  private async createWorker(binding: SubagentBinding | undefined): Promise<AgentContext> {
    try {
      const createdContext = await this.agentLifecycle.create({
        binding: {
          profile: TOWER_WORKER_PROFILE,
          model: binding?.model,
          thinking: binding?.thinking,
        },
        labels: subagentLabels(this.callerAgentId),
      });
      const handle = this.agentLifecycle.handleOf(createdContext.agentId)!;
      const workerLoop = handle.accessor.get(IAgentLoopService);
      const workerData = workerLoop.data();
      const next = intersectTowerWorkerToolPolicy(this.profile.data(), workerData);
      const disallowedTools = next.disallowedTools;
      const changed: ProfileUpdateData = {};
      if (
        next.activeToolNames !== undefined &&
        !sameToolList(next.activeToolNames, workerData.activeToolNames)
      ) {
        changed.activeToolNames = next.activeToolNames;
      }
      if (!sameToolList(disallowedTools, workerData.disallowedTools ?? [])) {
        changed.disallowedTools = disallowedTools;
      }
      if (changed.activeToolNames !== undefined || changed.disallowedTools !== undefined) {
        workerLoop.update(changed);
        if (workerLoop.settledTools() !== undefined && workerLoop.loop.state.status === 'idle') {
          const tools = handle
            .accessor.get(IAgentToolActivationService)
            .activeToolDescriptions();
          workerLoop.loop.seedProfile({ ...workerLoop.loop.state.profile, tools: [...tools] });
          await handle
            .accessor.get(IEventDispatcher)
            .dispatch(new ToolsSettled({ agentId: createdContext.agentId, tools: [...tools] }));
        }
      }
      handle.accessor.get(IAgentPermissionModeService).setMode('auto');
      return createdContext;
    } catch (error) {
      if (binding !== undefined) {
        const requester = this.agentLifecycle.handleOf(this.callerAgentId);
        if (requester !== undefined) {
          trackSubagentSpawnFailed(
            requester,
            this.config,
            this.modelCatalog,
            {
              profileName: TOWER_WORKER_PROFILE,
              callerModel: this.profile.data().modelAlias,
              boundModel: binding.model,
            },
            error,
          );
        }
      }
      throw binding === undefined
        ? error
        : wrapSubagentModelError(error, binding.model, this.profile.data().modelAlias);
    }
  }

  private async startWorkerTurn(
    createdContext: AgentContext,
    prompt: string,
    description: string,
    toolCallId: string,
    controller: AbortController,
    binding: SubagentBinding | undefined,
  ): Promise<SubagentHandle> {
    const requester = this.agentLifecycle.handleOf(this.callerAgentId);
    if (requester === undefined) {
      throw new Error(`调用方 agent "${this.callerAgentId}" 不存在`);
    }
    const agentId = createdContext.agentId;
    const created = this.agentLifecycle.handleOf(agentId)!;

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
    args: TowerSpawnInput,
    store: TowerStore,
    state: TowerState,
    mission: TowerMission | undefined,
    reviewTarget: string | undefined,
    targetMission: TowerMission | undefined,
    reviewTargetTip?: string,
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
      const systemPrompt = await this.readUserSystemPrompt();
      const systemSection =
        systemPrompt === undefined ? '' : `# 使用者长期规则\n\n${systemPrompt}\n\n`;
      if (mission.kind === 'survey') {
        return (
          `你是 "${args.name}",多 agent 工作区里的 tower worker agent,被指派了一个只读的 survey 任务。\n\n` +
          workplace +
          `# 你的任务\n\n${missionText.trim()}\n\n` +
          systemSection +
          `# 只读纪律\n` +
          '- 你的范围标明的是你调查的内容,不是你可以改动的内容。你绝不可以修改、新增或删除仓库里的任何文件,你的分支最终必须是零提交——出现改动文件会让合并检查以只读违规为由拒绝你的任务。\n' +
          '- 你的交付物是知识:用 tower.mission 的 note 记录发现,用 tower.send 把总结发给 tower 与依赖它的 agent,范围之外的发现用 tower.finding 提交(全部在 TowerExec 内)。\n\n' +
          `# 通信协议\n` +
          '- 有疑问就上报,不要猜:若任务在「调查什么」上留有实质疑问,先 tower.send({ to: "tower", subject: "clarify-request", body: 需要落实的内容 }) 再行动——tower 会转达给使用者;你不要直接问使用者。\n\n' +
          `# survey 完成后\n` +
          '1. 调用一次 tower.inbox.list() 把新内容并入你的总结,再用 tower.inbox.ack(...)——收件箱里有未读信息时 tower.complete 会拒绝。\n' +
          '2. 调用 tower.complete({ report: 完整的 survey 结果 })。它会在一个协议流程里记录完成并向 tower 存入 survey-summary——不要用 tower.mission 状态补丁或手工 tower.send 代替。\n' +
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
        '- 所有协议调用都经 TowerExec 工具(`tower.*`)。在范围之外发现了值得注意的事?用 tower.finding 记录它,不要直接修。\n' +
        '- 用 tower.mission 让你的任务保持最新:完成任务项用 task_done,记录决策用 note,受阻时用 blocker。\n' +
        (mission.kind === 'artifact'
          ? '- 有疑问就上报,不要猜:若任务及其 Context 在「交付什么」上留有实质疑问,先 tower.send({ to: "tower", subject: "clarify-request", body: 需要落实的内容 }) 再行动——tower 会转达给使用者;你不要直接问使用者。\n\n'
          : '- 有疑问就上报,不要猜:若任务及其 Context 在「构建什么」上留有实质疑问,先 tower.send({ to: "tower", subject: "clarify-request", body: 需要落实的内容 }) 再行动——tower 会转达给使用者;你不要直接问使用者。\n\n') +
        `# 任务完成后\n` +
        (mission.kind === 'artifact'
          ? '1. 在工作树里用 `git add` + `git commit` 提交验收所需的每个产物,保持在你的范围内。未提交的文件不纳入验收与合并。\n'
          : "1. 在工作树里用 `git add` + `git commit` 提交你的任务改动(只提交源码文件——不含构建产物)。\n") +
        `2. 完成之前,调用一次 tower.inbox.list() 并把新内容并入交付,再用 tower.inbox.ack({ message_ids })——收件箱里有未读信息时 tower.complete 会拒绝。也重读你的任务(tower.mission({ id: "${mission.id}" }) 不带任何补丁字段):tower 可能在中途改动了它的任务项。\n` +
        (mission.kind === 'artifact'
          ? '3. 调用 tower.complete({ report: 你交付了什么、为什么,与任务项逐条对照,key_artifacts: [使用者应检查的关键交付物的已提交路径] })。每个关键路径必须已提交、在当前 tip 存在为文件、且在你的范围内,但清单不必覆盖整个 diff。它会在一个协议流程里记录完成并向 tower 存入 acceptance-request——不要用 tower.mission 状态补丁或手工 tower.send 代替。tower 会提交这些关键产物并说明批准覆盖整个 tip(含附加的已提交文件);不需要独立 reviewer。若你在 tower.complete 之后又有提交,在 tower 请求验收前用更新后的 report 与 key_artifacts 再运行一次——验收绑定到最后一次完成 tip。\n'
          : '3. 调用 tower.complete({ report: 你改了什么、为什么,与任务项逐条对照——reviewer 会把每个任务映射到你的差异 })。它会在一个协议流程里记录完成并向 tower 存入 review-request——不要用 tower.mission 状态补丁或手工 tower.send 代替。\n') +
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
      `# 完成后——tower.review(TowerExec 内)是唯一必须的协议步骤\n` +
      `1. 用 tower.review(TowerExec 内)提交你的结论:target(字符串:"${target}")、reviewed_tip(字符串:你审计的确切 \`git rev-parse ${target}\` 提交 SHA${reviewTargetTip === undefined ? '' : `;派发时为 ${reviewTargetTip}`})、status("clean" | "p1-Nitems" | "p2-Nitems")、merge("merge" | "fix-then-merge" | "hold")、findings(字符串——## Findings 的 Markdown 正文,不是数组;干净时传 "None")、checks(可选的已核验清单项 string[])、decision(字符串——## Decision 的 Markdown 正文)。提交前重新运行 \`git rev-parse ${target}\`:若评审期间分支已前移,检查到新 tip 的增量并把新 SHA 作为 reviewed_tip 传入,或用 tower.send 向 tower 报告,而不是给未评审的 tip 盖章——省略 reviewed_tip 会绑定你派发时的 tip,分支一旦移动即拒绝。` +
      (targetMission?.kind === 'artifact'
        ? '这次独立审查仅供参考:它不能替代由 reviewer=tower 在确切分支 tip 上记录的产物验收。'
        : '只有在确切分支 tip 上的干净评审且合并结论为 "merge",tower 才能合并。') +
      '标准的评审结果通知会自动存入——不要再发一次手工 tower.send。\n' +
      '2. 提交 status "clean" 之前,等待你启动的所有后台验证进程结束并确认其退出结果——后台任务仍在运行时 tower.review 拒绝 "clean"。然后以结构化的审查总结收尾。' +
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
        ? '之前已有一个 worker 在此分支上运行过 —— 从它的工作继续,不要从头开始;处理下面最新的使用者反馈,不要重新开启它已经解决的议题。'
        : '之前已有一个 worker 在此分支上运行过 —— 从它的工作继续,不要从头开始;处理下面的评审结论,不要重新开启它已经解决的议题。',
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
          ? "## 前一个 worker 给 tower 的 acceptance-request"
          : "## 前一个 worker 给 tower 的 review-request",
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
        `## Round ${String(review.round)} by ${review.reviewer}: ${review.status}, merge verdict "${review.merge}"`,
        await reviewExcerpt(store, review.file),
      );
    }
    return `${parts.join('\n\n')}\n\n`;
  }
}
