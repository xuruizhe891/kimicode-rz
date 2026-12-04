import { createHash, randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import {
  appendFile,
  link,
  mkdir,
  open,
  readFile,
  readdir,
  realpath,
  rename,
  rm,
  stat,
  writeFile,
} from 'node:fs/promises';
import { basename, dirname, join, posix, relative, resolve } from 'node:path';

import picomatch from 'picomatch';

import { listBaseDirtyEntries, snapshotBaseWip } from './baseWip';
import {
  mapWithConcurrency,
  TOWER_FILE_IO_CONCURRENCY,
  TOWER_GIT_CONCURRENCY,
} from './concurrency';
import { parseFrontmatter, readFrontmatterPrefix, renderFrontmatter } from './frontmatter';
import {
  branchExists,
  branchTip,
  checkoutNewLocalBranch,
  commitAllowEmpty,
  commitPaths,
  currentBranch,
  diffNameOnly,
  git,
  GitError,
  hasAnyCommit,
  initRepository,
  isAncestor,
  isInsideRepo,
  isRegisteredWorktree,
  isWorktreeDirty,
  mergeNoFf,
  tryGit,
  worktreeAdd,
  worktreeAddNewBranch,
  worktreeRemove,
  type GitOptions,
} from './git';
import { readMarkdownDirCached } from './inboxCache';
import { evaluateMissionGate, rebaseWaiversOf } from './missionGate';
import type { TowerMissionGateResult, TowerMissionGitObservations } from './missionGate';
import {
  ACTIVITY_LOG,
  BROADCAST_NAME,
  FINDINGS_DIR,
  INBOX_DIR,
  LOG_DIR,
  MISSIONS_DIR,
  MISSIONS_INDEX,
  REVIEWS_DIR,
  STATE_FILE,
  TOWER_NAME,
  TOWER_ROOT,
  WORKTREES_DIR,
  isReservedTowerAgentName,
  dateDash,
  findingFileName,
  inboxFileName,
  missionFileName,
  reviewFileName,
  slugify,
  targetSlug,
} from './paths';
import type {
  TowerFindingSeverity,
  TowerFindingType,
  TowerInboxItem,
  TowerMission,
  TowerMissionKind,
  TowerMissionStatus,
  TowerReviewInfo,
  TowerRosterEntry,
  TowerState,
} from './types';

export class TowerProtocolError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TowerProtocolError';
  }
}

export const MAX_REVIEW_ROUNDS = 5;

export type TowerReanchorRelation = 'no-branch' | 'up-to-date' | 'stale';

export interface TowerReanchorMissionDigest {
  readonly id: string;
  readonly branch: string;
  readonly relation: TowerReanchorRelation;
  readonly branchTip?: string;
}

export interface TowerReanchorDigest {
  readonly from: string;
  readonly to: string;
  readonly baseTip: string;
  readonly missions: readonly TowerReanchorMissionDigest[];
}

export interface TowerInitResult {
  readonly base: string;
  readonly created: boolean;
  readonly retiredAgents: readonly string[];
  readonly checkout: string;
  readonly rebasedFrom?: string;
  readonly rebaseDigest?: TowerReanchorDigest;
  readonly openMissions: readonly string[];
}

export interface TowerPlanInput {
  readonly title: string;
  readonly scope: readonly string[];
  readonly tasks?: readonly string[];
  readonly context?: string;
  readonly deps?: readonly string[];
  readonly kind?: TowerMissionKind;
}

export interface TowerSendInput {
  readonly to: string;
  readonly subject: string;
  readonly body: string;
  readonly scope?: string;
  readonly action?: string;
  readonly consentRef?: string;
}

export interface TowerSendResult {
  readonly item: TowerInboxItem;
  readonly missionId?: string;
  readonly activityLogError?: string;
}

export interface TowerCompleteResult {
  readonly mission?: TowerMission;
  readonly recoveredAt?: string;
  readonly message?: TowerSendResult;
  readonly notificationCreated: boolean;
  readonly notificationError?: string;
  readonly activityLogError?: string;
}

interface TowerCompletionLockedOptions {
  readonly validateOnly?: boolean;
  readonly completionPrepared?: boolean;
  readonly inboxItems?: readonly TowerInboxItem[];
}

export interface TowerFindingInput {
  readonly type: TowerFindingType;
  readonly title: string;
  readonly severity?: TowerFindingSeverity;
  readonly summary: string;
  readonly location?: string;
  readonly details: string;
  readonly suggestedFix: string;
}

export interface TowerReviewInput {
  readonly target: string;
  readonly status: string;
  readonly merge: string;
  readonly findings: string;
  readonly checks?: readonly string[];
  readonly decision: string;
  readonly acceptanceTip?: string;
}

export interface TowerReviewResult {
  readonly review: TowerReviewInfo;
  readonly storedMessages: readonly TowerSendResult[];
  readonly notificationError?: string;
  readonly activityLogError?: string;
}

interface TowerReviewLockedOptions {
  readonly validateOnly?: boolean;
  readonly existing: readonly TowerReviewInfo[];
  readonly nextReviewSeq: number;
  readonly reviewedCommit: string;
  readonly inboxItems: readonly TowerInboxItem[];
  readonly activityLogRefs: Map<string, boolean>;
}

export interface TowerMissionPatch {
  readonly status?: TowerMissionStatus;
  readonly note?: string;
  readonly blocker?: string;
  readonly clearBlockers?: boolean;
  readonly taskDone?: string;
  readonly taskDrop?: { readonly text: string; readonly reason?: string };
  readonly owner?: string;
  readonly scope?: readonly string[];
  readonly spawnBase?: string;
}

export interface TowerAddWorktreeResult {
  readonly rel: string;
  readonly spawnBase?: string;
}

export interface TowerStoreOptions {
  readonly stateLockTimeoutMs?: number;
  readonly stateLockPollMs?: number;
}

export interface TowerMissionRuntimeOptions {
  readonly activeAgentIds?: ReadonlySet<string> | (() => ReadonlySet<string>);
}

export interface TowerMergeResult {
  readonly status: 'merged' | 'advanced' | 'noop';
  readonly mergeCommit: string;
  readonly evaluatedBranchTip: string;
  readonly currentBranchTip: string;
  readonly conflictsWith: ReadonlyArray<{
    readonly branch: string;
    readonly files: readonly string[];
  }>;
  readonly noop?: boolean;
}

export interface TowerRebaseMissionResult {
  readonly status: 'up-to-date' | 'rebased' | 'conflict';
  readonly fromCommit?: string;
  readonly toCommit?: string;
  readonly files?: readonly string[];
}

export interface TowerTeardownOptions {
  readonly force?: boolean;
  readonly exclude?: readonly string[];
  readonly dryRun?: boolean;
  readonly liveAgentIds?: ReadonlySet<string>;
}

const FINDING_TYPES: readonly TowerFindingType[] = ['bug', 'improve', 'vuln', 'idea'];
const PREPARED_OPERATION_TIMEOUT_MS = 60_000;
const MISSIONS_INDEX_CLOSED_PREVIEW = 5;
const PREPARED_OPERATION_MAX_BACKOFF_MS = 100;

interface TowerStateSnapshot {
  readonly raw: string;
  readonly state: TowerState;
}

class TowerPreparationConflict extends Error {}

const STATUS_EMOJI: Record<TowerMissionStatus, string> = {
  planned: '🟡',
  active: '🔵',
  completed: '🟢',
  blocked: '🔴',
  paused: '⏸️',
  merged: '✅',
  abandoned: '🚫',
};

function isOpenMission(mission: Pick<TowerMission, 'status'>): boolean {
  return mission.status !== 'merged' && mission.status !== 'abandoned';
}

function missionNumber(id: string): number {
  const n = Number.parseInt(id.replace(/^M/, ''), 10);
  return Number.isNaN(n) ? 0 : n;
}

function scopeStem(raw: string): string {
  return raw.replace(/\/\*\*?$/, '').replace(/\/+$/, '').replace(/\*+$/, '');
}

export function scopesOverlap(a: readonly string[], b: readonly string[]): boolean {
  for (const rawA of a) {
    const stemA = scopeStem(rawA);
    if (stemA.length === 0) continue;
    for (const rawB of b) {
      const stemB = scopeStem(rawB);
      if (stemB.length === 0) continue;
      if (stemA === stemB || stemA.startsWith(`${stemB}/`) || stemB.startsWith(`${stemA}/`)) {
        return true;
      }
    }
  }
  return false;
}

function depPathExists(fromId: string, toId: string, byId: ReadonlyMap<string, TowerMission>): boolean {
  const seen = new Set<string>();
  const queue = [fromId];
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current === toId) return true;
    if (seen.has(current)) continue;
    seen.add(current);
    const mission = byId.get(current);
    if (mission === undefined || !isOpenMission(mission)) continue;
    for (const dep of mission.deps) {
      if (!seen.has(dep)) queue.push(dep);
    }
  }
  return false;
}

function autoDepNote(mission: TowerMission, other: TowerMission): string {
  return `自动依赖 ${other.id}:范围与 ${other.id} 重叠("${other.scope.join(', ')}")——合并按依赖顺序串行,共享文件按依赖顺序并入而不是冲突`;
}

function addAutoDeps(
  mission: TowerMission,
  candidates: readonly TowerMission[],
  byId: ReadonlyMap<string, TowerMission>,
): void {
  if (mission.kind === 'survey') return;
  for (const other of candidates) {
    if (other.id === mission.id || other.kind === 'survey') continue;
    if (!scopesOverlap(mission.scope, other.scope)) continue;
    if (depPathExists(mission.id, other.id, byId) || depPathExists(other.id, mission.id, byId)) {
      continue;
    }
    mission.deps.push(other.id);
    mission.notes.push(autoDepNote(mission, other));
  }
}

export function resolveMissionByBranch(
  state: TowerState,
  branch: string,
): TowerMission | undefined {
  let resolved: TowerMission | undefined;
  for (const mission of state.missions) {
    if (mission.branch !== branch || !isOpenMission(mission)) continue;
    if (resolved === undefined || missionNumber(mission.id) > missionNumber(resolved.id)) {
      resolved = mission;
    }
  }
  return resolved;
}

function unownedBranchMessage(branch: string): string {
  return `分支 "${branch}" 已存在于 git 但不归任何 tower 任务所有(它在规划之后出现)—— 拒绝让 worker 在不相关的历史上起步;该分支若属过期就删除或改名,或用新标题重新规划该任务`;
}

export async function assertLocalBaseBranch(repoRoot: string, base: string): Promise<void> {
  if (!(await branchExists(repoRoot, base))) {
    throw new TowerProtocolError(
      `base 分支 "${base}" 不是本地分支 —— 合并要落到本地分支,远程跟踪引用与标签不被接受;请先创建本地分支`,
    );
  }
}

export class TowerStore {
  private readonly stateLockTimeoutMs: number;
  private readonly stateLockPollMs: number;

  constructor(
    readonly repoRoot: string,
    options: TowerStoreOptions = {},
  ) {
    this.stateLockTimeoutMs = options.stateLockTimeoutMs ?? 10_000;
    this.stateLockPollMs = options.stateLockPollMs ?? 10;
  }

  private async runPrepared<TPrepared, TResult>(
    prepare: () => Promise<TPrepared>,
    commit: (prepared: TPrepared) => Promise<TResult>,
  ): Promise<TResult> {
    const deadline = Date.now() + PREPARED_OPERATION_TIMEOUT_MS;
    let backoffMs = this.stateLockPollMs;
    for (;;) {
      const prepared = await prepare();
      try {
        return await commit(prepared);
      } catch (error) {
        if (!(error instanceof TowerPreparationConflict)) throw error;
        if (Date.now() >= deadline) {
          throw new TowerProtocolError(
            `准备操作期间 tower 协议输入在 ${String(PREPARED_OPERATION_TIMEOUT_MS)} 毫秒内持续变化;未写入过期快照,请重试该工具调用`,
          );
        }
        if (backoffMs > 0) {
          await new Promise<void>((resolve) => {
            setTimeout(resolve, backoffMs);
          });
        }
        backoffMs = Math.min(backoffMs * 2, PREPARED_OPERATION_MAX_BACKOFF_MS);
      }
    }
  }

  private async withStateLock<T>(fn: () => Promise<T>): Promise<T> {
    return this.withProtocolLock(`${this.abs(STATE_FILE)}.lock`, 'state', fn);
  }

  private async withInboxPublicationLock<T>(fn: () => Promise<T>): Promise<T> {
    return this.withProtocolLock(`${this.abs(INBOX_DIR)}.lock`, 'inbox publication', fn);
  }

  private async withCompletionLock<T>(fn: () => Promise<T>): Promise<T> {
    return this.withStateLock(() => this.withInboxPublicationLock(fn));
  }

  private async withProtocolLock<T>(
    lockPath: string,
    kind: 'state' | 'inbox publication',
    fn: () => Promise<T>,
  ): Promise<T> {
    const deadline = Date.now() + this.stateLockTimeoutMs;
    const token = randomUUID();
    let lastStaleCheckAt = 0;
    while (!(await this.tryAcquireStateLock(lockPath, token))) {
      const now = Date.now();
      if (now - lastStaleCheckAt >= 250) {
        lastStaleCheckAt = now;
        if (await this.reapStaleStateLock(lockPath)) continue;
      }
      if (now >= deadline) {
        let holder = '';
        let sameProcess = false;
        try {
          const content = (await readFile(lockPath, 'utf8')).trim();
          holder = ` — 由 ${content} 持有`;
          sameProcess = Number(/^pid=(\d+)\b/.exec(content)?.[1]) === process.pid;
        } catch {
        }
        const explanation = sameProcess
          ? kind === 'state'
            ? '本进程内另一个 tower 工具调用正在写 state.json;等它写完'
            : '本进程内另一个 tower 工具调用正在发布收件箱信息;等它发完'
          : kind === 'state'
            ? '另一个 tower 进程可能在写 state.json;已确认不存活的持有者会被自动回收,若持续出现请检查持有者'
            : '另一个 tower 进程可能在发布收件箱信息;已确认不存活的持有者会被自动回收,若持续出现请检查持有者';
        throw new TowerProtocolError(
          `等待 tower ${kind} 锁 "${lockPath}"${holder} 超时(${String(this.stateLockTimeoutMs)} 毫秒)—— ${explanation}`,
        );
      }
      await new Promise<void>((resolve) => {
        setTimeout(resolve, this.stateLockPollMs);
      });
    }
    try {
      return await fn();
    } finally {
      await this.releaseStateLock(lockPath, token);
    }
  }

  private async reapStaleStateLock(lockPath: string): Promise<boolean> {
    if ((await this.readDeadStateLockHolder(lockPath)) === undefined) return false;
    const guard = await this.acquireStateLockReaper(lockPath);
    if (guard === undefined) return false;
    try {
      const content = await this.readDeadStateLockHolder(lockPath);
      if (content === undefined) return false;
      if ((await this.readDeadStateLockHolder(lockPath)) !== content) return false;
      try {
        await rm(lockPath);
        return true;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false;
        throw error;
      }
    } finally {
      await this.releaseStateLockReaper(guard);
    }
  }

  private async readDeadStateLockHolder(lockPath: string): Promise<string | undefined> {
    let content: string;
    try {
      content = await readFile(lockPath, 'utf8');
    } catch {
      return undefined;
    }
    const pid = Number(/^pid=(\d+)\b/.exec(content)?.[1]);
    if (!Number.isSafeInteger(pid) || pid <= 0 || !(await this.stateLockHolderIsDead(pid))) {
      return undefined;
    }
    return content;
  }

