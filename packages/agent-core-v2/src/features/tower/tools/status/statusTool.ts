import type { TowerMission, TowerRosterEntry } from '#/features/tower/protocol/index';
import { userCancellationReason } from '#/_base/utils/abort';
import { IAgentScopeContext } from '#/agent/scopeContext/scopeContext';
import { IAgentToolExecutorService } from '#/agent/toolExecutor/toolExecutor';
import { ITowerRateLimitService } from '#/features/tower/towerRateLimit';
import { ISessionContext } from '#/session/sessionContext/sessionContext';
import { toInputJsonSchema } from '#/tool/input-schema';
import type { ToolExecution } from '#/tool/toolContract';

import { runTowerTool } from '../support';
import DESCRIPTION from './status.md?raw';
import {
  ITowerStatusTool,
  TowerStatusToolInputSchema,
  type TowerStatusToolInput,
} from './status';
import {
  readTowerStatus,
  type TowerStatusConcurrency,
  type TowerStatusGate,
  type TowerStatusState,
} from './statusReader';

const STATUS_EMOJI: Record<TowerMission['status'], string> = {
  planned: '🟡',
  active: '🔵',
  completed: '🟢',
  blocked: '🔴',
  paused: '⏸️',
  merged: '✅',
  abandoned: '🚫',
};

export class TowerStatusTool implements ITowerStatusTool {
  declare readonly _serviceBrand: undefined;
  readonly name = 'TowerStatus' as const;
  readonly description: string = DESCRIPTION;
  readonly parameters: Record<string, unknown> = toInputJsonSchema(TowerStatusToolInputSchema);

  constructor(
    @ISessionContext private readonly sessionContext: ISessionContext,
    @IAgentScopeContext private readonly scopeContext: IAgentScopeContext,
    @ITowerRateLimitService private readonly rateLimit: ITowerRateLimitService,
    @IAgentToolExecutorService private readonly tasks: IAgentToolExecutorService,
  ) {}

  resolveExecution(args: TowerStatusToolInput): ToolExecution {
    const limit = args.limit ?? 20;
    return {
      description: '正在读取 tower 状态',
      approvalRule: this.name,
      execute: () =>
        runTowerTool(async () => {
          const status = await readTowerStatus({
            active: true,
            cwd: this.sessionContext.cwd,
            agentId: this.scopeContext.agentId,
            toolExecutor: this.tasks,
            concurrency: () => this.rateLimit.snapshot(),
          });
          if (!status.initialized) {
            if (status.stateLost) {
              return { output: renderStateLostReport() };
            }
            return {
              output: '本仓库尚未初始化 tower——请先运行 TowerInit',
              isError: true,
            };
          }
          if (!status.active) return { output: '# tower 状态——关闭' };
          const { state, caller, gate, inbox, concurrency, recentActivity } = status;
          const sections: string[] = [
            `# tower 状态——base:${state.base}(模式:${state.mode}),你是:${caller}`,
            '',
            ...renderRecoveredAtWarning(state),
            '## 任务',
            '',
            ...renderMissions(state, limit),
            ...renderUnspawnedMissions(state, limit),
            ...renderDeathWarnings(state, limit),
            '',
            '## 名册',
            '',
            ...renderRoster(state, limit),
            '',
            '## 评审门(未合并分支)',
            '',
            ...renderReviewGate(state, gate, limit),
          ];

          if (
            state.missions.length > 0 &&
            state.missions.every(
              (mission) => mission.status === 'merged' || mission.status === 'abandoned',
            )
          ) {
            sections.push(
              '',
              '## 完成',
              '',
              '全部任务已是已合并或已放弃。现在释放工作树检出:运行 TowerTeardown(分支与 .tower/comms/ 保留;脏工作树受保护)',
            );
          }

          sections.push(
            '',
            '## 收件箱',
            '',
            `${String(inbox.count)} 条你可见的消息——用 TowerInbox 阅读`,
            '',
            '## 并发(自适应)',
            '',
            renderConcurrency(concurrency),
            '',
            '## 最近活动',
            '',
            ...(recentActivity.length > 0 ? recentActivity : ['(活动日志为空)']),
          );
          return { output: sections.join('\n') };
        }),
    };
  }
}

function renderStateLostReport(): string {
  return [
    '# tower 状态——状态丢失',
    '',
    '.tower/comms/state.json 缺失但 .tower/ 目录仍在——这个 tower 此前在这里初始化过,其 comms 状态被删除了(例如被 git clean)。全部已记录的任务、名册与评审历史已丢失。',
    '',
    '现在就把这次历史丢失报告给用户——静默继续等于假装丢失从未发生。',
    '',
    '仍然可用的部分:',
    '- TowerSend 与 TowerComplete 会自动恢复一个最小状态(带 recoveredAt 时间戳,base 取自当前检出分支)并继续送达消息——worker 的报告不会丢失。',
    '- TowerMerge 与 TowerRebase 会以显式的状态丢失错误拒绝,而不是对着空历史静默执行。',
    '- .tower/worktrees 下的任务分支与工作树在磁盘上留存;只有在用户决定如何继续之后,才依据这些痕迹重新规划。',
  ].join('\n');
}

