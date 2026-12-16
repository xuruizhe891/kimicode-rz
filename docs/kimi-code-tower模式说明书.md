# kimi-code tower 模式说明书

本文写给想启用 tower 模式、但担心它做了什么的人。全文回答这些问题：打开之后会发生什么具体的事、它会不会绕过现有的防护、怎么开怎么关怎么退、注入的提醒占多少上下文、消息怎么路由、单一 `TowerExec` 工具的 `tower.*` API 各自的前置条件与产物、artifact mission 机制、以及把 tower 自身 git 调用接入本线 hook 的工程量。

读法：正文以「你能看到什么、怎么操作、失败时怎么处理」为主；代码证据放在每条结论后的括号里，格式为「文件路径 + 函数名」，行号只在必要时给出并标注采集日期。文中把内容分成三类：

- **已验证事实**：当次读过源码或执行过命令，依据来自当次输出。
- **推断**：由已验证事实推出，但没有单独实测的动作。
- **建议**：写作时的判断，不是源码事实。

## 取数口径

本版取数时刻为 2026-12-09，工作树 HEAD `9518d9af28069d8a9ba9d5cfe0c2c6ae60044a9f`（分支 `rz-custom`），上游端点为 `f82928e44c19590a8a495e6bdf9a6d9f27befbf8`。复核方式：直接 `Read` 工作区文件，或对每个引用执行文中给出的 `grep -n` / `git show` 现取命令。行号会随下一次提交与上游同步漂移，复核时用文末《可执行复核命令清单》重新取。

**本版相对 2026-11-29 版的结构变化**：上游 `#5722` 把原先 13 个独立 Tower 工具合并为单一 `TowerExec` 沙箱工具，模型侧只注册一个工具，所有编排动作改为在脚本内调用 `tower.*` API。旧工具名（`TowerInit`、`TowerPlan`、`TowerSpawn`、`TowerMerge`、`TowerRebase`、`TowerTeardown`、`TowerComplete`、`TowerSend`、`TowerInbox`、`TowerFinding`、`TowerReview`、`TowerMission`、`TowerStatus`）仍作为沙箱内部的操作名存在（`sandbox/ops/*.ts` 的 `readonly name`），但不再是模型可见的独立工具。本版按此新结构复核全文。

**尚未合入本线的上游塔改动**（截至本版取数时点）：`#6102` 把死锁回收改为 `.reap` 独占占位串行化；`#6131` 增加异常死亡唤醒、把沙箱派生 agent 登记为会话后台任务并抑制通用恢复通知、精简三份提示词；`#6173` 把塔限流服务改为 `OnScopeCreated` 并把恢复钩子改为 `afterRestore` 屏障。这三笔尚未进入 HEAD `9518d9af`，本文涉及处均按当前 HEAD 写作并单独标注「上游尚未合入」。同步后须按新行为复核对应段落。

---

## 第一节 tower 是什么，谁在用它

**已验证事实：tower 是 kimi-code 的一个实验特性。** 它让主代理（main agent）把一个大任务拆成若干 mission（子任务），每个 mission 有自己的 git 工作树（worktree）和分支（`feat/<slug>`），由一个后台子代理（worker）在里面改代码并提交；再由另一个独立子代理（reviewer）只读审查那条分支；最后主代理按依赖顺序把通过审查的分支合并回 base 分支（`features/tower/towerFeature.ts` 的 `TOWER_TOOL_CONTRIBUTIONS`、`features/tower/protocol/store.ts` 的 `plan` 与 `merge`、`features/tower/workerProfile.ts` 的 `TOWER_WORKER_PROFILE_DEF`）。

tower 的真实价值只有两条：**收件箱互通**（worker 与主会话可以互发信息，worker 遇阻塞能即时上报）与**跨会话存续的草稿纸**（记忆放在磁盘上的 `.tower/comms/`）。其余流程机制——评审、合并、变基、artifact 验收——都服务于这两条能力，本线使用时可以按需取舍。

### 1.1 模型侧只有一个工具

**已验证事实：模型可见的塔工具只有 `TowerExec` 一个。** `features/tower/towerFeature.ts` 的 `TOWER_TOOL_CONTRIBUTIONS` 只有一项，名称为 `TowerExec`；`features/tower/tower.ts` 的 `TOWER_TOOL_NAMES` 为 `['TowerExec']`。主 agent 与 worker 共用这个工具，但拿到的工具描述不同：主 agent 用 `sandbox/exec.md`（说明编排脚本与全部 `tower.*` API），worker 用 `sandbox/worker-exec.md`（只列 worker 可用的读取与动作 API）。二者的分派由 `sandbox/execTool.ts` 的 `TowerExecTool` 按 `agentId` 与 profile 判断。

旧工具名没有消失，而是变成了沙箱内部的操作名。`features/tower/tower.ts` 的 `REMOVED_TOWER_TOOL_API` 保存旧名到新写法的映射，例如 `TowerSpawn` 对应 `tower.spawn(...)`。若模型或旧会话直接调用旧工具名，`features/tower/towerService.ts` 的前置检查会拒绝并提示改用 `TowerExec`；沙箱内部以 `TOWER_SANDBOX_OP_METADATA` 标记的调用不受该拒绝影响。

**对使用者的含义**：塔模式下，模型看到的工具列表里不再有十几个 `Tower*` 条目，只有一个 `TowerExec`。塔的能力没有减少，只是入口从「多次工具调用」变成「一段脚本里批量调用」。

### 1.2 开关与装配

tower 默认关闭。开关定义在 `packages/agent-core-v2/src/features/tower/flag.ts`：

- 开关 id 是 `'tower'`，环境变量是 `KIMI_CODE_EXPERIMENTAL_TOWER`（`features/tower/tower.ts`）。
- 三端阶段均为 `experimental`；`effectTiming` 为 `restart`。
- 打开方式三种，优先级由 `FlagService` 决定：启动前设环境变量（最高）；`config.toml` 的 `[experimental.cli]` 或 `[experimental.desktop]` 下写 `tower = true`；或经 `/lab` 界面启用。
- **即使开关打开，塔功能也只在进程启动时装配**：`TowerFeature` 构造函数里 `if (!flags.enabled(TOWER_FLAG_ID)) return;`。运行中改配置必须重启进程，`/tower` 命令也只在开关打开后才出现在命令列表里（`apps/kimi-code/src/tui/commands/registry.ts` 的 `experimentalFlag: 'tower'`）。

### 1.3 模式互斥与单塔所有权

**已验证事实：tower 与 Goal、Plan、swarm 三种模式互斥。** 进入 tower 会退出 Plan 和 swarm，并暂停正在跑的 goal；反过来启用 goal、Plan、swarm 会退出 tower。实现点在 `agent/modeMutex/modeMutexService.ts` 的 `beforeTowerEnter()`、`beforePlanEnter()`、`beforeSwarmEnter()`。此外，塔模式生效期间，`TodoList`、`AgentSwarm`、`CreateGoal`、恢复 goal 都会被代码层拒绝（`features/tower/towerService.ts` 的前置检查）。

**同一工作区只能有一个活着的塔主控。** 进入时 `resolveEnter` 会检查 state 里的 `sessionId`：若另一个会话持有塔且正在忙，拒绝进入；若对方空闲，令对方 `exit('takeover')` 后接管。退出时释放所有权。这条保护防止两个会话同时驱动同一套 mission 与 worktree。

---

## 第二节 打开之后实际发生什么

### 2.1 从输入 `/tower` 到进入模式

```
用户输入 /tower on 或 /tower <base>
  |
  v
apps/kimi-code/src/tui/commands/tower.ts  handleTowerCommand
  |  setTowerMode -> session.setTowerMode(enabled, base)
  v
packages/node-sdk/src/session.ts  Session.setTowerMode
  |  发 RPC
  v
packages/node-sdk/src/sdk-rpc-client-v2.ts  setTowerMode
  |  调 IAgentTowerService.enter(base)
  v
features/tower/towerService.ts  AgentTowerService.enter
  |-- resolveEnter
  |     校验：agentId 必须是 main、开关打开、feature 已装配
  |     工作区被别的活会话占用且对方正在忙 -> 拒绝（owned-by-live-session）
  |     被占用但对方空闲 -> 让对方 exit('takeover')
  |-- prepareUserBase(base)
  |     store.ensureRepository(base)
  |       非 git 仓库：git init + 把现有文件提交成一个初始提交
  |     store.isInitialized()
  |       已初始化且 base 相同：只做断言
  |       已初始化且 base 不同：store.rebase(base) 只改 state 记录的 base
  |       未初始化且分支已存在：store.init(...)
  |       未初始化且分支不存在：createBaseBranch(...)
  |           git checkout -b <base>；有未提交改动就提交到新分支
  |-- adoptTowerRoster()
  |-- modeMutex.beforeTowerEnter()
  |-- dispatch TowerModeEnter
  v
主代理下一轮收到 tower-mode-full-reminder.md 注入
  （features/tower/injection/towerModeInjection.ts 的 TowerModeInjection）
```

这一步会改仓库状态的地方有两处，都是**已验证事实**：

1. `ensureRepository` 在非 git 目录执行 `git init`，并把当时的未提交/未跟踪文件提交成一个初始提交（`features/tower/protocol/store.ts` 的 `ensureRepository`、`features/tower/protocol/git.ts` 的 `initRepository` 与 `commitPaths`）。上游文档 `docs/zh/guides/tower.md` 也写明了这一点。
2. `createBaseBranch` 在 base 分支不存在时执行 `git checkout -b <base>`，并把主 checkout 的未提交改动提交到新分支，提交信息是 `tower: 未提交的 base 检出改动快照 (base <base>)`（`features/tower/towerService.ts` 的 `createBaseBranch`、`features/tower/protocol/git.ts` 的 `checkoutNewLocalBranch`）。这个提交信息在本线已中文化。

### 2.2 一次 mission 从规划到合并

```
tower.init({ base? })（TowerExec 脚本内）
  |  store.init
  |    建 .tower/comms 下六个目录、state.json、MISSIONS.md、activity.log
  |    已初始化时按 base 重锚，报告每个未关闭任务 up-to-date/stale/no-branch
  v
tower.plan({ missions: [...] })
  |  store.plan
  |    生成 id M1/M2、分支 feat/<slug>、worktree wt-N
  |    标题 slug 只保留 ASCII 字母与数字；纯非 ASCII 标题压成 "item"
  |    写 state.json、MISSIONS.md、missions/M1-<slug>.md、activity.log
  v
tower.spawn({ name, kind:"worker", mission_id:"M1" })
  |  sandbox/ops/spawn.ts 的 TowerSpawnOp
  |  store.addWorktree
  |    git worktree add .tower/worktrees/wt-N -b feat/<slug> <base>
  |    主 checkout 有未提交改动时生成快照提交，记进 mission.spawnBase
  |  buildPrompt（工作场所、任务、使用者长期规则、历史、通信协议）
  |  rateLimit.acquire
  |  agentLifecycle.create({ profile: 'tower-worker' })
  |  setMode('auto')
  |  subagents.run(briefing)
  v
worker 在自己的 worktree 里读代码、改代码、git add + git commit
  v
tower.complete({ report })
  |  store.complete
  |    校验：任务项全部完成或丢弃、无 blocker、inbox 未读清零、
  |          build 分支有已提交 diff、artifact 的 key_artifacts 合规
  |    mission.status = completed
  |    往 .tower/comms/inbox/ 写一条 review-request / acceptance-request / survey-summary
  v
tower.spawn({ name, kind:"reviewer", review_target:"feat/<slug>" })
  v
tower.review({ target, reviewed_tip, status, merge, findings, checks, decision })
  |  store.submitReview
  |    写 reviews/review-<slug>-<reviewer>-r<n>.md
  |    clean 与非 clean 都自动存通知；非 clean 把 completed 任务退回 active
  v
tower.merge({ branch })
  |  store.merge
  |    missionGate 逐条校验（missionGate.ts 的 evaluateMissionGate）
  |    git merge --no-ff -m "合并分支 '<branch>'" <evaluatedTip>
  |    mission.status = merged
  v
全部 mission 为 merged 或 abandoned 后：tower.teardown()
  |  store.teardown
  |    每个 worktree：git worktree remove --force <path>
  |    有活 agent / 被 exclude / 有未提交改动且没 force -> 保留
```

### 2.3 每一步的落点

