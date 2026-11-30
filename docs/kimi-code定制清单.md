# kimi-code 定制面清单

> 这份文件回答一个问题：这个仓库和官方版本差在哪。按文件路径排列，一件一行。
> 与《kimi-code定制线ECR变更台账.md》的分工：台账按变更编号组织（哪一次决定、为什么、谁批准），本清单按文件路径组织（哪个文件、改了什么性质的东西）。两份都要看时先看本清单定位文件，再去台账查那条变更的来龙去脉。
> 数据口径：文件数、行数、字符数会随每次同步变化，一律以当次命令实测为准，本文件不写死。
> 重新生成本清单的命令见文末「怎么重新核对」。

---

## 0 这份清单怎么用

三种场合：

1. **上游同步时**。不用人工比对清单，直接跑维护手册第二章的同步脚本 `kimicode-sync.py plan`：它自动算"上游这轮改了哪些文件"与本文定制面的交集，并把每件交集溯到具体上游提交。命中的件要逐件判"快照类还是定制内容类"，判定方法见维护手册 2.3。
2. **审核定制改动时**。要知道某件定制属于哪一类：中文化、引擎行为限制、测试适配、还是仓库基建。类别决定审批方式：工具描述中文化、压缩模板中文化、源码中文常量三类与提示文本改写需要用户审核，引擎行为限制类需要用户批准，测试适配、仓库基建、本线文档三类可以自行处理。
3. **查某个改动是谁做的、依据是什么**。按文件路径找到对应编号，去台账查该编号的完整记录。

**每种同步只产生两笔提交**（2026-11-11 起，机制见维护手册 2.4 与 2.6）：一笔上游树提交（树等于纯上游）、一笔 ECR 层提交（只含我们的改动）。所以想数"定制一共多少件"，看 ECR 层那笔的 diff 就够（`git diff <上游树提交>..HEAD --name-only`），不需要翻上游合并历史。

---

## 1 类别的含义与审批方式

下表的「类」是改动性质的名字，不是编号。八类按「改的是模型读到的内容」还是「引擎怎么跑」分成两组：前四类改变模型读到的内容，后四类不改变。

| 类 | 含义 | 审批方式 |
|---|---|---|
| 工具描述中文化 | 把发给模型看的工具说明整份改成中文。模型读到的语言变了，行为会跟着变 | 用户逐件审核，看过中英文对照后批准 |
| 压缩模板中文化 | 压缩总结的指令模板与摘要前缀改成中文。压缩产物的语言与结构随之变化 | 同上 |
| 源码中文常量 | 直接写在 `.ts` 里的系统提示词段落与压缩标记文案 | 同上 |
| 提示文本改写 | 把已禁用工具的名字从英文提示文本里去掉，改写后仍是英文 | 用户审核改写后的意思是否等价 |
| 引擎行为限制 | 改变引擎的实际行为：超时上限、注入的环境变量、子代理清单、参数类型归一、压缩产物构成 | 用户批准后再实施 |
| 测试适配 | 因为上面某类改动，测试里的期望值要跟着改 | 自行处理，事后报告 |
| 仓库基建 | `.gitignore` 规则、备份脚本、同步脚本、核查脚本、版本号后缀 | 自行处理，事后报告 |
| 本线文档 | 我们自己的手册、台账、清单、演进图、Tower 说明 | 自行处理 |

**上游改动与审批的关系**：上游改了「工具描述中文化」「压缩模板中文化」「源码中文常量」「提示文本改写」这四类涉及的同一个文件时，不管改的是哪一句，一律交由用户审核；用户未批准时，沿用本线的旧版，不跟随上游。理由是这四类改动改变模型读到的内容，属于模型行为的调整，不是用户的使用需求。上游改动只落在「引擎行为限制」「测试适配」「仓库基建」三类文件上时，按普通代码改动处理，读 diff 判断影响即可。

---

## 2 工具描述中文化（19 件）

