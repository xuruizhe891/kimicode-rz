# 本线 61 件定制与上游演化的耦合分析（截至 2026-11-26）

增量维护记录: 基础采集 2026-11-26(61 件口径, 快照); 2026-11-27 第 25 轮做了增量维护(本文统计未变, 只更新时点声明), 第 21 至 24 轮未做增量。

本文回答三个问题

配套文档：`docs/kimi-code上游演化路线.md`（阶段划分与重要提交）与 `docs/kimi-code上游功能域地图.md`（28 个成员逐包地图）。三份共用同一套口径。三份的索引册是 `docs/kimi-code上游演化百科索引.md`。

## 口径声明

**定制面 61 件的定义**:`git diff --no-renames --name-status 4a9a7b299..HEAD`,输出 61 行。**本文与其他两份查阅资料(上游演化路线、上游功能域地图)加入 `docs/` 之后,定制面当日变成 64 件(2026-11-26 时点值)**;**本文所有统计仍按 61 件口径,即这三份资料加入之前的定制面。**引用的件数、分母与风险分布都以这 61 件为准;「另加 4(三份资料与它们的索引册)」的算法只在 2026-11-26 当日成立,此后件数随每轮同步变化(2026-11-27 第 25 轮实测 65 件, 含备份件),现值以 `kimicode-sync.py verify` 第六项为准,不回写本文件。`4a9a7b299` 是第 20 轮同步的上游树提交(2026-11-26 02:08,`Merge origin/main into rz-custom(取上游树)`),`git show -s --format='%H%n%ad%n%s' --date=iso 4a9a7b299` 输出 `4a9a7b299f57e4927c917f28e02a5d9320b74ed7` / `2026-11-26 02:08:12 +0800` / 该标题。状态分布:`M` 53 件、`A` 8 件(脚本 `/tmp/20261126-定制件上游核算.py` 输出 `状态分布: Counter({'M': 53, 'A': 8})`)。

**「上游改动次数」的定义**：`git log --no-renames --format=%H origin/main -- <路径>` 的行数，口径为 `--no-renames`（改名被算作旧路径的一次删除与新路径的一次新增，所以改名会在两条路径上各计一次）。这是「按路径计的上游历史改动次数」，不是「涉及该文件语义的上游提交数」——改名会让两个路径各出现一次，语义上可能只发生了一次搬迁。

**「上游改名次数」的定义**：`git log --follow --diff-filter=R -M --format= --name-status origin/main -- <路径>` 输出中 `R` 开头的行数。`--follow` 会沿改名链回溯，所以这个数字反映「这件文件在上游历史中被移动过几次」。

**为什么两个数字都要**：只看出改动次数会低估「移动型」风险（一件文件被移走后，旧路径的上游改动归零，但本线必须跟着移动）。只看改名次数会低估「高频修改型」风险（一件文件每次都被上游改，但从未改名）。

**所谓「域」的划分**：`packages/<包>`、`apps/<应用>`、`docs`（本线文档，上游从未有同名文件）、仓库根（本线基建）。

---

## 1 61 件逐件表

表的列：状态（`M` 修改 / `A` 新增）、上游改动次数、上游改名次数、最近一次上游改动日期、风险等级、判据原文。

风险分级规则（写死在脚本 `/tmp/20261126-风险分级.py` 里，可重跑）：

1. **高**：上游改动次数 ≥ 15；或上游改动 ≥ 10 次且最近一次在段 8；或改名 ≥ 1 次且改动 ≥ 8 次。
2. **中**：上游改动 4 至 14 次；或改名 ≥ 1 次且改动 2 至 3 次。
3. **低**：上游改动 0 次（本线独有文件）；或上游改动 1 至 3 次且无改名。

### 1.1 仓库根、本线文档与 `apps/kimi-code`（10 件）

| 路径 | 域 | 状态 | 上游改动 | 改名 | 最近上游改动 | 风险 | 判据原文 |
|---|---|---|---|---|---|---|---|
| `.gitignore` | 仓库根 | M | 15 | 0 | 2026-11-19 | 高 | 上游改动 ≥ 15 次（15 次） |
| `apps/kimi-code/package.json` | `apps/kimi-code` | M | 139 | 0 | 2026-11-25 | 高 | 上游改动 ≥ 15 次（139 次） |
| `docs/kimi-code-tower模式说明书.md` | 本线文档 | A | 0 | 0 | — | 低 | 上游从未改动（本线独有文件） |
| `docs/kimi-code定制清单.md` | 本线文档 | A | 0 | 0 | — | 低 | 上游从未改动（本线独有文件） |
| `docs/kimi-code定制线ECR变更台账.md` | 本线文档 | A | 0 | 0 | — | 低 | 上游从未改动（本线独有文件） |
| `docs/kimi-code定制线演进图.md` | 本线文档 | A | 0 | 0 | — | 低 | 上游从未改动（本线独有文件） |
| `docs/kimi-code定制线维护手册-v4.md` | 本线文档 | A | 0 | 0 | — | 低 | 上游从未改动（本线独有文件） |
| `kimicode-backup-repo.sh` | 仓库根 | A | 0 | 0 | — | 低 | 上游从未改动（本线独有文件） |
| `kimicode-ecr-check.py` | 仓库根 | A | 0 | 0 | — | 低 | 上游从未改动（本线独有文件） |
| `kimicode-sync.py` | 仓库根 | A | 0 | 0 | — | 低 | 上游从未改动（本线独有文件） |

