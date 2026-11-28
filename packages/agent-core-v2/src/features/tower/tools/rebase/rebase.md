把任务分支 rebase 到当前 base 分支上，在任务自己的工作树里执行。

tower 在 `TowerMerge` 报 `stale-base`（分支派生后 base 又前进了）时使用本工具，或在合并报告某些分支现在与 base 冲突之后使用。rebase 在任务工作树里、以 base 分支的最新提交为基点运行：

- 任务的 worker 正在回合中、或工作树有未提交改动时拒绝 —— 在运行中的 worker 下面 rebase 会与它的编辑抢占。
- build 任务的无冲突 rebase → 分支 tip移动；旧评审保持它确切 tip的绑定，但合并批准仍要求 clean 且合并建议为 "merge" 的评审（绝不是 `hold` 或 `fix-then-merge`）。
- artifact 任务的无冲突 rebase → 旧的验收仍然绑定在 rebase 之前的提交上；worker 必须在 rebase 后的 tip重新跑 `TowerComplete`，合并前需要重新验收。
- 冲突 → 只有处于进行中、且确实有未合并路径的 rebase 才算冲突：它会被中止，中止前校验恢复后置条件，报出那些文件，并把任务标为 blocked 交回 worker。其他错误不会被误标成冲突；中止失败或恢复失败会报告为需要人工恢复。

只有 tower 能运行这个工具；worker 只在 tower 要求它 rebase 时才做。
