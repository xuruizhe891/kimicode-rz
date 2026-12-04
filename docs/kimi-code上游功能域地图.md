# kimi-code 上游功能域地图（截至 2026-11-26）

本文回答四个问题：当前工作区有哪些成员、每个域一句话职责、每个域是什么时候出现的、各域被重构与移动的历史、各域现在的活跃度。

配套文档：`docs/kimi-code上游演化路线.md`（阶段划分与重要提交清单）与 `docs/kimi-code定制与上游耦合分析.md`（61 件定制逐件风险表）。三份共用同一套分段（八段）与同一套取数口径，定义见《上游演化路线》第 2 节与本文第 3.1 节。三份的索引册是 `docs/kimi-code上游演化百科索引.md`。

## 1 当前工作区成员表

### 1.1 权威来源与口径

包清单以 `git ls-tree -d --name-only HEAD:packages` 与 `HEAD:apps` 为准，不看磁盘 `ls`。当次实测：`packages` 24 行、`apps` 4 行，合计 28 个顶层成员。

```sh
git ls-tree -d --name-only HEAD:packages   # 输出 24 行
git ls-tree -d --name-only HEAD:apps       # 输出 4 行
```

24 个 `packages` 成员按字母序：`acp-server`、`agent-core-v2`、`app-client`、`app-components`、`app-composer`、`app-core`、`app-i18n`、`app-markdown`、`app-ui`、`core`、`kap-server`、`klient`、`migration-legacy`、`minidb`、`node-sdk`、`oauth`、`pi-tui`、`product`、`remote-control`、`session-import`、`telemetry`、`testkit`、`tree-sitter-bash`、`vite-preset`。

4 个 `apps` 成员：`desktop`、`kimi-code`、`vis`、`vscode`。

**工作区成员总数不是 28**：`pnpm-workspace.yaml` 定义的成员模式是 `packages/*`、`apps/*`、`apps/vis/server`、`apps/vis/web`、`tests/scenarios`、`tests/e2e`、`docs`（`git show HEAD:pnpm-workspace.yaml` 共 35 行，成员模式 7 条）。`apps/vis` 下另有 2 个嵌套成员，`tests/` 下 2 个、`docs` 1 个。本线台账记「上游 `pnpm install` 打印 34 个 workspace project」的口径包含仓库根，与本节的 28 个顶层成员不是同一个数。本节只描述 `packages/*` 与 `apps/*`。

**磁盘目录数不等于包数**。上游删包后本地会留下只有 `dist/` 与 `node_modules/` 的空壳目录（本线《定制线演进图》2.5 记录了 7 个：`packages/acp-adapter`、`packages/agent-core`、`packages/protocol`、`packages/kaos`、`packages/kosong`、`packages/transcript`、`apps/kimi-inspect`）。判断包是否存在，只用 `git ls-tree`。

### 1.2 逐成员表（28 行）

表中的「首次出现」= 该成员的 `package.json` 在 `origin/main` 上第一次被新增的提交（数据源 `/tmp/20261126-包新增事件.txt`，命令 `git log --no-renames --diff-filter=A --format='A|%H|%ad|%s' --date=short --name-only origin/main -- 'packages/*/package.json' 'apps/*/package.json'`）。「决定性提交」= 该成员历史上单笔改动行数（新增 + 删除）最多的一笔（脚本 `/tmp/20261126-包决定性提交.py`）。「域」与「职责一句话」的职责部分取自 `package.json` 的 `description` 字段（当次 `git show HEAD:<路径>/package.json` 读取）与根 `AGENTS.md` 项目地图条目，两者不一致处以 `AGENTS.md` 为准（`AGENTS.md` 是人与 agent 共同维护的项目地图）。