全部位于 `packages/agent-core-v2/src/` 下。这 19 件是整份文件的中文版，不是逐句翻译：句式按"一句话只讲一件事"重写过。下表是仓库内的完整相对路径，可以逐字复制。

| 文件路径（仓库内完整相对路径） | 原编号 |
|---|---|
| `packages/agent-core-v2/src/agent/tools/agent/agent.md` | ECR-2608-010、ECR-2611-001 |
| `packages/agent-core-v2/src/agent/tools/edit/edit.md` | 同上 |
| `packages/agent-core-v2/src/agent/tools/fetch-url/fetch-url.md` | 同上 |
| `packages/agent-core-v2/src/agent/tools/os/bash/bash.md` | 同上 |
| `packages/agent-core-v2/src/agent/tools/os/read/read.md` | 同上 |
| `packages/agent-core-v2/src/agent/tools/os/write/write.md` | 同上 |
| `packages/agent-core-v2/src/agent/tools/read-media-file/read-media.md` | 同上 |
| `packages/agent-core-v2/src/agent/tools/task/task-list/task-list.md` | 同上 |
| `packages/agent-core-v2/src/agent/tools/task/task-output/task-output.md` | 同上 |
| `packages/agent-core-v2/src/agent/tools/task/task-stop/task-stop.md` | 同上 |
| `packages/agent-core-v2/src/agent/tools/task/task-wait/task-wait.md` | 同上 |
| `packages/agent-core-v2/src/agent/tools/web-search/web-search.md` | 同上 |
| `packages/agent-core-v2/src/features/cron/tools/cron-create/cron-create.md` | 同上 |
| `packages/agent-core-v2/src/features/cron/tools/cron-delete/cron-delete.md` | 同上 |
| `packages/agent-core-v2/src/features/cron/tools/cron-list/cron-list.md` | 同上 |
| `packages/agent-core-v2/src/features/goal/tools/create-goal/create-goal.md` | 同上 |
| `packages/agent-core-v2/src/features/goal/tools/get-goal/get-goal.md` | 同上 |
| `packages/agent-core-v2/src/features/goal/tools/set-goal-budget/set-goal-budget.md` | 同上 |
| `packages/agent-core-v2/src/features/goal/tools/update-goal/update-goal.md` | 同上 |

另外两件工具描述 `features/plan/tools/exit-plan-mode/exit-plan-mode.md` 与 `features/skill/tools/skill.md` 本线从未改过，是英文原样。核对时不要把它们算进本类。已经消失的 `features/plan/tools/enter-plan-mode/enter-plan-mode.md` 是上游删除的，不属于定制面。

---

## 3 压缩模板中文化（2 件）

| 文件路径 | 内容 | 原编号 |
|---|---|---|
| `packages/agent-core-v2/src/agent/fullCompaction/compaction-instruction.md` | 压缩总结的指令模板全文 | ECR-2608-001 |
| `packages/agent-core-v2/src/agent/contextMemory/compaction-summary-prefix.md` | 压缩后摘要的前缀模板 | ECR-2608-002 |

---

## 4 源码中文常量（2 件）

| 文件路径 | 改了什么 | 原编号 |
|---|---|---|
| `packages/agent-core-v2/src/app/agentProfileCatalog/profile-shared.ts` | 四段系统提示词段落转中文：`ADDITIONAL_DIRS_SECTION_PROSE`、`SKILLS_SECTION_PROSE`、`SKILLS_SECTION_INACTIVE_PROSE`（新增，skill 工具禁用时用这段）、`PLUGIN_SECTIONS_PROSE` | ECR-2611-001、ECR-2611-005 |
| `packages/agent-core-v2/src/agent/contextMemory/compactionHandoff.ts` | 压缩省略标记的文案常量转中文 | ECR-2608-004 |

**已从本类移除的一件**：`packages/agent-core-v2/src/agent/changeNotifier/changeNotifierService.ts`。它在 2026-11-13 之前记在本类的原因是"与上游同形态"（Skill 工具禁用时不再拦掉变更提醒）。ECR-2611-005 实施后该文件与 `origin/main` 逐字相同，已不再是定制件，见第 6 节。

