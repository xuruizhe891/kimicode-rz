# kimi-code 定制线参照手册

本手册与 `docs/kimi-code定制线维护手册-v4.md`（下称作业手册）成对使用。作业手册只载作业步骤与停止条件；凡属判据、对照表、登记与索引者，悉载于本手册。

**分工判据**：读者读毕一段，若须据此执行一个动作，该段属作业手册；若该段用于查对，诸如某现象属何类、某英文串应换成何者、某条失败当归入何条根因，则该段属本手册。两处出现同一内容时，以本手册为准。

**节号之性质**：本手册各节保留其在作业手册中之原编号，即 3.4、3.6、4.5、4.7、第六章、第八章、附录 A、B、C。其故在于台账与索引册中存在大量按节号写成之引用，编号一经重排，此等引用悉数失效。原编号在此只作稳定标识，不表示章节归属，亦不表示本手册之章序。

## 目录

| 本手册节 | 内容 | 原编号 |
|---|---|---|
| 一 | 术语与定制面分类 | 附录 A |
| 二 | 本机环境差异 | 3.4 |
| 三 | 写入与编辑工具之已知行为 | 3.6 |
| 四 | 本线定制打破上游测试之判据与英中对照 | 4.5 |
| 五 | 判定方法五条纪律 | 4.7 |
| 六 | 全量回归之验证强度与失败归类 | 第六章 |
| 七 | 待验证登记 | 第八章 |
| 八 | 历史章号沿革 | 附录 B |
| 九 | 复核索引 | 附录 C |

---

## 一 术语与定制面分类

### 仓库与提交

| 词 | 含义 |
|---|---|
| 上游 | 官方仓库 `https://github.com/MoonshotAI/kimi-code`，git 远程名 `origin`。只拉取不推送，该 remote 之 push 地址已置为无效字符串 |
| 自有远程 | 私有备份仓库，git 远程名 `github`。推送由使用者亲手执行 |
| 上游树提交 | 一轮同步之第一笔提交，文件树与上游某笔提交完全相同，不含本线改动 |
| ECR 层提交 | 一轮同步之第二笔提交，只含本线改动 |
| 上游端点 | 上一轮合入之上游提交，以 `git merge-base HEAD origin/main` 求得 |
| 工作区、索引、HEAD | git 之三个位置：磁盘实际文件；`git add` 后待提交内容；当前分支指向之最后一笔提交 |

### 定制面与分类

| 词 | 含义 |
|---|---|
| 定制面 | 本线相对官方代码之全部改动，按文件计件 |
| 定制件 | 定制面中之单个文件 |
| ECR | 本线变更登记编号，形态 `ECR-YYMM-NNN`，年月加当月顺序号，编号一经分配不改写 |

定制面按改动性质分八类。类名说明内容，序号只表排列顺序。

| 类 | 类名 | 所为何事 | 审批 |
|---|---|---|---|
| 一 | 工具描述中文化 | 整份工具说明译为中文 | 使用者逐件审核 |
| 二 | 压缩模板中文化 | 压缩指令模板与摘要前缀 | 使用者逐件审核 |
| 三 | 源码中文常量 | 写在 `.ts` 中之提示词段落 | 使用者逐件审核 |
| 四 | 提示文本改写 | 将已禁用工具之名换成等价说法，改后仍是英文 | 使用者审核等价性 |
| 五 | 引擎行为限制 | 超时上限、子代理清单、参数类型归一 | 使用者批准后实施 |
| 六 | 测试适配 | 因上述各类改动而调整之测试期望值 | 自行处理，事后报告 |
| 七 | 仓库基建 | `.gitignore`、备份与同步与核查脚本、版本号后缀 | 自行处理，事后报告 |
| 八 | 本线文档 | 作业手册、本手册、台账、清单、演进图、Tower 说明、三份查阅资料与索引册、手册备份存档 | 自行处理 |

件数以 `verify` 第六项当次实测为准。件数随定制推进逐轮上升，引用前须当次重取，不得沿用旧值。审批之判定式见作业手册 4.2：改模型读到之内容者须审核，改引擎行为者须批准。

### 同步过程之状态词

| 词 | 含义 |
|---|---|
| 交集 | 上游本轮改动过之文件与本线定制件之重合部分 |
| 冲突件 | 交集中经三路合成后仍带冲突标记之文件 |
| 三路合成 | 以合并基点、本线 HEAD、上游三份内容合成一件文件，较两两比较可靠 |
| 快照类 | 内容主要为内嵌期望输出之测试文件。上游改实现时整件换上游版再重录；取上游版之前须先看本线在该件改过何物 |
| 定制内容类 | 含中文或本线特有行为断言之文件。以上游版为底，将本线那处改动补回 |
| 纯表述变动、纯逻辑变动、第三种形态 | 上游一笔只改模型可见文本、只改实现、两者同改。定义与处置见作业手册 4.1 |

### 核查与台账

| 词 | 含义 |
|---|---|
| 定制存在核查 | 按台账判据表逐条核对定制是否仍在，以 `python3 kimicode-ecr-check.py` 执行 |
| 判据表 | 台账第六章之表格，每行含编号、路径、特征串、期望形态 |
| 特征串 | 一段独有文字或标识符，命中即说明本线那处改动仍在 |
| 期后注记 | 台账条目末尾追加之带日期段落，记上游后续改动对该条之影响 |

### 环境与工具

| 词 | 含义 |
|---|---|
| hook | 运行环境对命令之拦截规则，配置在仓库外，拦截时返回提示文字 |
| oomd | systemd-oomd，内存不足时按进程组整组结束进程之服务 |
| 现役程序 | `~/.kimi-code/bin/kimi`，正在运行之程序文件 |
| 冒烟测试、全量回归 | 验证程序能启动且基本功能正常之最短测试；跑全部测试用例 |

---

## 二 本机环境差异

下列失败已在本机实测确认。全量回归见之时，按对应条目归类，不必重新排查。新根因查清后，补入本表与第六节根因表。

**第一条：测试临时 git 仓库需全局身份**。`test/features/tower/store.test.ts` 失败，报 `git commit` 作者身份未知。已设全局 `user.name` 与 `user.email`；换机重装后如再现，先查全局身份。