| 步骤 | API | 实际执行 | 写什么 | 起进程 |
|---|---|---|---|---|
| 进入模式 | 无（TUI 命令） | `IAgentTowerService.enter` | 首次初始化时写 `state.json`、`.git/info/exclude` | 否 |
| 初始化 | `tower.init` | `store.init` | `state.json`、`MISSIONS.md`、`activity.log`、六个子目录 | 否 |
| 规划 | `tower.plan` | `store.plan` | `state.json`、`MISSIONS.md`、mission 文件、`activity.log` | 否 |
| 派生 worker | `tower.spawn` | `store.addWorktree` + `agentLifecycle.create` + `subagents.run` | worktree 目录、`state.json`、`activity.log` | 否（进程内 agent） |
| 派生 reviewer | `tower.spawn` | 同上，给 reviewer 生成只读简报 | `state.json`、`activity.log` | 否 |
| 完成任务 | `tower.complete` | `store.complete` | `state.json`、mission 文件、inbox、`activity.log` | 否 |
| 提交审查 | `tower.review` | `store.submitReview` | reviews、inbox、`activity.log` | 否 |
| 合并 | `tower.merge` | `store.merge` 到 `git merge --no-ff` | `state.json`、mission 文件、`activity.log` | 是（`execFile('git')`） |
| 变基 | `tower.rebase` | `store.rebaseMission` 到 `git rebase` | `state.json`、mission 文件、`activity.log` | 是 |
| 清理工作树 | `tower.teardown` | `store.teardown` 到 `git worktree remove --force` | `activity.log` | 是 |
| 退出模式 | 无（TUI 命令） | `AgentTowerService.exit` | `state.json`（清 sessionId） | 否 |

表中「起进程」一列的依据：tower 内部唯一的 `node:child_process` 引用在 `features/tower/protocol/git.ts`（`import { execFile } from 'node:child_process'`），所有 git 动作都经 `git()` 的 `execFile('git', ...)`；worker 与 reviewer 是同一进程内的 agent scope，由 `agentLifecycle.create` 创建（`packages/agent-core-v2/src/session/agentLifecycle/agentLifecycleService.ts` 的 `doCreate`）。

### 2.4 worker 的工作目录与工作树纪律

**已验证事实：worker 的工作目录不是它的 worktree，而是主 checkout。** 生成任务书时写明了这一点：worker 的每个 Read/Write/Edit 路径必须写成 worktree 下的绝对路径，每条 Bash 命令必须先 `cd` 到 worktree（`features/tower/sandbox/ops/spawn.ts` 的 `buildPrompt`，工作场所段）。所以 worker 的 Bash 默认 cwd 是主 checkout，塔的 shell 守卫按命令里给的 `cwd` 参数或主 checkout 解析路径（`features/tower/towerService.ts` 的 `resolveBashGuardCwd`）。

任务书同时写入了本线定制的放宽句：「你的改动属于你自己的工作树；若某个任务确实需要写到它之外，那是 tower 需要判断的范围问题，不是权限障碍——读取不受限制，协调需要时你可以读主检出或另一个 agent 的工作树。」这句是本线行为定制，依据是 `ECR-2612-007`（原 `ECR-2611-017`）。

---

## 第三节 tower 会碰哪些东西

### 3.1 路径

所有 `.tower/...` 路径都以仓库根为基准拼接：`abs(rel) = join(repoRoot, rel)`（`features/tower/protocol/store.ts` 的 `abs`）；`repoRoot` 由 `resolveTowerRepoRoot` 从会话 cwd 或 worktree 路径推出（`features/tower/protocol/repoRoot.ts`）。

| 路径 | 内容与格式 | 证据 |
|---|---|---|
| `.tower/comms/state.json` | JSON，字段 `version`/`base`/`mode`/`createdAt`/`recoveredAt`/`sessionId`/`inboxAckIds`/`roster`/`missions`；两空格缩进，先写临时文件再 rename | `protocol/types.ts` 的状态类型、`protocol/store.ts` 的 `save` |
| `.tower/comms/state.json.lock` | 锁文件，内容 `pid=... since=... token=...`；用 `open(..., 'wx')` 独占创建 | `protocol/store.ts` 的 `tryAcquireStateLock` |
| `.tower/comms/inbox.lock` | 发消息用的锁文件（目录级锁，路径为 `.tower/comms/inbox.lock`） | `protocol/store.ts` 的 `withInboxPublicationLock` |
| `.tower/comms/inbox/*.md` | 一条消息一个文件，frontmatter 含 `type: inbox`、`message_id`、`from`、`to`、`subject`、`sent_at`，可选 `scope`/`action`/`consent_ref`，后接正文 | `protocol/store.ts` 的 `sendDetailedSnapshot`、`protocol/paths.ts` 的 `inboxFileName` |
| `.tower/comms/findings/*.md` | 发现记录：标题、日期、agent、类型、严重度、mission，加 Summary/Location/Details/Suggested Fix 各节 | `protocol/store.ts` 的 `fileFinding` |
| `.tower/comms/reviews/review-<目标>-<reviewer>-r<n>.md` | 审查记录：frontmatter 含 date、reviewer、target、round、seq、status、merge、reviewed_commit、mission，后接 Findings/Checks/Decision | `protocol/store.ts` 的 `submitReview`、`protocol/paths.ts` 的 `reviewFileName` |
| `.tower/comms/missions/M<n>-<slug>.md` | 每个 mission 一个文件：表格列 Branch/Worktree/Status/Scope/Owner，加 Context/Tasks/Dependencies/Blockers/Notes | `protocol/store.ts` 的 `renderMissionFile` |
| `.tower/comms/MISSIONS.md` | mission 索引表、依赖图、scope 图；文件头注明由工具生成、不要手改 | `protocol/store.ts` 的 `renderMissionsIndex` |
| `.tower/comms/log/activity.log` | 每行 `ISO时间 actor action key=value... ref=<相对路径>`，追加写 | `protocol/store.ts` 的 `appendLog` |
| `.tower/worktrees/wt-N/` | git worktree，对应分支 `feat/<slug>` | `protocol/git.ts` 的 `worktreeAdd`、`protocol/store.ts` 的 `addWorktree` |
| `<gitdir>/info/exclude` | 追加一行 `.tower/`（已有则不重复追加） | `protocol/store.ts` 的 `ensureGitExclude` |

### 3.2 git 分支与引用

| 对象 | 动作 | 证据 |
|---|---|---|
| base 分支 | 用户指定或取当前 checkout；不存在时 `git checkout -b <base>`，可能把未提交改动提交上去 | `towerService.ts` 的 `prepareUserBase` / `createBaseBranch`、`protocol/git.ts` 的 `checkoutNewLocalBranch` |
| `feat/<slug>` | 分支不存在时 `git worktree add <path> -b <branch> <base>`；已存在时 `git worktree add <path> <branch>` | `protocol/git.ts` 的 `worktreeAdd` / `worktreeAddNewBranch`、`protocol/store.ts` 的 `addWorktree` |
| 快照提交 | 主 checkout 有未提交/未跟踪文件时，用临时 index 生成一个提交（`read-tree` + `add -A` + `write-tree` + `commit-tree`），成为 mission 分支的第一个提交 | `protocol/baseWip.ts`、`protocol/store.ts` 的 `addWorktree` |
| 合并提交 | `git merge --no-ff -m "合并分支 '<branch>'" <tip>`，落在主 checkout 的 base 分支 | `protocol/git.ts` 的 `mergeNoFf`、`protocol/store.ts` 的 `merge` |
| 变基 | 在 mission worktree 里 `git rebase <baseCommit>` | `protocol/store.ts` 的 `rebaseMission` |

**已验证事实：tower 不执行 push、fetch、pull、remote 相关命令。** 在 tower 目录检索这些字符串，命中全部是数组方法、注释文本与错误文案，没有 git 子命令层面的 push/fetch。base 只接受本地分支：`assertLocalBaseBranch` 用 `git show-ref --verify --quiet refs/heads/<name>` 校验（`protocol/store.ts` 与 `protocol/git.ts` 的 `branchExists`）。

**本版订正**：2026-11-29 版 3.2 表中的 `refs/tower/state-lock-reaper-<sha256>` 一行已不存在。当前 HEAD 的死锁回收用 pid 存活探测加 `rm`（`protocol/store.ts` 的 `reapStaleStateLock` / `stateLockHolderIsDead`），不使用 git 副引用。上游尚未合入的 `#6102` 将改为 `.reap` 独占占位，仍不使用 refs。

### 3.3 进程与子代理

| 对象 | 是什么 | 证据 |
|---|---|---|
| `execFile('git', ...)` | 真实操作系统子进程，默认 60 秒超时、16MB 输出上限，继承 `process.env`；慢操作（worktree add/remove）用 300 秒 | `protocol/git.ts` 的 `git`、`GIT_TIMEOUT_MS`、`GIT_SLOW_TIMEOUT_MS` |
| worker / reviewer | 同进程内 agent scope，profile 为 `tower-worker`，权限模式 `auto` | `sandbox/ops/spawn.ts` 的 `execution`（`setMode('auto')`）、`workerProfile.ts` 的 `TOWER_WORKER_PROFILE_DEF` |
| 并发上限 | 受自适应容量限制与默认上限 256；`[task] max_running_tasks` 在当前源码里被忽略 | `towerRateLimitService.ts` 的 `budget`、`TOWER_DEFAULT_MAX_RUNNING_AGENTS` |

tower 的并发预算只取两个量：`budget()` 返回 `Math.max(1, Math.min(governor.getCapacity(), TOWER_DEFAULT_MAX_RUNNING_AGENTS))`（`towerRateLimitService.ts`），`TOWER_DEFAULT_MAX_RUNNING_AGENTS = 256`。`TowerRateLimitService` 的构造函数注入了 `IConfigService` 但全文没有读取任何配置节，测试用例 `test/features/tower/towerRateLimit.test.ts` 明确断言 `maxRunningTasks` 被忽略。供应商限流时，派发暂停 60 秒（`TOWER_SPAWN_PAUSE_MS`）；容量恢复每 180 秒加 1（`RATE_LIMIT_CAPACITY_RECOVERY_INTERVAL_MS`）。

### 3.4 仓库外读取

| 目标 | 用途 | 证据 |
|---|---|---|
| `os.tmpdir()` | 创建临时 git index 目录 `tower-wip-index-*`，用完删掉该目录 | `protocol/baseWip.ts` |
| `homedir()` | 解析 `cd`、`~`、`~/...` 这类操作数，用于判断命令落点 | `bashGuard.ts` 的 `resolveOperand` |
| `~/.kimi-code/SYSTEM.md` | 本线定制：派发 worker 时读取使用者长期规则，注入任务书 | `sandbox/ops/spawn.ts` 的 `readUserSystemPrompt`、`buildPrompt` |
| `~/.kimi-code` | 子代理的 wire 记录与会话元数据（见 4.5） | `app/bootstrap/bootstrap.ts`、`packages/core/src/store/backend/node.ts` 的 `pathFor` |

### 3.5 tower 自带的 shell 命令守卫（`bashGuard.ts`，515 行）拦什么、不拦什么

这个守卫不是宿主 hook，而是 tower 自己挂在 Bash 工具执行前的一道检查（`features/tower/towerService.ts` 的 `registerLegacyStarting` 中 `Bash` 分支）：命令满足条件时解析命令语法树，命中规则就拒绝执行。逐条列出判定规则：

1. **只有命令里出现特定关键词才进入分析。** `commandNeedsTowerGuard`：命令含 `rm` 就进入；否则必须同时含 `git` 与 `clean`/`reset`（`bashGuard.ts`）。其他命令一律不管。
2. **进入分析后必须能安全解析，解析失败就拒绝。** `analyzeSource` 遇到 `!parsed.ok` 或 `parsed.hasError` 直接给出否决理由（`bashGuard.ts`）。这是保守拦截，不是放行。
3. **只拦三类动作。** 第一类：`git clean` 同时带 `-f`（forceCount>0）与 `-x`/`-X`（ignored），且作用范围覆盖 `.tower/comms` 或 `.tower` 的受保护区。第二类：`git reset --hard`，且 cwd 在主 checkout 内（含等于 worktrees 目录本身），在 worktree 槽位内部则不管。第三类：`rm` 作用在 `.tower/comms` 内（不要求递归）、或 `.tower` 的祖先目录（要求递归）、或 `.tower` 内部受保护区（除 worktree 槽位内部外要求递归）。
4. **`git clean` 分带路径与不带路径两种判法。** 没带 pathspec 时，只有 cwd 位于 `.tower/comms` 内才拦；带了 pathspec 时逐个算绝对路径再判断；cwd 已在 worktree 槽位内部（slotDepth>=1）时，落在该槽位内的 pathspec 跳过。
5. **`rm` 在 `.tower/worktrees` 的槽位内部（slot depth >= 2）不拦。** 也就是允许删各个 worktree 内部的文件。
6. **会展开包装命令再看真实命令。** `sudo`/`doas` 跳过选项后递归分析内层；`env`/`command`/`exec`/`nohup`/`builtin`/`nice`/`time` 跳过选项与环境变量赋值后递归；`sh`/`bash`/`dash`/`zsh`/`ksh`/`ash` 的 `-c` 载荷递归解析，最多 4 层；`eval` 的拼接参数递归解析；`busybox` 的子命令当作命令继续分析。
7. **动态操作数无法确定字面值时放行。** 操作数含 `$`、反引号、`*`、`?`、`[`、`]`、`{`、`}` 时，`literalText` 返回 undefined，命令参数被标成 `dropped`；`analyzeGit` 在 `dropped` 时直接返回不管；`rm` 的这类操作数算不出路径，不落入任何受保护类别，也放行。这是明确的漏洞面：守卫只能判断字面量路径。
8. **不拦的清单。** 只要不涉及 `git clean` / `git reset` / `rm`，就完全不分析。包括 `git checkout`、`git branch -D`、`git worktree remove`、`git push`、`mv`、`find -delete`、`sed -i`、`dd`、`chmod`、`truncate`、`tee`，以及对 `.tower/comms` 的 `>` 重定向（`file_redirect` 在 `SKIPPED_COMMAND_CHILDREN` 里被跳过）。

