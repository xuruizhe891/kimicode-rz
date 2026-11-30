import { z } from 'zod';

import { createDecorator } from '#/_base/di/instantiation';
import { type AgentTool } from '#/tool/toolContract';

export const TowerCompleteToolInputSchema = z
  .object({
    report: z
      .string()
      .refine((value) => value.trim().length > 0, { message: '报告不能为空' })
      .describe('给 tower 与下一轮评审的完整完成报告'),
    key_artifacts: z
      .array(z.string())
      .optional()
      .describe('artifact 任务必填:关键交付物的已提交路径,用于验收。批准覆盖整个完成 tip,不只是这些路径'),
  })
  .strict();

export type TowerCompleteToolInput = z.infer<typeof TowerCompleteToolInputSchema>;

export interface ITowerCompleteTool extends AgentTool<TowerCompleteToolInput> {
  readonly _serviceBrand: undefined;
}
export const ITowerCompleteTool = createDecorator<ITowerCompleteTool>('towerCompleteTool');