**第二条：git 消息随系统语言本地化**。`test/features/tower/store.test.ts` 之断言匹配英文 `/already exists/`，本机中文环境输出「致命错误：…已经存在」，固定失败。同类：`test/app/worktree/worktreeService.test.ts` 之 `locked`、`submodules` 两条，实得为「致命错误：无法删除一个锁定的工作区」与「致命错误：无法移动或删除包含子模组的工作区」；该文件 `creates a detached checkout` 一条断言 `HEAD is now at`，实得为 git 中文输出。官方英文环境不触发。使用者已决定登记为环境差异，不改测试；`worktreeService.test.ts` 以 `LC_ALL=C` 单跑 85 过 1 跳，可作该登记之实证。

**第三条：oauth 测试超时**。`test/mcpCore/oauth/` 下报 `Test timed out in 15000ms`。判据三条：该文件在本线 HEAD 与 `origin/main` 之 blob 相同；纯上游目录单跑同样失败；全部为超时而非断言失败。失败条数与具体文件每次浮动，判据为全部在该目录下且均为 15000ms 超时，非固定条数。浮动幅度不得当作「已修好」或「已变坏」。

**第四条：`KIMI_CODE_NO_AUTO_UPDATE=1` 使更新用例必然失败**。`preflight.test.ts` 大批失败，且全为「应发起更新而未发起」类，`env -u` 后全过。此系更新阻断生效，非缺陷。跑测试时去掉该变量。

**第五条：仓库路径含空格致 `URL.pathname` 返回 `%20`**。位置判据为「将 URL 转为文件路径且用了 `.pathname`」，即搜索 `import.meta.url` 后看同行有无 `URL(` 与 `.pathname`，剔除以 `fileURLToPath` 处理者与浏览器 `location.pathname`。2026-11-26 实测有风险之位置五处，行号与条数随上游变化，以当次搜索为准；当时合计影响 82 个用例、12 个测试文件。

机制：仓库路径 `/home/rz/Openwrt Developer/kimi-code` 含空格，`URL.pathname` 将空格编码为 `%20`，取值方取得字面含 `%20` 之路径，夹具 `cp()` 得 `ENOENT`，MCP 子进程起不来，导致等连接超时或状态 `failed`。与 `ECR-2608-011` 所修者同类。**当前决定为不修**：此五处皆在零定制包，改动之将各扩一件定制面，每轮同步多几件可能冲突之文件；上游 CI 之检出路径不含空格，官方不可见此缺陷。若欲修，一处改法为 `fileURLToPath(new URL(...))`，并补 `import { fileURLToPath } from 'node:url'`。判据：错误信息含 `%20`，或 MCP 用例报超时时先查该文件有无 `.pathname`。

**第六条：Electron SUID 沙箱**。`chrome-sandbox` 权限非 root:4755 时，Electron 启动即中止。Electron 层之 smoke 原在 `e2e-smoke.yml`，该 workflow 已被上游删除，见 6.4；沙箱问题本身仍在。

**第七条：本机 I/O 慢**。`release-artifacts.test.ts` 之压缩用例在 `dist-native/bin/linux-x64` 下创建 48MB 假二进制再压缩，超时 5000ms。不影响真产物。

**第八条：minidb 读模型时序（已不适用）**。`packages/minidb` 于 2026-12-05 随上游 `#4845`（`827dc5f507`）删除，本条不再出现，编号保留以免既有引用断链。

**第九条：jsdom 用例超时**。报 `Test timed out in 5000ms`，位置为 `tests/renderer/browser-overlay-*`，属 jsdom 环境，单跑亦超时；`--testTimeout=30000` 下全过。用例逻辑本身通过，五秒阈值在本机 jsdom 环境下不足。2026-11-28 实测：`browser-overlay-annotation-shortcut.test.ts` 单跑三次皆超时 5003ms，放宽超时后三条全过。

**第十条:测试隔离屏蔽全局 git 身份**。上游 `#5859` 与 `#5866` 引入 testkit preset,以 `GIT_CONFIG_NOSYSTEM=1` 与 `GIT_CONFIG_GLOBAL=<testkit>/fixtures/gitconfig` 隔离测试进程之 git 配置;该 fixture 仅设 `core.excludesFile` 与 `core.attributesFile`,不含 `user.name` 与 `user.email`。临时仓库无局部身份时,`git commit` 报「作者身份未知」。判据:错误为「作者身份未知」且 `git config --global user.name` 有值;单跑 `packages/agent-core-v2/test/features/tower/store.test.ts` 复现 2 条,`packages/agent-core-v2/test/features/tower/towerService.test.ts` 复现 1 条。处置:登记为环境差异,不改测试。2026-12-03 第 34 轮实测。

**第十条之补记(2026-12-11 第 41 轮)**。本轮实测该根因有两层。其一,身份缺失如上。其二,`packages/agent-core-v2/src/features/tower/protocol/git.ts` 第 121 至 136 行的 `gitCommit` 在首次提交失败后以英文正则 `/identity unknown/` 匹配 stderr 再带 `-c user.name=Kimi Tower` 重试;中文 locale 下 git 输出「作者身份未知」,该正则不匹配,重试分支不进入,故即使补上身份亦不能靠该重试恢复。处置:运行 tower 测试时加 `LANG=C LC_ALL=C`,当次 `store.test.ts` 与 `towerService.test.ts` 得 425 条全过。该正则依赖英文属上游实现,本线不改。

---

## 三 写入与编辑工具之已知行为

下列行为属本机工具链之机械特性。按正向做法操作即可避免，实测记录在案。

**第一条：`Edit` 之 `old_string` 含而 `new_string` 不含之行，会被静默删除**。实测两种形态。其一，跨表格行时 `new_string` 只写一行，吞掉相邻行间之换行。其二，`old_string` 顺带写入不该改之行，`new_string` 忘保留之，该行被整行删除。

正向做法：`new_string` 中显式写出 `old_string` 所覆盖之每一行，须改者写新值，不改者原样抄回；改毕以 `git diff` 逐行看，不得只看 `numstat`，因一行变两行在 `numstat` 上看不出。

**第二条：全角与半角标点在 `Read` 输出中肉眼不可分辨**，全角冒号、括号、逗号尤甚。手写 `old_string` 常因全半角失配而报「old_string not found」，肉眼看不出差异。

正向做法：匹配失败且肉眼无差异时，写 python 脚本按行前缀加行号区间定位、整行替换；先以 `--dry` 打印，命中计数不符则整体拒绝写入，写后读回。或先用脚本打印目标行之 `repr`，逐字符核对。

**第三条：`Edit` 视图过期**。文件被脚本或其他写入改动后再 `Edit`，会报内容过期。正向做法：重新 `Read` 目标区域后再改；同一文件连续修改时，每次改前确认视图为当次者。