**这条守卫的作用范围有一个容易看漏的点（已验证事实）**：它不检查 tower 模式是否正在运行。只要仓库里 `.tower/comms/state.json` 存在且 `sessionId` 非空，这段检查就生效（`features/tower/towerService.ts` 的 `Bash` 分支先调 `towerWorkspaceOwned`；`bashGuard.ts` 的 `towerWorkspaceOwned` 只读 state.json）。它注册在 agent 作用域，所以主代理和 worker 的 Bash 工具调用都经过它。

**推断**：这条守卫只覆盖 Bash 工具的字符串命令。tower 自己用 `execFile` 跑的 git 动作不经过它（`execFile` 不产生工具调用），3.2 表里的 merge/rebase 动作不受本节规则约束。

---

## 第四节 会不会绕过现有防护

### 4.1 第一条：tower 的子代理用什么 profile，受不受 `subagents: ['coder']` 限制

**结论：不受这个白名单限制。tower 的 worker 和 reviewer 都用 `tower-worker` profile，完全不经过 `subagents` 白名单的检查路径。**

推理链：

1. **`subagents: ['coder']` 只在一条路径上被检查。** 本线 `packages/agent-core-v2/src/session/agentLifecycle/profile/profiles.ts` 给 `agent` profile 声明了 `subagents: ['coder']`。读取并校验它的代码在 `packages/agent-core-v2/src/features/subagent/session/subagentService.ts` 的 `planSpawn`。这条路径只有 `AgentTool` 的新建分支会走；`resume` 分支不校验白名单。
2. **tower 不走这条路径。** `tower.spawn` 的 `TowerSpawnOp` 直接调 `agentLifecycle.create({ profile: TOWER_WORKER_PROFILE })`（`sandbox/ops/spawn.ts` 的 `createWorker`），没有 `planSpawn`、没有 allowlist 校验。在 tower 目录检索 `planSpawn` 零命中。
3. **profile 是 tower feature 自己贡献的。** `TowerFeature` 在开关打开时执行 `this.contributeProfiles([TOWER_WORKER_PROFILE_DEF])`，定义在 `workerProfile.ts`，名字是 `tower-worker`。所以它与 `agent`/`coder`/`explore` 并列，`profiles.ts` 里没有它，`subagents` 白名单不可能命中它。
4. **worker 不能再往下派代理。** `TOWER_WORKER_TOOLS` 列表里没有 `Agent`，也没有 `AgentSwarm`。上游文档 `docs/zh/guides/tower.md` 说的「Tower worker 没有 `Agent` 工具」与源码一致。

**影响**：本线把子代理收紧到只有 `coder` 的那道限制，对 tower 不生效。若依赖「只能起 coder」来控制子代理范围，启用 tower 后这条约束对塔派生的 worker/reviewer 不适用。

**建议**：需要限制塔能起多少代理时，只能靠自适应容量与默认上限 256，`subagents` 白名单与 `[task] max_running_tasks` 在当前源码里都不起作用。

### 4.2 第二条：tower 内部跑的 shell 命令，是否经过 0802 固件仓的 hook

**结论分两部分：**

- **worker 和 reviewer 通过 Bash 工具执行的命令，会经过 0802 的 PreToolUse hook。**
- **tower 自己用 `execFile` 执行的 git 命令，不经过任何 hook。**

证据与推理链：

1. **hook 怎么注册。** 0802 仓的 hook 写在 `~/.kimi-code/config.toml` 的 `[hooks]` 配置节（本文件外部，路径按当次环境而定）。引擎侧读 `[hooks]` 配置节的是 `packages/agent-core-v2/src/features/externalHooks/app/externalHooksRunnerService.ts`（`this.config.get(HOOKS_SECTION)`），schema 在 `features/externalHooks/configSection.ts`。
2. **hook 挂在工具执行层，而且是每个 agent 一份。** `ExternalHooksFeature` 用 `this.contributeAgentService(IAgentExternalHooksService, AgentExternalHooksService)`，即 Agent 作用域服务。它在 `registerToolHooks` 里注册 `toolExecutor.registerHook({ validating, afterExecute })`，`runPreToolUse` 触发 `PreToolUse`，返回理由就拒绝。
3. **worker 是同一套 Agent 作用域 agent。** worker 由 `agentLifecycle.create` 创建，走同一个 agent 容器与工具执行器。因此 worker 的 Bash 工具调用同样触发 `validating`，0802 hook 对它同样生效。
4. **tower 的 git 动作不是工具调用。** tower 目录里 `node:child_process` 只出现在 `features/tower/protocol/git.ts`；所有 git 动作经 `execFile('git', args, ...)` 直接起进程，不构造工具调用、不经过 `toolExecutor`、不经过 `validating`，因此不经过 `PreToolUse` hook。tower 自己挂的 `bashGuard` 也只挂在 Bash 工具上，碰不到自己的 `execFile`。
5. **hook 收到的 cwd 是会话有效工作目录。** `runPreToolUse` 传的 `cwd: await this.hookCwd()`，`hookCwd` 返回 `this.sessionMetadata.effectiveCwd`。worker 任务书要求在命令里自己 `cd` 到 worktree，但 hook 拿到的 cwd 仍是会话级有效工作目录，不是工具参数里的 `cwd`。0802 hook 脚本内部怎么用这个 cwd 判断路径，本文没有读（该脚本不在本仓库内），这一层标「待验证」（见第六节）。

**影响**：0802 hook 能拦 worker 用 Bash 干的危险命令（前提是该 hook 的判定覆盖了这些命令，这一点本文不替它背书）。tower 自己的 merge、rebase、worktree 增删、快照提交都不经过 hook，安全性由 tower 内部代码自己的检查保证（见 4.4）。

### 4.3 第三条：tower 的权限请求走哪条路径，受不受本线 `[tools] disabled` 影响

**结论：**

- 模型可见的塔工具只有 `TowerExec` 一个，它带 `approvalRule`，走引擎统一的权限策略链；沙箱内部的每个操作经 `toolExecutor.execute` 执行，同样走这条链。
- `[tools] disabled` 对每个 agent 都生效，包括 tower 的 worker 和 reviewer；本线 disabled 清单里的 `Grep`、`Glob`、`TodoList` 会把 worker profile 里本来有的这三个工具关掉。
- worker 的权限模式固定为 `auto`（界面名 Never Ask），主代理切换权限模式不会传播给它。
- `[[permission.rules]]` 的读取链路已核实存在；仍未验证的只有「deny 规则在审批链里排在 auto 批准之前」这一条的运行时表现（见第六节）。

逐条证据：

1. **工具声明审批规则。** `TowerExecTool` 的 `resolveExecution` 返回 `approvalRule: this.name`（`sandbox/execTool.ts`）。沙箱内部的操作用 `LegacyExecutableToolAdapter` 包装各 Op，经 `toolExecutor.executor.execute` 执行，metadata 标记 `TOWER_SANDBOX_OP_METADATA`，仍走同一执行器与权限链。
2. **审批链的顺序。** `AgentPermissionPolicyService` 构造时按固定顺序组装策略（`packages/agent-core-v2/src/agent/permissionPolicy/permissionPolicyService.ts`）：`AutoModeAskUserQuestionDeny`、`UserConfiguredDeny`、`DangerousCommandAsk`（仅非交互运行不装）、`AutoModeApprove`、`SessionApprovalHistory`、`UserConfiguredAsk`、`UserConfiguredAllow`、`SensitiveFileAccessAsk`、`GitControlPathAccessAsk`、`YoloModeApprove`、`DefaultToolApprove`、`GitCwdWriteApprove`、`BashReadOnlyApprove`、`FallbackAsk`。`evaluate` 逐个评估，第一个返回结果的生效。所以 deny 规则在代码顺序上排在 auto 批准之前（缺少真实会话执行记录，见第六节）。
3. **worker 权限模式固定为 auto。** `execution` 里 `created.accessor.get(IAgentPermissionModeService).setMode('auto')`（`sandbox/ops/spawn.ts`）。另外 `hasPinnedPermissionMode(profileName)` 只对 `tower-worker` 返回 true（`features/tower/tower.ts`）。`auto` 在界面上的名字是 Never Ask（`apps/kimi-code/src/tui/utils/permission-mode.ts`）。
4. **`[tools] disabled` 的生效方式。** `AgentToolPolicyService.isToolActive` 读 profile 的 `activeToolNames` 与 `disallowedTools`，再与 `[tools]` 节的 `enabled`/`disabled`、workspace 禁用、session 禁用逐层取交集（`packages/agent-core-v2/src/agent/toolPolicy/toolPolicyService.ts` 与 `evaluate.ts`）。本线 `[tools] disabled` 清单在 `~/.kimi-code/config.toml` 的 `[tools]` 节（外部文件）。worker profile 的 `TOWER_WORKER_TOOLS` 含 `Glob`、`Grep`、`TodoList`，所以 worker 上这三个也被关掉。这条是「全局 disabled 对子代理同样生效」的直接后果，不是 tower 特有的。
5. **`[permission] rules` 的桥接。** `[permission]` 配置节的 schema 在 `packages/agent-core-v2/src/agent/permissionRules/configSection.ts`（`rules` 数组与 `readUserPermissionRules`）。运行时读取规则走两条路径：`AgentPermissionRulesService.rules` 把 agent 状态键、项目规则与 `readUserPermissionRules(this.config)` 三处合并；`UserConfiguredDenyPermissionPolicyService` 通过 `IAgentPermissionRulesService` 读取该 getter。因此本线 `~/.kimi-code/config.toml` 里的 `[[permission.rules]]` 在策略评估时被读取；tower 的 worker 也走同一条策略链，所以 deny 规则对 worker 同样生效。生产调用方不再调 `.addRules(`（判据脚本会检查零命中）。
6. **hook 与权限策略是两条独立路径。** hook 在工具执行前的 `validating` 里拒绝，与权限策略链互不依赖；auto 模式批准不会跳过 hook，因为 hook 注册是另一个钩子。所以 0802 hook 仍然独立生效（前提同 4.2）。

### 4.4 第四条：`tower.merge` 与 `tower.rebase` 实际执行什么 git 命令，有没有备份前置，失败怎么退

**结论：没有备份前置。两者都靠 git 自带的 abort 与事后校验回退；校验不通过时报「需恢复」类错误（源码里以 `需恢复:` 开头），把问题交回给人。**

`tower.merge` 的动作顺序（`protocol/store.ts` 的 `merge`）：

1. 取状态锁，按分支找到 mission；找不到就拒绝；只解析到已关闭任务时也拒绝，并说明 merge 从不更改已关闭任务。
2. 跑 mission gate，逐条校验：mission 必须 completed、无未完成任务、无 blocker、worker 必须可观测为空闲、依赖已合并、分支包含当前 base、有 clean 且 merge 结论为 `merge` 的审查、改动全在声明的 scope 内、主 checkout 在记录的 base 上、主 checkout 里与本次合并冲突的文件没有未提交改动（`protocol/missionGate.ts` 的 `evaluateMissionGate`，逐条理由码见同文件的枚举）。
3. 已有 `MERGE_HEAD` 残留时直接拒绝，要求先结束或中止已有合并（`protocol/git.ts` 的 `mergeNoFf`）。
4. 记下合并前的 HEAD 与 `git status --porcelain` 输出。
5. 执行 `git merge --no-ff [-m <message>] <revision>`，message 是 `合并分支 '<branch>'`。
6. 失败时：如果 `MERGE_HEAD` 存在，执行 `git merge --abort`，再校验三项——`MERGE_HEAD` 是否消失、HEAD 是否回到合并前提交、`git status --porcelain` 是否与合并前一致。三项都对就抛出原始错误；任一项不对就抛「需恢复」错误。
7. 成功后校验 HEAD 确实包含被合并的提交，再判断分支是否在合并期间前进过；前进过就返回 `advanced` 并说明只合并了被评估的那个提交。
8. 标记 mission 为 merged、写 state 与 mission 文件、写 activity log。

`tower.rebase` 的动作顺序（`protocol/store.ts` 的 `rebaseMission`）：