| 成员 | 域 | 职责一句话 | 首次出现（提交 / 日期 / 段） | 决定性提交（提交 / 日期 / 改动行数） |
|---|---|---|---|---|
| `apps/kimi-code` | 交付面：终端 | CLI / TUI 主应用，TUI 通过 `@moonshot-ai/kimi-code-sdk` 使用核心能力 | `842e699a6` / 2026-05-22 / 段1 | `842e699a6` / 2026-05-22 / 42864 行（根提交，278 件全部新增；除根提交外最大的是 `d18a7bcd3` / 2026-10-27 / 13829 行，一笔回同步） |
| `apps/desktop` | 交付面：桌面 | Electron 桌面应用，与浏览器 Web UI 共用 `apps/desktop/src/renderer` | `5db75e0c2` / 2026-11-19 / 段8 | `5db75e0c2` / 2026-11-19 / 154705 行 |
| `apps/vis` | 交付面：调试工具 | 会话与回放的可视化调试工具 | `842e699a6` / 2026-05-22 / 段1 | `c0b63c1ea` / 2026-05-26 / 11600 行（`refactor(vis): rewrite for new agent-core protocol (#34)`） |
| `apps/vscode` | 交付面：编辑器 | 官方 VS Code 插件 | `d1ca65e1d` / 2026-07-16 / 段3 | `d1ca65e1d` / 2026-07-16 / 27423 行 |
| `packages/agent-core-v2` | 引擎核心 | DI × Scope 的 agent 引擎，含 `src/remote` 远程执行栈 | `ceb158dc5` / 2026-07-12 / 段3 | `ceb158dc5` / 2026-07-12 / 172070 行 |
| `packages/core` | 引擎核心 | 不依赖 DI 的 Loop、LLM、工具与 Store 运行时 | `aced52f21` / 2026-11-12 / 段7 | `aced52f21` / 2026-11-12 / 20770 行 |
| `packages/kap-server` | 服务端 | Kimi Code 服务端，REST `/api/v1` 加 WebSocket `/api/v1/ws` 提供 KAP | `ceb158dc5` / 2026-07-12 / 段3 | `3f514458d` / 2026-11-20 / 48039 行（`test: add layered QA gates...#5138`，全在测试面、`src` 面 0 行；业务改动最大的是 `1dd557864` / 2026-11-06 / 17692 行） |
| `packages/acp-server` | 接入面 | Agent Client Protocol 宿主，直接基于 agent-core-v2 | `1328b3203` / 2026-08-04 / 段4 | `1328b3203` / 2026-08-04 / 8930 行 |
| `packages/klient` | 接入面 | 契约驱动的 agent-core-v2 门面，按子路径选 ipc 或 memory 传输 | `ceb158dc5` / 2026-07-12 / 段3 | `4cffd732c` / 2026-07-16 / 15746 行 |
| `packages/node-sdk` | 接入面 | 公开 TypeScript SDK 与 harness | `842e699a6` / 2026-05-22 / 段1 | `bb16383aa` / 2026-09-07 / 17714 行 |
| `packages/remote-control` | 接入面 | 隧道客户端：把本机注册到中继并转发流量，带单实例锁 | `48f5dc974` / 2026-09-07 / 段5 | `48f5dc974` / 2026-09-07 / 2188 行 |
| `packages/session-import` | 接入面 | 把外部会话转成一条用户消息的独立 Node.js 模块 | `4a24ae123` / 2026-10-26 / 段5 | `4a24ae123` / 2026-10-26 / 4870 行 |
| `packages/product` | 接入面 | 客户端与宿主共用的 Kimi Code 产品逻辑 | `ce0834a8f` / 2026-10-20 / 段5 | `ce0834a8f` / 2026-10-20 / 6290 行 |
| `packages/app-core` | 桌面/Web 前端 | 桌面与 Web 共用的 KAP 客户端与会话逻辑 | `5db75e0c2` / 2026-11-19 / 段8 | `5db75e0c2` / 2026-11-19 / 33162 行 |
| `packages/app-client` | 桌面/Web 前端 | 渲染端状态、面板与 Vue 组合式函数 | `5db75e0c2` / 2026-11-19 / 段8 | `5db75e0c2` / 2026-11-19 / 73161 行 |
| `packages/app-components` | 桌面/Web 前端 | 聊天、设置等产品界面组件 | `5db75e0c2` / 2026-11-19 / 段8 | `5db75e0c2` / 2026-11-19 / 70974 行 |
| `packages/app-composer` | 桌面/Web 前端 | 消息编辑器及其输入与发送逻辑 | `5db75e0c2` / 2026-11-19 / 段8 | `5db75e0c2` / 2026-11-19 / 14487 行 |
| `packages/app-i18n` | 桌面/Web 前端 | 渲染端本地化资源 | `5db75e0c2` / 2026-11-19 / 段8 | `5db75e0c2` / 2026-11-19 / 6658 行 |
| `packages/app-markdown` | 桌面/Web 前端 | Markdown 渲染 | `5db75e0c2` / 2026-11-19 / 段8 | `5db75e0c2` / 2026-11-19 / 11235 行 |
| `packages/app-ui` | 桌面/Web 前端 | 基础界面组件与样式 | `5db75e0c2` / 2026-11-19 / 段8 | `5db75e0c2` / 2026-11-19 / 6952 行 |
| `packages/vite-preset` | 构建 | 共享 Vite 构建配置 | `5db75e0c2` / 2026-11-19 / 段8 | `5db75e0c2` / 2026-11-19 / 157 行 |
| `packages/pi-tui` | 终端 UI 库 | 终端 UI 库，从上游 `earendil-works/pi` 的 `packages/tui` 引入的 fork | `7859b0afe` / 2026-07-01 / 段2 | `7859b0afe` / 2026-07-01 / 26679 行 |
| `packages/tree-sitter-bash` | 基础库 | 纯 TypeScript 的 bash 解析器，只解析、不做安全判断 | `e55608845` / 2026-07-28 / 段3 | `e55608845` / 2026-07-28 / 16950 行 |
| `packages/minidb` | 基础库 | kap-server 搜索索引背后的嵌入式 JSON 文档库 | `ceb158dc5` / 2026-07-12 / 段3 | `119a33f7f` / 2026-08-04 / 22975 行（`feat(minidb): persistent index generations...#2604`） |
| `packages/migration-legacy` | 基础库 | 把 kimi-cli（`~/.kimi/`）数据迁移到 kimi-code（`~/.kimi-code/`） | `842e699a6` / 2026-05-22 / 段1 | `842e699a6` / 2026-05-22 / 6072 行 |
| `packages/oauth` | 基础库 | Kimi OAuth 与托管认证工具 | `842e699a6` / 2026-05-22 / 段1 | `842e699a6` / 2026-05-22 / 6556 行 |
| `packages/telemetry` | 基础库 | 共享客户端遥测基础设施 | `842e699a6` / 2026-05-22 / 段1 | `842e699a6` / 2026-05-22 / 1994 行 |
| `packages/testkit` | 测试基础设施 | 假模型与 KAP 夹具 | `8d426de88` / 2026-11-18 / 段8 | `8d426de88` / 2026-11-18 / 7108 行 |

**域数为 9 类的分类说明**：上表 28 行按域共 9 类——交付面 4 个（`apps/*` 全部）、引擎核心 2 个（`agent-core-v2`、`core`）、服务端 1 个（`kap-server`）、接入面 6 个（`acp-server`、`klient`、`node-sdk`、`remote-control`、`session-import`、`product`）、桌面/Web 前端 7 个（`app-core`、`app-client`、`app-components`、`app-composer`、`app-i18n`、`app-markdown`、`app-ui`）、构建 1 个（`vite-preset`）、终端 UI 库 1 个（`pi-tui`）、基础库 5 个（`tree-sitter-bash`、`minidb`、`migration-legacy`、`oauth`、`telemetry`）、测试基础设施 1 个（`testkit`）。4 + 2 + 1 + 6 + 7 + 1 + 1 + 5 + 1 = 28，与成员总数吻合。分类口径按职责相似性，不按目录位置。

