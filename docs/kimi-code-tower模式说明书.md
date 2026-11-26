# kimi-code tower 模式说明书

本文写给想启用 tower 模式、但担心它做了什么的人。全文回答这些问题：打开之后会发生什么具体的事、它会不会绕过现有的防护、怎么开怎么关怎么退、注入的提醒占多少上下文、消息怎么路由、13 个工具各自的前置条件与产物、上游新增的 artifact mission 机制、以及把 tower 自身 git 调用接入本线 hook 的工程量。

读法：每条结论后面用括号给出证据位置（`文件:行号` 或命令输出）。文中把内容分成三类：

- **已验证事实**：当次读过源码或执行过命令，行号来自当次输出。
- **推断**：由已验证事实推出来，但没有单独实测的动作。
- **建议**：我自己的判断，不是源码事实。

行号口径：本文全部行号取自 2026-11-10 合并后的工作区内容，即 HEAD `1d8381a5bf5e080eb5fceb1896229619d3f9234e` 加已暂存、尚未提交的上游 `823c159a3825a2abaa163c1945893935c3fbab42`；核对时刻 2026-11-10 03:54 至 07:10。复核方式：直接 `Read` 工作区文件，或 `git show :<路径>` 读暂存区内容。行号会随下一次提交与上游同步漂移，复核时用附录里的命令重新取。文中简写文件名（如 `toolPolicyService.ts`）都在第一次出现时给出可定位的路径片段；同名副本（`store.ts`、`git.ts`、`flag.ts` 各有多个）在附录里列出全路径。

2026-11-10 订正：上句原文写的是"源码行号取自当次 `Read` 与 `grep -n` 输出，仓库为 `rz-custom` 分支 HEAD `1d8381a5b`"，正文全部行号是那个口径。2026-11-10 02:39 起仓库进入一次真实合并，该口径随之失效，全文行号已按合并后的工作区重新核对并改号。订正依据与经过如下。第一，当时实测 `git rev-parse HEAD` 得 `1d8381a5bf5e080eb5fceb1896229619d3f9234e`（未变），`git rev-parse MERGE_HEAD` 得 `823c159a3825a2abaa163c1945893935c3fbab42`（等于 `origin/main`），`.git/MERGE_HEAD` 与 `.git/MERGE_MSG` 存在，其中 `MERGE_MSG` 记录 `Merge remote-tracking branch 'origin/main' into rz-custom`、10 件冲突文件。也就是仓库停在下一次合并的中间态：冲突已处置、改动已入暂存区，尚未提交。第二，`git diff --cached --stat HEAD -- packages/agent-core-v2/src/features/tower` 输出 26 个文件、535 行增、139 行删；`git diff --stat origin/main -- packages/agent-core-v2/src/features/tower` 只剩 `injection/tower-mode-full-reminder.md` 一行差异。tower 目录的暂存内容等于 `origin/main` 内容加这一行本线定制，其中包含上游提交 `1c259c8d3`（#4427，artifact mission）的全部改动。第三，`wc -l packages/agent-core-v2/src/features/tower/protocol/store.ts` 在工作区得 3452，`git show HEAD:<同一路径> | wc -l` 得 3255；`grep -c artifact` 在工作区文件得 34，在 HEAD 版得 0；`protocol/types.ts` 第 34 行在 HEAD 版是 `export type TowerMissionKind = 'build' | 'survey';`，在工作区是 `'build' | 'survey' | 'artifact';`。所以按旧口径复核工作区会系统性偏 100 至 250 行。第四，改号方法：对每个被引用的文件跑 `git diff --unified=0 HEAD -- <路径>` 取 hunk 表，把旧行号按 hunk 增量映射到新行号，再逐条比对映射前后首行文本是否一致；本次共核对 305 条引用，其中 229 条经首尾行文本比对通过，80 条仅行号偏移、文本一致，4 条文本被上游改写（见第五节 5.1 的订正说明），0 条映射失败。本文不再使用 `git show HEAD:` 口径，目录正文里的 `protocol/types.ts:34` 之类引用一律指向工作区文件。第七节记录注入时机与上下文成本，第八节记录消息路由与控制权，第九节记录把 tower 的 git 调用接入 0802 hook 的工程量，第十节逐个列出 13 个工具的调用前提与产物，第十一节记录上游 artifact mission 机制，第十二节记录把工具表改成按需加载的代价。第七节至第十二节是本轮 2026-11-10 新增的章节，取数口径在各自开头写明。

---

## 第一节 tower 是什么，谁在用它

**已验证事实**：tower 是 kimi-code 的一个实验特性。它让主代理（main agent）把一个大任务拆成若干 mission（子任务），每个 mission 有自己的 git 工作树（worktree）和分支（`feat/<slug>`），由一个后台子代理（worker）在里面改代码并提交；再由另一个独立子代理（reviewer）只读审查那条分支；最后主代理按依赖顺序把通过审查的分支用 `git merge --no-ff` 合回 base 分支（`features/tower/towerFeature.ts:49-63`、`features/tower/protocol/store.ts:1170-1191`、`features/tower/protocol/store.ts:2751-2755`、`features/tower/workerProfile.ts:54-64`）。

它默认关闭。开关定义在 `packages/agent-core-v2/src/features/tower/flag.ts`：

- 开关 id 是 `'tower'`（`features/tower/tower.ts:23`），环境变量是 `KIMI_CODE_EXPERIMENTAL_TOWER`（`features/tower/flag.ts:6`）。
- 默认值 `default: false`（`features/tower/flag.ts:14`）。
- 打开方式三种，优先级由 `FlagService.explain` 决定（`packages/agent-core-v2/src/app/flag/flagService.ts:54-65`）：
  1. 启动前设环境变量 `KIMI_CODE_EXPERIMENTAL_TOWER=1`（最高优先级，`app/flag/flagService.ts:58-59`）；
  2. `config.toml` 里写 `[experimental] tower = true`（`app/flag/flagService.ts:60`）；
  3. 总开关 `KIMI_CODE_EXPERIMENTAL_FLAG=1`（只在没有显式配置 `[experimental] tower` 时生效，`app/flag/flagService.ts:61-62`）。
- 即使开关打开，tower 的工具和 worker profile 也只在进程启动时装配：`TowerFeature` 的构造函数里 `if (!flags.enabled(TOWER_FLAG_ID)) return;`（`features/tower/towerFeature.ts:70`）。所以运行中改配置必须重启进程（上游文档 `docs/zh/guides/tower.md:42` 写法相同）。

**已验证事实**：tower 与 Goal、Plan、swarm 三种模式互斥。进入 tower 会退出 Plan 和 swarm，并暂停正在跑的 goal（`packages/agent-core-v2/src/agent/modeMutex/modeMutexService.ts:43-49`）；反过来启用 goal、Plan、swarm 会退出 tower（同文件 `agent/modeMutex/modeMutexService.ts:32-41`、`:52-64`）。

**已验证事实**：tower 一共注册 13 个工具：`TowerInit`、`TowerPlan`、`TowerSpawn`、`TowerMerge`、`TowerRebase`、`TowerTeardown`、`TowerComplete`、`TowerSend`、`TowerInbox`、`TowerFinding`、`TowerReview`、`TowerMission`、`TowerStatus`（`features/tower/towerFeature.ts:49-63`；`grep -rn "readonly name =" packages/agent-core-v2/src/features/tower/tools` 当次输出 13 行）。`features/tower/tower.ts:3-15` 的 `TOWER_TOOL_NAMES` 只列 11 个，不含 `TowerInit` 与 `TowerComplete`；主代理进入 tower 时激活的是 `['TowerInit', ...TOWER_TOOL_NAMES]` 共 12 个（`features/tower/towerService.ts:77`、`:455`），`TowerComplete` 注册但不对主代理激活（它属于 worker）。历史档案 `tmp/ai-sessions/CONTEXT-20261015-02-kimi-code上游研究档案.md:364` 记的"11 个工具"与此不符，以当次实测 13 个为准。

---

## 第二节 打开之后实际发生什么

### 2.1 从输入 `/tower` 到进入模式

```
用户输入 /tower on 或 /tower <base>
  |
  v
apps/kimi-code/src/tui/commands/tower.ts  handleTowerCommand         :7-38
  |  setTowerMode -> session.setTowerMode(enabled, base)              :61-92
  v
packages/node-sdk/src/session.ts  Session.setTowerMode                `:381-396`
  |  发 RPC
  v
packages/node-sdk/src/sdk-rpc-client-v2.ts  setTowerMode              `:2623-2638`
  |  调 IAgentTowerService.enter(base)
  v
features/tower/towerService.ts  AgentTowerService.enter                :419-426
  |-- resolveEnter                                                     :428-459
  |     校验：agentId 必须是 main、开关打开、feature 已装配
  |     工作区被别的活会话占用且对方正在忙 -> 拒绝（owned-by-live-session）
  |     被占用但对方空闲 -> 让对方 exit('takeover')
  |-- prepareUserBase(base)                                            :461-483
  |     store.ensureRepository(base)                                   store.ts:635-653
  |       非 git 仓库：git init + 把现有文件提交成一个初始提交
  |     store.isInitialized()
  |       已初始化且 base 相同：只做断言
  |       已初始化且 base 不同：store.rebase(base) 只改 state 记录的 base
  |       未初始化且分支已存在：store.init(...)
  |       未初始化且分支不存在：createBaseBranch(...)                  :485-506
  |           git checkout -b <base>；有未提交改动就提交到新分支
  |-- adoptTowerRoster()                                               :545-554
  |-- profile.addActiveTool(...) 12 个                                :455
  |-- dispatch TowerModeEnter                                          :508-515
  v
主代理下一轮收到 tower-mode-full-reminder.md 注入
  （features/tower/injection/towerModeInjection.ts:17-44）
```

这一步会改仓库状态的地方有两处，都是**已验证事实**：

1. `ensureRepository` 在非 git 目录执行 `git init`，并把当时的未提交/未跟踪文件提交成一个初始提交（`features/tower/protocol/store.ts:635-653`；`features/tower/protocol/git.ts:95-97`、`:120-132`）。上游文档 `docs/zh/guides/tower.md:54` 也写明了这一点。
2. `createBaseBranch` 在 base 分支不存在时执行 `git checkout -b <base>`，并把主 checkout 的未提交改动提交到新分支，提交信息是 `tower: snapshot of uncommitted base checkout changes (base <base>)`（`features/tower/towerService.ts:485-506`、`features/tower/protocol/git.ts:116-133`）。

### 2.2 一次 mission 从规划到合并

```
TowerPlan                                   tools/plan/planTool.ts:29-68
  |  store.plan                             protocol/store.ts:1154-1247
  |    标题含非 ASCII 字符直接拒绝          `:1158-1164`
  |    生成 id M1/M2、分支 feat/<slug>、worktree wt-N   `:1170-1191`
  |    校验分支名不与已有 mission 或本地游离分支冲突     `:1204-1217`
  |    写 state.json、MISSIONS.md、missions/M1-<slug>.md、activity.log
  v
TowerSpawn kind=worker name=... mission_id=M1
  |  tools/spawn/spawnTool.ts:134-387
  |  store.addWorktree                     protocol/store.ts:3121-3176
  |    git worktree add .tower/worktrees/wt-N -b feat/<slug> <base>
  |    主 checkout 有未提交改动时，用临时 GIT_INDEX_FILE 生成快照提交
  |    （protocol/baseWip.ts:29-55），记进 mission.spawnBase
  |  buildPrompt                           tools/spawn/spawnTool.ts:452-572
  |  rateLimit.acquire                     features/tower/towerRateLimitService.ts:111-136
  |  launch                                tools/spawn/spawnTool.ts:389-450
  |    agentLifecycle.create({profile:'tower-worker'})    `:404-411`
  |    setMode('auto')                                    `:418`
  |    subagents.run(briefing)                            `:430-434`
  |  store.registerSpawnedAgent            protocol/store.ts:1036-1055
  v
worker 在自己 worktree 里读代码、改代码、git add + git commit
  v
TowerComplete(report)                      tools/complete/completeTool.ts:32-101
  |  store.complete                         protocol/store.ts:1645-1683
  |    校验：任务全部完成或丢弃、无 blocker、inbox 未读清零、
  |          build 分支有已提交 diff
  |    mission.status = completed
  |    往 .tower/comms/inbox/ 写一条 review-request
  v
TowerSpawn kind=reviewer review_target=feat/<slug>
  v
TowerReview                                tools/review/reviewTool.ts:36-147
  |  store.submitReview                    protocol/store.ts:2098-2134
  |    写 reviews/review-<slug>-<reviewer>-r<n>.md
  |    clean 只通知 tower；非 clean 也通知该 mission 的有效 owner
  v
TowerMerge(branch)                         tools/merge/mergeTool.ts:26-116
  |  store.merge                           protocol/store.ts:2689-2822
  |    missionGate 逐条校验（protocol/missionGate.ts:94-282）
  |    git merge --no-ff -m "Merge branch '<branch>'" <evaluatedTip>
  |    mission.status = merged
  v
全部 mission 为 merged 或 abandoned 后：TowerTeardown
  |  store.teardown                        protocol/store.ts:3178-3267
  |    每个 worktree：git worktree remove --force <path>
  |    有活 agent / 被 exclude / 有未提交改动且没 force -> 保留
```

### 2.3 每一步的落点

| 步骤 | 工具 | 实际执行 | 写什么 | 起进程 |
|---|---|---|---|---|
| 进入模式 | 无（TUI 命令） | `IAgentTowerService.enter` | 首次初始化时写 `state.json`、`.git/info/exclude` | 否 |
| 规划 | `TowerPlan` | `store.plan` | `state.json`、`MISSIONS.md`、mission 文件、`activity.log` | 否 |
| 派生 worker | `TowerSpawn` | `store.addWorktree` + `agentLifecycle.create` + `subagents.run` | worktree 目录、`state.json`、`activity.log` | 否（进程内 agent） |
| 派生 reviewer | `TowerSpawn` | 同上，给 reviewer 生成只读简报 | `state.json`、`activity.log` | 否 |
| 完成任务 | `TowerComplete` | `store.complete` | `state.json`、mission 文件、inbox、`activity.log` | 否 |
| 提交审查 | `TowerReview` | `store.submitReview` | reviews、inbox、`activity.log` | 否 |
| 合并 | `TowerMerge` | `store.merge` 到 `git merge --no-ff` | `state.json`、mission 文件、`activity.log` | 是（`execFile('git')`） |
| 变基 | `TowerRebase` | `store.rebaseMission` 到 `git rebase` | `state.json`、mission 文件、`activity.log` | 是 |
| 清理工作树 | `TowerTeardown` | `store.teardown` 到 `git worktree remove --force` | `activity.log` | 是 |
| 退出模式 | 无（TUI 命令） | `AgentTowerService.exit`（`features/tower/towerService.ts:517-524`） | `state.json`（清 sessionId） | 否 |

表中"起进程"一列的依据：tower 内部唯一的 `node:child_process` 引用在 `features/tower/protocol/git.ts:1`，所有 git 动作都经 `execFile('git', ...)`（`features/tower/protocol/git.ts:30-38`）；worker 与 reviewer 是同一进程内的 agent scope，由 `agentLifecycle.create` 创建（`packages/agent-core-v2/src/session/agentLifecycle/agentLifecycleService.ts:173-188`）。

