# 仓库级 Agent 指南

须采用与使用者一致的语言进行回复。

本仓库为面向 Agent 协作开发构建的 TypeScript monorepo。根目录 `AGENTS.md` 仅收录热路径核心规则——即仓库定位、项目地图、强制约束与标准工作流等跨任务通用前提。

## 仓库性质

本仓库为 kimi-code CLI 的定制开发线，工作分支为 `rz-custom`，与上游 `origin/main`（`https://github.com/MoonshotAI/kimi-code`）维持单向 pull-only 关系：`origin` 的 push 地址配置为 `no-push-disabled`，本地变更推送至 `github` 远端（`xuruizhe891/kimicode-rz`，须经使用者批准）。核心定制范围包括会话界面中文化、tower 模式约束适配、上下文压缩摘要模板改写及版本号 `-custom` 后缀（当前版本定义于 `apps/kimi-code/package.json` 的 `version` 字段）。

规则文档分布于两处，须严格区分：本仓库根目录**不含** `docs/01-rules.md`、`docs/02-engineering.md` 及 `docs/03-知识文档使用指南.md`（本仓 `docs/` 仅存放上游 VitePress 文档站与定制线维护文档）；上述三份规则文档统一托管于 0802 文档保管仓（绝对路径 `/mnt/sda3/0621V2-mt798x-6.6-mtwifi-auto-20260802-230353/docs/`）。三仓分工及实际配置（分支、备份脚本、远端与 `docs/` 状态）见 0802 仓 `docs/02-engineering.md` 第 0 节。

定制线权威维护文档存放于本仓 `docs/`：变更台账见 `docs/kimi-code定制线ECR变更台账.md`（为 `kimicode-ecr-check.py` 的唯一判据数据源），同步与出包规范见 `docs/kimi-code定制线维护手册-v4.md`（作业规程，只载作业步骤与停止条件），判据、对照表与索引见 `docs/kimi-code定制线参照手册.md`（与作业规程成对使用），定制项清单见 `docs/kimi-code定制清单.md`。

## 工作原则

- 坚持第一性原理推理：所有决策须基于真实需求、源码事实与实测验证结果；目标不明确时须先行向使用者确认。
- 以源码为当前行为的唯一准绳。除非使用者明确要求或各级 `AGENTS.md` 显式指向特定设计文档，否则不得为理解实现逻辑而泛读一般性 Markdown 文档。若文档与代码冲突，须先核对原始需求与已发布契约：实现违背契约则修复实现，文档确已过时则随代码变更同步修订。
- 修改代码前须通读相关源码及最新约束，并遵循目录树中距离修改点最近的 `AGENTS.md`。
- 保持改动范围聚焦，严禁夹带无关重构。
- 提交记录严禁附带任何 co-author 署名；提交说明、PR 描述及其他任何文本中均不得暴露 Agent 身份。
- 执行提交前须调用 `Skill(skill="01-commit-message")`；严格执行“单次变更独立提交”，标题末尾括注对应 ECR 编号，摘要正文按 `01-commit-message` 技能使用英文方括号中文标签分段（默认 `[目的与根因]`、`[范围与影响]`、`[变动]`、`[验证]`，可合并为 2 至 4 段，摘要须短且自足）。
- 执行破坏性操作（`git reset --hard`、`git rebase`、`git branch -D`、`git push --force`、`rm -rf` 仓库内目录、删除或重命名 5 个及以上源码文件）前，必须成功运行本仓根目录的 `bash kimicode-backup-repo.sh`（`BACKUP_ROOT=/media/rz/284A-3698/kimicode-repo-backups`，`KEEP_COUNT=96`，全仓无排除）；若备份失败或外置备份设备未挂载，须强制拒绝执行。**无破坏性操作时不得执行备份**。详见 `.kimi-code/skills/06-pre-destructive-snapshot.md`（该目录不纳入版本控制，见下文）。
- 本仓 `.kimi-code/`（含 skills、agents、hooks）已纳入 `.gitignore` 忽略，不入库。现役 hook 注册于 `~/.kimi-code/config.toml` 且绝对路径指向 0802 仓脚本——故本仓作业受同一套 hook 规则约束，跨仓不改变拦截策略；本仓 `.kimi-code/hooks/` 仅为同源副本，不参与实际执行。
- 新会话首条消息为任务指令时，须先行调用 `Skill(skill="07-session-resume")`，其中第 2 步规则文档阅读清单按本仓实际配置执行（见“仓库性质”一节）。

