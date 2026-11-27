# kimi-code 上游演化路线（2026-05-22 至 2026-11-26）

本文是给用户本人查阅的参考资料，回答三个问题：这条上游线在 188 天里形成了什么形态、每一个阶段的能力增量是什么、哪些提交改变了本线定制的位置。

配套文档：`docs/kimi-code上游功能域地图.md`（28 个成员逐包地图）与 `docs/kimi-code定制与上游耦合分析.md`（61 件定制逐件风险表）。三份的索引册是 `docs/kimi-code上游演化百科索引.md`（问题到章节的对照、术语对照、重取命令、每轮维护三处）。

增量维护记录: 基础采集 2026-11-26(61 件口径, 快照); 2026-11-27 第 25 轮补做了第 21 至 25 轮的增量维护(4.2 事件表补四行、5.3 端点括注), 第 21 至 24 轮未做增量、由本次一并补入。

## 本文的取数口径与复现方式

一切数字取自起草这次分析时当次执行的只读命令。仓库为 `/home/rz/Openwrt Developer/kimi-code`，被分析对象是远程分支 `origin/main`，本地分支不动。

| 用途 | 命令原文 | 口径 |
|---|---|---|
| 上游提交总数 | `git rev-list --count origin/main` | 计数，不涉及改名追踪 |
| 上游全量提交元数据 | `git log --reverse --format='%H\|%P\|%ad\|%s' --date=short origin/main > /tmp/20261126-upstream-commit-index.txt` | 一行一笔；字段为提交、父提交、日期、标题 |
| 上游全量改动面 | `git log --no-renames --numstat --format='C\|%H' origin/main > /tmp/20261126-upstream-numstat.txt` | `--no-renames`（改名记成一删一增，件数按两个路径计）；增删行数取 numstat 的原始两列 |
| tag 清单与日期 | `git for-each-ref --sort=creatordate --format='%(creatordate:short)\|%(refname:short)\|%(objectname:short)\|%(contents:subject)' refs/tags > /tmp/20261126-upstream-tag-list.txt` | 156 行 |
| tag 指向的提交 | `git for-each-ref refs/tags --format='%(refname:short)\|%(objecttype)\|%(objectname)\|%(*objectname)\|%(creatordate:short)'` | 附注 tag（objecttype=tag）取解引用后的 `*objectname`；轻量 tag（objecttype=commit）取 `objectname` |
| 包成员 | `git ls-tree -d --name-only <提交>:packages` 与 `<提交>:apps` | 以树为准，不看磁盘 |
| 包新增与删除 | `git log --no-renames --diff-filter=A --format='A\|%H\|%ad\|%s' --date=short --name-only origin/main -- 'packages/*/package.json' 'apps/*/package.json'` 与同形态的 `--diff-filter=D` | 以 `package.json` 的出现与消失为包成员变化信号 |
| 整目录改名 | `git -c diff.renameLimit=4000 show --diff-filter=R -M --name-status --format='' <提交>` | 默认 renameLimit 在 2088 笔规模下会跳过详尽检查（git 报 `跳过详尽的重命名检查` 警告），必须显式抬高 |
| 定制面 | `git diff --no-renames --name-status 4a9a7b299..HEAD` | 61 行；两点区间，与起草时给的基线一致 |

统计脚本全部存档在 `/tmp/20261126-*.py`，可原样重跑。八个分段各自的提交数、改动件数、增删行数在分段存档后做过加总校验：八段加总为「提交 2088、件 57624、+2911491、−1478689」，与全量一笔算出的同一组数字差值为 0（脚本 `/tmp/20261126-分件数校验.py`）。

一条影响阅读着眼点的口径说明：`--no-renames` 把每一次改名记成「一个路径删除 + 一个路径新增」，所以整目录改名类提交的件数会显著放大。本文凡涉及改名，件数按此口径给；凡涉及「实际有多少个文件被移动」，另给改名记录条数（`R` 状态行数）。

---

## 1 基线

1. 上游提交总数 `2088`。命令 `git rev-list --count origin/main`，输出单行 `2088`。
2. 时间跨度 188 天（首尾都算为 189 天）。首笔 `842e699a643d8a60647bd824d28255c56ad61a42`，`2026-05-22 15:54:50 +0800`，标题 `Kimi For Coding`；末笔 `cb8a623c22aff737082f9fbfc74eafa9cd4b6701`，`2026-11-26 04:05:38 +0800`，标题 `fix(desktop): align SSH host card padding (#5463)`。命令 `git show -s --format='%H%n%ad%n%s' --date=iso 842e699a6` 与同形态对 `cb8a623c2`。天数由脚本 `/tmp/20261126-天数.py` 计算。
3. 根提交唯一。`git log --reverse --format='%H|%P|%ad|%s'` 的全量索引在脚本 `/tmp/20261126-统计提交分布.py` 里被判过：无父提交的提交只有 `842e699a6` 一笔，多父提交（合并提交）`0` 笔。**上游 main 是严格线性历史，没有一个合并提交。** 这一条对判断「某笔改动由谁引入」很重要：上游不用 merge，本线的合并提交全部是本线自己造的。
4. tag 总数 `156`。命令 `git tag -l | wc -l`，输出 `156`。按前缀分：`git tag -l '@moonshot-ai/kimi-code@*' | wc -l` 输出 `121`；`git tag -l 'kimi-code-desktop@*' | wc -l` 输出 `34`；第三条是本线的 `sync-20261112-上游树提交`（`git tag -l | grep 'sync-'` 输出 1 行）。`121 + 34 + 1 = 156`，与实际总数吻合。
5. 当前 `origin/main` 为 `cb8a623c22aff737082f9fbfc74eafa9cd4b6701`，日期 `2026-11-26 04:05:38 +0800`。本线 HEAD `130639d8a9e9a0d8aaabf015b4ea2797ed8d97a0`，`git rev-list --count HEAD..origin/main` 输出 `2`（上游还有两笔未合：`9640d22e8`（2026-11-26 02:57，`fix(desktop): match inline code font size in Markdown headings (#5427)`，改 `packages/app-markdown/src/Markdown.vue` 与新增一个 changeset）与 `cb8a623c2`（2026-11-26 04:05，`fix(desktop): align SSH host card padding (#5463)`，改 `packages/app-components/src/settings/HostsPanel.vue`）。**这两笔都不触及本线 61 件定制面的任何路径**（`git diff --no-renames --name-status` 逐个确认，无一命中）；`git rev-list --count origin/main..HEAD` 输出 `73`（本线自有提交 73 笔）。
6. 全量改动面：`57624` 件，`+2911491` 行，`−1478689` 行。口径见上表（`--no-renames`、numstat 原始两列求和）。按月分布见下一节。

**按月分布**（提交数 / 改动件数 / 新增行 / 删除行，脚本 `/tmp/20261126-改动面汇总.py`）：

| 月份 | 提交数 | 改动件数 | 新增行 | 删除行 |
|---|---|---|---|---|
| 2026-05 | 121 | 2630 | 263484 | 31770 |
| 2026-06 | 425 | 5625 | 303890 | 69468 |
| 2026-07 | 491 | 11752 | 656656 | 203001 |
| 2026-08 | 315 | 10917 | 378605 | 270973 |
| 2026-09 | 276 | 7344 | 240043 | 368786 |
| 2026-10 | 130 | 4437 | 184324 | 124562 |
| 2026-11 | 330 | 14919 | 884489 | 410129 |

读这张表要注意两点。第一，2026-10 只有 130 笔提交，是全年最低，原因是这段时期发布改成独立 release 分支（隔离分支上的改动不计入 main，见第 5 节与第 4 节 `d1c3b048f`）。第二，2026-09 的删除行（368786）超过新增行（240043），是唯一净减的月份，原因是 `bb16383aa`（删除 legacy agent-core v1，877 件、+5295/−195627）与 `1ab19190e`（删注释，1213 件、+396/−22908）都落在这个月。

**提交类型分布**（`824` 个 fix、`563` 个 feat、`175` 个 docs、`161` 个 chore、`154` 个 refactor、`107` 个 ci、`70` 个 test、`18` 个 perf、`5` 个 revert、`4` 个 style、`2` 个 build，另有 5 个标题前缀不规范：`kimi`、`mcp`、`changelog`、`doc`、`delete` 各 1）。口径：取标题冒号前的英文类型词，脚本 `/tmp/20261126-统计提交分布.py`。fix 与 feat 合计 1387 笔，占 2088 的 66.4%。

**scope 分布前 13**（`agent-core-v2` 364、`web` 137、`tui` 131、`kap-server` 107、`changelog` 99、`agent-core` 92、`kimi-code` 63、`cli` 51、`server` 28、`vscode` 27、`kosong` 20、`desktop` 20、`core` 17；无 scope 的 630 笔）。scope 种类共 110 种。这张分布说明一件事：`agent-core-v2` 的单 scope 提交数（364）是第二名的 2.6 倍，引擎是这条线的改动最集中的域。

---

## 2 阶段表

### 划分判据（客观、可复现）

这套判据不用时间等分、不用 tag 数量等分、不用印象。判据只有一条：**每一段的起点是「工作区成员集合发生增减」或「整目录/DI 层结构被重构」的提交**。这类提交有客观标记：`git ls-tree -d` 的成员清单变化，或该笔提交的 `--name-status` 里 `A` 与 `D` 的状态件数异常大、或 `R`（改名）件数异常大。

八个段起点各自的状态分布如下（脚本 `/tmp/20261126-段起点改动分布3.py`，命令形态为 `git -c diff.renameLimit=4000 show --name-status --format='' <提交>` 后统计首字母）：

