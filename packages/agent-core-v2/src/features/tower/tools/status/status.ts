import { z } from 'zod';

import { createDecorator } from '#/_base/di/instantiation';
import { type AgentTool } from '#/tool/toolContract';

export const TowerStatusToolInputSchema = z
  .object({
    limit: z
      .number()
      .int()
      .positive()
      .optional()
      .describe('每个明细清单返回的最大条数(默认 20),最新的在前'),
  })
  .strict();

export type TowerStatusToolInput = z.infer<typeof TowerStatusToolInputSchema>;

export interface ITowerStatusTool extends AgentTool<TowerStatusToolInput> {
  readonly _serviceBrand: undefined;
}
export const ITowerStatusTool = createDecorator<ITowerStatusTool>('towerStatusTool');