## 项目地图

- `apps/kimi-code`：CLI / TUI 应用，TUI 主路径经由 `@moonshot-ai/kimi-code-sdk` 调用核心能力。
- `apps/desktop`：Electron 桌面应用，与浏览器 Web UI 共用 `apps/desktop/src/renderer`；原 `packages/app-*` 七个渲染端包已由上游展平为 `apps/desktop/src/renderer` 下的 `core`、`client`、`components`、`editor`、`i18n`、`markdown`、`ui` 各层；Web 产物于 CLI 构建阶段同步，详见 `apps/kimi-code/AGENTS.md`。
- `apps/vis`、`apps/vis/server`、`apps/vis/web`：会话与回放可视化调试工具。
- `apps/vscode`：VS Code 扩展。
- `docs`：使用者文档站（VitePress），中英文页面分置于 `docs/zh/` 与 `docs/en/`。
- `packages/agent-core-v2`：基于 DI × Scope 的 Agent 引擎（`kap-server` 底层 v2 移植版），含 `src/remote` 远程执行栈。
- `packages/core`：无 DI 依赖的 Loop、LLM、工具及 Store 运行时；LLM 模块设计指南见 `packages/agent-core-v2/docs/en/llm.md`。
- `packages/node-sdk`：公开 TypeScript SDK 及 harness。
- `packages/account`：Kimi OAuth 与托管认证工具。
- `packages/telemetry`：共享客户端遥测基础设施。
- `packages/session-import`：将外部会话转换为单条使用者消息的独立 Node.js 模块，不依赖引擎或 UI；由调用方传入目标会话附件目录与上下文预算。
- `packages/kap-server`：Kimi Code 服务端，基于 `@moonshot-ai/agent-core-v2`，经由 REST（`/api/v1`）与 WebSocket（`/api/v1/ws`）提供 Kimi Agent Protocol（KAP），详见 `packages/kap-server/AGENTS.md` 与 `packages/kap-server/docs/kap.md`。内部反射 RPC 接口 `/api/v1/debug/*` 仅在启用 `--debug-endpoints` 且绑定回环地址时开放，并强制要求 bearer 认证。
- `packages/remote-control`：Kimi Remote Control 隧道客户端，负责向中继注册本机并转发本地服务流量，内置全机范围单实例锁；供 `kap-server`（`/api/v1/remote-control` 开关）与 CLI（`kimi web --remote-control`）调用。
- `packages/klient`：客户端 SDK，契约驱动的 `agent-core-v2` 门面，按子路径（`@moonshot-ai/klient/ipc|memory`）选择传输层；配套 e2e 测试套件同置于此。
- `packages/tree-sitter-bash`：纯 TypeScript 实现的 bash 解析器，仅执行语法解析而不作安全裁决；调用方须将中止或含 `hasError` 的语法树判定为“无法分析”并执行降级处理，与原版 tree-sitter-bash 的差异见该包 README 的 `Known differences from tree-sitter-bash` 节。
- `packages/vite-preset`：共享 Vite 构建配置。
- `packages/acp-server`：Agent Client Protocol（ACP）宿主，直接基于 `agent-core-v2` 构建。
- `packages/product`：客户端与宿主共用的 Kimi Code 产品业务逻辑。
- `packages/migration-legacy`：负责将 `kimi-cli` 历史数据（`~/.kimi/`）迁移至 `kimi-code`（`~/.kimi-code/`）。
- `packages/pi-tui`：终端 UI 库，系自上游 `earendil-works/pi` 的 `packages/tui` 引入的 fork。
- `packages/testkit`：模拟模型与 KAP 测试夹具。
- `tests/scenarios`：真实 KAP 场景测试套件；`tests/scenarios/perf` 为仅夜跑与手动运行的性能套件。
- `tests/e2e`：跨端 E2E 测试套件，同一场景于 TUI、Web、Desktop、ACP 四端运行，仅使用 `testkit` 模拟模型与夹具。

