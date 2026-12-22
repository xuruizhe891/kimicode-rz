import {
  estimateMessagesTokens as estimateTokensForMessages,
  estimateMessageTokens as estimateTokensForMessage,
  estimateTextTokens as estimateTokens,
  truncateTextToTokens,
  USER_TOOL_MESSAGE_ENVELOPE_TOKENS,
} from '@moonshot-ai/core/llm/context-usage';
import {
  isMediaPart,
  mediaKindOfPart,
  mediaPlaceholderText,
  type ContentPart,
} from '@moonshot-ai/core/llm/message';
import { isSkillActivationPart } from '@moonshot-ai/core/llm/origin';
import { ErrorCodes, Error2 } from '#/errors';
import { wrapSystemReminder } from '#/features/reminder/systemReminder';
import { isUserPromptSubmitHookPart } from './hookParts';
import type { ContextMessage, PromptOrigin } from './types';

export const COMPACT_USER_MESSAGE_MAX_TOKENS = 20_000;
export const COMPACT_USER_MESSAGE_HEAD_TOKENS = 2_000;
export const COMPACT_USER_MESSAGE_KEEP_TOKENS = 0;
export const COMPACTION_ELISION_VARIANT = 'compaction_elision';
export const COMPACTION_SUFFIX_ELISION_VARIANT = 'compaction_suffix_elision';
export const HEAD_TAIL_RETENTION_STRATEGY_ID = 'head-tail-v1';

const MIN_TRUNCATED_INPUT_BUDGET_TOKENS = 192;
const TRUNCATION_NOTICE_SLACK_TOKENS = 256;

export interface TokenEstimate {
  readonly text: (text: string) => number;
  readonly message: (message: ContextMessage) => number;
  readonly messages: (messages: readonly ContextMessage[]) => number;
}

export const defaultTokenEstimate: TokenEstimate = {
  text: estimateTokens,
  message: estimateTokensForMessage,
  messages: estimateTokensForMessages,
};

export interface CompactionUserSelection<T> {
  readonly head: T[];
  readonly tail: T[];
  readonly elided: boolean;
  readonly omittedTokens: number;
}

export interface CompactionRetentionInput {
  readonly history: readonly ContextMessage[];
  readonly compactedCount: number;
  readonly droppedCount?: number;
  readonly summaryMessage: ContextMessage;
  readonly maxTokens: number;
  readonly estimate: TokenEstimate;
}

export interface CompactionRetentionResult {
  readonly beforeSummary: readonly ContextMessage[];
  readonly afterSummary: readonly ContextMessage[];
  readonly keptUserMessageCount: number;
  readonly keptHeadUserMessageCount?: number;
}

export interface CompactionRetentionStrategy {
  readonly id: string;
  retain(input: CompactionRetentionInput): CompactionRetentionResult;
}

interface MessageSpan<T = ContextMessage> {
  readonly messages: T[];
  readonly usedTokens: number;
  readonly omittedTokens: number;
  readonly omittedCount: number;
}

interface SuffixUnit {
  readonly start: number;
  readonly messages: readonly ContextMessage[];
  readonly tokens: number;
  readonly hasAssistantOrTool: boolean;
  readonly isRealUser: boolean;
}

export const defaultCompactionRetention: CompactionRetentionStrategy = {
  id: HEAD_TAIL_RETENTION_STRATEGY_ID,
  retain: retainHeadTail,
};

const legacyUnversionedRetention: CompactionRetentionStrategy = {
  id: 'legacy-unversioned',
  retain(input) {
    const selection = selectLegacyTruncatedUserMessages(
      collectCompactableUserMessages(input.history.slice(0, input.compactedCount)),
      COMPACT_USER_MESSAGE_KEEP_TOKENS,
      COMPACT_USER_MESSAGE_KEEP_TOKENS,
      input.estimate.message,
    );
    const elision = selection.elided ? createCompactionElisionMessage(selection.omittedTokens) : undefined;
    return {
      beforeSummary: elision === undefined
        ? [...selection.head, ...selection.tail]
        : [...selection.head, elision, ...selection.tail],
      afterSummary: input.history.slice(input.compactedCount),
      keptUserMessageCount: selection.head.length + selection.tail.length,
      keptHeadUserMessageCount: selection.elided ? selection.head.length : undefined,
    };
  },
};