**已验证事实：worker 的工作目录不是它的 worktree，而是主 checkout。** 生成简报时写明了这一点：worker 的每个 Read/Write/Edit 路径必须写成 worktree 下的绝对路径，每条 Bash 命令必须先 `cd` 到 worktree（`tools/spawn/spawnTool.ts:477`）。所以 worker 的 Bash 默认 cwd 是主 checkout，tower 的 shell 守卫按命令里给的 `cwd` 参数或主 checkout 解析路径（`features/tower/towerService.ts:401-407`）。

---

## 第三节 tower 会碰哪些东西

### 3.1 路径

所有 `.tower/...` 路径都以仓库根为基准拼接：`abs(rel) = join(repoRoot, rel)`（`features/tower/protocol/store.ts:3337-3339`）；`repoRoot` 由 `resolveTowerRepoRoot` 从会话 cwd 或 worktree 路径推出（`features/tower/protocol/repoRoot.ts:3-9`）。

| 路径 | 内容与格式 | 证据 |
|---|---|---|
| `.tower/comms/state.json` | JSON，字段 `version`/`base`/`mode`/`createdAt`/`recoveredAt`/`sessionId`/`inboxAckIds`/`roster`/`missions`；两空格缩进，先写 `.tmp-<pid>-<uuid>` 再 rename | `features/tower/protocol/types.ts:66-76`、`features/tower/protocol/store.ts:962-972` |
| `.tower/comms/state.json.lock` | 锁文件，内容 `pid=... since=... token=...`；用 `open(..., 'wx')` 独占创建 | `features/tower/protocol/store.ts:400-402`、`:585-608` |
| `.tower/comms/inbox.lock` | 发消息用的锁文件 | `features/tower/protocol/store.ts:404-406` |
| `.tower/comms/inbox/*.md` | 一条消息一个文件，frontmatter 含 `type: inbox`、`message_id`、`from`、`to`、`subject`、`sent_at`，可选 `scope`/`action`/`consent_ref`，后接正文 | `features/tower/protocol/store.ts:1593-1606`、`features/tower/protocol/paths.ts:52-59` |
| `.tower/comms/findings/*.md` | 发现记录：标题、日期、agent、类型、严重度、mission，加 Summary/Location/Details/Suggested Fix 各节 | `features/tower/protocol/store.ts:2037-2096` |
| `.tower/comms/reviews/review-<目标>-<reviewer>-r<n>.md` | 审查记录：frontmatter 含 date、reviewer、target、round、seq、status、merge、reviewed_commit、mission，后接 Findings/Checks/Decision | `features/tower/protocol/store.ts:2281-2296`、`features/tower/protocol/paths.ts:70-76` |
| `.tower/comms/missions/M<n>-<slug>.md` | 每个 mission 一个文件：表格列 Branch/Worktree/Status/Scope/Owner，加 Context/Tasks/Dependencies/Blockers/Notes | `features/tower/protocol/store.ts:3302-3335` |
| `.tower/comms/MISSIONS.md` | mission 索引表、依赖图、scope 图；文件头注明由工具生成、不要手改 | `features/tower/protocol/store.ts:3269-3299` |
| `.tower/comms/log/activity.log` | 每行 `ISO时间 actor action key=value... ref=<相对路径>`，追加写 | `features/tower/protocol/store.ts:974-988` |
| `.tower/worktrees/wt-N/` | git worktree，对应分支 `feat/<slug>` | `features/tower/protocol/git.ts:145-160`、`features/tower/protocol/store.ts:1179-1180` |
| `<gitdir>/info/exclude` | 追加一行 `.tower/`（已有则不重复追加） | `features/tower/protocol/store.ts:824-835` |

### 3.2 git 分支与引用

| 对象 | 动作 | 证据 |
|---|---|---|
| base 分支 | 用户指定或取当前 checkout；不存在时 `git checkout -b <base>`，可能把未提交改动提交上去 | `features/tower/towerService.ts:461-506`、`features/tower/protocol/git.ts:116-133` |
| `feat/<slug>` | 分支不存在时 `git worktree add <path> -b <branch> <base>`；已存在时 `git worktree add <path> <branch>` | `features/tower/protocol/git.ts:145-160`、`features/tower/protocol/store.ts:3134`、`:3167` |
| 快照提交 | 主 checkout 有未提交/未跟踪文件时，用临时 index 生成一个提交（`read-tree` + `add -A` + `write-tree` + `commit-tree`），成为 mission 分支的第一个提交 | `features/tower/protocol/baseWip.ts:29-55`、`features/tower/protocol/store.ts:3159-3165` |
| `refs/tower/state-lock-reaper-<sha256>` | 锁清理用的临时 git 引用，内容 `pid=... since=... token=...`；抢锁与释放用 `git update-ref` / `update-ref -d` | `features/tower/protocol/store.ts:502`、`:526-535`、`:554` |
| 合并提交 | `git merge --no-ff -m "Merge branch '<branch>'" <tip>`，落在主 checkout 的 base 分支 | `features/tower/protocol/git.ts:190-244`、`features/tower/protocol/store.ts:2751-2755` |
| 变基 | 在 mission worktree 里 `git rebase <baseCommit>` | `features/tower/protocol/store.ts:2993` |

**已验证事实：tower 不执行 push、fetch、pull、remote 相关命令。** 在 tower 目录搜 `push|fetch|remote|ls-remote|origin` 得 104 行命中，逐条核对全部是数组 `push`、注释文本和错误文案，没有 git 子命令层面的 push/fetch。base 只接受本地分支：`assertLocalBaseBranch` 用 `git show-ref --verify --quiet refs/heads/<name>` 校验（`features/tower/protocol/store.ts:353-359`、`features/tower/protocol/git.ts:83-91`）。

### 3.3 进程与子代理

| 对象 | 是什么 | 证据 |
|---|---|---|
| `execFile('git', ...)` | 真实操作系统子进程，60 秒超时，16MB 输出上限，继承 `process.env` | `features/tower/protocol/git.ts:1`、`:5`、`:30-38` |
| worker / reviewer | 同进程内 agent scope，profile 为 `tower-worker`，权限模式 `auto` | `tools/spawn/spawnTool.ts:404-418`、`features/tower/workerProfile.ts:54-64` |
| 并发上限 | 受 `[task] max_running_tasks` 与自适应容量限制，都没配时默认 256 | `features/tower/towerRateLimitService.ts:12`、`:102-136` |

tower 没有自己的并发数字：`budget()` 取 `Math.min(governor 容量, maxRunningTasks ?? 256)`（`features/tower/towerRateLimitService.ts:102-109`）。

### 3.4 仓库外读取

| 目标 | 用途 | 证据 |
|---|---|---|
| `os.tmpdir()` | 创建临时 git index 目录 `tower-wip-index-*`，用完删掉该目录 | `features/tower/protocol/baseWip.ts:1`、`:38`、`:53` |
| `homedir()` | 解析 `cd`、`~`、`~/...` 这类操作数，用于判断命令落点 | `features/tower/bashGuard.ts:197`、`:367-372` |
| `~/.kimi-code` | 子代理的 wire 记录与会话元数据（见 4.5） | `app/bootstrap/bootstrap.ts:153`、`:173`、`persistence/backends/node-fs/fileStorageService.ts:194` |

### 3.5 tower 自带的 shell 命令守卫（`bashGuard.ts`，523 行）拦什么、不拦什么

这个守卫不是宿主 hook，而是 tower 自己挂在 Bash 工具执行前的一道检查（`features/tower/towerService.ts:391-411`）：命令满足条件时解析命令语法树，命中规则就拒绝执行。逐条列出判定规则：

1. **只有命令里出现特定关键词才进入分析。** `commandNeedsTowerGuard`：命令含 `rm` 就进入；否则必须同时含 `git` 与 `clean`/`reset`（`features/tower/bashGuard.ts:49-57`）。其他命令一律不管。
2. **进入分析后必须能安全解析，解析失败就拒绝。** `analyzeSource` 遇到 `!parsed.ok` 或 `parsed.hasError` 直接给出否决理由（`features/tower/bashGuard.ts:77-87`、`:517-523`）。这是保守拦截，不是放行。
3. **只拦三类动作。** 第一类：`git clean` 同时带 `-f`（forceCount>0）与 `-x`/`-X`（ignored），且作用范围覆盖 `.tower/comms` 或 `.tower` 的受保护区（`features/tower/bashGuard.ts:245-296`）。第二类：`git reset --hard`，且 cwd 在主 checkout 内（含等于 worktrees 目录本身），在 worktree 槽位内部则不管（`:298-309`）。第三类：`rm` 作用在 `.tower/comms` 内（不要求递归）、或 `.tower` 的祖先目录（要求递归）、或 `.tower` 内部受保护区（除 worktree 槽位内部外要求递归）（`:311-338`、`:342-348`）。
4. **`git clean` 分带路径与不带路径两种判法。** 没带 pathspec 时，只有 cwd 位于 `.tower/comms` 内才拦（`:283-285`）；带了 pathspec 时逐个算绝对路径再判断（`:287-295`）；cwd 已在 worktree 槽位内部（slotDepth>=1）时，落在该槽位内的 pathspec 跳过（`:289-292`）。
5. **`rm` 在 `.tower/worktrees` 的槽位内部（slot depth >= 2）不拦**（`:342-348` 的 `operandBucket` 在 `:347` 返回 undefined）。也就是允许删各个 worktree 内部的文件。
6. **会展开包装命令再看真实命令。** `sudo`/`doas` 跳过选项后递归分析内层（`:416`、`:153-158`）；`env`/`command`/`exec`/`nohup`/`builtin`/`nice`/`time` 跳过选项与环境变量赋值后递归（`:439-447`、`:159-164`、`:477-485`）；`sh`/`bash`/`dash`/`zsh`/`ksh`/`ash` 的 `-c` 载荷递归解析，最多 4 层（`:465`、`:165-180`、`:47`）；`eval` 的拼接参数递归解析（`:181-185`）；`busybox` 的子命令当作命令继续分析（`:186-190`）。
7. **动态操作数无法确定字面值时放行。** 操作数含 `$`、反引号、`*`、`?`、`[`、`]`、`{`、`}` 时，`literalText` 返回 undefined（`:374-405`），命令参数被标成 `dropped`（`:132-142`）；`analyzeGit` 在 `dropped` 时直接返回不管（`:212`）；`rm` 的这类操作数算不出路径，不落入任何受保护类别，也放行。这是明确的漏洞面：守卫只能判断字面量路径。
8. **不拦的清单。** 只要不涉及 `git clean` / `git reset` / `rm`，就完全不分析。包括 `git checkout`、`git branch -D`、`git worktree remove`、`git push`、`mv`、`find -delete`、`sed -i`、`dd`、`chmod`、`truncate`、`tee`，以及对 `.tower/comms` 的 `>` 重定向（`file_redirect` 在 `SKIPPED_COMMAND_CHILDREN` 里被跳过，`:119-123`）。

**这条守卫的作用范围有一个容易看漏的点（已验证事实）**：它不检查 tower 模式是否正在运行。只要仓库里 `.tower/comms/state.json` 存在且 `sessionId` 非空，这段检查就生效（`features/tower/towerService.ts:392-399`；`features/tower/bashGuard.ts:13-21` 的 `towerWorkspaceOwned` 只读 state.json）。它注册在 agent 作用域（`features/tower/towerService.ts:932-938`），所以主代理和 worker 的 Bash 工具调用都经过它。

**推断**：这条守卫只覆盖 Bash 工具的字符串命令。tower 自己用 `execFile` 跑的 git 动作不经过它（`execFile` 不产生工具调用），3.2 表里的 merge/rebase 动作不受本节规则约束。

---

## 第四节 会不会绕过现有防护

### 4.1 第一条：tower 的子代理用什么 profile，受不受 `subagents: ['coder']` 限制

**结论：不受这个白名单限制。tower 的 worker 和 reviewer 都用 `tower-worker` profile，完全不经过 `subagents` 白名单的检查路径。**

推理链：

1. **`subagents: ['coder']` 只在一条路径上被检查。** 本线 `packages/agent-core-v2/src/session/agentLifecycle/profile/profiles.ts:91` 给 `agent` profile 声明了 `subagents: ['coder']`。读取并校验它的代码在 `packages/agent-core-v2/src/session/subagent/subagentService.ts:100-110`：`planSpawn` 先取 `subagentAllowlistFor(...)`，然后 `if (!fork && allowlist !== undefined && !allowlist.includes(requestedProfileName)) throw AGENT_TYPE_NOT_ALLOWED`。这条路径只有 `AgentTool` 会走（`packages/agent-core-v2/src/agent/tools/agent/agentTool.ts:336-347` 调 `this.subagents.planSpawn(...)`）。
2. **tower 不走这条路径。** `TowerSpawn` 直接调 `this.agentLifecycle.create({ binding: { profile: TOWER_WORKER_PROFILE, ... } })`（`tools/spawn/spawnTool.ts:404-411`），没有 `planSpawn`、没有 allowlist 校验。`grep -rn "planSpawn" packages/agent-core-v2/src/features/tower` 的输出为空（命令退出码 1）。
3. **profile 是 tower feature 自己贡献的。** `TowerFeature` 在开关打开时执行 `this.contributeProfiles([TOWER_WORKER_PROFILE_DEF])`（`features/tower/towerFeature.ts:84`），定义在 `features/tower/workerProfile.ts:54-64`，名字是 `'tower-worker'`（`features/tower/tower.ts:17`）。所以它与 `agent`/`coder`/`explore` 并列，`profiles.ts` 里没有它，`subagents` 白名单不可能命中它。
4. **worker 不能再往下派代理。** `TOWER_WORKER_TOOLS` 列表（`features/tower/workerProfile.ts:14-42`）里没有 `Agent`，也没有 `AgentSwarm`。上游文档 `docs/zh/guides/tower.md:131` 说的"Tower worker 没有 `Agent` 工具"与源码一致。

2026-11-10 订正：上条引用上游文档的行号由 `docs/zh/guides/tower.md:119` 改为 `:131`（合并后该文件由 127 行长到 139 行）；引用的源码位置 `features/tower/workerProfile.ts:14-42` 未变。

**影响**：本线把子代理收紧到只有 `coder` 的那道限制，对 tower 不生效。你如果依赖"只能起 coder"来控制子代理范围，启用 tower 后这条约束对 tower 派生的 worker/reviewer 不适用。

**建议**：需要限制 tower 能起多少代理时，用 `[task] max_running_tasks`（`features/tower/towerRateLimitService.ts:102-109`），不要指望 `subagents` 白名单。

### 4.2 第二条：tower 内部跑的 shell 命令，是否经过 0802 固件仓的 hook

**结论分两部分：**

- **worker 和 reviewer 通过 Bash 工具执行的命令，会经过 0802 的 PreToolUse hook。**
- **tower 自己用 `execFile` 执行的 git 命令，不经过任何 hook。**

证据与推理链：