## 交付前验证规范

结束任何代码变更前，必须运行 `pnpm lint`；类型检查与测试依改动影响范围按以下对照表选取执行。本地优先运行与改动相关的测试；全量测试与完整 lint 可交给 CI，本定制线的出包前全量回归按维护手册执行：

| 检查项             | 执行命令                                             | 适用说明                                                                                                                                                                                                                 |
| ------------------ | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 代码规范与仓库检查 | `pnpm lint`                                          | 须以退出码 0 通过。涵盖注释检查、oxlint、`agent-core-v2` 导入边界检查及 `scripts/checks/` 下的守卫、棘轮与说明文件检查。若未改动代码处报错，先执行 `pnpm install` 同步 lockfile 依赖后重试，排除旧依赖引发的类型感知误报 |
| 单项目类型检查     | `pnpm exec tsc -p <目录>/tsconfig.json --noEmit`     | CI 独立检查 CLI 及各子包；桌面端渲染层（`apps/desktop/src/renderer`）经 `pnpm --filter kimi-code-app run typecheck` 检查；`pnpm typecheck` 将先构建各基础库                                                                                |
| 受影响单元测试     | `pnpm exec vitest run --reporter=agent <文件或目录>` | 仅输出失败项，默认不执行全量测试                                                                                                                                                                                         |
| pi-tui 测试        | `pnpm --filter @moonshot-ai/pi-tui test`             | 基于 `node --test` 运行                                                                                                                                                                                                  |
| 定制线台账校验     | `python3 kimicode-ecr-check.py --quiet`              | 退出码 0 表示全部判据通过；用于核验台账判据表全部行及上游引用 hash，条数以脚本当次打印的「判据条数」为准，凡修改定制面文件后均须运行                                                                                            |
| 定制线台账字段校验 | `python3 kimicode-ledger-field-check.py --quiet`     | 退出码 0 表示无新增缺项；已知缺项冻结于 `kimicode-ledger-fields.json`，历史条目缺项属既定事实，新增条目须七字段齐全，凡新增或修改台账条目后均须运行                                                                                          |

- 缺陷修复与新增功能均须按 `tests/AGENTS.md` 的「测试放哪层」选择层级,并在提交正文的「验证情况」一段写明:缺陷修复须附带修复前可稳定复现失败的回归守卫,新增功能须附带一条走正常路径的验收测试。选取跨过实现代码、在依赖方可见的边界上观察的最低一层;模块公开接口可复现时直接测试该接口(对引擎即会话 RPC)。`tests/e2e` 只放各端各自实现的部分与宿主接线,同一行为的其他触发方式放在能复现的最低一层。
- 常规测试运行于 Linux；涉及桌面端等特定路径时，`.github/workflows/desktop-ci.yml` 另在 Windows 上跑一组专项用例。Vitest 全量单测每晚随 E2E 夜跑在 main 上以 Windows 跑一遍，未通过者与 E2E 失败同发一张飞书卡片。要在 Windows 上核对分支，可手动触发 desktop-ci：`gh workflow run desktop-ci.yml --ref <分支> -f tests="<文件或目录>"`，不填 `tests` 时按 `shards` 分片跑全量。凡改动涉及文件路径、子进程、shell 或终端输入，须在提交正文列明核验平台及验证方式。
- 仅限汇报实际运行过的命令及原始结果。未运行的检查项须如实标注“未验证”及原因，严禁将既有失败虚报为通过。

## 运行环境要求

- **Node.js**：`>=24.16.0`（定义于根 `package.json` 的 `engines`；`.nvmrc` 指定为 `24.16.0`，供 nvm / fnm / mise 选用）。
- **pnpm**：`10.33.0`（定义于根 `package.json` 的 `packageManager`）。
- 因 `.npmrc` 启用了 `engine-strict=true`，Node.js 版本不满足时 `pnpm install` 将直接失败。

## Monorepo 工作区维护

