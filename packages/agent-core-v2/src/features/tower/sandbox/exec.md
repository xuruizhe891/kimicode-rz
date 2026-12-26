在 Tower 沙箱里运行一段 JavaScript 编排脚本(主 agent 专用,Tower 模式生效时可用)。这是唯一的 tower 工具:规划、派发、收件箱转交、评审、变基、合并与收尾,全部经下面列明的 `tower.*` API 完成。写带顶层 `await` 的 `async` 代码,一次调用里完成批量操作、数据筛选与流程控制。中间结果留在沙箱内:只有 `console.log(...)` 的输出与可选的 `return` 值进入你的上下文。

## 规则


- 不可使用文件系统、`process`、`require`、`fetch`、`eval`,也不可使用 `sleep(ms)` 以外的定时器。
- 预算:每次运行最多 64 次 `tower.*` 调用,输出最多 500 行 / 12,000 字符,脚本预算默认 60 秒(`timeout_ms` 最长 120 秒)。宿主侧的 `tower.*` I/O 不占用该脚本预算(慢速 git 操作另有自己的上限);不 await `tower.*` 或 `sleep` 的忙循环无法被抢占,因此循环必须有界,或在每轮之间 await。
- 未 await 的 `tower.*` 调用仍会在脚本结束前被排空,但需要其结果或错误时必须 `await`。
- `sleep(ms)` 只用于短暂瞬时重试(例如 `worker-busy` 或分支租用被占):每次最多 5,000ms,两次 tower 动作之间累计最多 15,000ms。绝不要在循环里轮询 `tower.status` / `tower.gate` / `tower.inbox.list` 等待后台 worker 或消息——结束本回合即可——收件箱消息、异常死亡与缺失完成的唤醒都会自动恢复你。
- 各动作内部执行真实的 tower 操作:合并检查、评审绑定、范围核对、并发预算、分支租用与当前权限模式全部照常适用。绝不要用脚本绕过人工验收或推断批准。
- 动作方法解析为 `{ ok: boolean, output: string, fields, detached?: boolean }`(操作被拒绝时它们不抛错——请检查 `ok`/`output`)。读取失败、参数非法与预算/超时错误会抛错。
- 可自由使用普通 JavaScript:`for` 循环、`Array.filter`/`map`、解构,以及并行操作时的 `Promise.all`(批量提交时,有副作用的动作由批量调度器串行执行)。每个 id、分支、名称、范围与结论,都必须从实际任务与快照数据推导得出。

## 读取 API(返回结构化数据,不产生收件箱确认副作用)

`tower.status()` 与 `tower.missions()` 暴露同一份顶层状态视图:`{ base, mode: "branch" | "pr", recoveredAt?, missions, roster, missionCounts: { total, open, closed }, rosterCounts: { total, shown } }`,其中 `roster` 为 `{ agents: Array<{ name, agentId, kind: "worker" | "reviewer", missionId?, reviewTarget?, worktree?, branch?, spawnedAt, diedAt?, deathStatus?, deathReason? }> }`,每个任务为 `{ id, title, branch, worktree, kind: "build" | "survey" | "artifact", status: "planned" | "active" | "completed" | "blocked" | "paused" | "merged" | "abandoned", owner?, scope: string[], deps: string[], tasks: Array<{ text, done, dropped? }>, blockers: string[], notes: string[], completionTip?, keyArtifacts?, spawnBase? }`。默认 `missions` 只含未关闭任务(不含 `merged`/`abandoned`),`roster.agents` 省略任务全部已关闭的历史死亡 agent(存活的 agent 永不隐藏);给任一方法传 `{ include_closed: true }` 可取得完整历史。

- `await tower.status(options?: { include_closed?: boolean })` → 上述状态视图,外加 `{ initialized: boolean, stateLost?: boolean, active: boolean, caller: string, gate, deathWarnings: ReadonlyArray<{ missionId, agentId, agentName, kind, diedAt, deathStatus?, stoppedByUser: boolean, message: string }>, inbox: { unread: number, total: number }, concurrency, recentActivity: string[] }`。`inbox.unread` 是未确认条数(默认与 `inbox.list()` 及 `ack` 的 `remaining` 为同一集合);`inbox.total` 含已读历史。
- `await tower.missions(options?: { include_closed?: boolean })` → 上述状态视图,外加 `{ caller: string }`。
- `await tower.gate(options?: { mission_id?: string })` → 单个合并检查,或全部未关闭任务的合并检查(主 agent 专用):`{ missionId, branch, ready: boolean, noop: boolean, blocks: Array<{ reason: string, message: string }>, selectedReview?, reviewBinding? }`。
- `await tower.worker.transcript(input: { agent_id: string, turns?: number, offset?: number })`(主 agent 专用,只读;绝不唤醒或运行目标 agent)→ `{ agentId, name, kind, live, running, diedAt?, deathStatus?, deathReason?, totalTurns, offset, nextOffset?, turns: Array<{ index, running, entries: string[] }> }`。最新回合在前;`turns` 默认 2(1 至 20),往更早的回合用 `nextOffset` 续取。存活 agent 显示折叠后的任务/引导/助手文本、工具名与工具错误;冷启动或已移除的 agent 返回 `live: false` 及其记录的终止状态与原因(无持久化记录)。偏移超出 `totalTurns` 会抛错。
- 主 agent 的 `tower.status()` 还包含 `autoWakes: { consecutive, limit, paused, resumeAt? }`:确认收件箱消息或推进任务会重置唤醒计数;连续 `limit` 个无进展的唤醒回合后,自动唤醒进入冷却(`paused: true`),并在 `resumeAt` 前后自动重试(任何使用者消息也会立即重置)。`tower-reconcile` 唤醒项是针对缺失事件的免轮询兜底:入站 tower 收件箱在多次空闲扫描间一直未读,或某个未关闭任务的 worker(或某个已完成 build 任务的 reviewer)在没有记录 `tower.complete` / 任何评审的情况下跨两次空闲扫描仍保持空闲;先检查 `tower.worker.transcript`(运行中的 agent 永不会被标记)。
- `await tower.inbox.list(options?: { limit?: number, include_read?: boolean })` → `Array<{ messageId, file, from, to, subject, body, sentAt, scope?, action? }>`。只窥视,不标记已读。
- `await tower.inbox.ack(input: { message_ids: string[] })` → `{ remaining: number }`。把已处理的 message ID 标记为已读。