| 段 | 起点提交 | 日期 | M | D | A | R | 总 | 为什么以它划界 |
|---|---|---|---|---|---|---|---|---|
| 1 | `842e699a6` | 2026-05-22 | — | — | 1131 件（根提交全为新增） | — | 1131 | 仓库起点 |
| 2 | `9a8fea5c8` | 2026-06-17 | 67 | 2 | 494 | — | 563 | 新增 `apps/kimi-web`、`packages/daemon`、`packages/server`、`packages/server-e2e`、`packages/kimi-migration-legacy` 五个成员（成员 9+2 → 13+3） |
| 3 | `ceb158dc5` | 2026-07-12 | 79 | — | 1252 | — | 1331 | 新增 `packages/agent-core-v2`、`packages/kap-server`、`packages/klient`、`packages/minidb` 四个成员（成员 12+4 → 16+4） |
| 4 | `071d56940` | 2026-07-31 | 628 | 2 | 2 | 8 | 640 | 移除 agent-core-v2 的 L0–L7 域分层（`check-domain-layers` 改名 `check-import-boundaries`，8 条改名记录） |
| 5 | `bb16383aa` | 2026-09-07 | 139 | 697 | 17 | 12 | 865 | 整包删除 `packages/agent-core`（成员 16+4 → 15+4） |
| 6 | `1ada329b1` | 2026-10-29 | 7 | 73 | — | — | 80 | 整包删除 `apps/kimi-inspect`（成员 16+4 → 16+3） |
| 7 | `aced52f21` | 2026-11-12 | 267 | 28 | 107 | 99 | 501 | 新增 `packages/core`，把 loop/llm/tool 实现移出 agent-core-v2（成员 14+3 → 15+3）；99 条改名记录 |
| 8 | `5db75e0c2` | 2026-11-19 | 23 | 636 | 2215 | 2 | 2876 | 一次性新增 9 个成员（`apps/desktop` 与 8 个 `app-*`/`vite-preset`），成员 15+3 → 23+4；随后 `8d426de88` 加 `testkit` 到 24+4 |

**逐变化点的成员数（当次 `git ls-tree -d --name-only <提交>:packages` 与 `:apps` 实测，脚本 `/tmp/20261126-每步成员数.py`）**：`842e699a6` 7+2、`3eafa79f3` 8+2、`4603d8ad6` 9+2、`9a8fea5c8` 13+3、`31f902404` 12+3、`210cedb3b` 12+4、`7859b0afe` 13+4、`353c0885e` 12+4、`ceb158dc5` 16+4、`4ec2e7fab` 15+4、`4cffd732c` 14+4、`d1ca65e1d` 14+5、`9b496946d` 14+6、`f441193e1` 14+5、`5ae60fa67` 15+5、`e55608845` 16+5、`1328b3203` 17+5、`541ddd2d8` 17+4、`ae7a6dc6f` 16+4、`bb16383aa` 15+4、`48f5dc974` 16+4、`9188d03c9` 15+4、`cbd754049` 14+4、`ce0834a8f` 15+4、`4a24ae123` 16+4、`1ada329b1` 16+3、`2c52fc1e2` 15+3、`1dd557864` 14+3、`aced52f21` 15+3、`5db75e0c2` 23+4、`8d426de88` 24+4。

这张清单是成员数字的唯一权威来源。**它与上表各段「成员 X+Y → M+N」的对应关系要逐个说明，因为段边界不等于段内终点**：

- 段 2 起点：`9a8fea5c8^` 实测 9+2 → `9a8fea5c8` 13+3。
- 段 3 起点：`ceb158dc5^` 实测 12+4 → `ceb158dc5` 16+4；段 3 **末尾**的 `e55608845` 再加 `tree-sitter-bash` 到 16+5，所以段 3 结束时是 16+5，段 4 起点 `071d56940^` 也是 16+5（当次实测）。
- 段 4 起点 `071d56940` 不是包成员变化点（它的 640 件里只有 2 件新增、2 件删除，都是 `.d.mts` 与配置文件），成员维持 16+5。
- 段 5 起点：`bb16383aa^` 16+4 → `bb16383aa` 15+4。注意从 16+5 变成 16+4 发生在段 4 内的 `541ddd2d8`（删 `apps/kimi-web`）。
- 段 6 起点：`1ada329b1^` 16+4 → `1ada329b1` 16+3。
- 段 7 起点：`aced52f21^` 14+3 → `aced52f21` 15+3。
- 段 8 起点：`5db75e0c2` 从 15+3 → 23+4；同段 `8d426de88` 到 24+4。

**为什么不用「相邻 tag 之间的空窗」当判据**：实测过一遍，见第 5 节。tag 间隔从 0 天到 7 天都有（`2026-05` 至 `2026-11` 的正式版相邻间隔分布是 0 天 18 次、1 天 36 次、2 天 12 次、3 天 3 次、4 天 6 次、5 天 3 次、6 天 1 次、7 天 1 次），没有哪个空窗能切出「一段一个能力增量」。而结构事件有明确语义，且每段内部的能力增量可以被一句话概括。

### 阶段表

| 段 | 阶段名（自带内容） | 起止正式版 tag | 起止日期 | 提交数 | 改动件数 | 新增行 | 删除行 | 该阶段能力增量 |
|---|---|---|---|---|---|---|---|---|
| 1 | 单进程 CLI 成型期：工具集、权限策略、Goal 与定时任务、ACP 适配 | `0.2.0` → `0.16.0` | 2026-05-22 至 2026-06-17 | 359 | 5630 | 374427 | 60980 | 从只有 TUI 的单体应用发展为「工具集 + 权限策略 + Goal 自主目标 + cron + ACP 适配 + vis 回放」的功能面 |
| 2 | Web 端与守护进程网关期：`apps/kimi-web`、`packages/server`、pi-tui 引入 | `0.17.0` → `0.23.6` | 2026-06-17 至 2026-07-12 | 388 | 4891 | 293143 | 70481 | 新增浏览器端与守护进程网关（`apps/kimi-web` 1223 件、`packages/server` 320 件），并把 `@moonshot-ai/pi-tui` 以 vendored fork 形式引入（`7859b0afe`，209 件） |
| 3 | agent-core-v2 引擎与 kap-server 实施期：DI×Scope 重构、kosong 架构、Workspace 域 | `0.24.0` → `0.31.0` | 2026-07-12 至 2026-07-31 | 278 | 8706 | 551004 | 166087 | 新引擎 v2 与 kap-server 以实验开关引入（`ceb158dc5` 1331 件），随后 tool 域收拢到 `src/tool`、model wire 层按 kosong 重建、Workspace 域与 agent-profile 注册表建立 |
| 4 | L3 单元层与 Feature seam 期：领域容器化、注释清零、goal/cron/tower 成 feature | `0.31.1` → `0.41.0` | 2026-07-31 至 2026-09-07 | 400 | 13664 | 463249 | 340633 | 引擎从分层架构改成「unit + Feature seam」，agent 域改 model-as-container，goal/cron/interaction 变成独立 feature，human 层吸收并替换 agent loop（`485594f65` 520 件） |
| 5 | 删除 v1 引擎与协议域收拢期：`agent-core`/`protocol`/`acp-adapter` 移除、remote-control 引入 | `0.42.0` → `2.1.1` | 2026-09-07 至 2026-10-29 | 311 | 8784 | 305060 | 396307 | v1 引擎整包删除（`bb16383aa` 877 件、净删 190332 行），`packages/protocol` 收进 agent-core-v2，`packages/remote-control` 与 `packages/product`、`packages/session-import` 新增 |
| 6 | 独立 release 分支发布期：canary 通道、Plan 模式改人审、remote environment、删除 kosong 与 kimi-inspect | 无 CLI 正式版（12 个 canary） | 2026-10-29 至 2026-11-12 | 134 | 6239 | 248206 | 267949 | 发布改由隔离 release 分支产出（`d1c3b048f`）；canary 通道（`979304401` → `84a392e9c` 改名）；Plan 模式改成「离开 Plan 由用户决定、每份计划人审」（`0325b755d` 17 件定制）；remote environment 一期（SSH/Docker，`5f3ab5fac` 8 件定制）；`kosong` 与 `kimi-inspect` 移除 |
| 7 | DI-free core 抽取期：loop/llm/tool 独立成包 | 无 CLI 正式版（2 个 canary） | 2026-11-12 至 2026-11-19 | 46 | 3213 | 93765 | 105962 | `packages/core` 抽出，loop、llm、tool 三块实现与它们的测试从 agent-core-v2 迁出（`aced52f21`，99 条改名、11 件定制命中）；JS/TS 注释全面禁止（`d1fe15f7f` 927 件） |
| 8 | 桌面端并入与 E2E 分片期：code-app 桌面端、跨面 E2E、Workspace 改名 Project、worktree 服务 | 无 CLI 正式版（14 个 canary，含桌面 9 个） | 2026-11-19 至 2026-11-26 | 172 | 6497 | 582637 | 70290 | code-app 桌面端整体并入（`5db75e0c2` 2878 件，其中 2215 件新增），跨面 E2E 套件引入（`8d22a9ba3`、`3f514458d`），Workspace 概念全量改名 Project（`c6dec96ae` 99 条改名），Git worktree 服务新增（`8286e8f62` 85 个用例），PR 测试面收窄到 diff 波及的包（`fab15d5bd`） |

**段 4 的日期须注明一处**：表里「起止日期」按段内首末提交算是 2026-07-31 至 2026-09-07，但段内最后一个 CLI 正式版 tag 是 `0.41.0`（2026-09-04，序号 1418）。`0.41.0` 之后还有 7 笔提交才到段 4 的末笔，所以表中「起止正式版 tag」写 `0.31.1` → `0.41.0`，「起止日期」写日期区间，两者不一致是正常的。

**段 5 起点的成员变化与本线的关系**：`bb16383aa` 删除的 `packages/agent-core` 不是本线定制件所在域（本线 61 件里 0 件在 `packages/agent-core`），但它改动了 `packages/agent-core-v2/test/features/plan/plan.test.ts`（本线定制件之一）。这条在第 4 节逐件确认过。

**段 6 没有 CLI 正式版 tag 的原因**：这一段的 12 个 tag 全部是 canary（`2.4.1-canary` 到 `2.6.0-canary`），正式版 tag（`2.4.1`、`2.5.0` 等 20 个）全部落在 `release/*` 分支，不在主链。这是第 5 节要展开的发布形态变化。

---

## 3 各阶段的重要提交清单

### 判据与分档（先写清，再列清单）

重要档的判定用四条客观判据，任一命中即入档。四条判据全部可复现：

1. 判据一「包结构」：该笔提交使 `packages/*` 或 `apps/*` 的成员集合发生增减，或使 agent-core-v2 的整目录改名/整体移出。数据源是 `/tmp/20261126-包成员变化输出.txt` 的成员变化点，加上三条整目录级事件（`c6dec96ae`、`8286e8f62`、`fab15d5bd` 中的目录改名与 CI 脚本）。
2. 判据二「交集 ≥ 10 件」：该笔提交与本线 61 件定制面的交集件数不少于 10。口径为 `--no-renames`；交集判定按路径精确匹配。
3. 判据三「验证面」：该笔提交改动了 `.github/workflows/` 下任一文件、`scripts/select-vitest-targets*`、`scripts/release-trigger*`、`scripts/vitest-l0-gate*`、`scripts/vitest-smoke-reporter*` 之一。
4. 判据四「最近改动」：该笔提交是某一件定制件在上游的最后一次改动（用于风险表，不重复计入第 3 节清单）。