**`apps/kimi-code/package.json` 的 139 次须单独说明**：这个文件里本线的唯一定制是版本行的 `-custom` 后缀（ECR-2608-005）。上游对这个文件的改动频繁（139 次），几乎每一笔发版回同步都会碰它。**这是本线唯一一件「每轮必冲突」的定制**，处置方式是固定的：取 `<上游版本>-custom`。台账 ECR-2608-005 与 ECR-2611-008 第 3 条、ECR-2611-009 第 3 条记录了三次版本号的确定过程（`2.6.1-custom` → `2.7.4-custom` → `2.8.0-custom`）。

**`.gitignore` 的 15 次**：上游在 2026-06-17（`9a8fea5c8` 加 web 栈）、2026-08-05（`541ddd2d8` 换 web 包）、2026-11-19（`5db75e0c2` 并入桌面端）三个节点上都改过 `.gitignore`，每次都在末尾追加新忽略段。本线在同一文件末尾另加了 7 处 tmp 排除块（ECR-2608-007）。**这件的冲突面是「两段都保留」**，ECR-2611-007 第 2 条记了 2026-11-21 的处置（上游 desktop 段在前、本线六段在后）。

### 1.2 `packages/agent-core-v2` 源码面（34 件）

| 路径 | 上游改动 | 改名 | 最近上游改动 | 风险 | 判据原文 |
|---|---|---|---|---|---|
| `src/agent/contextMemory/compaction-summary-prefix.md` | 3 | 0 | 2026-10-27 | 低 | 上游改动 3 次且无改名 |
| `src/agent/contextMemory/compactionHandoff.ts` | 16 | 0 | 2026-11-18 | 高 | 上游改动 ≥ 15 次（16 次） |
| `src/agent/fullCompaction/compaction-instruction.md` | 5 | 0 | 2026-10-27 | 中 | 上游改动 5 次 |
| `src/agent/fullCompaction/fullCompactionService.ts` | 51 | 0 | 2026-11-23 | 高 | 上游改动 ≥ 15 次（51 次） |
| `src/agent/permissionMode/injection/permission-mode-auto-enter-reminder.md` | 4 | 0 | 2026-10-22 | 中 | 上游改动 4 次 |
| `src/agent/tools/agent/agent.md` | 4 | 2 | 2026-10-30 | 中 | 上游改动 4 次 |
| `src/agent/tools/edit/edit.md` | 4 | 1 | 2026-11-05 | 中 | 上游改动 4 次 |
| `src/agent/tools/fetch-url/fetch-url.md` | 1 | 1 | 2026-07-26 | 低 | 上游改动 1 次且无改名 |
| `src/agent/tools/os/bash/bash.md` | 6 | 1 | 2026-11-02 | 中 | 上游改动 6 次 |
| `src/agent/tools/os/bash/bashTool.ts` | 15 | 1 | 2026-11-25 | 高 | 上游改动 ≥ 15 次（15 次） |
| `src/agent/tools/os/read/read.md` | 9 | 1 | 2026-10-30 | 高 | 发生过 1 次改名且上游改动 9 次 |
| `src/agent/tools/os/write/write.md` | 3 | 1 | 2026-11-02 | 中 | 发生过 1 次改名且上游改动 3 次 |
| `src/agent/tools/read-media-file/read-media.md` | 4 | 1 | 2026-10-30 | 中 | 上游改动 4 次 |
| `src/agent/tools/task/task-list/task-list.md` | 2 | 1 | 2026-10-30 | 中 | 发生过 1 次改名且上游改动 2 次 |
| `src/agent/tools/task/task-output/task-output.md` | 3 | 1 | 2026-10-30 | 中 | 发生过 1 次改名且上游改动 3 次 |
| `src/agent/tools/task/task-stop/task-stop.md` | 1 | 1 | 2026-07-26 | 低 | 上游改动 1 次且无改名 |
| `src/agent/tools/task/task-wait/task-wait.md` | 4 | 0 | 2026-11-11 | 中 | 上游改动 4 次 |
| `src/agent/tools/web-search/web-search.md` | 1 | 1 | 2026-07-26 | 低 | 上游改动 1 次且无改名 |
| `src/app/agentProfileCatalog/profile-shared.ts` | 18 | 0 | 2026-11-10 | 高 | 上游改动 ≥ 15 次（18 次） |
| `src/features/cron/tools/cron-create/cron-create.md` | 2 | 2 | 2026-10-30 | 中 | 发生过 2 次改名且上游改动 2 次 |
| `src/features/cron/tools/cron-delete/cron-delete.md` | 2 | 2 | 2026-10-30 | 中 | 发生过 2 次改名且上游改动 2 次 |
| `src/features/cron/tools/cron-list/cron-list.md` | 2 | 2 | 2026-10-30 | 中 | 发生过 2 次改名且上游改动 2 次 |
| `src/features/goal/tools/create-goal/create-goal.md` | 2 | 2 | 2026-10-30 | 中 | 发生过 2 次改名且上游改动 2 次 |
| `src/features/goal/tools/get-goal/get-goal.md` | 2 | 2 | 2026-10-30 | 中 | 发生过 2 次改名且上游改动 2 次 |
| `src/features/goal/tools/set-goal-budget/set-goal-budget.md` | 3 | 2 | 2026-10-30 | 中 | 发生过 2 次改名且上游改动 3 次 |
| `src/features/goal/tools/update-goal/update-goal.md` | 2 | 2 | 2026-10-30 | 中 | 发生过 2 次改名且上游改动 2 次 |
| `src/features/plan/injection/plan-mode-full-reminder.md` | 2 | 1 | 2026-10-22 | 中 | 发生过 1 次改名且上游改动 2 次 |
| `src/features/plan/injection/plan-mode-inline-full-reminder.md` | 2 | 1 | 2026-10-22 | 中 | 发生过 1 次改名且上游改动 2 次 |
| `src/features/plan/injection/plan-mode-inline-reentry-reminder.md` | 2 | 1 | 2026-10-22 | 中 | 发生过 1 次改名且上游改动 2 次 |
| `src/features/plan/injection/plan-mode-inline-sparse-reminder.md` | 3 | 1 | 2026-10-30 | 中 | 发生过 1 次改名且上游改动 3 次 |
| `src/features/plan/injection/plan-mode-reentry-reminder.md` | 2 | 1 | 2026-10-22 | 中 | 发生过 1 次改名且上游改动 2 次 |
| `src/features/plan/injection/plan-mode-sparse-reminder.md` | 3 | 1 | 2026-10-30 | 中 | 发生过 1 次改名且上游改动 3 次 |
| `src/features/tower/injection/tower-mode-full-reminder.md` | 16 | 1 | 2026-11-24 | 高 | 上游改动 ≥ 15 次（16 次） |
| `src/session/agentLifecycle/profile/profiles.ts` | 21 | 0 | 2026-11-24 | 高 | 上游改动 ≥ 15 次（21 次） |

