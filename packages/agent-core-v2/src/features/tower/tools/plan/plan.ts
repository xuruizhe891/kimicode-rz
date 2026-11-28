import { z } from 'zod';

import { createDecorator } from '#/_base/di/instantiation';
import { type AgentTool } from '#/tool/toolContract';

export const TowerPlanToolInputSchema = z
  .object({
    missions: z
      .array(
        z
          .object({
            title: z
              .string()
              .describe(
                '简短的任务标题;它会成为分支/工作树的 slug。接受任何语言(含中文)——但 slug 只保留 ASCII 字母与数字,因此不含 ASCII 词的标题(纯中文、西里尔、韩文或仅重音字符)会变成通用词 "item",与所有同类标题撞名。请在标题里包含一个唯一的 ASCII 标识词(如业务编号 B010100、模块名或工单号)',
              ),
            scope: z
              .array(z.string())
              .min(1)
              .describe(
                '本任务可改动的文件/通配(如 "src/build/**")。不同 build 与 artifact 任务的范围应互不相交;相交时 store 会自动加一条依赖,让它们的合并串行',
              ),
            tasks: z
              .array(z.string())
              .optional()
              .describe(
                'worker 将经 TowerMission task_done 逐项勾销的检查表——把每项任务写成可验证的条目',
              ),
            context: z
              .string()
              .optional()
              .describe(
                '使用者自己关于本任务的关键原话,逐字复制——tower 的转述只作补充,绝不替换它们。只要需求可能被误读,就填写本项;绝不粘贴完整对话历史',
              ),
            deps: z
              .array(z.string())
              .optional()
              .describe('必须在本任务之前合并的任务 id(如 "M1")'),
            kind: z
              .enum(['build', 'survey', 'artifact'])
              .optional()
              .describe(
                '"survey" = 只读、零差异的调查,不预留范围、不做评审。"artifact" = 已提交的交付物,预留范围,并由 tower 对整个已提交 tip 记录验收,代替独立评审。默认 "build"',
              ),
          })
          .strict(),
      )
      .min(1),
  })
  .strict();

export type TowerPlanToolInput = z.infer<typeof TowerPlanToolInputSchema>;

export interface ITowerPlanTool extends AgentTool<TowerPlanToolInput> {
  readonly _serviceBrand: undefined;
}
export const ITowerPlanTool = createDecorator<ITowerPlanTool>('towerPlanTool');