判据一与判据二命中的提交合称「一级」，它们改变的是包结构或模型可见文本的行为面，是本线同步时最需要先看的一批。只命中判据三的称「二级」，它们改的是上游自己的验证配置，与本线定制面没有路径交集，但会影响「本线跑什么测试」的判定。

数量：一级 41 笔，二级 48 笔，合计 89 笔。分段存档计数为段 1 十一笔、段 2 十一笔、段 3 十一笔、段 4 七笔、段 5 十五笔、段 6 五笔、段 7 四笔、段 8 二十五笔（脚本 `/tmp/20261126-重要分两级.py` 输出 `重要档分段: {1: 11, 2: 11, 3: 11, 4: 7, 5: 15, 6: 5, 7: 4, 8: 25}`、`一级分段: {1: 3, 2: 5, 3: 9, 4: 5, 5: 8, 6: 5, 7: 1, 8: 5}`）。一级与二级的清单分别落在 `/tmp/20261126-一级重要清单.txt`（41 行）与 `/tmp/20261126-二级重要清单.txt`（48 行）。

**二级清单不是「可以略过」的意思**：它改的是上游自己的验证配置（workflow、测试选择脚本、分片逻辑），与本线定制面没有路径交集。但**它决定「本线跑什么测试」**。举三个对下一轮同步有直接影响的：`ae1bf43c7`（2026-07-13，把测试拆成 5 个并行分片）、`d1c3b048f`（2026-10-14，发布改隔离分支，并新增 `scripts/release-trigger.mjs`）、`fab15d5bd`（2026-11-25，PR 只跑 diff 波及的包）。这三笔的语义变化在 4.3 节展开。

下面按段列。每条格式为：判据命中 + 提交 + 日期 + 标题 + 关联的本线定制件（用 `acv2:src/`、`acv2:test/`、`core:`、`app:`、`doc:` 作路径缩写，完整路径见 `docs/kimi-code定制与上游耦合分析.md` 的逐件表）。

### 段 1（2026-05-22 至 2026-06-17）一级三笔

1. `842e699a6`，2026-05-22，`Kimi For Coding`。判据：包结构（根提交，建立 `apps/kimi-code`、`apps/vis`、`packages/agent-core`、`packages/kaos`、`packages/kosong`、`packages/migration-legacy`、`packages/node-sdk`、`packages/oauth`、`packages/telemetry`，`git ls-tree -d --name-only 842e699a6:packages` 得 7 项、`:apps` 得 2 项），另命中验证面（建立 6 个 workflow 与 `vitest.config.ts`）。关联定制件 2 件：`.gitignore`、`apps/kimi-code/package.json`。
2. `3eafa79f3`，2026-06-03，`feat(acp): implement ACP server with session lifecycle, tool streaming, and IDE integration (#368)`。判据：包结构（新增 `packages/acp-adapter`，成员 7 + 2 → 8 + 2）。关联定制件 1 件：`apps/kimi-code/package.json`。
3. `4603d8ad6`，2026-06-10，`feat(protocol): extract shared protocol package from agent-core (#612)`。判据：包结构（新增 `packages/protocol`，成员 8 + 2 → 9 + 2）。关联定制件 0 件。

### 段 2（2026-06-17 至 2026-07-12）一级五笔

1. `9a8fea5c8`，2026-06-17，`feat(web): introduce Kimi web app and daemon gateway (#625)`。判据：包结构（一次新增五个成员：`apps/kimi-web`、`packages/daemon`、`packages/kimi-migration-legacy`、`packages/server-e2e`、`packages/server`，成员 8 + 2 → 13 + 3），另命中验证面（改 `_native-build.yml`、`ci.yml`、`pkg-pr-new.yml`）。本笔件数 563（新增 494、修改 67、删除 2）。关联定制件 2 件：`.gitignore`、`apps/kimi-code/package.json`。
2. `31f902404`，2026-06-17，`chore(daemon): remove unused daemon package and stale references (#852)`。判据：包结构（删除 `packages/daemon`，成员 13 + 3 → 12 + 3）。关联定制件 1 件：`.gitignore`。
3. `210cedb3b`，2026-06-30，`chore: add KCD client for test (#1230)`。判据：包结构（新增 `apps/kimi-desktop`，成员 12 + 3 → 12 + 4），另命中验证面（改 `desktop-build.yml`、`release.yml`）。关联定制件 0 件。
4. `7859b0afe`，2026-07-01，`feat(kimi-code): vendor @moonshot-ai/pi-tui (#1254)`。判据：包结构（新增 `packages/pi-tui`，成员 12 + 4 → 13 + 4；该笔 209 件、+27075/−235）。关联定制件 1 件：`apps/kimi-code/package.json`。
5. `353c0885e`，2026-07-06，`chore: remove unused kimi-migration-legacy package (#1415)`。判据：包结构（删除 `packages/kimi-migration-legacy`，成员 13 + 4 → 12 + 4）。关联定制件 0 件。

### 段 3（2026-07-12 至 2026-07-31）一级九笔

1. `ceb158dc5`，2026-07-12，`feat(v2): land agent-core-v2 engine and kap-server behind experimental flag (#1441)`。判据：包结构（一次新增四个成员：`packages/agent-core-v2`、`packages/kap-server`、`packages/klient`、`packages/minidb`，成员 12 + 4 → 16 + 4），同时命中交集 15 件。本笔 1331 件、+224766/−659，是全线上游第二大的单笔（仅次于 `5db75e0c2` 的 2878 件）。关联定制件 15 件：`.gitignore`、`apps/kimi-code/package.json`，以及 `acv2:src/agent/contextMemory/compaction-summary-prefix.md`、`acv2:src/agent/contextMemory/compactionHandoff.ts`、`acv2:src/agent/fullCompaction/compaction-instruction.md`、`acv2:src/agent/fullCompaction/fullCompactionService.ts`、`acv2:src/agent/permissionMode/injection/permission-mode-auto-enter-reminder.md`、`acv2:src/app/agentProfileCatalog/profile-shared.ts`、`acv2:src/session/agentLifecycle/profile/profiles.ts`、`acv2:test/agent/contextMemory/context.test.ts`、`acv2:test/agent/contextMemory/contextTranscript.test.ts`、`acv2:test/agent/fullCompaction/fullCompaction.test.ts`、`acv2:test/agent/profile/binding.test.ts`、`acv2:test/agent/toolSelect/toolSelect.e2e.test.ts`、`acv2:test/harness/snapshots.ts`。**这 15 件里 13 件是在这一笔里被新创建的**（状态为 `A`），即本线后来定制的文件全部产自这一笔。
2. `4ec2e7fab`，2026-07-13，`feat(server): default to kap-server and remove the v1 server package (#1617)`。判据：包结构（删除 `packages/server`，成员 16 + 4 → 15 + 4）。本笔 223 件、+2679/−37151。关联定制件 1 件：`apps/kimi-code/package.json`。
3. `4cffd732c`，2026-07-16，`feat(klient): contract-driven facade with http/ipc/memory transports (#1768)`。判据：包结构（删除 `packages/server-e2e`，成员 15 + 4 → 14 + 4）。本笔 171 件、+12746/−11845（其中 `packages/klient` 面 −3036 行是整包重写）。关联定制件 0 件。
4. `d1ca65e1d`，2026-07-16，`feat(vscode): migrate extension to Node SDK (#1769)`。判据：包结构（新增 `apps/vscode`，成员 14 + 4 → 14 + 5），另命中验证面（改 `ci.yml` 与 `vitest.config.ts`）。本笔 240 件、+37502/−706。关联定制件 1 件：`.gitignore`。
5. `9b496946d`，2026-07-17，`feat(kimi-inspect): add kap-server web inspector with dev-only /api/v1/debug RPC surface (#1806)`。判据：包结构（新增 `apps/kimi-inspect`，成员 14 + 5 → 14 + 6）。关联定制件 1 件：`apps/kimi-code/package.json`。
6. `f441193e1`，2026-07-17，`chore: remove kimi-desktop app and desktop release pipeline (#1849)`。判据：包结构（删除 `apps/kimi-desktop`，成员 14 + 6 → 14 + 5），另命中验证面（改 `desktop-build.yml`、`release.yml`）。关联定制件 0 件。
7. `5ae60fa67`，2026-07-20，`feat(transcript): add unified transcript layer, drop the /api/v2 RPC surface (#1888)`。判据：包结构（新增 `packages/transcript`，成员 14 + 5 → 15 + 5）。本笔 150 件、+12441/−5476。关联定制件 1 件：`acv2:test/tool/tool.test.ts`。
8. `bf8e967d5`，2026-07-26，`refactor(agent-core-v2): register tools as scoped services (#2196)`。判据：交集 15 件。这一笔把 agent-core-v2 的工具从三个分散位置（`src/os/backends/node-local/tools/`、`src/app/edit/tools/`、`src/app/web/tools/`、`src/agent/media/tools/`、`src/session/cron/tools/`、`src/agent/task/tools/`、`src/agent/goal/tools/`、`src/app/auth/webSearch/tools/`、`src/session/subagent/tools/`）统一移到 `src/agent/tools/<工具名>/` 与 `src/features/<feature>/tools/<工具名>/`。本笔 370 件、+9887/−9117，其中改名记录见第 4 节。关联定制件 15 件，全部是路径迁移（`acv2:tools/*` 下的 12 件 md 与 `bashTool.ts`、`acv2:test/agent/toolSelect/toolSelect.e2e.test.ts`、`acv2:test/tool/tool.test.ts`）。
9. `e55608845`，2026-07-28，`feat(tree-sitter-bash): add a pure-TypeScript bash parser and an agent-core-v2 bashParser service (#2016)`。判据：包结构（新增 `packages/tree-sitter-bash`，成员 15 + 5 → 16 + 5）。本笔 36 件。关联定制件 0 件。

**段 3 的一笔需要单独说明**：`bf8e967d5` 的 15 件命名迁移是这一段的真正分界。它之后，agent-core-v2 的工具描述文件有了稳定的目录形态（`agent/tools/<名>/<名>.md` 与 `features/<名>/tools/<名>/<名>.md`），此后所有对本线工具描述定制件的上游改动都按这个形态发生，直到段 8 的 `c6dec96ae` 才再次搬动（`features/skill/workspace/` → `features/skill/project/`）。这条规律是《定制与上游耦合分析》里风险排序的依据之一。