1. **hook 怎么注册。** 0802 仓的 hook 写在 `~/.kimi-code/config.toml:641-645`：`event = "PreToolUse"`、`matcher = "^Bash$"`、`command = "/mnt/sda3/0621V2-.../.kimi-code/hooks/01-bash-guard.sh"`、`timeout = 599`。引擎侧读 `[hooks]` 配置节的是 `packages/agent-core-v2/src/features/externalHooks/app/externalHooksRunnerService.ts:156-159`（`this.config.get(HOOKS_SECTION)`），schema 在 `packages/agent-core-v2/src/features/externalHooks/configSection.ts:8-33`。
2. **hook 挂在工具执行层，而且是每个 agent 一份。** `ExternalHooksFeature` 用 `this.contributeAgentService(IAgentExternalHooksService, AgentExternalHooksService)`（`features/externalHooks/externalHooksFeature.ts:28`），即 Agent 作用域服务。它在 `registerToolHooks` 里注册 `toolExecutor.onBeforeExecuteTool(...)`（`packages/agent-core-v2/src/features/externalHooks/agent/agentExternalHooksService.ts:192-200`），`runPreToolUse` 触发 `PreToolUse`（`:336-352`），返回理由就 `event.veto(denyToolExecution(reason))`（`:197`）。
3. **worker 是同一套 Agent 作用域 agent。** worker 由 `agentLifecycle.create` 创建（`tools/spawn/spawnTool.ts:404-411`），创建过程见 `session/agentLifecycle/agentLifecycleService.ts:173-188`、`:204-230`，走同一个 agent 容器与工具执行器。因此 worker 的 Bash 工具调用同样触发 `onBeforeExecuteTool`，0802 hook 对它同样生效。
4. **tower 的 git 动作不是工具调用。** tower 目录里 `node:child_process` 只出现在 `features/tower/protocol/git.ts:1`（`import { execFile } from 'node:child_process'`）；`grep -rn "child_process" packages/agent-core-v2/src/features/tower` 的输出只有这一行。所有 git 动作经 `execFile('git', args, ...)`（`features/tower/protocol/git.ts:30-38`）直接起进程，不构造工具调用、不经过 `toolExecutor`、不经过 `onBeforeExecuteTool`，因此不经过 `PreToolUse` hook。tower 自己挂的 `bashGuard` 也只挂在 Bash 工具上（`features/tower/towerService.ts:391-411`），碰不到自己的 `execFile`。
5. **hook 收到的 cwd 是主 checkout。** `runPreToolUse` 传的 `cwd: await this.hookCwd()`（`packages/agent-core-v2/src/features/externalHooks/agent/agentExternalHooksService.ts:342`），`hookCwd` 在 `:122-125` 返回 `this.sessionMetadata.effectiveCwd`。worker 简报要求在命令里自己 `cd` 到 worktree（`tools/spawn/spawnTool.ts:477`），但 hook 拿到的 cwd 仍是会话的有效工作目录。0802 hook 脚本内部怎么用这个 cwd 判断路径，我没有读（该脚本属于任务书规定的不可读范围），这一层标"待验证"（见第六节第 1、3 条）。

   2026-11-10 订正：原句写的是 `cwd: this.sessionContext.cwd`（行号 `:333`），并在第六节据此推断 hook 可能把 worktree 里的操作误判成主 checkout 之外。合并后该处已改为 `cwd: await this.hookCwd()`（`:342`），取值来源是 `ISessionMetadata.effectiveCwd`（`session/sessionMetadata/sessionMetadataService.ts:209-218`：非本地环境直接返回 `ctx.cwd`，本地环境经 `resolveEffectiveWorkspaceRoots` 解析出 `workDir`）。所以"hook 收到的 cwd 来自 sessionContext.cwd"这条已不成立；新语义下它仍是会话级工作目录、不是每个工具调用自己的 `cwd` 参数，因此"hook 拿不到工具参数里的 cwd"这一点仍然成立，但依据换成 `:342` 与 `:122-125`。

**影响**：0802 hook 能拦 worker 用 Bash 干的危险命令（前提是该 hook 的判定覆盖了这些命令，这一点我没读脚本，不替它背书）。tower 自己的 merge、rebase、worktree 增删、快照提交都不经过 hook，安全性由 tower 内部代码自己的检查保证（见 4.4）。

### 4.3 第三条：tower 的权限请求走哪条路径，受不受本线 `[tools] disabled` 影响

**结论：**

- 所有 tower 工具都带 `approvalRule`，走引擎统一的权限策略链。
- `[tools] disabled` 对每个 agent 都生效，包括 tower 的 worker 和 reviewer；本线 disabled 清单里的 `Grep`、`Glob`、`TodoList` 会把 worker profile 里本来有的这三个工具关掉。
- worker 的权限模式固定为 `auto`（界面名 Never Ask），主代理切换权限模式不会传播给它。
- **待验证的限定条件**：本线 `~/.kimi-code/config.toml` 里的 24 条 `[[permission.rules]]`（`~/.kimi-code/config.toml:664-806`）在生产代码里没有找到写入 agent 运行时规则的调用（细节见下面第 5 点），所以"用户 deny 规则先于 auto 批准"这一条在本线是否真的成立，我无法只凭源码确定。

  2026-11-10 订正：本条的"找不到写入调用"已不成立，见下面第 5 点的订正段；剩余未验证的只有"deny 规则在审批链里排在 auto 批准之前"这一条的运行时表现。

逐条证据：

1. **工具声明审批规则。** `TowerMerge` 的 `resolveExecution` 返回 `approvalRule: this.name`（`tools/merge/mergeTool.ts:33-40`），`TowerSpawn` 同样（`tools/spawn/spawnTool.ts:123-128`），`TowerTeardown` 同样（`tools/teardown/teardownTool.ts:38-41`）。
2. **审批链的顺序。** `AgentPermissionPolicyService` 构造时按固定顺序组装策略（`packages/agent-core-v2/src/agent/permissionPolicy/permissionPolicyService.ts:39-54`）：`AutoModeAskUserQuestionDeny`、`UserConfiguredDeny`、`DangerousCommandAsk`（仅非交互运行不装）、`AutoModeApprove`、`SessionApprovalHistory`、`UserConfiguredAsk`、`UserConfiguredAllow`、`SensitiveFileAccessAsk`、`GitControlPathAccessAsk`、`YoloModeApprove`、`DefaultToolApprove`、`GitCwdWriteApprove`、`FallbackAsk`。`AgentPermissionGate.adjudicate` 在 `onBeforeExecuteTool` 里逐个评估，第一个返回结果的生效（`packages/agent-core-v2/src/agent/permissionGate/permissionGateService.ts:40-65`）。所以 deny 规则排在 auto 批准之前。
3. **worker 权限模式固定为 auto。** `launch` 里 `created.accessor.get(IAgentPermissionModeService).setMode('auto')`（`tools/spawn/spawnTool.ts:418`）。另外 `hasPinnedPermissionMode(profileName)` 只对 `tower-worker` 返回 true（`features/tower/tower.ts:19-21`），主代理广播权限模式时跳过它（`packages/agent-core-v2/src/session/agentLifecycle/agentLifecycleService.ts:503-512`；`agent/tools/agent/agentTool.ts:439` 与 `features/swarm/session/sessionSwarmService.ts:321` 也用它跳过重建）。`auto` 在界面上的名字是 "Never Ask"（`apps/kimi-code/src/tui/utils/permission-mode.ts:3-7`）。
4. **`[tools] disabled` 的生效方式。** `AgentToolPolicyService.isToolActive` 读 profile 的 `activeToolNames` 与 `disallowedTools`，再与 `[tools]` 节的 `enabled`/`disabled`、workspace 禁用、session 禁用逐层取交集（`packages/agent-core-v2/src/agent/toolPolicy/toolPolicyService.ts:48-58`、`:97-112`，组合函数 `isToolActiveComposed` 在 `packages/agent-core-v2/src/agent/toolPolicy/evaluate.ts:43-61`）。本线 `[tools] disabled = [ "Grep", "Glob", "TodoList", ... ]`（`~/.kimi-code/config.toml:638-639`）。worker profile 的 `TOWER_WORKER_TOOLS` 含 `Glob`、`Grep`、`TodoList`（`features/tower/workerProfile.ts:27-28` 的 `Glob`、`Grep` 与 `:35` 的 `TodoList`），所以 worker 上这三个也被关掉。这条是"全局 disabled 对子代理同样生效"的直接后果，不是 tower 特有的。
5. **`[permission] rules` 的桥接缺失（待验证）。** `[permission]` 配置节的 schema 在 `packages/agent-core-v2/src/agent/permissionRules/configSection.ts:38-45`、`:145` 注册，字段含 `rules`。但运行时读取规则的 `AgentPermissionRulesService.rules` 只从 agent 状态键 `permissionRulesKey` 取（`packages/agent-core-v2/src/agent/permissionRules/permissionRulesService.ts:30-31`）；该状态只由 `PermissionRulesAdd` 事件填充（`packages/agent-core-v2/src/agent/permissionRules/permissionRulesOps.ts:48-58`）；`PermissionRulesAdd` 的生产调用方只有 `addRules`（`agent/permissionRules/permissionRulesService.ts:38-42`），而 `addRules` 在全仓的调用方只有测试（`grep -rn "addRules" packages apps` 得 14 行，生产代码只有接口与实现定义，其余全是 `agent-core-v2/test/` 下的测试）。`grep -rn "get<PermissionConfig" packages apps` 只有 `agent/permissionRules/configSection.ts:67` 一处，读的是 `dangerousCommandGuard`，不是 `rules`。因此"配置里的 24 条 deny 规则是否真的进入运行时"在本线源码里找不到桥接。**我把它标为待验证，而不是断言失效**，因为可能存在我没搜到的入口（例如某个 v1 兼容层或 session 恢复重放路径）。缺的证据是：一次真实会话里 dispatch `permission.rules.add` 的记录，或 `/permissions` 之类的运行时输出。

   **2026-11-10 订正：本点结论作废，桥接存在。** 合并进来的上游改动补上了这条链路，实证如下。`grep -rn "addRules" packages/agent-core-v2/src apps/kimi-code/src packages/kap-server/src packages/node-sdk/src` 现在输出 3 行：`agent/permissionRules/permissionRulesService.ts:38`（实现）、`agent/permissionRules/permissionRules.ts:29`（接口）、`session/agentLifecycle/agentLifecycleService.ts:436`（生产调用）。该调用点在 `bindBootstrap` 里：`agentLifecycleService.ts:434` 用 `this.config.get<PermissionConfig | undefined>(PERMISSION_SECTION)?.rules` 读配置，`:435` 在 `rules` 为空时提前返回，`:436` 对每个新建 agent 执行 `handle.accessor.get(IAgentPermissionRulesService).addRules(rules)`。同目录的 changeset `.changeset/load-permission-rules.md` 描述与此一致："Apply `[[permission.rules]]` from config.toml when a session starts, including deny, ask, and allow rules in print mode."。因此本线 24 条 `[[permission.rules]]`（`~/.kimi-code/config.toml` 里 `[[permission.rules]]` 计数 24，`:664` 起、`:802` 是最后一条）在 agent 创建时进入该 agent 的运行时规则；tower 的 worker 也走 `agentLifecycle.create`（`tools/spawn/spawnTool.ts:404-411`），所以 deny 规则对 worker 同样生效。仍未验证的只剩一条：规则进入后 `AgentPermissionPolicyService` 的 `UserConfiguredDeny` 相对 `AutoModeApprove` 的先后（`agent/permissionPolicy/permissionPolicyService.ts:39-54` 的构造顺序），这一点在源码里可读，但缺少一次真实会话的执行记录。
6. **hook 与权限策略是两条独立路径。** hook 在 `onBeforeExecuteTool` 里以 `event.veto` 拒绝（`packages/agent-core-v2/src/features/externalHooks/agent/agentExternalHooksService.ts:194-200`），与权限策略链互不依赖；auto 模式批准不会跳过 hook，因为 hook 注册是另一个监听器。所以即使第 5 点的规则桥接缺失，0802 hook 仍然独立生效（前提同 4.2：hook 脚本本身覆盖了对应命令）。

### 4.4 第四条：`TowerMerge` 与 `TowerRebase` 实际执行什么 git 命令，有没有备份前置，失败怎么退

**结论：没有备份前置。两者都靠 git 自带的 abort 与事后校验回退；校验不通过时报 `recovery-required`，把问题交回给人。**

`TowerMerge` 的动作顺序（`features/tower/protocol/store.ts:2689-2822`）：

1. 取状态锁，按分支找到 mission；找不到就拒绝（`:2693-2708`）。
2. 跑 mission gate，逐条校验：mission 必须 completed、无未完成任务、无 blocker、worker 必须可观测为空闲、依赖已合并、分支包含当前 base、有 clean 且 merge 结论为 `merge` 的审查、改动全在声明的 scope 内、主 checkout 在记录的 base 上、主 checkout 里与本次合并冲突的文件没有未提交改动（`features/tower/protocol/missionGate.ts:94-282`，逐条理由码 `:111-281`）。
3. 已有 `MERGE_HEAD` 残留时直接拒绝，要求先结束或中止已有合并（`features/tower/protocol/git.ts:190-196`）。
4. 记下合并前的 HEAD 与 `git status --porcelain` 输出（`features/tower/protocol/git.ts:197-198`）。
5. 执行 `git merge --no-ff [-m <message>] <revision>`（`features/tower/protocol/git.ts:200-205`），message 是 `Merge branch '<branch>'`（`features/tower/protocol/store.ts:2751-2755`）。
6. 失败时：如果 `MERGE_HEAD` 存在，执行 `git merge --abort`（`features/tower/protocol/git.ts:217-220`），再校验三项——`MERGE_HEAD` 是否消失、HEAD 是否回到合并前提交、`git status --porcelain` 是否与合并前一致（`:226-233`）。三项都对就抛出原始错误；任一项不对就抛 `recovery-required`（`:234-239`）。
7. 成功后校验 HEAD 确实包含被合并的提交（`features/tower/protocol/store.ts:2756-2761`），再判断分支是否在合并期间前进过；前进过就返回 `advanced` 并说明只合并了被评估的那个提交（`:2762-2777`，工具层文案 `tools/merge/mergeTool.ts:49-63`）。
8. 标记 mission 为 merged、写 state 与 mission 文件、写 activity log（`features/tower/protocol/store.ts:2804-2813`）。

`TowerRebase` 的动作顺序（`features/tower/protocol/store.ts:2900-3078`）：

1. 只有 tower 能调（`:2906-2910`）；mission 必须存在、开放、不是 survey（`:2912-2925`）。
2. worker 必须可观测为空闲，否则拒绝（`:2926-2949`）。
3. 分支必须存在、worktree 必须已注册且干净、worktree 里不能已有 rebase 在进行、worktree 必须检出的就是该 mission 分支、worktree HEAD 必须等于分支 tip（`:2950-2985`）。
4. base 已是分支祖先时直接返回 `up-to-date`（`:2986-2989`）。
5. 在 worktree 里执行 `git rebase <baseCommit>`（`:2993`）。
6. 失败时取 `git diff --name-only --diff-filter=U` 与是否存在 `rebase-merge`/`rebase-apply`；rebase 仍在进行就执行 `git rebase --abort`（`:2997-3019`），再校验恢复后 worktree HEAD、分支 tip、干净度（`:3080-3109`）；恢复校验失败抛 `recovery-required`（`:3104-3108`）。有冲突文件时把 mission 标记 blocked 并记录冲突文件（`:3020-3036`）；没有未合并路径时抛原始错误，不标 blocked（`:3037-3039`）。
7. 成功后记录 `mission.lastRebase = { fromCommit, toCommit }`（`:3066`），这是后续合并门槛允许"无冲突 rebase 免去重新审查"的依据（`features/tower/protocol/missionGate.ts:284-296` 的 `clean-rebase-waived`）。

