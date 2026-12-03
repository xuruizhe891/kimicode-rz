import type { ContextMessage } from '#/agent/contextMemory/types';

import { NOTIFY_USER_TOOL_NAME } from './tools/notify-user/notify-user';

export const NOTIFY_USER_NUDGE_VARIANT = 'notify_user_nudge';
export const NOTIFY_USER_NUDGE_THRESHOLD = 8;

function startsNewTurn(message: ContextMessage): boolean {
  const origin = message.origin;
  if (origin === undefined) return false;
  switch (origin.kind) {
    case 'user':
    case 'cron_job':
    case 'cron_missed':
    case 'task':
      return true;
    case 'system_trigger':
      return origin.name !== 'stop_hook';
    case 'skill_activation':
      return origin.trigger === 'user-slash';
    case 'plugin_command':
      return true;
    default:
      return false;
  }
}

function isToolCallRound(
  message: ContextMessage,
): message is Extract<ContextMessage, { readonly role: 'assistant' }> {
  return message.role === 'assistant' && message.toolCalls.length > 0;
}

function isNudge(message: ContextMessage): boolean {
  return message.origin?.kind === 'injection' && message.origin.variant === NOTIFY_USER_NUDGE_VARIANT;
}

export interface NotifyStreak {
  readonly rounds: number;
  readonly nudges: number;
}

export function notifyStreak(history: readonly ContextMessage[]): NotifyStreak {
  let rounds = 0;
  let nudges = 0;
  for (let index = history.length - 1; index >= 0; index -= 1) {
    const message = history[index]!;
    if (startsNewTurn(message)) break;
    if (isNudge(message)) nudges += 1;
    if (!isToolCallRound(message)) continue;
    if (message.toolCalls.some((call) => call.name === NOTIFY_USER_TOOL_NAME)) break;
    rounds += 1;
  }
  return { rounds, nudges };
}

export function notifyStreakBefore(
  history: readonly ContextMessage[],
  toolCallId: string,
): NotifyStreak {
  const index = history.findLastIndex(
    (message) =>
      message.role === 'assistant' && message.toolCalls.some((call) => call.id === toolCallId),
  );
  return notifyStreak(index === -1 ? history : history.slice(0, index));
}

export function toolCallRoundsSincePosition(
  history: readonly ContextMessage[],
  position: number,
): number {
  return history.slice(position + 1).filter(isToolCallRound).length;
}

export function shouldNudgeNotifyUser(
  streak: number,
  roundsSinceLastNudge: number | null,
): boolean {
  if (streak < NOTIFY_USER_NUDGE_THRESHOLD) return false;
  return roundsSinceLastNudge === null || roundsSinceLastNudge >= NOTIFY_USER_NUDGE_THRESHOLD;
}

export function renderNotifyUserNudge(count: number): string {
  return `你已经连续 ${String(count)} 轮工具调用没有发出 NotifyUser 更新，使用者在此期间看不到你的任何进展。现在发一条：标题一行，写清你到目前为止得出的结论；正文用结构化、对话式的写法（几段要点清晰的文字，约 1000 字以内），说清细节与接下来要做什么，并与你接下来的工具调用合并成一次。`;
}