### 1.3 `packages/agent-core-v2` 测试面（13 件）

| 路径 | 上游改动 | 改名 | 最近上游改动 | 风险 | 判据原文 |
|---|---|---|---|---|---|
| `test/agent/contextMemory/context.test.ts` | 23 | 0 | 2026-11-12 | 高 | 上游改动 ≥ 15 次（23 次） |
| `test/agent/contextMemory/contextTranscript.test.ts` | 15 | 0 | 2026-11-11 | 高 | 上游改动 ≥ 15 次（15 次） |
| `test/agent/fullCompaction/fullCompaction.test.ts` | 87 | 0 | 2026-11-25 | 高 | 上游改动 ≥ 15 次（87 次） |
| `test/agent/loop/journal.test.ts` | 6 | 0 | 2026-11-25 | 中 | 上游改动 6 次 |
| `test/agent/profile/binding.test.ts` | 31 | 0 | 2026-11-20 | 高 | 上游改动 ≥ 15 次（31 次） |
| `test/agent/toolSelect/toolSelect.e2e.test.ts` | 26 | 0 | 2026-11-24 | 高 | 上游改动 ≥ 15 次（26 次） |
| `test/app/agentProfileCatalog/profile-shared.test.ts` | 17 | 0 | 2026-11-10 | 高 | 上游改动 ≥ 15 次（17 次） |
| `test/features/plan/injection/planModeInjection.test.ts` | 9 | 1 | 2026-11-11 | 高 | 发生过 1 次改名且上游改动 9 次 |
| `test/features/plan/plan.test.ts` | 45 | 1 | 2026-11-25 | 高 | 上游改动 ≥ 15 次（45 次） |
| `test/harness/snapshots.ts` | 18 | 0 | 2026-11-12 | 高 | 上游改动 ≥ 15 次（18 次） |
| `test/mcpCore/stubs.ts` | 6 | 1 | 2026-11-25 | 中 | 上游改动 6 次 |
| `test/session/agentLifecycle/profile/profiles.test.ts` | 6 | 0 | 2026-10-30 | 中 | 上游改动 6 次 |
| `test/tool/tool.test.ts` | 130 | 1 | 2026-11-25 | 高 | 上游改动 ≥ 15 次（130 次） |

### 1.4 `packages/core`（4 件）

| 路径 | 上游改动 | 改名 | 最近上游改动 | 风险 | 判据原文 |
|---|---|---|---|---|---|
| `packages/core/src/tool/args.ts` | 2 | 2 | 2026-11-20 | 中 | 发生过 2 次改名且上游改动 2 次 |
| `packages/core/test/llm/settle.test.ts` | 6 | 0 | 2026-11-24 | 中 | 上游改动 6 次 |
| `packages/core/test/tool/args.test.ts` | 2 | 0 | 2026-11-20 | 低 | 上游改动 2 次且无改名 |
| `packages/core/test/tool/validate.test.ts` | 1 | 0 | 2026-11-19 | 低 | 上游改动 1 次且无改名 |

### 1.5 件数统计与分布核对

- 件数：表 1.1 行数 10（含 `apps/kimi-code/package.json` 1 件）+ 表 1.2 行数 34 + 表 1.3 行数 13 + 表 1.4 行数 4 = 61。脚本 `/tmp/20261126-表格行计数.py` 数出 `{'1.1': 10, '1.2': 34, '1.3': 13, '1.4': 4} 合计 61`，与脚本 `/tmp/20261126-风险分级.py` 的 61 行一致。
- 按二级目录：`packages/agent-core-v2` 47 件、`docs` 5 件、仓库根（含 `apps/kimi-code/package.json` 之外的三件脚本）4 件、`packages/core` 4 件、`apps/kimi-code` 1 件。合计 61。这与起草时的初稿线索「47 件集中在 `packages/agent-core-v2`」一致（脚本 `/tmp/20261126-定制件上游核算.py` 输出 `packages/agent-core-v2 47`）。
- 风险分布：高 19 件、中 28 件、低 14 件（脚本 `/tmp/20261126-风险分布核对.py` 输出 `{'高': 19, '低': 14, '中': 28}`，合计 61）。高危的 19 件逐一列举：`.gitignore`（15 次）、`apps/kimi-code/package.json`（139）、`compactionHandoff.ts`（16）、`fullCompactionService.ts`（51）、`bashTool.ts`（15）、`read.md`（9 次且改名 1 次）、`profile-shared.ts`（18）、`tower-mode-full-reminder.md`（16）、`profiles.ts`（21）、`context.test.ts`（23）、`contextTranscript.test.ts`（15）、`fullCompaction.test.ts`（87）、`binding.test.ts`（31）、`toolSelect.e2e.test.ts`（26）、`profile-shared.test.ts`（17）、`planModeInjection.test.ts`（9 次且改名 1 次）、`plan.test.ts`（45）、`snapshots.ts`（18）、`tool.test.ts`（130）。
- **判据的第二分支（改动 ≥ 10 且最近一次在段 8）在本次数据里没有独立触发任何一件**：本次「改动 10 至 14 次」的件数为 0，凡改动 ≥ 15 的都已先被第一分支捕获。这条分支是为下一轮预留的（当某件改动升到 10 至 14 次且最近改动落在段 8 时就按高危处理），本次采集的数据里不起作用。