- `pnpm-workspace.yaml` 为工作区成员的权威定义，但 `flake.nix` 中同时存在**硬编码**的 `workspacePaths` 与 `workspaceNames` 列表。
- **每次新增或移除工作区包，均须同步更新 `pnpm-workspace.yaml` 与 `flake.nix`，覆盖全部子包（含无上游依赖的叶子包、测试包及 e2e 包）**：
  - `pnpm-workspace.yaml` 采用通配符（`packages/*`、`apps/*`）自动收录多数子包，而 `flake.nix` 依赖手工维护，极易遗漏；
  - `flake.nix` 的 `workspacePaths` 遗漏路径将导致 Nix 构建的 `src` 文件集静默丢弃对应文件；
  - `flake.nix` 的 `workspaceNames` 遗漏包名将导致 `pnpmConfigHook` 因未拉取依赖而构建失败。
- `scripts/check-nix-workspace.mjs` 仅校验 `@moonshot-ai/kimi-code` 的传递依赖闭包，即使校验通过仍须手工核对闭包外子包。

## 通用编码规范

- JS/TS 源码严禁编写注释。`pnpm lint`（`scripts/check-comments.mjs`）将拦截所有常规注释，仅放行工具指令（`@ts-*`、`oxlint-`/`eslint-` 禁用指令、`prettier-ignore` 等）、shebang、`/// <reference>` 及 JS 文件中仅含单标签的 JSDoc `@type` 类型断言。须通过清晰命名、严格类型及代码结构自解释；业务约束应转化为类型定义、单元测试或 lint 规则，而非注释。
- `.commentignore`（采用 gitignore 语法）所列路径豁免上述检查。未经使用者要求，严禁修改该类文件既有注释，亦严禁擅自向 `.commentignore` 追加条目。
- 可选对象属性的类型声明无须冗余附加 `undefined`：
  - 规范：`interface Options { user?: User }`
  - 不规范：`interface Options { user?: User | undefined }`
- 仅含单个参数的内部方法，不得为追求形式统一而强行包装为 options 对象。
- 仅按抽象层级拆分函数，确保单个函数维持同一抽象层级的叙述连贯性（Step-down Rule）；不引入新抽象层级的包装函数（尤其是单调用点函数）应直接内联。
- 除各包入口 `index.ts` 外，其余 `index.ts` 优先采用 `export * from './module';` 形式导出。
- 除非使用者明确要求，不得为对外兼容牺牲代码质量。任何行为变更严禁静默发生：须在提交正文“行为变化”段显式声明；破坏性变更须按 `01-commit-message` 技能的删除类提交四要素（时间、原因、影响、备份位置）记录，并在实施前暂停等待使用者确认。

## 测试规范

- 编写测试前须先阅读[测试指南](tests/AGENTS.md)，仅在模块内无适配测试文件时新建。
- 测试失败时，须先对照 issue、需求规格或已发布契约核实预期行为，再定位故障根因，严禁将当前错误输出直接复制为期望值：
  - 若需求有意变更行为，须同步更新实现、断言及相关文档，并在提交正文声明行为变化；
  - 若实现违背契约则修复实现；若测试夹具、工具或环境异常则修复对应环节后复测；
  - 若怀疑既有断言有误，须列明疑点及契约依据，严禁为迁就本次改动通过而擅自修改断言。
- 严禁通过削弱断言、删除用例、插入 sleep 或超时等待、循环重试或未审阅 diff 即覆盖快照等手段使测试通过。受 lint 管控的 Vitest 文件中，`.only` 将直接报错，禁用测试（含 `.skip`）违规数按文件冻结，固定等待按文件冻结于 `scripts/checks/fixed-waits.mjs`；不得直接写 `process.env`，由 `scripts/checks/process-env-writes.mjs` 检查，改用 `vi.stubEnv`，testkit 预设在每条用例前后还原它；`pi-tui` 及 `.mjs` 的 `node:test` 用例由人工评审把关。
- 面对不稳定（flaky）测试，严禁跳过、加 sleep 或重试：须定位根因并彻底修复；仅在穷尽排查仍无法定位根因时允许删除，此为删除失败测试的唯一合法例外。
- 改写、移植或迁移代码导致旧测试移除时，除非明确废止该行为，否则须将原有断言完整迁移至新代码路径。
- 删除测试用例时，须在提交正文列明被删用例、原覆盖契约、删除原因及接替验证该契约的用例；若属最后一道覆盖，须明确披露丧失的保障并交由使用者决策。
- 修改或删除守护契约文件（见“代码评审规范”）的测试或快照前，须先暂停并向使用者请示。
- 同一测试失败修复三次仍未通过时，须立即停止，向使用者汇报已尝试方案及怀疑方向。推送后 CI 失败最多修复两轮，仍未通过则交由人工介入。

