import type { PromptOrigin } from '#/agent/contextMemory/types';
import { IAgentLoopService } from '#/agent/loop/loop';
import { IAgentScopeContext } from '#/agent/scopeContext/scopeContext';
import { agentTaskInfo } from '#/agent/task/handler';
import { IAgentToolExecutorService } from '#/agent/toolExecutor/toolExecutor';
import { ISessionEventBus } from '#/app/event/eventBus';
import { BROADCAST_NAME, TOWER_NAME, TowerProtocolError } from '#/features/tower/protocol/index';
import type { TowerSendResult, TowerState } from '#/features/tower/protocol/index';
import { TowerInboxSent } from '#/features/tower/towerOps';
import { IAgentLifecycleService } from '#/session/agentLifecycle/agentLifecycle';
import { ISessionContext } from '#/session/sessionContext/sessionContext';
import { toInputJsonSchema } from '#/tool/input-schema';
import type { ExecutableTool, ToolExecution } from '#/tool/toolContract';

import {
  TowerCompleteInputSchema,
  TowerReviewInputSchema,
  TowerSendInputSchema,
  type TowerCompleteInput,
  type TowerReviewInput,
  type TowerSendInput,
} from '../schemas';
import { callerName, newTowerStore, runningTowerAgentIds, runTowerTool } from './support';

const STEER_SUBJECT_PREVIEW_MAX = 120;

interface TowerDeliveryServices {
  readonly sessionBus: ISessionEventBus | undefined;
  readonly toolExecutor: IAgentToolExecutorService | undefined;
  readonly agentLifecycle: IAgentLifecycleService;
  readonly state: TowerState;
}

function deliverTowerMessage(
  services: TowerDeliveryServices,
  sent: TowerSendResult,
): string {
  const { item } = sent;
  if (
    services.sessionBus !== undefined &&
    item.from !== TOWER_NAME &&
    (item.to === TOWER_NAME || item.to === BROADCAST_NAME)
  ) {
    services.sessionBus.publish(
      new TowerInboxSent({
        from: item.from,
        to: item.to,
        subject: item.subject,
        messageId: item.messageId,
        file: item.file,
        sentAt: item.sentAt,
        missionId: sent.missionId,
      }),
    );
  }
  const entry =
    item.to === TOWER_NAME || item.to === BROADCAST_NAME
      ? undefined
      : services.state.roster.agents.find((agent) => agent.name === item.to);
  const undelivered =
    item.from === TOWER_NAME &&
    entry !== undefined &&
    services.toolExecutor !== undefined &&
    !runningTowerAgentIds(services.toolExecutor).has(entry.agentId);
  const note = undelivered
    ? `\n提示:${item.to} 在本会话中没有正在运行的任务——信息会留在其收件箱中,直到你用 Agent(resume="${entry.agentId}", run_in_background=true, prompt="...") 投递它`
    : '';
  return `${steerIntoRunningAgent(services, sent)}${note}`;
}

function steerIntoRunningAgent(
  services: TowerDeliveryServices,
  sent: TowerSendResult,
): string {
  const { item } = sent;
  if (item.to === TOWER_NAME || item.to === BROADCAST_NAME) return '';
  const entry = services.state.roster.agents.find((agent) => agent.name === item.to);
  if (entry === undefined) return '';
  try {
    const handle = services.agentLifecycle.handleOf(entry.agentId);
    if (handle === undefined) return '';
    const loop = handle.accessor.get(IAgentLoopService);
    if (loop.snapshot().state !== 'running') return '';
    const subject =
      item.subject.length > STEER_SUBJECT_PREVIEW_MAX
        ? `${item.subject.slice(0, STEER_SUBJECT_PREVIEW_MAX)}…`
        : item.subject;
    loop.notify({
      message: {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `[tower 收件箱] 来自 ${item.from} 的新消息:"${subject}" —— 立即用 tower.inbox.list()(经 TowerExec)读取,并在继续之前处理它。`,
          },
        ],
        origin: { kind: 'injection', variant: 'tower_inbox_steer' } as PromptOrigin,
      },
    });
    return `\n提示:${item.to} 正处于回合中——消息已引导进它正在运行的回合;它会在下一个步骤边界看到该指令。`;
  } catch {
    return '';
  }
}