**`package.json` 描述字段缺失的 8 个成员**：`app-client`、`app-components`、`app-composer`、`app-core`、`app-i18n`、`app-markdown`、`app-ui`、`vite-preset` 八个的 `description` 为空（当次 `git show HEAD:<路径>/package.json` 解析结果为空串），职责一句取自根 `AGENTS.md` 项目地图。这是上游迁移 code-app 时没写描述字段留下的空白，不是本文的遗漏。

### 1.3 根 `AGENTS.md` 项目地图的完整性

上游 `AGENTS.md` 的项目地图里，本节的 28 个成员**全部有条目**（脚本 `/tmp/20261126-AGENTS地图核对.py` 逐条核对，输出 28 行全部为「有」）。条文分两条命令核对：`grep -c '`packages/' AGENTS.md` 输出 `29`（多出的一处是 `packages/agent-core-v2/docs/en/llm.md` 这个具体文件路径，不是成员条目）、`grep -c '`apps/' AGENTS.md` 输出 `7`（多出的三处是 `apps/desktop/src/renderer`、`apps/kimi-code/AGENTS.md`、`apps/vis/server` 与 `apps/vis/web` 这些具体路径，不是成员条目，其中 `apps/vis/server` 与 `apps/vis/web` 本身是嵌套工作区成员，写在 `apps/vis` 那一行里）。

本线手册 2.1「上游文档不是事实依据」段记的「树里没有的条目」问题在采集时点上已消失：`packages/transcript` 已于 2026-11-06 整包删除（`1dd557864`），`AGENTS.md` 里对应条目也已被上游自己删掉（手册记的 2026-11-26 实测：`grep -n "transcript" AGENTS.md docs/AGENTS.md` 退出码 1、零命中）。本次复核该条结论：当次 `git ls-tree -r --name-only HEAD -- packages/transcript` 输出为空，`AGENTS.md` 无 transcript 条目，与手册一致。

## 2 各域重构史

### 2.1 口径

「重构」的判据用两条：第一，该域内部出现改名（`--diff-filter=R -M` 的记录落在该域路径下），且改名条数不少于 3 条，或改名虽少但该笔提交的语义是「整域替换」（例如 `ec84a6f9a` 的 `re-baseline pi-tui`）；第二，该域被整体删除后以新形态重建（例如 `packages/kimi-migration-legacy` → `packages/migration-legacy`、`packages/kimi-desktop` → `apps/desktop`）。

排除项与第一份文件 4.1 节一致：`apps/kimi-code/dist-web/` 下的哈希改名不算重构（该路径累计 3360 条改名记录，全部是打包产物改名，脚本 `/tmp/20261126-appkimi改名.py` 排除 dist-web 后只剩 2 笔真实改名）。

数据源：`git -c diff.renameLimit=4000 log --diff-filter=R -M --name-status --format=@%H origin/main -- <域路径>`，按提交归类计数（脚本 `/tmp/20261126-各域重构清单.py`）。

### 2.2 引擎核心两个包的重构史

**`packages/agent-core-v2`**：这个域是全线上游改动最集中的地方（16454 件，占全量 57624 件的 28.6%）。它的重构可以分为四种形态：

1. **工具域收拢**。`01dd63207`（2026-07-13，`refactor(agent-core-v2): consolidate the tool domain into src/tool (#1599)`，152 件、17 条改名）把工具从分散位置收进 `src/tool/`；两周后 `bf8e967d5`（2026-07-26，#2196，370 件、58 条改名）再把工具改成 `src/agent/tools/<名>/` 的 scoped service 形态，并从此固定下来（直到 2026-11-26 没有再次整体搬动）。
2. **wire 层重建**。`26d499bca`（2026-07-14，#1680，148 件、13 条改名）合并 wire services；`6dd4fd336`（2026-07-21，#1970，345 件、29 条改名）按 kosong 架构重建 model wire 层。两次都在段 3，相隔 7 天。
3. **领域容器化与 feature 化**。从 `071d56940`（2026-07-31，移除 L0–L7 分层，8 条改名）起，逐步把各域移入 `src/features/`：`0401ec428`（btw，3 条）、`314b39489`（swarm，14 条）、`4739284fb`（sessionInit，5 条）、`67e73f3e7`（dateChange，4 条）、`16499408d`（externalHooks，15 条）、`fc0f275dd`（goal，30 条）、`9a715820c`（todo/cron/interaction，41 条）、`f4dc9ba1a`（skill，60 条）、`41f1eaed9`（reminder，3 条）。这些集中在 2026-08-06 至 2026-08-25 的 19 天内。
4. **大架构替换**。`485594f65`（2026-09-06，#3580，520 件、41 条改名）吸收 human 层并用 facade 替换 agent loop；`b12d13e53`（2026-10-28，#4352，455 件、46 条改名）把 agent-core v1 的 llm core 移植到 `human/llm`；`b263e80ff`（2026-11-11，#4630，487 件、整目录删除 `src/human/eventStore/` 与 `src/agent/loop/machine/`）；`aced52f21`（2026-11-12，#4820，600 件、99 条改名）把 loop/llm/tool 移出到 `packages/core`；`c6dec96ae`（2026-11-25，#5206，320 件、99 条改名）把 Workspace 概念全量改成 Project。

**按改名条数的完整清单**（`>= 3 条`，共 29 笔，脚本 `/tmp/20261126-各域重构清单.py` 输出）：