同文件里还有第五段 `DELIVERING_WORK_SECTION`，它由 `delivering-work.md` 与 `delivering-work-read-only.md` 两个模板文件代入，仍是英文。把这两份也中文化是同一种改动，目前未做，属待决定项。**同目录里还有 `coding.md`（9 行）与 `project-information.md`（11 行）两份英文模板，同样是待决定对象**——这五份合起来的四档做法与代价见 `docs/kimi-code定制线参照手册.md` 7.1 节（原手册 8.1，该节标题是「英文提示词模板是否中文化」）。

---

## 5 提示文本改写（8 件 md 加 1 件测试）

这些 md 文件都还是英文，改的是一句话里的工具名：把已禁用的 `AskUserQuestion` 换成"在回复里直接提问"的说法。句子意思不变，只换说法。

| 文件路径 |
|---|
| `packages/agent-core-v2/src/agent/permissionMode/injection/permission-mode-auto-enter-reminder.md` |
| `packages/agent-core-v2/src/features/plan/injection/plan-mode-full-reminder.md` |
| `packages/agent-core-v2/src/features/plan/injection/plan-mode-inline-full-reminder.md` |
| `packages/agent-core-v2/src/features/plan/injection/plan-mode-inline-reentry-reminder.md` |
| `packages/agent-core-v2/src/features/plan/injection/plan-mode-inline-sparse-reminder.md` |
| `packages/agent-core-v2/src/features/plan/injection/plan-mode-reentry-reminder.md` |
| `packages/agent-core-v2/src/features/plan/injection/plan-mode-sparse-reminder.md` |
| `packages/agent-core-v2/src/features/tower/injection/tower-mode-full-reminder.md` |

同批还改了这件测试的断言（原来检查文本含 `AskUserQuestion`，改写后检查含 `clarifying question in your reply`）：

| 文件路径（提示文本改写的配套测试） |
|---|
| `packages/agent-core-v2/test/features/plan/injection/planModeInjection.test.ts` |

原编号 ECR-2610-005 与 ECR-2611-002。

---

## 6 引擎行为限制（4 件）

| 文件路径 | 改了什么 | 影响什么时候发生 | 原编号 |
|---|---|---|---|
| `packages/agent-core-v2/src/agent/fullCompaction/fullCompactionService.ts` | 压缩产物不再追加"恢复页脚"（告诉模型如何找回被压缩掉的文件） | 每次上下文压缩 | ECR-2609-001 |
| `packages/agent-core-v2/src/agent/tools/os/bash/bashTool.ts` | 把四个超时常量注入 bash 工具描述模板（默认超时、最大超时、后台默认、后台最大） | 每次构造工具描述 | ECR-2610-008 |
| `packages/agent-core-v2/src/session/agentLifecycle/profile/profiles.ts` | 主 agent 的子代理清单收紧为 `['coder']` | 每次启动主 agent | ECR-2608-008 |
| `packages/core/src/tool/args.ts` | `ajvOptions` 对象加 `coerceTypes: true`（一处覆盖 drafts 07/2019/2020 三个 Ajv 实例），让数字参数接受字符串。位置随上游移动两次：第 17 轮随 `aced52f21` 从 `packages/agent-core-v2/src/tool/args-validator.ts` 移到 `packages/core/src/tool/args-validator.ts`（那时 `tool/` 下还有一层 `runtime/` 子目录），第 18 轮随 `a656ab627`（`flatten tool runtime directory into tool/`）把 `runtime/` 压平、`args-validator.ts` 并入新建的 `args.ts`，三处 Ajv 实例改为共用一个选项对象 | 每次工具参数校验 | ECR-2610-002 |

**已从本类移除的两件**：

