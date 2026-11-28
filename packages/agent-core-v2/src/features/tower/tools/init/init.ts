import { z } from 'zod';

import { createDecorator } from '#/_base/di/instantiation';
import { type AgentTool } from '#/tool/toolContract';

export const TowerInitToolInputSchema = z
  .object({
    base: z
      .string()
      .min(1)
      .optional()
      .describe(
        '任务从它分出并合并回来的本地分支(如 "develop")。默认为主工作树当前检出的分支。在已有工作区上,显式 base 会重新设定它——任何时候都允许,即使有未完成任务;这些任务的分支在合并前会变基到新 base。远程跟踪引用(如 "origin/main")与标签不被接受——请先创建本地分支',
      ),
  })
  .strict();

export type TowerInitToolInput = z.infer<typeof TowerInitToolInputSchema>;

export interface ITowerInitTool extends AgentTool<TowerInitToolInput> {
  readonly _serviceBrand: undefined;
}
export const ITowerInitTool = createDecorator<ITowerInitTool>('towerInitTool');
