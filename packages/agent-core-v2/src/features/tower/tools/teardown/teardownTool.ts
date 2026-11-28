import { IAgentScopeContext } from '#/agent/scopeContext/scopeContext';
import { IAgentToolExecutorService } from '#/agent/toolExecutor/toolExecutor';
import { ISessionManager } from '#/app/sessionManager/sessionManager';
import { TowerProtocolError } from '#/features/tower/protocol/index';
import { MAIN_AGENT_ID } from '#/session/agentLifecycle/agentLifecycle';
import { ISessionContext } from '#/session/sessionContext/sessionContext';
import { toInputJsonSchema } from '#/tool/input-schema';
import type { ToolExecution } from '#/tool/toolContract';

import { newTowerStore, runTowerTool, TOWER_MAIN_AGENT_ONLY } from '../support';
import DESCRIPTION from './teardown.md?raw';
import {
  ITowerTeardownTool,
  TowerTeardownToolInputSchema,
  type TowerTeardownToolInput,
} from './teardown';

export class TowerTeardownTool implements ITowerTeardownTool {
  declare readonly _serviceBrand: undefined;
  readonly name = 'TowerTeardown' as const;
  readonly description: string = DESCRIPTION;
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerTeardownToolInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @ISessionManager private readonly sessions: ISessionManager,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
    @IAgentToolExecutorService private readonly tasks: IAgentToolExecutorService,
  ) {}

  resolveExecution(args: TowerTeardownToolInput): ToolExecution {
    if (this.scopeContext.agentId !== MAIN_AGENT_ID) {
      return {
        isError: true,
        output: TOWER_MAIN_AGENT_ONLY,
      };
    }
    return {
      description: `正在拆除 tower 工作区${args.dry_run === true ? '(试运行)' : args.force === true ? '(强制)' : ''}`,
      approvalRule: this.name,
      execute: () =>
        runTowerTool(async () => {
          const store = newTowerStore(this.sessionContext);
          const priorOwner = await store.load().then(
            (state) => state.sessionId,
            () => undefined,
          );
          if (
            priorOwner !== undefined &&
            priorOwner !== this.sessionContext.sessionId &&
            this.sessions.get(priorOwner) !== undefined
          ) {
            throw new TowerProtocolError(
              `tower 工作区归一个活跃会话所有(${priorOwner})——拆除它会破坏那个会话的集群。请从该会话执行 TowerTeardown,或先关闭它`,
            );
          }
          const liveAgentIds = new Set(
            this.tasks.handlers()
              .map((handler) => {
                const task = handler.snapshot().fields.task;
                return task?.kind === 'agent' ? task.agentId : undefined;
              })
              .filter((agentId): agentId is string => agentId !== undefined),
          );
          const report = await store.teardown({
            force: args.force,
            exclude: args.exclude,
            dryRun: args.dry_run,
            liveAgentIds,
          });
          return {
            output: [
              args.dry_run === true
                ? 'tower 拆除(试运行——未改动任何东西):'
                : 'tower 拆除:',
              ...report.map((line) => `- ${line}`),
              '',
              'tower 模式仍然生效——下一个目标从 TowerInit 开始,使用者可以用 /tower off 关闭该模式。.tower/comms/(状态、收件箱、发现、评审、活动日志)作为审计痕迹保留——只有确有把握时才手工删除它',
            ].join('\n'),
          };
        }),
    };
  }
}
