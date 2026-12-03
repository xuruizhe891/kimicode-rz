为被指派审查的分支提交评审结论(由 `TowerSpawn` 的 `review_target` 指派)。artifact 任务下,tower 也用这个工具记录产物验收;不需要独立 reviewer。

评审记录当前分支 tip —— 分支此后移动时,合并前 tower 必须要求重新评审。常规情况下,合并所依据的评审来自被指派的独立 reviewer。由 tower 提交的 build 评审属于例外情况,必须显式记录 `reviewer=tower` 与理由。只有这些 reviewer(或那种例外情况下的 tower)可以提交;轮次号自动分配。

artifact 验收:把最新一次 `TowerComplete` 验收请求里的关键产物与报告展示给使用者,说明批准覆盖整个已提交 tip、不只那些关键产物,并提一句额外已提交文件的件数。使用者想要更多细节时可以看可选的完整清单;不要求读它。使用者已要求合并或已批准所展示的产物时,在所展示的完成 tip 上记录验收;仍需批准时直接征询使用者,不要合并。切勿从自动批准或超时推断出批准。然后记录 `reviewer=tower`、`status=clean`、`merge=merge`,并把 `acceptance_tip` 设为该请求里显示的完成 tip。此后任何提交或 rebase 都需要重新验收。验收绑定在最新一次 `TowerComplete` 验收请求的完成 tip 上;分支 tip 不一致时工具会拒绝 —— 让 worker 在当前 tip 重新运行 `TowerComplete`,然后在新请求上记录验收。把要求改动记为非干净反馈以便重做。

工具在同一个协议流程里存下标准的评审结果通知:干净结论通知 tower;非干净结论还会通知未关闭任务的有效负责人,并抄送 tower 一份。已关闭的任务永不通知它原先的作者。不要另外手工发一次 `TowerSend`。

结果列出评审文件与实际收件人,然后报告合并检查的判定:build 任务只有确切 tip 上 clean 且 `merge=merge` 的评审才可合并;`hold` 与 `fix-then-merge` 不是批准。