1. `packages/agent-core-v2/src/agent/changeNotifier/changeNotifierService.ts`（原 ECR-2611-003 恢复"Skill 工具禁用时不发变更提醒"的判断）。2026-11-13 ECR-2611-005 跟随上游 `11d9fda8e` 把该判断删掉，实测 blob 与 `origin/main` 逐字相同，定制交回上游。
2. `packages/agent-core-v2/src/human/eventStore/journal.ts`（`chain.reverse()` 改成 `chain.toReversed()`）。上游 `b263e80ff`（2026-11-11，`refactor(agent-core-v2): port agent loop runtime core (#4630)`）整目录删除了 `src/human/eventStore/`，本线的这一处改动随之不再存在。按维护手册 4.4 不复活；台账的期后注记见 `docs/kimi-code定制线ECR变更台账.md` 的 ECR-2611-004。

`packages/kap-server/src/routes/messages.ts` 已不在本类：本线的改名（`err` 改 `error`）与上游逐字相同、已被上游吸收，2026-11-11 换基底时直接取上游版。核对时不要把它算进定制面。

---

## 7 测试适配（15 件）

这些是为配合前五类改动的测试期望值调整。测试本身不是定制目标，是让测试继续反映实际行为。

| 文件路径 | 适配原因 |
|---|---|
| `packages/agent-core-v2/test/agent/fullCompaction/fullCompaction.test.ts` | 压缩模板中文全文断言、token 计数快照 |
| `packages/agent-core-v2/test/agent/contextMemory/context.test.ts` | 压缩省略标记与最小残片形态断言（ECR-2611-004） |
| `packages/agent-core-v2/test/agent/contextMemory/contextTranscript.test.ts` | 压缩产物结构断言 |
| `packages/agent-core-v2/test/agent/profile/binding.test.ts` | 子代理清单断言、skill 清单在禁用时不注入 |
| `packages/agent-core-v2/test/app/agentProfileCatalog/profile-shared.test.ts` | skill 清单在禁用时不注入 |
| `packages/agent-core-v2/test/features/plan/plan.test.ts` | token 计数快照（本线中文化让 prompt 长度与上游不同；`-u` 重录出的值与上游并存差异） |
| `packages/agent-core-v2/test/harness/snapshots.ts` | 压缩指令归一化改用中文特征句（ECR-2611-004） |
| `packages/agent-core-v2/test/tool/tool.test.ts` | 工具清单与提示文本断言 |
| `packages/agent-core-v2/test/session/agentLifecycle/profile/profiles.test.ts` | 子代理清单断言 |
| `packages/agent-core-v2/test/features/plan/injection/planModeInjection.test.ts` | 提示文本改写配套断言（同时属提示文本改写的配套） |
| `packages/agent-core-v2/test/agent/loop/journal.test.ts` | 恢复断言按本线双常量形态改期望值（4 条改 6 条、固定下标 3 改 5） |
| `packages/core/test/tool/args.test.ts` | 本线 `coerceTypes: true` 打破上游「不隐式转换数字字符串」断言；改为断言 `'3'` 被接受（ECR-2611-007 第 2 条第 4 项） |
| `packages/core/test/tool/validate.test.ts` | 同上：`toolArgsError(tool, { value: '3' })` 由期望 `'must be integer'` 改为 `null` |
| `packages/agent-core-v2/test/agent/toolSelect/toolSelect.e2e.test.ts` | 上游 `29953c86b` 新增 `deferred tool argument correction` 用例，首轮参数 `'{"query":42}'`；本线 `coerceTypes` 下数字 42 被强转为字符串、校验通过，correction 不触发。改为 `'{"query":{"nested":true}}'`（ECR-2611-008 第 2 条第 3 项） |
| `packages/core/test/llm/settle.test.ts` | 上游同一笔 `29953c86b` 新增 5 个用例，「validates schemas disclosed through system messages…」首轮参数 `'{"city":42}'`，`expect(attempts).toBe(2)` 实得 1。改为 `'{"city":{"nested":true}}'`（ECR-2611-008 第 2 条第 3 项） |

**已从本类移除的五件**：

