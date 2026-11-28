import { userCancellationReason } from '#/_base/utils/abort';
import {
  GitError,
  TowerProtocolError,
  TowerStore,
  resolveTowerRepoRoot,
  type TowerRosterEntry,
  type TowerState,
} from '#/features/tower/protocol/index';
import type { ISessionContext } from '#/session/sessionContext/sessionContext';
import type { ExecutableToolResult } from '#/tool/toolContract';

export function newTowerStore(sessionContext: ISessionContext): TowerStore {
  return new TowerStore(resolveTowerRepoRoot(sessionContext.cwd));
}

export const TOWER_MAIN_AGENT_ONLY =
  'tower 协作工具只支持由 tower 主会话调用。';

export const TOWER_MODE_USER_ENABLED_ONLY =
  'tower 模式未生效——只有使用者能启用它(/tower on),agent 不能自行启用。' +
  '请让使用者开启 tower 模式,然后按协议驱动 tower。';

export function callerName(agentId: string, store: TowerStore, state: TowerState): string {
  return store.resolveCallerName(state, agentId);
}

export function isStoppedByUser(entry: TowerRosterEntry): boolean {
  return entry.deathReason?.trim() === userCancellationReason().message;
}

export async function runTowerTool(
  execute: () => Promise<ExecutableToolResult>,
): Promise<ExecutableToolResult> {
  try {
    return await execute();
  } catch (error) {
    if (error instanceof TowerProtocolError || error instanceof GitError) {
      return { output: error.message, isError: true };
    }
    throw error;
  }
}