  private async stateLockReaperRef(lockPath: string): Promise<string> {
    let canonical: string;
    try {
      canonical = join(await realpath(dirname(lockPath)), basename(lockPath));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      canonical = resolve(
        await realpath(this.repoRoot),
        relative(this.repoRoot, lockPath),
      );
    }
    const suffix = createHash('sha256').update(canonical).digest('hex');
    return `refs/tower/state-lock-reaper-${suffix}`;
  }

  private async readStateLockReaper(ref: string): Promise<string | undefined> {
    try {
      return await git(this.repoRoot, ['rev-parse', '--verify', '--quiet', ref]);
    } catch (error) {
      if (error instanceof GitError && error.exitCode === 1) return undefined;
      throw error;
    }
  }

  private async acquireStateLockReaper(
    lockPath: string,
  ): Promise<{ readonly ref: string; readonly token: string } | undefined> {
    const ref = await this.stateLockReaperRef(lockPath);
    const current = await this.readStateLockReaper(ref);
    if (current !== undefined) {
      const holder = await git(this.repoRoot, ['cat-file', '-p', current]);
      const pid = Number(/^pid=(\d+)\b/.exec(holder)?.[1]);
      if (!Number.isSafeInteger(pid) || pid <= 0 || !(await this.stateLockHolderIsDead(pid))) {
        return undefined;
      }
    }
    const token = await git(this.repoRoot, ['hash-object', '-w', '--stdin'], {
      input: `pid=${String(process.pid)} since=${new Date().toISOString()} token=${randomUUID()}`,
    });
    try {
      await git(this.repoRoot, [
        'update-ref',
        ref,
        token,
        current ?? '',
      ]);
      return { ref, token };
    } catch (error) {
      if (error instanceof GitError) {
        const after = await this.readStateLockReaper(ref);
        if (after === token) return { ref, token };
        if (after !== current || /reference already exists|but expected/.test(error.stderr)) {
          return undefined;
        }
      }
      throw error;
    }
  }

  private async releaseStateLockReaper(guard: {
    readonly ref: string;
    readonly token: string;
  }): Promise<void> {
    try {
      await git(this.repoRoot, ['update-ref', '-d', guard.ref, guard.token]);
    } catch (error) {
      if (error instanceof GitError) {
        const current = await this.readStateLockReaper(guard.ref);
        if (current === undefined || current !== guard.token) return;
      }
      throw error;
    }
  }

  private async stateLockHolderIsDead(pid: number): Promise<boolean> {
    if (pid === process.pid) return false;
    try {
      process.kill(pid, 0);
      return false;
    } catch (error) {
      return (error as NodeJS.ErrnoException).code === 'ESRCH';
    }
  }

  private async releaseStateLock(lockPath: string, token: string): Promise<void> {
    let content: string;
    try {
      content = await readFile(lockPath, 'utf8');
    } catch {
      return;
    }
    if (!content.includes(`token=${token}`)) return;
    await rm(lockPath, { force: true });
  }