1. `packages/agent-core-v2/test/agent/changeNotifier/changeNotifier.test.ts`、`packages/agent-core-v2/test/project/projectAgentProfileLoader/agentFile.test.ts`、`packages/agent-core-v2/test/project/projectAgentProfileLoader/systemFile.test.ts` —— 2026-11-13 ECR-2611-005 交回上游，实测 blob 与 `origin/main` 逐字相同。（后两件的路径在 2026-11-26 随上游 `c6dec96ae` 由 `test/workspace/workspaceAgentProfileLoader/` 改名为 `test/project/projectAgentProfileLoader/`）
2. `packages/agent-core-v2/test/agent/contextMemory/splice-replay.test.ts` —— 上游 `b263e80ff` 整件删除该文件，本线的压缩省略标记中文断言随之不再存在，按维护手册 4.4 不复活。
3. `packages/agent-core-v2/test/mcpCore/stubs.ts` —— 上游 `1e1ceb608`（第 21 轮 49 笔之一，`test: serve every fake MCP server from the testkit (#5477)`）把八份夹具 `.mjs` 迁进 `packages/testkit/src/fixtures/` 并整件重写该文件，本线那八处 `fileURLToPath(new URL(...))` 改造的承载对象消失，2026-11-26 第 21 轮取上游版后与 `origin/main` 逐字相同（台账 ECR-2608-011 的判据已改成「零处」）。

**第 21 轮该类件数由 16 降为 15**：`stubs.ts` 退出本类（见上第 3 项）。**第 22 轮该类仍是 15 件**：`tests/scenarios/auto-compaction.test.ts` 在第 21 轮因补一行 `expectCacheBreak` 声明进入、在第 22 轮因上游 `2def6b449` 保缓存前缀而撤回声明退出，一进一出本类不变。

**第 20 轮该类件数不变（当时是 16 件）**：`plan.test.ts` 在 `finish` 落定那一刻是上游版（不计入），`-u` 重录后变回本线形态（重新计入）。**变化只发生在 ECR 层提交与重录提交之间，终态是当时的 16 件。**

`planModeInjection.test.ts` 同时出现在第 5 节与本节，这是同一件文件的两重身份：它既是提示文本改写的配套，也属于测试适配。核算件数时按测试适配计入一次。

---

## 8 仓库基建（5 件）

| 文件路径 | 改了什么 | 原编号 |
|---|---|---|
| `.gitignore` | 挡住 `tmp/` 下各类过程文件、hook 日志、构建产生的声明文件（`packages/agent-core-v2/src/**/*.d.ts` 与 `test/**/*.d.ts`，`src/env.d.ts` 留例外） | ECR-2608-007、构建副作用处置 |
| `apps/kimi-code/package.json` | `version` 字段加 `-custom` 后缀，用于鉴别产物是不是本线出的 | ECR-2608-005 |
| `kimicode-backup-repo.sh` | 整仓备份脚本，破坏性操作前强制执行 | ECR-2608-007 同批 |
| `kimicode-sync.py` | 上游同步程序本体（七个子命令，见维护手册第二章） | ECR-2611-004 |
| `kimicode-ecr-check.py` | 定制存在核查程序（判据表在台账第六章） | 台账维护纪律第五章第 3 条 |

---

## 9 本线文档（10 件）

| 文件路径 | 是什么 |
|---|---|
| `docs/kimi-code定制线维护手册-v4.md` | 作业规程（本清单的上级文件，只载作业步骤与停止条件） |
| `docs/kimi-code定制线参照手册.md` | 参照手册（判据、对照表、根因清单、登记与索引，与作业规程成对使用） |
| `docs/kimi-code定制线ECR变更台账.md` | 变更登记（权威记录） |
| `docs/kimi-code定制清单.md` | 本清单（按文件路径组织的定制面地图） |
| `docs/kimi-code定制线演进图.md` | 给用户看的说明，不是作业程序 |
| `docs/kimi-code-tower模式说明书.md` | Tower 多 agent 协作的说明 |
| `docs/kimi-code上游演化路线.md` | 查阅资料：上游 188 天的阶段划分与重要提交（采集时点 2026-11-26） |
| `docs/kimi-code上游功能域地图.md` | 查阅资料：28 个工作区成员的职责、历史与活跃度（采集时点 2026-11-26） |
| `docs/kimi-code定制与上游耦合分析.md` | 查阅资料：61 件定制逐件的上游改动次数与风险等级（采集时点 2026-11-26） |
| `docs/kimi-code上游演化百科索引.md` | 查阅资料索引册：问题到章节的对照、术语对照、重取命令、每轮维护三处 |
| `docs/备份-kimi-code定制线维护手册-v4-20261127.md` | 手册 2026-11-27 重写前的原样存档（1924 行，冻结不再维护，供查旧文细节与旧节号） |

