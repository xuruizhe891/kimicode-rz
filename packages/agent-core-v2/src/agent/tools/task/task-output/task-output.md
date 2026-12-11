读取运行中或已完成后台任务的一次非阻塞状态快照。

在 `Bash(run_in_background=true)`、`Agent(run_in_background=true)` 或 `AskUserQuestion(background=true)` 之后使用，用它查看进度或读取已完成任务的输出。优先依赖自动送达的完成通知，不要轮询。如果下一步依赖该任务的结果，把任务放到前台运行。
