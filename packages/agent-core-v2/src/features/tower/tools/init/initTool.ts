import { IAgentScopeContext } from '#/agent/scopeContext/scopeContext';
import { ISessionManager } from '#/app/sessionManager/sessionManager';
import { IAgentTowerService } from '#/features/tower/tower';
import {
  TowerProtocolError,
  type TowerReanchorMissionDigest,
} from '#/features/tower/protocol/index';
import { MAIN_AGENT_ID } from '#/session/agentLifecycle/agentLifecycle';
import { ISessionContext } from '#/session/sessionContext/sessionContext';
import { toInputJsonSchema } from '#/tool/input-schema';
import type { ToolExecution } from '#/tool/toolContract';

import {
  newTowerStore,
  runTowerTool,
  TOWER_MAIN_AGENT_ONLY,
  TOWER_MODE_USER_ENABLED_ONLY,
} from '../support';
import DESCRIPTION from './init.md?raw';
import { ITowerInitTool, TowerInitToolInputSchema, type TowerInitToolInput } from './init';

export class TowerInitTool implements ITowerInitTool {
  declare readonly _serviceBrand: undefined;
  readonly name = 'TowerInit' as const;
  readonly description: string = DESCRIPTION;
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerInitToolInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentTowerService private readonly tower: IAgentTowerService,
    @ISessionManager private readonly sessions: ISessionManager,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
  ) {}

  resolveExecution(args: TowerInitToolInput): ToolExecution {
    if (this.scopeContext.agentId !== MAIN_AGENT_ID) {
      return {
        isError: true,
        output: TOWER_MAIN_AGENT_ONLY,
      };
    }
    if (!this.tower.isActive) {
      return {
        isError: true,
        output: TOWER_MODE_USER_ENABLED_ONLY,
      };
    }
    return {
      description: '正在初始化 tower 工作区',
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
              `tower 工作区归一个活跃会话所有(${priorOwner})——接管它会让那个会话的名册失效。请从该会话使用 tower,或先关闭它`,
            );
          }
          const result = await store.init(this.sessionContext.sessionId, args.base);
          return {
            output: [
              result.created
                ? 'tower 工作区已初始化'
                : 'tower 工作区已初始化过——保留既有状态',
              `base 分支:${result.base}`,
              ...(result.rebasedFrom !== undefined
                ? [
                    `base 已从 "${result.rebasedFrom}" 改设为 "${result.base}"——未完成任务现在对着 "${result.base}" 评估`,
                  ]
                : []),
              ...(result.rebaseDigest?.missions.map(reanchorMissionLine) ?? []),
              ...(result.checkout !== result.base
                ? [
                    result.checkout === 'HEAD'
                      ? `注意:主检出处于游离 HEAD 状态——在检出 base(git checkout ${result.base})之前,合并一直被拒`
                      : `注意:主检出在 "${result.checkout}" 上,不是 base "${result.base}"——在切换过去(git checkout ${result.base})之前,合并一直被拒`,
                  ]
                : []),
              '工作区:.tower/(comms 在 .tower/comms/ 下,工作树在 .tower/worktrees/ 下)',
              ...(result.openMissions.length > 0
                ? [
                    `结转的未完成任务:${result.openMissions.join(', ')}——它们的范围仍被预留。继续它们(TowerSpawn 新的 worker),或在它们属于不相关的早前任务时先放弃它们(TowerMission status=abandoned),好让新规划能用上这些文件`,
                  ]
                : []),
              ...(result.retiredAgents.length > 0
                ? [
                    `从上一个会话接管——已让其过期的名册条目移除:${result.retiredAgents.join(', ')}` +
                      '。它们的 agent 属于已结束的会话,无法恢复;任务与工作树保留——TowerSpawn 新的 worker 来继续它们',
                  ]
                : []),
              '',
              'tower 模式已生效,tower 工具集已启用。',
              '下一步:用 TowerPlan 拆分工作(每个任务一个互不相交的文件范围),然后每个任务用 TowerSpawn 派生一个 worker。为它们的分支指派独立的 reviewer,只在得到干净评审且合并结论为 "merge" 后才用 TowerMerge 合并',
            ].join('\n'),
          };
        }),
    };
  }
}

function reanchorMissionLine(mission: TowerReanchorMissionDigest): string {
  const prefix = `任务 ${mission.id}(${mission.branch}):${mission.relation}`;
  switch (mission.relation) {
    case 'up-to-date':
      return `${prefix} —— 该分支已包含新的 base tip;这次改设 base不需要变基`;
    case 'stale':
      return `${prefix} —— 新 base 不是该分支 tip 的祖先;合并前运行 TowerRebase(mission="${mission.id}")`;
    case 'no-branch':
      return `${prefix} —— 还没有分支;先派生,再在合并前评估它与 base 的关系`;
  }
}
