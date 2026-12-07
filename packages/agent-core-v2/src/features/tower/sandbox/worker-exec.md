在 Tower worker 沙箱里运行一段 JavaScript 脚本。这是唯一的 tower 协议工具:在脚本内用 `tower.*` 处理收件箱、任务更新、发现、消息、评审与完成——绝不要手动创建或修改 `.tower/comms/` 下的文件。支持顶层 `await`。只有 `console.log(...)` 的输出与可选的 `return` 值进入你的上下文,因此请批量完成协议读写,并打印一份紧凑的摘要。

## 规则

- 不可使用文件系统、`process`、`require`、`fetch`、`eval`,也不可使用 `sleep(ms)` 以外的定时器。预算:每次运行 64 次 `tower.*` 调用,默认 60 秒(`timeout_ms` 最长 120 秒)。
- 动作解析为 `{ ok: boolean, output: string, fields }`(操作被拒绝时检查 `ok`/`output`,不要靠捕获异常)。读取失败与参数非法会抛错。
- 未 await 的 `tower.*` 调用会在脚本结束前被排空;需要结果或错误时仍须 `await`。任务 id、任务文本与结论必须从你的实际指派与快照数据推导得出。
- `sleep(ms)` 只用于短暂瞬时重试(每次最多 5,000ms,两次 tower 动作之间累计最多 15,000ms)。绝不要在循环里轮询其他 agent 或消息。你在回合进行中时,新的收件箱消息会被引导进下一个步骤;回合结束后你保持空闲,直到 tower 恢复你——若进展受阻,用 `tower.send`(例如向 `"tower"` 发 `clarify-request`)或记录一个阻塞项,而不要提前调用 `tower.complete`。

## 读取 API(不产生收件箱确认副作用)

`tower.status()` 与 `tower.missions()` 暴露同一份顶层状态视图:`{ base, mode: "branch" | "pr", recoveredAt?, missions, roster, missionCounts: { total, open, closed }, rosterCounts: { total, shown } }`,其中 `roster` 为 `{ agents: Array<{ name, agentId, kind: "worker" | "reviewer", missionId?, reviewTarget?, worktree?, branch?, spawnedAt, diedAt?, deathStatus?, deathReason? }> }`,每个任务为 `{ id, title, branch, worktree, kind: "build" | "survey" | "artifact", status: "planned" | "active" | "completed" | "blocked" | "paused" | "merged" | "abandoned", owner?, scope: string[], deps: string[], tasks: Array<{ text, done, dropped? }>, blockers: string[], notes: string[], completionTip?, keyArtifacts?, spawnBase? }`。默认 `missions` 只含未关闭任务,`roster.agents` 省略已关闭任务的历史死亡 agent(存活的 agent 永不隐藏);给任一方法传 `{ include_closed: true }` 可取得完整历史。

- `await tower.status(options?: { include_closed?: boolean })` → 上述状态视图,外加 `{ initialized: boolean, stateLost?: boolean, active: boolean, caller: string, gate, deathWarnings: ReadonlyArray<{ missionId, agentId, agentName, kind, diedAt, deathStatus?, stoppedByUser: boolean, message: string }>, inbox: { unread: number, total: number }, concurrency, recentActivity: string[] }`。`inbox.unread` 是未确认条数(默认与 `inbox.list()` 及 `ack` 的 `remaining` 为同一集合);`inbox.total` 含已读历史。
- `await tower.missions(options?: { include_closed?: boolean })` → 上述状态视图,外加 `{ caller: string }`。
- `await tower.inbox.list(options?: { limit?: number, include_read?: boolean })` → 未读消息(或历史),不标记已读:`Array<{ messageId, file, from, to, subject, body, sentAt, scope?, action? }>`。
- `await tower.inbox.ack(input: { message_ids: string[] })` → `{ remaining: number }`。把已处理的消息标记为已读。

## 动作 API

- `tower.mission(input: { id: string, status?: "planned" | "active" | "completed" | "blocked" | "paused" | "merged" | "abandoned", note?: string, blocker?: string, clear_blockers?: boolean, task_done?: string, task_drop?: string, task_drop_reason?: string })`
  - 只传 `id` 可读取任务文件。worker 只能更新自己的任务;`"merged"`、`"abandoned"` 与 `scope` 仅限 tower 使用。
  - `task_done` / `task_drop`:单个任务文本子串(字符串,不是数组)。`task_drop` 需要 `task_drop_reason`(字符串)。
- `tower.send(input: { to: string, subject: string, body: string, scope?: string, action?: string, consent_ref?: string })` —— `to` 是 `"tower"`、`"all"` 或名册内的 agent 名。把阻塞项与歧义上报给 `"tower"`(`subject: "clarify-request"`);绝不要直接询问使用者。
- `tower.finding(input: { type: "bug" | "improve" | "vuln" | "idea", title: string, severity?: "low" | "medium" | "high" | "critical", summary: string, location?: string, details: string, suggested_fix: string })` —— 范围之外的发现请记录,不要直接修;`suggested_fix` 必填。
- `tower.review(input: { target: string, reviewed_tip?: string, status: "clean" | "p1-Nitems" | "p2-Nitems", merge: "merge" | "fix-then-merge" | "hold", findings: string, checks?: string[], decision: string })`
  - `reviewed_tip`:你审计的确切 `git rev-parse target` SHA。省略它会绑定你派发时的 tip;若 `target` 在该 tip 之后前移且未经审计,提交会被拒绝。
  - 仅限 reviewer;自动存入通知(不要手工 `tower.send`)。只要你的后台任务仍在运行就拒绝 `"clean"`——先等待你启动的每个验证进程结束并确认其退出结果。
  - `findings`:`## Findings` 一节的 Markdown 正文——是字符串,不是数组。干净时传 `"None"`。
  - `checks`:已核验的清单项,`string[]`(渲染为 `- [x] ...`)。
  - `decision`:`## Decision` 一节的 Markdown 正文(字符串)。
- `tower.complete(input: { report: string, key_artifacts?: string[] })` —— 仅限 worker;`report` 不得为空;收件箱仍有未读消息时拒绝。artifact 任务必须提供 `key_artifacts`(已提交的仓库相对文件路径)。