export function resolveCompactionRetentionStrategy(id?: string): CompactionRetentionStrategy {
  if (id === HEAD_TAIL_RETENTION_STRATEGY_ID) return defaultCompactionRetention;
  if (id === undefined) return legacyUnversionedRetention;
  throw new Error2(ErrorCodes.STORAGE_DECODE_FAILED, `Unknown compaction retention strategy: ${id}`, {
    details: { retentionStrategy: id },
  });
}

function retainHeadTail(input: CompactionRetentionInput): CompactionRetentionResult {
  const prefix = input.history.slice(0, input.compactedCount);
  const suffix = dropLeadingToolResults(input.history.slice(input.compactedCount));
  const droppedCount = Math.min(Math.max(input.droppedCount ?? 0, 0), prefix.length);
  const summaryTokens = input.estimate.message(input.summaryMessage);
  const available = Number.isFinite(input.maxTokens)
    ? Math.max(0, input.maxTokens - summaryTokens)
    : Number.POSITIVE_INFINITY;

  const selection = selectCompactionUserMessages(
    collectCompactableUserMessages(prefix),
    COMPACT_USER_MESSAGE_KEEP_TOKENS,
    COMPACT_USER_MESSAGE_KEEP_TOKENS,
    input.estimate.message,
  );
  const beforeSummary = withUserElision(selection, droppedCount > 0);
  const suffixSpan = retainSuffixMessages(
    suffix,
    Math.max(0, available - input.estimate.messages(beforeSummary)),
    input.estimate,
  );
  return {
    beforeSummary,
    afterSummary: suffixSpan.messages,
    keptUserMessageCount: selection.head.length + selection.tail.length,
    keptHeadUserMessageCount: selection.elided ? selection.head.length : undefined,
  };
}

function withUserElision(
  selection: CompactionUserSelection<ContextMessage>,
  droppedBeforeSummary: boolean,
): ContextMessage[] {
  if (!selection.elided) return [...selection.head, ...selection.tail];
  const elision = createCompactionElisionMessage(selection.omittedTokens, { droppedBeforeSummary });
  return [...selection.head, elision, ...selection.tail];
}

export function selectCompactionUserMessages<T extends ContextMessage>(
  messages: readonly T[],
  maxTokens: number = COMPACT_USER_MESSAGE_KEEP_TOKENS,
  headTokens: number = COMPACT_USER_MESSAGE_KEEP_TOKENS,
  estimateMessage: (message: T) => number = estimateTokensForMessage,
): CompactionUserSelection<T> {
  return selectLegacyTruncatedUserMessages(messages, maxTokens, headTokens, estimateMessage);
}