1. 只有 tower 能调；mission 必须存在、开放、不是 survey。
2. worker 必须可观测为空闲，否则拒绝；worker 运行状态无法权威观测时也拒绝（未知不等于空闲）。
3. 有 reviewer 正在该分支评审时拒绝，避免其结论与审计过的 tip 脱钩。
4. 分支必须存在、worktree 必须已注册且干净、worktree 里不能已有 rebase 在进行、worktree 必须检出的就是该 mission 分支、worktree HEAD 必须等于分支 tip。
5. base 已是分支祖先时直接返回 `up-to-date`。
6. 在 worktree 里执行 `git rebase <baseCommit>`。
7. 失败时取 `git diff --name-only --diff-filter=U` 与是否存在 `rebase-merge`/`rebase-apply`；rebase 仍在进行就执行 `git rebase --abort`，再校验恢复后 worktree HEAD、分支 tip、干净度。有冲突文件时把 mission 标记 blocked 并记录冲突文件；没有未合并路径时抛原始错误，不标 blocked。
8. 成功后记录 `mission.lastRebase = { fromCommit, toCommit }`，这是后续合并门槛允许「无冲突 rebase 免去重新审查」的依据（`protocol/missionGate.ts` 的 `clean-rebase-waived`）。

**备份前置**：tower 目录里检索 `backup` 无输出。也就是说 tower 不先打快照、不先建备份分支、不先 stash。

**回退的真实边界（已验证事实）**：merge/rebase 的 abort 与校验只覆盖「git 自己可中止的中间状态」。如果 abort 本身失败、或 abort 后状态与预期不符，tower 只报「需恢复」类错误并停止，不做进一步修补。

### 4.5 第五条：tower 会不会写 `~/.kimi-code/` 下的真实数据

**结论：会，但写的是引擎的会话存储（wire、session metadata、session 锁），不是 tower 协议数据；tower 协议数据全部写在仓库的 `.tower/` 下。**

1. **home 目录的解析。** `resolveKimiHome` 取 `homeDir ?? KIMI_CODE_HOME ?? join(osHomeDir, '.kimi-code')`（`packages/agent-core-v2/src/app/bootstrap/bootstrap.ts`）；默认 config 也是 `join(homeDir, 'config.toml')`。存储服务的 `baseDir` 就是 `options.homeDir`。
2. **每个 agent 的 home 子目录。** agent 创建时 `agentHomedir = join(this.bootstrap.homeDir, agentScope)`（`session/agentLifecycle/agentLifecycleService.ts`），`agentScope` 由 `this.ctx.scope('agents/<agentId>')` 得到，写进 agent 元数据 `homedir`。
3. **wire 记录的落点。** `WireService.pathFor` 返回 `this.storage.pathFor(this.wireScope, AGENT_WIRE_RECORD_KEY)`；`AGENT_WIRE_RECORD_KEY = 'wire.jsonl'`；`FileStorageService.pathFor` 的实现是 `join(baseDir, scope, key)`。tower 的每个 worker 和 reviewer 都是独立 agent，各写一份 `wire.jsonl`。
4. **session metadata。** `SessionMetadata` 用 `IAtomicDocumentStore` 写 `state.json`（`session/sessionMetadata/sessionMetadataService.ts`）。tower 派生的 worker 在 `create` 时写入 agent 元数据。
5. **session 锁。** `SessionLockService` 的 `lockDir = join(bootstrap.homeDir, 'locks', 'sessions')`（`persistence/backends/node-fs/sessionLockService.ts`）。这是引擎行为，与 tower 无关，但塔模式下会话照常持锁。
6. **tower 协议数据不在 home。** 所有 `.tower/...` 路径由 `join(repoRoot, rel)` 拼出，`repoRoot` 来自会话 cwd 或 worktree 路径。

**影响**：启用 tower 会让每个 worker/reviewer 在 `~/.kimi-code` 下多出各自的 `wire.jsonl` 与元数据条目，占用随代理数量增长。这些是正常会话记录，可用会话管理命令或手工清理，但属于引擎数据，不是 tower 的清理范围（`tower.teardown` 只动 worktree，不动 home）。

---

## 第五节 怎么开、怎么关、怎么退

### 5.1 怎么开

**第一步：确认当前不在 tower 模式。** 输入 `/tower status`，使用者在 TUI 看到的第一行是 `tower 模式:关闭` 或 `tower 状态——开启`（`apps/kimi-code/src/tui/commands/tower.ts` 的 `handleTowerCommand` 调 `session.getTowerStatus()`；引擎侧渲染在 `sandbox/ops/statusReader.ts` 的 `readTowerStatusSummary`）。也可以看终端底部状态栏：`state.towerMode` 为真时显示 `tower`（`apps/kimi-code/src/tui/components/chrome/footer.ts`）。

**第二步：打开实验开关。** 三选一：

- 长期启用：在 `~/.kimi-code/config.toml` 的 `[experimental.cli]`（CLI/Web/RC）或 `[experimental.desktop]`（桌面端）下加一行 `tower = true`。schema 是布尔记录，节名见 `packages/agent-core-v2/src/app/flag/flag.ts`。
- 只在本次进程启用：启动命令前加环境变量，`KIMI_CODE_EXPERIMENTAL_TOWER=1 kimi`。
- 在 `/lab` 界面启用 Tower mode 并应用修改。

**第三步：重启进程。** tower 的工具与 worker profile 只在构造 `TowerFeature` 时装配（`features/tower/towerFeature.ts`，开关检查在构造函数）。运行中改配置不会让工具出现。上游文档 `docs/zh/guides/tower.md` 也这么写。

**第四步：进入模式。** 在 TUI 输入 `/tower on`。要指定 base 分支就用 `/tower <base>`。**base 必须是本地分支**：`assertLocalBaseBranch` 用 `git show-ref --verify --quiet refs/heads/<name>` 校验，remote-tracking ref 与 tag 都会被拒绝。`/tower` 命令的注册在 `apps/kimi-code/src/tui/commands/registry.ts`（`experimentalFlag: 'tower'`），分发在 `dispatch.ts`。

**第五步：验证生效。** 再发一次 `/tower status`。进入成功后摘要第一行是 `tower 状态——开启`，并显示 base、mission、roster、review gate、inbox、并发与近期活动。如果工具未装配，`enter` 返回 `feature-not-assembled`，TUI 提示需要重启。

**第六步（可选）：让主代理初始化工作区。** `/tower on` 本身只做采纳与模式标记，不创建 `.tower/`。真正创建目录、写 `state.json`、写 `MISSIONS.md`、写 `activity.log` 的是 `tower.init`（`TowerExec` 脚本内调用；实现为 `protocol/store.ts` 的 `init`），它要求模式已激活。顺序是：`/tower on`，然后在对话里让主代理调用 `tower.init()`（或等它按注入的提醒自己调）。

### 5.2 怎么关

**只关模式、不清理**：`/tower off`。它做四件事：清 agent 状态里的 tower 标记（`lastPublished = false`、`dropInboxWake()`）、发 `TowerModeExit` 事件、把 state.json 里的 `sessionId` 清空（`store.release`）、释放所有权（`releaseTowerOwnership`）。它**不停止**后台还在跑的 worker/reviewer，**不删除** `.tower/`、分支、worktree（上游文档 `docs/zh/guides/tower.md` 的表格第一行同上）。

**本版订正**：2026-11-29 版说退出时「注销 12 个工具注册」，该动作已不存在。现在 `TowerExec` 一直注册，模式未激活时它拒绝调用（`sandbox/execTool.ts` 的 `run` 先检查 `this.tower.isActive`；`towerService.ts` 的前置检查也会对旧工具名与开关关闭状态给出拒绝）。

**要真正关掉实验开关**：把 `config.toml` 的 `tower = true` 删掉或改成 `false`，然后重启进程。开关关闭时，引擎会对塔工具的调用直接 veto，报 `tower 实验未启用——tower 工具无效。先重新启用该实验(刚打开时需要重启),再驱动 tower 协议`（`features/tower/towerService.ts`）。工具仍挂在注册表里但调用会失败；要彻底从工具列表消失仍需重启。

**模式互斥也会替你关**：进入 Plan 或 swarm 会触发 tower 退出，退出原因是 `mode-mutex`。实现在 `agent/modeMutex/modeMutexService.ts` 的 `beforePlanEnter()` 与 `beforeSwarmEnter()`，二者皆在 tower 生效时调 `tower.exit('mode-mutex')`。

### 5.3 怎么退（清理工作区）

**第一步：先看要删什么。** `tower.teardown` 支持 `dry_run`（`sandbox/ops/workspace.ts` 的 `TowerTeardownOp`；实现为 `protocol/store.ts` 的 `teardown`），只打印「会删/会留」清单，不改磁盘。建议先跑这一遍。

**第二步：执行清理。** 在对话里让主代理调 `tower.teardown()`，或直接用 `/tower teardown`。后者不是直接执行，而是往会话里发一句固定提示词 `TOWER_TEARDOWN_PROMPT`（`apps/kimi-code/src/tui/commands/tower.ts`；常量在 `apps/kimi-code/src/tui/constant/kimi-tui.ts`），由主代理去调工具。

清理规则（`protocol/store.ts` 的 `teardown`）：

- 有活 agent 的 worktree 永远保留，`force` 也不能覆盖。
- 被 `exclude` 点名的保留。
- 有未提交改动且没给 `force` 的保留。
- git 已经不知道的 worktree 报「已移除」。
- 其余执行 `git worktree remove --force <path>`。

**第三步：退出模式。** `/tower off`。teardown 不会退出模式（`tower.teardown` 的结果文案明确写「tower 模式保持开启」）。

**第四步（可选）：手工清理 `.tower/`。** teardown 明确保留 `.tower/comms/` 作为审计记录。确实不要这些记录时需自己删：

- 删 `.tower/comms/` 会丢掉 state.json、inbox、findings、reviews、MISSIONS.md、activity.log，历史不可恢复（`protocol/store.ts` 的 `stateMissingError` 描述了这个后果）。
- 删整个 `.tower/` 前必须先把 worktree 处理掉：worktree 的 `.git` 文件指向主仓库的 `.git/worktrees/<name>`，直接删目录会留下悬空的 worktree 管理记录，需要再跑 `git worktree prune`（**建议**，非源码保证）。
- tower 没有提供「删分支」的工具。mission 分支 `feat/<slug>` 要删得自己 `git branch -D`（**建议**）。这是本节唯一会不可逆地丢代码的步骤。

**可能丢数据的步骤（明确列出）**：

| 步骤 | 会丢什么 | 怎么避免 |
|---|---|---|
| `tower.teardown` 带 `force=true` | worktree 里未提交的改动 | 先不带 force 跑一次，看报告里哪些被保留 |
| 手工 `rm -rf .tower/comms` | 全部协议历史（mission、roster、review、activity log） | 先复制该目录做备份 |
| 手工 `git branch -D feat/<slug>` | 该分支上未合并的提交 | 先确认 mission 已 merged，或分支内容已合入 |
| `/tower <新 base>` 或 `tower.init base=<新分支>` | 不丢数据，但旧 mission 全部变成 stale，要逐个 rebase 才能合并 | 切 base 前先合并完现有 mission |

---

## 第六节 未验证项与缺口

1. **0802 hook 脚本本身拦什么、不拦什么。**
   - 问题：0802 的 `.kimi-code/hooks/01-bash-guard.sh` 与判定层脚本具体拦哪些命令、按什么判、对 worktree 绝对路径如何解析。
   - 已做的：确认了 `~/.kimi-code/config.toml` 的 `[hooks]` 注册（该文件在仓库外，行号需自行重取；字段 event、matcher、command、timeout），确认了引擎侧读取 `[hooks]` 的位置与触发点，确认了 hook 收到的 cwd 来自 `await this.hookCwd()`（会话级有效工作目录）。
   - 为什么没查清：该脚本属仓库外文件，本文核对未读。
   - 还缺什么：读 0802 的 `01-bash-guard.sh` 与 `bash-analyzer.mjs`，或按 0802 仓《知识文档使用指南》第 3.10 节的做法实跑一条应被拦的命令看拦截文本。
2. **deny 规则相对 auto 批准的运行时先后。**
   - 问题：规则进入 `IAgentPermissionRulesService.rules` 后，`UserConfiguredDeny` 是否真的先于 `AutoModeApprove` 生效，尤其对 tower 的 auto 模式 worker。
   - 已做的：读了 `permissionRules/configSection.ts` 的 schema 与读取函数，读了 `permissionRulesService.ts` 的 `rules` getter 三路合并，读了 `permissionPolicy/policies/user-configured-deny.ts`，读了 `permissionPolicyService.ts` 的策略构造顺序与 `evaluate` 逐个评估逻辑。
   - 为什么没查清：源码顺序可读，但缺少一次真实会话的执行记录；仓库内没有测试覆盖这条顺序。
   - 还缺什么：一次真实会话里查 wire 记录有没有 `permission.rules.add` 事件与对应 deny 命中，或在隔离环境跑一次并观察 `/permissions` 输出。