| 序号 | 提交 | 日期 | 改名条数 | 标题 |
|---|---|---|---|---|
| 756 | `01dd63207` | 2026-07-13 | 17 | `refactor(agent-core-v2): consolidate the tool domain into src/tool (#1599)` |
| 799 | `321512986` | 2026-07-14 | 7 | `refactor(agent-core-v2): split agent lifecycle into existence, subagent, and session MCP domains` |
| 822 | `26d499bca` | 2026-07-14 | 13 | `refactor(agent-core-v2): consolidate wire services (#1680)` |
| 856 | `4f9911434` | 2026-07-15 | 3 | `refactor(kap-server): drop the @moonshot-ai/protocol dependency (#1755)` |
| 933 | `6dd4fd336` | 2026-07-21 | 29 | `refactor(agent-core-v2): rebuild the model wire layer on the kosong architecture (#1970)` |
| 957 | `64f053cf4` | 2026-07-22 | 8 | `feat: agent-core-v2 permission/workspace refactors and transcript durability (#2021)` |
| 959 | `188c0fcbf` | 2026-07-23 | 5 | `refactor(agent-core-v2): decouple kosong from config persistence (#2068)` |
| 976 | `bf8e967d5` | 2026-07-26 | 58 | `refactor(agent-core-v2): register tools as scoped services (#2196)` |
| 1021 | `17dfd4976` | 2026-07-31 | 62 | `feat(agent-core-v2): introduce the Workspace domain and the agent-profile registry` |
| 1023 | `ed7a4cc09` | 2026-07-31 | 5 | `feat(kap-server): add session-less POST /workspace/fs:search route (#2437)` |
| 1026 | `071d56940` | 2026-07-31 | 8 | `refactor(agent-core-v2): remove the L0-L7 domain layering and clean up comment conventions` |
| 1097 | `8c766a6c3` | 2026-08-06 | 26 | `feat(agent-core-v2): add the L3 unit layer and the Feature seam (#2678)` |
| 1115 | `0401ec428` | 2026-08-10 | 3 | `refactor(agent-core-v2): extract btw into a features/btw Feature unit (#2724)` |
| 1144 | `23e68eee8` | 2026-08-13 | 3 | `refactor(agent-core-v2): remove the agent RPC aggregation layer (#2871)` |
| 1148 | `314b39489` | 2026-08-13 | 14 | `refactor(agent-core-v2): extract swarm into a scope-organized feature (#2874)` |
| 1153 | `4739284fb` | 2026-08-13 | 5 | `refactor(features): extract session init feature (#2887)` |
| 1158 | `67e73f3e7` | 2026-08-13 | 4 | `refactor(agent-core-v2): extract date change feature (#2895)` |
| 1228 | `16499408d` | 2026-08-19 | 15 | `refactor(agent-core-v2): extract externalHooks into a scope-organized feature (#2805)` |
| 1252 | `fc0f275dd` | 2026-08-20 | 30 | `refactor(agent-core-v2): extract goal domain into a self-contained feature (#3130)` |
| 1273 | `9a715820c` | 2026-08-23 | 41 | `refactor(agent-core-v2): featurize todo/cron/interaction and migrate goal to agent runtime` |
| 1279 | `f4dc9ba1a` | 2026-08-24 | 60 | `refactor(agent-core-v2): migrate skill domain to agent runtime (#3202)` |
| 1287 | `41f1eaed9` | 2026-08-25 | 3 | `refactor(agent-core-v2): merge contextInjector and systemReminder into reminder agent runtime domain` |
| 1351 | `15bf58555` | 2026-08-31 | 6 | `refactor(agent-core-v2): replace agent runtime with agent-scoped DI services (#3402)` |
| 1423 | `485594f65` | 2026-09-06 | 41 | `refactor(agent-core-v2): absorb the human layer and replace the agent loop with a facade over its turn state machine (#3580)` |
| 1460 | `14cc78611` | 2026-09-08 | 4 | `refactor(agent-core-v2): replace interaction DI services with a global human interaction service` |
| 1726 | `b12d13e53` | 2026-10-28 | 46 | `refactor(agent-core-v2): port the agent-core llm core into human/llm (#4352)` |
| 1745 | `5f3ab5fac` | 2026-10-29 | 4 | `feat: remote environments for SSH and Docker execution targets (phase 1: creation-time binding)` |
| 1755 | `d37f9ccc2` | 2026-10-30 | 5 | `refactor(agent-core-v2): decouple tool disclosure from execution (#4538)` |
| 2059 | `c6dec96ae` | 2026-11-25 | 99 | `refactor: rename the Workspace concept to Project (#5206)` |

**`packages/core`**：出现得晚（2026-11-12），内部改名只有 9 条、两笔。`a656ab627`（2026-11-18，#5044，6 条）把 `src/tool/runtime/` 下 5 件压平到 `src/tool/` 顶层，并把 `args-validator.ts` 并入新文件 `args.ts`——这一笔直接改变了本线 `coerceTypes` 定制的位置（台账 ECR-2610-002 期后注记已记录）。`c6c7177b3`（2026-11-20，#5157，3 条）把 loop 内的 hooks 抽成独立的 `src/hook/` 域。

### 2.3 服务端与接入面的重构史

**`packages/kap-server`**：内部改名只有 5 条、三笔。`5ae60fa67`（2026-07-20，1 条，`registerRpcRoutes.ts` → `serviceDispatcherRoutes.ts`）；`1dd557864`（2026-11-06，1 条，`transcriptContract.e2e.test.ts` → `conversationContract.e2e.test.ts`）；`f538d534c`（2026-11-16，#4891，3 条，`routes/v2/mcp.ts` → `routes/mcp.ts`、`test/v2Mcp.test.ts` → `test/mcp.test.ts`、`test/v2Sessions.test.ts` → `test/sessionList.test.ts`）。

但它的业务面有两次大改与一次回退，不表现为改名：`64505e36e`（2026-09-10，`feat(kap-server): add flat entity message protocol (v3 WS + history API) (#3532)`，`src` 面 8361 行）、`2502d2157`（2026-09-19，`revert(kap-server): drop the flat entity message protocol (v3 WS + history API) (#3532) (#3920)`，`src` 面 8481 行）、`1dd557864`（2026-11-06，`feat(kap-server): stream agent conversations as turns and items (#4663)`，全包 17692 行、`src` 面 7269 行）。**这三笔对读源码的人是陷阱**：2026-09-10 新增、9 天后（09-19）回退、约六周后（11-06）换另一种形态重做。看到「flat entity message protocol」这个词要知道它已被回退，不要当成现行实现。

