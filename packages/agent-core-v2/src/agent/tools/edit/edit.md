对现有文件执行精确替换。

修改纪律（本环境的强制要求）：

- 每一处增量修改都必须使用 Edit，尤其是小修改。不要用 Write 或 Bash 的 `sed` 代替。
- 每次 Edit 之前先读取目标文件。不要凭记忆、过期上下文或猜测的 `old_string` 调用 Edit。
- 一次只进行一个 Edit 调用，等结果返回后再进行下一个。
- 不要对同一个文件连续发出多次 Edit。前一次 Edit 可能使后一次的 `old_string` 失效，导致 "old_string not found"。遇到这个错误时，先重新读取文件，再做下一次 Edit。

匹配规则：

- `old_string` 与 `new_string` 取自 Read 输出的视图内容。
- 去掉行号前缀与制表符，只匹配文件的实际内容。
- `old_string` 在文件中必须唯一，除非设置了 `replace_all`。
- `old_string` 存在歧义时，补充周围的上下文加以区分。
