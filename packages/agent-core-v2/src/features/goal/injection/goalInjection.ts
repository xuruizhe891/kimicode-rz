import { Service } from '#/_base/di/service';
import { renderPrompt } from '#/_base/utils/render-prompt';
import { isCompactionSummaryMessage } from '#/agent/contextMemory/compactionHandoff';
import { IAgentLoopService } from '#/agent/loop/loop';
import type { ContextMessage } from '#/agent/contextMemory/types';
import type { GoalSnapshot } from '#/features/goal/types';
import type { IAgentReminderService } from '#/features/reminder/reminderService';
import type { ContextInjectionContext, ContextInjectionResult } from '#/features/reminder/types';

import GOAL_ACTIVE_REMINDER from './goal-active-reminder.md?raw';
import GOAL_ACTIVE_SPARSE_REMINDER from './goal-active-sparse-reminder.md?raw';
import GOAL_BLOCKED_REMINDER from './goal-blocked-reminder.md?raw';
import GOAL_PAUSED_REMINDER from './goal-paused-reminder.md?raw';

export interface GoalInjectionOptions {
  readonly getGoal: () => GoalSnapshot | null;
  readonly isTaskOutputEnabled?: () => boolean;
}

interface GoalReminderDisclosure {
  readonly status: GoalSnapshot['status'];
  readonly goalId: string;
  readonly objective: string;
  readonly completionCriterion?: string;
  readonly active: boolean;
  readonly budgetBand: 'within' | 'nearing';
  readonly taskOutputEnabled: boolean;
}

export const GOAL_TASK_OUTPUT_GUIDANCE =
  '若你在等待后台子代理或 bash 任务完成，在该轮内调用 TaskOutput 并传入正的 timeout 等待它们，而不是结束该轮；结束该轮只会让你被反复重新调用。也可以利用等待时间做有价值的并行工作。无论采用哪种做法，都要保证每一个目标轮次都有产出。';

export class GoalInjection extends Service {
  constructor(
    private readonly options: GoalInjectionOptions,
    injector: IAgentReminderService,
    @IAgentLoopService private readonly context: IAgentLoopService,
  ) {
    super();
    this._register(
      injector.register<GoalReminderDisclosure>('goal', (injection) => this.reminder(injection)),
    );
  }

  private reminder(
    injection: ContextInjectionContext<GoalReminderDisclosure>,
  ): ContextInjectionResult<GoalReminderDisclosure> | undefined {
    if (!injection.isNewTurn) return undefined;
    const goal = this.options.getGoal();
    if (goal === null) return undefined;
    const taskOutputEnabled = this.options.isTaskOutputEnabled?.() === true;
    const disclosure = goalDisclosure(goal, taskOutputEnabled);
    const full =
      goal.status !== 'active' || needsFullGoalReminder(injection, disclosure, this.context.history());
    return {
      content: buildGoalReminder(goal, taskOutputEnabled, full),
      disclosure,
    };
  }
}

function goalDisclosure(goal: GoalSnapshot, taskOutputEnabled: boolean): GoalReminderDisclosure {
  return {
    status: goal.status,
    goalId: goal.goalId,
    objective: goal.objective,
    completionCriterion: goal.completionCriterion,
    active: goal.status === 'active',
    budgetBand: isNearingBudget(goal) ? 'nearing' : 'within',
    taskOutputEnabled,
  };
}

function needsFullGoalReminder(
  injection: ContextInjectionContext<GoalReminderDisclosure>,
  goal: GoalReminderDisclosure,
  history: readonly ContextMessage[],
): boolean {
  const previous = injection.lastDisclosure;
  if (
    injection.injectedPositions.length === 0 ||
    previous === undefined ||
    previous.active !== true ||
    previous.goalId !== goal.goalId ||
    previous.status !== goal.status ||
    previous.objective !== goal.objective ||
    previous.completionCriterion !== goal.completionCriterion ||
    previous.budgetBand !== goal.budgetBand ||
    previous.taskOutputEnabled !== goal.taskOutputEnabled
  ) {
    return true;
  }
  return history.slice(injection.lastInjectedAt ?? 0).some(isCompactionSummaryMessage);
}

const BUDGET_GUIDANCE_NEARING =
  '预算提示：你的预算接近用尽。向目标收敛，不要开始新的自选工作。';
