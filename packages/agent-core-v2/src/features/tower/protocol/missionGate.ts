import picomatch from 'picomatch';

import type { TowerMission, TowerRebaseWaiver, TowerReviewInfo, TowerState } from './types';

export type TowerWorkerRuntimeStatus = 'idle' | 'busy' | 'unknown';

export interface TowerMissionWorkerRuntime {
  readonly agentId: string;
  readonly name: string;
  readonly status: TowerWorkerRuntimeStatus;
}

export interface TowerMissionBranchObservation {
  readonly tip: string;
  readonly baseIsAncestor: boolean;
  readonly diffBase: string;
  readonly changedFiles: readonly string[];
  readonly mergeTouchedFiles: readonly string[];
}

export interface TowerMissionGitObservations {
  readonly baseTip: string;
  readonly headTip: string;
  readonly checkedOutBranch?: string;
  readonly baseDirtyFiles: readonly string[];
  readonly branch?: TowerMissionBranchObservation;
}

export type TowerReviewBinding = 'exact-tip' | 'clean-rebase-waived' | 'stale-tip';

export type TowerMissionGateReason =
  | 'not-completed'
  | 'open-tasks'
  | 'blockers'
  | 'worker-busy'
  | 'worker-unknown'
  | 'deps-unmerged'
  | 'branch-missing'
  | 'read-only-survey'
  | 'stale-base'
  | 'no-review'
  | 'review-hold'
  | 'not-clean'
  | 'review-not-approved'
  | 'tip-moved'
  | 'completion-tip-mismatch'
  | 'review-mission-mismatch'
  | 'out-of-scope'
  | 'base-mismatch'
  | 'base-dirty';

export interface TowerMissionGateBlock {
  readonly reason: TowerMissionGateReason;
  readonly message: string;
}

export interface TowerMissionGateInput {
  readonly state: TowerState;
  readonly mission: TowerMission;
  readonly reviews: readonly TowerReviewInfo[];
  readonly workers: readonly TowerMissionWorkerRuntime[];
  readonly observations: TowerMissionGitObservations;
}

export interface TowerMissionGateResult {
  readonly ready: boolean;
  readonly noop: boolean;
  readonly blocks: readonly TowerMissionGateBlock[];
  readonly selectedReview?: TowerReviewInfo;
  readonly reviewBinding?: TowerReviewBinding;
  readonly observations: TowerMissionGitObservations;
}

export function selectMissionReview(
  state: TowerState,
  mission: TowerMission,
  reviews: readonly TowerReviewInfo[],
): TowerReviewInfo | undefined {
  const siblingMissions = state.missions.filter(
    (candidate) => candidate.branch === mission.branch && candidate.id !== mission.id,
  );
  const stamped = reviews.filter((review) => review.mission === mission.id);
  const candidates =
    stamped.length > 0
      ? reviews.filter(
        (review) =>
          review.mission === mission.id ||
          (review.mission === undefined && siblingMissions.length === 0),
      )
      : reviews.filter((review) => review.mission === undefined);
  return candidates.at(-1);
}

