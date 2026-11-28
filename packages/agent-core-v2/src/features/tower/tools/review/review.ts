import { z } from 'zod';

import { createDecorator } from '#/_base/di/instantiation';
import { type AgentTool } from '#/tool/toolContract';

export const TowerReviewToolInputSchema = z
  .object({
    target: z.string().describe('你被指派审查的分支'),
    status: z
      .string()
      .regex(/^(clean|p[12]-\d+items)$/)
      .describe(
        '结论:"clean",或 "p1-Nitems" / "p2-Nitems" 并带上该优先级的发现数量',
      ),
    merge: z
      .enum(['merge', 'fix-then-merge', 'hold'])
      .describe('给 tower 的合并结论'),
    findings: z.string().describe('完整发现文本(markdown);没有时写 "none"'),
    checks: z
      .array(z.string())
      .optional()
      .describe('你验证过的检查项(如 "tests pass"、"no secrets")'),
    decision: z.string().describe('结论背后的推理'),
    acceptance_tip: z
      .string()
      .optional()
      .describe('tower 记录产物验收时必填:最近一次 TowerComplete 验收请求里显示的完成 tip'),
  })
  .strict();

export type TowerReviewToolInput = z.infer<typeof TowerReviewToolInputSchema>;

export interface ITowerReviewTool extends AgentTool<TowerReviewToolInput> {
  readonly _serviceBrand: undefined;
}
export const ITowerReviewTool = createDecorator<ITowerReviewTool>('towerReviewTool');
