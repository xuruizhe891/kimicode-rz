import { IAgentToolExecutorService } from '#/agent/toolExecutor/toolExecutor';
import { agentTaskInfo } from '#/agent/task/handler';
import {
  mapWithConcurrency,
  resolveTowerRepoRoot,
  TOWER_GIT_CONCURRENCY,
  TowerStore,
  type TowerMissionGateBlock,
  type TowerReviewBinding,
  type TowerState,
} from '#/features/tower/protocol/index';

import { callerName } from '../support';

const INBOX_COUNT_LIMIT = 1000;
const RECENT_LOG_LINES = 10;

export interface TowerStatusConcurrency {
  readonly budget: number;
  readonly inflight: number;
  readonly blockedUntil: number | null;
}

export interface TowerStatusState {
  readonly base: TowerState['base'];
  readonly mode: TowerState['mode'];
  readonly recoveredAt?: string;
  readonly missions: TowerState['missions'];
  readonly roster: TowerState['roster'];
}

export interface TowerStatusReview {
  readonly reviewer: string;
  readonly round: number;
  readonly status: string;
  readonly merge: string;
}

export interface TowerStatusGate {
  readonly missionId: string;
  readonly branch: string;
  readonly ready: boolean;
  readonly noop: boolean;
  readonly blocks: readonly TowerMissionGateBlock[];
  readonly selectedReview?: TowerStatusReview;
  readonly reviewBinding?: TowerReviewBinding;
}

export interface InitializedTowerStatus {
  readonly active: boolean;
  readonly initialized: true;
  readonly state: TowerStatusState;
  readonly caller: string;
  readonly gate: readonly TowerStatusGate[];
  readonly inbox: { readonly count: number };
  readonly concurrency: TowerStatusConcurrency;
  readonly recentActivity: readonly string[];
}

export type ActiveTowerStatus = InitializedTowerStatus & { readonly active: true };

export type TowerStatus =
  | { readonly active: boolean; readonly initialized: false; readonly stateLost: boolean }
  | InitializedTowerStatus;

export interface ReadTowerStatusInput {
  readonly active: boolean;
  readonly cwd: string;
  readonly agentId: string;
  readonly toolExecutor: IAgentToolExecutorService;
  readonly concurrency: () => TowerStatusConcurrency;
}

export async function readTowerStatus(input: ReadTowerStatusInput): Promise<TowerStatus> {
  const store = new TowerStore(resolveTowerRepoRoot(input.cwd));
  const initialized = await store.isInitialized();
  if (!initialized) {
    return { active: input.active, initialized: false, stateLost: await store.isStateLost() };
  }

  const state = await store.load();
  const caller = callerName(input.agentId, store, state);
  const pending = state.missions.filter(
    (mission) => mission.status !== 'merged' && mission.status !== 'abandoned',
  );
  const activeAgentIds =
    pending.length > 0 && input.agentId === 'main'
      ? new Set(
          input.toolExecutor.handlers().flatMap((handler) => {
            if (handler.snapshot().fields.task === undefined) return [];
            const info = agentTaskInfo(handler);
            return info.kind === 'agent' && info.agentId !== undefined ? [info.agentId] : [];
          }),
        )
      : undefined;
  const gate = await mapWithConcurrency(
    pending,
    TOWER_GIT_CONCURRENCY,
    async (mission): Promise<TowerStatusGate> => {
      const result = await store.missionGate(state, mission, { activeAgentIds });
      return {
        missionId: mission.id,
        branch: mission.branch,
        ready: result.ready,
        noop: result.noop,
        blocks: result.blocks,
        selectedReview:
          result.selectedReview === undefined
            ? undefined
            : {
                reviewer: result.selectedReview.reviewer,
                round: result.selectedReview.round,
                status: result.selectedReview.status,
                merge: result.selectedReview.merge,
              },
        reviewBinding: result.reviewBinding,
      };
    },
  );
  const inbox = await store.readInbox(caller, INBOX_COUNT_LIMIT);
  const concurrency = input.concurrency();
  const recentActivity = await store.recentLog(RECENT_LOG_LINES);
  return {
    active: input.active,
    initialized: true,
    state: {
      base: state.base,
      mode: state.mode,
      recoveredAt: state.recoveredAt,
      missions: state.missions,
      roster: state.roster,
    },
    caller,
    gate,
    inbox: { count: inbox.length },
    concurrency,
    recentActivity,
  };
}