3. **hook 对 worker worktree 路径的覆盖程度。**
   - 问题：worker 的命令里带 worktree 绝对路径（任务书要求如此），但 hook 的 cwd 来自 `hookCwd()`，即 `ISessionMetadata.effectiveCwd`，是会话级工作目录而非工具参数里的 `cwd`。0802 hook 若按 cwd 判断路径归属，可能把 worktree 里的操作当成主 checkout 之外的操作。
   - 已做的：读了 `runPreToolUse` 的入参与 worker 任务书里关于 cwd 的原文。
   - 为什么没查清：hook 脚本未读。
   - 还缺什么：读 hook 脚本，或实跑一条 `cd <worktree> && rm ...` 看是否被拦。
4. **tower 运行时的真实行为。**
   - 问题：本文所有「实际发生什么」的描述都来自源码静态阅读，没有一次真实运行对照。
   - 已做的：按任务书禁止真开 tower；只做只读 git 查询与源码阅读。
   - 为什么没查清：开启 tower 会写 `.tower/`、建分支、建 worktree，属于需要使用者授权的写操作。
   - 还缺什么：在一次性仓库里跑一次完整流程，把 `git status`、`git log --graph`、`.tower/comms/activity.log`、`/tower status` 输出拿出来与这份对照。
5. **worker profile 里 `WaitFor`、`mcp__*` 的实际可用性。**
   - 问题：`TOWER_WORKER_TOOLS` 列了 `WaitFor`、`mcp__*`，但这些工具是否真的对 worker 渲染，取决于对应 flag 与 MCP 配置，本文没有逐项验证。`NotifyUser` 不在当前 worker 工具清单中（2026-11-29 版列过，本版订正）。
   - 已做的：读了 `workerProfile.ts` 的完整列表与 `towerFeature.ts` 的 profile 注册点。
   - 为什么没查清：这些工具的可用性由其他 feature/flag 决定，逐项追下去超出本任务范围，且没有运行时快照可对照。
   - 还缺什么：一次 worker 的 tools 列表快照。引擎会把每个工具与 `active` 状态列出来，可作为取证点。
6. **`tower.merge` 在「分支在合并期间前进」时的最终落点。**
   - 问题：源码有 `advanced` / `noop` 两条分支，只在并发写同一分支时触发。本文没有构造这种并发场景。
   - 已做的：读了两条分支的判定条件与返回结果。
   - 为什么没查清：需要真实并发或注入时钟，静态分析不能替代。
   - 还缺什么：一份并发合并的实测记录，或读 `packages/agent-core-v2/test/features/tower/` 下对应用例。
7. **状态锁在多进程下的行为。**
   - 问题：`state.json` 的锁用 `open(..., 'wx')` 加 pid 存活探测（`protocol/store.ts` 的 `tryAcquireStateLock`、`stateLockHolderIsDead`），锁清理用 `readDeadStateLockHolder` 加 `rm`。多个 CLI 进程同时操作同一仓库时是否出现活锁或误清，本文没有实测。**上游尚未合入的 `#6102` 已经把回收改为 `.reap` 独占占位串行化；本线当前仍是旧形态。**
   - 已做的：读完整套锁实现（`protocol/store.ts` 的 `withProtocolLock`、`reapStaleStateLock`、`releaseStateLock`）。
   - 为什么没查清：需要多进程实测。
   - 还缺什么：两个进程同时调 `tower.status` / `tower.send` 的实测日志。
8. **历史记录与实测不一致的地方（已核清，列在此处与「未验证」区分）。**
   - 2026-11-29 版写「13 个 Tower 工具」。上游 `#5722` 之后，模型可见工具只剩 `TowerExec` 一个；旧名仅作为沙箱内部 Op 名存在。以本版为准。
   - 已核对一致的两条：worker/reviewer 权限是 Never Ask（上游文档对 `setMode('auto')` 与 TUI 权限名）；worker 没有 `Agent` 工具（上游文档对 `TOWER_WORKER_TOOLS`）。
   - 模型绑定：reviewer 与 worker 的默认模型继承规则由 `sandbox/ops/spawn.ts` 的 `resolveSpawnBinding` 决定，与上游文档 `docs/zh/guides/tower.md` 的写法一致。
   - 2026-12-09 复核新增：`tower.review` 的 `reviewed_tip` 绑定、`tower.rebase` 在 reviewer 评审期间的拒绝、`tower.complete` 的 inbox 未读拒绝，均与当前源码一致；对应上游变动来自 `#6033`（已进入 HEAD）。

---

## 第七节 注入时机与上下文成本

本节取数口径：工作区文件，核对时刻 2026-12-09。

### 7.1 三份提醒与注入频率

**结论：既不是「进入模式时只渲染一次」，也不是「每一轮都渲染全文」。它走 reminder 注入通道，在每个 step 开始时求值，按对话历史算出三种变体之一（full、sparse、不注入），只在满足条件时把文本追加成一条 injected user message。**

1. **导入点。** `features/tower/injection/towerModeInjection.ts` 用 `?raw` 把三个 md 导入成字符串常量：`TOWER_MODE_EXIT_REMINDER`、`TOWER_MODE_FULL_REMINDER`、`TOWER_MODE_SPARSE_REMINDER`。全文没有变量插值，渲染时也不做替换，返回的就是文件原文（`features/reminder/systemReminder.ts` 的 `wrapSystemReminder` 只是外面包一层 `<system-reminder>` 标签）。
2. **注册点。** 同一个文件的 `TowerModeInjection` 构造函数调 `injector.register(TOWER_MODE_INJECTION_VARIANT, provider)`，variant 常量是 `'tower_mode'`，退出标记 `'exit'`。
3. **provider 的判定。** provider 收到的上下文含 `injectedPositions`、`lastInjectedAt`、`lastDisclosure`。判定顺序是：`!this.tower.isActive` 时只在「曾经注入过且最后一条不是 exit」的条件下返回退出提醒；开关关闭直接返回 undefined；历史里没有 tower_mode 注入或最后一条是 exit 时返回 full；否则按 `towerModeReminderVariant` 选 full、sparse 或 undefined。
4. **变体算法。** `towerModeReminderVariant` 从最后一次注入之后遍历消息：遇到 assistant 计数加一；遇到非注入来源的 user 且已至少有一个 assistant 就返回 full；assistant 轮数达到 `TOWER_MODE_FULL_REFRESH_TURNS`（40）返回 full；达到 `TOWER_MODE_DEDUP_MIN_TURNS`（20）返回 sparse；否则返回 null 即不注入。**这两个值是本线定制**：上游默认是 2 与 5，本线为压降注入频率改成 20 与 40（`ECR-2611-022`）。
5. **注入调用方。** `reminderService.ts` 的 `reconcileAroundStep` 挂在 `loop.hooks.onWillBeginStep` 上，优先于 `full-compaction`，每个 step 求值一次。
6. **消息类型。** `injectEntry` 调到 `appendResult`，对字符串内容执行 `appendContext(runtime, { role: 'user', content: [{ type: 'text', text: wrapSystemReminder(resolved) }], origin })`，`origin.kind === 'injection'`。所以它进的是 agent 的 context memory，作为一条 user 消息，随后按正常请求发给模型。

**逐问回答：**

- **一次还是每轮：** 每个 step 都会求值，但只有满足 `towerModeReminderVariant` 条件时才真的追加一条消息；同一轮里如果前一个 step 已经注入了 full，下一步时 `assistantTurnsSince` 还是 0，返回 null，不追加。所以实际频率受「assistant 轮数 ≥ 20 出 sparse、≥ 40 出 full、出现新的非注入 user 消息出 full」控制，不是逐 step 重复。
- **注入给谁：** `TowerModeInjection` 在 `AgentTowerService` 构造函数里创建，而 `AgentTowerService` 注册在 Agent 作用域（每个 agent 一份）。但 `tower.isActive` 要求 `agentCtx.agentId === 'main'`，worker 的 agentId 不是 main，所以**只有主会话那一个 agent 会注入**；worker 与 reviewer 不注入。
- **开了开关但从不进 tower 模式，文本会不会进请求：** 不会。`tower.isActive` 的四项前提是「agentId 为 main」「开关打开」「feature 已装配」加 `agentState.get(towerKey)`；`towerKey` 只由 `TowerModeEnter` 事件置 true，而 `TowerModeEnter` 只在 `/tower on` 那条路径上 dispatch。没有进过 tower 模式，就没有注入。

### 7.2 上下文成本

实测字节（`wc -c` 与按 `wrapSystemReminder` 的 strip + 34 字节包裹重算）：

| 文本 | 文件字节 | 注入后字节（含 `<system-reminder>` 包裹） |
|---|---|---|
| `injection/tower-mode-full-reminder.md` | 7479 | 约 7512 |
| `injection/tower-mode-sparse-reminder.md` | 393 | 约 426 |
| `injection/tower-mode-exit-reminder.md` | 322 | 约 355 |

- **只注入一次的情形不成立**，所以不按「每次会话多多少字节」算；按实测节奏算：进入模式后的第一个 step 注入 full（约 7.5KB），之后每个 assistant 轮次累积到 20 时插一次 sparse（约 0.4KB），累积到 40 时再插一次 full，遇到新的用户消息又插一次 full。
- **工具描述成本**：模型侧只有 `TowerExec` 一个工具。主 agent 的描述 `sandbox/exec.md` 为 10228 字节；worker 的描述 `sandbox/worker-exec.md` 为 5647 字节；worker/reviewer 的系统提示词叠加 `tower-worker-overlay.md`（1625 字节）。旧版「12 个工具以 `deferred` 注册、需要 `select_tools` 加载」的机制已不存在（本版第十二节订正）。

---

## 第八节 消息路由与控制权

本节取数口径：工作区文件，核对时刻 2026-12-09。

### 8.1 用户能不能直接给某个 worker 发消息

**结论：TUI 没有「选择某个塔 worker 并直接对话」的入口。** TUI 命令层对 agent 的唯一寻址点在 `/btw`：它调 `session.startBtw()` 拿到一个 fork 出来的子 agent id，再交给 `host.btwPanelController.open(agentId, prompt, ...)`；而 `/btw` 的分叉对象是主代理。塔的 worker 名字与 agent id 只存在于 `.tower/comms/state.json` 的 roster，TUI 不读这份 roster 做寻址。

**转达机制在引擎侧，只能由主代理或持有 agent id 的一方发起。** 三条路径：

1. `tower.send`：`sandbox/ops/messaging.ts` 的 `TowerSendOp` 解析调用者名字后调 `store.sendDetailed`，写入 `.tower/comms/inbox/` 一条 md。收件人必须是 roster 里的名字或 `tower`/`all`，不能发给自己。
2. 投递时的 steer：`sendDetailed` 返回后，`deliverTowerMessage` 若收件人不是 `tower`/`all` 且对方 handle 处于 running，用 `loop.notify(...)` 插一条 `[tower inbox] new message from ...` 的 injected user message 进对方当前 turn（variant 是 `'tower_inbox_steer'`）。对方不在 running 时只在返回值里附提示：消息留在 inbox，需用 `Agent(resume="<agentId>", run_in_background=true, prompt="...")` 送达。
3. `Agent(resume=...)`：`towerService.ts` 在 `Agent` 工具的前置检查里加了限制——分支被 merge/rebase 租用时拒绝、后台任务工具不可用时允许前台、否则要求 `run_in_background=true`。

所以「用户给 worker 发消息」的实际形态是：用户在对话里要求主代理转达，或用户自己用 `Agent(resume=...)`（前提是知道 agent id，而它只在 `tower.status()` 输出与 roster 里可见）。

### 8.2 worker 之间能不能直接通信

**结论：能用 `tower.send` 直连，但消息只能落进对方 inbox 或 steer 进对方 turn，不能双向对话；同时存在只读旁路。**

1. `tower.send` 的合法调用者不限于主代理：`TowerSendOp` 用 `store.resolveMessagingCaller` 解析当前 agent id 对应名字，worker 与 reviewer 都在 roster 里，所以它们都是合法调用者。
2. 收件人可以是另一个 worker：`sendDetailed` 只要求名字在 roster 中，未限制「发送者必须是 tower」。所以 worker A 可以直接 `tower.send({ to: "worker-b", ... })`。
3. 单条消息可见性：`inboxItemVisibleTo` 让 `to === callerName` 或 `to === 'broadcast'` 的条目对调用者可见；`callerName === 'tower'` 时全可见。A 发给 B 的消息 C 读不到。
4. 旁路：`.tower/comms/` 是普通目录，任何 agent 都能用 `Read`/`Grep` 直接读里面的 `state.json`、`inbox/*.md`、`reviews/*.md`。塔的 shell 守卫只拦 `rm`、`git clean`、`git reset` 三类，读文件不经过它。协议层不禁止读，只禁止手写（`tower-mode-full-reminder.md` 写明「协议产物……请勿手动建立或修改」）。所以 A 直接读 B 的 inbox 文件在技术上可行，只是绕过了 ack 语义。