**第四条：hook 拦截之命令形态**。实测清单如下：`tee`、`head`、`tail`、`sed`、`awk`、`grep -v`、内联 `python3 -c`、命令替换 `$(...)`、`git log` 条数少于 50、两个以上筛选工具连用、含空格路径之 glob。

正向替代：输出直接看，或写入文件后先 `wc -l` 再按行号区间读；复杂替换写脚本至 `tmp/` 下执行；`git log` 自 `-n 50` 起；路径含空格时于仓库目录下用相对路径。

---

## 四 本线定制打破上游测试

本线之常量与中文化会改变运行结果，上游依上游形态写成之测试断言，在本线形态下失败。子形态有三，判据各异。

**第一类，压缩产物保留策略所致条数与下标偏移**。2026-08-27 至 2026-12-11 期间本线取最小残片方案，即 `COMPACT_USER_MESSAGE_MAX_TOKENS` 为 2、`COMPACT_USER_MESSAGE_HEAD_TOKENS` 为 1，见 `ECR-2608-003`，上游为 20000 与 2000。2026-12-11 起本线改为双零，即 `COMPACT_USER_MESSAGE_KEEP_TOKENS` 为 0，见 `ECR-2612-012`，压缩产物不保留任何用户原始消息。两形态下上游按大预算写成之用例皆在本线触发省略标记，期望条数与实际条数差一，实得文本含本线中文省略标记。

处置按文件所在位置分两种：定制面内之测试文件按本线形态改断言，先例见 `ECR-2611-004`，即改期望值、不改实现与常量、补结构断言；零定制包之测试文件不改，登记为已知失败。改之等于将零定制包拉入定制面，每轮同步多一件交集处置，违背定制面最小化原则。`apps/vis/server/test/lib/context-projector.test.ts` 属后者，见 6.2 根因表。

**第二类，中文提示词长度所致 token 数字偏移**。上游按英文提示之 token 将断言数字写成固定值，本线中文版字符构成不同，估算值亦不同。例如 2026-11-27 第 23 轮，上游按英文指令估 1215，本线中文版实得 1758，差值 543 可用本仓算法精确复算，即 `src/session/tokenCounting/tokens.ts` 之 `ceil(ascii/4) + 非ascii`，逐字符按码位 127 分界。处置同第一类：将数字改成本线实得值，不改实现，不改文本。

**第三类，本线中文化所致英文断言失配**，按「该串在上游之改动频率」分两档处置。判据非文件是否在定制面内，而为「改此条断言是否会使后续同步付出更多冲突处置」。机械量算：对目标路径与目标字符串各跑一次 `git log --format=%h -S'<字符串>' origin/main -- <路径>`，得该串在上游被改动过之提交数。

| 该串在上游之改动次数 | 处置 | 理由 |
|---|---|---|
| 零至二次 | 改断言为本线实得之中文串，并将「英文串对应中文串」之对照记入本节附表 | 上游几乎不动此行，冲突概率极低；长期挂红会使第六节根因表失去判别力，本线定制所致失败与环境差异混于一处，新回归更难识别 |
| 三次及以上 | 不改，登记为已知失败，归入 6.2 根因表「本线中文标题」行 | 每次上游改此行皆可能触发三路合成冲突，逐轮返工成本高于挂红 |

2026-11-30 第 30 轮实测之七个候选文件、二十条失配，该串上游改动次数全部为一次，`Task requirements:` 为二次，文件级改动却达 22 至 97 次。文件频繁改，不代表性断言行会被改。此判据纠正原「零定制包一律不改」之一刀切。

**改断言之代价**。零定制包之测试文件改断言后即转为本线定制件，下一轮同步多一件交集。2026-12-11 第 41 轮按「零至二次」档改 `packages/agent-core-v2/test/integration/conversation/testkit-model.test.ts` 之两处断言，定制面由 149 件增至 150 件。改前须先确认该串确属本线中文化所致，而非上游行为变更：后者之判据见 6.2 根因表「上游行为变更」行，即该文件 blob 与 `origin/main` 相同。

**已知例外**。若失败由环境差异引起，如 `%20`、locale、jsdom 超时、Electron SUID、I/O 慢，一律不改，登记于第二节与 6.2。区分方法：以 `git stash` 前后单跑该文件，通过即环境差异；两态皆失败且实得文本为中文，即本线定制。

**英文串对应中文串对照表**

本表为第三类处置之判据数据源。新增条目须对 `origin/main` 副本以 `grep -c` 核零命中。