### 段 4（2026-07-31 至 2026-09-07）一级五笔

1. `1328b3203`，2026-08-04，`feat(acp): add experimental agent-core-v2 ACP server (kimi acp-v2) (#2571)`。判据：包结构（新增 `packages/acp-server`，成员 16 + 5 → 17 + 5）。本笔 115 件、+10737/−123。关联定制件 2 件：`apps/kimi-code/package.json`、`acv2:test/agent/profile/binding.test.ts`。
2. `541ddd2d8`，2026-08-05，`chore(web): replace apps/kimi-web with the code-app web bundle (#2599)`。判据：包结构（删除 `apps/kimi-web`，成员 17 + 5 → 17 + 4），另命中验证面（改 `_native-build.yml`、`ci.yml`、`pkg-pr-new.yml`）。本笔 843 件、+9921/−68292，是段 4 删除行最多的一笔。关联定制件 2 件：`.gitignore`、`apps/kimi-code/package.json`。
3. `8c766a6c3`，2026-08-06，`feat(agent-core-v2): add the L3 unit layer and the Feature seam (#2678)`。判据：交集 15 件。本笔 487 件、+13730/−9635。这一笔把 plan 域从 `src/agent/plan/` 移到 `src/features/plan/`，于是 6 件 plan 提醒与 1 件测试文件（`acv2:test/features/plan/injection/planModeInjection.test.ts`、`acv2:test/features/plan/plan.test.ts`）落到 `features/` 下。关联定制件 15 件：`acv2:src/agent/fullCompaction/fullCompactionService.ts`、`acv2:src/app/agentProfileCatalog/profile-shared.ts`、6 件 `acv2:src/features/plan/injection/plan-mode-*.md`、`acv2:test/agent/contextMemory/contextTranscript.test.ts`、`acv2:test/agent/fullCompaction/fullCompaction.test.ts`、`acv2:test/agent/profile/binding.test.ts`、`acv2:test/app/agentProfileCatalog/profile-shared.test.ts`、`acv2:test/features/plan/injection/planModeInjection.test.ts`、`acv2:test/features/plan/plan.test.ts`、`acv2:test/tool/tool.test.ts`。
4. `1ab19190e`，2026-08-18，`refactor(agent-core-v2): strip comments from agent-core-v2, kap-server, and transcript (#3010)`。判据：交集 13 件。本笔 1213 件、+396/−22908——件数极大而几乎全是删注释。关联定制件 13 件，其中 12 件只有删除行、无新增行（`compactionHandoff.ts` −11、`fullCompactionService.ts` −20、`bashTool.ts` −42、`profile-shared.ts` −30、`profiles.ts` −11，以及 7 件测试文件各删若干行）。这一笔之后，agent-core-v2 全部 `.ts` 文件不再有注释，这也是后续每轮本线定制件发生冲突时经常落在「同一行位置」的原因。
5. `ae7a6dc6f`，2026-09-01，`refactor(acp): remove the legacy acp-adapter package (#3434)`。判据：包结构（删除 `packages/acp-adapter`，成员 16 + 4 → 15 + 4）。本笔 82 件、+139/−16359。关联定制件 1 件：`apps/kimi-code/package.json`。

### 段 5（2026-09-07 至 2026-10-29）一级八笔

1. `bb16383aa`，2026-09-07，`refactor: remove the legacy agent-core v1 package (#3542)`。判据：包结构（删除 `packages/agent-core`，成员 15 + 4 → 14 + 4）。本笔 877 件、+5295/−195627，净删 190332 行，是全线单笔删除行最多的一笔。关联定制件 1 件：`acv2:test/features/plan/plan.test.ts`（这次改动是删掉该文件里引用 v1 引擎的 139 行、新增 17 行）。
2. `48f5dc974`，2026-09-07，`feat(kap-server): add remote-control runtime toggle API (#3594)`。判据：包结构（新增 `packages/remote-control`，成员 14 + 4 → 15 + 4；后续 `1461` 系列再变动，见下）。本笔 26 件、+2645/−1892。关联定制件 1 件：`apps/kimi-code/package.json`。
3. `9188d03c9`，2026-09-08，`refactor(protocol): remove package and relocate wire types into agent-core-v2 (#3646)`。判据：包结构（删除 `packages/protocol`，成员 15 + 4 → 14 + 4）。本笔 135 件、+967/−11091。关联定制件 0 件。
4. `cbd754049`，2026-10-12，`chore: remove unused kaos package and MCP kaos executor option (#4184)`。判据：包结构（删除 `packages/kaos`，成员 14 + 4 → 14 + 4 中的 `packages` 部分由 14 变 13，`apps` 不变）。本笔 67 件、+41/−9873。关联定制件 0 件。
5. `ce0834a8f`，2026-10-20，`feat: share session rating rules across CLI and server (#4272)`。判据：包结构（新增 `packages/product`，成员 13 + 4 → 14 + 4）。本笔 104 件、+8662/−5451。关联定制件 2 件：`apps/kimi-code/package.json`、`acv2:test/agent/contextMemory/context.test.ts`。
6. `0325b755d`，2026-10-22，`feat(agent-core-v2): leave Plan mode to the user and review every plan (#4247)`。判据：交集 17 件——这是全线与本线定制面交集件数最多的一笔。本笔 80 件、+979/−790。它同时删除了 `enter-plan-mode` 工具（三文件 119 行），并把 ExitPlanMode 的行为从「auto 模式自动批准」反转成「所有模式人审」。关联定制件 17 件，全部在 `acv2:src/features/plan/injection/`、`acv2:src/agent/permissionMode/injection/`、`acv2:src/session/agentLifecycle/profile/profiles.ts`、`acv2:src/app/agentProfileCatalog/profile-shared.ts` 与对应测试。
7. `4a24ae123`，2026-10-26，`feat: import Claude Code and Codex sessions (#4342)`。判据：包结构（新增 `packages/session-import`，成员 14 + 4 → 15 + 4）。本笔 48 件、+6154/−6。关联定制件 1 件：`apps/kimi-code/package.json`。
8. `b12d13e53`，2026-10-28，`refactor(agent-core-v2): port the agent-core llm core into human/llm (#4352)`。判据：交集 11 件。本笔 455 件、+17100/−11204。关联定制件 11 件：`acv2:src/agent/contextMemory/compactionHandoff.ts`、`acv2:src/agent/fullCompaction/fullCompactionService.ts`、`acv2:test/agent/contextMemory/context.test.ts`、`acv2:test/agent/contextMemory/contextTranscript.test.ts`、`acv2:test/agent/fullCompaction/fullCompaction.test.ts`、`acv2:test/agent/profile/binding.test.ts`、`acv2:test/agent/toolSelect/toolSelect.e2e.test.ts`、`acv2:test/features/plan/plan.test.ts`、`acv2:test/harness/snapshots.ts`、`acv2:test/mcpCore/stubs.ts`、`acv2:test/tool/tool.test.ts`。

### 段 6（2026-10-29 至 2026-11-12）一级五笔

1. `1ada329b1`，2026-10-29，`chore: remove kimi-inspect (#4514)`。判据：包结构（删除 `apps/kimi-inspect`，成员 16 + 4 → 16 + 3）。本笔 80 件、+20/−14121。关联定制件 0 件。
2. `cca9bae3d`，2026-10-30，`chore: sync release 2026-10-30 back to main (#4557)`。判据：交集 28 件——**这是全线与本线定制面交集件数最多的一笔**（第二名是 `0325b755d` 的 17 件）。本笔 65 件、+851/−750，平均每件 +13/−12 行，**这是一笔纯回同步（release 分支合回 main 的那一笔）**，它的改动面恰好落在本线的工具描述与 cron/goal/plan 提醒文件上。关联定制件 28 件，逐件清单见《定制与上游耦合分析》第 1 节的逐件表。
3. `2c52fc1e2`，2026-11-02，`refactor: remove standalone kosong package (#4599)`。判据：包结构（删除 `packages/kosong`，成员 15 + 3 → 14 + 3）。本笔 125 件、+615/−38138。关联定制件 0 件。
4. `1dd557864`，2026-11-06，`feat(kap-server): stream agent conversations as turns and items (#4663)`。判据：包结构（删除 `packages/transcript`，成员 14 + 3 → 13 + 3）。本笔 121 件、+6310/−18781。关联定制件 3 件：`acv2:test/features/plan/plan.test.ts`、`acv2:test/harness/snapshots.ts`、`acv2:test/tool/tool.test.ts`。
5. `b263e80ff`，2026-11-11，`refactor(agent-core-v2): port agent loop runtime core (#4630)`。判据：交集 13 件。本笔 487 件、+29740/−41622，整目录删除 `src/human/eventStore/`（含 `journal.ts`）与 `src/agent/loop/machine/`，并删除多个测试文件（`test/agent/contextMemory/splice-replay.test.ts`、`test/agent/task/heartbeat-stale.test.ts`、`test/agent/task/ids.test.ts` 等）。`git show --no-renames --diff-filter=D --name-only --format='%H %ad %s' --date=short b263e80ff` 输出 92 行（第 1 行标题、第 2 行空行、其余 90 行是删除路径）。关联定制件 13 件。

### 段 7（2026-11-12 至 2026-11-19）一级一笔

1. `aced52f21`，2026-11-12，`refactor(core): extract loop, llm, and tool into a DI-free package (#4820)`。判据：包结构（新增 `packages/core`，成员 15 + 3 → 16 + 3），同时命中交集 11 件，另有 99 条改名记录（见第 4 节）。本笔 600 件、+25657/−26314。关联定制件 11 件：`acv2:src/agent/contextMemory/compactionHandoff.ts`、`acv2:src/agent/fullCompaction/fullCompactionService.ts`、`acv2:test/agent/contextMemory/context.test.ts`、`acv2:test/agent/fullCompaction/fullCompaction.test.ts`、`acv2:test/agent/loop/journal.test.ts`、`acv2:test/agent/profile/binding.test.ts`、`acv2:test/agent/toolSelect/toolSelect.e2e.test.ts`、`acv2:test/features/plan/plan.test.ts`、`acv2:test/harness/snapshots.ts`、`acv2:test/tool/tool.test.ts`、`core:test/llm/settle.test.ts`（这一件在本笔里是新增，即本线后来定制的 `settle.test.ts` 产自这一笔）。