---

## 2 下一轮同步风险点排序（前 10 条）

### 排序判据

排序按三件事加权：**历史改动频次**（上游在这件文件上动过多少次，频次越高越可能再动）、**最近改动落在段 8**（说明它还在活跃期，而不是已冻结）、**结构脆弱性**（改名史、快照属性、与本线上游新增用例的冲突史）。前三者给出概率，结构脆弱性给影响。排序不按「本线投入的精力」排，也不按「文件在定制清单里的位置」排。

### 前 10 条

**第 1 条：`apps/kimi-code/package.json`**。上游改动 139 次、无改名、最近一次 2026-11-25（`4d21e4d4d`，`chore: back-sync release/2026-11-25 to main (#5432)`，把版本行从 `2.7.3` 改成 `2.8.0`）。**为什么它还会变**：139 次里 105 次的增删各为 1 行（典型形态就是版本行或某个字段的单行改动），按标题前段分类是 `ci` 81 次、`chore` 22 次（脚本 `/tmp/20261126-版本行改动类型.py`）。本线的唯一定制是版本行的 `-custom` 后缀，处置固定为「取 `<上游版本>-custom`」，但**每次都要重新判断版本号取哪一档**——台账记过三次判断过程：`2.6.1-custom`（第 17 轮）、`2.7.4-custom`（第 19 轮，用户选定）、`2.8.0-custom`（第 20 轮）。semver 排序下 `-custom` 永远低于同号官方版本，所以每轮都要判断「上游这个版本号是否已经发布、本线的后缀该挂哪一档」。

**第 2 条：`packages/agent-core-v2/test/tool/tool.test.ts`**。上游改动 130 次（全 61 件里最高）、改名 1 次（`01dd63207`，2026-07-13，从 `test/agent/tool/tool.test.ts` 移到 `test/tool/tool.test.ts`）、最近一次 2026-11-25（`e242f104f`，`test: move every fake model onto testkit with strict checks (#5422)`）。**为什么它还会变**：它是快照类与形态断言混合的文件，本线在里面有 77 处 `explore` 替换（子代理清单改动，ECR-2610-006/007 的连带）。**本次在 HEAD 实测 `grep -c 'explore' packages/agent-core-v2/test/tool/tool.test.ts` 输出 `77`。** 第 20 轮发生过一次真实事故：按手册 2.5 的快照类规则跑 `take-upstream` 整件取上游版，**把 77 处替换一并丢掉**（`explore` 出现次数从 77 涨到 102），后来改为「只解冲突段」才恢复（台账 ECR-2611-009 第 7 条第 2 项）。下一轮如果上游再改这个文件，同样的问题会再出现。

**第 3 条：`packages/agent-core-v2/test/agent/fullCompaction/fullCompaction.test.ts`**。上游改动 87 次、无改名、最近一次 2026-11-25（`e242f104f` 同一笔）。**为什么它还会变**：这一件是「快照 + 中文断言 + token 数字断言」三种形态的混合体。本线在里面有 8 处中文断言（台账第 20 轮实测 `grep -c 本次对话` 为 8）与 token 绝对值的弱化改造（ECR-2608-011 第 2.4 条）。上游每次改压缩行为（`4ac656c50`、`f12d59e08`、`b199e3326` 都碰过它，脚本 `/tmp/20261126-压缩测试触碰核对.py` 逐笔核实）都会让快照与数字变化。压测历史：第 16 轮（上游 613 行改动，人工处置）、第 18 轮（冲突段取「上游前 5 行 + 本线归一化行」，人工处置）、第 19 轮（自动合成）、第 20 轮（自动合成）。**四轮里两轮需要人工介入。**

**第 4 条：`packages/agent-core-v2/src/agent/fullCompaction/fullCompactionService.ts`**。上游改动 51 次、无改名、最近一次 2026-11-23（`a3de86aa5`，`refactor(agent-core-v2): converge operation request tools and history views with turns (#5257)`）。**为什么它还会变**：本线在这一件里摘除了 `renderRecoveryFooter` 调用的三处（ECR-2609-001 的告知面摘除，行为层保留）。上游每一轮改压缩流程都会重新调用或重构这几个方法。台账第 19 轮核对过「本线摘除三处在位」（`git diff origin/main --` 该件 28 行），第 20 轮仍是自动合成。**风险点在于：上游一旦把 `renderRecoveryFooter` 改名或移到别的方法里，本线的「摘除」就变成「找不到目标」——而找不到不会报错，只会静默失效。**

**第 5 条：`packages/agent-core-v2/test/features/plan/plan.test.ts`**。上游改动 45 次、改名 1 次（`8c766a6c3`，2026-08-06，`test/agent/plan/plan.test.ts` → `test/features/plan/plan.test.ts`）、最近一次 2026-11-25（`e242f104f`）。**为什么它还会变**：快照类文件，本线的改动全是 token 计数（台账 ECR-2611-009 第 2 条记录：`inputOther` 766→760、`contextTokens` 789→783），没有形态断言。因此处置固定为「整件取上游版 + `-u` 重录」。第 20 轮实测的重录结果是「与上游不同、重新计入定制面」——也就是说**它在每一轮都会经历「上游版 → 重录 → 又变成定制件」的循环**，这使它在定制面件数统计上成为一个不稳定项（第 20 轮 `verify` 报 60 件、重录后回到 61 件）。