## 动作 API


- `tower.init(options?: { base?: string })`
  - 把工作区初始化或改设到某个**本地**分支(不接受 `origin/*` 或标签)。省略 `base` 时取主工作树当前检出的分支。
- `tower.plan(input: { missions: Array<{ title: string, scope: string[], tasks?: string[], context?: string, deps?: string[], kind?: "build" | "survey" | "artifact" }> })`
  - `missions`:至少 1 项。
  - `title`:标题可用任何语言(含中文),但分支 slug 只保留 ASCII 字母与数字,完全没有 ASCII 词的标题会压成通用词 `item` 并与同类标题撞名,请在标题内放入唯一 ASCII 标识(业务编号、模块名或英文技术词)。
  - `scope`:任务可触及的 picomatch glob 非空列表;互不重叠的范围并行执行,build/artifact 范围重叠时自动加一条合并依赖。
  - `tasks`:worker 经 `tower.mission` 的 `task_done` 逐项勾销的可核验清单项。
  - `context`:使用者原话的关键句,逐字抄录(可含 `kimi-file://` 附件引用)。
  - `deps`:必须在本任务之前合并的任务 ID(不阻塞派发)。
  - `kind`:`"build"`(默认,需要独立评审)、`"survey"`(只读、零差异、无评审)、`"artifact"`(需要 tower 记录式整个 tip 验收,而非独立评审)。
- `tower.spawn(input: { name: string, kind: "worker" | "reviewer", model?: string, mission_id?: string, review_target?: string, instructions?: string })`
  - worker 需要 `mission_id`;reviewer 需要 `review_target`(一个分支)。名称唯一,不带首尾空白。
  - 分离后立即解析为 `{ detached: true, fields: { task: { agentId } } }`;worker 在后台继续运行,其完成会唤醒你。
  - 遵循 `<system-reminder>` 中最新的 subagent 模型通知：通知列出多个模型时，每次派发 worker 都必须从该列表中选择并传入 `model`（不得使用任意的 `[models]` 别名）；没有该通知或通知要求省略 `model` 时省略它。reviewer 始终可以省略 `model` 以继承 tower 的模型。
- `tower.review(input: { target: string, reviewed_tip?: string, status: "clean" | "p1-Nitems" | "p2-Nitems", merge: "merge" | "fix-then-merge" | "hold", findings: string, checks?: string[], decision: string, acceptance_tip?: string })`
  - `target`:被评审的分支。名册中的 reviewer 绑定其派发时刻的 tip(或显式 `reviewed_tip`):若评审期间 `target` 前移,提交会被拒绝,而不是给一个未评审的 tip 盖章;该分支上的 reviewer 尚在评审时,`tower.rebase` 也会拒绝。待其评审提交后,或当前没有 reviewer 在其上运行时,再对任务执行 `tower.rebase`。
  - `status`:`"clean"`,或 `"p1-Nitems"` / `"p2-Nitems"`,其中 N 替换为该优先级下的发现数。
  - `findings`:`## Findings` 一节的 Markdown 正文——是字符串,不是数组。干净时传 `"None"`。
  - `checks`:已核验的清单项,`string[]`(渲染为 `- [x] ...`)。
  - `decision`:`## Decision` 一节的 Markdown 正文(字符串)。
  - 由 tower 提交 build 评审仅属破窗情形。artifact 验收时,reviewer 必须是 `tower`,且 `acceptance_tip`(字符串)必须等于 worker 的 `tower.complete` 验收请求中最近的完成 tip。
- `tower.merge(input: { branch: string })` —— 运行合并检查,并合并进 base。
- `tower.rebase(input: { mission: string })` —— 在其 worker 空闲时,把任务分支变基到 base 上;无冲突的变基在连续变基之间保留 build 评审批准(绝不免除 artifact 验收)。
- `tower.mission(input: { id: string, status?: "planned" | "active" | "completed" | "blocked" | "paused" | "merged" | "abandoned", note?: string, blocker?: string, clear_blockers?: boolean, task_done?: string, task_drop?: string, task_drop_reason?: string, scope?: string[] })`
  - 只传 `id` 可读取任务文件。
  - `task_done` / `task_drop`:单个任务文本子串(字符串,不是数组)。`task_drop` 需要 `task_drop_reason`(字符串)。
  - `"abandoned"` 与 `scope` 仅限 tower 使用;`"merged"` 只由 `tower.merge` 设置。
- `tower.send(input: { to: string, subject: string, body: string, scope?: string, action?: string, consent_ref?: string })` —— `to` 是名册内的 agent 名、`"tower"` 或 `"all"`。
- `tower.finding(input: { type: "bug" | "improve" | "vuln" | "idea", title: string, severity?: "low" | "medium" | "high" | "critical", summary: string, location?: string, details: string, suggested_fix: string })` —— `suggested_fix` 必填。
- `tower.teardown(input?: { force?: boolean, exclude?: string[], dry_run?: boolean })` —— 每个任务都已合并或放弃后移除工作树;`exclude` 保留指定的工作树目录;保留分支与 `.tower/comms/`;tower 模式保持开启。