### 8.3 主会话怎么得知 worker 完成，日志落在哪，看到的是摘要还是全文

**完成事件是「通知型 user 消息」，不是轮询。** 链条：

1. worker 调 `tower.complete({ report })`，`store.complete` 校验后把 mission 标 completed 并写出通知（build 是 `review-request`、survey 是 `survey-summary`、artifact 是 `acceptance-request`）。
2. 通知投递：`TowerCompleteOp` 调 `deliverTowerMessage`；收件人为 `tower` 时走 `sessionBus.publish(new TowerInboxSent(...))`。
3. 主代理订阅：`towerService.ts` 订阅 `TowerInboxSent`，`onTowerInboxSent` 压进 wake 队列，`scheduleInboxWake` 在 microtask 里跑 `flushInboxWake`。
4. `flushInboxWake` 用 `renderInboxWake` 拼文本：首行是 `N 条新的 tower 收件箱信息 —— M 条引用,省略 K 条。用 tower.inbox.list()/tower.inbox.ack() 阅读并转交;本次通知不代表已确认它们`，随后每条给一行 `- <from>: "<subject>" (messageId=..., file=..., sentAt=..., mission=...)`，再追加 `renderInboxWakeDigests` 的合并检查摘要（每 mission 一行「gate=就绪」或「gate=被拒 理由=...」）。最后 `loop.notify({ message: { role: 'user', ... origin: { kind: 'injection', variant: 'tower_inbox' } } })`。本线已中文化，不再是英文 `N new tower inbox messages`。
5. 用户在主代理处理 wake turn 时输入新消息会取消该 turn，并把批次重新排队。

**唤醒节奏与冷却**：`TOWER_AUTO_WAKE_LIMIT = 8`，连续 8 个无进展的唤醒回合后自动唤醒进入冷却（`TOWER_AUTO_WAKE_COOLDOWN_MS = 5 分钟`），冷却后若仍有未读收件箱或待发批次则自动重试；任何使用者消息或推进动作（`plan`/`spawn`/`merge`/`rebase`/`teardown`/`send`/`review`/`finding`/带补丁的 `mission`）会重置计数。这个「冷却重试 + 未读收件箱存活检查」来自上游 `#6033`，已进入 HEAD。

**免轮询兜底**：`reconcileWatch` 每 60 秒扫描一次（`TOWER_RECONCILE_TICK_MS`）。当前 HEAD 只处理「未死亡但空闲、未完成 / 未评审」的 agent，产出 `ended-without-complete` / `ended-without-review` 唤醒项；**异常死亡的即时唤醒是上游 `#6131` 新增的，尚未合入本线**。当前 HEAD 的死亡只被 `recordTowerAgentDeath` 记入 roster 与 `activity.log`，由 `tower.status()` 的 `deathWarnings` 展示，下一次 reconcile 扫描不会因死亡本身产生唤醒。

**主代理看到的是引用摘要加合并检查摘要，不是消息全文。** 全文要它自己调 `tower.inbox.list()` 读（返回 `file`、`from`、`to`、`subject`、`sent_at`、`scope`、`action` 与 `body`），读的同时 `ackInbox` 把已读 id 写进 state。

**日志与工具调用记录落在两处，不是一处。**

- 每个 agent 自己的 `wire.jsonl`：`WireService.pathFor` 返回 `this.storage.pathFor(this.wireScope, AGENT_WIRE_RECORD_KEY)`，`AGENT_WIRE_RECORD_KEY = 'wire.jsonl'`，`FileStorageService.pathFor` 是 `join(baseDir, scope, key)`。worker/reviewer 各是独立 agent，各有自己的 wire 记录，含该 agent 的全部请求与工具调用。
- tower 协议自己的 `activity.log`：`appendLog` 把协议动作追加成一行 `ISO时间 actor action key=value... ref=<相对路径>`。典型动作名：`init`、`plan`、`spawn`、`inbox.send`、`review.write`、`mission.update`、`merge`、`worktree.keep`、`worktree.remove`、`died`、`revived`。

**主代理看不到全量日志：** `tower.status()` 只回最近 10 行（`RECENT_LOG_LINES = 10`），在摘要里渲染成「最近活动」段。要看更多得自己读 `activity.log`，或读某个 worker 的 `wire.jsonl`（目录在 `~/.kimi-code` 下，见 4.5）。

---

## 第九节 把 tower 的 git 调用接入 0802 hook 的工程量

本节取数口径：工作区文件，核对时刻 2026-12-09。

### 9.1 `protocol/git.ts` 里有多少个 git 调用点

`features/tower/protocol/git.ts` 共 296 行。真实子进程起点只有 1 个：`import { execFile } from 'node:child_process'` 与 `const child = execFile(`。按三层逐层数：

**第一层，`execFile` 1 处，参数形态为 `execFile('git', [...args], { cwd, timeout, maxBuffer, env }, callback)`。** 它是唯一真正起进程的地方，所以最小改法只需改这一处。

**第二层，包装函数 3 个：** `git`（返回 `stdout.trimEnd()`）、`tryGit`（`git` 的 catch 包装，失败返回 null）、`gitCommit`（identity-unknown 重试包装）。

**第三层，包装函数的调用表达式约 45 处**（脚本统计，含定义行时：`git(` 37、`tryGit(` 8、`gitCommit(` 3；扣除定义行后约 45 处）：

- `git(` 约 31 处：`git.ts` 21、`baseWip.ts` 8、`store.ts` 7（2026-11-29 版 store 为 12 处，减少的 5 处来自锁回收不再使用 git 副引用）。
- `tryGit(` 约 7 处：`git.ts` 3、`store.ts` 4。
- `gitCommit(` 2 处。

覆盖的子命令：`rev-parse`、`status`、`merge`（含 `--abort`）、`worktree add` / `worktree remove`、`commit`、`add`、`show-ref`、`init`、`checkout`、`merge-base`、`diff`、`rev-list`、`read-tree`、`write-tree`、`commit-tree`、`cat-file`。

### 9.2 参数构造方式

全部是数组参数，不是拼字符串。`git` 的签名是 `git(cwd: string, args: readonly string[], options: GitOptions = {})`，`execFile` 收到的是 `[...args]`。有几处把变量插进数组元素，例如 `refs/heads/${branch}`、`worktree add path -b branch base`、`paths.slice(...)` 展开、`['cat-file', '-t', `${completionTip}:${path}`]`。这些都是数组元素级插值，没有 shell 参与。

对 hook 接入的意义：0802 的判定层 `bash-analyzer.mjs` 吃的是 bash 命令文本、用 tree-sitter-bash 建语法树。tower 这里是 argv 数组，没有 shell 层。要复用 0802 判定，必须先把 argv 还原成命令文本，或把判定层的匹配逻辑从语法树降到 argv 匹配。

### 9.3 最小改法

**方案 A（改动最小）：在 `git()` 内部加前置检查回调，把 argv 还原成命令文本后交给判定函数。**

- 改动 1：`GitOptions` 增加可选字段（检查函数、或直接注入的检查结果）。
- 改动 2：在 `git()` 的 `return new Promise(...)` 之前插入检查：拼出 `git <args.join(' ')>` 文本（转义规则需处理空格与引号；拼出来只用于判定，不用于执行），调用注入的检查函数，返回拒绝理由就抛 `GitError`。
- 改动 3：给 `TowerStore` 或 `AgentTowerService` 增加注入点；不注入则行为不变。
- 覆盖范围：`baseWip.ts` 与 `store.ts` 的 `git` 调用都经过 `git()`，`tryGit` 是 `git` 的 catch 包装，所以改 `git()` 一处即覆盖全部约 45 处调用表达式。

**方案 B（真正复用 0802 判定层外壳）：在 `git()` 内起 `01-bash-guard.sh` 子进程。**

- 改动：`git()` 内先以 payload JSON 调 0802 外壳（stdin 为 JSON，退出码 2 阻止，stderr 写回理由；该脚本在仓库外，行号需按当次环境重取），再执行真正的 git。
- 代价一：每次 git 调用多一个进程。0802 自己的基线是 sh 端到端放行 54 毫秒、拦截 62 毫秒。一个 merge 序列里至少 6 次 git 调用，额外开销 300 毫秒以上。
- 代价二：外壳需要 `hook_event_name`、`tool_name`、`session_id` 等 payload 字段，tower 侧没有 tool_name 与 tool_call，需伪造；伪造会让 0802 的拦截日志失真。

**方案 C（改判定层）：把 `bash-analyzer.mjs` 的规则层抽成接受 argv 的纯函数，tower 侧 import 后调用。** 长期最干净，但要把判定从「语法树 + 规则表」解耦出 argv 层，工作量远大于 A/B。

### 9.4 风险

1. **同步/异步。** `git()` 的 `return new Promise(...)` 之前的检查必须是同步或先 `await` 完再进 Promise；若在 Promise 内部插 `await` 检查，异常会吞在 Promise 里。方案 A 把检查放在 Promise 之前即可。
2. **错误传播。** 现有失败统一走 `GitError`，`runTowerTool` 只把 `TowerProtocolError` 与 `GitError` 转成工具返回值，其他异常直接抛给工具执行器。所以检查拒绝必须抛 `GitError`，否则被当成内部 bug。
3. **tower 对 git 失败的既有处理会误判拒绝为失败。** `mergeNoFf` 的 catch 先看 `MERGE_HEAD` 是否还在，在则 `merge --abort` 并做三项校验；`rebaseMission` 对失败做 `rebase --abort` 与恢复校验。**若拦截发生在 merge/rebase 真正执行之前，`mergeNoFf` 会进入「检查 MERGE_HEAD」分支，在本来没有 MERGE_HEAD 的情况下走一次 abort 探测**；用户看到的可能是「需恢复」类错误而不是「被 hook 拒绝」。
   - 缓解：拒绝用独立错误类型或独立 stderr 前缀，让 `mergeNoFf` 与 `rebaseMission` 的 catch 先识别「这是拒绝」并原样返回，不进入 abort 路径。
4. **`tryGit` 会把拒绝静默成 null。** `tryGit` 吞一切异常并返回 null。若拦截抛 `GitError`，`tryGit` 会返回 null，把「被 hook 拒绝」降级成「git 不可用」，`store.ts` 的 unborn 回退与 HEAD 探测都会因此走错分支。
   - 缓解：`tryGit` 需区分拒绝并重抛，或拒绝用独立类型且 `tryGit` 不吞它。
5. **租约与并发。** merge/rebase 在 `withBranchLease` 里，一次租约内连续多次调 git；拦截失败时租约正常释放（`finally`），不会死锁，但方案 B 的子进程开销会拉长租约。

### 9.5 工程量评估

- 方案 A：`git.ts` 约 4 处改动（`GitOptions` 字段、检查调用、错误类型、`tryGit` 透传），加注入点 2 处，加 `mergeNoFf`/`rebaseMission` 的拒绝识别 2 处；5 个文件、约 60 至 90 行，含测试。
- 方案 B：在 A 之上加子进程编码与 payload 构造，约 120 至 180 行，且每次 git 调用多一个进程。
- 方案 C：不可估算，取决于 0802 规则表能否在 argv 层重放。

---

## 第十节 TowerExec 的 tower.* API 清单

本节取数口径：工作区文件，核对时刻 2026-12-09。每条给出三件事：调用者限制、前置条件、产物。工具描述原文见 `sandbox/exec.md`（主 agent）与 `sandbox/worker-exec.md`（worker）。

### 10.1 工具形态与预算

**已验证事实：模型侧只有 `TowerExec` 一个工具。** 输入为 `code`（一段带顶层 `await` 的 JavaScript，1 至 64000 字符）与可选的 `timeout_ms`（1000 至 120000）。执行环境是 Node `vm` 上下文：不可用文件系统、`process`、`require`、`fetch`、`eval`，也不可用 `sleep(ms)` 以外的定时器；`codeGeneration` 的 strings 与 wasm 均关闭。沙箱内把各 `tower.*` 方法挂到 `globalThis.tower`，每次调用经 `hostDispatch` 进入真实实现。

预算：

- 每次运行最多 64 次 `tower.*` 调用（`MAX_TOWER_EXEC_OPS`）。
- 输出最多 500 行 / 12000 字符（`TOWER_EXEC_MAX_STDOUT_LINES`、`TOWER_EXEC_MAX_OUTPUT_CHARS`）。
- 脚本预算默认 60 秒，`timeout_ms` 最长 120 秒（`TOWER_EXEC_DEFAULT_TIMEOUT_MS`、`TOWER_EXEC_MAX_TIMEOUT_MS`）；宿主侧 `tower.*` I/O 不占脚本预算（调用期间计时暂停）。
- `sleep(ms)` 单次最多 5000 毫秒，两次塔动作之间累计最多 15000 毫秒；超限会以「不应轮询后台 agent」的理由中止脚本。
- 只读方法在同一方法上连续调用超过 4 次会触发轮询提示。

