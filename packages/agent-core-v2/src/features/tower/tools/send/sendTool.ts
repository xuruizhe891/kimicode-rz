import { IAgentScopeContext } from '#/agent/scopeContext/scopeContext';
import { IAgentToolExecutorService } from '#/agent/toolExecutor/toolExecutor';
import { ISessionEventBus } from '#/app/event/eventBus';
import { IAgentLifecycleService } from '#/session/agentLifecycle/agentLifecycle';
import { ISessionContext } from '#/session/sessionContext/sessionContext';
import { toInputJsonSchema } from '#/tool/input-schema';
import type { ToolExecution } from '#/tool/toolContract';

import { deliverTowerMessage } from '../delivery';
import { newTowerStore, runTowerTool } from '../support';
import DESCRIPTION from './send.md?raw';
import { ITowerSendTool, TowerSendToolInputSchema, type TowerSendToolInput } from './send';

export class TowerSendTool implements ITowerSendTool {
  declare readonly _serviceBrand: undefined;
  readonly name = 'TowerSend' as const;
  readonly description: string = DESCRIPTION;
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerSendToolInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
    @ISessionEventBus private readonly sessionBus: ISessionEventBus,
    @IAgentToolExecutorService private readonly tasks: IAgentToolExecutorService,
    @IAgentLifecycleService private readonly agentLifecycle: IAgentLifecycleService,
  ) {}

  resolveExecution(args: TowerSendToolInput): ToolExecution {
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
              `注意:tower 状态在一次丢失后被恢复,你的名册条目被重建为占位符 "${caller}"——你原来的名字与任务指派已消失;恢复状态的 recoveredAt 标记会提醒 tower 把这次历史丢失报告给使用者`,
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