function renderRecoveredAtWarning(state: TowerStatusState): string[] {
  if (state.recoveredAt === undefined) return [];
  return [
    '## ⚠️ 状态在丢失后被恢复',
    '',
    `这个 tower 的状态在 .tower/comms/state.json 丢失后于 ${state.recoveredAt} 被重建——此前的每个任务、名册条目与评审都已消失,因此下面的清单是恢复出的最小集,不是真实全貌。在继续日常协调之前,把这次历史丢失报告给用户。`,
    '',
  ];
}

function renderReviewGate(
  state: TowerStatusState,
  gate: readonly TowerStatusGate[],
  limit: number,
): string[] {
  const pending = state.missions.filter(
    (mission) => mission.status !== 'merged' && mission.status !== 'abandoned',
  );
  if (pending.length === 0) return ['(没有未完成任务——或尚无已规划任务)'];
  const visible = gate.slice(-limit).toReversed();
  const lines: string[] = [
    `显示 ${String(pending.length)} 个未完成任务中的 ${String(visible.length)} 个,最新的在前。`,
    '',
  ];
  for (const missionGate of visible) {
    const review = missionGate.selectedReview;
    const reviewText =
      review === undefined
        ? ''
        : `; 评审=第 ${String(review.round)} 轮,来自 ${review.reviewer} ${review.status}/${review.merge || 'legacy'} 绑定=${missionGate.reviewBinding ?? '不可用'}`;
    if (missionGate.ready) {
      lines.push(
        `- ${missionGate.branch}(${missionGate.missionId}):READY 理由=无${missionGate.noop ? '; 零差异 survey 的 no-op,跳过评审' : ''}${reviewText}`,
      );
      continue;
    }
    const reasons = missionGate.blocks.map((block) => block.reason).join(',');
    const details = missionGate.blocks
      .map((block) => block.message.replace(/^合并被拒:/, ''))
      .join(' | ');
    lines.push(
      `- ${missionGate.branch}(${missionGate.missionId}):BLOCKED 理由=${reasons}; ${details}${reviewText}`,
    );
  }
  return [
    ...lines,
    ...renderOmission(pending.length - visible.length, '评审门条目'),
  ];
}

function renderConcurrency(snapshot: TowerStatusConcurrency): string {
  const budget = Number.isFinite(snapshot.budget) ? String(snapshot.budget) : '无限制';
  const parts = [`预算:${budget} 个 agent · 进行中:${String(snapshot.inflight)}`];
  if (snapshot.blockedUntil !== null) {
    const remainingMs = snapshot.blockedUntil - Date.now();
    parts.push(
      remainingMs > 0
        ? `派生 PAUSED 约 ${String(Math.ceil(remainingMs / 1000))} 秒(供应商速率限制——成功的请求会提前解除暂停)`
        : '派生暂停已到期——预算探测恢复',
    );
  } else {
    parts.push('派生开放');
  }
  return parts.join(' · ');
}

function renderMissions(state: TowerStatusState, limit: number): string[] {
  if (state.missions.length === 0) return ['(尚无已规划任务——用 TowerPlan)'];
  const counts = new Map<TowerMission['status'], number>();
  for (const mission of state.missions) {
    counts.set(mission.status, (counts.get(mission.status) ?? 0) + 1);
  }
  const totals = [...counts]
    .map(([status, count]) => `${String(count)} ${status}`)
    .join(', ');
  const visible = state.missions.slice(-limit).toReversed();
  return [
    `显示 ${String(state.missions.length)} 个任务中的 ${String(visible.length)} 个,最新的在前。`,
    `状态统计:${totals}。`,
    '',
    '| 编号 | 任务 | 分支 | 工作树 | 状态 | 负责人 | 类型 |',
    '| -- | ------- | ------ | -------- | ------ | ----- | ---- |',
    ...visible.map(
      (m) =>
        `| ${m.id} | ${m.title}${m.kind === 'survey' ? ' 🔍' : ''} | ${m.branch} | ${m.worktree} | ${STATUS_EMOJI[m.status]} ${m.status} | ${m.owner ?? '—'} | ${m.kind} |`,
    ),
    ...renderOmission(state.missions.length - visible.length, '任务'),
  ];
}

