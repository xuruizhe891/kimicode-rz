读取运行中或已完成后台任务的一次非阻塞状态快照。

在两种情形之后使用本工具：一是 `Bash(run_in_background=true)` 之后，二是 `Agent(run_in_background=true)` 之后。用它查看进度，或者读取某个已经完成任务的输出。

优先依赖自动送达的完成通知。如果下一步依赖该任务的产出，应把任务放到前台运行，不要用本工具等待。

- 任务已进入终态时，元数据会说明其结束原因。正常执行完毕的 shell 命令，退出码为零报 `status: completed`，非零报 `status: failed` 并给出对应的 `exit_code`。这类失败看 `exit_code` 判断，因为普通命令失败既没有 `stop_reason`，也没有 `terminal_reason`。`terminal_reason` 只在结束方式异常时给出：超时被中止为 `timed_out`，被显式停止为 `stopped`，出错且没有产生退出码为 `failed`。后两种情形还会附带一段人类可读的 `stop_reason`。
- 完整且永不截断的日志始终位于 `output_path`。无论预览是否被截断，都用 `Read` 工具按该路径分页阅读。