function retainSuffixMessages(
  suffix: readonly ContextMessage[],
  budget: number,
  estimate: TokenEstimate,
): MessageSpan {
  if (suffix.length === 0) return { messages: [], usedTokens: 0, omittedTokens: 0, omittedCount: 0 };
  if (estimate.messages(suffix) <= budget) {
    return { messages: [...suffix], usedTokens: estimate.messages(suffix), omittedTokens: 0, omittedCount: 0 };
  }

  const units = groupSuffixUnits(suffix, estimate.messages);
  let trailingStart = units.length;
  while (trailingStart > 0 && !units[trailingStart - 1]!.hasAssistantOrTool) trailingStart -= 1;
  const trailing = units.slice(trailingStart);
  const primaryIndex = trailing.findLastIndex((unit) => unit.isRealUser);
  const primaryUnitIndex = primaryIndex >= 0 ? trailingStart + primaryIndex : -1;
  const order = [
    ...(primaryUnitIndex >= 0 ? [primaryUnitIndex] : []),
    ...units.map((_, index) => units.length - 1 - index).filter((index) => index !== primaryUnitIndex),
  ];

  const elisionTokens = estimate.message(createCompactionSuffixElisionMessage(estimate.messages(suffix), true));
  const spendable = Math.max(0, budget - elisionTokens);
  const selected = new Map<number, readonly ContextMessage[]>();
  let usedTokens = 0;
  let omittedTokens = 0;
  let omittedCount = 0;
  for (const index of order) {
    const unit = units[index]!;
    const isPrimary = index === primaryUnitIndex;
    const allowance = isPrimary ? budget : spendable;
    if (unit.tokens <= allowance - usedTokens) {
      selected.set(index, unit.messages);
      usedTokens += unit.tokens;
      continue;
    }
    if (isPrimary) {
      const remaining = allowance - usedTokens;
      if (unit.tokens <= remaining + TRUNCATION_NOTICE_SLACK_TOKENS && unit.tokens <= COMPACT_USER_MESSAGE_HEAD_TOKENS) {
        selected.set(index, unit.messages);
        usedTokens += unit.tokens;
        continue;
      }
      const truncated = truncatePendingUserMessage(unit.messages[0]!, remaining, estimate);
      if (truncated !== undefined) {
        const tokens = estimate.message(truncated);
        selected.set(index, [truncated]);
        usedTokens += tokens;
        continue;
      }
    }
    omittedTokens += unit.tokens;
    omittedCount += unit.messages.length;
  }

  const kept: ContextMessage[] = [];
  for (let index = 0; index < units.length; index++) {
    const messages = selected.get(index);
    if (messages !== undefined) kept.push(...messages);
  }
  if (omittedCount === 0) return { messages: kept, usedTokens, omittedTokens: 0, omittedCount: 0 };
  const elision = createCompactionSuffixElisionMessage(omittedTokens, kept.length > 0);
  return {
    messages: [elision, ...kept],
    usedTokens: usedTokens + estimate.message(elision),
    omittedTokens,
    omittedCount,
  };
}

function groupSuffixUnits(
  suffix: readonly ContextMessage[],
  estimateMessages: (messages: readonly ContextMessage[]) => number,
): SuffixUnit[] {
  const units: SuffixUnit[] = [];
  for (let index = 0; index < suffix.length;) {
    const message = suffix[index]!;
    let end = index + 1;
    if (message.role === 'assistant' && message.toolCalls.length > 0) {
      while (end < suffix.length && suffix[end]!.role === 'tool') end += 1;
    }
    const messages = suffix.slice(index, end);
    units.push({
      start: index,
      messages,
      tokens: estimateMessages(messages),
      hasAssistantOrTool: messages.some((entry) => entry.role === 'assistant' || entry.role === 'tool'),
      isRealUser: messages.length === 1 && isRealUserInput(message),
    });
    index = end;
  }
  return units;
}

function dropLeadingToolResults(messages: readonly ContextMessage[]): ContextMessage[] {
  let start = 0;
  while (start < messages.length && messages[start]!.role === 'tool') start += 1;
  return messages.slice(start);
}

function sumTokens<T>(messages: readonly T[], estimateMessage: (message: T) => number): number {
  let total = 0;
  for (const message of messages) total += estimateMessage(message);
  return total;
}

export function createCompactionElisionMessage(
  omittedTokens: number,
  options: { readonly droppedBeforeSummary?: boolean } = {},
): ContextMessage {
  return {
    role: 'user',
    content: [{ type: 'text', text: buildCompactionElisionText(omittedTokens, options) }],
    origin: { kind: 'injection', variant: COMPACTION_ELISION_VARIANT },
  };
}

