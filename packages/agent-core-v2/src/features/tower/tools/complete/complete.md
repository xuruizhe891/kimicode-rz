完成调用方 tower worker 所承担的任务,并在同一个加锁的协议流程里持久化它的标准完成通知。tower 与 reviewer 不能使用这个工具。

`report` 必填,且必须含非空白文本。build 任务写完整的实现报告,逐项对照任务的每一个任务项;工具记录 `completed`,并向 tower 存一条 `review-request`。survey 任务报告完整调查结果;工具记录 `completed`,改为存一条 `survey-summary`。artifact 任务在 `report` 里逐项对照每一个任务,并传 `key_artifacts`,写明使用者应当检查的关键交付物的已提交路径。每个关键路径都必须属于已提交的分支差异、在完成 tip 上作为文件存在、并且留在任务范围内,但关键路径不需要覆盖整个差异。工具存一条 `acceptance-request`,含那些关键产物与额外已提交文件的件数,全部绑定在确切的分支 tip 上;tower 可以按需查看当前完整清单。批准覆盖整个 tip,不只这些关键产物。此后若又提交了任何内容,先用更新后的 report 与 `key_artifacts` 重新运行一次 `TowerComplete`,再请求验收。

完成检查属于同一流程:没有未完成的任务项或阻塞,每一页未读收件箱都已读过,build 或 artifact 任务有已提交差异,survey 分支零差异。检查不通过时不写任何通知。任务已持久化之后通知存储失败时,结果会显式说明。在同一个 tip 上用相同的 report、artifact 任务还要求相同的 `key_artifacts` 重试时,会复用已存的通知,而不是静默写一条重复的。

若 tower 状态已丢失(`.tower/comms` 被删而 `.tower/` 仍在),任务记录也一并丢失,所以不会有任务被标成 completed:工具会恢复一个带 `recoveredAt` 标记的最小状态,把 report 作为降级的完成信息送给 tower,并在结果里显式说明这一点。