**`packages/acp-server`**：0 条改名。它是 2026-08-04 从零新建的，从未搬动。前身是 `packages/acp-adapter`（2026-06-03 新建，2026-09-01 的 `ae7a6dc6f` 删除）。

**`packages/klient`**：4 条改名。`4cffd732c`（2026-07-16，3 条，`src/errors.ts` → `src/core/errors.ts`、`src/wsSocket.ts` → `src/transports/ws/wsSocket.ts`、`test/ws.test.ts` → `test/wsSocket.test.ts`）；`23e68eee8`（2026-08-13，1 条，`src/contract/agent/rpc.ts` → `src/contract/agent/schemas.ts`）。

**`packages/node-sdk` 与 `packages/remote-control` 与 `packages/session-import` 与 `packages/product`**：各 0 条改名。这四个接入面包从未搬动过内部结构。

### 2.4 前端与交付面的重构史

**8 个 `app-*` 包与 `apps/desktop`**：全部 0 条改名。它们 2026-11-19 一次性从 code-app 迁入（`5db75e0c2`），此后 7 天内没有内部移动。**这是段 8 的结构特征**：一次性整块并入，之后只有业务改动。

**`packages/pi-tui`**：2 条改名（`486dcd26c`，2026-09-15，native prebuilds 的两个 `.node` 文件名）。真正的「重构」形态是 re-baseline：`ec84a6f9a`（2026-08-12，`feat(kimi-code): re-baseline pi-tui on upstream v0.84.1 and add fullscreen tui_mode`，105 件、+10060/−974）、`486dcd26c`（2026-09-15，`re-baseline pi-tui on upstream v0.85.1`，83 件、+5581/−719）。fork 与上游同步靠「整批覆盖」而不是改名。

**`apps/kimi-code`**：真实改名只有两笔。`a41a09c33`（2026-07-19，#1754 系列，81 件、6 条改名，`kimi server` 命令树换成 `kimi web` 并共享一个 home）；`f881cdd97`（2026-08-05，#2627，35 件、2 条改名，CLI 默认切到 agent-core-v2 引擎）。其余 3360 条改名全部在 `dist-web/` 下，是打包产物。

**`apps/vis`**：0 条改名，但有两次整体重写。`c0b63c1ea`（2026-05-26，`refactor(vis): rewrite for new agent-core protocol (#34)`，75 件、+3698/−7932，段 1 第一周）；`efdf8a1b2`（2026-06-16，`feat(vis): faithful wire.jsonl rendering + built-in kimi vis command (#788)`，60 件、+3194/−906）。此后 vis 只在段 7 有过一次较大的对齐（`f9ca33376`，2026-09-04，`fix(vis): align with current agent-core-v2 (#3540)`）。

**`apps/vscode`**：0 条改名。2026-07-16 一次迁移（`d1ca65e1d`，240 件、+37502/−706），2026-08-14 切 v2 引擎（`7475c2e2e`，带回滚开关）。

## 3 各域活跃度

### 3.1 口径

「活跃度」= 该成员在指定段内的改动件数（`--no-renames`，numstat 路径前缀匹配 `<成员>/`）。分段与第一份文件第 2 节相同（八段，每段起点是包成员变化点或整目录重构点）。件数口径与第一份文件一致，所以同一笔大改会在各成员间按件数分配，不做行数加权。

**为什么不用行数**：行数会被「一次整块迁入」类提交放大到无意义的量级（`5db75e0c2` 对 `apps/desktop` 是 154705 行，对 `packages/app-client` 是 73161 行），而件数能反映「有多少次改动落在了这个包」，更接近「维护负担」的语义。若要行数口径，第 1.2 节的「决定性提交」列已经单列了每包的最大单笔行数。

### 3.2 逐段逐成员件数（28 行 × 8 段）

数据来源脚本 `/tmp/20261126-活跃度矩阵.py`。下表直接复刻其输出。

| 成员 | 段1 | 段2 | 段3 | 段4 | 段5 | 段6 | 段7 | 段8 | 合计 |
|---|---|---|---|---|---|---|---|---|---|
| `packages/acp-server` | 0 | 0 | 0 | 106 | 26 | 24 | 51 | 35 | 242 |
| `packages/agent-core-v2` | 0 | 0 | 4438 | 6216 | 2681 | 1659 | 602 | 858 | 16454 |
| `packages/app-client` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 541 | 541 |
| `packages/app-components` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 552 | 552 |
| `packages/app-composer` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 123 | 123 |
| `packages/app-core` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 361 | 361 |
| `packages/app-i18n` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 173 | 173 |
| `packages/app-markdown` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 77 | 77 |
| `packages/app-ui` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 106 | 106 |
| `packages/core` | 0 | 0 | 0 | 0 | 0 | 0 | 396 | 207 | 603 |
| `packages/kap-server` | 0 | 0 | 727 | 888 | 613 | 380 | 190 | 254 | 3052 |
| `packages/klient` | 0 | 0 | 284 | 176 | 111 | 72 | 105 | 31 | 779 |
| `packages/migration-legacy` | 138 | 11 | 21 | 78 | 9 | 4 | 54 | 13 | 328 |
| `packages/minidb` | 0 | 0 | 148 | 120 | 12 | 0 | 17 | 1 | 298 |
| `packages/node-sdk` | 264 | 96 | 78 | 236 | 232 | 116 | 56 | 53 | 1131 |
| `packages/oauth` | 90 | 43 | 37 | 26 | 53 | 10 | 43 | 7 | 309 |
| `packages/pi-tui` | 0 | 133 | 6 | 77 | 149 | 22 | 0 | 7 | 394 |
| `packages/product` | 0 | 0 | 0 | 0 | 37 | 17 | 1 | 3 | 58 |
| `packages/remote-control` | 0 | 0 | 0 | 0 | 39 | 5 | 3 | 0 | 47 |
| `packages/session-import` | 0 | 0 | 0 | 0 | 20 | 1 | 1 | 0 | 22 |
| `packages/telemetry` | 16 | 9 | 3 | 9 | 21 | 0 | 6 | 0 | 64 |
| `packages/testkit` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 152 | 152 |
| `packages/tree-sitter-bash` | 0 | 0 | 36 | 3 | 0 | 0 | 14 | 0 | 53 |
| `packages/vite-preset` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 6 | 6 |
| `apps/desktop` | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1127 | 1127 |
| `apps/kimi-code` | 1432 | 713 | 347 | 3466 | 2839 | 3205 | 1362 | 741 | 14105 |
| `apps/vis` | 220 | 70 | 9 | 65 | 32 | 23 | 80 | 2 | 501 |
| `apps/vscode` | 0 | 0 | 231 | 99 | 57 | 35 | 72 | 19 | 513 |

