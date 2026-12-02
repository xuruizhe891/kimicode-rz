import { z } from 'zod';

import { createDecorator } from '#/_base/di/instantiation';
import { type AgentTool } from '#/tool/toolContract';

export const TowerInboxToolInputSchema = z
  .object({
    limit: z
      .number()
      .int()
      .positive()
      .optional()
      .describe('最多返回多少条信息(默认 20),最新的在前'),
    include_read: z
      .boolean()
      .optional()
      .describe('把先前已确认的信息一并包含,供历史查询;只有被返回的信息才算已确认'),
  })
  .strict();

export type TowerInboxToolInput = z.infer<typeof TowerInboxToolInputSchema>;

export interface ITowerInboxTool extends AgentTool<TowerInboxToolInput> {
  readonly _serviceBrand: undefined;
}
export const ITowerInboxTool = createDecorator<ITowerInboxTool>('towerInboxTool');
