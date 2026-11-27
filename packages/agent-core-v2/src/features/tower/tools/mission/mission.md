读取或更新一个 tower 任务。

只给 id 时返回任务视图（状态、任务项、阻塞、备注）。给补丁字段时按补丁更新：worker 只能更新自己承担的任务 —— 更新其他任务会被 store 拒绝。用 `task_done` 勾掉任务项，用 `task_drop`（配 `task_drop_reason`）放弃一项合理缩减的工作 —— 原因会记进任务备注与活动日志 —— 用 `note` 记录决定，卡住时用 `blocker`（tower 会盯着被阻塞的任务）。

状态生命周期：planned → active → completed → merged。`completed` 表示 build 任务在等评审、artifact 任务在等产物验收，不是已经做完 —— 分支仍可能被退回重做：当非 clean 结论的评审落在该任务分支上时，store 会自动把 completed 任务翻回 active（merged 永不翻转；planned、blocked 与 paused 不受影响）。worker 与 tower 都不能经本工具把状态设成 `merged`：只有 `TowerMerge` 在合并门成功后记录 merged。Merged 与 abandoned 都是终态，所以通用补丁无法重新打开它们。任务有阻塞、或还有未关闭（既未 done 也未 dropped）的任务项时，store 拒绝转成 completed —— 错误会指明是哪几项 —— 对 build 与 artifact 任务，分支相对 base 没有任何已提交差异时同样拒绝。survey 任务可以没有分支就完成，但已存在的 survey 分支必须是零差异。roster agent 自己要转成 completed 时，若收件箱里还有未读消息也会被拒绝 —— 错误会报出未读条数；用 `TowerInbox` 把每一页未读读完，先把新增内容并入交付（tower 不受这项检查限制）。artifact 任务要用 `TowerComplete` 结束，而不是通用的 `status=completed` 补丁 —— 只有 `TowerComplete` 会记录完成顶点与关键产物，验收就绑定在它们上面。

仅 tower 可用：`status=abandoned` 放弃一个任务而不合并 —— 它的范围不再为 `TowerPlan` 保留文件，依赖它的任务可以合并，它的分支退出冲突检查。用于上一会话遗留的过期任务，或不会落地的工作；已放弃的任务以 `🚫` 标记留在 `MISSIONS.md` 里作为审计记录，且无法重新打开。
