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
              `tower workspace is owned by a live session (${owner}) — adopting it would retire that session's roster. Use the tower from that session, or close it first.`,
          );
          const result = await store.init(this.sessionContext.sessionId, args.base);
          return {
            output: [
              result.created
                ? 'tower workspace initialized'
                : 'tower workspace already initialized — existing state preserved',
              `base branch: ${result.base}`,
              ...(result.rebasedFrom !== undefined
                ? [
                    `base re-anchored from "${result.rebasedFrom}" to "${result.base}" — open missions now evaluate against "${result.base}"`,
                  ]
                : []),
              ...(result.rebaseDigest?.missions.map(reanchorMissionLine) ?? []),
              ...(result.checkout !== result.base
                ? [
                    result.checkout === 'HEAD'
                      ? `note: the main checkout is in a detached HEAD state — merges stay blocked until the base is checked out (git checkout ${result.base})`
                      : `note: the main checkout is on "${result.checkout}", not base "${result.base}" — merges stay blocked until it is switched over (git checkout ${result.base})`,
                  ]
                : []),
              'workspace: .tower/ (comms under .tower/comms/, worktrees under .tower/worktrees/)',
              ...(result.openMissions.length > 0
                ? [
                    `carried-over open missions: ${result.openMissions.join(', ')} — their scopes are still reserved. Continue them (tower.spawn fresh workers), or — when they belong to an unrelated earlier task — abandon them first (tower.mission({ id, status: "abandoned" })) so a new plan can use those files.`,
                  ]
                : []),
              ...(result.retiredAgents.length > 0
                ? [
                    `adopted from a previous session — retired its stale roster entries: ${result.retiredAgents.join(', ')}. ` +
                      '它们的 agent 属于已结束的会话,无法恢复;任务与工作树会保留——用 tower.spawn 派发新的 worker 继续。',
                  ]
                : []),
              '',
              'tower 模式已生效,tower 工具集已启用。',
              'Next: split the work with tower.plan (one mission per disjoint file scope), then tower.spawn a worker per mission. Assign independent reviewers for their branches, and merge with tower.merge only after a clean review with merge verdict "merge".',
            ].join('\n'),
          };
        }),
    };
  }
}

function reanchorMissionLine(mission: TowerReanchorMissionDigest): string {
  const prefix = `mission ${mission.id} (${mission.branch}): ${mission.relation}`;
  switch (mission.relation) {
    case 'up-to-date':
      return `${prefix} — the branch already contains the new base tip; no rebase is required by this re-anchor`;
    case 'stale':
      return `${prefix} — the new base is not an ancestor of this branch tip; run tower.rebase({ mission: "${mission.id}" }) before merging`;
    case 'no-branch':
      return `${prefix} — no branch exists yet; spawn first, then evaluate its relation before merging`;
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
              `planned ${String(missions.length)} mission(s):`,
              '',
              '| ID | Mission | Kind | Branch | Worktree | Scope |',
              '| -- | ------- | ---- | ------ | -------- | ----- |',
              ...rows,
              '',
              'Next: tower.spawn one worker per mission (workers get their worktree path and mission briefing automatically). Build missions also need independent reviewers. Artifact missions instead present their key artifacts for tower-recorded acceptance of the entire committed tip before tower.merge. Survey missions need no reviewer — they close with a zero-diff tower.merge.',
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
              `tower workspace is owned by a live session (${owner}) — tearing it down would dismantle that session's fleet. Use tower.teardown from that session, or close it first.`,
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
                ? 'tower teardown (dry run — nothing was changed):'
                : 'tower teardown:',
              ...report.map((line) => `- ${line}`),
              '',
              'tower 模式保持开启——下一个目标从 tower.init() 开始,使用者可用 /tower off 关闭该模式。.tower/comms/(状态、收件箱、发现、评审、活动日志)作为审计记录保留——只有确定时才手工删除。',
            ].join('\n'),
          };
        }),
    };
  }
}
