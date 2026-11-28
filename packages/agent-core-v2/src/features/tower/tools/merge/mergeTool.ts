import { IAgentScopeContext } from '#/agent/scopeContext/scopeContext';
import { IAgentToolExecutorService } from '#/agent/toolExecutor/toolExecutor';
import { IAgentTowerService } from '#/features/tower/tower';
import { MAIN_AGENT_ID } from '#/session/agentLifecycle/agentLifecycle';
import { ISessionContext } from '#/session/sessionContext/sessionContext';
import { toInputJsonSchema } from '#/tool/input-schema';
import type { ToolExecution } from '#/tool/toolContract';

import { newTowerStore, runTowerTool, TOWER_MAIN_AGENT_ONLY } from '../support';
import DESCRIPTION from './merge.md?raw';
import { ITowerMergeTool, TowerMergeToolInputSchema, type TowerMergeToolInput } from './merge';

export class TowerMergeTool implements ITowerMergeTool {
  declare readonly _serviceBrand: undefined;
  readonly name = 'TowerMerge' as const;
  readonly description: string = DESCRIPTION;
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerMergeToolInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
    @IAgentToolExecutorService private readonly tasks: IAgentToolExecutorService,
    @IAgentTowerService private readonly tower: IAgentTowerService,
  ) {}

  resolveExecution(args: TowerMergeToolInput): ToolExecution {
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
          const result = await this.tower.withBranchLease(args.branch, () =>
            store.merge(args.branch, { activeAgentIds: () => this.activeAgentIds() }),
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
                output: `survey 未关闭:${args.branch} 在任务可关闭之前从已评估的零差异 tip ${evaluatedBranchTip} 前进到了 ${currentBranchTip} —— 未执行 git 合并,任务也未标记为已合并;请重新评估新 tip`,
              };
            }
            return {
              isError: true,
              output: [
                `部分合并:${args.branch} 只有已评估的提交 ${evaluatedBranchTip} 被合并(合并提交 ${mergeCommit})。`,
                `合并期间 ${args.branch} 前进到了 ${currentBranchTip};较新的 tip 与 ${evaluatedBranchTip} 之后的提交均未合并。`,
                '任务未标记为已合并。检查新的确切 tip,然后重试 TowerMerge;artifact 任务则需要在该 tip 上重新做产物验收。不要把这次部分合并当作已完成的任务合并。',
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
            '全部任务现已是已合并或已放弃——可以执行 TowerTeardown(分支与 .tower/comms/ 保留;脏工作树受保护)。';
          if (status === 'noop') {
            return {
              output: [
                `${args.branch} 是零差异分支的只读 survey——任务已标记为已合并,无需 git 合并。`,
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
              '这些未合并分支改动了相同的文件,现在可能与 base 冲突:',
              ...conflictsWith.map(
                (conflict) => `- ${conflict.branch}: ${conflict.files.join(', ')}`,
              ),
              '对每个受影响的任务,按接下来的结构化拒绝执行:在其 worker 空闲时执行 TowerRebase(或让 worker 在轮次中途变基)。无冲突的变基保留构建评审绑定;artifact 任务在 tip 移动后需要重新做产物验收。真实冲突必须在再次合并前解决。',
            );
          } else if (allClosed) {
            lines.push(`任务现已是已合并。${teardownHint}`);
          } else {
            lines.push('任务现已是已合并。按依赖流顺序继续处理剩余任务。');
          }
          return { output: lines.join('\n') };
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