export function evaluateMissionGate(input: TowerMissionGateInput): TowerMissionGateResult {
  const { state, mission, reviews, workers, observations } = input;
  const selectedReview =
    mission.kind === 'survey' ? undefined : selectMissionReview(state, mission, reviews);
  const reviewBinding = reviewBindingFor(mission, selectedReview, observations.branch?.tip);
  const result = (blocks: readonly TowerMissionGateBlock[]): TowerMissionGateResult => ({
    ready: blocks.length === 0,
    noop: blocks.length === 0 && mission.kind === 'survey',
    blocks,
    selectedReview,
    reviewBinding,
    observations,
  });
  const block = (reason: TowerMissionGateReason, message: string): TowerMissionGateResult =>
    result([{ reason, message: `合并被拒:${message}` }]);

  const commonBlocks: TowerMissionGateBlock[] = [];
  if (mission.status !== 'completed') {
    commonBlocks.push({
      reason: 'not-completed',
      message: `合并被拒:任务 ${mission.id} 是 ${mission.status} —— 只有已完成的任务能合并`,
    });
  }
  const openTasks = mission.tasks.filter((task) => !task.done && task.dropped !== true);
  if (openTasks.length > 0) {
    commonBlocks.push({
      reason: 'open-tasks',
      message: `合并被拒:任务 ${mission.id} 还有 ${String(openTasks.length)} 个未完成任务项:${openTasks.map((task) => `"${task.text}"`).join(', ')}`,
    });
  }
  if (mission.blockers.length > 0) {
    commonBlocks.push({
      reason: 'blockers',
      message: `合并被拒:任务 ${mission.id} 有 ${String(mission.blockers.length)} 个阻塞项:${mission.blockers.join(' | ')}`,
    });
  }
  const busyWorkers = workers.filter((worker) => worker.status === 'busy');
  if (busyWorkers.length > 0) {
    commonBlocks.push({
      reason: 'worker-busy',
      message: `合并被拒:worker ${busyWorkers.map((worker) => worker.name).join(', ')} 正在轮次中 —— 已完成任务的 worker 可能只是在写最终总结;稍等片刻,待每个任务的 worker 都空闲后重试`,
    });
  }
  const unknownWorkers = workers.filter((worker) => worker.status === 'unknown');
  if (unknownWorkers.length > 0) {
    commonBlocks.push({
      reason: 'worker-unknown',
      message: `合并被拒:${unknownWorkers.map((worker) => worker.name).join(', ')} 的 worker 运行状态无法权威观测 —— 未知不等于空闲;请由 tower 主会话重试`,
    });
  }
  if (commonBlocks.length > 0) return result(commonBlocks);

  const branch = observations.branch;
  if (branch === undefined) {
    return block(
      'branch-missing',
      `任务 ${mission.id} 的分支 "${mission.branch}" 不存在 —— 先派发一个 worker 完成该任务再合并`,
    );
  }

  const unmergedDeps = mission.deps.filter((dep) => {
    const dependency = state.missions.find((candidate) => candidate.id === dep);
    return dependency !== undefined && dependency.status !== 'merged' && dependency.status !== 'abandoned';
  });
  if (unmergedDeps.length > 0) {
    return block(
      'deps-unmerged',
      `依赖尚未合并(${unmergedDeps.join(', ')})—— 按依赖流顺序合并`,
    );
  }

  if (mission.kind === 'survey') {
    if (branch.changedFiles.length > 0) {
      return block(
        'read-only-survey',
        `survey 任务 ${mission.id} 是只读的,但 ${mission.branch} 有 ${String(branch.changedFiles.length)} 个改动文件:${branch.changedFiles.slice(0, 5).join(', ')} —— 向该 worker查证;若改动值得保留将它们移到 build 任务的分支上`,
      );
    }
    return result([]);
  }

  if (!branch.baseIsAncestor) {
    return block(
      'stale-base',
      mission.kind === 'artifact'
        ? `${mission.branch} 落后于 base "${state.base}" —— 该分支派发后 base 移动了,现在合并可能把从未针对当前 base 产出或验收过的产物合进去;先运行 tower.rebase({ mission: "${mission.id}" })(它在任务工作树里变基,worker 在轮次中或工作树脏时会拒绝),然后让 worker 在变基后的 tip 上用当前报告与 key_artifacts 运行 tower.complete,把该新请求作为整个 tip 的重新产物验收提出;使用者提出合并请求时立刻记录,否则只在使用者明确批准后记录——然后重试合并`
        : `${mission.branch} 落后于 base "${state.base}" —— 该分支派发后 base 移动了,现在合并可能把从未针对当前 base 构建或评审过的代码合进去;先运行 tower.rebase({ mission: "${mission.id}" })(它在任务工作树里变基,worker 在轮次中或工作树脏时会拒绝,无冲突的变基免除重新评审,包括连续变基),然后重试合并`,
    );
  }
  if (selectedReview === undefined) {
    return block(
      'no-review',
      mission.kind === 'artifact'
        ? `${mission.branch} 在等待产物验收 —— 提交关键产物并说明批准覆盖整个已提交 tip,然后用 tower.review({ status: "clean", merge: "merge", ... }) 记录验收;使用者提出合并请求时立刻记录,否则只在使用者明确批准后记录;不需要独立 reviewer`
        : `${mission.branch} 没有评审 —— 先指派一个 reviewer`,
    );
  }
  if (
    mission.kind === 'artifact' &&
    (selectedReview.reviewer !== 'tower' || selectedReview.mission !== mission.id)
  ) {
    return block(
      'no-review',
      `${mission.branch} 仍在等待 reviewer=tower 记录的、与任务匹配的产物验收 —— ${selectedReview.reviewer} 最近的适用评审不能替代它;提交关键产物与整个 tip 的批准范围,然后记录 tower.review;使用者提出合并请求时立刻记录,否则只在使用者明确批准后记录`,
    );
  }
  if (selectedReview.merge === 'hold') {
    return block(
      'review-hold',
      mission.kind === 'artifact'
        ? `最近的产物验收记录(第 ${String(selectedReview.round)} 轮,来自 ${selectedReview.reviewer})是 hold —— 在后续干净的、带合并批准的产物验收取代它之前不要合并`
        : `最近的适用评审(第 ${String(selectedReview.round)} 轮,来自 ${selectedReview.reviewer})是 hold —— 在后续带合并批准的干净评审取代它之前不要合并`,
    );
  }
  if (selectedReview.status !== 'clean') {
    return block(
      'not-clean',
      mission.kind === 'artifact'
        ? `最近的产物反馈(第 ${String(selectedReview.round)} 轮,来自 ${selectedReview.reviewer})是 "${selectedReview.status}" —— 需要返工并重新做干净的产物验收`
        : `最近的评审(第 ${String(selectedReview.round)} 轮,来自 ${selectedReview.reviewer})是 "${selectedReview.status}" —— 需要一轮干净评审`,
    );
  }
  const mergeVerdict = selectedReview.merge || '';
  if (mergeVerdict !== 'merge' && (mission.kind === 'artifact' || mergeVerdict !== '')) {
    return block(
      'review-not-approved',
      mission.kind === 'artifact'
        ? `最近的干净产物验收(第 ${String(selectedReview.round)} 轮,来自 ${selectedReview.reviewer})的合并结论是 "${mergeVerdict || '(缺失)'}" —— 只有合并结论为 "merge" 的产物验收能通过`
        : `最近的干净评审(第 ${String(selectedReview.round)} 轮,来自 ${selectedReview.reviewer})的合并结论是 "${mergeVerdict}" —— fix-then-merge 不是批准;只有合并结论为 "merge" 的干净评审能通过`,
    );
  }
  if (reviewBinding === 'stale-tip') {
    return block(
      'tip-moved',
      mission.kind === 'artifact'
        ? `${mission.branch} 在产物验收之后移动了(验收于 ${selectedReview.reviewedCommit.slice(0, 7)},tip ${branch.tip.slice(0, 7)}) —— 让 worker 在移动后的 tip 上用当前报告与 key_artifacts 运行 tower.complete,把该新请求作为整个 tip 的重新产物验收提出;使用者提出合并请求时立刻记录,否则只在使用者明确批准后记录——然后重试合并;变基不免除产物验收`
        : `${mission.branch} 在干净评审之后移动了(评审于 ${selectedReview.reviewedCommit.slice(0, 7)},tip ${branch.tip.slice(0, 7)}) —— 需要重新评审`,
    );
  }
  if (mission.kind === 'artifact') {
    if (mission.completionTip === undefined) {
      return block(
        'completion-tip-mismatch',
        `${mission.branch} 有产物验收但没有记录完成 tip —— 该验收无法绑定到一次记录的交付;让 worker 在当前 tip 通过 TowerExec 运行 tower.complete 并给出 key_artifacts,提交那些关键产物与整个 tip 的批准范围,然后记录新的验收;使用者提出合并请求时立刻记录,否则只在使用者明确批准后记录`,
      );
    }
    if (selectedReview.reviewedCommit !== mission.completionTip) {
      return block(
        'completion-tip-mismatch',
        `${mission.branch} 在 ${selectedReview.reviewedCommit.slice(0, 7)} 处被验收,但其验收请求覆盖的是 ${mission.completionTip.slice(0, 7)} —— 记录的验收覆盖的是另一个 tip;让 worker 在当前 tip 通过 TowerExec 运行 tower.complete 并给出 key_artifacts,提交那些关键产物与整个 tip 的批准范围,然后记录新的验收;使用者提出合并请求时立刻记录,否则只在使用者明确批准后记录`,
      );
    }
  }
  const siblingMissions = state.missions.filter(
    (candidate) => candidate.branch === mission.branch && candidate.id !== mission.id,
  );
  if (selectedReview.mission === undefined && siblingMissions.length > 0) {
    return block(
      'review-mission-mismatch',
      `"${mission.branch}" 与其他任务记录 ${siblingMissions.map((sibling) => `${sibling.id} (${sibling.status})`).join(', ')} 共享,而最近的干净评审(第 ${String(selectedReview.round)} 轮,来自 ${selectedReview.reviewer})早于与任务关联的评审 —— 请对 ${mission.id} 重新评审,以便合并检查能分辨审的是哪个任务`,
    );
  }
  const outOfScope = branch.changedFiles.filter(
    (file) => !mission.scope.some((glob) => picomatch.isMatch(file, glob)),
  );
  if (outOfScope.length > 0) {
    return block(
      'out-of-scope',
      `${mission.branch} 改动了任务 ${mission.id} 范围(${mission.scope.join(', ')})之外的文件:${outOfScope.join(', ')} —— tower 必须放宽任务范围(tower.mission 的 scope 补丁)或恢复这些改动`,
    );
  }
  if (observations.checkedOutBranch !== state.base) {
    return block(
      'base-mismatch',
      observations.checkedOutBranch === undefined
        ? `主检出处于游离 HEAD 状态 —— 合并前检出记录的 base 分支 "${state.base}";未合并任何东西`
        : `主检出在 "${observations.checkedOutBranch}" 上,不是记录的 base "${state.base}" —— 切回去(\`git checkout ${state.base}\`)再重试;若开发已移到 "${observations.checkedOutBranch}",先把工作区改设到它(/tower ${observations.checkedOutBranch},或 tower.init({ base: "${observations.checkedOutBranch}" }));未合并任何东西`,
    );
  }
  const dirty = new Set(observations.baseDirtyFiles);
  const blockedDirty = branch.mergeTouchedFiles.filter((file) => dirty.has(file));
  if (blockedDirty.length > 0) {
    return block(
      'base-dirty',
      `主检出在本次合并会覆盖的文件上有未提交改动:${blockedDirty.slice(0, 5).join(', ')} —— 先提交或贮藏它们再重试;未合并任何东西`,
    );
  }
  return result([]);
}

export function rebaseWaiversOf(mission: TowerMission): readonly TowerRebaseWaiver[] {
  const chain = mission.rebaseWaivers ?? [];
  const legacy = mission.lastRebase;
  if (legacy === undefined) return chain;
  const last = chain.at(-1);
  return last !== undefined && last.fromCommit === legacy.fromCommit && last.toCommit === legacy.toCommit
    ? chain
    : [...chain, legacy];
}

function reviewBindingFor(
  mission: TowerMission,
  review: TowerReviewInfo | undefined,
  tip: string | undefined,
): TowerReviewBinding | undefined {
  if (review === undefined || tip === undefined) return undefined;
  if (review.reviewedCommit === tip) return 'exact-tip';
  if (mission.kind === 'artifact') return 'stale-tip';
  const waivers = rebaseWaiversOf(mission);
  let cursor = review.reviewedCommit;
  const visited = new Set([cursor]);
  for (;;) {
    const hop = waivers.find((waiver) => waiver.fromCommit === cursor);
    if (hop === undefined) return 'stale-tip';
    if (hop.toCommit === tip) return 'clean-rebase-waived';
    if (visited.has(hop.toCommit)) return 'stale-tip';
    visited.add(hop.toCommit);
    cursor = hop.toCommit;
  }
}