动作返回值统一为 `{ ok: boolean, output: string, fields, detached?: boolean }`；操作被拒绝时 `ok: false`，读取失败、参数非法与预算/超时错误抛出。取消或中断时，所有在途的 detached 任务会被 `stop(reason)`。

### 10.2 读取 API（不产生收件箱确认副作用）

主 agent 可用 6 个读取方法；worker 可用 4 个（`status`、`missions`、`inbox.list`、`inbox.ack`）。

| 方法 | 输入 | 返回 | 备注 |
|---|---|---|---|
| `tower.status(options?)` | `{ include_closed?: boolean }` | 状态视图 + `initialized`/`stateLost`/`active`/`caller`/`gate`/`deathWarnings`/`inbox`/`concurrency`/`recentActivity`；主 agent 另有 `autoWakes` | 未初始化时返回 `{ initialized: false, stateLost }` |
| `tower.missions(options?)` | `{ include_closed?: boolean }` | 状态视图 + `caller` | 默认只含未关闭任务 |
| `tower.gate(options?)` | `{ mission_id?: string }` | 单个或全部未关闭任务的合并检查 | 主 agent 专用 |
| `tower.worker.transcript(input)` | `{ agent_id, turns?, offset? }` | `{ agentId, name, kind, live, running, diedAt?, deathStatus?, deathReason?, totalTurns, offset, nextOffset?, turns }` | 主 agent 专用；只读，绝不唤醒目标 agent |
| `tower.inbox.list(options?)` | `{ limit?, include_read? }` | `Array<{ messageId, file, from, to, subject, body, sentAt, scope?, action? }>` | 默认未读；只窥视，不标记已读 |
| `tower.inbox.ack(input)` | `{ message_ids: string[] }` | `{ remaining }` | 主 agent确认后重置唤醒计数 |

状态视图字段：`{ base, mode: "branch" | "pr", recoveredAt?, missions, roster: { agents }, missionCounts, rosterCounts }`。默认 `missions` 只含未关闭任务，`roster.agents` 省略已关闭任务的历史死亡 agent；传 `{ include_closed: true }` 取完整历史。

### 10.3 动作 API

主 agent 可用 10 个动作；worker 可用 4 个（`review`、`send`、`finding`、`mission`）加 `complete`。

| 方法 | 调用者 | 输入 | 产物 |
|---|---|---|---|
| `tower.init` | 主 agent | `{ base? }` | `.tower/` 目录、`state.json`、`MISSIONS.md`、`activity.log`；已有状态时按 base 重锚并报告任务关系 |
| `tower.plan` | 主 agent | `{ missions: [{ title, scope, tasks?, context?, deps?, kind? }] }` | mission 数组、mission 文件、`MISSIONS.md`、`activity.log`；不建分支与工作树 |
| `tower.spawn` | 主 agent | `{ name, kind: "worker" \| "reviewer", model?, mission_id?, review_target?, instructions? }` | worktree、roster 条目、mission owner/status、`activity.log`；detached 返回 `{ detached: true, fields: { task: { agentId } } }` |
| `tower.merge` | 主 agent | `{ branch }` | 一次 `git merge --no-ff`；mission 置 merged；分支前进时返回 `advanced` |
| `tower.rebase` | 主 agent | `{ mission }` | worktree 内 `git rebase`；成功记 `lastRebase`；冲突标 blocked |
| `tower.teardown` | 主 agent | `{ force?, exclude?, dry_run? }` | 移除符合条件的 worktree；保留分支与 `.tower/comms/` |
| `tower.review` | 主 agent / worker / reviewer | `{ target, reviewed_tip?, status, merge, findings, checks?, decision, acceptance_tip? }` | `reviews/*.md`、通知、`activity.log`；非 clean 把 completed 退回 active |
| `tower.send` | 主 agent / worker | `{ to, subject, body, scope?, action?, consent_ref? }` | `inbox/*.md`、`activity.log`；对方 running 时 steer |
| `tower.finding` | 主 agent / worker | `{ type, title, severity?, summary, location?, details, suggested_fix }` | `findings/*.md`、`activity.log` |
| `tower.mission` | 主 agent / worker | `{ id, status?, note?, blocker?, clear_blockers?, task_done?, task_drop?, task_drop_reason?, scope? }` | mission 字段、mission 文件、`activity.log`；只传 `id` 为读取 |
| `tower.complete` | worker | `{ report, key_artifacts? }` | mission 置 completed、通知（review-request / acceptance-request / survey-summary）、`activity.log` |

### 10.4 逐 API 的前置条件（摘要）

- `tower.init`：主 agent；模式激活；工作区未被另一个活会话占有；base 不存在时建分支。非 git 目录会先 `git init` 并提交现有文件。
- `tower.plan`：主 agent；模式激活；标题 slug 只保留 ASCII 字母与数字，纯非 ASCII 标题压成 `item`；分支名不得与已有 mission 或游离本地分支冲突；scope 之间要可判定不重叠；范围不能覆盖整个仓库。
- `tower.spawn`：主 agent；模式激活；名字非空、无首尾空白、非保留名、未在 roster 注册；worker 必须带 `mission_id` 且 mission 存在、非终态，同一 mission 不允许第二个 live worker；reviewer 必须带 `review_target`；并发额度（自适应容量与 256 上限）。
- `tower.merge`：分支未被租用；mission gate 的全部条件（completed、无 open task、无 blocker、worker 空闲、依赖已合并、分支含当前 base、有 clean 且 merge=`merge` 的审查、改动在 scope 内、主 checkout 在记录的 base 上、冲突文件无未提交改动）；主 checkout 无 `MERGE_HEAD` 残留。
- `tower.rebase`：只有主 agent（tower）能调；mission 存在、开放、不是 survey；worker 可观测空闲；reviewer 不在该分支评审；分支存在；worktree 已注册、干净、无进行中的 rebase、检出的就是该分支、HEAD 等于分支 tip；base 已是祖先时返回 `up-to-date`。
- `tower.teardown`：主 agent；模式激活。逐 mission 处理 worktree：活 agent 保留、exclude 保留、脏且未 force 保留、其余 `git worktree remove --force`；不删 comms、不删分支、不退出模式。
- `tower.review`：调用者能解析成 roster 名字；`status` 必须是 `clean`/`p1-Nitems`/`p2-Nitems`；`merge` 必须是 `merge`/`fix-then-merge`/`hold`；同一 reviewer 的轮次上限 5；artifact 情形要求 `reviewer=tower` 且带 `acceptance_tip`；后台任务仍在运行时会拒绝 `clean`（上游 `#6033`，已进入 HEAD）。
- `tower.send`：调用者能解析；收件人在 roster 或为 `tower`/`all`；不能发给自己。
- `tower.finding`：调用者能解析成 roster 名字。
- `tower.mission`：mission 存在；写操作要求调用者拥有该 mission或调用者是 tower；`status=merged` 不能经此 API 写；merged/abandoned 终态不能被通用补丁重开。
- `tower.complete`：调用者必须是该 mission 的 worker；open task 全部 done 或 dropped；无 blocker；inbox 未读清零；build 分支必须有已提交 diff；artifact 分支另要求 `key_artifacts` 命中该 tip。

### 10.5 旧工具名映射与拒绝

`REMOVED_TOWER_TOOL_API` 把旧名映射到新写法：`TowerInit` → `tower.init(...)`、`TowerPlan` → `tower.plan(...)`、`TowerSpawn` → `tower.spawn(...)`、`TowerMerge` → `tower.merge(...)`、`TowerRebase` → `tower.rebase(...)`、`TowerTeardown` → `tower.teardown(...)`、`TowerComplete` → `tower.complete(...)`、`TowerSend` → `tower.send(...)`、`TowerInbox` → `tower.inbox.list()`、`TowerFinding` → `tower.finding(...)`、`TowerReview` → `tower.review(...)`、`TowerMission` → `tower.mission(...)`、`TowerStatus` → `tower.status()`。

旧名被调用时，`towerService.ts` 的前置检查拒绝并提示：「`<旧名>` 不再是工具——塔编排现在经 `TowerExec`（在脚本内调用 `<新写法>`）运行。已有 `.tower/` 工作区保留；请改用 `TowerExec`。」沙箱内部以 metadata 标记的调用不受影响。

### 10.6 审批与调用者限制

**已验证事实：** `TowerExec` 带 `approvalRule: this.name`，走权限策略链；沙箱内部操作经 `LegacyExecutableToolAdapter` 包装后由 `toolExecutor.executor.execute` 执行，仍走同一链。主 agent 专属动作在 `TowerExecTool` 的 `MAIN_ACTIONS` 与 `WORKER_ACTIONS` 分派时限定；worker 调用主 agent 专属方法会得到「unknown or disallowed tower api method」。主 agent 未开启塔模式时，`TowerExec` 直接返回 `TOWER_MODE_USER_ENABLED_ONLY`；worker 由 profile 判定，非 `tower-worker` 的 agent 调用会返回「only available to the tower main agent and tower workers」。

---

## 第十一节 artifact mission 机制

本节取数口径：工作区文件，核对时刻 2026-12-09。artifact 机制由上游 `#4427` 引入，当前结构未变。

### 11.1 三种 mission kind 的差别

`TowerMissionKind` 是 `'build' | 'survey' | 'artifact'`。`tower.plan` 的 `kind` 字段缺省是 build。三种的差别：

1. **scope 语义。** build 与 artifact 都占 scope，`assertScopesDisjoint` 跳过 survey。survey 的 scope 只是「调查范围」，不排斥别人的改动；worker 任务书写明 survey 的范围是「你调查的内容(只读;不预留范围)」。
2. **完成条件。** 三者都要 task 全 done/dropped、无 blocker、inbox 清零。分支检查分两种：survey 允许分支不存在，存在则必须零 diff；build 与 artifact 要求分支存在且有 diff。
3. **完成通知的类型。** 按 kind 选 subject：survey 用 `survey-summary`、artifact 用 `acceptance-request`、其余 build 用 `review-request`。
4. **合并门槛。** `evaluateMissionGate` 对 survey 直接放行（`changedFiles.length > 0` 则报 `read-only-survey`）；artifact 与 build 都走完整 gate，但 artifact 的每个拒绝文案都换成「要人工验收」的说法。
5. **审查语义。** build 需要独立 reviewer 的 clean 且 merge=`merge` 的审查；artifact 需要的是 **`reviewer=tower` 且带 `acceptance_tip` 的 clean+merge 记录**，独立 reviewer 的审查对它是「仅供参考」。`evaluateMissionGate` 明确：artifact 的最新审查如果 reviewer 不是 `tower` 或 mission 不匹配，报 `no-review`。

### 11.2 `key_artifacts` 字段的作用

- 输入：`tower.complete` 的可选数组 `key_artifacts`，描述原文「artifact 任务必填:关键交付物的已提交路径,用于验收。批准覆盖整个完成 tip,不只是这些路径」。
- 校验：`store.ts` 的 `completeLocked` 在 artifact 分支做四道检查。`key_artifacts` 非空；每个路径必须在该 tip 的已提交 diff 里；必须在 mission scope 内；必须是当前 tip 上的 blob（用 `tryGit(['cat-file','-t',`${completionTip}:${path}`])`）。build/survey 若传了非空 `key_artifacts` 直接拒绝。
- 落库：写入 `mission.keyArtifacts` 与 `mission.completionTip`（`updateMissionLocked` 里，artifact 且 completed 时写；否则在状态从非 completed 变为 completed 时清空）。
- 用途：给人看。`artifactAcceptanceReport` 把 key artifacts 列表、`完成 tip:<tip>` 与一句「批准覆盖本次提交验收的整个当前任务 tip,不只是这些关键产物」以及额外已提交文件件数拼进完成报告正文。
- 归一化：`normalizeArtifactPaths` 与 `sameArtifactPaths` 负责去重与比较，用于判断「是不是同一次完成」。

### 11.3 `acceptance_tip` 的绑定语义

- 输入：`tower.review` 的可选字段 `acceptance_tip`，描述「tower 记录产物验收时必填:最近一次 tower.complete 验收请求里显示的完成 tip」。
- 绑定规则：只有 `callerName === 'tower'` 且 mission 是 artifact 且 status=`clean`、merge=`merge` 时才进入绑定校验；此时 `mission.completionTip` 必须已记录（否则报「没有记录完成 tip」）；`acceptance_tip` 必须传；必须等于 `mission.completionTip`；被审查的 commit 也必须等于 `mission.completionTip`（防止「验收后分支又前进」）。
- 写入：审查记录文件的 frontmatter 不写 `acceptance_tip`；绑定体现在 `review.reviewedCommit` 与 `mission.completionTip` 相等，gate 侧再复查。
- 免审查的重基不适用于 artifact：`reviewBindingFor` 对 artifact 直接返回 `'stale-tip'`，即 `clean-rebase-waived` 只对 build 生效。