export function buildCompactionElisionText(
  omittedTokens: number,
  options: { readonly droppedBeforeSummary?: boolean } = {},
): string {
  if (options.droppedBeforeSummary === true) {
    return wrapSystemReminder(
      `本次压缩已将部分用户原始消息移出上下文，约 ${String(omittedTokens)} 个 token。其中为适配模型窗口而在摘要之前丢弃的消息不被压缩摘要覆盖；其余被移出的消息由会话末尾的压缩摘要覆盖。`,
    );
  }
  return wrapSystemReminder(
    `本次压缩已将此前的用户原始消息移出上下文，约 ${String(omittedTokens)} 个 token；压缩产物中不保留任何用户原始消息的片段。被移出的内容由会话末尾的压缩摘要覆盖。`,
  );
}

export function createCompactionSuffixElisionMessage(
  omittedTokens: number,
  hasRetainedBelow = true,
): ContextMessage {
  const ending = hasRetainedBelow
    ? '最近保留的用户输入保存在下方。'
    : '剩余窗口内无法保留切点之后的任何消息。';
  return {
    role: 'user',
    content: [
      {
        type: 'text',
        text: wrapSystemReminder(
          `本次压缩切点之后的部分消息（约 ${String(omittedTokens)} 个 token）为配合摘要适配模型上下文窗口而在此处被移出。这些被移出的消息不被压缩摘要覆盖；${ending}`,
        ),
      },
    ],
    origin: { kind: 'injection', variant: COMPACTION_SUFFIX_ELISION_VARIANT },
  };
}

export function truncatePendingUserMessage(
  message: ContextMessage,
  maxTokens: number,
  estimate: TokenEstimate = defaultTokenEstimate,
): ContextMessage | undefined {
  if (maxTokens < MIN_TRUNCATED_INPUT_BUDGET_TOKENS) return undefined;
  const isPreservedPart = (part: ContentPart): boolean => isUserPromptSubmitHookPart(part) || isSkillActivationPart(part);
  const fullText = extractText(message.content.filter((part) => !isPreservedPart(part)));
  const fixedParts: ContentPart[] = [
    ...message.content.filter(isPreservedPart),
    ...message.content
      .filter((part) => isMediaPart(part))
      .map((part): ContentPart => ({ type: 'text', text: mediaPlaceholderText(mediaKindOfPart(part), 'budget') })),
  ];
  if (fullText.length === 0) {
    const fixedOnly: ContextMessage = { ...message, content: fixedParts };
    return estimate.message(fixedOnly) <= maxTokens ? fixedOnly : undefined;
  }
  const marker = buildTruncatedInputNotice(0, fullText.length);
  const envelope = fixedParts.length === 0 ? USER_TOOL_MESSAGE_ENVELOPE_TOKENS : 0;
  const overhead = estimate.messages([{ ...message, content: [...fixedParts, { type: 'text', text: marker }] }]) +
    (fixedParts.length === 0 ? envelope : 0);
  const textBudget = maxTokens - overhead;
  if (textBudget <= 0) return undefined;

  const buildCandidate = (budget: number): ContextMessage => {
    const head = truncateTextToTokens(fullText, Math.ceil(budget / 2));
    const tail = truncateTextToTokens(fullText.slice(head.length), Math.floor(budget / 2), true);
    const omittedChars = fullText.length - head.length - tail.length;
    const omittedTokens = Math.max(0, estimate.text(fullText) - estimate.text(head) - estimate.text(tail));
    const text = `${head}\n${buildTruncatedInputNotice(omittedTokens, omittedChars)}\n${tail}`;
    return { ...message, content: [...fixedParts, { type: 'text', text }] };
  };

  let candidate = buildCandidate(textBudget);
  const candidateTokens = estimate.message(candidate);
  if (candidateTokens > maxTokens) {
    candidate = buildCandidate(textBudget - (candidateTokens - maxTokens) - 1);
  }
  return candidate;
}

function buildTruncatedInputNotice(omittedTokens: number, omittedChars: number): string {
  return wrapSystemReminder(
    `压缩后为适配上下文已裁剪用户输入：中间省略约 ${String(omittedTokens)} 个 token（${String(omittedChars)} 个字符）；媒体已替换为占位符。此为摘录而非完整输入。`,
  );
}