## 行为变更前置核查

- 代码移植、改写或文件迁移，严禁与功能行为变更混置于同一笔提交。
- 新增状态、枚举列表或映射表前，须先检索既有归属并优先复用，严禁重复造轮子。
- 新增事件、消息类型或枚举成员时，须同步更新全部对应分支处理逻辑，严禁在 `default` 分支静默吞没。
- 对照本仓库历史高发缺陷场景，逐项核查本次改动：
  - 恢复或回放旧版本写入的历史会话；
  - 会话执行中途发生服务端或 CLI 重启；
  - 回合进行中异步到达的事件（后台任务结果、排队/插话消息、审批请求）；
  - 任务执行期间触发取消、撤销或上下文压缩；
  - 双客户端并发连接同一会话；
  - Windows 路径格式、CRLF 换行符及 UTF-8 BOM 兼容；
  - 无效或不完整配置：必须明确报错提示，严禁静默忽略。
- 执行提交前，须对照下文“代码评审规范”逐条自检 diff。

## 实验特性管控

- 未公开的功能须置于实验开关保护之下，未配置时一律默认关闭，注册结构不设 `default` 字段。全量转正时直接移除开关；某端先行转正时，在 `stages` 里把该端设为 `'ga'`——该端实验列表不再显示它，也不受该档案 `config.toml` 子表里写入的关闭值影响。
- 实验开关分 `beta` 与 `experimental` 两档，`config.toml` 按宿主档案拆成 `[experimental.cli]`（`kimi`、`kimi web`、`kimi rc` 共用）与 `[experimental.desktop]`（桌面端及其 Remote Control Web 共用）两张子表；跨端功能共用单一规范 ID，不得拆出 `_app` 变体。
- `KIMI_CODE_EXPERIMENTAL_<NAME>` 控制单项开关（桌面端不从登录 Shell 导入 `KIMI_CODE_EXPERIMENTAL_*`）。`KIMI_CODE_EXPERIMENTAL_FLAG` 与对应子表的 `beta = true` 只开启全部 `beta` 功能，不开启 `experimental` 功能。
- 生效优先级：`beta` 档为单项环境变量 > Beta 总开关（`KIMI_CODE_EXPERIMENTAL_FLAG` 或 `[experimental.<profile>].beta`）> `[experimental.<profile>].<id>` > `false`；`experimental` 档为单项环境变量 > `[experimental.<profile>].<id>` > `false`。
  - `packages/agent-core-v2` 与 `kap-server` 模块不设集中开关目录，须在所属领域模块里用 `registerFlagDefinition` 声明各端 `stages` 与 `effectTiming`，并经由 `IFlagService.enabled(id)` 判定生效状态。
- 新增实验开关在各端默认设为 `'experimental'`。某端升入 `'beta'` 会对该端开启 Beta 总开关的使用者默认生效，没有明确要求与可用性验证依据时不得直接设为 `'beta'`。阶段按端独立演进且流转可逆：某端已处于 `'beta'` 的功能若在该端推倒重做交互或核心实现，须把该端退回 `'experimental'`，不影响未重做的其他端。
- 正式功能不得依赖仍处于 `'experimental'` 或 `'beta'` 阶段的能力。建立在未转正实验能力之上的入口、界面或子功能，须直接复用底层实验开关；或使用在对应端阶段不高于底层开关的独立开关（底层为 `'experimental'` 时上层不得设为 `'beta'`），并同时校验底层开关已启用。除非先把底层能力独立转正。