| 文件 | 英文串 | 本线串 | 采集日期 |
|---|---|---|---|
| `packages/agent-core-v2/test/features/compaction/fullCompaction.test.ts` | `Context compaction is complete — continue the work that was in progress when it began.` | `压缩已完成，继续压缩开始前正在进行的工作。` | 2026-11-30 |
| `packages/agent-core-v2/src/features/notify/tools/notify-user/notify-user.md`，影响断言 `'When to use'` | `When to use` | `何时使用` | 2026-11-30 |
| `packages/agent-core-v2/src/features/notify/notifyUserNudge.ts`，影响断言 `'N rounds of tool calls'` | `rounds of tool calls` | `轮工具调用` | 2026-11-30 |
| `packages/agent-core-v2/src/features/plan/injection/plan-mode-full-reminder.md` | `Plan mode is active` | `Plan 模式已生效` | 2026-11-30 |
| `packages/agent-core-v2/src/features/plan/injection/plan-mode-exit-reminder.md` | `Plan mode is no longer active` | `Plan 模式已不再生效` | 2026-11-30 |
| `packages/agent-core-v2/src/features/sessionInit/profile/init.md` | `Task requirements:` | `任务要求：` | 2026-11-30 |
| `packages/agent-core-v2/src/app/agentProfileCatalog/system.md` | `You are Kimi Code CLI` | `你是 ${product_name}`，其中 `DEFAULT_PRODUCT_NAME = 'Kimi Code CLI'`，见 `profile-shared.ts:109` | 2026-11-30 |
| `packages/agent-core-v2/src/app/agentProfileCatalog/profile-shared.ts`（`SKILLS_SECTION_PROSE`，英文串在上游 `SKILLS_SECTION_INACTIVE_PROSE` 中曾同形） | `Available skills` | `当前可用的 skill`（上游 #7016 已删除 `SKILLS_SECTION_INACTIVE_PROSE`，本线 `profile-shared.ts` 仅存 `SKILLS_SECTION_PROSE` 等三段 prose 常量） | 2026-12-26 复核 |
| `packages/agent-core-v2/src/features/tower/tower.ts:69`、`packages/agent-core-v2/src/features/tower/sandbox/ops/statusReader.ts:305-310` | `Tower mode: OFF`、`the tower experiment is disabled` | `tower 模式:关闭`、`tower 实验未启用` | 2026-12-09 复核（原路径 `tools/status/statusReader.ts:152` 已随上游 `#5722` 迁至 `sandbox/ops/statusReader.ts`） |
| `packages/node-sdk/test/sdk-rpc-client-v2.test.ts`，影响断言 `'tower 模式:关闭'`、`'tower 模式:开启\ntower 尚未初始化。'`、`'tower 状态——开启'`、`'收件箱:0 条未读 / 共 0 条信息'` | 上述中文串 | 对应中文见 `packages/agent-core-v2/src/features/tower/sandbox/ops/statusReader.ts` 之 `readTowerStatusSummary`（第 299 行起） | 2026-12-09 复核（原记九条英文串在当前测试中已零命中） |
| `packages/agent-core-v2/src/app/agentProfileCatalog/profile-shared.ts`，影响断言 `'When \`NotifyUser\` is available'` | `When \`NotifyUser\` is available` | `` `NotifyUser` 可用时 `` | 2026-12-01 |
| `apps/desktop/tests/renderer/client/modelSwitchConfirmGate.test.ts`（上游 #6801 后路径），云端规则 `zh` 字段（第 3 列只列首项，多项由人工核对） | `Cache note.` | `缓存提示。`（其余 `Highspeed note.`→`高速提示。`、`Old-session warning.`→`旧会话警告。` 等同行含英文键名不机械替换） | 2026-12-26 复核路径 |
| `packages/agent-core-v2/test/integration/media/read-media-merged.test.ts` | `Read a UTF-8 or UTF-16 text file` | `从当前激活环境的文件系统读取 UTF-8 或 UTF-16 文本文件` | 2026-12-04 |
| `packages/agent-core-v2/src/agent/tools/os/read/read-merged.md` | `an image, or a video file` | `图片或视频文件` | 2026-12-11 |
| `packages/agent-core-v2/test/integration/media/read-media-merged.test.ts`，影响第 54、113、128 行断言 | `an image, or a video file` | `图片或视频文件` | 2026-12-11 |
| `apps/kimi-code/test/tui/kimi-tui-message-flow.test.ts`，影响第 9328 至 9330 行断言 | `If the user does ask you to work on it, call UpdateGoal with \`active\` before resuming goal-driven work.` | ``若使用者确实要求你处理该目标，先调用 UpdateGoal 并传入 `active`，再恢复目标驱动的工作。`` | 2026-12-17 |
| `packages/agent-core-v2/src/agent/environmentBinding/environmentSnapshotReminder.ts`（原 `runtime-context.md` 随上游 #7016 删除后，标题与骨架迁至该文件，2026-12-26 随 `ECR-2612-038` 中文化） | `# Environment` | `# 运行环境` | 2026-12-26 复核 |
| `packages/agent-core-v2/test/agent/environmentBinding/environmentSnapshotReminder.test.ts` | `You are running on **Linux**; the Bash tool executes commands using **bash (`/bin/bash`)**.` | `当前运行在 **Linux**，Bash 工具通过 **bash (`/bin/bash`)** 执行命令。` | 2026-12-26 |
| `packages/agent-core-v2/src/app/agentProfileCatalog/system.md`，影响 `model-system-prompt.test.ts` 与 `modelSystemPrompt.test.ts` 的 `# Tool use` 断言 | `# Tool use` | `# 工具使用` | 2026-12-23 |
| `packages/agent-core-v2/test/integration/conversation/goals.test.ts`，影响 `userTextsSinceReply` 断言 | `call TaskOutput with a positive timeout to wait for them inside this turn` | `在该轮内调用 TaskOutput 并传入正的 timeout` | 2026-12-25 |
| `packages/agent-core-v2/test/integration/conversation/plan-mode.test.ts`，影响 `planNotes()` 前缀匹配与第 393、413 行断言 | `Plan mode is active`、`Plan mode still active`、`Plan mode is no longer active`、`Re-entering Plan Mode`、`Read the existing plan file` | `Plan 模式已生效`、`Plan 模式仍在生效`、`Plan 模式已不再生效`、`重新进入 Plan 模式`、`读取现有计划文件` | 2026-12-25 |
| `packages/agent-core-v2/test/features/tower/towerTodoState.e2e.test.ts`，影响第 112 行断言 | `TodoList is not available while tower mode is active` | `tower 模式生效期间 TodoList 不可用` | 2026-12-25 |

**本表如何使用**。同步后跑测试，若失败信息形如「expected '<中文>' to contain '<英文串>'」，按英文串查本表得应改成之中文串，机械替换对应断言。表中所无之英文串，以 `git log -S` 判其上游改动次数，再按上表两档处置，并将新对照补入本表。`testkit-model.test.ts` 原目录树英文标记 `The directory listing of current working directory is:` 自 `ECR-2612-037` 起只出现在 `not.toContain` 反向断言中（断言该标记零出现），故不再列入本表第 2 列，防止 `assert-fix` 把负向断言改成中文标记。

三类共同点：皆源于本线之中文改造与常量定制，非上游行为变更，亦非环境差异。分写之故，在于判据不同，即条数差一、token 数不符、英文串失配；混成一句，会使执行者见 token 数不符时去数消息条数。

**提前发现之做法**。`apply` 之后、`finish` 之前，跑 `python3 kimicode-sync.py synthesis-check`，见 2.5 末。其自动框出自动合成之测试件并跑一遍，失败者即此类。不得待全量回归方发现，其时已落于 ECR 层，改之须另起一笔提交。

**测试适配之机械化边界**。子代理名替换，即 `explore` 改为 `coder` 之六种变体；路径解码，即 `new URL(...).pathname` 改为 `fileURLToPath`；上表之英文串映射。此三类可机械执行，判据为替换后用例数不变、零失败，并对照替换前后之特征串次数。期望值数字属半机械，因偏移量取决于输入历史长度，非固定值。断言方向、内联快照、整段用例删除不可机械，因方向由本线选择决定，快照只能重录，删除属判断。