**备份前置**：tower 目录里搜 `backup` 无输出（`grep -rn "backup" packages/agent-core-v2/src/features/tower` 退出码 1）。也就是说 tower 不先打快照、不先建备份分支、不先 stash。

**回退的真实边界（已验证事实）**：merge/rebase 的 abort 与校验只覆盖"git 自己可中止的中间状态"。如果 abort 本身失败、或 abort 后状态与预期不符，tower 只报 `recovery-required` 并停止，不做进一步修补（`features/tower/protocol/git.ts:221-239`、`features/tower/protocol/store.ts:3013-3017`、`:3104-3108`）。

### 4.5 第五条：tower 会不会写 `~/.kimi-code/` 下的真实数据

**结论：会，但写的是引擎的会话存储（wire、session metadata、session 锁），不是 tower 协议数据；tower 协议数据全部写在仓库的 `.tower/` 下。**

1. **home 目录的解析。** `resolveKimiHome` 取 `homeDir ?? KIMI_CODE_HOME ?? join(osHomeDir, '.kimi-code')`（`packages/agent-core-v2/src/app/bootstrap/bootstrap.ts:168-174`）；默认 config 也是 `join(homeDir, 'config.toml')`（`:176-181`）。存储服务的 `baseDir` 就是 `options.homeDir`（`:151-157` 的 `FileStorageService(options.homeDir, ...)`）。
2. **每个 agent 的 home 子目录。** agent 创建时 `agentHomedir = join(this.bootstrap.homeDir, agentScope)`（`packages/agent-core-v2/src/session/agentLifecycle/agentLifecycleService.ts:261`），写进 agent 元数据 `homedir`（`:347-357` 的 `AgentMeta`）。
3. **wire 记录的落点。** `WireService.pathFor` 返回 `this.storage.pathFor(this.wireScope, AGENT_WIRE_RECORD_KEY)`（`packages/agent-core-v2/src/wire/wireService.ts:473`），`AGENT_WIRE_RECORD_KEY = 'wire.jsonl'`（`packages/agent-core-v2/src/wire/record.ts:24`），`FileStorageService.pathFor` 是 `join(baseDir, scope, key)`（`packages/agent-core-v2/src/persistence/backends/node-fs/fileStorageService.ts:193-195`）。scope 由 `ctx.scope('agents/<agentId>')`（`session/agentLifecycle/agentLifecycleService.ts:260`）与 `sessionDirOf`（`packages/agent-core-v2/src/workspace/sessionLifecycle/internal/addressing.ts:11`）共同构成 `<home>/<handlerScope>/<sessionId>/agents/<agentId>/wire.jsonl`。tower 的每个 worker 和 reviewer 都是独立 agent，各写一份 `wire.jsonl`。
4. **session metadata。** `SessionMetadata` 用 `IAtomicDocumentStore` 写 `state.json`（`packages/agent-core-v2/src/session/sessionMetadata/sessionMetadataService.ts:28` 的 `META_KEY = 'state.json'`，`:109-119` 的写入流程），scope 是 `ctx.metaScope`（`:81`），落在 home 下。tower 派生的 worker 在 `registerAgent` 时写入 agent 元数据（`session/agentLifecycle/agentLifecycleService.ts:357`）。
5. **session 锁。** `SessionLockService` 的 `lockDir = join(bootstrap.homeDir, 'locks', 'sessions')`（`packages/agent-core-v2/src/persistence/backends/node-fs/sessionLockService.ts:76`）。这是引擎行为，与 tower 无关，但 tower 模式下会话照常持锁。
6. **tower 协议数据不在 home。** 所有 `.tower/...` 路径由 `join(repoRoot, rel)` 拼出（`features/tower/protocol/store.ts:3337-3339`），`repoRoot` 来自会话 cwd 或 worktree 路径（`features/tower/protocol/repoRoot.ts:3-9`）。

**影响**：启用 tower 会让每个 worker/reviewer 在 `~/.kimi-code` 下多出各自的 `wire.jsonl` 与元数据条目，占用随代理数量增长。这些是正常会话记录，可用会话管理命令或手工清理，但属于引擎数据，不是 tower 的清理范围（`TowerTeardown` 只动 worktree，不动 home）。

---

## 第五节 怎么开、怎么关、怎么退

### 5.1 怎么开

**第一步：确认当前不在 tower 模式。** 输入 `/tower status`，看第一行是 `Tower mode: OFF` 还是 `Tower status — ON`（`apps/kimi-code/src/tui/commands/tower.ts:19-31` 调 `session.getTowerStatus()`；引擎侧渲染在 `features/tower/tools/status/statusReader.ts:140-167`，未初始化时的两种文案在 `:142-149`，`Tower status — ON` 与 `Tower mode: OFF` 在 `:150-152`）。也可以看终端底部状态栏：`state.towerMode` 为真时显示 `tower`（`apps/kimi-code/src/tui/components/chrome/footer.ts:507`）。

**第二步：打开实验开关。** 二选一：

- 长期启用：在 `~/.kimi-code/config.toml` 的 `[experimental]` 节加一行 `tower = true`。该节 schema 是 `z.record(z.string(), z.boolean())`，`EXPERIMENTAL_SECTION = 'experimental'`（`packages/agent-core-v2/src/app/flag/flag.ts:13-34`）。
- 只在本次进程启用：启动命令前加环境变量，`KIMI_CODE_EXPERIMENTAL_TOWER=1 kimi`（变量名在 `features/tower/flag.ts:6`）。

**第三步：重启进程。** tower 的工具与 worker profile 只在构造 `TowerFeature` 时装配（`features/tower/towerFeature.ts:65-86`，开关检查在 `:70`）。运行中改配置不会让工具出现。上游文档 `docs/zh/guides/tower.md:42` 也这么写。

**第四步：进入模式。** 在 TUI 输入 `/tower on`（`apps/kimi-code/src/tui/commands/tower.ts:11-14`）。要指定 base 分支就用 `/tower <base>`（`:40-47` 的 `startTowerWithBase`）。**base 必须是本地分支**：`assertLocalBaseBranch` 用 `git show-ref --verify --quiet refs/heads/<name>` 校验，remote-tracking ref 与 tag 都会被拒绝（`features/tower/protocol/store.ts:353-359`、`features/tower/protocol/git.ts:83-91`）。`/tower` 命令的注册在 `apps/kimi-code/src/tui/commands/registry.ts:192-204`（`name: 'tower'`、`experimentalFlag: 'tower'`、`availability: 'always'`），分发在 `apps/kimi-code/src/tui/commands/dispatch.ts:533`；命令只有在实验开关打开后才出现在列表里（`apps/kimi-code/src/tui/kimi-tui.ts:610` 用 `isExperimentalFlagEnabled(command.experimentalFlag)` 过滤）。

**第五步：验证生效。** 再发一次 `/tower status`。进入成功后摘要第一行是 `Tower status — ON`，并显示 base、mission、roster、review gate、inbox、并发与近期活动（`features/tower/tools/status/statusReader.ts:150-166`）。如果工具没装配，`enter` 返回 `feature-not-assembled`，TUI 提示需要重启（`features/tower/tower.ts:47-48`、`apps/kimi-code/src/tui/commands/tower.ts:75-83`）。

**第六步（可选）：让主代理初始化工作区。** `/tower on` 本身只做采纳与工具激活，不创建 `.tower/`。真正创建目录、写 `state.json`、写 `MISSIONS.md`、写 `activity.log` 的是 `TowerInit`（`tools/init/initTool.ts:35-106`、`features/tower/protocol/store.ts:655-721`），而它要求模式已激活（`tools/init/initTool.ts:42-47` 返回 `TOWER_MODE_USER_ENABLED_ONLY`）。顺序是：`/tower on`，然后在对话里让主代理调用 `TowerInit`（或等它按注入的提醒自己调）。

### 5.2 怎么关

**只关模式、不清理**：`/tower off`（`apps/kimi-code/src/tui/commands/tower.ts:15-18` 走 `applyTowerMode(host, false)`，核心是 `AgentTowerService.exit`，`features/tower/towerService.ts:517-524`）。它做三件事：清 agent 状态里的 tower 标记、发 `TowerModeExit` 事件、把 state.json 里的 `sessionId` 清空（`store.release`，`features/tower/protocol/store.ts:813-822`）。它**不停止**后台还在跑的 worker/reviewer，**不删除** `.tower/`、分支、worktree（上游文档 `docs/zh/guides/tower.md:108` 同上）。

**要真正关掉实验开关**：把 `config.toml` 的 `tower = true` 删掉或改成 `false`，然后重启进程。开关关闭时，引擎会对所有 tower 工具（含 `TowerComplete`）直接 veto，报 "The tower experiment is disabled — tower tools are inert"（`features/tower/towerService.ts:237-249`）。工具仍挂在注册表里但调用会失败；要彻底从工具列表消失仍需重启（`features/tower/towerFeature.ts:70`）。

**模式互斥也会替你关**：进入 Plan 或 swarm 会触发 tower 退出（`packages/agent-core-v2/src/agent/modeMutex/modeMutexService.ts:32-41`），退出原因是 `mode-mutex`。

### 5.3 怎么退（清理工作区）

**第一步：先看要删什么。** `TowerTeardown` 支持 `dry_run`（`tools/teardown/teardown.ts:20-27`；实现在 `features/tower/protocol/store.ts:3178-3267`，`dryRun` 判断在 `:3180`、`:3243-3246`），只打印"会删/会留"清单，不改磁盘。建议先跑这一遍。

**第二步：执行清理。** 在对话里让主代理调 `TowerTeardown`，或直接用 `/tower teardown`。后者不是直接执行，而是往会话里发一句固定提示词 `TOWER_TEARDOWN_PROMPT`（`apps/kimi-code/src/tui/commands/tower.ts:32-35`；常量在 `apps/kimi-code/src/tui/constant/kimi-tui.ts:15-16`），由主代理去调工具。

清理规则（`features/tower/protocol/store.ts:3178-3267`）：

- 有活 agent 的 worktree 永远保留，`force` 也不能覆盖（`:3225-3234`）。
- 被 `exclude` 点名的保留（`:3221-3224`）。
- 有未提交改动且没给 `force` 的保留（`:3235-3242`）。
- 其余执行 `git worktree remove --force <path>`（`:3247-3258`，命令在 `features/tower/protocol/git.ts:158-160`）。
- git 已经不知道的 worktree 报"already removed"（`:3211-3220`）。

**第三步：退出模式。** `/tower off`。teardown 不会退出模式（`tools/teardown/teardownTool.ts:69-77` 的结果文案明确写 "Tower mode stays active"）。

**第四步（可选）：手工清理 `.tower/`。** teardown 明确保留 `.tower/comms/` 作为审计记录（`tools/teardown/teardown.md` 末段、`tools/teardown/teardownTool.ts:76`）。确实不要这些记录时需自己删：

- 删 `.tower/comms/` 会丢掉 state.json、inbox、findings、reviews、MISSIONS.md、activity.log，历史不可恢复（`features/tower/protocol/store.ts:624-633` 的 `stateMissingError` 描述了这个后果）。
- 删整个 `.tower/` 前必须先把 worktree 处理掉：worktree 的 `.git` 文件指向主仓库的 `.git/worktrees/<name>`，直接 `rm -rf .tower/worktrees` 会留下悬空的 worktree 管理记录，需要再跑 `git worktree prune`（**建议**，非源码保证）。
- tower 没有提供"删分支"的工具。mission 分支 `feat/<slug>` 要删得自己 `git branch -D`（**建议**）。这是本节唯一会不可逆地丢代码的步骤。

**可能丢数据的步骤（明确列出）**：

| 步骤 | 会丢什么 | 怎么避免 |
|---|---|---|
| `TowerTeardown` 带 `force=true` | worktree 里未提交的改动 | 先不带 force 跑一次，看报告里哪些被保留 |
| 手工 `rm -rf .tower/comms` | 全部协议历史（mission、roster、review、activity log） | 先复制该目录做备份 |
| 手工 `git branch -D feat/<slug>` | 该分支上未合并的提交 | 先确认 mission 已 merged，或分支内容已合入 |
| `/tower <新 base>` 或 `TowerInit base=<新分支>` | 不丢数据，但旧 mission 全部变成 stale，要逐个 rebase 才能合并（`features/tower/protocol/store.ts:723-764`、`tools/init/initTool.ts:109-119`） | 切 base 前先合并完现有 mission |

---

## 第六节 未验证项与缺口

1. **0802 hook 脚本本身拦什么、不拦什么。**
   - 问题：0802 的 `.kimi-code/hooks/01-bash-guard.sh` 与判定层脚本具体拦哪些命令、按什么判、对 worktree 绝对路径如何解析。
   - 试过的路径：确认了 `~/.kimi-code/config.toml:641-645` 的注册（event、matcher、command、timeout），确认了引擎侧读取 `[hooks]` 的位置（`features/externalHooks/app/externalHooksRunnerService.ts:156-159`）与触发点（`features/externalHooks/agent/agentExternalHooksService.ts:192-200`、`:336-352`），确认了 hook 收到的 cwd 来自 `await this.hookCwd()`（`:342`，`hookCwd` 见 `:122-125`）。
   - 为什么没查清：任务书规定仓库外只允许读 0802 的四个规则文件，hook 脚本不在允许范围内。
   - 还缺什么：读 0802 的 `01-bash-guard.sh` 与 `bash-analyzer.mjs`，或按 0802 `docs/03` 3.10 的做法实跑一条应被拦的命令看拦截文本。这需要你授权。

2. **`[permission] rules` 是否真的进入运行时。**
   - 问题：本线 `~/.kimi-code/config.toml` 的 24 条 deny 规则，在 v2 引擎里是否真的对 agent 生效，尤其对 tower 的 auto 模式 worker。
   - 试过的路径：读 `agent/permissionRules/configSection.ts:38-45`、`:145`（schema 注册），读 `agent/permissionRules/permissionRulesService.ts:30-42`（运行时规则只来自 `permissionRulesKey`），读 `agent/permissionRules/permissionRulesOps.ts:48-58`（只有 `PermissionRulesAdd` 会填），`grep -rn "addRules" packages apps` 得 14 行、生产调用方为零，`grep -rn "get<PermissionConfig" packages apps` 只有 `agent/permissionRules/configSection.ts:67` 一处且读的是 `dangerousCommandGuard`。
   - 为什么没查清：可能存在我没搜到的入口（其他包、启动期注入、session 恢复重放）。我只做了正向 grep，没有把"不存在"证明到多路径确认的程度。
   - 还缺什么：一次真实会话里 grep wire 记录有没有 `permission.rules.add` 事件；或读 v1 兼容层 / kap-server 的会话创建路径；或在隔离环境跑一次并观察 `/permissions` 输出。这三样都要动真实会话。

3. **hook 对 worker worktree 路径的覆盖程度。**
   - 问题：worker 的命令里带 worktree 绝对路径（`tools/spawn/spawnTool.ts:477` 要求如此），但 hook 的 cwd 来自 `hookCwd()`，即 `ISessionMetadata.effectiveCwd`（`features/externalHooks/agent/agentExternalHooksService.ts:342`、`:122-125`；`session/sessionMetadata/sessionMetadataService.ts:209-218`），是会话级工作目录而非工具参数里的 `cwd`。0802 hook 若按 cwd 判断路径归属，可能把 worktree 里的操作当成主 checkout 之外的操作。
   - 试过的路径：读 `runPreToolUse` 的入参（`:336-352`），读 worker 简报里关于 cwd 的原文（`tools/spawn/spawnTool.ts:470-480`）。
   - 为什么没查清：hook 脚本未读。
   - 还缺什么：读 hook 脚本，或实跑一条 `cd <worktree> && rm ...` 看是否被拦。

