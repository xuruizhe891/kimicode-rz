import type { PromptOrigin } from '#/agent/contextMemory/types';
import { IAgentLoopService } from '#/agent/loop/loop';
import { IAgentToolExecutorService } from '#/agent/toolExecutor/toolExecutor';
import { agentTaskInfo } from '#/agent/task/handler';
import type { ISessionEventBus } from '#/app/event/eventBus';
import { BROADCAST_NAME, TOWER_NAME } from '#/features/tower/protocol/index';
import type { TowerRosterEntry, TowerSendResult, TowerState } from '#/features/tower/protocol/index';
import { TowerInboxSent } from '#/features/tower/towerOps';
import type { IAgentLifecycleService } from '#/session/agentLifecycle/agentLifecycle';

import { isStoppedByUser } from './support';

const STEER_SUBJECT_PREVIEW_MAX = 120;

export interface TowerDeliveryServices {
  readonly sessionBus: ISessionEventBus | undefined;
  readonly toolExecutor: IAgentToolExecutorService | undefined;
  readonly agentLifecycle: IAgentLifecycleService;
  readonly state: TowerState;
}

export function deliverTowerMessage(
  services: TowerDeliveryServices,
  sent: TowerSendResult,
): string {
  const { item } = sent;
  if (
    services.sessionBus !== undefined &&
    item.from !== TOWER_NAME &&
    (item.to === TOWER_NAME || item.to === BROADCAST_NAME)
  ) {
    services.sessionBus.publish(
      new TowerInboxSent({
        from: item.from,
        to: item.to,
        subject: item.subject,
        messageId: item.messageId,
        file: item.file,
        sentAt: item.sentAt,
        missionId: sent.missionId,
      }),
    );
  }
  const entry =
    item.to === TOWER_NAME || item.to === BROADCAST_NAME
      ? undefined
      : services.state.roster.agents.find((agent) => agent.name === item.to);
  const undelivered =
    item.from === TOWER_NAME &&
    entry !== undefined &&
    services.toolExecutor !== undefined &&
    !services.toolExecutor.handlers().some((handler) => {
      if (handler.snapshot().fields.task === undefined) return false;
      const info = agentTaskInfo(handler);
      return info.kind === 'agent' && info.agentId === entry.agentId;
    });
  const note = undelivered && entry !== undefined ? deliveryNote(entry) : '';
  return `${steerIntoRunningAgent(services, sent)}${note}`;
}

function deliveryNote(entry: TowerRosterEntry): string {
  if (isStoppedByUser(entry)) {
    return `\n注意:${entry.name} 已被使用者停止(${entry.deathStatus ?? 'unknown'})——属于有意终止：使用者中止 worker 通常是因为高危操作或卡死，他会说明情况；是否恢复或改派由使用者决定，不猜测意图、不自行恢复、改派或替换。信息留在它的收件箱里，不会被读取`;
  }
  if (entry.diedAt !== undefined) {
    return `\n注意:${entry.name} 已终止(${entry.deathStatus ?? 'unknown'}${entry.deathReason === undefined ? '' : `:${entry.deathReason}`}),且在本会话没有运行中的任务——信息留在它的收件箱里。先排查终止原因(它的任务状态、终止状态与原因),仅对瞬时原因(失联、超时、OOM)用 Agent(resume="${entry.agentId}", run_in_background=true, prompt="...") 恢复;系统性原因(代码或环境缺陷)要先修复或上报使用者`;
  }
  return `\n注意:${entry.name} 在本会话没有运行中的任务——信息留在它的收件箱里,直到你恢复它:Agent(resume="${entry.agentId}", run_in_background=true, prompt="...")`;
}

function steerIntoRunningAgent(
  services: TowerDeliveryServices,
  sent: TowerSendResult,
): string {
  const { item } = sent;
  if (item.to === TOWER_NAME || item.to === BROADCAST_NAME) return '';
  const entry = services.state.roster.agents.find((agent) => agent.name === item.to);
  if (entry === undefined) return '';
  try {
    const handle = services.agentLifecycle.handleOf(entry.agentId);
    if (handle === undefined) return '';
    const loop = handle.accessor.get(IAgentLoopService);
    if (loop.snapshot().state !== 'running') return '';
    const subject =
      item.subject.length > STEER_SUBJECT_PREVIEW_MAX
        ? `${item.subject.slice(0, STEER_SUBJECT_PREVIEW_MAX)}…`
        : item.subject;
    loop.notify({
      message: {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `[tower 收件箱] 来自 ${item.from} 的新信息:"${subject}" —— 现在用 TowerInbox 读取,并在继续之前按信息内容处理。`,
          },
        ],
        origin: { kind: 'injection', variant: 'tower_inbox_steer' } as PromptOrigin,
      },
    });
    return `\n注意:${item.to} 正在回合进行中——信息已引导进它正在运行的回合,它会在下一个步骤边界看到这条指令。`;
  } catch {
    return '';
  }
}