**第 6 条：`packages/agent-core-v2/test/agent/profile/binding.test.ts`**。上游改动 31 次、无改名、最近一次 2026-11-20（`1ef139e6c`，`refactor: deliver subagent model choices via system reminder (#5190)`）。**为什么它还会变**：这一件承载本线的子代理清单断言（`subagents: ['coder']`）。它也是「断言方向」的争议点：上游 `11d9fda8e`（2026-11-10）把 `it('omits the skill listing when global tools disable Skill')` 改成 `it('keeps the skill listing...')`，并把 `expect(profile.getSystemPrompt()).not.toContain(skillMarker)` 改成 `.toContain(skillMarker)`。本线在这处的处置是跟随（ECR-2611-005，用户 2026-11-13 选择跟随并中文化，原话："跟上游改动并中文化"，原文如此），但**同一文件里其它断言方向仍归本线**，两类断言混在一起，改一处容易误伤另一处。

**第 7 条：`packages/agent-core-v2/test/agent/toolSelect/toolSelect.e2e.test.ts`**。上游改动 26 次、无改名（这一件从 2026-07-12 就在 `test/agent/toolSelect/` 下，从未移动）、最近一次 2026-11-24（`29953c86b`，`fix(llm): validate deferred tool arguments against the visible tool view (#5231)`）。**为什么它还会变**：本线的 `coerceTypes: true`（ECR-2610-002）会让上游新写的「非法参数」用例变成合法。第 19 轮实测：上游 `29953c86b` 在这个文件里新增 `deferred tool argument correction` describe 块，首轮参数 `'{"query":42}'`，本线的 `coerceTypes` 让数字转字符串通过、校验不触发 correction，两个断言失败；处置是把该参数改成 `'{"query":{"nested":true}}'`（object 无法转 string，两种配置下都非法）。同一笔 `29953c86b` 还打破了 `packages/core/test/llm/settle.test.ts` 的 5 个新用例中的 1 个（`'{"city":42}'` 改为 `'{"city":{"nested":true}}'`）。**这是第 3 次出现「上游新增用例被 coerceTypes 打破」**（前两次是第 18 轮的 `packages/core/test/tool/args.test.ts` 与 `validate.test.ts`）。只要本线保留 `coerceTypes`，每一轮上游新增工具参数校验用例都可能被打破。

**第 8 条：`packages/core/src/tool/args.ts`**。上游改动 2 次、**改名 2 次**、最近一次 2026-11-20（`dc319d72f`，`chore: sync CLI 2.7.1 / Desktop 1.4.1 back to main (#5188)`）。**为什么它还会变**：这一件的定制是 `ajvOptions` 对象里的 `coerceTypes: true`（ECR-2610-002），位置已被上游移动过三次：`packages/agent-core-v2/src/tool/args-validator.ts`（原始）→ `packages/core/src/tool/args-validator.ts`（`aced52f21`，2026-11-12）→ `packages/core/src/tool/args.ts`（`a656ab627`，2026-11-18，压平 `runtime/` 目录并合并文件）。**上游改动次数只有 2 次，但改名 2 次——按「改动频次」排序会严重低估它**。这正是第 1 节口径声明里说的「只看改动次数会低估移动型风险」的实例。判据形态也随之变过：从「恰好 3 处 Ajv 实例」改成「至少 1 处」（上游把三个 draft 的 Ajv 实例合并成一个 `ajvOptions` 对象）。下一轮如果上游再拆 `args.ts`，定制要跟着移动第 4 次。

**第 9 条：`packages/agent-core-v2/src/session/agentLifecycle/profile/profiles.ts`**。上游改动 21 次、无改名、最近一次 2026-11-24（`de1a3b681`，`fix(agent-core-v2): initialize loop after profile and mode selection (#5141)`）。**为什么它还会变**：本线在这一件里的定制是 `subagents` 数组由 `['coder', 'explore', 'plan']` 改到 `['coder']`（ECR-2610-006 先删 explore、ECR-2610-007 再删 plan），**只有一行**。单行改动的冲突成本低但发现成本高：上游每次重构 profile 注册结构（`17dfd4976` 的 agent-profile registry、`de1a3b681` 的 loop 初始化顺序）都可能让这一行的上下文变化。台账第 20 轮核对过这一行在位。

**第 10 条：`packages/agent-core-v2/test/agent/contextMemory/context.test.ts`**。上游改动 23 次、无改名、最近一次 2026-11-12（`aced52f21`，`refactor(core): extract loop, llm, and tool into a DI-free package (#4820)`）。**为什么它还会变**：本线在这一件里的定制是「双常量形态」的期望值改写（`COMPACT_USER_MESSAGE_MAX_TOKENS=2`、`HEAD_TOKENS=1`，ECR-2608-003）。第 16 轮实测过「上游按 20000 预算写的用例在本线形态下期望 5 条实得 6 条」（台账 ECR-2611-004 第 2 条第 4 项），处置是按本线形态改为 6 条并补两处结构断言。**上游每次改压缩行为，这个文件里的条数断言就要重算**，而条数是本线常量的直接函数。

### 前 10 之外的三条「条件性高危」

这三条都是高危档（判定见第 1.5 节），但按「结构脆弱性 × 改动频次」的加权排在前 10 之外。列出的目的是提示**它们与前 10 条的耦合关系**：

