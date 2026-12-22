import { createDecorator } from "#/_base/di/instantiation";

export const TOWER_EXEC_TOOL_NAME = 'TowerExec';
export const TOWER_TOOL_NAMES = [TOWER_EXEC_TOOL_NAME] as const;

export const REMOVED_TOWER_TOOL_API: Readonly<Record<string, string>> = {
  TowerInit: 'tower.init(...)',
  TowerPlan: 'tower.plan(...)',
  TowerSpawn: 'tower.spawn(...)',
  TowerMerge: 'tower.merge(...)',
  TowerRebase: 'tower.rebase(...)',
  TowerTeardown: 'tower.teardown(...)',
  TowerComplete: 'tower.complete(...)',
  TowerSend: 'tower.send(...)',
  TowerInbox: 'tower.inbox.list()',
  TowerFinding: 'tower.finding(...)',
  TowerReview: 'tower.review(...)',
  TowerMission: 'tower.mission(...)',
  TowerStatus: 'tower.status()',
};

export const TOWER_MAIN_EXECUTION_TOOL_NAMES: readonly string[] = [
  'TowerExec',
  ...Object.keys(REMOVED_TOWER_TOOL_API).filter(
    (name) => name !== 'TowerComplete' && name !== 'TowerInbox' && name !== 'TowerStatus',
  ),
];

export const TOWER_WORKER_EXECUTION_TOOL_NAMES: readonly string[] = [
  'TowerExec',
  'TowerComplete',
  'TowerSend',
  'TowerFinding',
  'TowerReview',
  'TowerMission',
];

export const TOWER_SANDBOX_OP_METADATA = 'tower-sandbox-op';

export const TOWER_WORKER_PROFILE = 'tower-worker';

export function hasPinnedPermissionMode(profileName: string | undefined): boolean {
  return profileName === TOWER_WORKER_PROFILE;
}

export const TOWER_FLAG_ID = 'tower';
export const TOWER_FLAG_ENV = 'KIMI_CODE_EXPERIMENTAL_TOWER';

export type TowerEnterFailure =
  | {
      readonly entered: false;
      readonly reason: 'not-main-agent' | 'experiment-off' | 'feature-not-assembled' | 'tool-unavailable';
    }
  | {
      readonly entered: false;
      readonly reason: 'owned-by-live-session';
      readonly owner: string;
      readonly ownerTitle?: string;
    };

export type TowerEnterResult = { readonly entered: true } | TowerEnterFailure;

export type TowerExitReason = 'user' | 'takeover' | 'foreign-reconcile' | 'mode-mutex' | 'tool-unavailable';

export function towerEnterFailureMessage(failure: TowerEnterFailure): string {
  switch (failure.reason) {
    case 'not-main-agent':
      return 'tower 模式只支持由 tower 主会话使用';
    case 'experiment-off':
      return 'tower 实验未启用;用 KIMI_CODE_EXPERIMENTAL_TOWER=1 或 config.toml 里的 `[experimental] tower = true` 启用它';
    case 'feature-not-assembled':
      return '本进程中 tower 功能未组装;需要重启';
    case 'tool-unavailable':
      return 'TowerExec 在本会话中不可用(本会话的工具允许列表早于 TowerExec,或已禁用了该工具);请新建会话来使用 tower 模式,或在工具策略中启用 TowerExec';
    case 'owned-by-live-session': {
      const owner =
        failure.ownerTitle === undefined
          ? failure.owner
          : `${failure.ownerTitle} (${failure.owner})`;
      return `另一个存活会话拥有工作区 tower(会话 ${owner})`;
    }
  }
}

export interface TowerAutoWakeState {
  readonly consecutive: number;
  readonly limit: number;
  readonly paused: boolean;
  readonly resumeAt?: string;
}

export interface IAgentTowerService {
  readonly _serviceBrand: undefined;

  readonly isActive: boolean;
  enter(base?: string): Promise<TowerEnterResult>;
  exit(reason?: TowerExitReason): Promise<void>;
  isBranchLeased(branch: string): boolean;
  withBranchLease<T>(branch: string, execute: () => Promise<T>): Promise<T>;
  autoWakeState(): TowerAutoWakeState;
  noteProgress(): void;
}

export const IAgentTowerService = createDecorator<IAgentTowerService>('agentTowerService');
