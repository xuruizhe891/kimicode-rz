import { IAgentScopeContext } from '#/agent/scopeContext/scopeContext';
import { MAIN_AGENT_ID } from '#/session/agentLifecycle/agentLifecycle';
import { IAgentTowerService } from '#/features/tower/tower';
import { ISessionContext } from '#/session/sessionContext/sessionContext';
import { toInputJsonSchema } from '#/tool/input-schema';
import type { ToolExecution } from '#/tool/toolContract';

import {
  newTowerStore,
  runTowerTool,
  TOWER_MAIN_AGENT_ONLY,
  TOWER_MODE_USER_ENABLED_ONLY,
} from '../support';
import DESCRIPTION from './plan.md?raw';
import { ITowerPlanTool, TowerPlanToolInputSchema, type TowerPlanToolInput } from './plan';

export class TowerPlanTool implements ITowerPlanTool {
  declare readonly _serviceBrand: undefined;
  readonly name = 'TowerPlan' as const;
  readonly description: string = DESCRIPTION;
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerPlanToolInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentTowerService private readonly tower: IAgentTowerService,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
  ) {}

  resolveExecution(args: TowerPlanToolInput): ToolExecution {
    if (this.scopeContext.agentId !== MAIN_AGENT_ID) {
      return {
        isError: true,
        output: TOWER_MAIN_AGENT_ONLY,
      };
    }
    return {
      description: `正在规划 ${String(args.missions.length)} 个 tower 任务`,
      approvalRule: this.name,
      execute: () =>
        runTowerTool(async () => {
          if (!this.tower.isActive) {
            return {
              output: TOWER_MODE_USER_ENABLED_ONLY,
              isError: true,
            };
          }
          const store = newTowerStore(this.sessionContext);
          const missions = await store.plan(args.missions);
          const rows = missions.map(
            (m) =>
              `| ${m.id} | ${m.title} | ${m.kind} | ${m.branch} | ${m.worktree} | ${m.scope.join(', ')} |`,
          );
          return {
            output: [
              `已规划 ${String(missions.length)} 个任务:`,
              '',
              '| 编号 | 任务 | 类型 | 分支 | 工作树 | 范围 |',
              '| -- | ------- | ---- | ------ | -------- | ----- |',
              ...rows,
              '',
              '下一步:每个任务用 TowerSpawn 派发一个 worker(worker 会自动获得工作树路径与任务书)。build 任务还需要独立的 reviewer。artifact 任务则要在 TowerMerge 之前,为其关键产物提出请求,由 tower 记录对整个已提交 tip 的验收。survey 任务不需要 reviewer——用零差异的 TowerMerge 关闭。',
            ].join('\n'),
          };
        }),
    };
  }
}

