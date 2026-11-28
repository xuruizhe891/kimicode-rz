import { z } from 'zod';

import { createDecorator } from '#/_base/di/instantiation';
import { type AgentTool } from '#/tool/toolContract';

export const TowerMissionToolInputSchema = z
  .object({
    id: z.string().describe('任务 id(如 "M1")'),
    status: z
      .enum(['planned', 'active', 'completed', 'blocked', 'paused', 'merged', 'abandoned'])
      .optional()
      .describe(
        '新的生命周期状态。worker 只能更新自己的任务。"abandoned" 仅限 tower 使用,表示不合并就放弃该任务。"merged" 不能在此设置;只有 TowerMerge 在合并检查通过后才记录它。merged 与 abandoned 是终态,通用补丁不能重开',
      ),
    note: z.string().optional().describe('追加一条决策日志备注'),
    blocker: z.string().optional().describe('报告一个阻塞项(同时把状态置为 blocked)'),
    clear_blockers: z.boolean().optional().describe('清除全部已记录的阻塞项'),
    task_done: z
      .string()
      .optional()
      .describe('把包含这段文本的第一个未完成任务项标记为已完成'),
    task_drop: z
      .string()
      .optional()
      .describe(
        '把包含这段文本的第一个未完成任务项标记为丢弃——合法脱离范围任务的出口;需要 task_drop_reason,且会记入任务备注与活动日志',
      ),
    task_drop_reason: z
      .string()
      .optional()
      .describe('与 task_drop 配套必填:说明该任务为何合法地脱离范围'),
    scope: z
      .array(z.string())
      .optional()
      .describe(
        '仅限 tower:替换任务范围通配(picomatch——`**` 跨目录)。会记入日志;放宽合并检查接受的范围',
      ),
  })
  .strict();

export type TowerMissionToolInput = z.infer<typeof TowerMissionToolInputSchema>;

export interface ITowerMissionTool extends AgentTool<TowerMissionToolInput> {
  readonly _serviceBrand: undefined;
}
export const ITowerMissionTool = createDecorator<ITowerMissionTool>('towerMissionTool');