**这一笔是本线定制位置最多的一次移动**：本线 `packages/core/src/tool/args.ts`（当时叫 `args-validator.ts`）的实现从 `packages/agent-core-v2/src/tool/args-validator.ts` 移到 `packages/core/src/tool/args-validator.ts`。台账 ECR-2610-002 的期后注记（2026-11-13）记录了这个过程，2026-11-18 的 `a656ab627` 再把 `args-validator.ts` 合并成 `args.ts`。

### 段 8（2026-11-19 至 2026-11-26）一级五笔

1. `5db75e0c2`，2026-11-19，`chore: merge the code-app desktop migration into main (#5079)`。判据：包结构（一次新增 9 个成员：`apps/desktop` 与 `packages/app-client`、`app-components`、`app-composer`、`app-core`、`app-i18n`、`app-markdown`、`app-ui`、`vite-preset`，成员 23 + 4 → 24 + 4），另命中验证面（改 `_native-build.yml`、`ci.yml`、`desktop-build.yml`、`desktop-ci.yml`、`release.yml`、`oxlint-config.json`、`oxlint-ratchet.json`、`vitest.config.ts`）。**这是全线最大的一笔**：2878 件、+380300/−10836，其中 2215 件是新增文件（`git -c diff.renameLimit=4000 show --name-status --format='' 5db75e0c2` 的状态分布为 `M 23 / A 2215 / R 2 / D 636`）。关联定制件 2 件：`.gitignore`、`apps/kimi-code/package.json`。
2. `8d426de88`，2026-11-18（提交日期早于同段其它提交，因为它在 `5db75e0c2` 之前进入历史），`test: add a shared model testkit and KAP scenario suite (#5078)`。判据：包结构（新增 `packages/testkit`，成员 23 + 4 → 24 + 4 中的 `packages` 部分由 23 变 24），另命中验证面（改 `ci.yml`、`vitest.config.ts`）。本笔 75 件、+7797/−2。关联定制件 0 件。
3. `c6dec96ae`，2026-11-25，`refactor: rename the Workspace concept to Project (#5206)`。判据：包结构（整目录改名，99 条改名记录，见第 4 节）。本笔 320 件（`--no-renames` 口径）、+27964/−27947，净 +17 行——这是改名类提交的典型特征：按改名统计是 99 条路径移动，按 `--no-renames` 计是 198 个路径的删除加新增。关联定制件 0 件（逐件核对见第 4 节）。
4. `fab15d5bd`，2026-11-25，`ci: run only the vitest packages a pull request reaches (#5430)`。判据：包结构（新增测试选择脚本 `scripts/select-vitest-targets.mjs`），另命中验证面（改 `ci.yml`）。本笔 4 件、+295/−4。关联定制件 0 件。**这一笔的意义不在件数，在语义：PR 上的测试从「跑全部 5 个分片」改成「按 diff 波及的工作区依赖图选包」**，详见 4.3 与《功能域地图》第 3 节。
5. `8286e8f62`，2026-11-25，`feat(agent-core-v2): add Git worktree service, session presence, and SDK APIs (#5292)`。判据：包结构（新增 `src/app/worktree/` 与 `src/app/sessionPresence/` 两个域，外加 `packages/pi-tui/src/components/editor.ts` 改动）。本笔 41 件、+4335/−57。关联定制件 0 件。新增用例口径见下。

**`8286e8f62` 的用例数须单独核定**：起草时的初稿线索说「新增约 92 个用例」。本次实测两种口径：

- 按 `git show --unified=0 8286e8f62` 的 `+` 行统计 `it(`/`test(`（宽松口径，会误命中正则字面量）得 91 行，其中 4 行在 `packages/agent-core-v2/src/app/worktree/worktreeName.ts` 里，那 4 行是 `/[/\\]/.test(name)` 这类正则调用，不是用例。剔除后得 87 行。
- 按文件实际形态核对：`git show origin/main:packages/agent-core-v2/test/app/worktree/worktreeService.test.ts` 全文 1563 行，行首 `it(` 65 行（其中 `it.each(` 1 处，展开后用例数大于 1），`describe(` 12 个。加上 `packages/node-sdk/test/sdk-rpc-client-v2.test.ts` 6 行、`packages/agent-core-v2/test/agent/environmentBinding/environmentBindingService.test.ts` 5 行、`packages/node-sdk/test/list-sessions.test.ts` 3 行、`packages/agent-core-v2/test/app/projectSessions/projectSessionsService.test.ts` 2 行、`packages/pi-tui/test/editor-history-keybindings.test.ts` 2 行、`packages/agent-core-v2/test/app/sessionExport/sessionExport.test.ts` 1 行、`packages/agent-core-v2/test/project/sessionLifecycle/sessionLifecycleService.test.ts` 1 行，合计 85 个 `it(` 行。
- **结论**：线索「约 92 个用例」与实测接近但不精确。按 `it(`/`test(` 行计是 85 行（口径：`it.each` 尚未展开为逐用例；若把 `it.each` 的 1 处按它参数表里的行数展开，实际用例数会更多）。线索数字的来源可能是把 `worktreeService.test.ts` 的 65 行 `it(` 与全部新增文件相加时的另一种算法；本次不采用「92」这个数，改为「85 个 `it(`/`test(` 行，其中 65 行在 `worktreeService.test.ts`」。

---

## 4 架构级事件清单

### 4.1 判定与口径

「架构级事件」的判据是三条之一：第一，`packages/*` 或 `apps/*` 的顶层成员集合发生增减；第二，agent-core-v2（或 `packages/core`）内部的源码整目录改名，改名记录不少于 5 条；第三，构建/验证体系变更，即 `.github/workflows/` 的验证面语义发生改变（不是单纯调参数）。

第三条要排除一类假事件：**web dist 哈希改名**。实测发现，`--diff-filter=R` 在 2026-08 至 2026-11 期间的多次 `chore: sync web dist from code-app` 提交里各有 62 至 64 条改名记录，全部落在 `apps/kimi-code/dist-web/` 下（打包产物的文件名带内容哈希，重新打包即改名）。例如 `bd0d4de3f`（2026-10-30，`chore: sync web dist from code-app (#4542)`）63 条改名全部是 `apps/kimi-code/dist-web` 面，`725194d7e`（2026-11-09）64 条同理。脚本 `/tmp/20261126-改名前缀分布.py` 的输出证明了这一点。**这类改名不是架构事件，本文不列入**；它们不触及本线任何一件定制（逐件核对 `git diff --no-renames --name-status <提交>^..<提交> -- <定制件路径>` 全部为空）。

改名记录数排名（`>= 5 条` 的提交共 85 笔，脚本 `/tmp/20261126-改名提交排行.py`）里，真实源码移动只有下列几笔：`c6dec96ae` 99 条（Workspace→Project）、`aced52f21` 99 条（loop/llm/tool 迁出）、`bf8e967d5` 58 条（工具注册改为 scoped services）、`b12d13e53` 46 条（llm core 迁入 human/llm）、`485594f65` 41 条、`9a715820c` 41 条、`fc0f275dd` 30 条、`6dd4fd336` 29 条、`8c766a6c3` 26 条、`4cffd732c` 24 条、`01dd63207` 17 条、`4ec2e7fab` 16 条、`071d56940` 8 条、`a656ab627` 6 条。其余 70 余笔全部是 web dist 哈希改名。

### 4.2 事件表

表中「影响本线定制件数」一列的口径:对 61 件定制路径逐个跑 `git diff --no-renames --name-status <提交>^..<提交> -- <路径>`,输出非空即计 1。改名事件按源路径与目标路径两侧都匹配(改名既不落在定制路径上、也不把定制路径移走时,结果为 0)。**2026-11-27 增量补入的段 8 末四行按 65 件口径计数**(61 件口径的固化清单见《耦合分析》表 1.1 至 1.4, 新事件不重算旧口径)。

