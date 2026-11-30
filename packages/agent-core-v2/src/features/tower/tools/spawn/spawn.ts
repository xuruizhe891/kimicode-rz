import { z } from 'zod';

import { createDecorator } from '#/_base/di/instantiation';
import { type AgentTool } from '#/tool/toolContract';

export const TowerSpawnToolInputSchema = z
  .object({
    name: z
      .string()
      .describe(
        '该 agent 的唯一 tower 名称(如 "agent-build"、"reviewer-a")。用于收件箱寻址与任务归属',
      ),
    kind: z
      .enum(['worker', 'reviewer'])
      .describe('worker 在自己的工作树里执行一个任务;reviewer 审查一个分支'),
    model: z
      .string()
      .optional()
      .describe(
        '本次派发使用的模型别名,从 <system-reminder> 公布的可用子代理模型中选取。只在使用者明确要求某模型时传入;省略时 worker 绑定默认子代理模型(未配置模型池时继承 tower 模型),reviewer 继承 tower 模型',
      ),
    mission_id: z
      .string()
      .optional()
      .describe('worker 必填:来自 TowerPlan 的任务 id(如 "M1")'),
    review_target: z
      .string()
      .optional()
      .describe('reviewer 必填:要审查的分支(如 "feat/vulkan-build")'),
    instructions: z
      .string()
      .optional()
      .describe('附加到生成的任务书后面的额外 tower 指令'),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.kind === 'worker' && (value.mission_id ?? '').trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['mission_id'],
        message: '派发 worker 必须提供 mission_id',
      });
    }
    if (value.kind === 'reviewer' && (value.review_target ?? '').trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['review_target'],
        message: '派发 reviewer 必须提供 review_target',
      });
    }
  });

export type TowerSpawnToolInput = z.infer<typeof TowerSpawnToolInputSchema>;

export interface ITowerSpawnTool extends AgentTool<TowerSpawnToolInput> {
  readonly _serviceBrand: undefined;
}
export const ITowerSpawnTool = createDecorator<ITowerSpawnTool>('towerSpawnTool');
