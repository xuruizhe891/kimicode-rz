import { IAgentScopeContext } from '#/agent/scopeContext/scopeContext';
import { IAgentToolExecutorService } from '#/agent/toolExecutor/toolExecutor';
import { ISessionManager } from '#/app/sessionManager/sessionManager';
import type { TowerReanchorMissionDigest } from '#/features/tower/protocol/index';
import { IAgentTowerService } from '#/features/tower/tower';
import { MAIN_AGENT_ID } from '#/session/agentLifecycle/agentLifecycle';
import { ISessionContext } from '#/session/sessionContext/sessionContext';
import { toInputJsonSchema } from '#/tool/input-schema';
import type { ExecutableTool, ToolExecution } from '#/tool/toolContract';

import {
  TowerInitInputSchema,
  TowerPlanInputSchema,
  TowerTeardownInputSchema,
  type TowerInitInput,
  type TowerPlanInput,
  type TowerTeardownInput,
} from '../schemas';
import {
  assertNoConflictingLiveTowerOwner,
  newTowerStore,
  runningTowerAgentIds,
  runTowerTool,
  TOWER_MAIN_AGENT_ONLY,
  TOWER_MODE_USER_ENABLED_ONLY,
} from './support';

export class TowerInitOp implements ExecutableTool<TowerInitInput> {
  readonly name = 'TowerInit' as const;
  readonly description = '初始化 tower 工作区,或把工作区改设到新位置';
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerInitInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentTowerService private readonly tower: IAgentTowerService,
    @ISessionManager private readonly sessions: ISessionManager,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
  ) {}

  resolveExecution(args: TowerInitInput): ToolExecution {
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
          await assertNoConflictingLiveTowerOwner(
            store,
            this.sessionContext,
            this.sessions,
            (owner) =>
              `工作区 tower 由一个存活会话拥有(${owner}) —— 接管它会退役该会话的名册。请从那个会话使用 tower,或先关闭它。`,
          );
          const result = await store.init(this.sessionContext.sessionId, args.base);
          return {
            output: [
              result.created
                ? 'tower 工作区已初始化'
                : 'tower 工作区已初始化 —— 保留现有状态',
              `base 分支:${result.base}`,
              ...(result.rebasedFrom !== undefined
                ? [
                    `base 已从 "${result.rebasedFrom}" 改设到 "${result.base}" —— 未关闭任务现在按 "${result.base}" 评估`,
                  ]
                : []),
              ...(result.rebaseDigest?.missions.map(reanchorMissionLine) ?? []),
              ...(result.checkout !== result.base
                ? [
                    result.checkout === 'HEAD'
                      ? `提示:主检出处于游离 HEAD 状态 —— 在检出 base 之前,合并保持阻塞(git checkout ${result.base})`
                      : `提示:主检出位于 "${result.checkout}",不是 base "${result.base}" —— 在切换过去之前,合并保持阻塞(git checkout ${result.base})`,
                  ]
                : []),
              '工作区:.tower/(comms 在 .tower/comms/ 下,工作树在 .tower/worktrees/ 下)',
              ...(result.openMissions.length > 0
                ? [
                    `从之前会话遗留的未关闭任务:${result.openMissions.join(', ')} —— 它们的范围仍被预留。继续它们(用 tower.spawn 派发新的 worker),或者——当它们属于无关的早期任务时——先放弃它们(tower.mission({ id, status: "abandoned" })),以便新计划可以使用那些文件。`,
                  ]
                : []),
              ...(result.retiredAgents.length > 0
                ? [
                    `从之前的会话接管 —— 已退役其过期名册条目:${result.retiredAgents.join(', ')}。` +
                      '它们的 agent 属于已结束的会话,无法恢复;任务与工作树会保留——用 tower.spawn 派发新的 worker 继续。',
                  ]
                : []),
              '',
              'tower 模式已生效,tower 工具集已启用。',
              '下一步:用 tower.plan 拆分工作(每个互不重叠的文件范围一个任务),然后为每个任务 tower.spawn 一个 worker。为它们的分支指派独立 reviewer,并且只有在干净评审的合并结论为 "merge" 之后,才用 tower.merge 合并。',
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
      return `${prefix} —— 该分支已包含新的 base tip;这次改设不需要变基`;
    case 'stale':
      return `${prefix} —— 新的 base 不是该分支 tip 的祖先;合并之前运行 tower.rebase({ mission: "${mission.id}" })`;
    case 'no-branch':
      return `${prefix} —— 分支尚不存在;先派发,再在合并前评估它的关系`;
  }
}

export class TowerPlanOp implements ExecutableTool<TowerPlanInput> {
  readonly name = 'TowerPlan' as const;
  readonly description = '规划 tower 任务';
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerPlanInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentTowerService private readonly tower: IAgentTowerService,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
  ) {}

  resolveExecution(args: TowerPlanInput): ToolExecution {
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
              '| ID | 任务 | 类型 | 分支 | 工作树 | 范围 |',
              '| -- | ------- | ---- | ------ | -------- | ----- |',
              ...rows,
              '',
              '下一步:为每个任务 tower.spawn 一个 worker(worker 会自动获得其工作树路径与任务书)。build 任务还需要独立 reviewer。artifact 任务改为展示其关键产物,由 tower 记录对整个已提交 tip 的验收,然后才能 tower.merge。survey 任务不需要 reviewer —— 它们以零差异的 tower.merge 关闭。',
            ].join('\n'),
          };
        }),
    };
  }
}

export class TowerTeardownOp implements ExecutableTool<TowerTeardownInput> {
  readonly name = 'TowerTeardown' as const;
  readonly description = '拆除 tower 工作区';
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerTeardownInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @ISessionManager private readonly sessions: ISessionManager,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
    @IAgentToolExecutorService private readonly tasks: IAgentToolExecutorService,
  ) {}

  resolveExecution(args: TowerTeardownInput): ToolExecution {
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
          await assertNoConflictingLiveTowerOwner(
            store,
            this.sessionContext,
            this.sessions,
            (owner) =>
              `工作区 tower 由一个存活会话拥有(${owner}) —— 拆除它会拆散该会话的集群。请从那个会话使用 tower.teardown,或先关闭它。`,
          );
          const liveAgentIds = runningTowerAgentIds(this.tasks);
          const report = await store.teardown({
            force: args.force,
            exclude: args.exclude,
            dryRun: args.dry_run,
            liveAgentIds,
          });
          return {
            output: [
              args.dry_run === true
                ? 'tower 拆除(试运行 —— 未改动任何内容):'
                : 'tower 拆除:',
              ...report.map((line) => `- ${line}`),
              '',
              'tower 模式保持开启——下一个目标从 tower.init() 开始,使用者可用 /tower off 关闭该模式。.tower/comms/(状态、收件箱、发现、评审、活动日志)作为审计记录保留——只有确定时才手工删除。',
            ].join('\n'),
          };
        }),
    };
  }
}
