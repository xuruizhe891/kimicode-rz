import { IAgentScopeContext } from '#/agent/scopeContext/scopeContext';
import { IAgentToolExecutorService } from '#/agent/toolExecutor/toolExecutor';
import { ISessionEventBus } from '#/app/event/eventBus';
import { IAgentLifecycleService } from '#/session/agentLifecycle/agentLifecycle';
import { ISessionContext } from '#/session/sessionContext/sessionContext';
import { toInputJsonSchema } from '#/tool/input-schema';
import type { ToolExecution } from '#/tool/toolContract';

import { deliverTowerMessage } from '../delivery';
import { newTowerStore, runTowerTool } from '../support';
import DESCRIPTION from './complete.md?raw';
import {
  ITowerCompleteTool,
  TowerCompleteToolInputSchema,
  type TowerCompleteToolInput,
} from './complete';

export class TowerCompleteTool implements ITowerCompleteTool {
  declare readonly _serviceBrand: undefined;
  readonly name = 'TowerComplete' as const;
  readonly description: string = DESCRIPTION;
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerCompleteToolInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
    @ISessionEventBus private readonly sessionBus: ISessionEventBus,
    @IAgentToolExecutorService private readonly tasks: IAgentToolExecutorService,
    @IAgentLifecycleService private readonly agentLifecycle: IAgentLifecycleService,
  ) {}

  resolveExecution(args: TowerCompleteToolInput): ToolExecution {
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
              `tower 状态在 ${result.recoveredAt ?? '某个未知时刻'} 经丢失后被恢复——你的任务记录已消失,所以没有任何任务被标记为完成,也没有任何东西假装它完成了`,
            );
            if (result.message !== undefined) {
              lines.push(
                `你的报告仍以 ${result.message.item.subject} 消息送达 tower:${result.message.item.file}`,
                result.notificationCreated
                  ? '通知:已存入一次'
                  : '通知:复用了已存入的消息;没有写入重复消息',
              );
            }
          } else {
            lines.push(`任务 ${result.mission.id} 已持久化为 ${result.mission.status}`);
            if (result.message !== undefined) {
              lines.push(
                `${result.message.item.subject} 通知:${result.message.item.file}`,
                result.notificationCreated
                  ? '通知:已存入一次'
                  : '通知:复用了已存入的消息;没有写入重复消息',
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