function replaceMessageText<T extends ContextMessage>(message: T, text: string): T {
  return {
    ...message,
    content: [
      ...message.content.filter((part) => isUserPromptSubmitHookPart(part) || isSkillActivationPart(part)),
      { type: 'text', text },
    ],
  };
}

function selectLegacyTruncatedUserMessages<T extends ContextMessage>(
  messages: readonly T[],
  maxTokens: number,
  headTokens: number,
  estimateMessage: (message: T) => number,
): CompactionUserSelection<T> {
  const totalTokens = sumTokens(messages, estimateMessage);
  if (totalTokens <= maxTokens) {
    return { head: [], tail: [...messages], elided: false, omittedTokens: 0 };
  }

  const headBudget = Math.min(Math.max(headTokens, 0), maxTokens);
  const tailBudget = maxTokens - headBudget;
  const tail: T[] = [];
  let tailRemaining = tailBudget;
  let headEndExclusive = messages.length;
  let tailBoundaryDroppedPrefix: T | null = null;
  for (let i = messages.length - 1; i >= 0 && tailRemaining > 0; i--) {
    const message = messages[i]!;
    const tokens = estimateMessage(message);
    if (tokens <= tailRemaining) {
      tail.push(message);
      tailRemaining -= tokens;
      headEndExclusive = i;
      continue;
    }
    const fullText = extractText(message.content);
    const keptSuffix = truncateTextToTokens(fullText, tailRemaining, true);
    tail.push(replaceMessageText(message, keptSuffix));
    headEndExclusive = i;
    const droppedPrefix = fullText.slice(0, fullText.length - keptSuffix.length);
    if (droppedPrefix.length > 0) {
      tailBoundaryDroppedPrefix = replaceMessageText(message, droppedPrefix);
    }
    break;
  }
  tail.reverse();

  const headCandidates = messages.slice(0, headEndExclusive);
  if (tailBoundaryDroppedPrefix !== null) headCandidates.push(tailBoundaryDroppedPrefix);
  const head: T[] = [];
  let headRemaining = headBudget;
  for (const message of headCandidates) {
    if (headRemaining <= 0) break;
    const tokens = estimateMessage(message);
    if (tokens <= headRemaining) {
      head.push(message);
      headRemaining -= tokens;
      continue;
    }
    head.push(replaceMessageText(message, truncateTextToTokens(extractText(message.content), headRemaining)));
    break;
  }

  const keptTokens = sumTokens(head, estimateMessage) + sumTokens(tail, estimateMessage);
  return { head, tail, elided: true, omittedTokens: Math.max(0, totalTokens - keptTokens) };
}

function extractText(content: readonly ContentPart[]): string {
  let text = '';
  for (const part of content) {
    if (part.type === 'text') text += part.text;
  }
  return text;
}

export function collectCompactableUserMessages<T extends ContextMessage>(messages: readonly T[]): T[] {
  return messages.filter(
    (message) => isRealUserInput(message) && !isCompactionSummaryMessage(message),
  );
}

export function isCompactionSummaryMessage(message: ContextMessage): boolean {
  return message.origin?.kind === 'compaction_summary';
}

export function isRealUserInput(message: ContextMessage): boolean {
  return message.role === 'user' && compactionUserMessageDisposition(message.origin) === 'keep';
}

export function compactionUserMessageDisposition(
  origin: PromptOrigin | undefined,
): 'keep' | 'drop' {
  if (origin === undefined) return 'keep';
  switch (origin.kind) {
    case 'user':
      return 'keep';
    case 'skill_activation':
    case 'plugin_command':
      return origin.trigger === 'user-slash' ? 'keep' : 'drop';
    case 'injection':
    case 'shell_command':
    case 'compaction_summary':
    case 'system_trigger':
    case 'task':
    case 'cron_job':
    case 'cron_missed':
    case 'hook_result':
    case 'retry':
      return 'drop';
    default: {
      const _exhaustive: never = origin;
      return 'drop';
    }
  }
}