### 11.4 验收流程与 build 独立 review 流程的差别

| 维度 | build | artifact |
|---|---|---|
| 完成时的通知 | `review-request` | `acceptance-request` |
| 谁来判 | 独立 reviewer 子代理 | 人；由主代理以 `reviewer=tower` 记录 |
| 记录载体 | `reviews/` 下的普通 review | 同左，但必须带 `acceptance_tip` 且 `reviewer=tower` |
| 重基后能否免复审 | 能（`clean-rebase-waived`） | 不能（`stale-tip`） |
| 分支前进后 | 重新 review 即可 | 必须重跑 `tower.complete` 拿新 tip，再重新验收 |

用户侧的操作顺序（`tower-mode-full-reminder.md` 的原文提要）：主代理先把 key artifacts 与报告呈现给人、说明「批准覆盖整个 tip 而不只是这些文件」、提到额外提交文件件数，等人明确批准，再 `tower.review(status="clean", merge="merge", acceptance_tip=<该请求里的 completion tip>)`，然后 `tower.merge`。

---

## 第十二节 工具加载方式与剩余代价

本节取数口径：工作区文件，核对时刻 2026-12-09。

### 12.1 现状：只有一个 inline 工具

**本版订正：2026-11-29 版说「主代理的 12 个工具已经是 `deferred`，退出时注销」，该前提已不成立。** 当前事实：

- `TowerFeature` 在开关打开时只贡献 `TowerExec` 一个工具（`features/tower/towerFeature.ts` 的 `TOWER_TOOL_CONTRIBUTIONS`），并把它作为 `AgentToolContribution` 提供给主 agent 与 `tower-worker`（`when: isTowerHostAgent`）。
- `TowerExecTool` 在主 agent 与 worker 两个语境下分别使用 `exec.md` 与 `worker-exec.md` 作为描述；内部动作按 `MAIN_ACTIONS` / `WORKER_ACTIONS` 分派。
- 不存在 `registerTowerTools` / `unregisterTowerTools`，也不存在 `disclosure: 'deferred'` 的塔工具注册。退出模式只清状态与唤醒队列，工具本身仍注册，调用时由 `isActive` 拒绝。
- `tool-select` 机制仍在引擎内（`agent/toolSelect/toolSelectService.ts`），但塔侧不再依赖它：`TowerExec` 是单一 inline 工具，其描述随工具表进入请求，无需 `select_tools` 取回。

### 12.2 上下文代价

- 主 agent 的 `TowerExec` 描述为 `sandbox/exec.md`，10228 字节；worker 的描述为 `sandbox/worker-exec.md`，5647 字节；worker/reviewer 另有系统提示词叠加 `tower-worker-overlay.md`，1625 字节。
- 三个注入提醒的字节见 7.2：full 约 7.5KB、sparse 约 0.4KB、exit 约 0.35KB。注入按 20/40 轮节奏发生，不是逐轮重复。
- 旧的「12 个工具 schema 常驻 / deferred 剔除」成本模型不再适用。当前成本集中在：单一工具的较长描述（约 10KB）与三份注入提醒的周期性重复。

### 12.3 结论

- **已经落地的事实：** 模型侧只有一个 `TowerExec`，主/worker 两套描述；塔的全部能力经 `tower.*` API 提供；旧独立工具名作为内部 Op 名与拒绝映射保留。
- **仍然存在的约束：** 单一工具的描述较长，会随工具表进入请求；注入提醒按 20/40 轮节奏重复，长期塔会话的累计注入量随轮数增长。
- **不建议自行实现「按需装配」的新机制：** 单一工具已是最小入口，再拆成多个工具会回到 `#5722` 之前的旧形态，与上游方向相反。

---

## 附录：验证命令、文件全路径与复核记录

### 可执行复核命令清单

以下命令均在工作树根目录执行，只读，不改任何文件。

| 用途 | 命令 |
|---|---|
| 文档行数 | `wc -l docs/kimi-code-tower模式说明书.md` |
| 塔源码文件清单与行数 | `python3 /tmp/20261209-41-tower-inventory.py`（脚本按目录遍历，输出行数与字节数；或 `find packages/agent-core-v2/src/features/tower -type f`） |
| 模型可见工具数 | `grep -n "TOWER_TOOL_CONTRIBUTIONS" packages/agent-core-v2/src/features/tower/towerFeature.ts`（应只有一个 `TowerExec` 项） |
| 旧工具名映射 | `grep -n "REMOVED_TOWER_TOOL_API" packages/agent-core-v2/src/features/tower/tower.ts` |
| 开关常量 | `grep -n "TOWER_FLAG_ID\|TOWER_FLAG_ENV" packages/agent-core-v2/src/features/tower/tower.ts` |
| 注入频率常量 | `grep -n "TOWER_MODE_DEDUP_MIN_TURNS\|TOWER_MODE_FULL_REFRESH_TURNS" packages/agent-core-v2/src/features/tower/injection/towerModeInjection.ts`（应得 20、40） |
| 注入文件字节 | `wc -c packages/agent-core-v2/src/features/tower/injection/tower-mode-*.md` |
| 工具描述字节 | `wc -c packages/agent-core-v2/src/features/tower/sandbox/exec.md packages/agent-core-v2/src/features/tower/sandbox/worker-exec.md packages/agent-core-v2/src/features/tower/tower-worker-overlay.md` |
| 沙箱预算常量 | `grep -n "TOWER_EXEC_MAX\|TOWER_EXEC_DEFAULT_TIMEOUT" packages/agent-core-v2/src/features/tower/sandbox/sandbox.ts` |
| 每次运行操作上限 | `grep -n "MAX_TOWER_EXEC_OPS" packages/agent-core-v2/src/features/tower/sandbox/execTool.ts`（应得 64） |
| 动作分派表 | `grep -n "MAIN_ACTIONS\|WORKER_ACTIONS\|SHARED_ACTIONS" packages/agent-core-v2/src/features/tower/sandbox/execTool.ts` |
| 自动唤醒常量 | `grep -n "TOWER_AUTO_WAKE_LIMIT\|TOWER_AUTO_WAKE_COOLDOWN_MS" packages/agent-core-v2/src/features/tower/towerService.ts`（应得 8、300000） |
| reconcile 周期 | `grep -n "TOWER_RECONCILE_TICK_MS" packages/agent-core-v2/src/features/tower/reconcileWatch.ts`（应得 60000） |
| git 调用点 | `python3 /tmp/20261209-45-gitcalls.py`（统计 `git(`、`tryGit(`、`gitCommit(`、`execFile(`） |
| 锁实现 | `grep -n "withProtocolLock\|reapStaleStateLock\|stateLockHolderIsDead" packages/agent-core-v2/src/features/tower/protocol/store.ts` |
| 路径常量 | `grep -n "COMMS_DIR\|WORKTREES_DIR\|STATE_FILE\|ACTIVITY_LOG" packages/agent-core-v2/src/features/tower/protocol/paths.ts` |
| worker 工具清单 | `grep -n "TOWER_WORKER_TOOLS" packages/agent-core-v2/src/features/tower/workerProfile.ts` |
| 权限模式固定 | `grep -n "setMode" packages/agent-core-v2/src/features/tower/sandbox/ops/spawn.ts`（应得 `'auto'`） |
| 收件箱唤醒文本 | `grep -n "条新的 tower 收件箱信息" packages/agent-core-v2/src/features/tower/towerService.ts` |
| 守卫入口 | `grep -n "commandNeedsTowerGuard\|analyzeTowerBashCommand\|towerWorkspaceOwned" packages/agent-core-v2/src/features/tower/bashGuard.ts` |

### 同名文件的完整路径

- `store.ts`：`packages/agent-core-v2/src/features/tower/protocol/store.ts`（另有 `app/plugin/store.ts`、`human/store/store.ts`、`human/media/store.ts`、`mcpCore/oauth/store.ts` 四个同名文件，与 tower 无关）。
- `git.ts`：`packages/agent-core-v2/src/features/tower/protocol/git.ts`（另有 `packages/agent-core-v2/src/app/git/git.ts`）。
- `flag.ts`：`packages/agent-core-v2/src/features/tower/flag.ts`（另有 `packages/node-sdk/src/flag.ts`、`session/subagent/flag.ts`、`agent/tools/task/task-wait/flag.ts`、`app/flag/flag.ts`、`features/notify/flag.ts`）。
- `configSection.ts`：`packages/agent-core-v2/src/agent/permissionRules/configSection.ts`（仓库内共 23 个同名文件）。
- `tower.ts`：`packages/agent-core-v2/src/features/tower/tower.ts`（另有 `apps/kimi-code/src/tui/commands/tower.ts`）。
- `execTool.ts`：`packages/agent-core-v2/src/features/tower/sandbox/execTool.ts`。
- `sandbox.ts`：`packages/agent-core-v2/src/features/tower/sandbox/sandbox.ts`。
- `bootstrap.ts`：`packages/agent-core-v2/src/app/bootstrap/bootstrap.ts`（另有 `packages/telemetry/src/bootstrap.ts`）。
- `kimi-tui.ts`：`apps/kimi-code/src/tui/kimi-tui.ts`（另有 `apps/kimi-code/src/tui/constant/kimi-tui.ts`）。

口径说明：`grep -c` 是命中行数，不是匹配次数；`wc -l` 是文件行数；`wc -c` 是字节数。行号会随上游同步漂移，复核时按上表命令重新取。

### 本文的自检记录

**2026-12-09 复核（本版）：**

1. 结构重写：按上游 `#5722` 之后的 `TowerExec` 沙箱结构重写全文；旧「13 个工具」章节改为「TowerExec 的 tower.* API 清单」；旧 deferred 注册章节改为单一 inline 工具的成本说明。
2. 事实重取：模型可见工具数（`TOWER_TOOL_CONTRIBUTIONS` 仅 `TowerExec`）、注入频率（20/40）、注入字节（7479/393/322）、工具描述字节（10228/5647/1625）、沙箱预算（64 次、500 行、12000 字符、60/120 秒）、自动唤醒（8 次、5 分钟）、reconcile（60 秒）、git 调用表达式（约 45 处、`execFile` 1 处）均按当次命令重取。
3. 订正项：3.2 的 `refs/tower/state-lock-reaper-<sha256>` 一行已删除（当前 HEAD 用 pid 检测加 `rm`）；5.2 的「退出时注销 12 个工具」已删除（当前 `TowerExec` 常驻、未激活时拒绝）；6.5 的 `NotifyUser` 已从 worker 工具清单移出；12.1 的 deferred 注册与注销整段作废。
4. 未验证项保留：0802 hook 脚本本体、deny 规则相对 auto 批准的运行时先后、hook 对 worktree 路径的覆盖、塔运行时真实行为、worker 工具的实际渲染、并发合并的最终落点、多进程锁行为。均标「待验证」，未改为事实陈述。
5. 未合入上游改动单独标注：`#6102`（`.reap` 串行回收）、`#6131`（异常死亡唤醒与通知抑制）、`#6173`（服务构造时机与恢复屏障）。本版按 HEAD `9518d9af` 写作，同步后须复核对应段落。
6. 文档引用核对：`python3 /tmp/20261209-27-doc-ref-check.py` 的旧版脚本针对旧结构；本版路径引用以函数名为主，复核时按上表命令逐条现取。

**2026-11-29 旧记录（保留作对照）：**

1. 路径与行号批量核对：改写后当次运行输出「无法解析 2、行号越界 0」；剩余 2 条为已删除的临时产物路径与自检记录自身的写法。
2. 逐条回显被引源码行：`python3 tmp/ai-sessions/tower-doc-dump-20261129.py 1 793`，输出 919 行。
3. 常量核对：注入频率 `20`/`40`、并发上限 `256`、注入字节 `6506`/`351`/`341`、工具描述合计 `19769`/`17892`/`3316` 字节（旧结构，已作废）。
4. 机制核对：`deferred` 注册、`toolRegistry.register` 替代 `profile.addActiveTool`、`tool-select` 无独立 flag 文件、`[task] max_running_tasks` 被忽略、`[permission] rules` 经 `readUserPermissionRules` 进入 `rules` getter（旧结构，其中 `deferred` 与 `tool-select` 部分已作废，其余仍成立）。

### 本版明确不作事实陈述的推断

- 「0802 hook 能拦 worker 的 Bash 危险命令」的前提是 hook 脚本覆盖对应命令，本文未读脚本，不替它背书。
- 「`tryGit` 会把 hook 拒绝降级为 null」是读代码得出的推断，未实测注入拒绝后的行为。
- 「多进程锁可能出现活锁或误清」是读代码提出的风险，未实测；上游 `#6102` 的修复方向也印证该风险存在。
- 「artifact 验收必须由人批准」是流程要求与提示文本的结论，代码只校验 `reviewer=tower` 与 `acceptance_tip`，无法验证「人确实批准过」；这条属于流程纪律，不是代码强制。