### 3.3 最近三个段（段 6、段 7、段 8）的活跃度排序

这是「下一轮同步哪里最可能出事」的直接依据之一（另两个依据是定制面交集与改名史，见《定制与上游耦合分析》）。脚本 `/tmp/20261126-最近三段排序.py` 输出：

| 排名 | 成员 | 段6 | 段7 | 段8 | 最近三段合计 |
|---|---|---|---|---|---|
| 1 | `apps/kimi-code` | 3205 | 1362 | 741 | 5308 |
| 2 | `packages/agent-core-v2` | 1659 | 602 | 858 | 3119 |
| 3 | `apps/desktop` | 0 | 0 | 1127 | 1127 |
| 4 | `packages/kap-server` | 380 | 190 | 254 | 824 |
| 5 | `packages/core` | 0 | 396 | 207 | 603 |
| 6 | `packages/app-components` | 0 | 0 | 552 | 552 |
| 7 | `packages/app-client` | 0 | 0 | 541 | 541 |
| 8 | `packages/app-core` | 0 | 0 | 361 | 361 |
| 9 | `packages/node-sdk` | 116 | 56 | 53 | 225 |
| 10 | `packages/klient` | 72 | 105 | 31 | 208 |
| 11 | `packages/app-i18n` | 0 | 0 | 173 | 173 |
| 12 | `packages/testkit` | 0 | 0 | 152 | 152 |
| 13 | `apps/vscode` | 35 | 72 | 19 | 126 |
| 14 | `packages/app-composer` | 0 | 0 | 123 | 123 |
| 15 | `packages/acp-server` | 24 | 51 | 35 | 110 |
| 16 | `packages/app-ui` | 0 | 0 | 106 | 106 |
| 17 | `apps/vis` | 23 | 80 | 2 | 105 |
| 18 | `packages/app-markdown` | 0 | 0 | 77 | 77 |
| 19 | `packages/migration-legacy` | 4 | 54 | 13 | 71 |
| 20 | `packages/oauth` | 10 | 43 | 7 | 60 |
| 21 | `packages/pi-tui` | 22 | 0 | 7 | 29 |
| 22 | `packages/product` | 17 | 1 | 3 | 21 |
| 23 | `packages/minidb` | 0 | 17 | 1 | 18 |
| 24 | `packages/tree-sitter-bash` | 0 | 14 | 0 | 14 |
| 25 | `packages/remote-control` | 5 | 3 | 0 | 8 |
| 26 | `packages/vite-preset` | 0 | 0 | 6 | 6 |
| 27 | `packages/telemetry` | 0 | 6 | 0 | 6 |
| 28 | `packages/session-import` | 1 | 1 | 0 | 2 |

**结论四条**：

1. 最近三段的头两名是 `apps/kimi-code`（5308）与 `packages/agent-core-v2`（3119）。这两个包也是本线定制最密集的地方（本线 61 件里 1 件在 `apps/kimi-code`、47 件在 `packages/agent-core-v2`）。**两件事叠在一起**：改得最多的地方恰好是定制最密集的地方。
2. `apps/desktop` 与 8 个 `app-*` 包在段 8 一次性涌入（`apps/desktop` 1127、`app-components` 552、`app-client` 541、`app-core` 361、`app-i18n` 173、`app-composer` 123、`app-ui` 106、`app-markdown` 77、`vite-preset` 6），但**本线 61 件定制里 0 件落在这些包上**。它们是「上游改得多但与本线无关」的一类。
3. `packages/core` 的活跃度集中在段 7 的两笔（`aced52f21` 的 396 件与后续 `a656ab627` 等），段 8 仍有 207 件。**本线有 4 件定制在这个包**（`src/tool/args.ts` 加 3 件测试），是全 61 件里唯一落在「新抽出、且高频重构」的包上的 4 件。
4. 低活跃度的一批（`packages/minidb` 18、`packages/tree-sitter-bash` 14、`packages/remote-control` 8、`vite-preset` 6、`telemetry` 6、`session-import` 2）没有一个落本线定制件，下一轮同步时基本可以按「只看是否被删」处理。

### 3.4 段内最活跃成员的三名

脚本 `/tmp/20261126-活跃度矩阵.py` 输出（这是按二级目录计的原始清单，含已消失的成员）：