1. `packages/agent-core-v2/test/harness/snapshots.ts`（上游 18 次，最近 2026-11-12 的 `aced52f21`）。它是多个测试共享的夹具源文件，改它会连带多个测试的快照变化。**它与 `tool.test.ts`、`plan.test.ts`、`fullCompaction.test.ts` 三件快照类文件是耦合的，改一处会牵连三处。**
2. `packages/agent-core-v2/src/app/agentProfileCatalog/profile-shared.ts`（上游 18 次，最近 2026-11-10 的 `11d9fda8e`）。它承载本线的三段中文散文常量，且 `11d9fda8e` 新增的 `SKILLS_SECTION_INACTIVE_PROSE` 曾在本线拒绝、又在 ECR-2611-005 跟随。**这一件的语义变迁历史最长**（从拒绝到跟随），下一轮若上游再改 skill 清单注入逻辑，本线必须重新判断「跟不跟」。
3. `packages/agent-core-v2/src/features/tower/injection/tower-mode-full-reminder.md`（上游 16 次，最近 2026-11-24 的 `de1a3b681`）。它是 61 件里上游改动次数第 5 高的，而且**是本线唯一一件「最近改动就在段 8 尾」的 md 文件**（2026-11-24，距当前 2 天）。第 20 轮的上游改动是 `de1a3b681` 的「initialize loop after profile and mode selection」，与 tower 模式的注入时机有关。

---

## 3 历史上直接打破过本线定制的上游事件

### 3.1 分类与统计

「打破」的定义：上游的一次改动使本线某件定制的**位置、行为语义、或承载文件**不再成立，本线必须做出处置（跟随、拒绝、移动、放弃、重做）。按五种形态分类，共 19 条事件。

统计口径：只统计台账里有明确处置记录的事件；台账未记录但本次实测发现的，单独标注「本次新发现」。

### 3.2 改名型（改变位置，5 条）

1. **`bf8e967d5`（2026-07-26，`refactor(agent-core-v2): register tools as scoped services (#2196)`）**：把 29 个工具的描述与实现从 14 个分散目录移到 `src/agent/tools/<名>/` 与 `src/features/<名>/tools/`，58 条改名。本线 15 件定制随路径变化。**本线处置**：ECR 层重打时按新路径写回；此后所有工具描述定制件的路径都是这一笔定下的形态。**台账编号**：这一笔发生在台账早期（2026-07-26），早于 ECR-2608 系列，台账无独立条目。**本次新发现**：台账未记这一笔，但《上游演化路线》第 4 节与《功能域地图》第 2.2 节都把它的 58 条改名算进了架构事件。

2. **`aced52f21`（2026-11-12，`refactor(core): extract loop, llm, and tool into a DI-free package (#4820)`）**：把 `args-validator.ts` 的实现从 `packages/agent-core-v2/src/tool/` 移到 `packages/core/src/tool/`，99 条改名、本线 11 件定制受影响。**本线处置**：ECR-2611-004 第 12 条（2026-11-13 期后注记）**预判**了这件事（「`args-validator.ts` 被上游改成一行转发，实现移到新的 `packages/core/src/tool/args-validator.ts`，而该实现没有本线的 `coerceTypes: true`」）；ECR-2611-006 第 2 条**兑现**处置（旧地址整件取上游版、`coerceTypes: true` 移到新地址补回三处）。**期后注记日期**：2026-11-13。

3. **`a656ab627`（2026-11-18，`refactor(core): flatten tool runtime directory into tool/ (#5044)`）**：把 `packages/core/src/tool/runtime/` 下 5 件压平回 `tool/` 顶层，并把 `args-validator.ts` 合并进新文件 `args.ts`（6 条改名）。本线 1 件定制（`packages/core/src/tool/args.ts`）**第二次换地址**。**本线处置**：ECR-2611-007 第 2 条（2026-11-21 期后注记）把 `coerceTypes: true` 写到 `args.ts` 第 13 行的 `ajvOptions` 对象（一处覆盖三个 draft），判据从「恰好 3 处」改成「至少 1 处」。**期后注记日期**：2026-11-21（该条注记写在 ECR-2611-007 的第 2 条内）。

4. **`c6dec96ae`（2026-11-25，`refactor: rename the Workspace concept to Project (#5206)`）**：99 条改名把 Workspace 概念全量改成 Project。**本线 61 件定制面交集为 0**（`git diff --no-renames --name-status c6dec96ae^..c6dec96ae -- <每个定制件路径>` 全部为空；脚本 `/tmp/20261126-改名路径交集.py` 输出 `与定制面交集: 0`）。**但它打破了本线定制所依赖的上下文**：权限规则装载的路径从 `src/workspace/sessionLifecycle/sessionLifecycleService.ts` 变成 `src/project/sessionLifecycle/sessionLifecycleService.ts`，命中行数仍是 5、构成不变。**本线处置**：ECR-2611-009 第 5 条（2026-11-26 当期记录）确认「权限规则装载路径的目录在 2026-11-26 改名」，`kimicode-ecr-check.py` 的判据未改（因为判据按内容特征串，不按路径）。**期后注记日期**：2026-11-26。

5. **`8c766a6c3`（2026-08-06，`feat(agent-core-v2): add the L3 unit layer and the Feature seam (#2678)`）**：把 plan 域从 `src/agent/plan/` 移到 `src/features/plan/`，26 条改名，本线 6 件 plan 提醒与 2 件 plan 测试换成 `features/` 路径。**本线处置**：ECR 层重打按新路径写回。**台账编号**：无独立条目（发生在 ECR-2608 系列之前）。**本次新发现**：台账未记，《功能域地图》第 2.2 节记了它的 26 条改名。

### 3.3 删件型（承载文件不再存在，4 条）