实验开关阶段 `'canary'` 表示 Canary 先行转正：在 Canary / Preview / 本地开发构建中默认开启，不在「设置 → 实验室」展示，正式版强制关闭，集中在 Canary 菜单（`apps/desktop/src/renderer/components/DebugMenu.vue`）中显式查看与调试切换。

## 技能体系

本仓技能分置两处，须严格区分。上游官方技能位于 `contributing/skills/*/SKILL.md`，具体操作细则留存于技能正文，不复制到 `AGENTS.md`；本定制线自有技能位于 `.kimi-code/skills/`（不入库，见“仓库性质”），随 0802 仓规则体系统一维护。

上游技能目录不在项目级技能发现路径内（该机制只扫描 `.kimi-code/skills` 与 `.agents/skills`），故调用时须显式读取 `contributing/skills/<技能名>/SKILL.md`，不经 `Skill` 工具加载。

**上游技能清单（`contributing/skills/`，共 8 项）**：

| 技能             | 触发场景                                                  |
| ---------------- | --------------------------------------------------------- |
| `write-tui`      | 编写或修改 `apps/kimi-code/src/tui` 下终端界面代码        |
| `write-pr`       | 创建或更新 PR 描述                                        |
| `gen-changesets` | 生成 changeset（判定是否需要、目标包、版本级别及措辞）    |
| `gen-docs`       | 代码改动影响产品行为或使用者体验，需同步更新使用者文档    |
| `translate-docs` | 在 `docs/zh/` 与 `docs/en/` 间翻译并同步双语文档          |
| `review-pr`      | 评审 PR（仅限使用者明确要求时调用）                        |
| `pre-changelog`  | 合并发版 PR 前预览 CLI 与桌面端中文更新日志               |
| `sync-changelog` | 同步 CLI 发布日志至文档站，或为桌面端更新弹窗准备双语日志 |

**本定制线技能清单（`.kimi-code/skills/`，共 8 项；内容与 0802、798x 两仓完全一致，修改须三仓同步）**：

| 技能                          | 触发条件（以文件 frontmatter 的 `whenToUse` 为准）                      |
| ----------------------------- | ----------------------------------------------------------------------- |
| `01-commit-message`           | 即将执行任意 `git commit`                                               |
| `02-context-archive`          | 上下文压缩、超长指令、长会话持续推进、即将派发 2 个及以上子代理         |
| `03-cross-ref-sync`           | 修改规则文档节编号/节标题、`SKILL.md` frontmatter 或 hook stderr 字符串 |
| `04-delegate-to-agent`        | 使用者明确指令或授权范围内派发子代理                                      |
| `05-naming-discipline`        | 编写 commit message、docs、`SKILL.md`、hook stderr 或在回复中设立编号   |
| `06-pre-destructive-snapshot` | 执行任何破坏性操作前                                                    |
| `07-session-resume`           | 新会话首条消息为任务指令，或本会话未读规则文档却即将执行仓内文件操作    |
| `08-upstream-pull-only`       | 拉取上游、同步 `origin` 或执行任何 `git push`                           |

`.kimi-code/agents/repo-explore.md` 为本线只读探索子代理模板（仅限纯机械统计，涉及判断的任务须使用 `coder`）。派发规范见 `04-delegate-to-agent`，本仓核心约束为：发起权归属使用者、类型统一选用 `coder`、一律后台派发。

上游技能中的 `write-pr`、`review-pr`、`gen-changesets`、`pre-changelog`、`sync-changelog` 仅服务于上游 PR 流程，本定制线属单人仓库不走 PR 与 changeset 流程；`write-tui`、`gen-docs`、`translate-docs` 仍具直接复用价值，需要时按上列路径显式读取。本线提交严格依 `01-commit-message` 执行，版本号采用 `-custom` 后缀，出包按维护手册执行。

## 说明文件维护规范