可机械化之部分中，英文串映射已固化为 `kimicode-sync.py` 之 `assert-fix` 子命令与本节附表：默认只读预览，加 `--apply` 才写入；同行已含本线串者跳过，该形态属 mock 定义或映射表本身；替换后须单跑该文件确认零失败。子代理名替换与路径解码两类尚未固化为子命令，仍按本节判据手工执行。一次性脚本每轮行号命中皆变，维护成本高于收益；固化后之形态为「规则表加脚本」，规则表载不随代码演化失真之字符串对照，脚本读表执行。此与 0802 仓 `0601` 第零节「注释只承载不变量」同源。

---

## 五 判定方法：五条纪律

本节用于判定错误形态。每条皆为「结论如何方为可信」之方法，与作业手册 1.1 第二条目标配合，即历史可追溯，结论若错，会在历史中留下错误归因。

**第一条：搜索命中先看语义再定性**。假阳性有四种实测形态。其一，同名词巧合，如 macOS 之 `com.apple.quarantine` 扩展属性参数命中 quarantine 清单之搜索词。其二，测试夹具构造之假想路径，如 `isCheckedFile('a.spec.ts')` 一类断言输入，非真实引用。其三，import 无扩展名而实际文件有 `.ts` 后缀，按 import 串查文件存在性时须补后缀再查。其四，通用文件名撞名，如 `errors.ts` 命中无关文件。

对策：命中后逐条看引用行之实际语义；判定「存在、悬挂、不存在」时换独立路径再核实，即以 `git cat-file -e` 复核搜索所得。

**第二条：版本比对按内容不按行号**。两版本按行号逐行比对，插入行之后全部错位，未改动之行被报成改动，属实测假阳性。对策：用 `difflib.SequenceMatcher` 之序列比对；行号只作定位辅助。

**第三条：统计数字写明口径**。同一对象之两个口径并存时，混用会系统性高估风险。对策：引用数字时写明命令、范围、计数方式；两口径并列时分别命名，不互相替换。

**第四条：负结论换独立路径再确认**。言「悬挂、不存在、零命中」而只跑一条路径即下判定，属代价最高之错误形态。对策：至少换一条独立路径，即以 `cat-file` 复核搜索，或以人工抽读复核脚本。

**第五条：未读原文不定性**。对提交标题、条目名、历史表述下「写错了」之判断之前，先取原文，即以 `git show`、`git log` 或重读文件核之。凭印象定性，会将正确者当作错误而改；定性若错，按作业手册 4.8 之更正方式留痕，不改写历史。

---

## 六 全量回归之验证强度与失败归类

### 6.1 验证覆盖面

全量回归用根 `vitest.config.ts` 之项目配置，2026-11-26 实测 29 个测试项目；项目名与包名非同一概念，对照表见 6.3。其不等于上游 CI 之全套，差集如下。判「验证强度是否足够」者看此表。

| 上游 CI 所跑 | 本地是否覆盖 | 说明 |
|---|---|---|
| 根 `vitest run`，分 shard | 覆盖 | 同一份根配置 |
| pi-tui，`node --test` | 不覆盖 | 根配置指向它时零用例，须单独跑 |
| VS Code 扩展 legacy 路径 | 不覆盖 | `KIMI_CODE_LEGACY_FLAG=1` 之 v1 引擎路径，本线零定制，登记为已知缺失 |
| lint 与 sherif | 不覆盖 | 本地不跑全仓 lint，因其开满线程会使机器失去响应；代码层约束为两条单包 typecheck |
| 逐包 typecheck | 部分覆盖 | 只跑 `agent-core-v2` 与 `packages/core`，即定制所在包；其余零定制区域漏检无实际影响 |
| build 与 smoke | 覆盖 | 见作业手册 2.8 第二步 |
| Desktop E2E，Playwright | 不覆盖 | 需图形环境，本线不跑 |
| 两个脚本测试，`node --test` | 不覆盖 | 上游 CI 独立任务 |
| Windows 测试 | 不适用 | 通用 Windows 测试任务已停用；另有 `desktop-windows-bash.yml` 桌面端 Windows Bash 专项，本线不跑，见 6.4 |

**做法**。每轮同步后必跑根配置全量回归，此为最低要求；出包前另跑 pi-tui；不跑 lint，不跑逐包全量 typecheck，不跑 legacy。漏检面只覆盖零定制区域，定制所在包之判据为「定制落在哪些包即检查哪些包」。上游 CI 于 PR 上已改为只跑 diff 波及之包，按依赖闭包计算；本线若欲缩范围，亦须先算闭包，不能按包名挑。本线判据依赖全量回归发现「上游普通测试被本线定制打破」一类，砍范围会漏。

测试面逐轮变化，件数、用例数、耗时一律读当次回归日志之 `Test Files`、`Tests`、`Duration` 三行，不引用旧数字。

### 6.2 失败归类

**判据非零失败，而是每一件失败皆能说出根因，且无一指向本线代码**。做法：将日志中失败行按用例逐条分配唯一根因，求和与汇总行失败数核对；对不上者说明有漏分配。

**已登记根因清单**。见之即归类，不必重新排查；新根因查清后补入本表。