| 段 | 提交 | 日期 | 旧路径/旧形态 | 新路径/新形态 | 本线定制件数 | 改动件数 |
|---|---|---|---|---|---|---|
| 1 | `3eafa79f3` | 2026-06-03 | 无 `packages/acp-adapter` | 新增 `packages/acp-adapter` | 1 | 85 |
| 1 | `4603d8ad6` | 2026-06-10 | 无 `packages/protocol` | 新增 `packages/protocol` | 0 | 75 |
| 2 | `9a8fea5c8` | 2026-06-17 | 无 web 端与网关 | 新增 `apps/kimi-web`、`packages/daemon`、`packages/kimi-migration-legacy`、`packages/server-e2e`、`packages/server` | 2 | 563 |
| 2 | `31f902404` | 2026-06-17 | `packages/daemon` | 删除 | 1 | 8 |
| 2 | `210cedb3b` | 2026-06-30 | 无 `apps/kimi-desktop` | 新增 | 0 | 27 |
| 2 | `7859b0afe` | 2026-07-01 | 无 `packages/pi-tui` | 新增（vendored fork） | 1 | 209 |
| 2 | `353c0885e` | 2026-07-06 | `packages/kimi-migration-legacy` | 删除 | 0 | 5 |
| 3 | `ceb158dc5` | 2026-07-12 | 无 v2 引擎 | 新增 `packages/agent-core-v2`、`packages/kap-server`、`packages/klient`、`packages/minidb` | 15 | 1331 |
| 3 | `4ec2e7fab` | 2026-07-13 | `packages/server` | 删除 | 1 | 223 |
| 3 | `4cffd732c` | 2026-07-16 | `packages/server-e2e`；`packages/klient` 旧内部形态 | 删除 `server-e2e`；`klient` 重写为 facade（24 条改名） | 0 | 171 |
| 3 | `d1ca65e1d` | 2026-07-16 | 无 `apps/vscode` | 新增 | 1 | 240 |
| 3 | `9b496946d` | 2026-07-17 | 无 `apps/kimi-inspect` | 新增 | 1 | 42 |
| 3 | `f441193e1` | 2026-07-17 | `apps/kimi-desktop` | 删除 | 0 | 20 |
| 3 | `5ae60fa67` | 2026-07-20 | 无 `packages/transcript` | 新增 | 1 | 150 |
| 3 | `bf8e967d5` | 2026-07-26 | 工具分散在 `src/os/backends/node-local/tools/`、`src/app/edit/tools/`、`src/app/web/tools/`、`src/agent/media/tools/`、`src/session/cron/tools/`、`src/session/subagent/tools/`、`src/agent/goal/tools/`、`src/agent/plan/tools/`、`src/agent/task/tools/`、`src/agent/swarm/tools/`、`src/agent/questionTools/tools/`、`src/session/todo/tools/`、`src/app/auth/webSearch/tools/`、`src/agent/skill/tools/`、`src/agent/toolSelect/tools/` | 统一到 `src/agent/tools/<工具名>/` 与 `src/features/<feature>/tools/`（58 条改名） | 15 | 370 |
| 3 | `e55608845` | 2026-07-28 | 无 `packages/tree-sitter-bash` | 新增 | 0 | 49 |
| 4 | `1328b3203` | 2026-08-04 | 无 `packages/acp-server` | 新增 | 2 | 115 |
| 4 | `541ddd2d8` | 2026-08-05 | `apps/kimi-web` 与 `packages/server` 等 web 栈 | 换成 `apps/kimi-code/dist-web`（code-app 产物） | 2 | 843 |
| 4 | `8c766a6c3` | 2026-08-06 | plan 域在 `src/agent/plan/` | 迁入 `src/features/plan/`（26 条改名） | 15 | 487 |
| 4 | `9a715820c` | 2026-08-23 | cron/todo/interaction 在 `src/agent/tools/` 与 `src/session/` | 迁入 `src/features/cron/`、`src/features/todo/`、`src/features/interaction/`，goal 迁入 `src/agent/goal/`（41 条改名） | 6 | 141 |
| 4 | `fc0f275dd` | 2026-08-20 | goal 工具在 `src/agent/tools/goal/` | 迁入 `src/features/goal/`（30 条改名） | 5 | 79 |
| 4 | `ae7a6dc6f` | 2026-09-01 | `packages/acp-adapter` | 删除 | 1 | 82 |
| 5 | `bb16383aa` | 2026-09-07 | `packages/agent-core` | 删除（877 件、−195627 行） | 1 | 877 |
| 5 | `48f5dc974` | 2026-09-07 | 无 `packages/remote-control` | 新增 | 1 | 26 |
| 5 | `9188d03c9` | 2026-09-08 | `packages/protocol` | 删除（wire 类型移入 agent-core-v2） | 0 | 135 |
| 5 | `cbd754049` | 2026-10-12 | `packages/kaos` | 删除 | 0 | 67 |
| 5 | `ce0834a8f` | 2026-10-20 | 无 `packages/product` | 新增 | 2 | 104 |
| 5 | `4a24ae123` | 2026-10-26 | 无 `packages/session-import` | 新增 | 1 | 48 |
| 6 | `1ada329b1` | 2026-10-29 | `apps/kimi-inspect` | 删除 | 0 | 80 |
| 6 | `2c52fc1e2` | 2026-11-02 | `packages/kosong` | 删除（−38138 行） | 0 | 125 |
| 6 | `1dd557864` | 2026-11-06 | `packages/transcript` | 删除 | 3 | 121 |
| 7 | `aced52f21` | 2026-11-12 | loop/llm/tool 在 `packages/agent-core-v2/src/` | 迁入 `packages/core/src/`（99 条改名，全部是 `packages/agent-core-v2/src` 面） | 11 | 600 |
| 7 | `1909` 系列提交 `a656ab627` | 2026-11-18 | `packages/core/src/tool/runtime/<5 件>`；`args-validator.ts` | 压平回 `packages/core/src/tool/` 顶层；`args-validator.ts` 并入 `args.ts`（6 条改名） | 1 | 29 |
| 8 | `5db75e0c2` | 2026-11-19 | 桌面端在外部仓库 `code-app` | 并入本仓：新增 `apps/desktop` 与 8 个 `packages/app-*`/`vite-preset`（2878 件、+380300/−10836，其中 2215 件新增、636 件删除） | 2 | 2878 |
| 8 | `8d426de88` | 2026-11-18 | 无 `packages/testkit` | 新增 | 0 | 75 |
| 8 | `c6dec96ae` | 2026-11-25 | Workspace 概念：`src/app/workspace/`、`src/app/workspaceAliases/`、`src/app/workspaceSessions/`、`src/features/skill/workspace/`、`src/workspace/`（含其下 8 个子目录）、`src/session/workspaceInfo/` | Project 概念：`src/app/project/`、`src/app/projectAliases/`、`src/app/projectSessions/`、`src/features/skill/project/`、`src/project/`、`src/session/projectInfo/`（99 条改名：73 条 src、26 条 test） | 0 | 320（`--no-renames`）/ 221（改名口径） |
| 8 | `8286e8f62` | 2026-11-25 | 无 worktree 域 | 新增 `src/app/worktree/`（8 文件）、`src/app/sessionPresence/`（2 文件）、`src/persistence/backends/node-fs/processLiveness.ts` | 0 | 41 |
| 8 | `fab15d5bd` | 2026-11-25 | PR 上跑全部 5 个 vitest 分片 | 按 diff 波及的工作区依赖图选包,分片数按选中用例数算(`scripts/select-vitest-targets.mjs` 184 行) | 0 | 4 |
| 8 | `1e1ceb608` | 2026-11-25 | `test/mcpCore/fixtures/` 八份 `.mjs` 与旧 `stubs.ts` 形态 | 假 MCP 服务端实现迁 `packages/testkit/src/fixtures/mcp.ts`,`stubs.ts` 整件重写(279 行, `fileURLToPath` 零命中) | 1 | 42 |
| 8 | `c9ab89472` | 2026-11-26 | `packages/agent-core-v2/src/llm-adapter/`(28 件) | 整目录迁走: 8 删、20 改名分流到 `src/provider-catalog/`、`src/session/tokenCounting/`、`src/wire/`、`src/agent/loop/` | 5 | 258 |
| 8 | `488dbc119` | 2026-11-26 | `e2e-smoke.yml`、`scripts/protected-smoke.*`、`scripts/vitest-l0-gate.mjs`、`tests/protected.yaml`、`tests/quarantine.yaml` 等七件 | 删除(L0、smoke 与 quarantine 门停用后下线) | 1 | 40 |
| 8 | `1c9310de1` | 2026-11-27 | icon registry 在 `packages/app-client/src` | 下移到 `packages/app-ui/src`(app-client 面向 app-ui 重组的代表笔, 同期 `apps/desktop/e2e` 迁 `tests/e2e/`) | 0 | 277 |

### 4.3 三类事件的详细说明

**第一类：包新增与删除（31 个成员变化点提交）**。成员数从「7 + 2」长到「24 + 4」。13 个包被删除（`daemon`、`kimi-migration-legacy`、`server`、`server-e2e`、`kimi-desktop`、`kimi-web`、`acp-adapter`、`agent-core`、`protocol`、`kaos`、`kimi-inspect`、`kosong`、`transcript`），其中 `kimi-migration-legacy` 与桌面端以新的包名（`migration-legacy`、`apps/desktop`）回归。31 个变化点提交的完整清单（`grep` 自 `/tmp/20261126-包成员变化输出.txt`，脚本 `/tmp/20261126-成员变化点2.py`）：`842e699a6`、`3eafa79f3`、`4603d8ad6`、`9a8fea5c8`、`31f902404`、`210cedb3b`、`7859b0afe`、`353c0885e`、`ceb158dc5`、`4ec2e7fab`、`4cffd732c`、`d1ca65e1d`、`9b496946d`、`f441193e1`、`5ae60fa67`、`e55608845`、`1328b3203`、`541ddd2d8`、`ae7a6dc6f`、`bb16383aa`、`48f5dc974`、`9188d03c9`、`cbd754049`、`ce0834a8f`、`4a24ae123`、`1ada329b1`、`2c52fc1e2`、`1dd557864`、`aced52f21`、`5db75e0c2`、`8d426de88`。完整的新增与删除时点见《功能域地图》的第 4 节。

**第二类：源码整目录改名**。四笔最关键的：

1. `bf8e967d5`（2026-07-26）：把 29 个工具（含各自的 `.md` 描述与 `.ts` 实现）从 14 个分散目录统一到 `src/agent/tools/<名>/` 与 `src/features/<名>/tools/`。改名 58 条。**这一笔与本线定制面交集 15 件**（逐件跑 `git diff --no-renames --name-status bf8e967d5^..bf8e967d5 -- <定制件路径>` 确认）：`src/agent/tools/` 下的 11 件 md 与 `bashTool.ts`、`src/features/` 下 1 件、2 件测试文件。2026-11-26 的 61 件定制里，落在它划定的这两类路径上的共 27 件（`src/agent/tools/` 13 件、`src/features/` 14 件，脚本 `/tmp/20261126-工具描述件数.py`）。
2. `8c766a6c3`（2026-08-06）：plan 域 26 条改名，`src/agent/plan/injection/*.md` → `src/features/plan/injection/*.md`。本线 6 件 plan 提醒的路径由此确定。
3. `aced52f21`（2026-11-12）：99 条改名把 loop、llm、tool 的实现移到 `packages/core/src/`，并把 `args-validator.ts` 一起移走（本线 `coerceTypes` 定制随之换地址，见台账 ECR-2610-002 与 ECR-2611-006）。
4. `c6dec96ae`（2026-11-25）：99 条改名把 Workspace 概念全量改成 Project。**逐件核对结论：这一笔与本线 61 件定制面交集为 0**（脚本 `/tmp/20261126-改名路径交集.py` 输出 `与定制面交集: 0`，触及的 320 个路径中没有一个是定制件路径）。但它改动了本线定制件所依赖的上下文：`sessionLifecycleService.ts` 从 `src/workspace/sessionLifecycle/` 移到 `src/project/sessionLifecycle/`（台账 ECR-2611-009 第 5 条记有实测），本线 `acv2:src/session/agentLifecycle/profile/profiles.ts` 与 `acv2:test/session/agentLifecycle/profile/profiles.test.ts` 不在 `src/workspace/` 下，因此未受影响。

**第三类：构建与验证体系变更**。三笔：

1. `769` 系列提交 `ae1bf43c7`（2026-07-13，`ci: split test job into 5 parallel vitest shards (#1618)`）：测试从单 job 拆成 5 个并行分片。这是后续 `fab15d5bd` 的前置条件。
2. `d1c3b048f`（2026-10-14，`ci: publish core releases from isolated release branches (#4217)`）：发布改成隔离 release 分支。这是 2026-10-14 起「正式版 tag 不落在 main 上」的原因（见第 5 节）。它同时新增 `scripts/release-trigger.mjs` 与其测试。
3. `fab15d5bd`（2026-11-25，`ci: run only the vitest packages a pull request reaches (#5430)`）：PR 上只跑 diff 沿工作区依赖图波及的包。判据原文（当次读到的差异）：「Pull requests run only the packages their diff reaches through the workspace dependency graph, on as many shards as that needs; shards left over stop here before installing. Pushes and manual runs test everything」。**对本线的直接影响**：本线如果在 PR 形态下验证，这条规则会因本线定制改动集中在 `packages/agent-core-v2` 而只跑该包与它的依赖者（`apps/kimi-code`、`packages/kap-server` 等），`packages/core` 与 `packages/pi-tui` 的测试可能不被选中——这两个包恰好有本线定制（`packages/core/src/tool/args.ts` 与 3 件 core 测试）。这是下一轮同步时要额外注意的验证面收缩。