1. **`b263e80ff`（2026-11-11，`refactor(agent-core-v2): port agent loop runtime core (#4630)`）**：整目录删除 `src/human/eventStore/`（含本线定制 `journal.ts` 的 `toReversed` 改动）与 `test/agent/contextMemory/splice-replay.test.ts`，另删 `test/agent/task/heartbeat-stale.test.ts`、`test/agent/task/ids.test.ts` 等，共 90 条删除路径。本线 2 件定制随文件消失。**本线处置**：ECR-2611-004 第 3 条（2026-11-13 期后注记）「按 4.4 不复活，清单与台账状态同步」；ECR-2608-009 的状态由 `done` 改判为 `partial-dropped`（原因写「上游删除承载文件 `b263e80ff`」）。**期后注记日期**：2026-11-13。

2. **`0325b755d`（2026-10-22，`feat(agent-core-v2): leave Plan mode to the user and review every plan (#4247)`）**：删除 `enter-plan-mode` 工具（三文件 119 行），本线 ECR-2610-005 的实施点之一（`enter-plan-mode.md`）随之消失。**本线处置**：ECR-2610-005 的 2026-10-30 期后注记记「上游本次区间将 enter-plan-mode 工具整体删除，本条实施点 enter-plan-mode.md 随之消失；合并后该文件不存在，其定制无需保留」；ECR-2610-009 第 2 条第 3 项记「删除：`enter-plan-mode.md` 跟随上游删除」。**期后注记日期**：2026-10-30。

3. **`314a6bd96`（2026-11-23，`feat: remove experimental subagent context forking (#5254)`）**：删除 `agent-fork.md` 与 `agent-swarm-fork.md`（另删 `session/subagent/flag.ts`）。**本线从未改过这两件**，所以不构成「打破定制」，属「删件但不影响定制」。**本线处置**：ECR-2611-008 期后注记第 4 条记「`agent-fork.md` 与 `agent-swarm-fork.md` 随 `314a6bd96` 删除（本线从未改过，不复活）；其余 77 件提示词文件一行未动」。**期后注记日期**：2026-11-25。

4. **`1dd557864`（2026-11-06，`feat(kap-server): stream agent conversations as turns and items (#4663)`）**：整包删除 `packages/transcript`（本线 0 件定制在这个包上，但 3 件测试定制件被这一笔改动）。**本线处置**：台账无独立条目（本线没有在该包上的定制）；但这一笔是「`AGENTS.md` 树里没有的条目」的源头（手册 2.1「上游文档不是事实依据」段记的那条，2026-11-11 的 `b263e80ff` 改 `AGENTS.md` 时又把这条加回来）。**本次新发现**：手册 2.1「上游文档不是事实依据」段说「2026-11-26 实测树里没有的条目已消失」，本次复核一致。

### 3.4 改断言方向型（上游把断言改成本线拒绝的行为，2 条）

1. **`11d9fda8e`（2026-11-10，`fix: keep skill catalog visible when Skill tool is disabled (#4799)`）**：在 `packages/agent-core-v2/test/agent/profile/binding.test.ts` 里把 `it('omits the skill listing when global tools disable Skill')` 改成 `it('keeps the skill listing when global tools disable Skill')`，并把 `expect(profile.getSystemPrompt()).not.toContain(skillMarker)` 改成 `.toContain(skillMarker)`（本次读到的差异：`git show --no-renames --format='' 11d9fda8e -- packages/agent-core-v2/test/agent/profile/binding.test.ts` 输出 22 行，第 9 至 19 行是这两处）。**这是一个「文本与承载该文本行为的实现同笔改动」的实例**（维护手册 4.1 第三种形态）：同一笔还改了 `changeNotifierService.ts`（删掉「Skill 工具禁用时不发 skill 变更提醒」那行判据）与 `profile-shared.ts`（新增 `SKILLS_SECTION_INACTIVE_PROSE`）。**本线最初的反应是拒绝**：ECR-2611-003 第 2.4 条把 5 件按「完整拒绝上游 `11d9fda8e` 的行为」搬回本线。**后来用户 2026-11-13 选择跟随**：ECR-2611-005 实施「跟上游改动并中文化」，`changeNotifierService.ts` 与 4 个测试文件交回上游（实测 blob 与 `origin/main` 逐字相同），`profile-shared.ts` 保留中文版 `SKILLS_SECTION_INACTIVE_PROSE` 所以仍是定制件。**期后注记日期**：ECR-2611-003 的 2026-11-13（第 6 条「第 4 条那处拒绝已被用户选择推翻」）与 ECR-2611-005 的 2026-11-13（第 7 条「这是本线第一次把一件定制完全交回上游」）。

2. **`fc3b521b8`（2026-11-02，`chore(agent-core-v2): remove mandatory Edit and Bash sed restrictions (#4609)`）**：上游放松了 `edit.md`、`bash.md`、`write.md` 里的强制限制（删掉「Edit 前必须 Read」与「Bash 禁用 sed」这类句子）。**本线的处置是「上游放松的我们不放松」**：ECR-2610-008 第 2 条第 4 项记「`bash.md` 由 44 行精简为 19 行：删效率准则等段，保留 hook 管道纪律短句与超时/后台段」；ECR-2611-001 第 2 条第 3 项记「`bash.md` 补回 `sed`/`awk` 那一行的中文版（上游 2.5.2 删掉了这一行，本线按『上游放松的我们不放松』保留）」。**期后注记日期**：ECR-2610-008 的 2026-10-31 期后注记（风险 1 成立并已修复），ECR-2611-001 记录于 2026-11-10。

### 3.5 新增用例型（上游新增用例被本线定制打破，3 条）

1. **第 18 轮（`6ced27400`，2026-11-21）**：上游按严格类型校验写的两件测试被本线的 `coerceTypes: true` 打破。`packages/core/test/tool/args.test.ts` 与 `validate.test.ts` 各一处断言，上游写 `validate({ type: 'integer' }, '3')` 期望 `'must be integer'`，本线 `coerceTypes: true` 下同一输入返回 `null`。**本线处置**：ECR-2611-007 第 2 条第 4 项按本线形态改写断言，91 用例全过。**期后注记日期**：2026-11-21。

