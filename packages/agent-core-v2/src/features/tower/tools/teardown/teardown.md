所有任务都已合并（或已放弃）之后，拆除 tower 工作区。

移除任务工作树，并逐个工作树报告一行。下列情形会保留工作树，并在报告里写明原因：

- 它的 roster agent 在本会话里仍有运行中的任务（`live agent: <name>`）—— 这项保护无法被覆盖，即使带 force 也不行；
- 它在 `exclude` 里被点名（`excluded`）；
- 它有未提交改动（`uncommitted changes`）—— 只有设了 force 才移除。

git 已经不认识的工作树报告为已移除。设 `dry_run` 可以先用各自的原因预览确切的移除与保留决定，再实际执行；试运行不会改动磁盘或状态。

teardown 之后 tower 模式仍然生效：下一个目标从 `TowerInit` 开始，用户用 `/tower off` 显式关闭该模式。`.tower/comms/` 目录（状态、收件箱、发现、评审、活动日志）始终留作审计记录。
