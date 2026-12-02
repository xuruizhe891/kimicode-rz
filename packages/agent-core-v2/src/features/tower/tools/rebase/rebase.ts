import { z } from 'zod';

import { createDecorator } from '#/_base/di/instantiation';
import { type AgentTool } from '#/tool/toolContract';

export const TowerRebaseToolInputSchema = z
  .object({
    mission: z
      .string()
      .describe('要把其分支变基到当前 base 的任务 id(如 "M3")'),
  })
  .strict();

export type TowerRebaseToolInput = z.infer<typeof TowerRebaseToolInputSchema>;

export interface ITowerRebaseTool extends AgentTool<TowerRebaseToolInput> {
  readonly _serviceBrand: undefined;
}
export const ITowerRebaseTool = createDecorator<ITowerRebaseTool>('towerRebaseTool');
