import { z } from 'zod';

import { createDecorator } from '#/_base/di/instantiation';
import { type AgentTool } from '#/tool/toolContract';

export const TowerSendToolInputSchema = z
  .object({
    to: z
      .string()
      .describe('收件人:名册里的 agent 名称、"tower" 或 "all"(广播)'),
    subject: z.string().describe('单行主题;保持可被 grep 检索'),
    body: z.string().describe('完整消息正文(markdown)'),
    scope: z.string().optional().describe('可选的范围标签(如任务 id)'),
    action: z.string().optional().describe('可选的动作标签,供机器路由使用'),
    consent_ref: z
      .string()
      .optional()
      .describe('可选的同意/批准记录引用,本消息依赖它'),
  })
  .strict();

export type TowerSendToolInput = z.infer<typeof TowerSendToolInputSchema>;

export interface ITowerSendTool extends AgentTool<TowerSendToolInput> {
  readonly _serviceBrand: undefined;
}
export const ITowerSendTool = createDecorator<ITowerSendTool>('towerSendTool');