export async function readTowerStatusSummary(input: ReadTowerStatusInput): Promise<string> {
  const status = await readTowerStatus(input);
  if (!status.initialized) {
    if (status.stateLost) {
      return status.active
        ? 'tower 模式:开启\ntower 状态已丢失:.tower/comms/state.json 缺失但 .tower/ 目录仍在——全部已记录的任务、名册与评审历史已消失。把这次历史丢失报告给用户;TowerSend/TowerComplete 会自动恢复一个最小状态(带 recoveredAt 时间戳)'
        : 'tower 模式:关闭';
    }
    return status.active ? 'tower 模式:开启\ntower 尚未初始化。' : 'tower 模式:关闭';
  }
  const lines = [
    status.active ? 'tower 状态——开启' : 'tower 模式:关闭',
    `base:${status.state.base}(模式:${status.state.mode})· 你是:${status.caller}`,
    ...summaryRecoveredAt(status.state),
    '任务:',
    ...summaryMissions(status.state),
    '名册:',
    ...summaryRoster(status.state),
    '评审门:',
    ...summaryGate(status.gate),
    `收件箱:${String(status.inbox.count)} 条消息`,
    `并发:${summaryConcurrency(status.concurrency)}`,
    '最近活动:',
    ...(status.recentActivity.length > 0
      ? status.recentActivity.map((line) => `  ${line}`)
      : ['  (空)']),
  ];
  return lines.join('\n');
}

function summaryMissions(state: TowerStatusState): string[] {
  if (state.missions.length === 0) return ['  (无)'];
  return state.missions.map(
    (mission) =>
      `  ${mission.id} ${mission.title} — ${mission.status} · owner ${mission.owner ?? '—'} · ${mission.branch} · kind ${mission.kind}`,
  );
}

function summaryRecoveredAt(state: TowerStatusState): string[] {
  if (state.recoveredAt === undefined) return [];
  return [
    `⚠️ 状态在 ${state.recoveredAt} 经状态丢失后被恢复——此前的全部任务、名册与评审历史已消失;把这次历史丢失报告给用户,不要当作什么都没发生继续下去`,
  ];
}

function summaryRoster(state: TowerStatusState): string[] {
  if (state.roster.agents.length === 0) return ['  (无)'];
  return state.roster.agents.map((agent) => {
    const assignment =
      agent.kind === 'worker'
        ? `任务 ${agent.missionId ?? '?'}`
        : `正在审查 ${agent.reviewTarget ?? '?'}`;
    const death = agent.diedAt === undefined ? '' : ` · 已终止 ${agent.deathStatus ?? 'unknown'}`;
    return `  ${agent.name}(${agent.kind})——agent ${agent.agentId},${assignment}${death}`;
  });
}

function summaryGate(gate: readonly TowerStatusGate[]): string[] {
  if (gate.length === 0) return ['  (没有未完成任务)'];
  return gate.map((missionGate) => {
    const review = missionGate.selectedReview;
    const reviewText =
      review === undefined
        ? ''
        : ` · 评审第 ${String(review.round)} 轮,来自 ${review.reviewer} ${review.status}/${review.merge || 'legacy'} · 绑定 ${missionGate.reviewBinding ?? '不可用'}`;
    if (missionGate.ready) {
      return `  ${missionGate.missionId} ${missionGate.branch} — READY${missionGate.noop ? '(零差异 no-op)' : ''}${reviewText}`;
    }
    const reasons = missionGate.blocks.map((block) => block.reason).join(', ');
    return `  ${missionGate.missionId} ${missionGate.branch} — BLOCKED:${reasons}${reviewText}`;
  });
}

function summaryConcurrency(snapshot: TowerStatusConcurrency): string {
  const budget = Number.isFinite(snapshot.budget) ? String(snapshot.budget) : '无限制';
  const base = `预算:${budget} 个 agent · 进行中:${String(snapshot.inflight)}`;
  if (snapshot.blockedUntil === null) return `${base} · 派生开放`;
  const remainingMs = snapshot.blockedUntil - Date.now();
  return remainingMs > 0
    ? `${base} · 派生暂停约 ${String(Math.ceil(remainingMs / 1000))} 秒`
    : `${base} · 派生暂停已到期`;
}