function renderRoster(state: TowerStatusState, limit: number): string[] {
  if (state.roster.agents.length === 0) {
    return ['(尚无注册的 agent——用 TowerSpawn 派生 worker/reviewer)'];
  }
  const workers = state.roster.agents.filter((agent) => agent.kind === 'worker').length;
  const reviewers = state.roster.agents.length - workers;
  const visible = [...state.roster.agents]
    .toSorted((a, b) => b.spawnedAt.localeCompare(a.spawnedAt))
    .slice(0, limit);
  const lines = visible.map((a) => {
    const assignment =
      a.kind === 'worker'
        ? `任务 ${a.missionId ?? '?'}(分支 ${a.branch ?? '?'},工作树 ${a.worktree ?? '?'})`
        : `正在审查 ${a.reviewTarget ?? '?'}`;
    const death = a.diedAt === undefined ? '' : ` — 💀 ${a.deathStatus ?? 'died'}`;
    return `- ${a.name}(${a.kind})——agent ${a.agentId},${assignment}${death}`;
  });
  return [
    `显示 ${String(state.roster.agents.length)} 个 agent 中的 ${String(visible.length)} 个(${String(workers)} 个 worker、${String(reviewers)} 个 reviewer),最新派生的在前。`,
    '',
    ...lines,
    ...renderOmission(state.roster.agents.length - visible.length, '名册条目'),
  ];
}

function renderUnspawnedMissions(state: TowerStatusState, limit: number): string[] {
  const pending = state.missions.filter((m) => m.status === 'planned' && m.owner === undefined);
  if (pending.length === 0) return [];
  const visible = pending.slice(-limit).toReversed();
  return [
    '',
    '## 待派生',
    '',
    `显示 ${String(pending.length)} 个已规划任务中的 ${String(visible.length)} 个,最新的在前。`,
    '',
    ...visible.map(
      (m) =>
        `- ${m.id} [${m.kind}](${m.branch})——已规划但尚未派生 worker:用 TowerSpawn(kind="worker", mission_id="${m.id}", name="...") 启动一个`,
    ),
    ...renderOmission(pending.length - visible.length, '待派生任务'),
  ];
}

function renderDeathWarnings(state: TowerStatusState, limit: number): string[] {
  const deadByName = new Map(
    state.roster.agents.filter((a) => a.diedAt !== undefined).map((a) => [a.name, a]),
  );
  const warnings: { diedAt: string; text: string }[] = [];
  for (const mission of state.missions) {
    if (mission.owner === undefined) continue;
    if (mission.status === 'merged' || mission.status === 'abandoned') continue;
    const entry = deadByName.get(mission.owner);
    if (entry === undefined) continue;
    warnings.push({
      diedAt: entry.diedAt ?? '',
      text: isStoppedByUser(entry)
        ? `- 🛑 ${mission.id} 的负责人 ${entry.name} 被用户停止(${entry.deathStatus ?? 'unknown'})——属有意终止:绝不恢复它,除非用户要求,也不要改派该任务`
        : entry.kind === 'reviewer'
          ? `- ⚠️ ${mission.id} 的 reviewer ${entry.name} 已终止(${entry.deathStatus ?? 'unknown'})——先排查:查清终止状态/原因与任务状态。reviewer 是一次性的:不要恢复它或另一个名册 agent;排查之后,只有任务仍需要时才派生一个新的 reviewer`
          : `- ⚠️ ${mission.id} 的负责人 ${entry.name} 已终止(${entry.deathStatus ?? 'unknown'})——先排查:查清终止原因(该 died 条目的状态/原因、它的任务状态)再恢复任何东西。用 Agent(resume="${entry.agentId}", run_in_background=true, prompt="...") 恢复(只有后台任务工具不可用时才用前台),或只在原因短暂(失联、超时、OOM)时改派该任务;系统性原因(代码或环境缺陷)要先修复或上报给用户,再谈恢复`,
    });
  }
  if (warnings.length === 0) return [];
  const visible = warnings.toSorted((a, b) => b.diedAt.localeCompare(a.diedAt)).slice(0, limit);
  return [
    '',
    '## 已终止的 worker',
    '',
    `显示 ${String(warnings.length)} 条终止警告中的 ${String(visible.length)} 条,最新终止的在前。`,
    '',
    ...visible.map((warning) => warning.text),
    ...renderOmission(warnings.length - visible.length, '终止警告'),
  ];
}

function renderOmission(omitted: number, noun: string): string[] {
  if (omitted === 0) return [];
  return [
    '',
    `省略了 ${String(omitted)} 条较早的${noun};用更大的 limit 调用 TowerStatus 查看它们。`,
  ];
}

function isStoppedByUser(entry: TowerRosterEntry): boolean {
  return entry.deathReason?.trim() === userCancellationReason().message;
}