| 段 | 第一名 | 第二名 | 第三名 |
|---|---|---|---|
| 段1（05-22 至 06-17） | `packages/agent-core` 1773 | `apps/kimi-code` 1432 | `packages/kosong` 268 |
| 段2（06-17 至 07-12） | `apps/kimi-web` 1223 | `packages/agent-core` 986 | `apps/kimi-code` 713 |
| 段3（07-12 至 07-31） | `packages/agent-core-v2` 4438 | `packages/kap-server` 727 | `packages/agent-core` 445 |
| 段4（07-31 至 09-07） | `packages/agent-core-v2` 6216 | `apps/kimi-code` 3466 | `packages/kap-server` 888 |
| 段5（09-07 至 10-29） | `apps/kimi-code` 2839 | `packages/agent-core-v2` 2681 | `packages/agent-core` 687（该包本段被删，剩余改动是删除前的尾巴） |
| 段6（10-29 至 11-12） | `apps/kimi-code` 3205 | `packages/agent-core-v2` 1659 | `packages/kap-server` 380 |
| 段7（11-12 至 11-19） | `apps/kimi-code` 1362 | `packages/agent-core-v2` 602 | `packages/core` 396 |
| 段8（11-19 至 11-26） | `apps/desktop` 1127 | `packages/agent-core-v2` 858 | `apps/kimi-code` 741 |

**前四段的第一名都是引擎（`agent-core` 或 `agent-core-v2`），段 5 起换成 CLI（`apps/kimi-code`），段 8 换成人刚并入的桌面端**。这条趋势说明上游的工作重心从「重建引擎」转向「打磨交付面」，而本线定制全部落在引擎面——重心错位是下一轮同步风险的来源。

## 4 建立与消失的域清单

### 4.1 判定与口径

建立与消失都以 `package.json` 的状态为准（`A` = 新增、`D` = 删除），数据源与第 1.2 节相同。**以 `package.json` 为准而不是以目录为准的理由**：上游删包时会同时删掉 `package.json`，但磁盘上的空壳目录（只剩 `dist/` 与 `node_modules/`）会保留下来，`ls` 看得出、`git ls-tree` 看不出（本线《定制线演进图》2.5）。

淘汰一条与事实不符的说法：起草时的初稿线索说「上游包删除历史 7 个」，并列出 `packages/acp-adapter`、`packages/agent-core`、`packages/protocol`、`packages/kaos`、`packages/kosong`、`packages/transcript`、`apps/kimi-inspect`。**本次实测是 13 个**，线索漏了 6 个：`packages/daemon`（2026-06-17 新建当天删除）、`packages/kimi-migration-legacy`（2026-07-06）、`packages/server`（2026-07-13）、`packages/server-e2e`（2026-07-16）、`apps/kimi-desktop`（2026-07-17）、`apps/kimi-web`（2026-08-05）。线索里那 7 个是「本地磁盘上留下空壳目录的那 7 个」（《定制线演进图》2.5 的表与线索一致），不是「上游删过的全部包」——两者的口径不同，前者是「本机残留」，后者是「历史上游事件」。本文按后者列出 13 个。

### 4.2 建立过的域（把 32 个成员建立事件按行压缩为 24 行）

排除根提交起就存在的 6 个顶层成员（`apps/kimi-code`、`apps/vis`、`packages/migration-legacy`、`packages/node-sdk`、`packages/oauth`、`packages/telemetry`）与 2 个嵌套成员（`apps/vis/server`、`apps/vis/web`），段 1 至段 8 新建的成员共 32 个（下表 24 行里 `5db75e0c2` 一行代表 9 个）：

| 成员 | 建立提交 | 日期 | 段 | 现状 |
|---|---|---|---|---|
| `packages/acp-adapter` | `3eafa79f3` | 2026-06-03 | 段1 | 已删除（`ae7a6dc6f`，2026-09-01） |
| `packages/protocol` | `4603d8ad6` | 2026-06-10 | 段1 | 已删除（`9188d03c9`，2026-09-08） |
| `apps/kimi-web` | `9a8fea5c8` | 2026-06-17 | 段2 | 已删除（`541ddd2d8`，2026-08-05） |
| `packages/daemon` | `9a8fea5c8` | 2026-06-17 | 段2 | 已删除（`31f902404`，同日） |
| `packages/kimi-migration-legacy` | `9a8fea5c8` | 2026-06-17 | 段2 | 已删除（`353c0885e`，2026-07-06） |
| `packages/server` | `9a8fea5c8` | 2026-06-17 | 段2 | 已删除（`4ec2e7fab`，2026-07-13） |
| `packages/server-e2e` | `9a8fea5c8` | 2026-06-17 | 段2 | 已删除（`4cffd732c`，2026-07-16） |
| `apps/kimi-desktop` | `210cedb3b` | 2026-06-30 | 段2 | 已删除（`f441193e1`，2026-07-17） |
| `packages/pi-tui` | `7859b0afe` | 2026-07-01 | 段2 | 现存 |
| `packages/agent-core-v2` | `ceb158dc5` | 2026-07-12 | 段3 | 现存 |
| `packages/kap-server` | `ceb158dc5` | 2026-07-12 | 段3 | 现存 |
| `packages/klient` | `ceb158dc5` | 2026-07-12 | 段3 | 现存 |
| `packages/minidb` | `ceb158dc5` | 2026-07-12 | 段3 | 现存 |
| `apps/vscode` | `d1ca65e1d` | 2026-07-16 | 段3 | 现存 |
| `apps/kimi-inspect` | `9b496946d` | 2026-07-17 | 段3 | 已删除（`1ada329b1`，2026-10-29） |
| `packages/transcript` | `5ae60fa67` | 2026-07-20 | 段3 | 已删除（`1dd557864`，2026-11-06） |
| `packages/tree-sitter-bash` | `e55608845` | 2026-07-28 | 段3 | 现存 |
| `packages/acp-server` | `1328b3203` | 2026-08-04 | 段4 | 现存 |
| `packages/remote-control` | `48f5dc974` | 2026-09-07 | 段5 | 现存 |
| `packages/product` | `ce0834a8f` | 2026-10-20 | 段5 | 现存 |
| `packages/session-import` | `4a24ae123` | 2026-10-26 | 段5 | 现存 |
| `packages/core` | `aced52f21` | 2026-11-12 | 段7 | 现存 |
| `packages/testkit` | `8d426de88` | 2026-11-18 | 段8 | 现存 |
| `apps/desktop` 与 8 个 `app-*`/`vite-preset` | `5db75e0c2` | 2026-11-19 | 段8 | 现存（9 个） |