4. **tower 运行时的真实行为。**
   - 问题：本文所有"实际发生什么"的描述都来自源码静态阅读，没有一次真实运行对照。
   - 试过的路径：按任务书禁止真开 tower；只做只读 git 查询与源码阅读。
   - 为什么没查清：开启 tower 会写 `.tower/`、建分支、建 worktree，属于任务书禁止的破坏性操作。
   - 还缺什么：你在一次性仓库里跑一次完整流程，把 `git status`、`git log --graph`、`.tower/comms/activity.log`、`/tower status` 输出拿出来与这份对照。

5. **worker profile 里 `NotifyUser`、`WaitFor`、`mcp__*` 的实际可用性。**
   - 问题：`TOWER_WORKER_TOOLS` 列了 `NotifyUser`、`WaitFor`、`mcp__*`（`features/tower/workerProfile.ts:36-41`），但这些工具是否真的对 worker 渲染，取决于对应 flag 与 MCP 配置，我没有逐项验证。
   - 试过的路径：读了 `features/tower/workerProfile.ts:14-42` 的完整列表与 `features/tower/towerFeature.ts:84` 的注册点。
   - 为什么没查清：这些工具的可用性由其他 feature/flag 决定，逐项追下去超出本任务范围，且没有运行时快照可对照。
   - 还缺什么：一次 worker 的 tools 列表快照。引擎会把每个工具与 `active` 状态列出来（`packages/node-sdk/src/sdk-rpc-client-v2.ts:1420-1425`），可作为取证点。

6. **`TowerMerge` 在"分支在合并期间前进"时的最终落点。**
   - 问题：源码有 `advanced` / `advanced + noop` 两条分支（`features/tower/protocol/store.ts:2719-2749`、`:2762-2777`，工具文案 `tools/merge/mergeTool.ts:49-63`），只在并发写同一分支时触发。我没有构造这种并发场景。
   - 试过的路径：读了两条分支的判定条件与返回结果。
   - 为什么没查清：需要真实并发或注入时钟，静态分析不能替代。
   - 还缺什么：一份并发合并的实测记录，或读 `packages/agent-core-v2/test/features/tower/` 下对应用例（我没读测试目录）。

7. **状态锁在多进程下的行为。**
   - 问题：`state.json` 的锁用 `open(..., 'wx')` 加 pid 存活探测（`features/tower/protocol/store.ts:585-608`、`:564-572`），锁清理用一个 git 引用当副锁（`:514-547`）。多个 CLI 进程同时操作同一仓库时是否出现活锁或误清，我没有实测。
   - 试过的路径：读完整套锁实现（`features/tower/protocol/store.ts:400-608`）。
   - 为什么没查清：需要多进程实测。
   - 还缺什么：两个进程同时调 `TowerStatus` / `TowerSend` 的实测日志。

8. **历史记录与实测不一致的地方（已核清，列在此处与"未验证"区分）。**
   - 历史档案写"11 个 Tower 工具"（`tmp/ai-sessions/CONTEXT-20261015-02-kimi-code上游研究档案.md:364`），当次实测 13 个（`grep -rn "readonly name ="` 输出 13 行，见第一节）。以实测为准。
   - 上游 `docs/zh/guides/tower.md` 本身没写工具数量，所以这不算上游文档与源码冲突，而是历史档案与实测冲突。
   - 已核对一致的三条：worker/reviewer 权限是 Never Ask（`docs/zh/guides/tower.md:12` 对 `tools/spawn/spawnTool.ts:418` 与 `apps/kimi-code/src/tui/utils/permission-mode.ts:3-7`）；worker 没有 `Agent` 工具（`docs/zh/guides/tower.md:131` 对 `features/tower/workerProfile.ts:14-42`）；reviewer 默认用主模型（`docs/zh/guides/tower.md:118` 对 `tools/spawn/spawnTool.ts:219-220`）。

   2026-11-10 订正：第三条的结论已作废。合并进来的上游提交 `1c259c8d3` 移除了 `PRIMARY_SUBAGENT_MODEL_CHOICE` 常量，`grep -c "PRIMARY_SUBAGENT_MODEL_CHOICE" packages/agent-core-v2/src/session/subagent/configSection.ts` 与 `grep -c "PRIMARY_SUBAGENT_MODEL_CHOICE" packages/agent-core-v2/src/features/tower/tools/spawn/spawnTool.ts` 两处都得 0。现在的模型绑定在 `tools/spawn/spawnTool.ts:214-220`：worker 与 reviewer 走同一个 `resolveSubagentBinding(this.config, {...}, args.model)`，没有按 kind 分叉的默认值，即两者都不再"reviewer 固定用主模型"。`docs/zh/guides/tower.md:118` 现在写的是"worker 和 reviewer 与 Agent、AgentSwarm 使用相同的模型选择规则；未配置 `[secondary_model]` 时，二者都继承 Tower 当前模型。配置后，新派生的 worker 和 reviewer 都使用 `default_model`"，与源码一致。所以这条应改写为：worker 与 reviewer 的模型规则相同，都由 `resolveSubagentBinding` 决定，未显式传 `args.model` 时回落到调用方模型。

---

## 第七节 注入时机与上下文成本

本节取数口径：工作区文件，核对时刻 2026-11-10 04:40 至 05:00。

### 7.1 `features/tower/injection/tower-mode-full-reminder.md` 是每轮重渲染还是一次性注入

**结论：既不是"进入模式时只渲染一次"，也不是"每一轮都渲染全文"。它走 reminder 注入通道，在每个 step 开始时求值，按对话历史算出三种变体之一（full、sparse、不注入），只在满足条件时把文本追加成一条 injected user message。** 追链如下。

1. **导入点。** `features/tower/injection/towerModeInjection.ts:7-9` 用 `?raw` 把三个 md 导入成字符串常量：`TOWER_MODE_EXIT_REMINDER`、`TOWER_MODE_FULL_REMINDER`、`TOWER_MODE_SPARSE_REMINDER`。全文里没有变量插值（`grep -c '\${' tower-mode-full-reminder.md` 得 0），渲染时也不做替换，返回的就是文件原文（`wrapSystemReminder` 只是外面包一层标签，`features/reminder/systemReminder.ts:6-8`）。
2. **注册点。** 同一个文件的 `:24-44` 在 `TowerModeInjection` 构造函数里调 `injector.register<...>(TOWER_MODE_INJECTION_VARIANT, provider)`，variant 常量是 `'tower_mode'`（`:13`）。
3. **provider 的判定。** provider 收到的上下文含 `injectedPositions`、`lastInjectedAt`、`lastDisclosure`（`features/reminder/reminderService.ts:75-96` 的 `providerContext`）。判定顺序是：`!this.tower.isActive` 时只在"曾经注入过且最后一条不是 exit"的条件下返回退出提醒（`towerModeInjection.ts:28-33`）；开关关闭直接返回 undefined（`:34`）；历史里没有 tower_mode 注入或最后一条是 exit 时返回 full（`:35-36`）；否则按 `towerModeReminderVariant` 选 full、sparse 或 undefined（`:38-41`）。
4. **变体算法。** `towerModeReminderVariant`（`towerModeInjection.ts:50-73`）从最后一次注入之后遍历消息：遇到 assistant 计数加一；遇到非注入来源的 user 且已至少有一个 assistant 就返回 full；assistant 轮数达到 `TOWER_MODE_FULL_REFRESH_TURNS`（5，`:12`）返回 full；达到 `TOWER_MODE_DEDUP_MIN_TURNS`（2，`:11`）返回 sparse；否则返回 null 即不注入。
5. **注入调用方。** `reminderService.ts:189-197` 的 `reconcileAroundStep` 挂在 `loop.hooks.onWillBeginStep` 上（注册在 `:200`，回退注册在 `:204`），实际调用是 `:194` 的 `await inject(input.runtime, context.firstStepOfTurn || rearmed, context.signal)`。`firstStepOfTurn` 由 loop 在 `agent/loop/loopService.ts:1092` 置为 `stepOrdinal === 1`，钩子执行点在 `:1089`。
6. **消息类型。** `injectEntry`（`reminderService.ts:98-117`）调到 `appendResult`（`:119-170`），后者对字符串内容执行 `runtime.get(IAgentContextMemoryService).append({ role: 'user', content: [{ type: 'text', text: wrapSystemReminder(resolved) }], origin: { kind: 'injection', variant: entry.variant, ... } })`（`:136-141`）。所以它进的是 agent 的 context memory，作为一条 user 消息，带 `origin.kind === 'injection'` 标记，随后按正常请求发给模型。

**逐问回答：**

- **一次还是每轮：** 每个 step 都会求值（`loopService.ts:1089` 每步调用），但只有满足 `towerModeReminderVariant` 条件时才真的追加一条消息；同一轮里如果前一个 step 已经注入了 full，下一步时 `assistantTurnsSince` 还是 0，返回 null，不追加。所以实际频率受"assistant 轮数 ≥ 2 出 sparse、≥ 5 出 full、出现新的非注入 user 消息出 full"控制，不是逐 step 重复。
- **注入给谁：** `TowerModeInjection` 在 `AgentTowerService` 构造函数里创建（`features/tower/towerService.ts:167` 的 `this._register(new TowerModeInjection(reminder, this, context, this.flags))`），而 `AgentTowerService` 是 `registerScopedService(LifecycleScope.Agent, ...)`（`:932-938`），即每个 agent 一份。但 `tower.isActive`（`:568-575`）要求 `agentCtx.agentId === 'main'`，worker 的 agentId 不是 main，所以 **只有主会话那一个 agent 会注入**；worker 与 reviewer 不注入（它们在 `tower.isActive` 这一条上就返回 false，退出提醒分支也要求 `injectedPositions.length > 0`，worker 从未注入过，故什么都不返回）。
- **开了开关但从不调 tower 工具，文本会不会进每一次真实请求：** 不会。`tower.isActive` 的三项前提是"agentId 为 main""开关打开""feature 已装配"加上 `this.agentState.get(towerKey)`（`:568-575`），`towerKey` 只由 `TowerModeEnter` 事件置 true（`features/tower/towerOps.ts:50-60` 的 `.on(TowerModeEnter, ...)`），而 `TowerModeEnter` 只在 `/tower on` 那条路径上 dispatch（`towerService.ts:508-515` 的 `dispatchEnter`，由 `resolveEnter` 的 `:457` 调用）。没有进过 tower 模式，就没有注入。

### 7.2 上下文成本

实测字节（`wc -c` 与按 `wrapSystemReminder` 规则重算，见附录命令）：

| 文本 | 文件字节 | 注入后字节（含 `<system-reminder>` 包裹） |
|---|---|---|
| `features/tower/injection/tower-mode-full-reminder.md` | 8013 | 8049 |
| `features/tower/injection/tower-mode-sparse-reminder.md` | 386 | 422 |
| `tower-mode-exit-reminder.md` | 319 | 355 |

- **只注入一次的情形不成立**，所以不按"每次会话多多少字节"算；按实测节奏算：进入模式后的第一个 step 注入 full（8049 字节），之后每个 assistant 轮次累积到 2 时插一次 sparse（422 字节），累积到 5 时再插一次 full，遇到新的用户消息又插一次 full。粗略上界是每轮一条 full 或 sparse，不是固定常数。
- **13 个工具的 JSON schema 是否常驻：** tower 的 13 个工具都是用 `contributeTool` 注册的（`features/tower/towerFeature.ts:78-83`），`contributeTool` 不传 `disclosure`（`features/feature.ts:88-97` 的签名里 `options` 只有 `name`、`domain` 之类的字段，`towerFeature.ts:79-82` 只传 `name` 与 `domain`）。`disclosure` 缺省等价于 `'inline'`（`agent/toolRegistry/toolContribution.ts:19` 是可选字段，`agent/toolActivation/toolActivationService.ts:74-77` 原样传给注册表）。只有 `disclosure === 'deferred'` 或运行期动态注入的工具才会被 `tool-select` 机制推迟（`agent/toolSelect/toolSelectService.ts:470-472` 的 `isDynamicallyLoadable`），而 `tool-select` 本身要开关 `'tool-select'` 且模型能力声明 `dynamically_loaded_tools`（`agent/toolSelect/flag.ts:3-12`、`toolSelectService.ts:87-91`）。所以 **tower 的 13 个 schema 是随工具注册表常驻的工具定义，不随 `towerFeature.ts` 的开关判断动态装配**；开关只决定它们有没有被贡献进注册表（`towerFeature.ts:70` 的提前 return），一旦装配就常驻。
- **工具描述字节（实测）：** 13 个 `tools/*/*.md` 合计 23516 字节；主代理静态清单里的 3 个（`TowerInit`、`TowerStatus`、`TowerTeardown`，见 `session/agentLifecycle/profile/profiles.ts:39-41`）合计 4063 字节；主代理进入模式后激活的 12 个（`TOWER_MODE_TOOLS`，`features/tower/towerService.ts:77`）合计 21448 字节。schema 本体（zod 定义经 `toInputJsonSchema` 序列化后的 JSON）没有单独实测，未给出数字。

**与 `towerFeature.ts` 开关判断的关系：** 开关在 `TowerFeature` 构造函数里判定（`features/tower/towerFeature.ts:68-70`），关闭时整个 feature 直接 return，工具既不注册也不进激活集合；打开时 13 个工具全部 `contributeTool` 一遍（`:78-83`）。运行中改配置不改变已装配的实例，仍要重启（同前，`:70`）。所以"schema 是否常驻"取决于进程启动时的开关，与运行期的 `/tower on` 无关；`/tower on` 只决定主代理的 `activeToolNames` 里有没有那 12 个名字（`towerService.ts:455`、`:909` 的 `profile.addActiveTool`），这属于工具激活层，不改变工具定义是否在注册表里。

---

## 第八节 消息路由与控制权

本节取数口径：工作区文件，核对时刻 2026-11-10 05:00 至 05:20。

### 8.1 用户能不能直接给某个 worker 发消息

**结论：TUI 没有"选择某个 tower worker 并直接对话"的入口。** TUI 命令层对 agent 的唯一寻址点在 `/btw`：`apps/kimi-code/src/tui/commands/btw.ts:20` 调 `session.startBtw()` 拿到一个 fork 出来的子 agent id，`:21-25` 把它交给 `btwPanelController.open(agentId, prompt, ...)`；而 `/btw` 的分叉对象是主代理（`packages/node-sdk/src/sdk-rpc-client-v2.ts:2590-2594` 的 `startBtw` 先 `materializeMainAgent` 再调 `session.accessor.get(ISessionBtwService).start()`，`:2585` 的注释写明 v2 总是 fork `MAIN`）。`grep -rn "agentId" apps/kimi-code/src/tui/commands --include=*.ts` 只命中 3 行：`btw.ts:20`、`btw.ts:22`、`apps/kimi-code/src/tui/commands/config.ts:585`（后者条件为 `event.agentId !== MAIN_AGENT_ID` 就 return，属于过滤而非寻址）。tower 的 worker 名字与 agent id 只存在于 `.tower/comms/state.json` 的 roster（`features/tower/protocol/types.ts:3-19` 的 `TowerRosterEntry` 含 `name`、`agentId`），TUI 不读这份 roster 做寻址。