| 根因 | 一句判据 | 处置 |
|---|---|---|
| 仓库路径含空格 | 错误信息含 `%20`；或 MCP 子进程起不来致等连接超时 | 不修，零定制包不扩面，按第二节第五条归类 |
| 本线双常量致条数偏移 | 实得条数比期望多或少，且实得文本含本线中文省略标记 | 定制面内之测试改断言，见第四节第一类；零定制包之测试不改，登记为已知失败 |
| 本线中文提示词长度致 token 数偏移 | 实得 token 数与期望不符，差值等于中英文文本估算差 | 改断言数字为本线实得值，见第四节第二类 |
| 本线中文标题 | 断言英文特征串，如 `'Available skills'`，实得为中文 | 不改测试，同零定制面原则，登记为已知失败 |
| 本线 tower 守卫拦截危险命令样例 | 失败位于 `toolApproval/toolPermissions.test.ts`，实得错误含「不允许对 tower 协议路径执行」；本线 `bashGuard` 在审批前拦截 `rm -rf /`（根路径是 tower 根目录的祖先） | 登记为已知失败，不改守卫（拦截属有意保护），不改测试 |
| 本线中文化致上游新增测试失配 | 上游新增 `modelSystemPrompt.test.ts`、`model-system-prompt.test.ts`、`turn-failure.test.ts` 断言 `# Environment`、`You are Kimi Code CLI`、`Plan mode is active` 等英文串，本线对应为中文 | 按第四节「零至二次」档改断言为本线中文实得值，并记入英文串对照表 |
| 本线中文提醒 prose 致英文标记表失配 | 上游 `invalid-input-matrix.test.ts` 以 `AMBIENT_REMINDER_MARKERS` 英文串过滤环境提醒，本线 Skills、AGENTS.md、插件、环境快照提醒已中文化（环境快照首句为 `当前运行在 **`），标记不命中致过滤失效；提醒测试直接断言英文 prose 亦属此类 | 按第四节「零至二次」档：标记表补中文串（已保留英文 `You are running on **` 并补 `当前运行在 **`），断言改中文实得值；2026-12-25 第 51 轮实测 11 条，改后 5 文件 55 条全过；2026-12-26 环境快照中文化后 `invalid-input-matrix.test.ts` 23 条全过 |
| 本线压缩指令中文化致 fake model 通道判定失配 | `fullCompaction.test.ts` 以消息文本含 `Create a handoff summary for the` 判定压缩通道，本线 `compaction-instruction.md` 全中文致压缩请求被路由到主通道，报 `lane "compaction" has 2 unused step(s)` 与 `had no scripted step` | 按第四节「零至二次」档改特征串为本线首句 `本次对话即将被压缩`，与该文件既有适配一致；2026-12-25 第 51 轮实测 4 条，改后 8 条全过 |
| i18n 选中文 | 断言匹配固定英文文案，实得为中文资源 | 登记为已知失败 |
| locale，git 输出中文 | 断言英文串，如 `/already exists/`，本机 git 输出中文 | 登记为环境差异，见第二节第二条 |
| `KIMI_CODE_NO_AUTO_UPDATE` | 更新用例全红，`env -u` 后全过 | 跑测试去掉该变量，见第二节第四条 |
| oauth 超时 | `Test timed out in 15000ms`，全落于 oauth 凭据事件用例 | 登记为环境差异，见第二节第三条 |
| 本机 I/O 慢 | `Test timed out in 5000ms`，位置为 `release-artifacts.test.ts` 之压缩用例 | 不影响真产物，见第二节第七条 |
| Electron SUID 沙箱 | `chrome-sandbox` 权限非 root:4755 | 登记为环境差异，见第二节第六条 |
| jsdom 用例超时 | `Test timed out in 5000ms`，位置为 `tests/renderer/browser-overlay-*` | 登记为环境差异，见第二节第九条 |
| 测试隔离屏蔽全局 git 身份 | 错误为「作者身份未知」,全局 `user.name` 在位,testkit 以 `GIT_CONFIG_GLOBAL` 指向无 user 的 fixture | 登记为环境差异,见第二节第十条 |
| git 输出中文致重试正则失效 | `tower/protocol/git.ts` 第 125 行的 `gitCommit` 以 `/identity unknown/` 匹配 git stderr，中文 locale 下 git 输出「作者身份未知」，重试分支不进入 | 以 `LANG=C LC_ALL=C` 运行 tower 测试；登记为环境差异，见第二节第十条 |
| 全量回归命令被加环境变量前缀 | 命令前有 `LANG=C LC_ALL=C` 等前缀，`detect()` 读到 `navigator.language` 为 `en-US` 而返回 `en`，本线依赖系统语言之中文断言失配，实得为英文 | 不改测试；按作业手册 2.8 第六步之原命令重跑全量回归。**全量回归不得加前缀**，规避 tower 之 locale 失败只限定向测试 |
| 上游行为变更 | 上游自身之用例过时，该文件 blob 与 `origin/main` 相同 | 报告使用者 |
| 本线压缩产物不保留用户原话 | 压缩域用例期望的消息数多于实得，实得首条为省略标记；用例名断言保留首条、保留未摘要消息或 2000 token 阈值 | 登记为已知失败。这些用例验证的正是本线明确拒绝的行为，改断言会使其丧失覆盖契约；2026-12-11 第 41 轮实测 26 条，全部位于 `context.test.ts` 与 `fullCompaction.test.ts` |
| 上游跳转守卫错误重试超测试等待窗口 | `pluginDynamicProvidersAndAcp.test.ts` 中 `guards dynamic HTTP provider redirects...` 用例超时（`Test timed out in 15000ms` 或 `did not become idle`）；实现 `providerCatalogService.ts` 对被拦 307 跳转抛 `Error2(VALIDATION_FAILED, 'HOST_NOT_ALLOWED')` 后按 `core/src/llm/policy/retry.ts` 默认最多 10 次尝试做 500ms 起倍增退避（总退避约 80 至 110 秒），而用例 `waitSessionIdle` 写死 `:wait` `timeout_ms: 15000` | 上游自身重试退避与用例等待窗口不匹配，相关文件 blob 与 `origin/main` 相同（本线零定制）；不改测试，登记为已知失败并报告使用者。2026-12-26 第 52 轮两轮全量回归各出现 1 条、单跑与独立诊断均稳定复现 |

**归类纪律三条**。其一，看完整错误块，不看首行；连续多行失败合并打印时，按其后第一个有效错误体归因。其二，同一用例打印两遍只算一条，按完整 FAIL 行（含文件与中间套件路径）去重后计数为唯一用例数，与 vitest `Tests N failed` 汇总核对；不得只取末段标题去重，否则同一参数化用例的不同参数实例会被合并（2026-12-26 实测第 52 轮日志少算 1 条，`ECR-2612-039` 已改脚本）。其三，`other` 只容许在查过全部证据仍不能归因时使用，并写明所查为何；出现 `other`，即本表缺一条，查清后补入本表再算合计。

**归因之机械化，已实施**。`python3 kimicode-sync.py failure-classify <日志路径>...` 读全量回归日志，按脚本内 `FAILURE_RULES` 自动归类，输出已知根因计数与未归类清单。规则表与本节根因表一一对应，每条同时要求路径特征与错误特征命中，只命中其一者落入未归类。2026-12-11 第 41 轮实测：唯一用例 78 条，已知根因 77 条，未归类 1 条，即 `worktreeService.test.ts` 之 `expected false to be true`；其期望值为 git 英文输出 `HEAD is now at`，该串在错误块中被 vitest 截断，故特征未命中，须人工判定。新增根因须同步改本节与脚本 `FAILURE_RULES` 两处。

**负结论之边界**。失败文件不在本线改动清单中，即 `git diff --name-only <本轮上游树提交>..HEAD`，只证明该文件非本线所改，不证明失败与本线定制无关；本线别处之定制，即双常量与中文标题，可使上游文件之断言失效。文件归属与因果两层须分开判。逐轮实测数字不入本手册，记于台账对应条目；不同轮次之失败数不可互相推断，因超时类浮动，且测试面逐轮变化。