本清单 `.md` 是 2026-11-10 新增的。2026-11-26 第 20 轮同步后当次实测，定制面件数为 **61 件**（口径 `git diff --no-renames --name-status 4a9a7b299..HEAD`；**ECR 层提交 `7852a3e35` 那一刻是 60 件，因为 `plan.test.ts` 当时是上游版；`-u` 重录把该文件的 token 计数快照改成实得值后它又变回本线内容，提交后回到 61 件**）。同日晚新增三份查阅资料（上游演化路线、上游功能域地图、定制与上游耦合分析），**件数随之变成 64 件**（`docs/` 那档 5 → 8）；随后新增索引册（`kimi-code上游演化百科索引.md`），**件数变成 65 件**（`docs/` 那档 8 → 9）。

**两种分列口径都要能对上同一个数字**。本清单第 2 至 9 节按类别分列（19+2+2+8+4+15+5+10 = 65，其中本线文档一档已把三份查阅资料、它们的索引册与手册备份存档计入）；按位置分列是 `packages/agent-core-v2` 46 + `packages/core` 4 + `apps/kimi-code` 1 + 仓库根 4 + `docs` 10 = 65（位置归并命令见维护手册附录 C「定制面按包分布」一行）。**两种口径的合计必须一致，对不上就说明有一处数错了。**类别口径的好处是判断"这条改动属于哪一类、该谁审"，位置口径的好处是同步时判断"哪些包要读 diff"——用途不同，不是一个口径写错了。

**第 20 轮的件数变化只在中间态出现**：`finish` 落定那一刻 `plan.test.ts` 是上游版（60 件），`-u` 重录后它重新带有本线的 token 计数差异（61 件）。**这不是"丢了一件又找回来"，是快照类文件在 ECR 层与重录提交之间的两阶段状态。**判据是 `git rev-parse HEAD:<该件>` 与 `git rev-parse origin/main:<该件>` 比，不同即计入。

**更早的件数演变**：58（第 16 轮 ECR 层 `790f3e5c6`）→ 56（ECR-2611-005 把 4 件交回上游、`kimicode-ecr-check.py` 新增 1 件，净减 2）→ 57（第 17 轮定制随上游移到 `packages/core`、`journal.test.ts` 新增适配，净增 1）→ 59（第 18 轮两件测试适配，净增 2）→ 61（第 19 轮两件测试适配，净增 2）→ 61（第 20 轮先把 `plan.test.ts` 取上游版、重录后又回到本线形态，净变化 0）→ 64（同日晚新增三份查阅资料，净增 3）。**"4 件交回上游"是本线第一次把定制交回上游**，这四件归在 ECR-2611-005，**那一条的状态是 `done`**（不是 `reverted`）。台账 4.1 登记了 `reverted` 这个状态值，但 2026-11-26 实测 31 条里没有任何一条用它——状态分布是 `done` 27、`partial-dropped` 3、`superseded` 1。

各类件数（2026-11-26 按 `git diff --no-renames --name-status <本轮上游树提交>..HEAD` 的件数逐件核对；第 20 轮是 61 件，新增三份查阅资料后是 64 件，新增索引册后是 65 件，第 21 轮 `stubs.ts` 随上游整件改写退出后是 64 件，2026-11-27 第 25 轮加手册备份存档 1 件后是 65 件）：

