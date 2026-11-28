为被指派审查的分支提交评审结论（由 `TowerSpawn` 的 `review_target` 指派）。artifact 任务下，tower 也用这个工具记录产物验收；不需要独立 reviewer。

评审记录当前分支 tip —— 分支此后移动时，合并前 tower 必须要求重新评审。常规的合并绑定评审来自被指派的独立 reviewer。由 tower 提交的 build 评审属于例外情况，必须显式记录 `reviewer=tower` 与理由。只有这些 reviewer（或那种例外情况下的 tower）可以提交；轮次号自动分配。

artifact 验收：把最新一次 `TowerComplete` 验收请求里的关键产物与报告展示给用户，说明批准授权的是整个已提交 tip、不只是那些关键产物，并提一句额外已提交文件的件数。用户想要更多细节时可以看可选的完整清单；不要求读它。用户已要求合并或已批准所展示的产物时，在所展示的完成 tip记录验收；仍需要批准时，交互模式下直接征询，非交互运行下让任务保持 completed 并等待，不要合并。永远不要从 NotifyUser、自动工具批准或超时推断出批准。然后记录 `reviewer=tower`、`status=clean`、`merge=merge`，并把 `acceptance_tip` 设为该请求里显示的完成 tip。此后任何提交或 rebase 都需要重新验收。验收绑定在最新一次 `TowerComplete` 验收请求的完成 tip上；分支 tip不一致时工具会拒绝 —— 让 worker 在当前 tip重跑 `TowerComplete`，然后在新请求上记录验收。把要求改动记为非 clean 反馈以便重做。

工具在同一个协议流程里存下标准的评审结果通知：clean 结论通知 tower；非 clean 结论还会通知一个未关闭任务的有效负责人，并给 tower 一份监督副本。已关闭的任务永不通知它原先的作者。不要另外手工发一次 `TowerSend`。

结果列出评审文件与实际收件人，然后报告门语义：build 任务只有确切 tip上 clean 且 `merge=merge` 的评审才可合并；`hold` 与 `fix-then-merge` 不是批准。
