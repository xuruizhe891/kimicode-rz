import { z } from 'zod';

import { createDecorator } from '#/_base/di/instantiation';
import { type AgentTool } from '#/tool/toolContract';

export const TowerMergeToolInputSchema = z
  .object({
    branch: z
      .string()
      .describe('要合并进 base 分支的任务分支(如 "feat/vulkan-build")'),
  })
  .strict();

export type TowerMergeToolInput = z.infer<typeof TowerMergeToolInputSchema>;

export interface ITowerMergeTool extends AgentTool<TowerMergeToolInput> {
  readonly _serviceBrand: undefined;
}
export const ITowerMergeTool = createDecorator<ITowerMergeTool>('towerMergeTool');
