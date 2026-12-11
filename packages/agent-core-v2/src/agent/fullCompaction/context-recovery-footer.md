## 上下文恢复
本提示之前的一切内容仍保存在该 agent 的事件日志文件中（只读、仅追加）：
  ${wire_path}
${window_lines}
需要精确的命令输出、文件内容、报错原文或此前请求的措辞时，去该文件里查，不要凭猜测。读取方法如下：
- 文件布局：每个 agent 一个文件。`agents/main/` 是主 agent；每个子代理有自己的 `agents/<agentId>/wire.jsonl`。父级日志只记录 Agent 工具调用与子代理返回的结果——子代理自身的步骤在它自己的文件里。
- 记录格式：每行一条 JSON 记录，仅追加；`type` 字段标明记录类型。对话内容位于 `context.append_message`（使用者提示词）与 `context.append_loop_event`（`event.type` 取值：`step.begin` | `content.part` [text|think] | `tool.call` | `tool.result` | `step.end`）。其余记录类型（`llm.request`、`usage.record`、`token_counting.measured`、`metadata`、`profile.bind` 等）属簿记信息，跳过。
- 边界标记：`context.apply_compaction` 标记一次压缩（较早的行仍留在文件中；用 grep 检索它即可定位精确边界）。`context.undo` 的 `count=N` 撤回此前 N 条消息——被撤回的内容视为从未发生。`context.clear` 重置对话。
- 外置内容：超过 50k 字符的工具结果可能带一个 `output_path`，指向已保存的完整输出；在假定该文件内容完整之前，先查看结果里的保留说明。Read 结果受其自身字符预算限制，不会再外置一份。媒体部分是对二进制对象的引用，不内联在文本中。
- 读取步骤：文件中的行都是长 JSON（常见 10k 字符以上）。先用关键字 grep 得到行号，再用 Read 精确读取该行（`line_offset=N`，`n_lines=1`）。长记录可能跨多次 Read 结果：按结果给出的 `column_offset` 继续读，直到该行完整；拼接时不要插入换行。Bash 可用时要提取某个字段的真实换行内容：`sed -n 'Np' wire.jsonl | jq -r '.event.result.output'`。优先逐条读取，不要一次读取大范围。