### 6.3 上游测试之组织方式

其组织分三层：根配置各项目之 `test/`，为主体，本线测试适配皆在此层；`packages/pi-tui/test`，用 `node:test`，vitest 跑不了；`scripts/*.test.mjs`，属上游 CI 独立任务。

根配置实际跑之项目名与目录对照，2026-11-26 自回归日志 `|project|` 前缀去重实测 29 个：`agent-core-v2` 对应 `packages/agent-core-v2`；`@moonshot-ai/core` 对应 `packages/core`；九个 `@moonshot-ai/app-*`、`vite-preset`、`testkit` 对应同名 `packages/` 目录；`acp-server`、`kap-server`、`kimi-sdk` 即 `packages/node-sdk`；`kimi-account`（原 `kimi-oauth`，包已由 `packages/oauth` 更名为 `packages/account`）、`kimi-telemetry`、`klient`、`migration-legacy`、`product`、`remote-control`、`session-import`、`tree-sitter-bash` 对应同名 `packages/` 目录；`cli` 对应 `apps/kimi-code`；`kimi-code-app` 对应 `apps/desktop`；`vis-server` 对应 `apps/vis/server`；`vis-web` 对应 `apps/vis/web`；`extension` 与 `webview` 对应 `apps/vscode`；`scenarios` 对应 `tests/scenarios`。看测试日志时，`|cli|` 前缀指 `apps/kimi-code`，非 `packages/cli`，后者不存在。

### 6.4 上游 CI 之 workflow 清单