---

## 5 发布节奏

### 5.1 tag 的七类形态与计数

先给结论：156 个 tag 分七类。分类口径与计数（脚本 `/tmp/20261126-发布节奏明细.py`、`/tmp/20261126-tag解引用定位.py`）：

| 类别 | 数量 | 判据 |
|---|---|---|
| CLI 正式版，落在 `origin/main` 主链 | 81 | 名前缀 `@moonshot-ai/kimi-code@`、不含 `canary`、解引用后的提交在 `git log origin/main` 的索引内 |
| CLI 正式版，不在主链 | 20 | 同上但提交不在主链 |
| CLI canary，落在主链 | 20 | 名字含 `canary` |
| 桌面 canary，落在主链 | 9 | 前缀 `kimi-code-desktop@`、含 `canary`且提交在主链 |
| 桌面 canary，不在主链 | 20 | 同上但不在主链 |
| 桌面正式版，不在主链 | 5 | 前缀 `kimi-code-desktop@`、不含 `canary`、提交不在主链 |
| 本线 tag（`sync-20261112-上游树提交`） | 1 | 前缀 `sync-` |
| 合计 | 156 | 与 `git tag -l \| wc -l` 输出 `156` 吻合 |

**「不在主链」怎么判定**：tag 解引用后的目标提交不在 `origin/main` 的祖先链上。测量方法：把 `git for-each-ref refs/tags --format='%(refname:short)\|%(objecttype)\|%(objectname)\|%(*objectname)\|%(creatordate:short)'` 的 156 行读入，附注 tag（`objecttype=tag`，共 101 个）取 `%(*objectname)`，轻量 tag（`objecttype=commit`，共 55 个）取 `%(objectname)`，再到 `git log --reverse origin/main` 的 2088 行索引里比对。

**20 个 CLI 正式版不在主链，全部集中在 2026-10-14 之后**：`2.2.0`（2026-10-14）、`2.3.0`、`2.3.1`、`2.3.2`、`2.3.3`、`2.4.0`、`2.4.1`、`2.5.0`、`2.5.1`、`2.5.2`、`2.5.3`、`2.6.0`、`2.6.1`、`2.6.2`、`2.6.3`、`2.7.0`、`2.7.1`、`2.7.2`、`2.7.3`、`2.8.0`。其中最早的一个 `2.2.0`（`472192c34c1efad89a369870eff0da0b708ce9bb`）的分叉点是 `c69bd6c5a`（2026-10-13 17:40，`feat(kap-server): add remote control device management (#4169)`）；该分支有 4 笔 main 没有、main 有 441 笔该分支没有（`git rev-list --count origin/main..472192c34c1e` 输出 `4`、`git rev-list --count 472192c34c1e..origin/main` 输出 `441`）。

**这一变化的原因**：`d1c3b048f`（2026-10-14，`ci: publish core releases from isolated release branches (#4217)`）把发布改成隔离 release 分支产出，tag 打在 release 分支的合并提交上，再由 `chore: sync release ... back to main` 这类提交把内容回同步到 main。所以 2026-10-14 起，「正式版 tag 在 main 上」这件事不再成立，必须用 `git branch -r --contains <tag 提交>` 确认它属于哪个分支。

**为什么桌面 tag 全部不在主链**：`kimi-code-desktop@` 的 34 个 tag 里 5 个正式版（`1.4.0`、`1.4.1`、`1.4.2`、`1.4.3`、`1.5.0`）与 20 个 canary 全部不在主链，只有 9 个 canary 在主链。桌面端 2026-11-19 才随 `5db75e0c2` 并入本仓，它的发布流水线独立（`desktop-build.yml`），tag 打在桌面发布提交上而不是 main 上。**这条对本线的实际意义**：桌面端的 tag 不能用来判断「本线基底该跟到哪个版本」；CLI 的版本号才是本线 `apps/kimi-code/package.json` 的对齐依据（台账 ECR-2608-005）。

### 5.2 CLI 发布节奏的变化趋势

**按版本段**（脚本 `/tmp/20261126-发布分段位置.py`）：

| 版本段 | tag 数 | 覆盖天数 | 每 tag 平均间隔 |
|---|---|---|---|
| `0.2.0` 至 `0.23.6`（2026-05-26 至 2026-07-12） | 44 | 47 | 1.09 天 |
| `0.24.0` 至 `0.41.0`（2026-07-14 至 2026-09-04） | 29 | 52 | 1.86 天 |
| `0.42.0` 至 `2.1.1`（2026-09-09 至 2026-09-24） | 8 | 15 | 2.14 天 |

**逐月 CLI 正式版计数**（含不在主链的，脚本 `/tmp/20261126-发布节奏明细.py`）：

| 月份 | CLI 正式版数 |
|---|---|
| 2026-05 | 5 |
| 2026-06 | 26 |
| 2026-07 | 27 |
| 2026-08 | 12 |
| 2026-09 | 11 |
| 2026-10 | 7 |
| 2026-11 | 13 |

**逐月 tag 明细**（含 canary 与桌面）：

| 月份 | CLI 正式（主链） | CLI canary（主链） | CLI 正式（不在主链） | 桌面 canary（主链） | 桌面 canary（不在主链） | 桌面正式（不在主链） | 本线 |
|---|---|---|---|---|---|---|---|
| 2026-05 | 5 | 0 | 0 | 0 | 0 | 0 | 0 |
| 2026-06 | 26 | 0 | 0 | 0 | 0 | 0 | 0 |
| 2026-07 | 27 | 0 | 0 | 0 | 0 | 0 | 0 |
| 2026-08 | 12 | 0 | 0 | 0 | 0 | 0 | 0 |
| 2026-09 | 11 | 0 | 0 | 0 | 0 | 0 | 0 |
| 2026-10 | 0 | 2 | 7 | 0 | 0 | 0 | 0 |
| 2026-11 | 0 | 18 | 13 | 9 | 20 | 5 | 1 |

**读出的三条趋势**：

1. 早期（2026-05 至 2026-07）是「一天一版」形态，间隔 0 天（同日发两版，如 `0.2.0`→`0.3.0`、`0.7.0`→`0.8.0`）出现 18 次。81 个主链正式版之间的 80 个相邻间隔，平均值是 1.51 天、19.85 笔提交（脚本输出 `平均天数: 1.5125`、`平均提交数: 19.85`）。
2. 中期（2026-08 起）间隔拉长：`0.35.0` 距上一版 6 天，`0.39.0` 距 `0.38.0` 7 天，`0.42.0` 与 `0.43.0` 各 5 天。这与段 4、段 5 的重构密度有关（段 4 是 400 笔提交、13664 件改动，段 5 是 311 笔、8784 件）。
3. 2026-10-14 之后主链不再出正式版：20 个不在主链的 CLI 正式版 tag 从 `2.2.0` 起全部在 release 分支（按本条首句的措辞「主链正式版 tag」实际为 0 个）。2026-09-25 至 2026-11-26 之间，主链上的 CLI 正式版 tag 数为 **0**（脚本输出「2026-09-24 至 2026-11-26 的主链 CLI 正式版 tag 数: 0」）。同期 20 个不在主链的正式版覆盖 `2.2.0` 至 `2.8.0`。

### 5.3 对本线同步的含义

本线的同步基点是「上游 main 的某个提交」,不是 tag。台账各轮条目记的同步(截至 2026-11-26 采集时为 15 轮,此后逐轮增加, 轮次清单以台账为准, 维护手册不记轮次表; 此后各轮端点见台账当轮条目: `7f7171709`、`132b91e41`、`d5263af02`、`e1ff93808`、`cc10b4bb7`),其上游端点(`6595955b3`、`4b044926e`、`75550c568`、`676e4d822`、`961927739`、`ed215c61c`、`f9ca33376`、`f28c51c01`、`a2afdbc7d`、`7490d07d3`、`f407c52e3`、`8d939f7dc`、`83e4dde93`、`48cdb62be`、`90c3ca6b0`)加上最初建立 `rz-custom` 的起点提交 `243f34832`,共 16 个提交,在主线上的序号经本次实测依次为 1298、1301、1305、1322、1337、1408、1420、1654、1758、1849、1870、1886、1966、2035、2086 与 1286(脚本 `/tmp/20261126-基点补充.py` 逐条输出)。注意 `1d8381a5b`(2026-10-31 的 2.4.1 合并)不在 `origin/main` 主链上——本次在 2088 行索引中搜不到这个前缀(脚本 `/tmp/20261126-关键提交序号.py` 输出 `1d8381a5b 未找到`)。原因是那一笔发生在旧历史形态下(本线 2026-11-11 换历史前的 merge 形态),`1d8381a5b` 是本线自己的合并提交,从来不是上游提交。手册与台账里引用它时一直是「本线合并提交」,与本节所说的「上游不在主链的提交」不是同一个概念,两者不要混淆。

**tag 与同步基点的关系**：tag 只覆盖到主链的 `2.1.1`（2026-09-24），`2.2.0` 之后所有正式版不在主链。因此从 2026-10 起判断「上游走到哪一版」，只能用 `git show origin/main:apps/kimi-code/package.json` 的版本行，或看 `chore: sync release ... back to main` 类提交的标题。2026-11-26 实测 `origin/main` 的版本行是 `2.8.0`（`4d21e4d4d`（2026-11-25，`chore: back-sync release/2026-11-25 to main (#5432)`）把版本行从 `2.7.3` 改成 `2.8.0`）。

---

## 附录：第 3 节二级清单（48 笔，按段与主线序号）

本节是第 3 节二级清单的明细表。放在文末的理由：这 48 笔对「本线定制件的位置与行为」没有直接影响，只影响「本线跑什么测试」，把它们插进第 3 节正文会让重要提交清单被截断。

这 48 笔全部命中判据三「验证面」，其中 `4567ffcf5`（序号 1907）与 `3f514458d`（序号 1963）两笔还命中交集（3 件与 2 件）。表格的「涉及文件」列取 `git log --no-renames --numstat` 里该提交改到的 workflow / vitest 脚本文件名（去重，不含 `.github/` 与 `scripts/` 前缀）。