- 若代码改动导致某份 `AGENTS.md` 中的事实陈述（路径、命令、项目地图）失效，须在同一笔提交内同步更新。
- 新增或修订团队流程与经验性规则须独立提交（不夹带代码改动）；随实现生效的新接口契约、架构约束及具备明确风险依据的预防措施，须与引入它们的代码同笔提交。
- 跨任务通用规则写入根目录 `AGENTS.md`，局部规则就近写入对应子目录 `AGENTS.md`。
- 项目地图中每个工作区包严格限定为单行概述，深入细节写入各包专属 `AGENTS.md`。
- 凡可通过 lint 规则、自动化测试或校验脚本拦截的错误，优先通过工程检查实现而非仅写文字规则；已有自动化检查兜底的规则，须在旁注明对应检查项。
- 说明文件修订须保持聚焦并具备源码事实支撑。
- 将实践经验固化为团队规则前，须确认同类失误已发生至少两次、该规则能实质改变 Agent 行为，且具备半年以上的长期有效性。
- `pnpm lint` 中的 `scripts/checks/instructions.mjs` 会自动校验所有 `AGENTS.md` 中的行内链接及反引号仓库路径是否存在。若需引用仓库外部路径或构建产物，须将其登记至 `scripts/checks/instructions.json` 的 `unresolved` 列表并注明理由。

## 发布与出包规范

本定制线不采用上游 changeset 与 release 分支流程（上游文档与技能原文仅作参考保留）。本线版本号统一采用 `<上游版本>-custom` 格式，当前值定义于 `apps/kimi-code/package.json` 的 `version` 字段；出包步骤见 `docs/kimi-code定制线维护手册-v4.md` 第五章，产物身份与校验项见该手册及台账对应轮次。

正式公开发布动作（npm 发布、GitHub Release、扩展市场上架、CDN 上传）均属上游维护者职责，本定制线不执行。

## 日常工作流约束

- 检索代码优先使用 `rg` / `rg --files`。
- 设计改动方案须优先遵循既有架构边界与局部代码惯例。
- lint 报错须通过修复代码本身解决。严禁为强行通过检查而滥加禁用指令、擅改 `.oxlintrc.json` 或 `.oxlintrc.ratchet.json`、覆写 lint 快照或调高 `scripts/checks/baselines/` 中的棘轮基线;若规则确不适用,须暂停并向使用者汇报。确需添加禁用指令时,须注明规则名并在 `--` 后阐明原因(修改 `.oxlintrc.json` 将被 `scripts/checks/guards.mjs` 捕获,新增违规将被 `scripts/checks/ratchet.mjs` 拦截,`.oxlintrc.ratchet.json` 关闭或改动 `.oxlintrc.json` 的规则时亦会报错;`.oxlintrc.ratchet.json` 的其他改动与基线文件的改动依赖评审把关)。
- `.oxlintrc.ratchet.json` 所列规则的历史违规按文件冻结于 `scripts/checks/baselines/oxlint-ratchet.json`。新增代码严禁引入新违规;修复历史违规后,运行 `node scripts/checks/ratchet.mjs --update` 同步下调基线。`pnpm lint` 只用这份配置跑一遍 oxlint:`.oxlintrc.json` 的规则报 error,必须零发现;这份配置新增的规则一律为 warn,发现数与基线对比。
- 严禁运行 `pnpm lint:fix`：部分 oxlint 自动修复会改变运行时语义（如 `unicorn/no-unnecessary-await` 移除 `await` 将改变后续代码执行时序）。
- 公开文本与测试数据中须使用中性占位符（如 `example.com`、`example.test`、`YOUR_API_KEY`）替代真实内部标识。提交前须指派只读审查确认 diff 未泄露环境相关内部标识。
- 模块导入优先采用 `import ... from '#/...'`（与 `import ... from '@/...'` 等效）。
- 严禁提交临时草稿或探索性产物。过程记录与草稿须统一存放于 `tmp/ai-sessions/`（已纳入 `.gitignore`），不得置于仓库根目录或源码树内。以下文件严禁暂存（stage）：
  - Agent 工作笔记、交接或总结文档（如 `HANDOVER-*.md`、`HANDOFF-*.md`、`handoff.md`）；
  - 临时 UI/UX 原型或设计稿（如根目录或 `design/` 下的 `*-designs.html`、`*-mockup.html`、`*-demo(s).html`）。仓库内唯一应受版本跟踪的 `.html` 文件为 Vite 入口 `index.html`。
- 执行提交前须运行 `git status` 与 `git diff --staged --stat`，将命中上述模式的文件移出暂存区。