const BUDGET_GUIDANCE_WITHIN =
  '预算提示：你的预算仍在范围内。向目标稳步、专注地推进。';

function buildGoalReminder(goal: GoalSnapshot, taskOutputEnabled: boolean, full: boolean): string {
  if (goal.status === 'blocked') {
    return renderPrompt(GOAL_BLOCKED_REMINDER, {
      reason_suffix: reasonSuffix(goal),
      objective: escapeUntrustedText(goal.objective),
      completion_criterion_block: completionCriterionBlock(goal),
    });
  }
  if (goal.status === 'paused') {
    return renderPrompt(GOAL_PAUSED_REMINDER, {
      reason_suffix: reasonSuffix(goal),
      objective: escapeUntrustedText(goal.objective),
      completion_criterion_block: completionCriterionBlock(goal),
    });
  }
  const budgets = formatBudgets(goal);
  return renderPrompt(full ? GOAL_ACTIVE_REMINDER : GOAL_ACTIVE_SPARSE_REMINDER, {
    objective: escapeUntrustedText(goal.objective),
    completion_criterion_block: completionCriterionBlock(goal),
    status: goal.status,
    progress: `${goal.turnsUsed} 个延续轮次，${goal.tokensUsed} 个 token，已耗时 ${formatElapsed(goal.wallClockMs)}`,
    budgets_block: budgets.length > 0 ? `预算：${budgets}。\n` : '',
    budget_guidance: isNearingBudget(goal) ? BUDGET_GUIDANCE_NEARING : BUDGET_GUIDANCE_WITHIN,
    task_output_guidance: taskOutputEnabled ? ` ${GOAL_TASK_OUTPUT_GUIDANCE}` : '',
  });
}

function reasonSuffix(goal: GoalSnapshot): string {
  const reason = goal.terminalReason;
  return reason === undefined ? '' : ` (${escapeUntrustedText(reason)})`;
}

function completionCriterionBlock(goal: GoalSnapshot): string {
  if (goal.completionCriterion === undefined) return '';
  return `<untrusted_completion_criterion>\n${escapeUntrustedText(goal.completionCriterion)}\n</untrusted_completion_criterion>\n`;
}

function formatBudgets(goal: GoalSnapshot): string {
  const budgetLines: string[] = [];
  if (goal.budget.turnBudget !== null) {
    budgetLines.push(
      `轮次 ${goal.turnsUsed}/${goal.budget.turnBudget}（剩余 ${goal.budget.remainingTurns}）`,
    );
  }
  if (goal.budget.tokenBudget !== null) {
    budgetLines.push(
      `token ${goal.tokensUsed}/${goal.budget.tokenBudget}（剩余 ${goal.budget.remainingTokens}）`,
    );
  }
  if (goal.budget.wallClockBudgetMs !== null) {
    budgetLines.push(
      `时间 ${formatElapsed(goal.wallClockMs)}/${formatElapsed(goal.budget.wallClockBudgetMs)}（剩余 ${formatElapsed(goal.budget.remainingWallClockMs ?? 0)}）`,
    );
  }
  return budgetLines.join('；');
}

function isNearingBudget(goal: GoalSnapshot): boolean {
  return maxBudgetFraction(goal) >= 0.75;
}

function maxBudgetFraction(goal: GoalSnapshot): number {
  const fractions: number[] = [];
  if (goal.budget.turnBudget !== null && goal.budget.turnBudget > 0) {
    fractions.push(goal.turnsUsed / goal.budget.turnBudget);
  }
  if (goal.budget.tokenBudget !== null && goal.budget.tokenBudget > 0) {
    fractions.push(goal.tokensUsed / goal.budget.tokenBudget);
  }
  if (goal.budget.wallClockBudgetMs !== null && goal.budget.wallClockBudgetMs > 0) {
    fractions.push(goal.wallClockMs / goal.budget.wallClockBudgetMs);
  }
  return fractions.length === 0 ? 0 : Math.max(...fractions);
}

function escapeUntrustedText(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function formatElapsed(ms: number): string {
  const totalSeconds = Math.round(ms / 1000);
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes < 60) return `${minutes}m${seconds.toString().padStart(2, '0')}s`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h${(minutes % 60).toString().padStart(2, '0')}m`;
}