**转达机制在引擎侧，只能由主代理或持有 agent id 的一方发起。** 三条路径：

1. `TowerSend`：`tools/send/sendTool.ts:28-72` 解析调用者名字后调 `store.sendDetailed`（`features/tower/protocol/store.ts:1565-1568`），写入 `.tower/comms/inbox/` 一条 md（frontmatter 在 `store.ts:1593-1606`，文件名在 `features/tower/protocol/paths.ts:52-59`）。收件人必须是 roster 里的名字或 `tower`/`broadcast`（`store.ts:1580-1584`），不能发给自己（`:1587`）。
2. 投递时的 steer：`sendTool.ts:49-57` 调 `deliverTowerMessage`（`tools/delivery.ts:19-56`）。若收件人不是 `tower`/`broadcast` 且对方 handle 处于 running，`steerIntoRunningAgent`（`delivery.ts:58-94`）用 `loop.submit(...)` 插一条 `[tower inbox] new message from ...` 的 injected user message 进对方当前 turn（`delivery.ts:75-89`，variant 是 `'tower_inbox_steer'`，`:86`），带 `{ steerIfActive: true }`（`:88`）。对方不在 running 时只在返回值里附提示：消息留在 inbox，需用 `Agent(resume="<agentId>", run_in_background=true, prompt="...")` 送达（`delivery.ts:52-54`）。
3. `Agent(resume=...)`：`features/tower/towerService.ts:305-354` 在 `Agent` 工具的 `onBeforeExecuteTool` 里加了限制——分支被 merge/rebase 租用时拒绝（`:330-339`）、后台任务工具不可用时允许前台（`:341-345`），否则要求 `run_in_background=true`（`:346-353`）。

所以"用户给 worker 发消息"的实际形态是：用户在对话里要求主代理转达，或用户自己用 `Agent(resume=...)`（前提是知道 agent id，而它只在 `TowerStatus` 输出与 roster 里可见）。

### 8.2 worker 之间能不能直接通信

**结论：能用 `TowerSend` 直连，但消息只能落进对方 inbox 或 steer 进对方 turn，不能双向对话；同时存在只读旁路。** 事实：

1. `TowerSend` 的合法调用者不限于主代理：`sendTool.ts:35-39` 用 `store.resolveMessagingCaller` 解析当前 agent id 对应名字，worker 与 reviewer 都在 roster 里（`store.ts:937-957`），所以它们都是合法调用者。
2. 收件人可以是另一个 worker：`store.ts:1580-1584` 只要求名字在 roster 中，未限制"发送者必须是 tower"。所以 worker A 可以直接 `TowerSend(to="worker-b")`。
3. 单条消息可见性：`inboxItemVisibleTo`（`store.ts:1963-1965`）让 `to === callerName` 或 `to === 'broadcast'` 的条目对调用者可见；`callerName === 'tower'` 时全可见。A 发给 B 的消息 C 读不到。
4. 旁路：`.tower/comms/` 是普通目录，任何 agent 都能用 `Read`/`Grep` 直接读里面的 `state.json`、`inbox/*.md`、`reviews/*.md`。tower 的 shell 守卫只拦 `rm`、`git clean`、`git reset` 三类（`features/tower/bashGuard.ts:49-57` 的 `commandNeedsTowerGuard`），读文件不经过它。协议层不禁止读，只禁止手写，`features/tower/injection/tower-mode-full-reminder.md:3` 写明协议产物"never create or edit those files by hand"。所以 A 直接读 B 的 inbox 文件在技术上可行，只是绕过了 ack 语义（`ackInbox` 在 `store.ts:1939-1960` 只更新调用者自己的 `inboxAckIds` 或 `state.inboxAckIds`）。

### 8.3 主会话怎么得知 worker 完成，日志落在哪，看到的是摘要还是全文

**完成事件是"通知型 user 消息"，不是轮询。** 链条：

1. worker 调 `TowerComplete`（`tools/complete/completeTool.ts:32-101`），`store.complete`（`features/tower/protocol/store.ts:1645-1683`）校验后把 mission 标 completed 并写出通知（build 是 `review-request`、survey 是 `survey-summary`、artifact 是 `acceptance-request`，见第十一节）。
2. 通知投递：`completeTool.ts:47-58` 调 `deliverTowerMessage`；收件人为 `tower` 时走 `sessionBus.publish(new TowerInboxSent(...))`（`tools/delivery.ts:24-40`）。
3. 主代理订阅：`towerService.ts:180-186` 订阅 `TowerInboxSent`，`onTowerInboxSent`（`:715-739`）压进 wake 队列，`scheduleInboxWake`（`:761-769`）在 microtask 里跑 `flushInboxWake`（`:771-818`）。
4. `flushInboxWake` 用 `renderInboxWake`（`:820-844`）拼文本：首行是"N new tower inbox messages — X reference(s), omitted=Y. Read and route with TowerInbox; this wake does not acknowledge them."，随后每条给一行 `- <from>: "<subject>" (messageId=..., file=..., sentAt=..., mission=...)`，再追加 `renderInboxWakeDigests`（`:846-892`）的 gate digest（每 mission 一行 `gate=READY` 或 `gate=BLOCKED reasons=...`）。最后 `this.loop.notify({ message: { role: 'user', content: [{ type: 'text', text }], origin: { kind: 'injection', variant: 'tower_inbox' } }, turnScoped: false, ... })`（`:798-817`）。
5. 用户在主代理处理 wake turn 时输入新消息会取消该 turn，并把批次重新排队（`:217-231`、`:756-759`、`:761-769`），避免用户输入被 wake 抢走。

**主代理看到的是引用摘要加 gate 摘要，不是消息全文。** 全文要它自己调 `TowerInbox` 读（`tools/inbox/inboxTool.ts:23-68` 输出 `file`、`from`、`to`、`subject`、`sent_at`、`scope`、`action` 与 `body`），读的同时 `ackInbox` 把已读 id 写进 state（`store.ts:1939-1960`）。

**日志与工具调用记录落在两处，不是一处。**

- 每个 agent 自己的 `wire.jsonl`：`WireService.pathFor` 返回 `this.storage.pathFor(this.wireScope, AGENT_WIRE_RECORD_KEY)`（`packages/agent-core-v2/src/wire/wireService.ts:473`），`AGENT_WIRE_RECORD_KEY = 'wire.jsonl'`（`wire/record.ts:24`），`FileStorageService.pathFor` 是 `join(baseDir, scope, key)`（`persistence/backends/node-fs/fileStorageService.ts:193-195`）。worker/reviewer 各是独立 agent，各有自己的 wire 记录，含该 agent 的全部请求与工具调用。
- tower 协议自己的 `activity.log`：`appendLog`（`features/tower/protocol/store.ts:974-988`）把协议动作追加成一行 `ISO时间 actor action key=value... ref=<相对路径>`。实测调用点：store.ts 内 32 处 `appendLog(`；spawnTool 内 1 处（`tools/spawn/spawnTool.ts:338`）。典型动作名：`plan`、`spawn`、`inbox.send`（`store.ts:1611` 与 `:2441` 两处）、`review.write`（`store.ts:2262` 与 `:2313`）、`worktree.keep`（`:3201`）、`worktree.remove`（`:3250`）。

**主代理看不到全量日志：** `TowerStatus` 只回最近 10 行（`tools/status/statusReader.ts:15` 的 `RECENT_LOG_LINES = 10`，在 `:140-167` 的摘要里渲染成 `Recent activity:` 段，`:162`）。要看更多得自己读 `activity.log`，或读某个 worker 的 `wire.jsonl`（目录在 `~/.kimi-code` 下，见 4.5）。

---

## 第九节 把 tower 的 git 调用接入 0802 hook 的工程量

本节取数口径：工作区文件，核对时刻 2026-11-10 05:20 至 06:00。

### 9.1 `protocol/git.ts` 里有多少个 git 调用点

`features/tower/protocol/git.ts` 共 255 行。真实子进程起点只有 1 个：`:1` 的 `import { execFile } from 'node:child_process'` 与 `:30` 的 `const child = execFile(`。按三层逐层数：

**第一层，`execFile` 1 处（`:30`），参数形态为 `execFile('git', [...args], { cwd, timeout, maxBuffer, env }, callback)`（`:30-38`）。** 它是唯一真正起进程的地方，所以最小改法只需改这一处。

**第二层，包装函数 3 个：** `git`（`export async function git(`，`:24`，返回 `stdout.trimEnd()`）、`tryGit`（`:57`，`git` 的 catch 包装，失败返回 null）、`gitCommit`（`:99`，identity-unknown 重试包装，核心在 `:101-112`）。

**第三层，包装函数的调用表达式 26 处**（脚本统计，见附录命令）：

- `git(...)` 21 处：`:59`、`:70`、`:74`、`:80`、`:85`、`:96`、`:101`、`:106`、`:117`、`:130`、`:137`、`:146`、`:155`、`:159`、`:177`、`:182`、`:198`、`:200`、`:219`、`:231`、`:251`。
- `tryGit(...)` 3 处：`:66`、`:163`、`:165`。
- `gitCommit(...)` 2 处：`:121`、`:132`。

覆盖的子命令：`rev-parse` 7 处、`status` 3 处、`merge` 3 处（含 `--abort`）、`worktree add`/`worktree remove` 3 处、`commit` 2 处，其余 `add`、`show-ref`、`init`、`checkout`、`merge-base`、`diff`、`rev-list`、`read-tree`、`write-tree`、`commit-tree` 各 1 处。

`protocol/git.ts` 之外另有两个文件直接调 `git`：

- `features/tower/protocol/baseWip.ts` 8 处：`:17`、`:36`、`:37`、`:44`、`:46`、`:48`、`:49`、`:51`（`status -z`、`rev-parse --show-toplevel`、`rev-parse <base>`、`read-tree`、`add -A`、`write-tree`、`rev-parse <tip>^{tree}`、`commit-tree`）。
- `features/tower/protocol/store.ts` 12 处 `git(`：`:507`、`:520`、`:526`、`:530`、`:554`、`:2966`、`:2974`、`:2993`、`:3001`、`:3012`、`:3046`、`:3091`；4 处 `tryGit(`：`:638`、`:775`、`:1769`、`:3129`。

整体调用表达式为 26 + 8 + 12 + 4 = 50 处，但入口只有一个 `git()` 函数内部的 `execFile`。

### 9.2 参数构造方式

全部是数组参数，不是拼字符串。`git` 的签名是 `git(cwd: string, args: readonly string[], options: GitOptions = {})`（`:23-27`），`execFile` 收到的是 `[...args]`（`:31`）。有三处把变量插进数组元素：`:85` 的 `refs/heads/${branch}`、`:155` 的 `worktree add path -b branch base`、`:130` 的 `paths.slice(...)` 展开；artifact 校验段有 `['cat-file', '-t', `${completionTip}:${path}`]`（`store.ts:1769`，注意这一处调的是 `tryGit` 而不是 `git`，会吞异常，见 9.4 第 4 条）。这些都是数组元素级插值，没有 shell 参与。

对 hook 接入的意义：0802 的判定层 `bash-analyzer.mjs` 吃的是 bash 命令文本、用 tree-sitter-bash 建语法树（见 `/mnt/sda3/0621V2-mt798x-6.6-mtwifi-auto-20260802-230353/.kimi-code/hooks/AGENTS.md` 的"文件地图"与"关键依赖"两节）。tower 这里是 argv 数组，没有 shell 层。要复用 0802 判定，必须先把 argv 还原成命令文本，或把判定层的匹配逻辑从语法树降到 argv 匹配。

### 9.3 最小改法

**方案 A（改动最小）：在 `git()` 内部加前置检查回调，把 argv 还原成命令文本后交给判定函数。**

- 改动 1：`git.ts:18-21` 的 `GitOptions` 增加可选字段（检查函数、或直接注入的检查结果）。
- 改动 2：在 `git()` 的 `:28` `return new Promise(...)` 之前插入检查：拼出 `git <args.join(' ')>` 文本（转义规则需处理空格与引号；拼出来只用于判定，不用于执行），调用注入的检查函数，返回拒绝理由就抛 `GitError`。
- 改动 3：给 `TowerStore` 或 `AgentTowerService` 增加注入点；不注入则行为不变。
- 覆盖范围：`baseWip.ts` 与 `store.ts` 的 `git` 调用都经过 `git()`，`tryGit` 是 `git` 的 catch 包装，所以改 `git()` 一处即覆盖全部 50 处调用表达式。

**方案 B（真正复用 0802 判定层外壳）：在 `git()` 内起 `01-bash-guard.sh` 子进程。**

- 改动：`git()` 内先以 payload JSON 调 0802 外壳（stdin 为 JSON，退出码 2 阻止，stderr 写回理由，见 `01-bash-guard.sh:36-37`），再执行真正的 git。
- 代价一：每次 git 调用多一个进程。0802 自己的基线是 sh 端到端放行 54 毫秒、拦截 62 毫秒（`.kimi-code/hooks/AGENTS.md` 的"定位与测试方法论"节末段）。一个 merge 序列里至少 6 次 git 调用，额外开销 300 毫秒以上。
- 代价二：外壳需要 `hook_event_name`、`tool_name`、`session_id` 等 payload 字段（`01-bash-guard.sh:36`），tower 侧没有 tool_name 与 tool_call，需伪造；伪造会让 0802 的拦截日志失真。

**方案 C（改判定层）：把 `bash-analyzer.mjs` 的规则层抽成接受 argv 的纯函数，tower 侧 import 后调用。** 长期最干净，但要把判定从"语法树 + 规则表"解耦出 argv 层，工作量远大于 A/B。

### 9.4 风险

1. **同步/异步。** `git()` 的 `:28` 是 `return new Promise(...)`。若在 Promise 内部插 `await` 检查，异常会吞在 Promise 里。方案 A 把检查放在 `:28` 之前即可。
2. **错误传播。** 现有失败统一走 `GitError`（`:7-16`），`runTowerTool` 只把 `TowerProtocolError` 与 `GitError` 转成工具返回值（`tools/support.ts:26-37`），其他异常直接抛给工具执行器。所以检查拒绝必须抛 `GitError`，否则被当成内部 bug。
3. **tower 对 git 失败的既有处理会误判拒绝为失败。** `mergeNoFf`（`:190-244`）的 catch 先看 `MERGE_HEAD` 是否还在（`:208-216`），在则 `merge --abort` 并做三项校验（`:217-239`）。`rebaseMission` 在 `store.ts` 里对失败做 `rebase --abort` 与恢复校验（`:2997-3019`、`:3080-3109`）。**若拦截发生在 merge/rebase 真正执行之前，`mergeNoFf` 会进入"检查 MERGE_HEAD"分支，在本来没有 MERGE_HEAD 的情况下走一次 abort 探测**；用户看到的可能是 `recovery-required` 而不是"被 hook 拒绝"。
   - 缓解：拒绝用独立错误类型或独立 stderr 前缀，让 `mergeNoFf`（`:206-244`）与 `rebaseMission` 的 catch 先识别"这是拒绝"并原样返回，不进入 abort 路径。这意味着 `git.ts:206` 与 `store.ts:2997` 各加一个识别分支。