export class TowerSendOp implements ExecutableTool<TowerSendInput> {
  readonly name = 'TowerSend' as const;
  readonly description = '发送一条 tower 收件箱信息';
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerSendInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
    @ISessionEventBus private readonly sessionBus: ISessionEventBus,
    @IAgentToolExecutorService private readonly tasks: IAgentToolExecutorService,
    @IAgentLifecycleService private readonly agentLifecycle: IAgentLifecycleService,
  ) {}

  resolveExecution(args: TowerSendInput): ToolExecution {
    return {
      description: `正在向 ${args.to} 发送 tower 信息:${args.subject}`,
      approvalRule: this.name,
      execute: () =>
        runTowerTool(async () => {
          const store = newTowerStore(this.sessionContext);
          const resolved = await store.resolveMessagingCaller(
            await store.loadOrRecover(),
            this.scopeContext.agentId,
          );
          const caller = resolved.caller;
          const to = args.to.trim();
          const sent = await store.sendDetailed(caller, {
            to,
            subject: args.subject,
            body: args.body,
            scope: args.scope,
            action: args.action,
            consentRef: args.consent_ref,
          });
          const delivery = deliverTowerMessage(
            {
              sessionBus: this.sessionBus,
              toolExecutor: this.tasks,
              agentLifecycle: this.agentLifecycle,
              state: resolved.state,
            },
            sent,
          );
          const lines = [`信息已发送给 ${args.to}\n文件:${sent.item.file}${delivery}`];
          if (resolved.placeholder === true) {
            lines.push(
              `提示:tower 状态在丢失后曾被恢复,因此你的名册条目被重建为占位名 "${caller}" —— 你原来的名字与任务指派已不存在;恢复状态的 recoveredAt 标记会提醒 tower 向使用者报告历史丢失`,
            );
          }
          if (sent.activityLogError !== undefined) {
            lines.push(`活动日志错误:${sent.activityLogError}`);
          }
          return {
            output: lines.join('\n'),
            isError: sent.activityLogError === undefined ? undefined : true,
          };
        }),
    };
  }
}

export class TowerReviewOp implements ExecutableTool<TowerReviewInput> {
  readonly name = 'TowerReview' as const;
  readonly description = '提交 tower 分支评审或产物验收';
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerReviewInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
    @ISessionEventBus private readonly sessionBus: ISessionEventBus,
    @IAgentToolExecutorService private readonly tasks: IAgentToolExecutorService,
    @IAgentLifecycleService private readonly agentLifecycle: IAgentLifecycleService,
  ) {}

  resolveExecution(args: TowerReviewInput): ToolExecution {
    return {
      description: `正在为 ${args.target} 提交 tower 评审:${args.status}`,
      approvalRule: this.name,
      execute: () =>
        runTowerTool(async () => {
          const store = newTowerStore(this.sessionContext);
          const state = await store.load();
          const caller = callerName(this.scopeContext.agentId, store, state);
          if (caller !== TOWER_NAME && args.status === 'clean') {
            const pending = this.tasks.handlers().flatMap((handler) => {
              const snapshot = handler.snapshot();
              if (snapshot.status !== 'running' && snapshot.status !== 'stopping') return [];
              if (snapshot.fields.task === undefined) return [];
              const info = agentTaskInfo(handler);
              if (info.kind !== 'process' && info.kind !== 'agent') return [];
              const detail = (info.kind === 'process' ? info.command : info.description)
                .replaceAll(/\s+/g, ' ')
                .slice(0, 120);
              return [`${info.taskId}: ${detail}`];
            });
            if (pending.length > 0) {
              throw new TowerProtocolError(
                `无法为 "${args.target}" 提交干净评审:仍有 ${String(pending.length)} 个后台任务在运行(${pending.join('; ')}) —— 等待验证任务结束(WaitFor / TaskOutput)并确认其退出码,或停止不再需要的任务(TaskStop),然后重试 tower.review`,
              );
            }
          }
          const artifactMission = state.missions.find(
            (mission) =>
              mission.branch === args.target &&
              mission.kind === 'artifact' &&
              mission.status !== 'merged' &&
              mission.status !== 'abandoned',
          );
          const result = await store.submitReview(caller, {
            target: args.target,
            reviewedTip: args.reviewed_tip,
            status: args.status,
            merge: args.merge,
            findings: args.findings,
            checks: args.checks,
            decision: args.decision,
            acceptanceTip: args.acceptance_tip,
          });
          const delivery = result.storedMessages
            .map((message) =>
              deliverTowerMessage(
                {
                  sessionBus: this.sessionBus,
                  toolExecutor: this.tasks,
                  agentLifecycle: this.agentLifecycle,
                  state,
                },
                message,
              ),
            )
            .join('');
          const notified = result.storedMessages.map((message) => message.item.to);
          const lines = [
            `评审已提交:${result.review.file}`,
            `已通知:${notified.length > 0 ? notified.join(', ') : '(无)'}`,
          ];
          if (result.notificationError !== undefined) {
            lines.push(`通知错误:${result.notificationError}`);
          }
          if (result.activityLogError !== undefined) {
            lines.push(`活动日志错误:${result.activityLogError}`);
          }
          if (artifactMission !== undefined) {
            if (
              args.status === 'clean' &&
              args.merge === 'merge' &&
              caller === 'tower' &&
              result.review.mission === artifactMission.id
            ) {
              lines.push(
                `下一步:${args.target} 的产物验收已记录在确切的 tip 上 —— tower 可按依赖流顺序对其执行 tower.merge。`,
              );
            } else if (args.status === 'clean' && args.merge === 'merge') {
              lines.push(
                `下一步:${args.target} 仍在等待 reviewer=tower 记录的、与任务匹配的产物验收;仅凭本次评审不会让产物进入可合并状态。`,
              );
            } else if (args.status === 'clean') {
              lines.push(
                `下一步:${args.target} 未获合并批准 —— 产物验收要求状态 "clean"、合并结论 "merge",并由 reviewer=tower 在展示关键产物之后记录。`,
              );
            } else {
              lines.push(
                `下一步:${args.target} 尚不可合并 —— 作者必须返工产物,然后由 tower 在确切的 tip 上记录新的产物验收。`,
              );
            }
          } else if (args.status === 'clean' && args.merge === 'merge') {
            lines.push(
              `下一步:${args.target} 已可合并 —— tower 可按依赖流顺序对其执行 tower.merge。`,
            );
          } else if (args.status === 'clean') {
            lines.push(
              args.merge === 'hold'
                ? `下一步:${args.target} 被最近评审的 "hold" 结论阻止 —— 合并检查会拒绝它;在后续带合并结论 "merge" 的干净评审取代它之前,不要执行 tower.merge。`
                : `下一步:${args.target} 未获合并批准 —— "fix-then-merge" 不是批准;合并检查要求先有合并结论为 "merge" 的干净评审,才能执行 tower.merge。`,
            );
          } else {
            lines.push(
              `下一步:${args.target} 尚不可合并 —— 合并检查要求在该确切 tip 上有合并结论为 "merge" 的干净评审;作者必须修复并重新评审。`,
            );
          }
          if (delivery.length > 0) lines.push(delivery);
          return {
            output: lines.join('\n'),
            isError:
              result.notificationError === undefined && result.activityLogError === undefined
                ? undefined
                : true,
          };
        }),
    };
  }
}

