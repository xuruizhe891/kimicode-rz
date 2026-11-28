import { IAgentScopeContext } from '#/agent/scopeContext/scopeContext';
import { IAgentToolExecutorService } from '#/agent/toolExecutor/toolExecutor';
import { IAgentTowerService } from '#/features/tower/tower';
import { MAIN_AGENT_ID } from '#/session/agentLifecycle/agentLifecycle';
import { ISessionContext } from '#/session/sessionContext/sessionContext';
import { toInputJsonSchema } from '#/tool/input-schema';
import type { ToolExecution } from '#/tool/toolContract';

import { TOWER_NAME } from '#/features/tower/protocol/index';
import { newTowerStore, runTowerTool, TOWER_MAIN_AGENT_ONLY } from '../support';
import DESCRIPTION from './rebase.md?raw';
import { ITowerRebaseTool, TowerRebaseToolInputSchema, type TowerRebaseToolInput } from './rebase';

export class TowerRebaseTool implements ITowerRebaseTool {
  declare readonly _serviceBrand: undefined;
  readonly name = 'TowerRebase' as const;
  readonly description: string = DESCRIPTION;
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerRebaseToolInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
    @IAgentToolExecutorService private readonly tasks: IAgentToolExecutorService,
    @IAgentTowerService private readonly tower: IAgentTowerService,
  ) {}

  resolveExecution(args: TowerRebaseToolInput): ToolExecution {
    if (this.scopeContext.agentId !== MAIN_AGENT_ID) {
      return {
        isError: true,
        output: TOWER_MAIN_AGENT_ONLY,
      };
    }
    return {
      description: `正在把 tower 任务变基到 base:${args.mission}`,
      approvalRule: this.name,
      execute: () =>
        runTowerTool(async () => {
          const store = newTowerStore(this.sessionContext);
          const state = await store.load();
          const mission = state.missions.find((candidate) => candidate.id === args.mission.trim());
          if (mission === undefined) {
            return {
              isError: true,
              output: `未知任务 "${args.mission}"——已知:${state.missions.map((candidate) => candidate.id).join(', ') || '(无)'}`,
            };
          }
          const result = await this.tower.withBranchLease(mission.branch, () =>
            store.rebaseMission(TOWER_NAME, mission.id, {
              activeAgentIds: () => this.activeAgentIds(),
            }),
          );
          if (result.status === 'up-to-date') {
            return {
              output: `任务 ${mission.id}(${mission.branch})已是最新(base "${state.base}")——重试 TowerMerge;若因其他原因被拒,该拒绝会告诉你缺什么`,
            };
          }
          if (result.status === 'conflict') {
            return {
              output: [
                `任务 ${mission.id}(${mission.branch})变基到 "${state.base}" 时冲突并已中止——任务标记为 blocked。`,
                `冲突文件:${result.files?.join(', ') || '(未报告)'}`,
                mission.kind === 'artifact'
                  ? `在后台恢复 worker(只有后台任务工具不可用时才用前台),让它在自己的工作树里解决冲突;移动后的 tip 需要重新做产物验收。`
                  : `在后台恢复 worker(只有后台任务工具不可用时才用前台),让它在自己的工作树里解决冲突并请求重新评审。`,
              ].join('\n'),
            };
          }
          return {
            output: [
              `已把任务 ${mission.id}(${mission.branch})变基到 "${state.base}":${result.fromCommit!.slice(0, 7)} → ${result.toCommit!.slice(0, 7)}。`,
              mission.kind === 'artifact'
                ? '变基前的验收不继承——让 worker 在变基后的 tip 上用当前报告与 key_artifacts 运行 TowerComplete,把该新请求作为整个 tip 的重新产物验收提出,用 TowerReview 记录,然后重试 TowerMerge。'
                : '变基前的评审保留其确切 tip 绑定,但合并批准仍需要干净的评审且合并结论为 "merge"——重试 TowerMerge。',
            ].join('\n'),
          };
        }),
    };
  }

  private activeAgentIds(): ReadonlySet<string> {
    return new Set(
      this.tasks.handlers().flatMap((handler) => {
        const task = handler.snapshot().fields.task;
        return task?.kind === 'agent' && task.agentId !== undefined ? [task.agentId] : [];
      }),
    );
  }
}