| 段 | 序号 | 提交 | 日期 | 标题 | 交件 | 涉及文件 |
|---|---|---|---|---|---|---|
| 1 | 9 | `67f8a2d60` | 2026-05-25 | `ci: Update manual-native-bundle.yml (#19)` | 0 | `manual-native-bundle.yml`、`native-bundle.yml` |
| 1 | 21 | `a200a297a` | 2026-05-26 | `feat(kimi-code): add /connect command with bundled model catalog (#30)` | 1 | `_native-build.yml`、`release.yml` |
| 1 | 56 | `8b5065c08` | 2026-05-27 | `ci: add pkg.pr.new previews (#95)` | 0 | `pkg-pr-new.yml` |
| 1 | 89 | `3c18987c0` | 2026-05-29 | `ci(release): sync Nix pnpmDeps hash during release PR generation (#184)` | 0 | `release.yml` |
| 1 | 92 | `c2bd60fce` | 2026-05-29 | `ci(release): reorder Nix installation before setup-node (#188)` | 0 | `release.yml` |
| 1 | 97 | `8de720434` | 2026-05-29 | `chore: add docs to pnpm-workspace (#196)` | 0 | `docs-deploy.yml` |
| 1 | 123 | `817ad1fe9` | 2026-06-01 | `chore(flake): simplify nix build and add ci validation (#257)` | 0 | `nix-build.yml`、`release.yml` |
| 1 | 205 | `0bffadb4b` | 2026-06-04 | `ci: deploy docs only on release to keep docs in sync with published versions (#425)` | 0 | `docs-deploy.yml`、`release.yml` |
| 2 | 482 | `b51e13538` | 2026-06-26 | `ci: run unit tests on windows (#1037)` | 0 | `ci.yml` |
| 2 | 483 | `36cbdb29c` | 2026-06-26 | `ci: bump windows test timeout to 30s (#1123)` | 0 | `ci.yml` |
| 2 | 500 | `278984dee` | 2026-06-26 | `ci: disable windows test job (#1144)` | 0 | `ci.yml` |
| 2 | 543 | `e207f52f5` | 2026-06-30 | `ci(kimi-desktop): strip Developer ID prefix from CSC_NAME (#1235)` | 0 | `desktop-build.yml` |
| 2 | 614 | `68ad68621` | 2026-07-03 | `fix(pi-tui): stop scrollback duplication from viewport rewinds (#1353)` | 0 | `ci.yml` |
| 2 | 717 | `7ce3c2dc3` | 2026-07-10 | `fix(ci): pin npm to 11.x in release workflow (#1526)` | 0 | `release.yml` |
| 3 | 769 | `ae1bf43c7` | 2026-07-13 | `ci: split test job into 5 parallel vitest shards (#1618)` | 0 | `ci.yml` |
| 3 | 895 | `a76d54bd8` | 2026-07-17 | `chore(ci): remove the VSIX package audit job (#1823)` | 0 | `ci.yml` |
| 4 | 1170 | `7475c2e2e` | 2026-08-14 | `feat(vscode): switch the extension to the v2 engine with a rollback switch (#2916)` | 0 | `ci.yml` |
| 4 | 1335 | `44b40e685` | 2026-08-28 | `ci: add VS Code extension publish workflow (#3332)` | 0 | `vscode-publish.yml` |
| 5 | 1552 | `95d4a9d04` | 2026-09-17 | `ci: sign Windows CLI binaries with Azure Artifact Signing (#3858)` | 0 | `_native-build.yml`、`manual-native-bundle.yml`、`release.yml` |
| 5 | 1655 | `d1c3b048f` | 2026-10-14 | `ci: publish core releases from isolated release branches (#4217)` | 0 | `ci.yml`、`release-trigger.mjs`、`release-trigger.test.mjs`、`release.yml`、`vscode-publish.yml` |
| 5 | 1686 | `4c5d7d5e2` | 2026-10-22 | `chore: upgrade to TypeScript 7 (native compiler) (#4329)` | 0 | `ci.yml` |
| 5 | 1716 | `979304401` | 2026-10-27 | `feat: add independent dev release channel (#4425)` | 0 | `_native-build.yml`、`ci.yml`、`dev-release.yml` |
| 5 | 1730 | `84a392e9c` | 2026-10-28 | `feat: rename the dev release channel to canary (#4490)` | 0 | `canary-release.yml`、`ci.yml`、`dev-release.yml` |
| 5 | 1733 | `ebe14e111` | 2026-10-29 | `ci: derive canary base from changesets (#4504)` | 0 | `canary-release.yml` |
| 5 | 1736 | `f695b1f99` | 2026-10-29 | `ci: publish canary versions to npm by default (#4512)` | 0 | `canary-release.yml` |
| 7 | 1891 | `6819b036c` | 2026-11-16 | `ci: run Nix builds for release branches (#4821)` | 0 | `nix-build.yml` |
| 7 | 1900 | `d1fe15f7f` | 2026-11-17 | `chore: reject comments in JS/TS code and remove existing ones (#5019)` | 0 | `ci.yml` |
| 7 | 1907 | `4567ffcf5` | 2026-11-18 | `chore: enforce explicit lint rules as errors and freeze existing findings (#5023)` | 3 | `ci.yml` |
| 8 | 1921 | `374466c66` | 2026-11-19 | `fix(desktop): only guard nightly for Desktop version PRs (#5084)` | 0 | `ci.yml`、`desktop-build.yml` |
| 8 | 1924 | `2eb3e87c6` | 2026-11-19 | `ci: use fixed product names for release titles (#5088)` | 0 | `canary-release.yml`、`desktop-build.yml`、`release.yml` |
| 8 | 1926 | `71db6b7d3` | 2026-11-19 | `feat: align Desktop Canary versions with CLI (#5089)` | 0 | `ci.yml`、`desktop-build.yml` |
| 8 | 1928 | `08c5413f7` | 2026-11-19 | `ci: fix desktop release workflow permissions (#5092)` | 0 | `release.yml` |
| 8 | 1942 | `094771711` | 2026-11-19 | `ci: check pull requests for new code duplication (#5148)` | 0 | `ci.yml` |
| 8 | 1955 | `89d92177c` | 2026-11-20 | `fix(kap-server): allow HTTPS images in CSP (#5185)` | 0 | `ci.yml` |
| 8 | 1963 | `3f514458d` | 2026-11-20 | `test: add layered QA gates for smoke, protocol recovery and history (#5138)` | 2 | `ci.yml`、`desktop-e2e.yml`、`e2e-smoke.yml`、`layered-qa.yml`、`mutation.yml`、`vitest-l0-gate.mjs`、`vitest-smoke-reporter.mjs` |
| 8 | 1988 | `2601b49c3` | 2026-11-22 | `ci: stop reporting cancelled desktop e2e runs as failures (#5264)` | 0 | `desktop-e2e.yml` |
| 8 | 2005 | `8d22a9ba3` | 2026-11-23 | `test: add a cross-surface end-to-end suite and run its first scenario on the TUI (#5304)` | 0 | `ci.yml`、`e2e.yml` |
| 8 | 2007 | `367ceb3fc` | 2026-11-23 | `ci: temporarily pause previous e2e gates (#5309)` | 0 | `ci.yml`、`desktop-e2e.yml`、`e2e-smoke.yml`、`layered-qa.yml` |
| 8 | 2008 | `2fd22d546` | 2026-11-23 | `test(e2e): run the end-to-end scenarios over ACP (#5311)` | 0 | `e2e.yml` |
| 8 | 2010 | `e0a50e870` | 2026-11-23 | `test(e2e): run the end-to-end scenarios on Desktop (#5320)` | 0 | `e2e.yml` |
| 8 | 2011 | `d22ffe88f` | 2026-11-23 | `test(e2e): run the end-to-end scenarios on the Web interface (#5323)` | 0 | `e2e.yml` |
| 8 | 2012 | `c3c52fc96` | 2026-11-24 | `ci(release): avoid duplicate pnpm cache writes in joint releases (#5277)` | 0 | `_native-build.yml`、`ci.yml`、`desktop-build.yml`、`release-trigger.mjs`、`release-trigger.test.mjs`、`release.yml` |
| 8 | 2035 | `48cdb62be` | 2026-11-24 | `test(e2e): name each step in Chinese and keep what the product showed after it (#5371)` | 0 | `e2e.yml` |
| 8 | 2051 | `59312fded` | 2026-11-24 | `build: keep server declarations out of engine sources (#5400)` | 0 | `ci.yml` |
| 8 | 2058 | `ed2c7241f` | 2026-11-25 | `ci: run E2E on demand and cut per-push runner load (#5410)` | 0 | `ci.yml`、`e2e.yml`、`nix-build.yml` |
| 8 | 2062 | `029555ac6` | 2026-11-25 | `test(e2e): run the TUI in node-pty, resize windows, and use the user's default config (#5380)` | 0 | `e2e.yml` |
| 8 | 2063 | `c1c835d74` | 2026-11-25 | `test(e2e): run on Windows, add session verbs and terminal and editor profiles, and migrate the first P0 journeys (#5423)` | 0 | `e2e.yml` |
| 8 | 2078 | `d983b22ff` | 2026-11-25 | `ci: restore the built CLI reconnect regression (#5441)` | 0 | `ci.yml` |

**这 48 笔里对本线最有意义的三笔**（判据：改的是「测试怎么跑」而不是「某个 workflow 的参数」）：

1. `ae1bf43c7`（2026-07-13）：测试拆 5 分片，是 `fab15d5bd` 的前置。
2. `d1c3b048f`（2026-10-14）：发布改隔离分支；同时新增 `scripts/release-trigger.mjs`（本线台账 ECR-2611-009 第 2.3 条记过它，因为回同步提交会带着它一起改）。
3. `fab15d5bd`（2026-11-25）：这一笔在一级清单里（判据一「包结构」命中，它新增了 `scripts/select-vitest-targets.mjs`），所以不重复列在本表；它的语义变化见 4.3 节。

其余 44 笔的语义都是「某个 workflow 加了步骤 / 改了超时 / 换了 runner / 调了权限」，对本线同步的影响只在「本线跑什么命令」这一层，不影响定制件的位置或行为。（48 笔里已列出 3 笔有语义意义的，另 1 笔 `fab15d5bd` 属一级清单，故为 48 − 3 − 1 = 44。）
