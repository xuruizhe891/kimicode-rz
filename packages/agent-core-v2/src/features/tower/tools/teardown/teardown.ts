import { z } from 'zod';

import { createDecorator } from '#/_base/di/instantiation';
import { type AgentTool } from '#/tool/toolContract';

export const TowerTeardownToolInputSchema = z
  .object({
    force: z
      .boolean()
      .optional()
      .describe(
        '即使工作树含未提交改动也移除工作树——名册 agent 仍在运行的工作树无论如何都保留',
      ),
    exclude: z
      .array(z.string())
      .optional()
      .describe(
        '要保留的工作树名——无论状态如何,它们会被跳过并报告',
      ),
    dry_run: z
      .boolean()
      .optional()
      .describe(
        '只打印会移除/会保留的清单与理由,不改动磁盘与状态上的任何东西',
      ),
  })
  .strict();

export type TowerTeardownToolInput = z.infer<typeof TowerTeardownToolInputSchema>;

export interface ITowerTeardownTool extends AgentTool<TowerTeardownToolInput> {
  readonly _serviceBrand: undefined;
}
export const ITowerTeardownTool = createDecorator<ITowerTeardownTool>('towerTeardownTool');