export class TowerCompleteOp implements ExecutableTool<TowerCompleteInput> {
  readonly name = 'TowerComplete' as const;
  readonly description = '完成一个 tower 任务并存入其通知';
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerCompleteInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
    @ISessionEventBus private readonly sessionBus: ISessionEventBus,
    @IAgentToolExecutorService private readonly tasks: IAgentToolExecutorService,
    @IAgentLifecycleService private readonly agentLifecycle: IAgentLifecycleService,
  ) {}

  resolveExecution(args: TowerCompleteInput): ToolExecution {
    return {
      description: '正在完成 tower 任务并存入其通知',
      approvalRule: this.name,
      execute: () =>
        runTowerTool(async () => {
          const store = newTowerStore(this.sessionContext);
          const resolved = await store.resolveMessagingCaller(
            await store.loadOrRecover(),
            this.scopeContext.agentId,
          );
          const result = await store.complete(
            resolved.caller,
            args.report.trim(),
            args.key_artifacts,
          );
          const delivery =
            result.message !== undefined
              ? deliverTowerMessage(
                  {
                    sessionBus: this.sessionBus,
                    toolExecutor: this.tasks,
                    agentLifecycle: this.agentLifecycle,
                    state: resolved.state,
                  },
                  result.message,
                )
              : '';
          const lines: string[] = [];
          if (result.mission === undefined) {
            lines.push(
              `tower 状态在 ${result.recoveredAt ?? '未知时间'} 因丢失而恢复 —— 你的任务记录已不存在,因此没有任何任务被标记为完成,也不会假装完成`,
            );
            if (result.message !== undefined) {
              lines.push(
                `你的报告仍作为 ${result.message.item.subject} 消息送达 tower:${result.message.item.file}`,
                result.notificationCreated
                  ? '通知:已存入一次'
                  : '通知:复用了已存的消息;没有写入重复消息',
              );
            }
          } else {
            lines.push(`任务 ${result.mission.id} 已持久化为 ${result.mission.status}`);
            if (result.message !== undefined) {
              lines.push(
                `${result.message.item.subject} 通知:${result.message.item.file}`,
                result.notificationCreated
                  ? '通知:已存入一次'
                  : '通知:复用了已存的消息;没有写入重复消息',
              );
            }
          }
          if (result.notificationError !== undefined) {
            lines.push(`通知错误:${result.notificationError}`);
          }
          if (result.activityLogError !== undefined) {
            lines.push(`活动日志错误:${result.activityLogError}`);
          }
          if (delivery.length > 0) lines.push(delivery);
          return {
            output: lines.join('\n'),
            isError:
              result.notificationError === undefined && result.activityLogError === undefined
                ? undefined
                : true,
          };
        }),
    };
  }
}