## 代码评审规范

本节保留上游在无 PR 场景下依然成立的六项核心准则（已剔除 PR 与 changeset 前提）；仅适用于 PR 评审的两项条款移至文末附录。

### 1. 提示词文本即核心行为
编辑或删除 `packages/agent-core-v2/src/**/*.md` 下的任何语句（含系统提示词、工具描述、提醒、覆盖层及内置技能），均会直接改变所有接收该文本的 Agent 行为。“无测试引用该语句”不构成无影响的证明。修改时须在提交正文明确列明：受影响人群（全量会话、plan 模式、Tower 等受开关控制的功能）、原语句所施加的约束、依赖方，以及修改后的替代约束机制。本定制线核心工作涉及大量提示词改动，此项为最高优先级防线。

### 2. 契约文件高危警戒
以下文件定义跨组件或对外接口契约：`packages/agent-core-v2/docs/` 下的清单文件（`config-manifest.toml`、`wire-manifest.d.ts`、`state-manifest.d.ts`）、`packages/kap-server/schema/contract.txt`、`packages/kap-server/docs/kap.md`、`packages/node-sdk/src/index.ts`、`packages/agent-core-v2/src/features/externalHooks/`、`packages/acp-server/` 及 `apps/kimi-code/src/cli/`。其下游消费方涵盖桌面端与 Web 端、经由 KAP 驱动会话的外部 Agent/机器人、VS Code 扩展、Zed 等 ACP 客户端、SDK 使用者、hook 脚本及解析无界面输出的外部程序。修改上述文件时，须在提交正文列明全部受影响消费方，并阐明旧版本数据与客户端的兼容方案。

### 3. 严防静默失败
导致系统静默忽略配置、静默批准或跳过动作、或静默丢失数据的变更属最严重缺陷——因使用者无法获得任何异常信号，亦无从反馈排查。

### 4. 显式列明行为变更
除非提交正文明确声明，否则修改前可正常处理的全部输入（含配置项、环境变量、CLI 参数、模型返回结构、旧版本会话、客户端请求及 hook 载荷）在修改后须保持行为一致。凡删除或收窄分支、条件、默认值或提示词语句，须核查原命中路径的新去向；凡新增条件，须核查是否误截获既有输入。若分支条件发生位移，严禁宣称路径“未变”，须在提交正文如实说明。

### 5. 变更默认值或移除行为须提供回退通道
修改默认值或移除既有行为将波及全部既有使用者，须同时满足三项要求：（1）提交正文明确说明使用者丧失的行为，而非仅陈述新默认值；（2）提供配置项、环境变量或开关形式的回退通道（逃生口），或在提交正文记录使用者的明确同意；（3）补充自动化测试，为仍依赖旧行为的场景固化兼容保障。

### 6. 移植与重构须附带旧路径功能对照清单
凡替换或绕开既有执行路径的改动，须完整列示旧路径涵盖的全部能力（含支持的环境变量、回退逻辑及输入格式），并逐项标明在新路径中的对应位置。静默遗漏任何既有能力均属功能回归，而非代码清理。本定制线涉及大量改写与中文化，本条与前条同为核心准入门槛。

## 附录：仅适用于 PR 评审的上游条款

以下两条以“存在 PR 与外部评审者”为前提，本单人定制仓不适用，保留原文仅作上游同步对照与回写参考：

- 评审范围：仅评审 PR 相对于 base 的 diff；PR 未触及代码中的既有问题仅作非阻塞备注。同类问题一次性报全，避免多轮零散反馈。不提纯风格或个人偏好意见，每项问题须标注级别（P0 阻塞 / P1 应修复 / P2 建议）。复审采用增量模式，仅审查上次评审后的新增改动；将已解决讨论视作定论前须核实当前源码。各领域规范归属各自正式文档：changeset（`contributing/skills/gen-changesets/SKILL.md`）、注释（“通用编码规范”）、PR 描述（`write-pr` 技能）。
- 创建 PR 前须先依上一节自检 diff；本定制线无 PR 流程，改为执行提交前调用 `01-commit-message` 核验提交信息。
