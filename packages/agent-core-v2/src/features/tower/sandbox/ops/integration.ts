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
                output: `SURVEY NOT CLOSED: ${args.branch} advanced from the evaluated zero-diff tip ${evaluatedBranchTip} to ${currentBranchTip} before the mission could be closed — no git merge was performed and the mission was not marked merged; re-evaluate the new tip`,
              };
            }
            return {
              isError: true,
              output: [
                `PARTIAL MERGE: only the evaluated commit ${evaluatedBranchTip} of ${args.branch} was merged (merge commit ${mergeCommit}).`,
                `${args.branch} advanced during the merge to ${currentBranchTip}; that newer tip and any commits after ${evaluatedBranchTip} were NOT merged.`,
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
                `${args.branch} is a read-only survey with a zero-diff branch — mission marked merged, no git merge needed.`,
                allClosed
                  ? teardownHint
                  : '按依赖流顺序继续处理剩余任务。',
              ].join('\n'),
            };
          }
          const lines = [
            `merged ${args.branch} (merge commit ${mergeCommit.slice(0, 7)})`,
            `full commit: ${mergeCommit}`,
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
              output: `unknown mission "${args.mission}" — known: ${state.missions.map((candidate) => candidate.id).join(', ') || '(none)'}`,
            };
          }
          const result = await this.tower.withBranchLease(mission.branch, () =>
            store.rebaseMission(TOWER_NAME, mission.id, {
              activeAgentIds: () => runningTowerAgentIds(this.tasks),
            }),
          );
          if (result.status === 'up-to-date') {
            return {
              output: `mission ${mission.id} (${mission.branch}) is already up to date with base "${state.base}" — retry tower.merge; if it was refused for another reason, that refusal tells you what is missing`,
            };
          }
          if (result.status === 'conflict') {
            return {
              output: [
                `rebase of mission ${mission.id} (${mission.branch}) onto "${state.base}" conflicted and was aborted — the mission is marked blocked.`,
                `conflicted files: ${result.files?.join(', ') || '(none reported)'}`,
                mission.kind === 'artifact'
                  ? `resume the worker in the background (foreground only when background task tools are unavailable) so it resolves the conflicts in its worktree; the moved tip then needs fresh artifact acceptance.`
                  : `resume the worker in the background (foreground only when background task tools are unavailable) so it resolves the conflicts in its worktree and requests a fresh review.`,
              ].join('\n'),
            };
          }
          return {
            output: [
              `rebased mission ${mission.id} (${mission.branch}) onto "${state.base}": ${result.fromCommit!.slice(0, 7)} → ${result.toCommit!.slice(0, 7)}.`,
              mission.kind === 'artifact'
                ? '变基前的验收不会延续——让 worker 在变基后的 tip 上用当前报告与 key_artifacts 运行 tower.complete,把该新请求作为整个 tip 的重新产物验收提出,用 tower.review 记录,然后重试 tower.merge。'
                : 'A pre-rebase clean review with merge verdict "merge" keeps its approval through the clean-rebase waiver, including chained conflict-free rebases — retry tower.merge.',
            ].join('\n'),
          };
        }),
    };
  }
}
