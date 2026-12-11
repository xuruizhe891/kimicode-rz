import { IAgentScopeContext } from '#/agent/scopeContext/scopeContext';
import { IAgentToolExecutorService } from '#/agent/toolExecutor/toolExecutor';
import { TOWER_NAME } from '#/features/tower/protocol/index';
import { IAgentTowerService } from '#/features/tower/tower';
import { MAIN_AGENT_ID } from '#/session/agentLifecycle/agentLifecycle';
import { ISessionContext } from '#/session/sessionContext/sessionContext';
import { toInputJsonSchema } from '#/tool/input-schema';
import type { ExecutableTool, ToolExecution } from '#/tool/toolContract';

import {
  TowerMergeInputSchema,
  TowerRebaseInputSchema,
  type TowerMergeInput,
  type TowerRebaseInput,
} from '../schemas';
import {
  newTowerStore,
  runningTowerAgentIds,
  runTowerTool,
  TOWER_MAIN_AGENT_ONLY,
} from './support';

export class TowerMergeOp implements ExecutableTool<TowerMergeInput> {
  readonly name = 'TowerMerge' as const;
  readonly description = '把一个 tower 任务分支合并进 base 分支';
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerMergeInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
    @IAgentToolExecutorService private readonly tasks: IAgentToolExecutorService,
    @IAgentTowerService private readonly tower: IAgentTowerService,
  ) {}

  resolveExecution(args: TowerMergeInput): ToolExecution {
    if (this.scopeContext.agentId !== MAIN_AGENT_ID) {
      return {
        isError: true,
        output: TOWER_MAIN_AGENT_ONLY,
      };
    }
    return {
      description: `正在合并 tower 分支:${args.branch}`,
      approvalRule: this.name,
      execute: () =>
        runTowerTool(async () => {
          const store = newTowerStore(this.sessionContext);
          const state = await store.load();
          const merge = () =>
            store.merge(args.branch, { activeAgentIds: () => runningTowerAgentIds(this.tasks) });
          const result = await this.tower.withBranchLease(args.branch, () =>
            args.branch === state.base ? merge() : this.tower.withBranchLease(state.base, merge),
          );
          const {
            status,
            mergeCommit,
            conflictsWith,
            evaluatedBranchTip,
            currentBranchTip,
          } = result;
          if (status === 'advanced') {
            if (result.noop === true) {
              return {
                isError: true,
                output: `SURVEY 未关闭:在任务可以关闭之前,${args.branch} 已从评估的零差异 tip ${evaluatedBranchTip} 前移到 ${currentBranchTip} —— 未执行 git merge,任务也没有被标记为 merged;请重新评估新的 tip`,
              };
            }
            return {
              isError: true,
              output: [
                `部分合并:只合并了 ${args.branch} 中被评估的提交 ${evaluatedBranchTip}(合并提交 ${mergeCommit})。`,
                `${args.branch} 在合并期间前移到 ${currentBranchTip};更新的 tip 与 ${evaluatedBranchTip} 之后的任何提交都未被合并。`,
                '该任务没有被标记为 merged。审阅新的确切 tip 后重试 tower.merge;artifact 任务则需要在该 tip 上重新做产物验收。不要把这次部分合并当作已完成任务的合并。',
              ].join('\n'),
            };
          }
          const after = await store.load();
          const allClosed =
            after.missions.length > 0 &&
            after.missions.every(
              (mission) => mission.status === 'merged' || mission.status === 'abandoned',
            );
          const teardownHint =
            '所有任务现已合并或放弃——可以执行 tower.teardown() 了(分支与 .tower/comms/ 会保留;有未提交改动的工作树受保护)。';
          if (status === 'noop') {
            return {
              output: [
                `${args.branch} 是只读 survey,分支零差异 —— 任务已标记为 merged,不需要 git merge。`,
                allClosed
                  ? teardownHint
                  : '按依赖流顺序继续处理剩余任务。',
              ].join('\n'),
            };
          }
          const lines = [
            `已合并 ${args.branch}(合并提交 ${mergeCommit.slice(0, 7)})`,
            `完整提交:${mergeCommit}`,
          ];
          if (conflictsWith.length > 0) {
            lines.push(
              '',
              '这些未合并的分支改动了相同的文件,现在很可能与 base 冲突:',
              ...conflictsWith.map(
                (conflict) => `- ${conflict.branch}: ${conflict.files.join(', ')}`,
              ),
              '对每个受影响的任务,按随后的结构化拒绝处理:在其 worker 空闲时执行 tower.rebase(或请 worker 在回合中进行变基)。无冲突的变基保留 build 评审绑定;artifact 任务在 tip 移动后则需要重新做产物验收。真正的冲突必须先解决才能再次合并。',
            );
          } else if (allClosed) {
            lines.push(`该任务现已标记为 merged。${teardownHint}`);
          } else {
            lines.push('该任务现已标记为 merged。按依赖流顺序继续处理剩余任务。');
          }
          return { output: lines.join('\n') };
        }),
    };
  }
}

export class TowerRebaseOp implements ExecutableTool<TowerRebaseInput> {
  readonly name = 'TowerRebase' as const;
  readonly description = '把一个 tower 任务分支变基到 base 分支上';
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerRebaseInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
    @IAgentToolExecutorService private readonly tasks: IAgentToolExecutorService,
    @IAgentTowerService private readonly tower: IAgentTowerService,
  ) {}

  resolveExecution(args: TowerRebaseInput): ToolExecution {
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
              output: `未知任务 "${args.mission}" —— 已知:${state.missions.map((candidate) => candidate.id).join(', ') || '(无)'}`,
            };
          }
          const result = await this.tower.withBranchLease(mission.branch, () =>
            store.rebaseMission(TOWER_NAME, mission.id, {
              activeAgentIds: () => runningTowerAgentIds(this.tasks),
            }),
          );
          if (result.status === 'up-to-date') {
            return {
              output: `任务 ${mission.id}(${mission.branch})已与 base "${state.base}" 一致 —— 重试 tower.merge;若它因其他原因被拒绝,该拒绝会说明缺少什么`,
            };
          }
          if (result.status === 'conflict') {
            return {
              output: [
                `把任务 ${mission.id}(${mission.branch})变基到 "${state.base}" 时发生冲突并已中止 —— 该任务已标记为 blocked。`,
                `冲突文件:${result.files?.join(', ') || '(未报告)'}`,
                mission.kind === 'artifact'
                  ? `在后台恢复该 worker(仅当后台任务工具不可用时才用前台),让它在自己的工作树里解决冲突;前移后的 tip 随后需要重新做产物验收。`
                  : `在后台恢复该 worker(仅当后台任务工具不可用时才用前台),让它在自己的工作树里解决冲突并请求新的评审。`,
              ].join('\n'),
            };
          }
          return {
            output: [
              `已将任务 ${mission.id}(${mission.branch})变基到 "${state.base}":${result.fromCommit!.slice(0, 7)} → ${result.toCommit!.slice(0, 7)}。`,
              mission.kind === 'artifact'
                ? '变基前的验收不会延续——让 worker 在变基后的 tip 上用当前报告与 key_artifacts 运行 tower.complete,把该新请求作为整个 tip 的重新产物验收提出,用 tower.review 记录,然后重试 tower.merge。'
                : '变基前的干净评审若合并结论为 "merge",其批准会通过无冲突变基的评审豁免继续有效,包括连续的多个无冲突变基 —— 重试 tower.merge。',
            ].join('\n'),
          };
        }),
    };
  }
}