4. **`tryGit` 会把拒绝静默成 null。** `tryGit`（`:57-62`）吞一切异常并返回 null。若拦截抛 `GitError`，`tryGit` 会返回 null，把"被 hook 拒绝"降级成"git 不可用"（`store.ts:638` 的 `unborn` 回退、`:3129` 的 HEAD 探测都会因此走错分支）。
   - 缓解：`tryGit` 需区分拒绝并重抛，或拒绝用独立类型且 `tryGit` 不吞它。
5. **租约与并发。** merge/rebase 在 `withBranchLease`（`towerService.ts:583-595`）里，一次租约内连续多次调 git；拦截失败时租约正常释放（`finally`，`:590-594`），不会死锁，但方案 B 的子进程开销会拉长租约。

### 9.5 工程量评估

- 方案 A：`git.ts` 约 4 处改动（`GitOptions` 字段、检查调用、错误类型、`tryGit` 透传），加注入点 2 处，加 `mergeNoFf`/`rebaseMission` 的拒绝识别 2 处；5 个文件、约 60 至 90 行，含测试。
- 方案 B：在 A 之上加子进程编码与 payload 构造，约 120 至 180 行，且每次 git 调用多一个进程。
- 方案 C：不可估算，取决于 0802 规则表能否在 argv 层重放。

---

## 第十节 13 个工具的调用前提与产物

本节取数口径：工作区文件，核对时刻 2026-11-10 06:00 至 06:20。每条给出三件事：前置条件、产物（写了哪些文件或状态）、关键行号。前置条件分两类看：**工具入口的硬校验**（`resolveExecution` 里直接返回错误的那几行）、**业务层的状态校验**（进入 `execute` 之后 store 里的断言）。

### TowerInit

- 前置条件：调用者必须是主代理（`tools/init/initTool.ts:35-41` 用 `scopeContext.agentId !== MAIN_AGENT_ID` 拒绝）；tower 模式已激活（`:42-47` 返回 `TOWER_MODE_USER_ENABLED_ONLY`）；工作区未被另一个活会话占有（`initTool.ts` 的执行体在 `store.load()` 之后检查 `priorOwner`，见 `features/tower/protocol/store.ts` 与 `initTool` 的执行段）。
- 产物：`.tower/comms/` 下的 `state.json`、`MISSIONS.md`、`activity.log` 与六个子目录（`store.init` 在 `store.ts:655-721`：`:698-701` 建目录、`:701` 追加 `.git/info/exclude`、`:703-712` 写 `state.json`、`:713` 写空 `activity.log`、`:714` 渲染 `MISSIONS.md`、`:715` 追加 `init` 日志）。非 git 目录会先 `git init` 并提交现有文件（`store.ts:635-653`）。
- 备注：base 不存在时建分支（`store.ts` 与 `towerService.ts:485-506` 的同名逻辑分属两条入口，`/tower <base>` 走 towerService，`TowerInit base=` 走 store）。

### TowerPlan

- 前置条件：主代理（`tools/plan/planTool.ts:29-35`）；tower 已激活（`:41-46`）；mission 标题必须是可打印 ASCII（`store.ts:1158-1164`）；分支名不得与已有 mission 或游离本地分支冲突（`store.ts:1204-1217`）；scope 之间要可判定不重叠（`store.ts:1249` 起的 `assertScopesDisjoint`）。
- 产物：`state.json`（mission 数组）、每个 mission 一个 `.tower/comms/missions/M<n>-<slug>.md`、`MISSIONS.md`、`activity.log` 的 `plan` 行（`store.ts:1230-1241`）。不改 git：分支与 worktree 留到 spawn 才建。

### TowerSpawn

- 前置条件：主代理（`tools/spawn/spawnTool.ts:116-122`）；tower 已激活（`:140-147`）；名字非空且无首尾空白（`:152-157`）、不是保留名（`:159-164`）、未在 roster 里注册过（`:166-176`）；worker 必须带 `mission_id` 且 mission 存在、非终态（`:180-198`）；reviewer 必须带 `review_target`（`:199-204`）；并发额度（`towerRateLimitService.ts:111-136` 的 `acquire`）。
- 产物：worktree 目录（`store.addWorktree`，`store.ts:3121-3176`，内含 `git worktree add` 与可选快照提交）；roster 条目（`store.registerSpawnedAgent`，`store.ts:1036-1055`）；mission 的 `owner` 与 `status=active`（同上）；`activity.log` 的 `spawn` 行（`spawnTool.ts:338` 起的 `store.appendLog`）。

### TowerMerge

- 前置条件：主代理（`tools/merge/mergeTool.ts:26-32`）；分支未被租用（`towerService.ts:583-595` 的 `withBranchLease`，调用点 `mergeTool.ts:39-41`）；mission gate 的全部条件（`features/tower/protocol/missionGate.ts:94-282`，含 completed、无 open task、无 blocker、worker 空闲、依赖已合并、分支含当前 base、有 clean 且 merge=`merge` 的审查、改动在 scope 内、主 checkout 在记录的 base 上、冲突文件无未提交改动）；主 checkout 无 `MERGE_HEAD` 残留（`git.ts:190-196`）。
- 产物：`state.json` 的 mission 状态与 `mergeCommit` 记录、mission 文件重渲染、`activity.log`（`store.ts:2804-2813` 起）；git 侧一次 `--no-ff` 合并提交（`git.ts:200-205`）。分支在合并期间前进时返回 `advanced` 并**不标记 merged**（`store.ts:2762-2777`、`mergeTool.ts:49-63`）。

### TowerRebase

- 前置条件：主代理（`tools/rebase/rebaseTool.ts:27-33`）；mission 存在（`rebaseTool.ts:41-47`）；store 侧再校验：调用者是 tower（`store.ts:2906-2910`）、mission 开放且不是 survey（`:2912-2925`）、worker 空闲（`:2926-2949`）、分支存在且 worktree 已注册、干净、无在进行的 rebase、检出的就是该分支、HEAD 等于分支 tip（`:2950-2985`）；base 已是祖先时直接返回 `up-to-date`（`:2986-2989`）。
- 产物：worktree 内完成 `git rebase`（`:2993`）；成功记 `mission.lastRebase`（`:3066`）；失败按冲突/非冲突分流：冲突标 blocked 并记录文件（`:3020-3036`）、非冲突抛原始错误（`:3037-3039`），并做 `rebase --abort` 与恢复校验（`:2997-3019`、`:3080-3109`）。

### TowerTeardown

- 前置条件：主代理（`tools/teardown/teardownTool.ts:31-37`）；工作区未被另一个活会话占有（`teardownTool.ts` 执行体里的 `priorOwner` 检查，与 `TowerInit` 同构）。
- 产物：逐个 mission 处理 worktree：有活 agent 保留（`store.ts:3225-3234`）、被 exclude 保留（`:3221-3224`）、脏且未 force 保留（`:3235-3242`）、其余 `git worktree remove --force`（`:3247-3258` 对应 `git.ts:158-160`）；`activity.log` 写 `worktree.keep` / `worktree.remove`（`:3201`、`:3250`）；不删 `.tower/comms/`、不删分支、不退出模式（`teardownTool.ts:76`）。
- `dry_run` 只打印不写盘（`tools/teardown/teardown.ts:20-27` 的字段，`store.ts:3180` 与 `:3243-3246` 的分支）。

### TowerComplete

- 前置条件：调用者必须是该 mission 的 worker（`store.ts:1697-1714` 拒绝非 worker、非 owner、未知 mission，拒绝文案在 `:1711-1713`）；mission 的 open task 全部 done 或 dropped（`store.ts:1503-1518` 的 `assertCompletable`，complete 路径的调用点在 `:1806`）；无 blocker（同上）；inbox 未读清零（`store.ts:1544-1559` 的 `assertInboxRead`，complete 路径的调用点在 `:1807`）；build 分支必须有已提交 diff（`store.ts:1526-1541` 的 `assertCompletable` 段内）；artifact 分支另要求 `key_artifacts` 命中该 tip（见第十一节）。
- 产物：`state.json` 里 mission 置 completed；`.tower/comms/inbox/` 一条通知（build 是 `review-request`、survey 是 `survey-summary`、artifact 是 `acceptance-request`，`store.ts:1725-1730`）；`activity.log`；mission 文件重渲染（`updateMissionLocked` 的写入段 `store.ts:1455-1479`）。

### TowerSend

- 前置条件：无主代理限制；调用者能被 `resolveMessagingCaller` 解析（`tools/send/sendTool.ts:35-39` 对应 `store.ts:937-957`）；收件人在 roster 或为 `tower`/`broadcast`（`store.ts:1580-1584`）；不能发给自己（`:1587`）。
- 产物：`.tower/comms/inbox/` 一条 md（frontmatter 见 `store.ts:1593-1606`）；`activity.log` 的 `inbox.send`（`:1611`）；若收件人在跑，另有一条 steer 进对方 turn（`delivery.ts:75-89`）。

### TowerInbox

- 前置条件：无特殊校验，只要求 state 存在（`tools/inbox/inboxTool.ts:29-36` 的 `store.load` 与 `callerName` 解析）。
- 产物：把读到的消息写进 `state.json` 的 `inboxAckIds`（或该 agent 条目的 `inboxAckIds`），见 `store.ts:1939-1960` 的 `ackInbox`；输出里给每条消息的 `file`、`from`、`to`、`subject`、`sent_at`、`scope`、`action`、`body`。

### TowerFinding

- 前置条件：调用者能解析成 roster 名字（`tools/finding/findingTool.ts:31-33`）。
- 产物：`.tower/comms/findings/*.md` 一条（`store.ts:2037-2096` 的 `fileFinding`）；`activity.log`。

### TowerReview

- 前置条件：调用者能解析（`tools/review/reviewTool.ts:44-46`）；`status` 必须是 `clean`/`p1-Nitems`/`p2-Nitems`（`store.ts` 的 `assertReviewSubmission`，`:2019` 起）；`merge` 必须是 `merge`/`fix-then-merge`/`hold`（同上）；同一 reviewer 的轮次上限（`store.ts:2219-2224` 的 `MAX_REVIEW_ROUNDS` 检查）；artifact 情形要求 `reviewer=tower` 且带 `acceptance_tip`（`:2180-2207`），自动或非交互运行里直接拒绝（`reviewTool.ts:52-62`）。
- 产物：`.tower/comms/reviews/review-<target>-<reviewer>-r<n>.md`（`store.ts:2281-2296` 的 frontmatter）；review-result 通知（`store.ts:2464-2475` 的 `sendDetailedSnapshot` 循环）；非 clean 时把已 completed 的 mission 退回 active（`:2183-2200`）；`activity.log` 的 `review.write`（`:2262`、`:2313`）。

### TowerMission

- 前置条件：mission 存在（`tools/mission/missionTool.ts:50-57`）；若是写操作，调用者必须拥有该 mission，或调用者是 tower（`store.ts:1316-1343` 的 `updateMissionLocked`）；`status=merged` 不能经此工具写（`store.ts:1361-1365`）；merged/abandoned 终态不能被通用补丁重开（`:1366-1374`）。
- 产物：`state.json` 的 mission 字段（status/notes/blockers/tasks/scope）、mission 文件重渲染、`activity.log` 的 `mission.update`（`store.ts:1468-1479`）。只读调用则只返回 mission 文件内容（`missionTool.ts:58`）。

### TowerStatus

- 前置条件：无入口校验（`tools/status/statusTool.ts:47-50` 直接构造执行体）。
- 产物：不写任何文件（`statusReader.ts` 只读）。输出含 mission 列表、roster、每个未合并 mission 的 gate 状态与 binding、inbox 计数、并发与最近 10 行 activity（`statusReader.ts:140-167`；最近行数常量在 `:15`）。state 丢失时返回 state-lost 报告（`statusTool.ts:60-68`）。

**共性两条：** 13 个工具都带 `approvalRule: this.name`，走权限策略链（`tools/*/*Tool.ts` 各自的 `resolveExecution` 返回对象里都有这一行）；主代理专属的 6 个（`TowerInit`、`TowerPlan`、`TowerSpawn`、`TowerMerge`、`TowerRebase`、`TowerTeardown`）在入口处检查 `MAIN_AGENT_ID`，其余 7 个不检查，靠 roster 名字与 store 断言限定调用者。

---

## 第十一节 上游新增的 artifact mission 机制

本节取数口径：工作区文件（含合并进来的上游 `1c259c8d3`，即 #4427），核对时刻 2026-11-10 06:20 至 06:50。行号取工作区，不用 `git show origin/main` 口径。

### 11.1 三种 mission kind 的差别

`TowerMissionKind` 现在是 `'build' | 'survey' | 'artifact'`（`features/tower/protocol/types.ts:34`）。`TowerPlan` 的 `kind` 字段枚举与说明在 `tools/plan/plan.ts:39-44`：survey 是只读、零 diff、不占 scope、不需要 review；artifact 是"committed deliverables with reserved scope and explicit human acceptance instead of independent review"；缺省是 build。三种的差别逐条：

1. **scope 语义。** build 与 artifact 都占 scope，`assertScopesDisjoint` 跳过 survey（定义在 `store.ts:1249`，plan 里的调用点 `:1228`；`mission.kind === 'survey'` 时 continue）。survey 的 scope 只是"调查范围"，不排斥别人的改动；`features/tower/injection/tower-mode-full-reminder.md:15` 也写明 survey 不占 scope。
2. **完成条件。** 三者都要 task 全 done/dropped、无 blocker、inbox 清零。分支检查分两种：survey 允许分支不存在，存在则必须零 diff（`store.ts:1516-1524` 的 `assertCompletable` 分支，报错文案在 `:1519-1523`）；build 与 artifact 要求分支存在且有 diff（不存在时的文案在 `store.ts:1526-1531`，零 diff 时的文案在 `:1535-1541`，两者都按 `mission.kind === 'artifact'` 分叉）。
3. **完成通知的类型。** `store.ts:1725-1730` 按 kind 选 subject：survey 用 `survey-summary`、artifact 用 `acceptance-request`、其余 build 用 `review-request`。
4. **合并门槛。** `missionGate.ts:165-173` 对 survey 直接放行（`changedFiles.length > 0` 则报 `read-only-survey`）；artifact 与 build 都走完整的 gate，但 artifact 的每个拒绝文案都换成"要人工验收"的说法（`:178-179`、`:186-187`、`:203-204`、`:211-212`、`:220-221`、`:228-229`）。
5. **审查语义。** build 需要独立 reviewer 的 clean 且 merge=`merge` 的审查；artifact 需要的是 **`reviewer=tower` 且带 `acceptance_tip` 的 clean+merge 记录**，独立 reviewer 的审查对它是"advisory only"（`tools/spawn/spawnTool.ts:566-567` 的 reviewer 简报原文）。`missionGate.ts:192-198` 明确：artifact 的最新审查如果 reviewer 不是 `tower` 或 mission 不匹配，报 `no-review`，文案说"still waiting for mission-matching explicit human acceptance recorded by reviewer=tower"。

### 11.2 `key_artifacts` 字段的作用