  private async tryAcquireStateLock(lockPath: string, token: string): Promise<boolean> {
    try {
      const handle = await open(lockPath, 'wx');
      try {
        await handle.writeFile(
          `pid=${String(process.pid)} since=${new Date().toISOString()} token=${token}`,
          'utf8',
        );
        return true;
      } catch (error) {
        await rm(lockPath, { force: true });
        throw error;
      } finally {
        await handle.close();
      }
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code === 'EEXIST') return false;
      if (code === 'ENOENT') {
        throw await this.stateMissingError();
      }
      throw error;
    }
  }

  async isInitialized(): Promise<boolean> {
    try {
      await readFile(this.abs(STATE_FILE), 'utf8');
      return true;
    } catch {
      return false;
    }
  }

  async isStateLost(): Promise<boolean> {
    if (await this.isInitialized()) return false;
    return existsSync(this.abs(TOWER_ROOT));
  }

  private async stateMissingError(): Promise<TowerProtocolError> {
    if (await this.isStateLost()) {
      return new TowerProtocolError(
        'tower 状态已丢失:.tower/comms/state.json 缺失但 .tower/ 目录仍在 —— tower 曾在此初始化,其 comms 状态被删除了(例如被 git clean),此前记录的全部任务、名册与评审历史已丢失。本操作被拒绝,而不是在空历史上静默执行;tower.status 会报告该丢失,tower.send/tower.complete 会自动恢复一个最小状态(带 recoveredAt 时间戳)',
      );
    }
    return new TowerProtocolError(
      '本仓库尚未初始化 tower——请先运行 tower.init()',
    );
  }

  async ensureRepository(base?: string): Promise<void> {
    if (await isInsideRepo(this.repoRoot)) return;
    await initRepository(this.repoRoot);
    const unborn = (await tryGit(this.repoRoot, ['symbolic-ref', '--short', 'HEAD'])) ?? 'main';
    const resolvedBase = base ?? unborn;
    if (resolvedBase !== unborn) {
      await checkoutNewLocalBranch(this.repoRoot, resolvedBase);
    }
    const dirty = await listBaseDirtyEntries(this.repoRoot);
    if (dirty.length === 0) {
      await commitAllowEmpty(this.repoRoot, 'tower: init');
      return;
    }
    await commitPaths(
      this.repoRoot,
      dirty.map((entry) => entry.path),
      `tower: 未提交的 base 检出改动快照 (base ${resolvedBase})`,
    );
  }

  async init(sessionId?: string, base?: string): Promise<TowerInitResult> {
    await this.ensureRepository(base);
    if (!(await hasAnyCommit(this.repoRoot))) {
      throw new TowerProtocolError(
        '本仓库还没有任何提交——请先创建一个初始提交',
      );
    }
    await mkdir(dirname(this.abs(STATE_FILE)), { recursive: true });
    return this.withStateLock(async () => {
      if (await this.isInitialized()) {
        const loaded = await this.load();
        let rebasedFrom: string | undefined;
        let rebaseDigest: TowerReanchorDigest | undefined;
        let state = loaded;
        if (base !== undefined && base !== loaded.base) {
          const reanchor = await this.reanchorLocked(loaded, base);
          rebasedFrom = reanchor.digest.from;
          rebaseDigest = reanchor.digest;
          state = reanchor.state;
        }
        const retiredAgents = await this.adoptForeignRoster(state, sessionId);
        return {
          base: state.base,
          created: false,
          retiredAgents,
          checkout: await this.checkedOutBranch(),
          rebasedFrom,
          rebaseDigest,
          openMissions: state.missions.filter(isOpenMission).map((m) => m.id),
        };
      }

      const checkout = await this.checkedOutBranch();
      let resolvedBase: string;
      if (base !== undefined) {
        await assertLocalBaseBranch(this.repoRoot, base);
        resolvedBase = base;
      } else {
        if (checkout === 'HEAD') {
          throw new TowerProtocolError(
            'HEAD 处于游离状态,无法确定 base 分支——请显式传入 base 分支',
          );
        }
        resolvedBase = checkout;
      }

      for (const dir of [INBOX_DIR, FINDINGS_DIR, REVIEWS_DIR, MISSIONS_DIR, LOG_DIR, WORKTREES_DIR]) {
        await mkdir(this.abs(dir), { recursive: true });
      }
      await this.ensureGitExclude();

      const state: TowerState = {
        version: 1,
        base: resolvedBase,
        mode: 'branch',
        createdAt: new Date().toISOString(),
        sessionId,
        roster: { agents: [] },
        missions: [],
      };
      await this.save(state);
      await writeFile(this.abs(ACTIVITY_LOG), '', 'utf8');
      await this.renderMissionsIndex(state);
      await this.appendLog(TOWER_NAME, 'init', { mode: state.mode, base: resolvedBase }, MISSIONS_INDEX);
      return { base: resolvedBase, created: true, retiredAgents: [], checkout, openMissions: [] };
    });
  }

  private async reanchorLocked(
    state: TowerState,
    base: string,
  ): Promise<{ readonly digest: TowerReanchorDigest; readonly state: TowerState }> {
    await assertLocalBaseBranch(this.repoRoot, base);
    const baseTip = await branchTip(this.repoRoot, base);
    const open = state.missions.filter(isOpenMission);
    const missions: TowerReanchorMissionDigest[] = [];
    for (const mission of open) {
      if (!(await branchExists(this.repoRoot, mission.branch))) {
        missions.push({ id: mission.id, branch: mission.branch, relation: 'no-branch' });
        continue;
      }
      const branchTipForMission = await branchTip(this.repoRoot, mission.branch);
      missions.push({
        id: mission.id,
        branch: mission.branch,
        relation: (await isAncestor(this.repoRoot, baseTip, branchTipForMission))
          ? 'up-to-date'
          : 'stale',
        branchTip: branchTipForMission,
      });
    }
    const digest: TowerReanchorDigest = {
      from: state.base,
      to: base,
      baseTip,
      missions,
    };
    const next = { ...state, base };
    await this.save(next);
    await this.appendLog(TOWER_NAME, 'rebase', {
      from: digest.from,
      to: base,
      open_missions: open.length > 0 ? open.length : undefined,
      relations:
        missions.length > 0
          ? missions.map((mission) => `${mission.id}:${mission.relation}`).join(',')
          : undefined,
    });
    return { digest, state: next };
  }

  async rebase(base: string): Promise<TowerReanchorDigest | undefined> {
    return this.withStateLock(async () => {
      const state = await this.load();
      if (state.base === base) return undefined;
      return (await this.reanchorLocked(state, base)).digest;
    });
  }

  private async checkedOutBranch(): Promise<string> {
    return (await tryGit(this.repoRoot, ['rev-parse', '--abbrev-ref', 'HEAD'])) ?? 'HEAD';
  }

  private async adoptForeignRoster(
    state: TowerState,
    sessionId: string | undefined,
  ): Promise<readonly string[]> {
    if (sessionId === undefined || state.sessionId === sessionId) return [];
    const previous = state.sessionId;
    const stale = state.roster.agents.filter((agent) => agent.sessionId !== sessionId);
    state.roster.agents.splice(
      0,
      state.roster.agents.length,
      ...state.roster.agents.filter((agent) => agent.sessionId === sessionId),
    );
    state.sessionId = sessionId;
    await this.save(state);
    await this.appendLog(TOWER_NAME, 'adopt', {
      session: sessionId,
      previous: previous ?? 'unknown',
      retired: stale.length > 0 ? stale.map((agent) => agent.name).join(',') : undefined,
    });
    return stale.map((agent) => agent.name);
  }

  async adopt(sessionId: string): Promise<readonly string[]> {
    try {
      await readFile(this.abs(STATE_FILE), 'utf8');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw error;
    }
    return this.withStateLock(async () => {
      const state = await this.load();
      return this.adoptForeignRoster(state, sessionId);
    });
  }

  async release(sessionId: string): Promise<void> {
    if (!(await this.isInitialized())) return;
    await this.withStateLock(async () => {
      const state = await this.load();
      if (state.sessionId !== sessionId) return;
      state.sessionId = undefined;
      await this.save(state);
      await this.appendLog(TOWER_NAME, 'release', { session: sessionId });
    });
  }

  private async ensureGitExclude(): Promise<void> {
    const gitDir = (await readGitDir(this.repoRoot)) ?? join(this.repoRoot, '.git');
    const excludePath = join(gitDir, 'info', 'exclude');
    await mkdir(dirname(excludePath), { recursive: true });
    let existing = '';
    try {
      existing = await readFile(excludePath, 'utf8');
    } catch {
    }
    if (existing.split(/\r?\n/).some((line) => line.trim() === '.tower/')) return;
    await appendFile(excludePath, `${existing.endsWith('\n') || existing.length === 0 ? '' : '\n'}.tower/\n`, 'utf8');
  }

  async load(): Promise<TowerState> {
    return (await this.loadSnapshot()).state;
  }

  private async loadSnapshot(): Promise<TowerStateSnapshot> {
    let raw: string;
    try {
      raw = await readFile(this.abs(STATE_FILE), 'utf8');
    } catch {
      throw await this.stateMissingError();
    }
    const state = JSON.parse(raw) as TowerState;
    for (const mission of state.missions) {
      mission.kind ??= 'build';
    }
    return { raw, state };
  }

  private async assertPreparationCurrent(
    snapshot: TowerStateSnapshot,
    inboxFiles?: readonly string[],
    reviewFiles?: readonly string[],
  ): Promise<TowerState> {
    const current = await this.loadSnapshot();
    if (current.raw !== snapshot.raw) throw new TowerPreparationConflict();
    if (inboxFiles !== undefined) {
      await this.assertDirectoryCurrent(INBOX_DIR, inboxFiles, (file) => file.endsWith('.md'));
    }
    if (reviewFiles !== undefined) {
      await this.assertDirectoryCurrent(
        REVIEWS_DIR,
        reviewFiles,
        (file) => file.startsWith('review-') && file.endsWith('.md'),
      );
    }
    return current.state;
  }

  private async assertDirectoryCurrent(
    dir: string,
    expected: readonly string[],
    include: (file: string) => boolean,
  ): Promise<void> {
    let files: string[];
    try {
      files = await readdir(this.abs(dir));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        files = [];
      } else {
        throw error;
      }
    }
    const current = files.filter(include).toSorted();
    if (current.length !== expected.length || current.some((file, index) => file !== expected[index])) {
      throw new TowerPreparationConflict();
    }
  }

  async loadOrRecover(): Promise<TowerState> {
    if (await this.isInitialized()) return this.load();
    if (!(await this.isStateLost())) {
      throw new TowerProtocolError(
        '本仓库尚未初始化 tower——请先运行 tower.init()',
      );
    }
    return this.recoverMinimalState();
  }

  private async recoverMinimalState(): Promise<TowerState> {
    for (const dir of [INBOX_DIR, FINDINGS_DIR, REVIEWS_DIR, MISSIONS_DIR, LOG_DIR, WORKTREES_DIR]) {
      await mkdir(this.abs(dir), { recursive: true });
    }
    return this.withStateLock(async () => {
      if (await this.isInitialized()) return this.load();
      const checkout = await this.checkedOutBranch();
      if (checkout === 'HEAD') {
        throw new TowerProtocolError(
          'tower 状态已丢失,且检出处于游离 HEAD —— 恢复的最小状态会把当前检出分支当作它的 base,而游离 HEAD 提供不了这个;检出先前的 base 分支后重试,或用显式 base 运行 tower.init',
        );
      }
      const now = new Date().toISOString();
      const state: TowerState = {
        version: 1,
        base: checkout,
        mode: 'branch',
        createdAt: now,
        recoveredAt: now,
        roster: { agents: [] },
        missions: [],
      };
      await this.save(state);
      await this.renderMissionsIndex(state);
      await this.appendLog(
        TOWER_NAME,
        'state.recovered',
        { base: checkout, recovered_at: now },
        MISSIONS_INDEX,
      );
      return state;
    });
  }

  async resolveMessagingCaller(
    state: TowerState,
    agentId: string,
  ): Promise<{ readonly caller: string; readonly state: TowerState; readonly placeholder?: boolean }> {
    if (agentId === 'main' || state.recoveredAt === undefined) {
      return { caller: this.resolveCallerName(state, agentId), state };
    }
    const entry = this.resolveAgent(state, agentId);
    if (entry !== undefined) return { caller: entry.name, state };
    await this.registerAgent({
      name: agentId,
      agentId,
      kind: 'worker',
      spawnedAt: state.recoveredAt,
    });
    await this.appendLog(TOWER_NAME, 'roster.placeholder', {
      agent: agentId,
      recovered_at: state.recoveredAt,
    });
    return { caller: agentId, state: await this.load(), placeholder: true };
  }

  private async save(state: TowerState): Promise<void> {
    const file = this.abs(STATE_FILE);
    const tmp = `${file}.tmp-${String(process.pid)}-${randomUUID()}`;
    try {
      await writeFile(tmp, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
      await rename(tmp, file);
    } catch (error) {
      await rm(tmp, { force: true });
      throw error;
    }
  }

  async appendLog(
    actor: string,
    action: string,
    details: Readonly<Record<string, string | number | undefined>> = {},
    ref?: string,
  ): Promise<void> {
    const kv = Object.entries(details)
      .filter((entry): entry is [string, string | number] => entry[1] !== undefined)
      .map(([key, value]) => `${key}=${value}`)
      .join(' ');
    const parts = [new Date().toISOString(), actor, action];
    if (kv.length > 0) parts.push(kv);
    if (ref !== undefined) parts.push(`ref=${ref}`);
    await appendFile(this.abs(ACTIVITY_LOG), `${parts.join(' ')}\n`, 'utf8');
  }

  async recentLog(lines: number): Promise<readonly string[]> {
    let content = '';
    try {
      content = await readFile(this.abs(ACTIVITY_LOG), 'utf8');
    } catch {
      return [];
    }
    const all = content.split('\n').filter((line) => line.trim().length > 0);
    return all.slice(-lines);
  }

  resolveAgent(state: TowerState, agentId: string): TowerRosterEntry | undefined {
    let resolved: TowerRosterEntry | undefined;
    for (const agent of state.roster.agents) {
      if (agent.agentId === agentId) resolved = agent;
    }
    return resolved;
  }

  resolveCallerName(state: TowerState, agentId: string): string {
    if (agentId === 'main') return TOWER_NAME;
    const entry = this.resolveAgent(state, agentId);
    if (entry === undefined) {
      throw new TowerProtocolError(
        `agent "${agentId}" 不是 tower 参与者 —— 只有派发出的 worker、reviewer 与 tower 本身能使用 tower 工具`,
      );
    }
    return entry.name;
  }

  findAgent(state: TowerState, name: string): TowerRosterEntry | undefined {
    return state.roster.agents.find((agent) => agent.name === name);
  }

  findByName(state: TowerState, name: string): TowerRosterEntry | undefined {
    return this.findAgent(state, name);
  }

  async registerAgent(entry: TowerRosterEntry): Promise<void> {
    await this.withStateLock(async () => {
      const state = await this.load();
      this.registerAgentLocked(entry, state);
      await this.save(state);
    });
  }

  async registerSpawnedAgent(
    entry: TowerRosterEntry,
    mission?: { readonly id: string; readonly owner: string },
  ): Promise<void> {
    await this.withStateLock(async () => {
      const state = await this.load();
      this.registerAgentLocked(entry, state);
      if (mission === undefined) {
        await this.save(state);
        return;
      }
      await this.updateMissionLocked(
        TOWER_NAME,
        mission.id,
        { status: 'active', owner: mission.owner },
        state,
        { silent: true, forceSave: true },
      );
    });
  }

  private registerAgentLocked(entry: TowerRosterEntry, state: TowerState): void {
    if (entry.name.trim().length === 0 || entry.name.trim() !== entry.name) {
      throw new TowerProtocolError(
        `tower agent 名称 "${entry.name}" 不能为空,也不能带首尾空白`,
      );
    }
    if (isReservedTowerAgentName(entry.name)) {
      throw new TowerProtocolError(
        `tower agent 名称 "${entry.name}" 被 tower 协议保留——请换一个名字`,
      );
    }
    for (let index = state.roster.agents.length - 1; index >= 0; index -= 1) {
      if (state.roster.agents[index]!.agentId === entry.agentId) {
        state.roster.agents.splice(index, 1);
      }
    }
    if (this.findAgent(state, entry.name) !== undefined) {
      throw new TowerProtocolError(`tower agent 名称 "${entry.name}" 已注册`);
    }
    state.roster.agents.push({
      ...entry,
      lastInboxReadAt: entry.lastInboxReadAt ?? entry.spawnedAt,
    });
  }

  async markAgentDied(
    agentId: string,
    status: string,
    reason?: string,
    sessionId?: string,
  ): Promise<TowerRosterEntry | undefined> {
    return this.withStateLock(async () => {
      const state = await this.load();
      if (sessionId !== undefined && state.sessionId !== undefined && state.sessionId !== sessionId) {
        return undefined;
      }
      const index = state.roster.agents.findLastIndex((agent) => agent.agentId === agentId);
      const existing = state.roster.agents[index];
      if (existing === undefined) return undefined;
      if (existing.diedAt !== undefined) return existing;
      const entry: TowerRosterEntry = {
        ...existing,
        diedAt: new Date().toISOString(),
        deathStatus: status,
        deathReason: reason,
      };
      state.roster.agents[index] = entry;
      await this.save(state);
      const mission = state.missions.find((m) => m.id === entry.missionId);
      await this.appendLog(
        TOWER_NAME,
        'died',
        {
          name: entry.name,
          agent: agentId,
          kind: entry.kind,
          status,
          reason: reason === undefined ? undefined : reason.replaceAll(/\s+/g, ' ').slice(0, 200),
          mission: entry.missionId,
          target: entry.reviewTarget,
          session: sessionId,
          pid: process.pid,
        },
        mission !== undefined ? join(MISSIONS_DIR, missionFileName(mission.id, mission.slug)) : undefined,
      );
      return entry;
    });
  }

  async clearAgentDied(agentId: string, sessionId?: string): Promise<boolean> {
    return this.withStateLock(async () => {
      const state = await this.load();
      if (sessionId !== undefined && state.sessionId !== undefined && state.sessionId !== sessionId) {
        return false;
      }
      const index = state.roster.agents.findLastIndex((agent) => agent.agentId === agentId);
      const existing = state.roster.agents[index];
      if (existing === undefined || existing.diedAt === undefined) return false;
      const entry: TowerRosterEntry = {
        ...existing,
        diedAt: undefined,
        deathStatus: undefined,
        deathReason: undefined,
      };
      state.roster.agents[index] = entry;
      await this.save(state);
      await this.appendLog(TOWER_NAME, 'revived', {
        name: entry.name,
        agent: agentId,
        kind: entry.kind,
        session: sessionId,
        pid: process.pid,
      });
      return true;
    });
  }

  async plan(input: readonly TowerPlanInput[]): Promise<readonly TowerMission[]> {
    if (input.length === 0) {
      throw new TowerProtocolError('tower.plan 至少需要一个任务');
    }
    return this.withStateLock(async () => {
      const state = await this.load();
      const startIndex = state.missions.length;

      const missions: TowerMission[] = input.map((item, index) => {
        const n = startIndex + index + 1;
        const slug = slugify(item.title, 40);
        return {
          id: `M${n}`,
          title: item.title,
          slug,
          kind: item.kind ?? 'build',
          scope: [...item.scope],
          branch: `feat/${slug}`,
          worktree: `wt-${n}`,
          deps: [...(item.deps ?? [])],
          status: 'planned',
          context:
            item.context !== undefined && item.context.trim().length > 0
              ? item.context.trim()
              : undefined,
          tasks: (item.tasks ?? []).map((text) => ({ text, done: false })),
          notes: [],
          blockers: [],
        };
      });

      const knownIds = new Set([...state.missions.map((m) => m.id), ...missions.map((m) => m.id)]);
      for (const mission of missions) {
        for (const dep of mission.deps) {
          if (!knownIds.has(dep)) {
            throw new TowerProtocolError(`任务 ${mission.id} 依赖了未知任务 "${dep}"`);
          }
        }
      }
      const takenBranches = new Map(
        state.missions.map((m): [string, TowerMission] => [m.branch, m]),
      );
      for (const mission of missions) {
        const existing = takenBranches.get(mission.branch);
        if (existing !== undefined) {
          throw new TowerProtocolError(
            `任务 ${mission.id} 的分支 "${mission.branch}" 已被 ${existing.id}(${existing.status})"${existing.title}" 占用 —— 请改动标题使其 slug 不同;分支到任务的解析必须保持无歧义。slug 只保留 ASCII 字母与数字,因此完全不含 ASCII 词的标题(纯中文、西里尔、韩文或仅重音字符)会压成通用词 "item":请在标题里加一个唯一的 ASCII 标识 —— 例如 B010100 这样的业务编号、模块名或英文技术词 —— 然后重新规划`,
          );
        }
        if (await branchExists(this.repoRoot, mission.branch)) {
          throw new TowerProtocolError(
            `任务 ${mission.id} 的分支 "${mission.branch}" 已存在于 git 但不归任何 tower 任务所有 —— worker 会在该分支不相关的历史上起步;请改动标题使其 slug 不同,或在该分支确属遗留时删除/改名它`,
          );
        }
        takenBranches.set(mission.branch, mission);
      }
      const openExisting = state.missions.filter(isOpenMission);
      const byId = new Map<string, TowerMission>();
      for (const existing of [...openExisting, ...missions]) byId.set(existing.id, existing);
      for (const mission of missions) {
        const older = [
          ...openExisting,
          ...missions.filter((m) => missionNumber(m.id) < missionNumber(mission.id)),
        ];
        addAutoDeps(mission, older, byId);
      }
      this.assertScopesDisjoint([
        ...openExisting,
        ...missions,
      ]);

      state.missions.push(...missions);
      await this.save(state);
      await this.renderMissionsIndex(state);
      for (const mission of missions) {
        await this.renderMissionFile(mission);
      }
      await this.appendLog(
        TOWER_NAME,
        'plan',
        { missions: missions.map((m) => m.id).join(',') },
        MISSIONS_INDEX,
      );
      return missions;
    });
  }

  private assertScopesDisjoint(missions: readonly TowerMission[]): void {
    const scopes: Array<{ readonly id: string; readonly raw: string; readonly stem: string }> = [];
    for (const mission of missions) {
      if (mission.kind === 'survey') continue;
      for (const raw of mission.scope) {
        const stem = scopeStem(raw);
        if (stem.length === 0) {
          throw new TowerProtocolError(
            `任务 ${mission.id} 的范围 "${raw}" 覆盖了整个仓库 —— 请缩小它`,
          );
        }
        scopes.push({ id: mission.id, raw, stem });
      }
    }
    const byId = new Map(missions.map((m) => [m.id, m]));
    for (let i = 0; i < scopes.length; i++) {
      for (let j = i + 1; j < scopes.length; j++) {
        const a = scopes[i]!;
        const b = scopes[j]!;
        if (a.id === b.id) continue;
        if (a.stem === b.stem || a.stem.startsWith(`${b.stem}/`) || b.stem.startsWith(`${a.stem}/`)) {
          if (depPathExists(a.id, b.id, byId) || depPathExists(b.id, a.id, byId)) continue;
          throw new TowerProtocolError(
            `任务范围重叠:${a.id}("${a.raw}")与 ${b.id}("${b.raw}"),二者之间没有依赖 —— 把共享文件拆给恰好一个任务,或接一条依赖让合并串行(tower.plan 与范围放宽在范围重叠时会自动加一条;若其中一方是已过期的完成工作,先放弃它(tower.mission status=abandoned))`,
          );
        }
      }
    }
  }

  async updateMission(
    callerName: string,
    id: string,
    patch: TowerMissionPatch,
    options: { readonly silent?: boolean } = {},
  ): Promise<TowerMission> {
    if (patch.status !== 'completed') {
      return this.withStateLock(async () => {
        const state = await this.load();
        return this.updateMissionLocked(callerName, id, patch, state, options);
      });
    }
    return this.runPrepared(
      async () => {
        const snapshot = await this.loadSnapshot();
        const inbox = await this.listInboxSnapshot();
        await this.updateMissionLocked(callerName, id, patch, structuredClone(snapshot.state), {
          ...options,
          validateOnly: true,
          inboxItems: inbox.items,
        });
        return { snapshot, inboxFiles: inbox.files };
      },
      (prepared) =>
        this.withCompletionLock(async () => {
          const state = await this.assertPreparationCurrent(
            prepared.snapshot,
            prepared.inboxFiles,
          );
          return this.updateMissionLocked(callerName, id, patch, state, {
            ...options,
            completionPrepared: true,
          });
        }),
    );
  }

  private async updateMissionLocked(
    callerName: string,
    id: string,
    patch: TowerMissionPatch,
    state: TowerState,
    options: {
      readonly silent?: boolean;
      readonly validateOnly?: boolean;
      readonly completionPrepared?: boolean;
      readonly completionTip?: string;
      readonly completionKeyArtifacts?: readonly string[];
      readonly forceSave?: boolean;
      readonly inboxItems?: readonly TowerInboxItem[];
    } = {},
  ): Promise<TowerMission> {
    const mission = state.missions.find((m) => m.id === id);
    if (mission === undefined) {
      throw new TowerProtocolError(`未知任务 "${id}"`);
    }
    const previousStatus = mission.status;
    if (callerName !== TOWER_NAME) {
      const caller = this.findAgent(state, callerName);
      if (caller?.kind !== 'worker' || caller.missionId !== id) {
        throw new TowerProtocolError(
          `agent "${callerName}" 不拥有任务 ${id} —— worker 只更新自己的任务文件`,
        );
      }
    }

    const isNoOp =
      patch.status === mission.status &&
      patch.note === undefined &&
      patch.blocker === undefined &&
      patch.clearBlockers === undefined &&
      patch.taskDone === undefined &&
      patch.taskDrop === undefined &&
      patch.owner === undefined &&
      patch.scope === undefined &&
      patch.spawnBase === undefined &&
      !(mission.kind === 'artifact' && patch.status === 'completed');
    if (isNoOp) {
      if (options.forceSave === true) await this.save(state);
      return mission;
    }

    if (patch.status === 'merged') {
      throw new TowerProtocolError(
        `任务 ${id} 不能经通用任务补丁转为 merged —— 只有 tower.merge 在其合并检查通过后才记录 merged`,
      );
    }
    if (
      !isOpenMission(mission) &&
      ((patch.status !== undefined && patch.status !== mission.status) ||
        patch.blocker !== undefined)
    ) {
      throw new TowerProtocolError(
        `任务 ${id} 是 ${mission.status} —— merged 与 abandoned 是终态,通用任务补丁不能重开它`,
      );
    }

    if (patch.spawnBase !== undefined) {
      if (callerName !== TOWER_NAME) {
        throw new TowerProtocolError(
          `agent "${callerName}" 不能记录任务的 spawn base —— 只有 tower 能做`,
        );
      }
      mission.spawnBase = patch.spawnBase;
    }

    if (patch.owner !== undefined) {
      if (callerName !== TOWER_NAME) {
        throw new TowerProtocolError(
          `agent "${callerName}" 不能给任务分派 owner —— 只有 tower 设置 owner`,
        );
      }
      mission.owner = patch.owner;
    }
    if (patch.scope !== undefined) {
      if (callerName !== TOWER_NAME) {
        throw new TowerProtocolError(
          `agent "${callerName}" 不能修改任务范围 —— 只有 tower 放宽范围,且每次改动都会记入日志`,
        );
      }
      const patched: TowerMission = { ...mission, scope: [...patch.scope] };
      const others = state.missions.filter((m) => m.id !== id && isOpenMission(m));
      const byId = new Map(state.missions.map((m) => [m.id, m]));
      byId.set(id, patched);
      addAutoDeps(patched, others, byId);
      this.assertScopesDisjoint([...others, patched]);
      mission.scope = [...patch.scope];
    }
    if (patch.status !== undefined) {
      if (patch.status === 'abandoned' && callerName !== TOWER_NAME) {
        throw new TowerProtocolError(
          `agent "${callerName}" 不能放弃任务 ${id} —— 放弃会释放任务范围,所以只有 tower 能做`,
        );
      }
      mission.status = patch.status;
    }
    if (patch.note !== undefined) mission.notes.push(patch.note);
    if (patch.blocker !== undefined) {
      mission.blockers.push(patch.blocker);
      mission.status = 'blocked';
    }
    if (patch.clearBlockers === true) mission.blockers = [];
    if (patch.taskDone !== undefined) {
      const task = mission.tasks.find(
        (t) => !t.done && t.dropped !== true && t.text.includes(patch.taskDone!),
      );
      if (task === undefined) {
        throw new TowerProtocolError(
          `任务 ${id} 没有与 "${patch.taskDone}" 匹配的未完成任务项`,
        );
      }
      task.done = true;
    }
    let taskDropLog: string | undefined;
    if (patch.taskDrop !== undefined) {
      const reason = patch.taskDrop.reason?.trim() ?? '';
      if (reason.length === 0) {
        throw new TowerProtocolError(
          `从任务 ${id} 去掉一个任务项必须给出理由 —— 丢弃是合法脱离范围工作的出口,理由会记入任务备注与活动日志以备审计`,
        );
      }
      const task = mission.tasks.find(
        (t) => !t.done && t.dropped !== true && t.text.includes(patch.taskDrop!.text),
      );
      if (task === undefined) {
        throw new TowerProtocolError(
          `任务 ${id} 没有与 "${patch.taskDrop.text}" 匹配的未完成任务项`,
        );
      }
      task.dropped = true;
      taskDropLog = `放弃任务项 "${task.text}":${reason}`;
      mission.notes.push(taskDropLog);
    }
    if (patch.status === 'completed' && patch.blocker === undefined) {
      if (options.completionPrepared !== true) {
        await this.assertCompletable(state, mission);
        if (callerName !== TOWER_NAME) {
          await this.assertInboxRead(state, callerName, mission, options.inboxItems);
        }
      }
    }
    if (options.validateOnly === true) return mission;
    if (
      mission.kind === 'artifact' &&
      patch.status === 'completed' &&
      patch.blocker === undefined
    ) {
      if (options.completionTip !== undefined) {
        mission.completionTip = options.completionTip;
        mission.keyArtifacts = [...(options.completionKeyArtifacts ?? [])];
      } else if (previousStatus !== 'completed') {
        mission.completionTip = undefined;
        mission.keyArtifacts = undefined;
      }
    }

    await this.save(state);
    await this.renderMissionsIndex(state);
    await this.renderMissionFile(mission);
    const taskTickOnly =
      patch.taskDone !== undefined &&
      patch.status === undefined &&
      patch.note === undefined &&
      patch.blocker === undefined &&
      patch.clearBlockers === undefined &&
      patch.taskDrop === undefined &&
      patch.owner === undefined &&
      patch.scope === undefined &&
      patch.spawnBase === undefined;
    if (!taskTickOnly && options.silent !== true) {
      await this.appendLog(callerName, 'mission.update', {
        id,
        status: patch.status,
        note: patch.note !== undefined ? 'added' : undefined,
        blocker: patch.blocker !== undefined ? 'added' : undefined,
        task_drop: taskDropLog,
        owner: patch.owner,
        scope: patch.scope?.join(','),
        spawn_base: patch.spawnBase,
      });
    }
    return mission;
  }

  private async assertCompletable(state: TowerState, mission: TowerMission): Promise<void> {
    const open = mission.tasks.filter((t) => !t.done && t.dropped !== true);
    if (open.length > 0) {
      throw new TowerProtocolError(
        `任务 ${mission.id} 不能转为 completed —— 还有 ${String(open.length)} 个未完成任务项:${open.map((t) => `"${t.text}"`).join(', ')};用 task_done 标记已完成的,或用 task_drop 移除已明确从范围内剔除的任务（理由必填,该原因将记录在任务备注及活动日志中）`,
      );
    }
    if (mission.blockers.length > 0) {
      throw new TowerProtocolError(
        `任务 ${mission.id} 不能转为 completed —— 仍有 ${String(mission.blockers.length)} 个阻塞项:${mission.blockers.join(' | ')};先清除或解决它们再完成`,
      );
    }
    if (mission.kind === 'survey') {
      if (!(await branchExists(this.repoRoot, mission.branch))) return;
      const base = await this.diffBase(state, mission);
      const changed = await diffNameOnly(this.repoRoot, base, mission.branch);
      if (changed.length > 0) {
        throw new TowerProtocolError(
          `任务 ${mission.id} 不能转为 completed —— 它是只读 survey,但分支 "${mission.branch}" 相对 "${base}" 有 ${String(changed.length)} 个改动文件:${changed.slice(0, 5).join(', ')};把值得保留的改动移到一个 build 任务,让 survey 分支保持零差异`,
        );
      }
      return;
    }
    if (!(await branchExists(this.repoRoot, mission.branch))) {
      throw new TowerProtocolError(
        mission.kind === 'artifact'
          ? `任务 ${mission.id} 不能转为 completed —— 其分支 "${mission.branch}" 不存在,说明没有任何工作被提交;artifact 任务必须在自己的分支上产出已提交的交付物:派发一个 worker 去做这项工作,或在工作已不需要时由 tower 放弃该任务(status=abandoned)`
          : `任务 ${mission.id} 不能转为 completed —— 其分支 "${mission.branch}" 不存在,说明没有任何工作被提交;build 任务必须在自己的分支上产出差异:派发一个 worker 去做这项工作,或在工作已不需要时由 tower 放弃该任务(status=abandoned)`,
      );
    }
    const base = await this.diffBase(state, mission);
    const changed = await diffNameOnly(this.repoRoot, base, mission.branch);
    if (changed.length === 0) {
      throw new TowerProtocolError(
        mission.kind === 'artifact'
          ? `任务 ${mission.id} 不能转为 completed —— 分支 "${mission.branch}" 相对 "${base}" 没有改动;artifact 任务必须在自己的分支上产出已提交的差异:先把交付物提交到那里,或在工作被证明不必要时改由 tower 放弃该任务(status=abandoned)`
          : `任务 ${mission.id} 不能转为 completed —— 分支 "${mission.branch}" 相对 "${base}" 没有改动;build 任务必须在自己的分支上产出差异:先把工作提交到那里,或在工作被证明不必要时改由 tower 放弃该任务(status=abandoned)`,
      );
    }
  }

  private async assertInboxRead(
    state: TowerState,
    callerName: string,
    mission: TowerMission,
    inboxItems?: readonly TowerInboxItem[],
  ): Promise<void> {
    const items = inboxItems ?? (await this.listInboxItems());
    const reader = this.inboxReader(state, callerName);
    const unread = items.filter(
      (item) =>
        this.inboxItemVisibleTo(callerName, item) && this.isInboxItemUnread(reader, item),
    );
    if (unread.length === 0) return;
    throw new TowerProtocolError(
      `任务 ${mission.id} 不能转为 completed —— ${callerName} 还有 ${String(unread.length)} 条未读收件箱信息;反复调用 tower.inbox.list() 与 tower.inbox.ack() 直到没有未读,把新内容并入交付,然后重试 status=completed`,
    );
  }

  async send(callerName: string, input: TowerSendInput): Promise<string> {
    return (await this.sendDetailed(callerName, input)).item.file;
  }

  async sendDetailed(callerName: string, input: TowerSendInput): Promise<TowerSendResult> {
    const state = await this.load();
    return this.withInboxPublicationLock(() => this.sendDetailedSnapshot(callerName, input, state));
  }

  private async sendDetailedSnapshot(
    callerName: string,
    input: TowerSendInput,
    state: TowerState,
  ): Promise<TowerSendResult> {
    const to = input.to.trim();
    if (
      to !== TOWER_NAME &&
      to !== BROADCAST_NAME &&
      this.findAgent(state, to) === undefined
    ) {
      const known = [TOWER_NAME, BROADCAST_NAME, ...state.roster.agents.map((a) => a.name)];
      throw new TowerProtocolError(
        `未知收件人 "${to}" —— 收件人只能是名册里的 agent、${TOWER_NAME} 或 ${BROADCAST_NAME}(已知:${known.join(', ')})`,
      );
    }
    if (to === callerName) {
      throw new TowerProtocolError('不能给自己发收件箱信息');
    }

    const messageId = randomUUID();
    const sentAt = new Date().toISOString();
    const body = input.body.trim();
    const frontmatter = renderFrontmatter({
      type: 'inbox',
      message_id: messageId,
      from: callerName,
      to,
      subject: input.subject,
      sent_at: sentAt,
      scope: input.scope,
      action: input.action,
      consent_ref: input.consentRef,
    });
    const content = `${frontmatter}\n\n${body}\n`;
    const baseName = inboxFileName({ from: callerName, to, subject: input.subject });
    const rel = await this.writeUnique(join(INBOX_DIR, baseName), content);
    let activityLogError: string | undefined;
    try {
      await this.appendLog(
        callerName,
        'inbox.send',
        { to, subject: slugify(input.subject) },
        rel,
      );
    } catch (error) {
      activityLogError = `收件箱信息 ${rel} 已存入，但追加其 inbox.send 活动日志失败： ${error instanceof Error ? error.message : String(error)}`;
    }
    const caller = this.findAgent(state, callerName);
    const recipient =
      to === TOWER_NAME || to === BROADCAST_NAME ? undefined : this.findAgent(state, to);
    const missionId =
      caller?.missionId ??
      caller?.reviewMissionId ??
      (callerName === TOWER_NAME
        ? (recipient?.missionId ?? recipient?.reviewMissionId)
        : undefined);
    return {
      item: {
        messageId,
        file: rel,
        from: callerName,
        to,
        subject: input.subject,
        sentAt,
        scope: input.scope,
        action: input.action,
        consentRef: input.consentRef,
        body,
      },
      missionId,
      activityLogError,
    };
  }

  async complete(
    callerName: string,
    report: string,
    keyArtifacts: readonly string[] = [],
  ): Promise<TowerCompleteResult> {
    const trimmed = report.trim();
    if (trimmed.length === 0) {
      throw new TowerProtocolError('tower.complete 报告不能为空');
    }
    const normalizedKeyArtifacts = normalizeArtifactPaths(keyArtifacts);
    return this.runPrepared(
      async () => {
        const snapshot = await this.loadSnapshot();
        const inbox = await this.listInboxSnapshot();
        await this.completeLocked(
          callerName,
          trimmed,
          normalizedKeyArtifacts,
          structuredClone(snapshot.state),
          {
            validateOnly: true,
            inboxItems: inbox.items,
          },
        );
        return { snapshot, inboxFiles: inbox.files, inboxItems: inbox.items };
      },
      (prepared) =>
        this.withCompletionLock(async () => {
          const state = await this.assertPreparationCurrent(
            prepared.snapshot,
            prepared.inboxFiles,
          );
          return this.completeLocked(callerName, trimmed, normalizedKeyArtifacts, state, {
            completionPrepared: true,
            inboxItems: prepared.inboxItems,
          });
        }),
    );
  }

  private async completeLocked(
    callerName: string,
    report: string,
    keyArtifacts: readonly string[],
    state: TowerState,
    options: TowerCompletionLockedOptions,
  ): Promise<TowerCompleteResult> {
    const caller = this.findAgent(state, callerName);
    const ownedMission =
      caller?.missionId !== undefined
        ? state.missions.find((mission) => mission.id === caller.missionId)
        : undefined;
    if (callerName === TOWER_NAME || caller?.kind !== 'worker' || ownedMission === undefined) {
      if (caller?.kind === 'worker' && state.recoveredAt !== undefined) {
        return this.completeStateLostLocked(
          caller,
          report,
          keyArtifacts,
          state,
          state.recoveredAt,
          options,
        );
      }
      if (caller?.kind === 'worker' && caller.missionId !== undefined) {
        throw new TowerProtocolError(`未知任务 "${caller.missionId}"`);
      }
      throw new TowerProtocolError(
        `agent "${callerName}" 不能使用 tower.complete —— 只有拥有该任务的 worker 能完成它`,
      );
    }
    const beforeMission = ownedMission;
    if (beforeMission.kind !== 'artifact' && keyArtifacts.length > 0) {
      throw new TowerProtocolError('tower.complete key_artifacts 只对 artifact 任务支持');
    }
    if (beforeMission.kind === 'artifact' && keyArtifacts.length === 0) {
      throw new TowerProtocolError(
        `artifact 任务 ${beforeMission.id} 的 tower.complete key_artifacts 至少要指名一个已提交的关键交付物`,
      );
    }
    const wasCompleted = beforeMission.status === 'completed';
    const subject =
      beforeMission.kind === 'survey'
        ? 'survey-summary'
        : beforeMission.kind === 'artifact'
          ? 'acceptance-request'
          : 'review-request';
    let completionTip: string | undefined;
    let completionBase: string | undefined;
    let completionChanged: readonly string[] = [];
    if (beforeMission.kind === 'artifact') {
      if (!(await branchExists(this.repoRoot, beforeMission.branch))) {
        if (options.completionPrepared === true) {
          throw new TowerProtocolError(
            `artifact 任务 ${beforeMission.id} 无法完成 —— 其分支 "${beforeMission.branch}" 不存在,没有已提交的交付物可供验收`,
          );
        }
      } else {
        completionTip = await branchTip(this.repoRoot, beforeMission.branch);
        completionBase = await this.diffBase(state, beforeMission);
        completionChanged = await diffNameOnly(this.repoRoot, completionBase, completionTip);
        if (completionChanged.length === 0) {
          if (options.completionPrepared === true) {
            throw new TowerProtocolError(
              `artifact 任务 ${beforeMission.id} 无法完成 —— 分支 "${beforeMission.branch}" 相对 "${completionBase}" 没有改动;先把交付物提交到那里`,
            );
          }
        } else {
          const changed = new Set(completionChanged);
          const uncommitted = keyArtifacts.filter((path) => !changed.has(path));
          if (uncommitted.length > 0) {
            throw new TowerProtocolError(
              `artifact 任务 ${beforeMission.id} 的 tower.complete key_artifacts 必须指名来自该已提交分支差异的路径;未找到:${uncommitted.join(', ')}`,
            );
          }
          const outOfScope = keyArtifacts.filter(
            (path) => !beforeMission.scope.some((glob) => picomatch.isMatch(path, glob)),
          );
          if (outOfScope.length > 0) {
            throw new TowerProtocolError(
              `artifact 任务 ${beforeMission.id} 的 tower.complete key_artifacts 必须落在其范围内(${beforeMission.scope.join(', ')}):${outOfScope.join(', ')}`,
            );
          }
          const missingAtTip: string[] = [];
          for (const path of keyArtifacts) {
            const type = await tryGit(this.repoRoot, ['cat-file', '-t', `${completionTip}:${path}`]);
            if (type !== 'blob') missingAtTip.push(path);
          }
          if (missingAtTip.length > 0) {
            throw new TowerProtocolError(
              `artifact 任务 ${beforeMission.id} 的 tower.complete key_artifacts 必须指名存在于完成 tip ${completionTip.slice(0, 7)} 的文件;缺失或不是文件的:${missingAtTip.join(', ')}`,
            );
          }
        }
      }
    }
    const completionReport =
      beforeMission.kind === 'artifact' && completionTip !== undefined && completionBase !== undefined
        ? artifactAcceptanceReport(report, keyArtifacts, completionChanged, completionTip)
        : report;
    const sameCompletion =
      beforeMission.kind !== 'artifact' ||
      (beforeMission.completionTip === completionTip &&
        sameArtifactPaths(beforeMission.keyArtifacts, keyArtifacts));
    if (wasCompleted) {
      if (sameCompletion) {
        const existing = await this.findCompletionMessage(
          callerName,
          beforeMission,
          subject,
          completionReport,
          options.inboxItems,
        );
        if (existing !== undefined) {
          return {
            mission: beforeMission,
            message: { item: existing, missionId: beforeMission.id },
            notificationCreated: false,
          };
        }
      }
      if (options.completionPrepared !== true) {
        await this.assertCompletable(state, beforeMission);
        await this.assertInboxRead(state, callerName, beforeMission, options.inboxItems);
      }
    }
    const mission = await this.updateMissionLocked(
      callerName,
      beforeMission.id,
      { status: 'completed' },
      state,
      { ...options, completionTip, completionKeyArtifacts: keyArtifacts },
    );
    if (options.validateOnly === true) {
      return { mission, notificationCreated: false };
    }
    try {
      const message = await this.sendDetailedSnapshot(
        callerName,
        {
          to: TOWER_NAME,
          subject,
          body: completionReport,
          scope: mission.id,
          action: 'complete',
        },
        state,
      );
      return {
        mission,
        message,
        notificationCreated: true,
        activityLogError: message.activityLogError,
      };
    } catch (error) {
      const existing = await this.findCompletionMessage(callerName, mission, subject, completionReport);
      return {
        mission,
        message:
          existing === undefined ? undefined : { item: existing, missionId: mission.id },
        notificationCreated: false,
        notificationError: `任务 ${mission.id} 已持久化为已完成(completed)状态,但存储其 ${subject} 通知失败:${error instanceof Error ? error.message : String(error)} —— 用相同的报告重试,复用已存的通知,而不是再写一条重复的`,
      };
    }
  }

  private async completeStateLostLocked(
    caller: TowerRosterEntry,
    report: string,
    keyArtifacts: readonly string[],
    state: TowerState,
    recoveredAt: string,
    options: TowerCompletionLockedOptions,
  ): Promise<TowerCompleteResult> {
    const subject = 'completion-report-state-lost';
    const completionReport =
      keyArtifacts.length > 0
        ? `关键产物：\n${keyArtifacts.map((path) => `- ${path}`).join('\n')}\n\n${report}`
        : report;
    const items = options.inboxItems ?? (await this.listInboxItems());
    const existing = items.find(
      (item) =>
        item.from === caller.name &&
        item.to === TOWER_NAME &&
        item.subject === subject &&
        item.action === 'complete' &&
        item.body === completionReport,
    );
    if (existing !== undefined) {
      return {
        recoveredAt,
        message: { item: existing },
        notificationCreated: false,
      };
    }
    if (options.validateOnly === true) {
      return { recoveredAt, notificationCreated: false };
    }
    try {
      const message = await this.sendDetailedSnapshot(
        caller.name,
        {
          to: TOWER_NAME,
          subject,
          body: completionReport,
          action: 'complete',
        },
        state,
      );
      return {
        recoveredAt,
        message,
        notificationCreated: true,
        activityLogError: message.activityLogError,
      };
    } catch (error) {
      return {
        recoveredAt,
        notificationCreated: false,
        notificationError: `tower 状态曾在 ${recoveredAt} 丢失后恢复，所以没有任务被标记为完成 — 而存储降级的完成报告也失败： ${error instanceof Error ? error.message : String(error)} — 用相同的报告重试以送达`,
      };
    }
  }

  private async findCompletionMessage(
    callerName: string,
    mission: TowerMission,
    subject: string,
    report: string,
    inboxItems?: readonly TowerInboxItem[],
  ): Promise<TowerInboxItem | undefined> {
    return (inboxItems ?? (await this.listInboxItems())).find(
      (item) =>
        item.from === callerName &&
        item.to === TOWER_NAME &&
        item.subject === subject &&
        item.scope === mission.id &&
        item.action === 'complete' &&
        item.body === report,
    );
  }

  async readInbox(callerName: string, limit: number): Promise<readonly TowerInboxItem[]> {
    const items = (await this.listInboxItems()).filter((item) =>
      this.inboxItemVisibleTo(callerName, item),
    );
    return items.slice(0, Math.max(1, limit));
  }

  async readUnreadInbox(callerName: string, limit: number): Promise<readonly TowerInboxItem[]> {
    const state = await this.load();
    const items = await this.listUnreadInboxItems(state, callerName);
    return items.slice(0, Math.max(1, limit));
  }

  async hasIncomingUnread(): Promise<boolean> {
    const state = await this.load();
    const reader = this.inboxReader(state, TOWER_NAME);
    return (await this.listInboxItems()).some(
      (item) =>
        item.from !== TOWER_NAME &&
        (item.to === TOWER_NAME || item.to === BROADCAST_NAME) &&
        this.isInboxItemUnread(reader, item),
    );
  }

  async inboxCounts(
    callerName: string,
  ): Promise<{ readonly unread: number; readonly total: number }> {
    const state = await this.load();
    const reader = this.inboxReader(state, callerName);
    const items = (await this.listInboxItems()).filter((item) =>
      this.inboxItemVisibleTo(callerName, item),
    );
    return {
      unread: items.filter((item) => this.isInboxItemUnread(reader, item)).length,
      total: items.length,
    };
  }

  async ackInbox(callerName: string, messageIds: readonly string[]): Promise<number> {
    return this.withStateLock(async () => {
      const state = await this.load();
      const index = state.roster.agents.findIndex((agent) => agent.name === callerName);
      const entry = state.roster.agents[index];
      const current = callerName === TOWER_NAME ? state.inboxAckIds : entry?.inboxAckIds;
      const ackIds = new Set(current);
      const previousSize = ackIds.size;
      for (const messageId of messageIds) ackIds.add(messageId);
      let changed = false;
      if (ackIds.size > previousSize) {
        if (callerName === TOWER_NAME) {
          state.inboxAckIds = [...ackIds];
          changed = true;
        } else if (entry !== undefined) {
          state.roster.agents[index] = { ...entry, inboxAckIds: [...ackIds] };
          changed = true;
        }
      }
      if (changed) await this.save(state);
      return (await this.listUnreadInboxItems(state, callerName)).length;
    });
  }

  private inboxItemVisibleTo(callerName: string, item: TowerInboxItem): boolean {
    return callerName === TOWER_NAME || item.to === callerName || item.to === BROADCAST_NAME;
  }

  private async listUnreadInboxItems(
    state: TowerState,
    callerName: string,
  ): Promise<TowerInboxItem[]> {
    const reader = this.inboxReader(state, callerName);
    return (await this.listInboxItems()).filter(
      (item) =>
        this.inboxItemVisibleTo(callerName, item) && this.isInboxItemUnread(reader, item),
    );
  }

  private inboxReader(
    state: TowerState,
    callerName: string,
  ): { readonly ackIds: ReadonlySet<string>; readonly since?: string } {
    if (callerName === TOWER_NAME) return { ackIds: new Set(state.inboxAckIds) };
    const entry = this.findAgent(state, callerName);
    return {
      ackIds: new Set(entry?.inboxAckIds),
      since: entry?.lastInboxReadAt ?? entry?.spawnedAt,
    };
  }

  private isInboxItemUnread(
    reader: { readonly ackIds: ReadonlySet<string>; readonly since?: string },
    item: TowerInboxItem,
  ): boolean {
    if (reader.ackIds.has(item.messageId)) return false;
    return reader.since === undefined || item.sentAt > reader.since;
  }

  private async listInboxItems(): Promise<TowerInboxItem[]> {
    return (await this.listInboxSnapshot()).items;
  }

  private listInboxSnapshot(): Promise<{
    readonly items: TowerInboxItem[];
    readonly files: readonly string[];
  }> {
    return readMarkdownDirCached(this.abs(INBOX_DIR), (file, text) => {
      const rel = join(INBOX_DIR, file);
      const { fields, body } = parseFrontmatter(text);
      if (fields['type'] !== 'inbox') return undefined;
      return {
        messageId: fields['message_id'] ?? rel,
        file: rel,
        from: fields['from'] ?? 'unknown',
        to: fields['to'] ?? '',
        subject: fields['subject'] ?? '',
        sentAt: fields['sent_at'] ?? '',
        scope: fields['scope'],
        action: fields['action'],
        consentRef: fields['consent_ref'],
        body,
      };
    }).then(({ items, files }) => ({
      items: items.toSorted((a, b) => b.sentAt.localeCompare(a.sentAt) || a.file.localeCompare(b.file)),
      files,
    }));
  }

  async fileFinding(callerName: string, input: TowerFindingInput): Promise<string> {
    if (!FINDING_TYPES.includes(input.type)) {
      throw new TowerProtocolError(
        `发现类型必须是 ${FINDING_TYPES.join(' | ')} 之一`,
      );
    }
    const state = await this.load();
    const caller = this.findAgent(state, callerName);
    const mission =
      caller?.missionId !== undefined
        ? state.missions.find((m) => m.id === caller.missionId)
        : undefined;

    const lines = [
      `# Finding: ${input.title}`,
      '',
      `**Date**: ${dateDash().replaceAll('-', '')}`,
      `**Agent**: ${callerName}`,
      `**Type**: ${input.type}`,
      `**Severity**: ${input.severity ?? 'medium'}`,
      `**Mission**: ${mission === undefined ? '(none)' : `${mission.id} — ${mission.title}`}`,
      '',
      '---',
      '',
      '## Summary',
      input.summary.trim(),
      '',
      '## Location',
      (input.location ?? '(未注明)').trim(),
      '',
      '## Details',
      input.details.trim(),
      '',
      '## 建议的修复 / 处理',
      input.suggestedFix.trim(),
      '',
      '## 为什么没有直接修复',
      mission === undefined
        ? '该发现超出报告 agent 的任务范围。已指派给 tower 主会话以便转交。'
        : `该发现超出任务 ${mission.id} 的范围(${mission.scope.join(', ')})。直接修复会破坏范围隔离。已指派给 tower 主会话以便转交。`,
      '',
      '---',
      '',
      `*由 tower agent ${callerName} 经 \`${FINDINGS_DIR}/\` 提交*`,
      '',
    ];
    const baseName = findingFileName({
      agent: callerName,
      type: input.type,
      slug: input.title,
    });
    const rel = await this.writeUnique(join(FINDINGS_DIR, baseName), lines.join('\n'));
    await this.appendLog(
      callerName,
      'finding.file',
      { type: input.type, slug: slugify(input.title) },
      rel,
    );
    return rel;
  }

  async submitReview(callerName: string, input: TowerReviewInput): Promise<TowerReviewResult> {
    return this.runPrepared(
      async () => {
        const snapshot = await this.loadSnapshot();
        this.assertReviewSubmission(callerName, input, snapshot.state);
        const reviewFiles = await this.reviewFileNames();
        const existing = await this.reviewsFor(input.target);
        const nextReviewSeq = await this.nextReviewSeq();
        const reviewedCommit = await branchTip(this.repoRoot, input.target);
        const inbox = await this.listInboxSnapshot();
        const options: TowerReviewLockedOptions = {
          existing,
          nextReviewSeq,
          reviewedCommit,
          inboxItems: inbox.items,
          activityLogRefs: new Map(),
        };
        await this.submitReviewLocked(callerName, input, structuredClone(snapshot.state), {
          ...options,
          validateOnly: true,
        });
        return { snapshot, reviewFiles, inboxFiles: inbox.files, options };
      },
      (prepared) =>
        this.withStateLock(async () => {
          const state = await this.assertPreparationCurrent(
            prepared.snapshot,
            prepared.inboxFiles,
            prepared.reviewFiles,
          );
          if ((await branchTip(this.repoRoot, input.target)) !== prepared.options.reviewedCommit) {
            throw new TowerPreparationConflict();
          }
          return this.submitReviewLocked(callerName, input, state, prepared.options);
        }),
    );
  }

  private assertReviewSubmission(
    callerName: string,
    input: TowerReviewInput,
    state: TowerState,
  ): TowerRosterEntry | undefined {
    let callerEntry: TowerRosterEntry | undefined;
    if (callerName !== TOWER_NAME) {
      callerEntry = this.findAgent(state, callerName);
      if (callerEntry?.kind !== 'reviewer' || callerEntry.reviewTarget !== input.target) {
        throw new TowerProtocolError(
          `agent "${callerName}" 不是 "${input.target}" 指派的 reviewer`,
        );
      }
    }
    if (!/^(clean|p[12]-\d+items)$/.test(input.status)) {
      throw new TowerProtocolError(
        `评审状态必须是 clean | p1-Nitems | p2-Nitems,收到 "${input.status}"`,
      );
    }
    if (!['merge', 'fix-then-merge', 'hold'].includes(input.merge)) {
      throw new TowerProtocolError(
        `评审合并结论必须是 merge | fix-then-merge | hold,收到 "${input.merge}"`,
      );
    }
    return callerEntry;
  }

  private async submitReviewLocked(
    callerName: string,
    input: TowerReviewInput,
    state: TowerState,
    options: TowerReviewLockedOptions,
  ): Promise<TowerReviewResult> {
    const callerEntry = this.assertReviewSubmission(callerName, input, state);
    const existing = options.existing;
    const reviewedCommit = options.reviewedCommit;
    const reviewMissionId =
      callerEntry === undefined
        ? resolveMissionByBranch(state, input.target)?.id
        : callerEntry.reviewMissionId;
    const reviewMission =
      reviewMissionId !== undefined
        ? state.missions.find((mission) => mission.id === reviewMissionId)
        : resolveMissionByBranch(state, input.target);
    const artifactTowerFeedback = callerName === TOWER_NAME && reviewMission?.kind === 'artifact';
    if (
      artifactTowerFeedback &&
      reviewMission !== undefined &&
      input.status === 'clean' &&
      input.merge === 'merge'
    ) {
      if (reviewMission.completionTip === undefined) {
        throw new TowerProtocolError(
          `artifact 任务 ${reviewMission.id} 没有记录完成 tip —— 其验收请求无法绑定到确切的分支 tip。让 worker 在当前 tip 通过 TowerExec 运行 tower.complete 并给出 key_artifacts,把那些关键产物与整个 tip 的批准范围提交请求;使用者提出合并请求时立刻用 tower.review 记录,否则只在使用者明确批准后记录`,
        );
      }
      if (input.acceptanceTip === undefined) {
        throw new TowerProtocolError(
          `artifact 任务 ${reviewMission.id} 需要来自最近一次 tower.complete 验收请求的 acceptance_tip —— 提交该最新请求并显式传入它的完成 tip`,
        );
      }
      if (input.acceptanceTip !== reviewMission.completionTip) {
        throw new TowerProtocolError(
          `产物验收引用了 ${input.acceptanceTip.slice(0, 7)},但任务 ${reviewMission.id} 最新的验收请求覆盖的是 ${reviewMission.completionTip.slice(0, 7)} —— 该验收绑定的是另一次提交;提交最新的请求并传入它的 acceptance_tip`,
        );
      }
      if (reviewedCommit !== reviewMission.completionTip) {
        throw new TowerProtocolError(
          `分支 "${input.target}" 在发出验收请求后又向前推进(验收请求时的 tip 为 ${reviewMission.completionTip.slice(0, 7)},当前 tip 为 ${reviewedCommit.slice(0, 7)})——当前 tip 上的交付尚未经过验收。请让 worker 在当前 tip 上通过 TowerExec 重新运行 tower.complete 并给出 key_artifacts,展示关键产物以及覆盖整个 tip 的批准范围;使用者已提出合并请求时立即通过 tower.review 记录新的验收,否则须待使用者明确批准后再记录。`,
        );
      }
    }
    const activityLogErrors: string[] = [];
    let review = await this.findReviewRecovery(
      state,
      callerName,
      input,
      existing,
      reviewedCommit,
      reviewMission,
      options.inboxItems,
      options.activityLogRefs,
    );
    const myRounds = existing.filter((candidate) => candidate.reviewer === callerName).length;
    if (!artifactTowerFeedback && review === undefined && myRounds >= MAX_REVIEW_ROUNDS) {
      throw new TowerProtocolError(
        `分支 "${input.target}" 已经被 "${callerName}" 评审了 ${String(MAX_REVIEW_ROUNDS)} 轮——返工循环迟迟没有收敛,因此拒绝由同一 reviewer 再评审一轮;请改用其他方式处理:重新分派工作(派发不同的 worker 或新的 reviewer)、把任务拆成更小的块,或缩减任务范围(tower.mission status=abandoned)`,
      );
    }
    if (options.validateOnly === true) {
      if (review === undefined) {
        const round = myRounds + 1;
        review = {
          reviewer: callerName,
          target: input.target,
          round,
          status: input.status,
          merge: input.merge,
          reviewedCommit,
          date: dateDash(),
          file: join(REVIEWS_DIR, reviewFileName({ target: input.target, reviewer: callerName, round })),
          mtimeMs: 0,
          seq: options.nextReviewSeq,
          mission: reviewMissionId,
        };
      }
      await this.storeReviewMessages(
        state,
        callerName,
        input,
        review,
        reviewMission,
        activityLogErrors,
        options.inboxItems,
        options.activityLogRefs,
        true,
      );
      return { review, storedMessages: [] };
    }
    if (
      review !== undefined &&
      !(await this.hasCachedActivityLogRef('review.write', review.file, options.activityLogRefs))
    ) {
      try {
        await this.appendLog(
          callerName,
          'review.write',
          {
            target: input.target,
            round: review.round,
            verdict: review.status,
            reviewed: review.reviewedCommit.slice(0, 7),
          },
          review.file,
        );
      } catch (error) {
        activityLogErrors.push(
          `评审 ${review.file} 已存入，但追加其 review.write 活动日志失败： ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
    if (review === undefined) {
      const round = myRounds + 1;
      const seq = options.nextReviewSeq;
      const date = dateDash();
      const frontmatter = renderFrontmatter({
        date,
        reviewer: callerName,
        target: input.target,
        round: String(round),
        seq: String(seq),
        status: input.status,
        merge: input.merge,
        reviewed_commit: reviewedCommit,
        mission: reviewMissionId,
      });
      const content = `${frontmatter}\n\n${reviewDocumentBody(input)}\n`;
      const rel = await this.writeUnique(
        join(REVIEWS_DIR, reviewFileName({ target: input.target, reviewer: callerName, round })),
        content,
      );
      review = {
        reviewer: callerName,
        target: input.target,
        round,
        status: input.status,
        merge: input.merge,
        reviewedCommit,
        date,
        file: rel,
        mtimeMs: (await stat(this.abs(rel))).mtimeMs,
        seq,
        mission: reviewMissionId,
      };
      try {
        await this.appendLog(
          callerName,
          'review.write',
          {
            target: input.target,
            round,
            verdict: input.status,
            reviewed: reviewedCommit.slice(0, 7),
          },
          rel,
        );
      } catch (error) {
        activityLogErrors.push(
          `评审 ${rel} 已存入，但追加其 review.write 活动日志失败： ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
    if (input.status !== 'clean' && reviewMission?.status === 'completed') {
      reviewMission.status = 'active';
      await this.save(state);
      await this.renderMissionsIndex(state);
      await this.renderMissionFile(reviewMission);
      try {
        await this.appendLog(
          callerName,
          'mission.rework',
          { id: reviewMission.id, verdict: input.status },
          join(MISSIONS_DIR, missionFileName(reviewMission.id, reviewMission.slug)),
        );
      } catch (error) {
        activityLogErrors.push(
          `任务 ${reviewMission.id} 已标记为 active，但追加 mission.rework 活动日志失败： ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
    const { storedMessages, notificationErrors } = await this.storeReviewMessages(
      state,
      callerName,
      input,
      review,
      reviewMission,
      activityLogErrors,
      options.inboxItems,
      options.activityLogRefs,
    );
    return {
      review,
      storedMessages,
      notificationError:
        notificationErrors.length > 0
          ? `评审 ${review.file} 已存入，但存储 review-result 通知失败： ${notificationErrors.join(' | ')}`
          : undefined,
      activityLogError:
        activityLogErrors.length > 0 ? activityLogErrors.join(' | ') : undefined,
    };
  }

  private async findReviewRecovery(
    state: TowerState,
    callerName: string,
    input: TowerReviewInput,
    existing: readonly TowerReviewInfo[],
    reviewedCommit: string,
    reviewMission: TowerMission | undefined,
    inboxItems: readonly TowerInboxItem[],
    activityLogRefs: Map<string, boolean>,
  ): Promise<TowerReviewInfo | undefined> {
    const expectedBody = reviewDocumentBody(input);
    const recipients = this.reviewRecipients(state, callerName, input, reviewMission);
    for (const candidate of existing.toReversed()) {
      if (
        candidate.reviewer !== callerName ||
        candidate.reviewedCommit !== reviewedCommit ||
        candidate.status !== input.status ||
        candidate.merge !== input.merge
      ) {
        continue;
      }
      const { body } = parseFrontmatter(await readFile(this.abs(candidate.file), 'utf8'));
      if (body !== expectedBody) continue;
      if (!(await this.hasCachedActivityLogRef('review.write', candidate.file, activityLogRefs))) {
        return candidate;
      }
      let needsRecovery = false;
      for (const recipient of recipients) {
        const message = inboxItems.find((item) =>
          this.isReviewResultMessage(item, callerName, recipient, candidate, reviewMission, input),
        );
        if (
          message === undefined ||
          !(await this.hasCachedActivityLogRef('inbox.send', message.file, activityLogRefs))
        ) {
          needsRecovery = true;
          break;
        }
      }
      if (needsRecovery) return candidate;
      return undefined;
    }
    return undefined;
  }

  private async storeReviewMessages(
    state: TowerState,
    callerName: string,
    input: TowerReviewInput,
    review: TowerReviewInfo,
    reviewMission: TowerMission | undefined,
    activityLogErrors: string[],
    inboxItems: readonly TowerInboxItem[],
    activityLogRefs: Map<string, boolean>,
    validateOnly = false,
  ): Promise<{
    readonly storedMessages: readonly TowerSendResult[];
    readonly notificationErrors: readonly string[];
  }> {
    const recipients = this.reviewRecipients(state, callerName, input, reviewMission);
    const body = this.reviewNotificationBody(review, reviewMission, input);
    const storedMessages: TowerSendResult[] = [];
    const notificationErrors: string[] = [];
    for (const recipient of recipients) {
      const existing = inboxItems.find((item) =>
        this.isReviewResultMessage(item, callerName, recipient, review, reviewMission, input),
      );
      if (existing !== undefined) {
        storedMessages.push({
          item: existing,
          missionId: reviewMission?.id ?? review.mission,
        });
        const logPresent = await this.hasCachedActivityLogRef(
          'inbox.send',
          existing.file,
          activityLogRefs,
        );
        if (validateOnly) continue;
        if (!logPresent) {
          try {
            await this.appendLog(
              callerName,
              'inbox.send',
              { to: recipient, subject: slugify('review-result') },
              existing.file,
            );
          } catch (error) {
            activityLogErrors.push(
              `收件箱信息 ${existing.file} 已存入，但追加其 inbox.send 活动日志失败： ${error instanceof Error ? error.message : String(error)}`,
            );
          }
        }
        continue;
      }
      if (validateOnly) continue;
      try {
        const sent = await this.sendDetailedSnapshot(
          callerName,
          {
            to: recipient,
            subject: 'review-result',
            body,
            scope: reviewMission?.id ?? review.mission,
            action: 'review-result',
          },
          state,
        );
        storedMessages.push(sent);
        if (sent.activityLogError !== undefined) activityLogErrors.push(sent.activityLogError);
      } catch (error) {
        notificationErrors.push(
          `${recipient}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
    return { storedMessages, notificationErrors };
  }

  private reviewRecipients(
    state: TowerState,
    callerName: string,
    input: TowerReviewInput,
    reviewMission: TowerMission | undefined,
  ): readonly string[] {
    const owner =
      reviewMission !== undefined && isOpenMission(reviewMission) && reviewMission.owner !== undefined
        ? state.roster.agents.find(
            (agent) =>
              agent.name === reviewMission.owner &&
              agent.kind === 'worker' &&
              agent.missionId === reviewMission.id &&
              agent.diedAt === undefined,
          )
        : undefined;
    const recipients: string[] = [];
    if (input.status !== 'clean' && owner !== undefined && owner.name !== callerName) {
      recipients.push(owner.name);
    }
    if (callerName !== TOWER_NAME) recipients.push(TOWER_NAME);
    return recipients;
  }

  private reviewNotificationBody(
    review: TowerReviewInfo,
    reviewMission: TowerMission | undefined,
    input: TowerReviewInput,
  ): string {
    return [
      `file: ${review.file}`,
      `target: ${review.target}`,
      `mission: ${reviewMission?.id ?? review.mission ?? '(none)'}`,
      `round: ${String(review.round)}`,
      `verdict: ${input.status}`,
      `合并结论： ${input.merge}`,
      `reviewedCommit: ${review.reviewedCommit}`,
      `owner: ${reviewMission?.owner ?? '(none)'}`,
    ].join('\n');
  }

  private isReviewResultMessage(
    item: TowerInboxItem,
    callerName: string,
    recipient: string,
    review: TowerReviewInfo,
    reviewMission: TowerMission | undefined,
    input: TowerReviewInput,
  ): boolean {
    return (
      item.from === callerName &&
      item.to === recipient &&
      item.subject === 'review-result' &&
      item.scope === (reviewMission?.id ?? review.mission) &&
      item.action === 'review-result' &&
      item.body === this.reviewNotificationBody(review, reviewMission, input)
    );
  }

  private async hasActivityLogRef(action: string, rel: string): Promise<boolean> {
    const handle = await open(this.abs(ACTIVITY_LOG), 'r').catch(
      (error: NodeJS.ErrnoException) => {
        if (error.code === 'ENOENT') return undefined;
        throw error;
      },
    );
    if (handle === undefined) return false;
    try {
      const { size } = await handle.stat();
      const actionNeedle = Buffer.from(` ${action} `);
      const refNeedle = Buffer.from(`ref=${rel}`);
      const matches = (line: Buffer): boolean =>
        line.includes(actionNeedle) &&
        line.length >= refNeedle.length &&
        line.subarray(line.length - refNeedle.length).equals(refNeedle);
      let remainder = Buffer.alloc(0);
      let end = size;
      while (end > 0) {
        const start = Math.max(0, end - 16 * 1024);
        const buffer = Buffer.allocUnsafe(end - start);
        const { bytesRead } = await handle.read(buffer, 0, buffer.length, start);
        const content = Buffer.concat([buffer.subarray(0, bytesRead), remainder]);
        let lineEnd = content.length;
        for (;;) {
          const newline = lineEnd === 0 ? -1 : content.lastIndexOf(0x0a, lineEnd - 1);
          if (newline === -1) {
            if (start === 0 && matches(content.subarray(0, lineEnd))) return true;
            remainder = Buffer.from(content.subarray(0, lineEnd));
            break;
          }
          if (matches(content.subarray(newline + 1, lineEnd))) return true;
          lineEnd = newline;
        }
        end = start;
      }
      return false;
    } finally {
      await handle.close();
    }
  }

  private async hasCachedActivityLogRef(
    action: string,
    rel: string,
    cache: Map<string, boolean>,
  ): Promise<boolean> {
    const key = `${action}\0${rel}`;
    const cached = cache.get(key);
    if (cached !== undefined) return cached;
    const present = await this.hasActivityLogRef(action, rel);
    cache.set(key, present);
    return present;
  }

  async reviewsFor(target: string): Promise<readonly TowerReviewInfo[]> {
    let files: string[];
    try {
      files = await readdir(this.abs(REVIEWS_DIR));
    } catch {
      return [];
    }
    const prefix = `review-${targetSlug(target)}-`;
    const candidates = files.filter((file) => file.startsWith(prefix) && file.endsWith('.md'));
    const loaded = await mapWithConcurrency(
      candidates,
      TOWER_FILE_IO_CONCURRENCY,
      async (file): Promise<TowerReviewInfo | undefined> => {
        const rel = join(REVIEWS_DIR, file);
        let text: string;
        try {
          text = await readFrontmatterPrefix(this.abs(rel));
        } catch {
          return undefined;
        }
        const { fields } = parseFrontmatter(text);
        const round = Number.parseInt(fields['round'] ?? '', 10);
        if (Number.isNaN(round)) return undefined;
        const seq = Number.parseInt(fields['seq'] ?? '', 10);
        const { mtimeMs } = await stat(this.abs(rel));
        return {
          reviewer: fields['reviewer'] ?? 'unknown',
          target: fields['target'] ?? target,
          round,
          status: fields['status'] ?? '',
          merge: fields['merge'] ?? '',
          reviewedCommit: fields['reviewed_commit'] ?? '',
          date: fields['date'] ?? '',
          file: rel,
          mtimeMs,
          seq: Number.isNaN(seq) ? undefined : seq,
          mission: fields['mission'],
        };
      },
    );
    const reviews = loaded.filter((review): review is TowerReviewInfo => review !== undefined);
    reviews.sort(
      (a, b) =>
        (a.seq ?? -1) - (b.seq ?? -1) ||
        a.mtimeMs - b.mtimeMs ||
        a.round - b.round ||
        a.file.localeCompare(b.file),
    );
    return reviews;
  }

  async latestReview(target: string): Promise<TowerReviewInfo | undefined> {
    const reviews = await this.reviewsFor(target);
    return reviews.at(-1);
  }

  private async reviewFileNames(): Promise<readonly string[]> {
    try {
      return (await readdir(this.abs(REVIEWS_DIR)))
        .filter((file) => file.startsWith('review-') && file.endsWith('.md'))
        .toSorted();
    } catch {
      return [];
    }
  }

  private async nextReviewSeq(): Promise<number> {
    const candidates = await this.reviewFileNames();
    const sequences = await mapWithConcurrency(
      candidates,
      TOWER_FILE_IO_CONCURRENCY,
      async (file): Promise<number | undefined> => {
        let text: string;
        try {
          text = await readFrontmatterPrefix(this.abs(join(REVIEWS_DIR, file)));
        } catch {
          return undefined;
        }
        const seq = Number.parseInt(parseFrontmatter(text).fields['seq'] ?? '', 10);
        return Number.isNaN(seq) ? undefined : seq;
      },
    );
    let max = 0;
    for (const seq of sequences) {
      if (seq !== undefined && seq > max) max = seq;
    }
    return max + 1;
  }

  async merge(
    branch: string,
    runtime: TowerMissionRuntimeOptions = {},
  ): Promise<TowerMergeResult> {
    return this.withStateLock(async () => {
      const state = await this.load();
      const block = async (reason: string, message: string): Promise<TowerProtocolError> => {
        await this.appendLog(TOWER_NAME, 'merge.blocked', { branch, reason });
        return new TowerProtocolError(message);
      };
      const mission = resolveMissionByBranch(state, branch);
      if (mission === undefined) {
        const closed = state.missions.filter((candidate) => candidate.branch === branch);
        if (closed.length > 0) {
          throw await block(
            'branch-owned-by-closed-missions',
            `合并被拒:分支 "${branch}" 只解析到已关闭的任务 ${closed.map((candidate) => `${candidate.id} (${candidate.status})`).join(', ')} —— tower.merge 从不更改已关闭任务的状态;若该工作应提交,请用新标题重新规划`,
          );
        }
        throw new TowerProtocolError(`没有 tower 任务拥有分支 "${branch}"`);
      }

      const gate = await this.missionGate(state, mission, runtime);
      if (!gate.ready) {
        const primary = gate.blocks[0]!;
        throw await block(primary.reason, primary.message);
      }
      const observation = gate.observations.branch!;
      const evaluatedBranchTip = observation.tip;

      if (gate.noop) {
        const currentBranchTip = await branchTip(this.repoRoot, branch);
        if (currentBranchTip !== evaluatedBranchTip) {
          await this.appendLog(TOWER_NAME, 'merge.advanced', {
            branch,
            evaluated: evaluatedBranchTip.slice(0, 7),
            current: currentBranchTip.slice(0, 7),
          });
          return {
            status: 'advanced',
            mergeCommit: gate.observations.headTip,
            evaluatedBranchTip,
            currentBranchTip,
            conflictsWith: [],
            noop: true,
          };
        }
        mission.status = 'merged';
        await this.save(state);
        await this.renderMissionsIndex(state);
        await this.renderMissionFile(mission);
        await this.appendLog(TOWER_NAME, 'merge.noop', { branch, kind: 'survey' });
        return {
          status: 'noop',
          mergeCommit: gate.observations.headTip,
          evaluatedBranchTip,
          currentBranchTip,
          conflictsWith: [],
          noop: true,
        };
      }

      const mergeCommit = await mergeNoFf(
        this.repoRoot,
        evaluatedBranchTip,
        `合并分支 '${branch}'`,
      );
      const headTip = await branchTip(this.repoRoot, 'HEAD');
      if (!(await isAncestor(this.repoRoot, evaluatedBranchTip, headTip))) {
        throw new TowerProtocolError(
          `需恢复:合并 ${branch} 已返回,但 HEAD ${headTip} 不包含已评估的提交 ${evaluatedBranchTip} —— 任务 ${mission.id} 未标记为已合并;重试前先检查 base 检出`,
        );
      }
      const currentBranchTip = await branchTip(this.repoRoot, branch);
      if (currentBranchTip !== evaluatedBranchTip) {
        await this.appendLog(TOWER_NAME, 'merge.advanced', {
          branch,
          evaluated: evaluatedBranchTip.slice(0, 7),
          current: currentBranchTip.slice(0, 7),
          merge_commit: mergeCommit.slice(0, 7),
        });
        return {
          status: 'advanced',
          mergeCommit,
          evaluatedBranchTip,
          currentBranchTip,
          conflictsWith: [],
        };
      }

      const changedSet = new Set(observation.changedFiles);
      const otherMissions = state.missions.filter(
        (other) => other.branch !== branch && isOpenMission(other),
      );
      const conflicts = await mapWithConcurrency(
        otherMissions,
        TOWER_GIT_CONCURRENCY,
        async (
          other,
        ): Promise<{ readonly branch: string; readonly files: readonly string[] } | undefined> => {
          if (!(await branchExists(this.repoRoot, other.branch))) return undefined;
          const otherChanged = await diffNameOnly(
            this.repoRoot,
            await this.diffBase(state, other),
            other.branch,
          );
          const overlap = otherChanged.filter((file) => changedSet.has(file));
          return overlap.length > 0 ? { branch: other.branch, files: overlap } : undefined;
        },
      );
      const conflictsWith = conflicts.filter(
        (conflict): conflict is { readonly branch: string; readonly files: readonly string[] } =>
          conflict !== undefined,
      );

      mission.status = 'merged';
      await this.save(state);
      await this.renderMissionsIndex(state);
      await this.renderMissionFile(mission);
      await this.appendLog(TOWER_NAME, 'merge', {
        branch,
        base: state.base,
        merge_commit: mergeCommit.slice(0, 7),
        review_waived: gate.reviewBinding === 'clean-rebase-waived' ? 'yes' : undefined,
      });
      return {
        status: 'merged',
        mergeCommit,
        evaluatedBranchTip,
        currentBranchTip,
        conflictsWith,
      };
    });
  }

  async missionGate(
    state: TowerState,
    mission: TowerMission,
    runtime: TowerMissionRuntimeOptions = {},
  ): Promise<TowerMissionGateResult> {
    const [reviews, observations] = await Promise.all([
      this.reviewsFor(mission.branch),
      this.observeMissionGit(state, mission),
    ]);
    const activeAgentIds =
      typeof runtime.activeAgentIds === 'function'
        ? runtime.activeAgentIds()
        : runtime.activeAgentIds;
    const workers = state.roster.agents
      .filter(
        (agent) =>
          agent.kind === 'worker' &&
          (agent.missionId === mission.id ||
            agent.branch === mission.branch ||
            agent.worktree === mission.worktree),
      )
      .map((agent) => ({
        agentId: agent.agentId,
        name: agent.name,
        status:
          activeAgentIds === undefined
            ? ('unknown' as const)
            : activeAgentIds.has(agent.agentId)
              ? ('busy' as const)
              : ('idle' as const),
      }));
    return evaluateMissionGate({ state, mission, reviews, workers, observations });
  }

  private async observeMissionGit(
    state: TowerState,
    mission: TowerMission,
  ): Promise<TowerMissionGitObservations> {
    const checkedOutBranch = async (): Promise<string | undefined> => {
      try {
        return await currentBranch(this.repoRoot);
      } catch (error) {
        if (error instanceof GitError) throw error;
        return undefined;
      }
    };
    const [baseTip, headTip, checkout, dirtyEntries, hasBranch] = await Promise.all([
      branchTip(this.repoRoot, state.base),
      branchTip(this.repoRoot, 'HEAD'),
      checkedOutBranch(),
      listBaseDirtyEntries(this.repoRoot),
      branchExists(this.repoRoot, mission.branch),
    ]);
    const baseDirtyFiles = dirtyEntries.map((entry) => entry.path);
    if (!hasBranch) return { baseTip, headTip, checkedOutBranch: checkout, baseDirtyFiles };
    const tip = await branchTip(this.repoRoot, mission.branch);
    const [baseIsAncestor, spawnBaseIsAncestor] = await Promise.all([
      isAncestor(this.repoRoot, baseTip, tip),
      mission.spawnBase === undefined
        ? Promise.resolve(false)
        : isAncestor(this.repoRoot, mission.spawnBase, tip),
    ]);
    const diffBase = spawnBaseIsAncestor ? mission.spawnBase! : baseTip;
    const [changedFiles, mergeTouchedFiles] = await Promise.all([
      diffNameOnly(this.repoRoot, diffBase, tip),
      diffNameOnly(this.repoRoot, headTip, tip),
    ]);
    return {
      baseTip,
      headTip,
      checkedOutBranch: checkout,
      baseDirtyFiles,
      branch: { tip, baseIsAncestor, diffBase, changedFiles, mergeTouchedFiles },
    };
  }

  async rebaseMission(
    callerName: string,
    id: string,
    runtime: TowerMissionRuntimeOptions = {},
  ): Promise<TowerRebaseMissionResult> {
    return this.withStateLock(async () => {
      if (callerName !== TOWER_NAME) {
        throw new TowerProtocolError(
          `agent "${callerName}" 不能变基任务分支 —— 只有 tower 运行 tower.rebase;worker 只在 tower 要求它变基时才变基`,
        );
      }
      const state = await this.load();
      const mission = state.missions.find((candidate) => candidate.id === id);
      if (mission === undefined) {
        throw new TowerProtocolError(`未知任务 "${id}"`);
      }
      if (!isOpenMission(mission)) {
        throw new TowerProtocolError(
          `任务 ${id} 是 ${mission.status} —— 只有开放任务能变基;已关闭任务是历史记录`,
        );
      }
      if (mission.kind === 'survey') {
        throw new TowerProtocolError(
          `任务 ${id} 是只读 survey —— 它没有可变基的工作分支`,
        );
      }
      const activeAgentIds =
        typeof runtime.activeAgentIds === 'function'
          ? runtime.activeAgentIds()
          : runtime.activeAgentIds;
      const workers = state.roster.agents.filter(
        (agent) =>
          agent.kind === 'worker' &&
          (agent.missionId === mission.id ||
            agent.branch === mission.branch ||
            agent.worktree === mission.worktree),
      );
      const busyWorkers = workers.filter(
        (worker) => activeAgentIds?.has(worker.agentId) === true,
      );
      if (busyWorkers.length > 0) {
        throw new TowerProtocolError(
          `worker ${busyWorkers.map((worker) => worker.name).join(', ')} 正在轮次中 —— 在运行中的 worker 下变基可能与其编辑竞争;用 tower.send 发信息请它自行变基,或等所有 worker 空闲后重试`,
        );
      }
      if (activeAgentIds === undefined && workers.length > 0) {
        throw new TowerProtocolError(
          `${workers.map((worker) => worker.name).join(', ')} 的 worker 运行状态无法权威观测 —— 未知不等于空闲;请由 tower 主会话重试 tower.rebase`,
        );
      }
      if (!(await branchExists(this.repoRoot, mission.branch))) {
        throw new TowerProtocolError(
          `任务 ${id} 还没有分支 "${mission.branch}" —— 先派发一个 worker 创建它再变基`,
        );
      }
      const worktreeAbs = this.abs(join(WORKTREES_DIR, mission.worktree));
      if (!(await isRegisteredWorktree(this.repoRoot, worktreeAbs))) {
        throw new TowerProtocolError(
          `任务 ${id} 在 ${join(WORKTREES_DIR, mission.worktree)} 没有登记的工作树 —— 先派发一个 worker 创建它再变基`,
        );
      }
      if (await isWorktreeDirty(worktreeAbs)) {
        throw new TowerProtocolError(
          `工作树 ${mission.worktree} 有未提交的改动 —— 在未提交的工作下变基可能丢失它;让 worker 先提交或贮藏,再重试`,
        );
      }
      const gitDir = resolve(worktreeAbs, (await git(worktreeAbs, ['rev-parse', '--git-dir'])).trim());
      if (existsSync(join(gitDir, 'rebase-merge')) || existsSync(join(gitDir, 'rebase-apply'))) {
        throw new TowerProtocolError(
          `工作树 ${mission.worktree} 已有一次进行中的变基 —— 先完成或中止它(在工作树里 git rebase --continue / --abort),再由 tower 变基该分支`,
        );
      }
      const baseCommit = await branchTip(this.repoRoot, state.base);
      const fromCommit = await branchTip(this.repoRoot, mission.branch);
      const checkedOut = await git(worktreeAbs, ['rev-parse', '--abbrev-ref', 'HEAD']);
      if (checkedOut !== mission.branch) {
        throw new TowerProtocolError(
          `工作树 ${mission.worktree} 位于 "${checkedOut}",不是任务分支 "${mission.branch}" —— 先恢复登记的检出再变基;未做任何改动`,
        );
      }
      const worktreeHead = await branchTip(worktreeAbs, 'HEAD');
      if (worktreeHead !== fromCommit) {
        throw new TowerProtocolError(
          `工作树 ${mission.worktree} 的 HEAD ${worktreeHead} 与任务分支 "${mission.branch}" 在 ${fromCommit} 处不一致 —— 先修复已分叉的检出再变基;未做任何改动`,
        );
      }
      if (await isAncestor(this.repoRoot, baseCommit, fromCommit)) {
        await this.appendLog(TOWER_NAME, 'rebase.mission', { id, result: 'up-to-date' });
        return { status: 'up-to-date' };
      }

      let rebaseErrorMessage: string | undefined;
      try {
        await git(worktreeAbs, ['rebase', baseCommit]);
      } catch (error) {
        rebaseErrorMessage = error instanceof Error ? error.message : '抛出的非 Error 值';
      }
      if (rebaseErrorMessage !== undefined) {
        let conflicted: string;
        let inProgress: boolean;
        try {
          conflicted = await git(worktreeAbs, ['diff', '--name-only', '--diff-filter=U']);
          inProgress =
            existsSync(join(gitDir, 'rebase-merge')) || existsSync(join(gitDir, 'rebase-apply'));
        } catch (error) {
          throw new TowerProtocolError(
            `需恢复:任务 ${id} 变基失败且其状态无法检查:${error instanceof Error ? error.message : String(error)} —— 未记录豁免,任务也未标记为 blocked`,
          );
        }
        const files = conflicted.split('\n').filter((file) => file.trim().length > 0);
        if (inProgress) {
          try {
            await git(worktreeAbs, ['rebase', '--abort']);
          } catch (error) {
            throw new TowerProtocolError(
              `需恢复:任务 ${id} 变基失败,且 git rebase --abort 也失败:${error instanceof Error ? error.message : String(error)} —— 不宣称已恢复,未记录豁免,任务也未标记为 blocked`,
            );
          }
        }
        await this.assertRebaseRecovered(worktreeAbs, gitDir, mission, fromCommit);
        if (inProgress && files.length > 0) {
          mission.blockers.push(
            mission.kind === 'artifact'
              ? `tower rebase onto ${state.base} conflicted in: ${files.join(', ')} — the rebase was aborted and your worktree is back to the pre-rebase state. Resolve it yourself: run \`git rebase ${state.base}\` in your worktree, fix the listed conflicts, \`git add\` the resolved files, then continue with \`GIT_EDITOR=true git rebase --continue\` (a plain \`git rebase --continue\` opens an editor and hangs a non-interactive shell). Re-run your checks, clear this blocker (tower.mission clear_blockers), then run tower.complete with the current report and key_artifacts so the tower can present the new acceptance-request for fresh artifact acceptance of the entire tip — the moved tip cannot reuse the old acceptance`
              : `tower rebase onto ${state.base} conflicted in: ${files.join(', ')} — the rebase was aborted and your worktree is back to the pre-rebase state. Resolve it yourself: run \`git rebase ${state.base}\` in your worktree, fix the listed conflicts, \`git add\` the resolved files, then continue with \`GIT_EDITOR=true git rebase --continue\` (a plain \`git rebase --continue\` opens an editor and hangs a non-interactive shell). Re-run your tests, then clear this blocker (tower.mission clear_blockers) and tower.send the tower asking for a fresh review — a worker-run rebase is not covered by the clean-rebase waiver, so the moved tip needs a new clean review before the merge can land`,
          );
          mission.status = 'blocked';
          await this.save(state);
          await this.renderMissionsIndex(state);
          await this.renderMissionFile(mission);
          await this.appendLog(TOWER_NAME, 'rebase.mission', {
            id,
            result: 'conflict',
            files: files.join(','),
          });
          return { status: 'conflict', fromCommit, files };
        }
        throw new TowerProtocolError(
          `任务 ${id} 变基失败:${rebaseErrorMessage} —— 未观察到带未合并路径的变基冲突,故任务未标记为 blocked,也未记录评审豁免`,
        );
      }

      let toCommit: string;
      const problems: string[] = [];
      try {
        toCommit = await branchTip(this.repoRoot, mission.branch);
        if ((await git(worktreeAbs, ['rev-parse', '--abbrev-ref', 'HEAD'])) !== mission.branch) {
          problems.push('工作树上已不再检出任务分支');
        }
        if ((await branchTip(worktreeAbs, 'HEAD')) !== toCommit) {
          problems.push('工作树 HEAD 与任务分支 tip 不一致');
        }
        if (await isWorktreeDirty(worktreeAbs)) problems.push('工作树不干净');
        if (!(await isAncestor(this.repoRoot, baseCommit, toCommit))) {
          problems.push('变基后的分支不包含已评估的 base 提交');
        }
      } catch (error) {
        throw new TowerProtocolError(
          `需恢复:任务 ${id} 变基返回成功,但其后置条件无法检查:${error instanceof Error ? error.message : String(error)} —— 未记录评审豁免`,
        );
      }
      if (problems.length > 0) {
        throw new TowerProtocolError(
          `需恢复:任务 ${id} 变基返回成功,但其后置条件未通过(${problems.join('; ')}) —— 未记录评审豁免;重试前先检查工作树与分支`,
        );
      }
      mission.rebaseWaivers = [...rebaseWaiversOf(mission), { fromCommit, toCommit }];
      mission.lastRebase = { fromCommit, toCommit };
      await this.save(state);
      await this.renderMissionsIndex(state);
      await this.renderMissionFile(mission);
      await this.appendLog(TOWER_NAME, 'rebase.mission', {
        id,
        result: 'clean',
        from: fromCommit.slice(0, 7),
        to: toCommit.slice(0, 7),
      });
      return { status: 'rebased', fromCommit, toCommit };
    });
  }

  private async assertRebaseRecovered(
    worktreeAbs: string,
    gitDir: string,
    mission: TowerMission,
    fromCommit: string,
  ): Promise<void> {
    const problems: string[] = [];
    if (existsSync(join(gitDir, 'rebase-merge')) || existsSync(join(gitDir, 'rebase-apply'))) {
      problems.push('有一次变基仍在进行中');
    }
    try {
      if ((await git(worktreeAbs, ['rev-parse', '--abbrev-ref', 'HEAD'])) !== mission.branch) {
        problems.push('任务分支没有被检出');
      }
      if ((await branchTip(worktreeAbs, 'HEAD')) !== fromCommit) {
        problems.push('工作树 HEAD 未恢复到变基前的提交');
      }
      if ((await branchTip(this.repoRoot, mission.branch)) !== fromCommit) {
        problems.push('任务分支 tip 未恢复');
      }
      if (await isWorktreeDirty(worktreeAbs)) problems.push('工作树不干净');
    } catch (error) {
      problems.push(`恢复检查失败： ${error instanceof Error ? error.message : String(error)}`);
    }
    if (problems.length > 0) {
      throw new TowerProtocolError(
        `需恢复:任务 ${mission.id} 的变基恢复未通过后置条件(${problems.join('; ')}) —— 不宣称已恢复,未记录豁免,任务也未标记为 blocked`,
      );
    }
  }

  async diffBase(state: TowerState, mission: TowerMission): Promise<string> {
    if (
      mission.spawnBase !== undefined &&
      (await isAncestor(this.repoRoot, mission.spawnBase, mission.branch))
    ) {
      return mission.spawnBase;
    }
    return state.base;
  }

  async addWorktree(
    worktree: string,
    branch: string,
    base: string,
    options: GitOptions = {},
  ): Promise<TowerAddWorktreeResult> {
    const rel = join(WORKTREES_DIR, worktree);
    let spawnBase: string | undefined;
    if (await branchExists(this.repoRoot, branch)) {
      const state = await this.load();
      const mission = state.missions.find((m) => m.worktree === worktree && m.branch === branch);
      const registered = await isRegisteredWorktree(this.repoRoot, this.abs(rel));
      const checkedOut = registered
        ? await tryGit(this.abs(rel), ['rev-parse', '--abbrev-ref', 'HEAD'], options)
        : null;
      if (mission?.owner === undefined && checkedOut?.trim() !== branch) {
        throw new TowerProtocolError(unownedBranchMessage(branch));
      }
      await worktreeAdd(this.repoRoot, this.abs(rel), branch, options);
      await this.appendLog(TOWER_NAME, 'worktree.add', { worktree, branch, base, spawn_base: spawnBase });
      return { rel, spawnBase };
    }
    const dirty = await listBaseDirtyEntries(this.repoRoot, options);
    if (dirty.some((entry) => entry.unmerged)) {
      throw new TowerProtocolError(
        'base 检出有未合并路径(有进行中的合并、变基或 cherry-pick)—— 先完成或中止它,再派发 worker',
      );
    }
    if (dirty.length > 0) {
      let checkout: string;
      try {
        checkout = await currentBranch(this.repoRoot);
      } catch {
        throw new TowerProtocolError(
          `主检出处于游离 HEAD 且有未提交改动,而记录的 base 是 "${base}" —— WIP 快照会把游离 HEAD 的内容带进任务分支;检出 "${base}"(\`git checkout ${base}\`)或提交/贮藏改动后再派发 worker`,
        );
      }
      if (checkout !== base) {
        throw new TowerProtocolError(
          `主检出位于 "${checkout}" 且有未提交改动,不是记录的 base "${base}" —— WIP 快照会把 "${checkout}" 的内容带进任务分支;切回 "${base}"(\`git checkout ${base}\`)或提交/贮藏改动后再派发 worker`,
        );
      }
    }
    spawnBase =
      (await snapshotBaseWip(
        this.repoRoot,
        base,
        dirty.map((entry) => entry.path),
        `tower: 未提交的 base 检出改动快照 (worktree ${worktree})`,
        options,
      )) ?? undefined;
    try {
      await worktreeAddNewBranch(this.repoRoot, this.abs(rel), branch, spawnBase ?? base, options);
    } catch (error) {
      if (await branchExists(this.repoRoot, branch)) {
        throw new TowerProtocolError(unownedBranchMessage(branch));
      }
      throw error;
    }
    await this.appendLog(TOWER_NAME, 'worktree.add', { worktree, branch, base, spawn_base: spawnBase });
    return { rel, spawnBase };
  }

  async teardown(options: TowerTeardownOptions = {}): Promise<readonly string[]> {
    const state = await this.load();
    const dryRun = options.dryRun === true;
    const force = options.force === true;
    const liveAgentIds = options.liveAgentIds ?? new Set<string>();
    const excluded = new Map<string, string>();
    for (const raw of options.exclude ?? []) {
      const trimmed = raw.trim().replace(/\/+$/, '');
      if (trimmed.length === 0) continue;
      const short = trimmed.startsWith(`${WORKTREES_DIR}/`)
        ? trimmed.slice(WORKTREES_DIR.length + 1)
        : trimmed;
      excluded.set(short, raw);
    }
    const report: string[] = [];
    const kept = async (
      mission: TowerMission,
      rel: string,
      reason: string,
      log: Record<string, string | number | undefined>,
    ): Promise<void> => {
      report.push(`${dryRun ? '将保留' : '已保留'} ${rel} (${reason})`);
      if (!dryRun) {
        await this.appendLog(TOWER_NAME, 'worktree.keep', {
          worktree: mission.worktree,
          ...log,
        });
      }
    };
    for (const mission of state.missions) {
      const rel = join(WORKTREES_DIR, mission.worktree);
      const absPath = this.abs(rel);
      const wasExcluded = excluded.delete(mission.worktree);
      if (!(await isRegisteredWorktree(this.repoRoot, absPath))) {
        report.push(`已移除 ${rel}`);
        if (!dryRun) {
          await this.appendLog(TOWER_NAME, 'worktree.remove.skipped', {
            worktree: mission.worktree,
            reason: 'already-removed',
          });
        }
        continue;
      }
      if (wasExcluded) {
        await kept(mission, rel, '已排除', { reason: 'excluded' });
        continue;
      }
      const liveAgent = state.roster.agents.find(
        (agent) => agent.worktree === mission.worktree && liveAgentIds.has(agent.agentId),
      );
      if (liveAgent !== undefined) {
        await kept(mission, rel, `运行中 agent: ${liveAgent.name}`, {
          reason: 'live-agent',
          agent: liveAgent.name,
        });
        continue;
      }
      if (!force) {
        if (await isWorktreeDirty(absPath)) {
          await kept(mission, rel, '未提交的改动', {
            reason: 'uncommitted-changes',
          });
          continue;
        }
      }
      if (dryRun) {
        report.push(`将移除 ${rel}`);
        continue;
      }
      try {
        await worktreeRemove(this.repoRoot, absPath);
        report.push(`已移除 ${rel}`);
        await this.appendLog(TOWER_NAME, 'worktree.remove', { worktree: mission.worktree });
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        report.push(`移除失败 ${rel}： ${reason}`);
        await this.appendLog(TOWER_NAME, 'worktree.remove.failed', {
          worktree: mission.worktree,
          reason,
        });
      }
    }
    for (const original of excluded.values()) {
      report.push(`exclude 里的工作树 "${original}" 没有对应的任务工作树`);
    }
    if (!dryRun) {
      await this.appendLog(TOWER_NAME, 'teardown', { force: force ? 'yes' : undefined });
    }
    return report;
  }

  private async renderMissionsIndex(state: TowerState): Promise<void> {
    const open = state.missions.filter(isOpenMission);
    const closed = state.missions.filter((mission) => !isOpenMission(mission));
    const byId = new Map(state.missions.map((mission) => [mission.id, mission] as const));
    const rows = open.map(
      (m) =>
        `| ${m.id} | ${m.title} | ${m.branch} | ${m.worktree} | ${STATUS_EMOJI[m.status]} | ${m.owner ?? '—'} | ${m.kind} |`,
    );
    const deps = open
      .flatMap((m) =>
        m.deps.map((dep) => {
          const target = byId.get(dep);
          const label =
            target !== undefined && !isOpenMission(target) ? `${dep} (${target.status})` : dep;
          return `${label} → ${m.id}`;
        }),
      )
      .join('\n');
    const scopes = open
      .map((m) => `- ${m.id}${m.kind === 'survey' ? ' (survey —— 仅通报,不预留范围)' : ''}: ${m.scope.join(', ')}`)
      .join('\n');
    const recentClosed = closed.slice(-MISSIONS_INDEX_CLOSED_PREVIEW).toReversed();
    const closedSummary =
      closed.length === 0
        ? 'Closed: (none)'
        : `Closed: ${String(closed.length)} mission(s) omitted from this index (latest: ${recentClosed
            .map((m) => `${m.id} ${STATUS_EMOJI[m.status]} ${m.status}`)
            .join(', ')}${closed.length > recentClosed.length ? ', …' : ''}) — full history stays in state.json and .tower/comms/missions/ (or tower.missions({ include_closed: true }))`;
    const content = [
      '# 任务清单',
      '',
      '<!-- 由 tower 工具从 state.json 生成 —— 请勿手工编辑。 -->',
      '',
      `未关闭:${String(open.length)} · ${closedSummary}`,
      '',
      '| 编号 | 任务 | 分支 | 工作树 | 状态 | 负责人 | 类型 |',
      '| -- | ------- | ------ | -------- | ------ | ----- | ---- |',
      ...rows,
      ...(rows.length === 0 ? ['| — | (no open missions) | — | — | — | — | — |'] : []),
      '',
      '状态:🟡 planned · 🔵 active · 🟢 completed · 🔴 blocked · ⏸️ paused · ✅ merged · 🚫 abandoned',
      `模式:${state.mode} — base:${state.base}`,
      '',
      '## 依赖流',
      deps.length > 0 ? deps : '(无)',
      '',
      '## 范围图',
      scopes.length > 0 ? scopes : '(无)',
      '',
    ].join('\n');
    await writeFile(this.abs(MISSIONS_INDEX), content, 'utf8');
  }

  private async renderMissionFile(mission: TowerMission): Promise<void> {
    const rel = join(MISSIONS_DIR, missionFileName(mission.id, mission.slug));
    const content = [
      `# 任务 ${mission.id}:${mission.title}${mission.kind === 'survey' ? ' 🔍(只读 survey)' : ''}`,
      '',
      '<!-- 由 tower 从 state.json 生成 —— 用 tower.mission 工具更新。 -->',
      '',
      '| 分支 | 工作树 | 状态 | 范围 | 负责人 | 类型 |',
      '| ------ | -------- | ------ | ----- | ----- | ---- |',
      `| ${mission.branch} | ${mission.worktree} | ${STATUS_EMOJI[mission.status]} | ${mission.scope.join(', ')} | ${mission.owner ?? '—'} | ${mission.kind} |`,
      '',
      ...(mission.context !== undefined
        ? ['## 上下文 —— 使用者原话,逐字抄录', '', mission.context, '']
        : []),
      '## 任务项',
      ...(mission.tasks.length > 0
        ? mission.tasks.map(
            (t) =>
              `- [${t.done ? 'x' : t.dropped === true ? '-' : ' '}] ${t.text}${t.dropped === true ? '(已丢弃)' : ''}`,
          )
        : ['- [ ] (未记录任务项)']),
      '',
      '## 依赖',
      mission.deps.length > 0 ? mission.deps.join(', ') : '(无)',
      '',
      '## 阻塞项',
      ...(mission.blockers.length > 0 ? mission.blockers.map((b) => `- ${b}`) : ['- (无)']),
      '',
      '## 备注',
      ...(mission.notes.length > 0 ? mission.notes.map((n) => `- ${n}`) : ['- (无)']),
      '',
    ].join('\n');
    await writeFile(this.abs(rel), content, 'utf8');
  }

  abs(rel: string): string {
    return join(this.repoRoot, rel);
  }

  private async writeUnique(rel: string, content: string): Promise<string> {
    const dot = rel.lastIndexOf('.');
    const stem = dot === -1 ? rel : rel.slice(0, dot);
    const ext = dot === -1 ? '' : rel.slice(dot);
    for (let attempt = 0; attempt < 100; attempt++) {
      const candidate = attempt === 0 ? rel : `${stem}-${attempt + 1}${ext}`;
      const temporary = `${candidate}.tmp-${String(process.pid)}-${randomUUID()}`;
      try {
        const handle = await open(this.abs(temporary), 'wx');
        try {
          await handle.writeFile(content, 'utf8');
        } finally {
          await handle.close();
        }
        await link(this.abs(temporary), this.abs(candidate));
        await rm(this.abs(temporary), { force: true });
        return candidate;
      } catch (error) {
        await rm(this.abs(temporary), { force: true });
        const code = (error as NodeJS.ErrnoException).code;
        if (code === 'EEXIST') continue;
        if (code === 'EPERM' || code === 'ENOTSUP' || code === 'EOPNOTSUPP' || code === 'ENOSYS') {
          try {
            await writeFile(this.abs(candidate), content, { encoding: 'utf8', flag: 'wx' });
            return candidate;
          } catch (fallbackError) {
            if ((fallbackError as NodeJS.ErrnoException).code === 'EEXIST') continue;
            throw fallbackError;
          }
        }
        throw error;
      }
    }
    throw new TowerProtocolError(`无法为 ${rel} 创建唯一文件`);
  }
}

function normalizeArtifactPaths(paths: readonly string[]): string[] {
  const normalized = paths.map((path) => {
    const trimmed = path.trim();
    const candidate = posix.normalize(trimmed.replaceAll('\\', '/'));
    if (
      trimmed.length === 0 ||
      /[\0\r\n]/.test(trimmed) ||
      candidate === '.' ||
      candidate === '..' ||
      candidate.startsWith('../') ||
      posix.isAbsolute(candidate)
    ) {
      throw new TowerProtocolError(
        `tower.complete key_artifacts 条目必须是仓库内的非空相对文件路径;收到 "${path}"`,
      );
    }
    return candidate;
  });
  return [...new Set(normalized)];
}

function sameArtifactPaths(left: readonly string[] | undefined, right: readonly string[]): boolean {
  return (
    left !== undefined &&
    left.length === right.length &&
    left.every((path, index) => path === right[index])
  );
}

function artifactAcceptanceReport(
  report: string,
  keyArtifacts: readonly string[],
  changed: readonly string[],
  completionTip: string,
): string {
  const key = new Set(keyArtifacts);
  const additional = changed.filter((path) => !key.has(path));
  return [
    '验收的关键产物:',
    ...keyArtifacts.map((path) => `- ${path}`),
    '',
    `完成 tip:${completionTip}`,
    '批准覆盖本次提交验收的整个当前任务 tip,不只是这些关键产物。',
    `本次批准中附带的其他已提交文件:${String(additional.length)} 个。`,
    '可选的完整清单:按需查看当前任务分支差异;不需要读每个路径。',
    '',
    report,
  ].join('\n');
}

function reviewDocumentBody(input: TowerReviewInput): string {
  const checks = (input.checks ?? []).map((check) => `- [x] ${check}`).join('\n');
  return [
    '## 发现',
    '',
    input.findings.trim(),
    '',
    '## 检查',
    checks.length > 0 ? checks : '- [x](reviewer 报告无正式检查项)',
    '',
    '## 决定',
    input.decision.trim(),
  ].join('\n');
}

async function readGitDir(cwd: string): Promise<string | null> {
  try {
    const raw = await readFile(join(cwd, '.git'), 'utf8');
    const match = /^gitdir:\s*(.+)$/m.exec(raw.trim());
    if (match?.[1] !== undefined) return match[1];
    return null;
  } catch {
    return null;
  }
}