`.github/workflows/` 下十九个文件，2026-12-10 以 `ls .github/workflows` 实测（上游十八个，另有本线新增之 `custom-native-bundle.yml`）；此前 2026-12-05 为十八个（上游十七个），2026-11-27 为十六个，上游 `1f5ed30558` 加入 `desktop-windows-bash.yml`，本线另加入 `custom-native-bundle.yml`。2026-11-27 之前曾为十七个，上游 `488dbc119` 删除 `e2e-smoke.yml` 等七件后重新点数。本轮同步区间内，上游 `dbaeb49a8b`(#6137)删除 `desktop-e2e.yml`、`layered-qa.yml` 与 `windows-unit-tests.yml` 三件，`a3c2dd4ef7`(#6146)新增 `release-artifacts.yml` 与 `unit-tests.yml`，`4fb157616e`(#6145)新增 `unit-coverage.yml`。本线不合入上游发版流程，然理解此等文件，方能判断一次上游改动是否会带来新检查项。

| workflow | 所为何事 | 与本线之关系 |
|---|---|---|
| `ci.yml` | build，含声明文件检查与 smoke；test，根 vitest；独立测试；lint；逐包 typecheck | 本线须对齐之基准，6.1 差集表所列者正是它 |
| `release.yml` | 版本 PR、npm 发布、六平台构建、上传 Release | 本线不发布；`_native-build.yml` 为作业手册 5.2 四步命令之上游来源 |
| `_native-build.yml` | 六平台矩阵构建打包 | 与本线最相关；本线只跑 linux-x64，不签名，不传 catalog |
| `canary-release.yml` | canary 版本发布 | 本线不做；`-custom` 后缀版本低于同号官方版，无更新阻断会被覆盖 |
| `e2e.yml` | Playwright 跨面场景，含 tui、acp、desktop、web | 本线不跑，无图形环境 |
| `desktop-build.yml`、`desktop-ci.yml` | 桌面端构建与测试 | 本线不做 |
| `desktop-windows-bash.yml` | Windows 桌面端 Bash 运行时构建与验证，`windows-2025` runner | 本线不跑，需 Windows 环境 |
| `unit-tests.yml` | 按系统跑 Vitest 单测，可由 desktop-ci 与 E2E 每晚调用 | 本线不跑，需对应系统 |
| `unit-coverage.yml` | 全量单测加 v8 覆盖率，E2E 每晚调用 | 本线不跑 |
| `release-artifacts.yml` | 校验用户实际安装的 CLI、VSIX 与桌面端，E2E 每晚调用 | 本线不跑 |
| `e2e-smoke.yml`，已删 | 原 L0 smoke 门 | 上游 `488dbc119` 已删，此行留作历史对照 |
| `mutation.yml` | 变异测试 | 本线不做，手动触发 |
| `manual-native-bundle.yml` | 手动签名构建 | 本线相当于其非签名 linux-x64 版 |
| `custom-native-bundle.yml` | 本线私有仓出包通道 | 归档证据通道，见作业手册 5.5 |
| `nix-build.yml` | Nix 构建校验 | 本线不跑 Nix |
| `docs-deploy.yml` | 文档站部署 | 本地可跑 `pnpm -C docs run build`，提前发现解析错误 |
| `vscode-publish.yml`、`pkg-pr-new.yml`、`pr-title-checker.yml` | 扩展发布、预览包、PR 标题校验 | 本线不发版；提交标题纪律与其同源 |

判断上游改动是否会新增检查项：`git diff --no-renames --name-status <上游端点>..origin/main -- .github/workflows` 输出非空时，逐条读改动。**触发面须逐轮重核**：上游会暂停或恢复自动门而不发公告，此类改动不改源码，然会使「上游在跑何验证」之整体判断失效。判据为逐个文件读 `on:` 段，触发面决定是否运行，职责决定运行后所为何事。

---

## 七 待验证登记

本节登记当前仍不能下结论、待实测或待使用者决定之事项。2026-12-26 复核：此前三项（内置提示词模板中文化、`SYSTEM.md` 组合顺序、`apply` 收尾提示加测试路径）均已查实或实施完毕，相关机制结论并入第一节与第四节正文，不再作为未决项保留；原条目位置说明如下，后续新增待验证项在本节续编 `7.1` 起。

- 内置提示词模板：`agentProfileCatalog/` 下 `system.md`、`coding.md`、`delivering-work.md`、`delivering-work-read-only.md`、`project-information.md` 五份均已中文化（`ECR-2611-030`）；`profile-shared.ts` 现存 `ADDITIONAL_DIRS_SECTION_PROSE`、`SKILLS_SECTION_PROSE`、`PLUGIN_SECTIONS_PROSE` 三段中文正文常量（另有 `TASK_AGENT_ROLE_PREFIX`、`WINDOWS_NOTES`、`DEFAULT_REPLY_RENDERING` 等中文常量），`SKILLS_SECTION_INACTIVE_PROSE` 已被上游 #7016 删除。
- `~/.kimi-code/SYSTEM.md` 与内置提示词之组合：本机文件实测不含 `${base_prompt}`，按 `systemFile.ts`（`override: true`）与 `renderPromptTemplateResult`（`profile-shared.ts:150-166`）属**整体替换**，内置 `system.md` 不进主代理系统提示词；环境、`AGENTS.md`、Skills、插件由 `<system-reminder>` 独立下发，不依赖 `${base_prompt}`。模板只展开 `${base_prompt}`，其余 `${...}` 原样保留（详见 0802 仓 `docs/08-提示词层级与生效时机.md`）。
- `apply` 收尾提示：`kimicode-sync.py` 的 `cmd_apply` 收尾段已打印测试文件提示，并于 `ECR-2612-039` 修正为按维护手册 2.5 先查本线 diff、区分快照数字形态与中文字符串/断言方向定制后再决定是否 `take-upstream`；`synthesis-check` 仍须按 2.5 在 `apply` 后、`finish` 前执行。

---

## 八 历史章号沿革

作业手册于 2026-11-27 由第 2 版结构重写，其后经一轮拆分与改写，即分为作业手册与本手册两份，并将正文改为公文式表述。台账、演进图中之历史注记，其旧节号按原文理解，因其写于旧版；新写引用用现行章号。对照如下。

| 现行章号或节号 | 内容 | 旧号 |
|---|---|---|
| 1.1 两条根本目标 | 新增 | — |
| 1.2 读者、1.3 分工、1.4 维护纪律 | 卷首 | 卷首同名节 |
| 2.1 通则 | 并发、停止、授权、事实、备份、上游文档不构成事实依据 | 0.6 第一点除外，另加 2.3 末段与 0.4 |
| 2.2 至 2.10 同步程序 | 盘点到登记 | 3.0 至 3.8 与 1.5 |
| 3.1 至 3.6 一般问题 | 异常处置与工具行为 | 6.1 至 6.5 与「执行易错点」 |
| 4.1 三种形态 | — | 1.3 |
| 4.2 审批边界 | — | 1.1、1.2、1.4 |
| 4.3 位置移动 | — | 3.4.5 与 1.5 第五步 |
| 4.4 删除处置 | — | 4.4 |
| 4.5 定制打破测试 | — | 3.4.6、3.4.7 |
| 4.6 更新阻断 | — | 第 2 章 |
| 4.7 判定方法 | — | 「执行易错点」判定陷阱类 |
| 4.8 git 历史维护 | 新增 | 台账第五节散见 |
| 第五章 出包 | — | 第 5 章 |
| 6.1 至 6.4 验证与归类 | — | 7.1 至 7.4 |
| 第七章 历史查询 | 新增 | 0.x 查询指针 |
| 第八章 待验证 | — | 7.5 至 7.7 |
| 附录 A 术语表 | — | 「术语释义」 |
| 附录 C 复核索引 | — | 第 8 章 |

旧版全文存档于 `docs/备份-kimi-code定制线维护手册-v4-20261127.md`，系本手册重写前之原样，供查旧文细节；该备份件不随手册维护更新。

旧版有三块内容在本版换了位置，读旧文引用时按此处对应。其一，0.3「上游删包后本地留下之空壳目录」之判据与七个残留目录清单，迁入 `docs/kimi-code定制线演进图.md` 2.5，历史细节归时间线叙述，手册只留结论。其二，0.4「上游文档不能当事实依据」已并入作业手册 2.1 之同名段，纪律留在程序里。其三，0.6 第一点「进场序列」未单列，进场须做之事分在 2.1 通则与 2.2 前置检查六条。

---

## 九 复核索引

须亲自核对某条结论时，自此节找证据位置。行号会变，引用前当次搜索复核。

| 要核对何事 | 位置 |
|---|---|
| 定制面共几件、每件改多少行 | `python3 kimicode-sync.py plan` 之输出；或 `git diff --no-renames --name-status <上游端点>..HEAD` |
| 定制面按包分布 | 上述命令之输出按一级目录归并：路径按 `/` 切开，前两段作键，即 `packages/x` 与 `apps/x`；`docs/` 下全部并作一档；仓库根之单层文件并作一档。判据为各档之和等于该命令之输出行数。逐件清单见 `docs/kimi-code定制清单.md` |
| 版本库中有哪些包 | `git ls-tree HEAD:packages` 与 `git ls-tree HEAD:apps`。磁盘目录数不算数，磁盘目录数不等于包数；已删包之残留目录与包内空目录之判据见《定制线演进图》2.5 |
| 上游对某包做过何事，含删除 | `git log -n 50 --format='%h\|%ad\|%s' --date=short -- <路径>` |
| 每件定制最后一次由哪笔提交改 | `git log -n 50 --format='%h %s' HEAD -- <文件>`。应落在 ECR 层或定制提交，不应为 `Merge ...` |
| 哪些提示词文件进入模型上下文 | `grep -rn '?raw' --include='*.ts' packages/agent-core-v2/src apps/kimi-code/src` |
| 权限规则装载路径 | `grep -rn "readUserPermissionRules" --include="*.ts" packages/agent-core-v2/src` |
| 版本号现值 | `grep '"version"' apps/kimi-code/package.json` |
| 更新阻断是否在位 | 作业手册 2.2 前置检查第四条之两条命令 |
| 备份归档清单 | `ls -la /media/rz/284A-3698/kimicode-repo-backups/` |
| 某条定制今是否仍在 | `python3 kimicode-ecr-check.py`，判据表为台账第六章 |
| 测试项目名对应目录 | 6.3 之对照表 |
| 全量回归覆盖面 | 6.1 之差集表 |
| 已登记之环境差异与根因 | 第二节与 6.2 两表 |
| 同步进度与待处置件 | `python3 kimicode-sync.py status`；`tmp/kimi-sync/当前/` 下之清单与状态文件 |
| 上一次出包之字节数、sha256、版本 | `ls -t tmp/ai-sessions/*-出包记录.md`，取最新一份 |
| 上一轮同步之逐件处置 | `tmp/kimi-sync/当前/处置决定.md`。下一轮 `apply` 会覆盖，欲留证者须于当轮抄入台账 |
| 台账判据表刚改过何事 | 台账第七章「历史注记」末尾（判据表末尾亦按惯例附注记） |
| 历史细节，如件数演变、事件因果链 | `docs/kimi-code定制线演进图.md` |
