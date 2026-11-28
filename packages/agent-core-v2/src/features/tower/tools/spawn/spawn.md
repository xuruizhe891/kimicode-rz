把 tower worker 或 reviewer 作为后台子代理派生，并注册进 tower 名册。

worker：传 `mission_id` —— 工具创建任务工作树，把任务标为 active 并以本 worker 为负责人，同时用完整任务文本给该 agent 交代任务。artifact 任务要求已提交的交付物，并要求对整个已提交 tip的 tower 记录式验收，而不是独立 reviewer；用户已要求合并或已批准所展示的产物时验收立即进行，否则等待用户明确批准。reviewer：传 `review_target` —— 分支属于某个任务时，任务书(briefing)带上完整任务文本（标题、任务项以及任何逐字抄录的用户上下文），若在案还带上作者本人的评审请求，让评审对照任务验证意图，而不只验证代码质量；该 agent 必须经 `TowerReview` 提交结论。

模型选择：只有用户为本次派生明确指定模型时才传 `model`。允许的取值是 `<system-reminder>` 里公告的可用子代理模型，不是任意的 `[models]` 别名。省略 `model` 时，worker 绑定配置里的 secondary 池默认模型（没有配置池时继承 tower 的模型），而 reviewer 始终继承 tower 的模型。

分支已有历史时，任务书也会带上：worker 拿到最新结论与上一次的完成报告，reviewer 拿到更早的评审轮次，以便对照当前 tip核对重复发现。首次派生没有历史段落。非 clean 结论会重新打开已完成的任务；"merged" 与 "abandoned" 是终态。

worker 首次派生某个分支时，若 base 检出有未提交改动（已暂存、未暂存或未跟踪），工具把它们捕获成一个快照提交，作为分支的第一个提交 —— worker 从 HEAD 加上那些 WIP 开始。检出本身永不被修改，合并门此后从该快照开始算差异（只要它仍在分支历史里；rebase 丢掉它之后回退到 base 分支），所以 WIP 永远不会被当成 worker 自己的范围。做快照要求主检出位于记录的 base 分支上 —— 检出在别的分支或 detached HEAD 时派生会被拒绝；先切回 base，或先提交/stash。重新添加一个已存在的分支会原样复用它。

任务书提示由本工具拼装（工作树路径、范围、协议规则）；`instructions` 参数只用于附加上下文。某个 worker 名字已注册时，用 `Agent(resume=..., run_in_background=true, prompt="...")` 恢复它，而不要派生一个重复的；只有后台任务工具不可用时，前台恢复才是备选做法。reviewer 是一次性的：排查完上一轮后，给新 reviewer 起一个新名字，不要恢复 名册 agent。