| 类 | 件数 |
|---|---|
| 工具描述中文化 | 19 |
| 压缩模板中文化 | 2 |
| 源码中文常量 | 2 |
| 提示文本改写 | 8 |
| 引擎行为限制 | 4（`fullCompactionService.ts`、`bashTool.ts`、`profiles.ts`、`packages/core/src/tool/args.ts`） |
| 测试适配 | 15（`agent-core-v2` 内 12 件 + `packages/core` 3 件） |
| 仓库基建 | 5（`.gitignore`、`apps/kimi-code/package.json`、`kimicode-backup-repo.sh`、`kimicode-sync.py`、`kimicode-ecr-check.py`） |
| 本线文档 | 10（本手册、台账、清单、演进图、Tower 说明，加三份查阅资料与它们的索引册、手册备份存档） |
| 合计 | 65 |

上游 `b263e80ff` 删除了两件本线定制（`human/eventStore/journal.ts`、`test/agent/contextMemory/splice-replay.test.ts`），台账按维护手册 4.4 追加期后注记、状态改 `dropped`，不复活。

---

## 10 一件容易搞错的边界：提示词文件比定制面多得多

仓库里进入模型上下文的提示词文件共 **79 件**（口径：`packages/agent-core-v2/src` 与 `apps/kimi-code/src` 里被 `.ts` 以 `?raw` 导入的 `.md`。2026-11-25 第 19 轮复核实测：`grep -rn "?raw" --include='*.ts' packages/agent-core-v2/src apps/kimi-code/src` 命中 **80 行**，其中 `packages/agent-core-v2/src/env.d.ts` 那一行是 `declare module '*?raw'` 的类型声明、不是导入，扣除后 79 行导入；脚本 `/tmp/sync19-raw-count2.py` 按 `from './x.md?raw'` 解析相对路径并 `normpath` 去重，得 **79 件唯一路径**）。**第 18 轮记的是 81 件（82 行），本轮减 2 件**：上游 `314a6bd96` 删除 `agent-fork.md` 与 `agent-swarm-fork.md`，两件的导入也一并删掉。按本线改动分四组：

**注意口径边界（2026-11-25 复核）**：`?raw` 在全仓 `git grep` 下命中 362 行（第 18 轮实测值，本轮未复跑全仓口径），其中约 269 行不是提示词——它们是桌面端与前端包的图标导入（`~icons/*` 下的 svg）、`.vue` 源文件导入、以及 `vite-preset` 的测试。这些不进入模型上下文，不要算进本节的 79 件。**判据是"被 `agent-core-v2` 或 `kimi-code` 的 `.ts` 导入的 `.md`"**，不是全仓所有 `?raw`。

| 组 | 件数 | 语言 |
|---|---|---|
| 工具描述中文化 | 19 | 中文 |
| 压缩模板中文化 | 2 | 中文 |
| 提示文本改写（改的是工具名，正文仍英文） | 8 | 英文 |
| 本线未改（英文原样） | 50 | 英文 |

19 + 2 + 8 + 50 = 79。中文版共 21 件，都是从英文整份重写的中文（不是逐句翻译）。

源码中文常量改的是 `.ts` 里的常量（`profile-shared.ts`、`compactionHandoff.ts`），不在这 79 件 `.md` 之内。提示文本改写的配套测试断言也不在这 79 件里。**注意 80 是 grep 行数、79 是去重件数**：两者相差 1 是因为 `env.d.ts` 的类型声明被 grep 命中但不是导入，写数时不要混用。

这意味着：上游改动那 50 件英文原样文件时，本线没有对应改动，读一遍 diff 判断影响即可；改动工具描述中文化、压缩模板中文化、源码中文常量、提示文本改写这四类文件时，必须交用户审核。

统计口径与逐件清单见 `tmp/定制面审核-20261110/注入面清单/注入面清单.md`（`tmp/` 非永久保留物，只作线索）。需要重新生成时按第 11 节的命令重做。

---

## 11 怎么重新核对

