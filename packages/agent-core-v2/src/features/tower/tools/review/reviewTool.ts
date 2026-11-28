import { IAgentScopeContext } from '#/agent/scopeContext/scopeContext';
import { IAgentToolExecutorService } from '#/agent/toolExecutor/toolExecutor';
import { ISessionEventBus } from '#/app/event/eventBus';
import { IAgentLifecycleService } from '#/session/agentLifecycle/agentLifecycle';
import { ISessionContext } from '#/session/sessionContext/sessionContext';
import { toInputJsonSchema } from '#/tool/input-schema';
import type { ToolExecution } from '#/tool/toolContract';

import { deliverTowerMessage } from '../delivery';
import { callerName, newTowerStore, runTowerTool } from '../support';
import DESCRIPTION from './review.md?raw';
import {
  ITowerReviewTool,
  TowerReviewToolInputSchema,
  type TowerReviewToolInput,
} from './review';

export class TowerReviewTool implements ITowerReviewTool {
  declare readonly _serviceBrand: undefined;
  readonly name = 'TowerReview' as const;
  readonly description: string = DESCRIPTION;
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerReviewToolInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
    @ISessionEventBus private readonly sessionBus: ISessionEventBus,
    @IAgentToolExecutorService private readonly tasks: IAgentToolExecutorService,
    @IAgentLifecycleService private readonly agentLifecycle: IAgentLifecycleService,
  ) {}

  resolveExecution(args: TowerReviewToolInput): ToolExecution {
    return {
      description: `Submitting tower review for ${args.target}: ${args.status}`,
      approvalRule: this.name,
      execute: () =>
        runTowerTool(async () => {
          const store = newTowerStore(this.sessionContext);
          const state = await store.load();
          const caller = callerName(this.scopeContext.agentId, store, state);
          const artifactMission = state.missions.find(
            (mission) =>
              mission.branch === args.target &&
              mission.kind === 'artifact' &&
              mission.status !== 'merged' &&
              mission.status !== 'abandoned',
          );
          const result = await store.submitReview(caller, {
            target: args.target,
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
                `下一步:${args.target} 的产物验收已在确切 tip 上记录——tower 可以按依赖流顺序 TowerMerge 它`,
              );
            } else if (args.status === 'clean' && args.merge === 'merge') {
              lines.push(
                `下一步:${args.target} 仍在等待 reviewer=tower 记录的、与任务匹配的产物验收;仅凭这次评审还不能让该产物可合并`,
              );
            } else if (args.status === 'clean') {
              lines.push(
                `下一步:${args.target} 未获合并批准——产物验收要求 status 为 "clean" 且合并结论为 "merge",由 reviewer=tower 在提交关键产物之后记录`,
              );
            } else {
              lines.push(
                `下一步:${args.target} 尚不能合并——作者必须返工产物,然后 tower 必须在确切 tip 上记录新的产物验收`,
              );
            }
          } else if (args.status === 'clean' && args.merge === 'merge') {
            lines.push(
              `下一步:${args.target} 可合并——tower 可以按依赖流顺序 TowerMerge 它`,
            );
          } else if (args.status === 'clean') {
            lines.push(
              args.merge === 'hold'
                ? `下一步:${args.target} 被最新评审的 "hold" 结论挡住——合并门拒绝它;在后续干净评审以合并结论 "merge" 取代它之前,不要 TowerMerge`
                : `下一步:${args.target} 未获合并批准——"fix-then-merge" 不是批准;合并门要求在 TowerMerge 之前有一份合并结论为 "merge" 的干净评审`,
            );
          } else {
            lines.push(
              `下一步:${args.target} 尚不能合并——合并门要求在确切 tip 上有一份合并结论为 "merge" 的干净评审;作者必须修复并重新送审`,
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