2. **第 19 轮（`29953c86b`，2026-11-24）**：同一笔打破两件。`toolSelect.e2e.test.ts` 的 `'{"query":42}'` 改为 `'{"query":{"nested":true}}'`；`packages/core/test/llm/settle.test.ts` 的 `'{"city":42}'` 改为 `'{"city":{"nested":true}}'`。**本线处置**：ECR-2611-008 第 2 条第 3 项逐件记了处置与验证日志路径（`/tmp/sync19-toolselect-3.log`、`/tmp/test-core-sync19-2.log`）。**期后注记日期**：2026-11-25。

3. **第 16 轮（`0f7f85a54` 的上游侧，2026-11-12 至 11-13）**：上游新增的 `test/agent/contextMemory/context.test.ts` 用例 `keeps injections appended after the compacted prefix and drops those inside it` 期望 5 条实得 6 条（本线 `COMPACT_USER_MESSAGE_MAX_TOKENS=2`、`HEAD_TOKENS=1` 触发省略标记）。**本线处置**：ECR-2611-004 第 2 条第 4 项按本线形态改为 6 条并补两处结构断言（省略标记 origin、尾残片内容）。**期后注记日期**：2026-11-13。

### 3.6 改行为语义型（上游改了行为，本线必须在两种做法之间选择，5 条）

1. **`0325b755d`（2026-10-22）的 Plan 模式行为反转**：ExitPlanMode 从「auto 模式自动批准」反转成「所有模式人审」。**本线处置**：ECR-2610-007 的 2026-10-30 期后注记记「用户选择行为反转必须跟：本线 `exit-plan-mode.md` 三句改写（第 6/19/20 行旧 auto 自动退出语义改为所有模式人审）加 `permission-mode-auto-enter-reminder.md` 第 4 行改写」。**期后注记日期**：2026-10-30。

2. **`b263e80ff`（2026-11-11）的 `task-wait.md` 改写**：这一笔同时改了 `task-wait.md`（−1/+1 行）。**本线处置**：ECR-2611-004 第 2 条第 2 项记「`task-wait.md` 按用户 2026-11-12 已决定的写法改那一句」。**期后注记日期**：2026-11-13。

3. **`cca9bae3d`（2026-10-30，`chore: sync release 2026-10-30 back to main (#4557)`）的工具描述精简**：28 件定制件被这一笔记动，涉及工具描述与 cron/goal/plan 提醒。**本线处置**：ECR-2610-008 逐件核对（十件工具描述精简），并由 ECR-2611-001 重写为中文表述（一句话只讲一件事）。**期后注记日期**：ECR-2610-008 的 2026-10-31 与 ECR-2611-001 的 2026-11-10。

4. **`b199e3326`（2026-09-03，`feat(agent-core-v2): remind the model of its context budget and point compaction notes at the wire log`）**：上游新增「恢复指针」机制。**本线处置**：ECR-2609-001「恢复指针机制告知面摘除（行为层保留为死能力）」，用户在 2026-09-05 决定「目标不是删除功能，而是让所有模型可见面不再告知该功能存在」。同一事件的后续：`read.md:10` 的 event log 引导句在 ECR-2610-008 的工具描述精简中被上游删除，本线决定跟随删除（ECR-2609-001 的 2026-10-30 期后注记）。**期后注记日期**：2026-10-30 与 2026-10-31。

5. **`1d8381a5b`（2026-10-31，本线自己的合并提交，不是上游事件）**：这一笔把 ECR-2610-005 的 9 件清理整体取成上游版（因为「合并时按方案分组处置、取上游」），导致「提示文本里又出现已禁用工具 AskUserQuestion 的引用」。**本线处置**：ECR-2610-005 的 2026-11-10 期后注记记「逐件比对 HEAD 与 origin/main 的 blob，本条 13 件实施点的清理当前 0 件在位；9 件被合并提交 `1d8381a5b` 整体取成上游版」；随后由 ECR-2611-002 重做（`37a52ec95`，10 文件）。**这一条列入本节的理由**：它不是上游事件，但它是「本线自己的合并动作打破了本线定制」的真实案例，对下一轮同步的教训是——**合并时「取上游」这个动作本身就是风险源**，不只是上游的改动。**期后注记日期**：2026-11-10。

### 3.7 本节统计的核对

19 条事件按形态：改名 5 条、删件 4 条、改断言方向 2 条、新增用例 3 条、改行为语义 5 条。合计 19。其中「本次新发现」（台账无记录）2 条：`bf8e967d5` 与 `8c766a6c3`。其余 17 条都有台账编号与期后注记日期。

**一条必须写明的限制**：这 19 条只覆盖「有台账记录或本次实测发现」的事件。台账是 2026-08 之后建立的（最早条目 ECR-2608-001），而段 1 至段 2（2026-05-22 至 2026-07-12）的 747 笔提交里可能还有其它打破定制的上游事件，**本次未逐笔核对**。判据是：「打破」必须对应本线某件定制的位置或行为发生变化，而本线定制面 61 件里最老的一件（`.gitignore` 的凭证排除段）建立于 2026-08-27（ECR-2608-007），所以段 1 与段 2 期间本线还没有这套定制面，理论上不存在「这些定制被打破」的事件。这个推断成立的前提是「本线定制面从 2026-08 起才有」——本次核实到 `.gitignore` 的上游首笔改动在 2026-06-17（`9a8fea5c8`），但本线在该文件上的定制是 2026-08-27 加进去的（台账 ECR-2608-007 记的实施提交 `bea36cf9f`）。**结论：段 1 至段 2 不存在「打破本线定制」的事件，因为那时定制面尚未建立。**