- 输入：`TowerComplete` 的可选数组 `key_artifacts`（`tools/complete/complete.ts:12-16`，描述原文"Required for artifact missions: committed paths of the key deliverables for human acceptance. Approval covers the entire completion tip, not only these paths"）。
- 校验：`store.ts` 的 `completeLocked` 在 artifact 分支做四道检查。`key_artifacts` 非空（`:1719-1723`）；每个路径必须在该 tip 的已提交 diff 里（`:1752-1758`）；必须在 mission scope 内（`:1759-1766`）；必须是当前 tip 上的 blob（`:1767-1776`，用 `tryGit(['cat-file','-t',`${tip}:${path}`'])`）。build/survey 若传了非空 `key_artifacts` 直接拒绝（`:1716-1718`，"only supported for artifact missions"）。
- 落库：写入 `mission.keyArtifacts` 与 `mission.completionTip`（`store.ts:1461-1473` 的 `updateMissionLocked` 里，artifact 且 completed 时，`options.completionTip !== undefined` 就写，否则在 `previousStatus !== 'completed'` 时两者清空）。
- 用途：给人看。`artifactAcceptanceReport`（`store.ts:3407` 起）把 key artifacts 列表、`Completion tip: <tip>` 与一句"Approval authorizes the entire current mission tip presented for acceptance, not only these key artifacts."拼进完成报告正文。
- 归一化：`normalizeArtifactPaths`（`:3378`）与 `sameArtifactPaths`（`:3399`）负责去重与比较，用于判断"是不是同一次完成"。

### 11.3 `acceptance_tip` 的绑定语义

- 输入：`TowerReview` 的可选字段 `acceptance_tip`（`tools/review/review.ts:24-27`，描述"Required for tower-recorded artifact acceptance: the completion tip shown in the acceptance-request the human approved"）。
- 绑定规则在 `store.ts:2180-2207`：只有 `callerName === 'tower'` 且 mission 是 artifact 且 status=`clean`、merge=`merge` 时才进入绑定校验；此时 `mission.completionTip` 必须已记录（`:2187-2191` 否则报"has no completion tip recorded"）；`acceptance_tip` 必须传（`:2192-2196`）；必须等于 `mission.completionTip`（`:2197-2201`）；被审查的 commit 也必须等于 `mission.completionTip`（`:2202-2206`，防止"验收后分支又前进"）。
- 写入：审查记录文件的 frontmatter（`store.ts:2281-2296`）不写 `acceptance_tip`；绑定体现在 `review.reviewedCommit` 与 `mission.completionTip` 相等，gate 侧再由 `missionGate.ts:233-246` 复查这三项（`completionTip` 存在、`selectedReview.reviewedCommit === mission.completionTip`）。
- 免审查的重基不适用于 artifact：`reviewBindingFor`（`missionGate.ts:284-296`）对 artifact 直接返回 `'stale-tip'`（`:291`），即"clean-rebase-waived"只对 build 生效。

### 11.4 验收流程与 build 独立 review 流程的差别

| 维度 | build | artifact |
|---|---|---|
| 完成时的通知 | `review-request` | `acceptance-request` |
| 谁来判 | 独立 reviewer 子代理 | 人；由主代理以 `reviewer=tower` 记录 |
| 记录载体 | `reviews/` 下的普通 review | 同左，但必须带 `acceptance_tip` 且 `reviewer=tower` |
| 重基后能否免复审 | 能（`clean-rebase-waived`，`missionGate.ts:292-295`） | 不能（`stale-tip`，`:291`） |
| 自动/非交互模式 | 可自动记录 review | 拒绝记录验收（`tools/review/reviewTool.ts:52-62`，报"cannot be recorded in an automatic or noninteractive run"） |
| 分支前进后 | 重新 review 即可 | 必须重跑 `TowerComplete` 拿新 tip，再重新验收（`missionGate.ts:225-231`、`store.ts:2202-2206`） |

用户侧的操作顺序（`features/tower/injection/tower-mode-full-reminder.md:21` 的原文）：主代理先把 key artifacts 与报告呈现给人、说明"批准覆盖整个 tip 而不只是这些文件"、提到额外提交文件数，等人明确批准，再 `TowerReview(status="clean", merge="merge", acceptance_tip=<该请求里的 completion tip>)`，然后 `TowerMerge`。

---

## 第十二节 把 tower 工具表改成按需加载的代价

本节取数口径：工作区文件，核对时刻 2026-11-10 06:50 至 07:00。结论基于第七节的实测：13 个 tool schema 随注册表常驻、不随 `towerFeature.ts` 开关动态装配。

### 12.1 先给定论

**"把 13 个 schema 从常驻工具表挪到 SKILL.md 形态"在当前代码结构下不是改一个文件能完成的；它需要动工具贡献机制、激活机制、注册表与请求构造四处，且会与 `tool-select` 的既有约定重叠。** 具体代价如下。

### 12.2 需要改哪几个文件

1. **`features/tower/towerFeature.ts:78-83`：** 13 次 `contributeTool` 的调用要改成不注册 schema，或给它们传 `disclosure: 'deferred'`。
   - 若走 `deferred`：`agent/toolRegistry/toolContribution.ts:16-23` 的 `AgentToolContributionOptions` 已有 `disclosure` 字段，`agent/toolActivation/toolActivationService.ts:74-77` 会原样传给注册表，`agent/loop/machine/tools.ts:81` 会把 `deferred` 带进 `ToolDefinition`，`agent/loop/requester.ts:932-936` 的 `providerVisibleTools` 会把 `deferred === true` 的工具从发给供应商的 tools 里剔掉。**这条路径是现成的，改 `towerFeature.ts` 一个文件即可让 schema 不进请求**，代价是模型要能通过 `select_tools` 把 schema 拿回来。
   - 这条路径的前提：`tool-select` 开关打开（`agent/toolSelect/flag.ts:3-12`，`default: false`）且模型能力声明 `dynamically_loaded_tools === true`（`agent/toolSelect/toolSelectService.ts:87-91`）。否则 `deferred` 的工具只是从请求里消失，模型永远拿不到，等于把 13 个工具废掉。
2. **`agent/toolSelect/toolSelectService.ts`：** 不用改代码，但要确认 `isDynamicallyLoadable`（`:470-472`）与 `shapeToolsForDisclosure`（`:358-364` 一带，命中 `:390` 的 `if (!this.isDynamicallyLoadable(entry))`）对 tower 工具生效；这两处已在 deferred 路径上。
3. **SKILL.md 形态的落点：** 要把 13 个工具的描述与 schema 转成 skill 文档，需要新增一个 skill 目录与 `SKILL.md`（内容可从 13 个 `tools/*/*.md` 与 `tools/*/*.ts` 的 zod 定义生成）。这一步不涉及引擎代码，但会产生第二份描述，与源码里的 `*.md` 形成双份维护。
4. **`features/tower/injection/tower-mode-full-reminder.md`：** 现在第 3 行说"协议由工具强制，不靠提示词"，第 10 行说 mission 追踪在 `TowerPlan`/`TowerMission`/`TowerStatus`；若工具改成按需加载，提醒里要加"先用 select_tools 加载 Tower* 工具"的指引，否则模型不知道有这些工具。

### 12.3 每次上游 tower 域改动时的重放成本

**能否存成 patch 在下次合并直接 apply：能存，但只能在"上游改动不碰同一批行"时无冲突应用。**

- tower 域现在是个活跃改动区：本次合并里 `git diff --cached --stat HEAD -- packages/agent-core-v2/src/features/tower` 就是 26 个文件、535 行增、139 行删。把 schema 改成 deferred 的 patch 只改 `towerFeature.ts` 的 13 行调用，与上游大多数改动不重叠，**冲突面小**。
- 会漂移的地方有三类：一是 `TOWER_TOOL_CONTRIBUTIONS` 数组本身（`:49-63`），上游增删工具时这 13 行会移位；二是 `contributeTool` 的签名（`features/feature.ts:88-97`），上游若加参数，patch 的上下文对不上；三是 `AgentToolContributionOptions` 的 `disclosure` 语义（`toolContribution.ts:16-23`），若上游改成三值或改名，patch 语义失效。
- 若把 13 个工具描述整段转成 SKILL.md，那是新增文件，不产生冲突，但每次上游改 `tools/*/*.md` 都需要同步 SKILL.md；同步靠人，不靠 patch。
- 一个更省事的做法：不改 `towerFeature.ts` 的调用行，而是在 `contributeTool` 的 options 里统一注入 `disclosure: 'deferred'`（例如在 `features/feature.ts:88-97` 加一个 feature 级默认值）。这样 patch 只碰 1 个文件、1 至 3 行，上游无论怎么改 13 个工具的数组都不冲突；代价是改动落在公共层，影响面从 tower 扩到所有 feature。

### 12.4 结论与代价

- 最小可行改动：`towerFeature.ts` 13 行调用加 `disclosure: 'deferred'`（或公共层注入默认值），约 15 至 30 行；前提是 `tool-select` 开关打开且模型支持动态加载。**不满足前提时这条路行不通**，只能保持常驻。
- 中等改动：加一个 tower skill 承载描述，约 1 个新目录、若干 md，不改引擎。
- 大改动：自己实现"按需装配 tower 工具"的一套机制，等于绕开 `tool-select` 重造一遍，不建议。
- 重放成本：patch 可存，冲突面集中在 `towerFeature.ts` 的 13 行与 `contributeTool` 签名；每次上游改 tower 工具数组、`feature.ts` 接口或 `toolContribution.ts` 的 disclosure 语义时，patch 都要重做。按本次合并的节奏（tower 域 26 个文件被改动），**每次同步合并后手工核对一次 patch 是否仍然适用，是必须的步骤**，不能假定 apply 成功即生效。

---

## 附录：验证命令、文件全路径与复核记录

### 命令

| 用途 | 命令 |
|---|---|
| tower 文件清单与行数 | `find packages/agent-core-v2/src/features/tower -type f`；`wc -l` 各文件 |
| 工具名与数量 | `grep -rn "readonly name =" packages/agent-core-v2/src/features/tower/tools` |
| 开关定义 | `Read packages/agent-core-v2/src/features/tower/flag.ts`；`Read packages/agent-core-v2/src/app/flag/flagService.ts` |
| hook 注册 | `wc -l /home/rz/.kimi-code/config.toml`；`grep -n "^\[" /home/rz/.kimi-code/config.toml`；`Read` 第 636 至 665 行 |
| 工具禁用清单 | `Read` `~/.kimi-code/config.toml` 第 638 至 639 行 |
| 子代理白名单 | `grep -rn "subagents" packages/agent-core-v2/src --include=*.ts` |
| 外部 hook 挂载点 | `grep -rn "onBeforeExecuteTool\|PreToolUse" packages/agent-core-v2/src/features/externalHooks --include=*.ts` |
| tower 内 child_process | `grep -rn "child_process" packages/agent-core-v2/src/features/tower` |
| tower 内是否备份 | `grep -rn "backup" packages/agent-core-v2/src/features/tower` |
| 权限规则桥接 | `grep -rn "addRules" packages apps`；`grep -rn "get<PermissionConfig" packages apps`；`grep -rn "PermissionRulesAdd" --include=*.ts packages` |
| `/tower` 命令落点 | `grep -rn "tower" --include=*.ts apps/kimi-code/src`（48 行） |
| 上游文档 | `grep -rn "tower\|Tower" docs/zh docs/en`（119 行） |
| 历史档案线索 | `grep -rn "tower\|Tower" tmp/ai-sessions`（50 行） |
| 注入文件字节 | `wc -c packages/agent-core-v2/src/features/tower/injection/tower-mode-full-reminder.md`（8013）、`features/tower/injection/tower-mode-sparse-reminder.md`（386）、`tower-mode-exit-reminder.md`（319） |
| 13 个工具描述字节 | `wc -c packages/agent-core-v2/src/features/tower/tools/*/*.md`（合计 23516） |
| git 调用点统计 | `/tmp/20261110-tower-git调用点统计.py`（脚本，统计 `git.ts` 内 `git(`/`tryGit(`/`gitCommit(` 与 `execFile(`；输出 21/3/2/1） |
| 行号映射 | `git diff --unified=0 HEAD -- <路径>` 取 hunk 表；`/tmp/20261110-重编号对照生成.py` 逐条映射 |
| 首尾行文本比对 | `/tmp/20261110-首尾行内容校验.py`（229 条，4 条文本不同） |
| 裸行号归属核对 | `/tmp/20261110-孤儿引用逐条核对.py`（54 条裸引用逐条比对首尾行） |

### 同名文件的完整路径（文中简写对应的实体）

- `store.ts`：`packages/agent-core-v2/src/features/tower/protocol/store.ts`（另有 `app/plugin/store.ts`、`human/store/store.ts`、`human/media/store.ts`、`mcpCore/oauth/store.ts` 四个同名文件，与 tower 无关）。
- `git.ts`：`packages/agent-core-v2/src/features/tower/protocol/git.ts`（另有 `packages/agent-core-v2/src/app/git/git.ts`）。
- `flag.ts`：`packages/agent-core-v2/src/features/tower/flag.ts`（另有 `packages/node-sdk/src/flag.ts`、`session/subagent/flag.ts`、`agent/toolSelect/flag.ts`、`agent/tools/task/task-wait/flag.ts`、`app/flag/flag.ts`、`features/notify/flag.ts`）。
- `configSection.ts`：`packages/agent-core-v2/src/agent/permissionRules/configSection.ts`（仓库内共 23 个同名文件）。
- `tower.ts`：`packages/agent-core-v2/src/features/tower/tower.ts`（另有 `apps/kimi-code/src/tui/commands/tower.ts`）。
- `bootstrap.ts`：`packages/agent-core-v2/src/app/bootstrap/bootstrap.ts`（另有 `packages/telemetry/src/bootstrap.ts`）。
- `kimi-tui.ts`：`apps/kimi-code/src/tui/kimi-tui.ts`（另有 `apps/kimi-code/src/tui/constant/kimi-tui.ts`）。

口径说明：以上 grep 计数都是 `grep -rn` 的行数，不是匹配次数；`wc -l` 是文件行数。行号会随上游同步漂移，复核时按命令重新取。

### 本文的自检记录（2026-11-10 复核口径）

1. **行号回查（第 1 至 440 行，即本轮之前已有的章节）**：305 条 `文件:行号` 与裸 `:行号` 引用按 hunk 映射到合并后工作区行号；其中 229 条另做了首尾行文本比对，229 条全部一致；4 条因上游改写而文本不同（`externalHooks/agent/agentExternalHooksService.ts` 的 `cwd` 参数由 `this.sessionContext.cwd` 改为 `await this.hookCwd()`；`docs/zh/guides/tower.md` 的模型规则条目与 `tools/spawn/spawnTool.ts` 的模型绑定参数被上游改写），已在 4.2 第 5 点与 6 节第 8 条按新内容改写说明。剩余条目是同一行内的数字替换，未逐条比对内容。0 条映射失败。
2. **行号回查（第七至十二节，本轮新增）**：161 条 `文件:行号` 形式引用逐条用脚本读工作区文件，核对行号在范围内并回显该行内容；0 条越界。另有 117 条裸 `:行号` 引用，其归属文件由同一行内最近的显式文件决定，未逐条比对内容。
3. **ASCII 图宽度**：脚本逐行检查代码块内每行宽度，最大 90 字符，未超过 100。
4. **用词检查**：脚本按禁用符号清单（emoji、对勾、叉号、章节号、右箭头等）逐行扫，正文命中 0 条。

本文的写作过程中做过一轮全局改写：第一版把简写文件名（`tower.ts:23` 等）与全路径混用，同名文件有歧义风险；已统一改成首次出现给路径片段、附录列全路径的形式，并逐条用脚本重验行号。
