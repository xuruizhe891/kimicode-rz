import { z } from 'zod';

import { createDecorator } from '#/_base/di/instantiation';
import { type AgentTool } from '#/tool/toolContract';

export const TowerFindingToolInputSchema = z
  .object({
    type: z.enum(['bug', 'improve', 'vuln', 'idea']).describe('发现类别'),
    title: z.string().describe('简短的发现标题'),
    severity: z.enum(['low', 'medium', 'high', 'critical']).optional(),
    summary: z.string().describe('发现了什么,用一两句话说明'),
    location: z.string().optional().describe('该发现涉及的文件/符号'),
    details: z.string().describe('完整细节:证据、复现步骤、影响'),
    suggested_fix: z.string().describe('你会怎么处理它'),
  })
  .strict();

export type TowerFindingToolInput = z.infer<typeof TowerFindingToolInputSchema>;

export interface ITowerFindingTool extends AgentTool<TowerFindingToolInput> {
  readonly _serviceBrand: undefined;
}
export const ITowerFindingTool = createDecorator<ITowerFindingTool>('towerFindingTool');