**数一遍**：上表 24 行里，`5db75e0c2` 一行代表 9 个成员，其余 23 行各代表 1 个，所以上表共代表 23 + 9 = 32 个「段内建立」的成员。这 32 个里 10 个已删除（`acp-adapter`、`protocol`、`kimi-web`、`daemon`、`kimi-migration-legacy`、`server`、`server-e2e`、`kimi-desktop`、`kimi-inspect`、`transcript`）、22 个现存。

核对总数：现存 28 个顶层成员 = 根提交起就存在的 6 个（`apps/kimi-code`、`apps/vis`、`packages/migration-legacy`、`packages/node-sdk`、`packages/oauth`、`packages/telemetry`）+ 段内建立的 22 个。6 + 22 = 28，与 `git ls-tree` 的 24 + 4 = 28 吻合。

已删除的 13 个 = 段内建立后删除的 10 个 + 根提交起后来删除的 3 个（`packages/agent-core`、`packages/kaos`、`packages/kosong`）。10 + 3 = 13，与 4.3 节的表行数吻合。

### 4.3 消失过的 13 个域

| 成员 | 首现（提交 / 日期） | 末现（提交 / 日期） | 存在天数 | 删除提交的标题要点 |
|---|---|---|---|---|
| `packages/daemon` | `9a8fea5c8` / 2026-06-17 | `31f902404` / 2026-06-17 | 同日 | `chore(daemon): remove unused daemon package and stale references (#852)` |
| `packages/kimi-migration-legacy` | `9a8fea5c8` / 2026-06-17 | `353c0885e` / 2026-07-06 | 19 天 | `chore: remove unused kimi-migration-legacy package (#1415)` |
| `packages/server` | `9a8fea5c8` / 2026-06-17 | `4ec2e7fab` / 2026-07-13 | 26 天 | `feat(server): default to kap-server and remove the v1 server package (#1617)` |
| `packages/server-e2e` | `9a8fea5c8` / 2026-06-17 | `4cffd732c` / 2026-07-16 | 29 天 | `feat(klient): contract-driven facade with http/ipc/memory transports (#1768)` |
| `apps/kimi-desktop` | `210cedb3b` / 2026-06-30 | `f441193e1` / 2026-07-17 | 17 天 | `chore: remove kimi-desktop app and desktop release pipeline (#1849)` |
| `apps/kimi-web` | `9a8fea5c8` / 2026-06-17 | `541ddd2d8` / 2026-08-05 | 49 天 | `chore(web): replace apps/kimi-web with the code-app web bundle (#2599)` |
| `packages/acp-adapter` | `3eafa79f3` / 2026-06-03 | `ae7a6dc6f` / 2026-09-01 | 90 天 | `refactor(acp): remove the legacy acp-adapter package (#3434)` |
| `packages/agent-core` | `842e699a6` / 2026-05-22 | `bb16383aa` / 2026-09-07 | 108 天 | `refactor: remove the legacy agent-core v1 package (#3542)` |
| `packages/protocol` | `4603d8ad6` / 2026-06-10 | `9188d03c9` / 2026-09-08 | 90 天 | `refactor(protocol): remove package and relocate wire types into agent-core-v2 (#3646)` |
| `packages/kaos` | `842e699a6` / 2026-05-22 | `cbd754049` / 2026-10-12 | 143 天 | `chore: remove unused kaos package and MCP kaos executor option (#4184)` |
| `apps/kimi-inspect` | `9b496946d` / 2026-07-17 | `1ada329b1` / 2026-10-29 | 104 天 | `chore: remove kimi-inspect (#4514)` |
| `packages/kosong` | `842e699a6` / 2026-05-22 | `2c52fc1e2` / 2026-11-02 | 164 天 | `refactor: remove standalone kosong package (#4599)` |
| `packages/transcript` | `5ae60fa67` / 2026-07-20 | `1dd557864` / 2026-11-06 | 109 天 | `feat(kap-server): stream agent conversations as turns and items (#4663)` |

**三个值得记住的规律**：

1. **存在时间短的多是「平台迁移的中间产物」**：`daemon`（同日删）、`kimi-desktop`（17 天）、`kimi-migration-legacy`（19 天）、`server`（26 天）、`server-e2e`（29 天）——都是先建一个过渡包，迁移完成后立即删除。
2. **存在 90 到 110 天的那批是「被 v2 取代的 v1 组件」**：`acp-adapter`（90 天）、`protocol`（90 天）、`agent-core`（108 天）、`transcript`（109 天）、`kimi-inspect`（104 天）——它们的功能或被移入 agent-core-v2、或被 pre-existing 的包吸收。
3. **`kosong` 存在 164 天，是全线存在时间最长的已删包**：它 2026-05-22 从根提交起就在，一直作为模型 wire 层的独立包存在，2026-07-21 的 `6dd4fd336` 把 wire 层按 kosong 架构重建进 agent-core-v2，但仍保留 kosong 包，直到 2026-11-02 才删。`kaos` 同理（143 天），它是环境抽象层，功能后来被 `agent-core-v2` 的 `src/os` 与 `src/persistence` 吸收。

**与 `AGENTS.md` 树里没有的条目的关系**：`packages/transcript` 是手册 2.1「上游文档不是事实依据」段记的那条树里没有的条目（删除后 `AGENTS.md` 没删，2026-11-11 的 `b263e80ff` 又被加回来）。本次实测该条已消失（`grep -n "transcript" AGENTS.md docs/AGENTS.md` 零命中）。但「先建后删」的形态仍在继续，下一次如果又出现新包被删，`AGENTS.md` 的同一条目也可能再次成为树里没有的条目。