全部命令在仓库根目录执行，先确认分支是 `rz-custom`。

**一、定制面共几件、每件改了多少行**

新版流程下最可靠的口径是"最后一笔上游树提交到 HEAD"的差异，因为它就是 ECR 层的内容：

```sh
git log -n 50 --format='%h %s' origin/main..HEAD
```

找到最近一笔以 `Merge origin/main` 开头、message 含"取上游树"的提交，记作 `<上游树提交>`。

```sh
git diff --name-status "<上游树提交>"..HEAD
git diff --shortstat "<上游树提交>"..HEAD
```

两点说明：

1. 也可以直接用 `git merge-base HEAD origin/main` 求基点：2026-11-12 在演练克隆上实测，一轮同步之后 `merge-base` 落在本轮合入的上游端点（不是上游树提交），与上一轮同步前的值一致。两种口径算出的差异相同。
2. 上一轮 ECR 层与这一轮 ECR 层的差异，用 `git diff <上一轮ECR层>..<本轮ECR层>` 看，它等于"这一轮新增或调整了什么定制"。上一轮 ECR 层 = 最近一笔上游树提交的第一父。

**二、每件定制最后一次由哪笔提交改动**

```sh
git log -n 50 --format='%h %s' HEAD -- <文件路径>
```

第一行就是最后一次改动它的提交。**新版流程下它应该是 ECR 层那一笔或它之后的某笔定制提交**，不应是 `Merge origin/main`。

若第一行仍然是 `Merge origin/main ...`，说明该文件是在 2026-11-11 换基底之前的历史里被合并提交带进来的，查那次改动要去 `archive/rz-custom-merge-20261111` 分支。

**三、逐件的改动内容**

```sh
git diff "<上游树提交>"..HEAD -- <文件路径>
```

**四、哪些提示词文件进入模型上下文**

```sh
grep -rn '?raw' --include='*.ts' packages/agent-core-v2/src apps/kimi-code/src
```

输出里每一行 `.md?raw` 对应一个提示词文件。按 `path/to/file.ts:行号:'…md?raw'` 的形态解析出 `.md` 的仓库内路径，去重后得到总量。

**五、某件定制在上游是否也改过**

```sh
git diff --no-renames --name-status "<上游树提交>^2"..origin/main -- <文件路径>
```

`<上游树提交>^2` 是该笔合并的第二父，即上一轮合入的上游端点；从它到当前 `origin/main` 就是"上游这一轮改了什么"。**不要用 `^1`**：第一父是上一轮同步结束时的本线末尾，从它算起会把本线全部定制算进差异。输出非空表示上游也改了，按维护手册 2.2 与 2.3 处置。**同步结束后 `<上游树提交>^2` 恰好等于 `origin/main`**（2026-11-13 实测第二父是 `8d939f7dc`，与 `origin/main` 同值）；只有上游又前进之后两者才会分开，所以这条命令在新一轮同步开始前跑输出必然为空，要读"上游这一轮改了什么"得先 `git fetch origin`。

**六、哪些 `.md` 真的进入模型上下文，哪些只给文档站用**

判定口径是"有没有被 `.ts` 以 `?raw` 导入"。`docs/en/` 与 `docs/zh/` 下的页面给 VitePress 文档站用，不进入模型上下文；`.agents/skills/` 下的说明是给开发这个仓库的人看的，也不进入。加入模型上下文的只有 `packages/agent-core-v2/src/` 下被导入的那批。

---

## 12 维护本清单

- 每次上游同步完成、定制面有增删时更新本清单。更新的是表格行，不是叙述。
- 不写死文件数与行数。写"以当次命令实测为准"。
- 新增一件定制时，先在台账立号登记，再在本清单加一行并写清类别与编号，两个文件互相引用。
- 八类固定，不新增类别。出现归不进任何一类的新改动时，先判断它属于"改变模型读到的内容"还是"改变引擎行为"：前者归工具描述中文化、压缩模板中文化、源码中文常量、提示文本改写四类中最接近的一类，后者归引擎行为限制。
