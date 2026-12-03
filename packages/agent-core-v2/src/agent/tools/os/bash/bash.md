执行一条 `${SHELL_NAME}` 命令。需要 shell 语义时用它：管道、环境变量、进程、git、包管理器、构建与测试运行器，以及任何真正需要交互或多步骤的操作。

**以下场景应改用对应的专用工具：**

- `cat`、`head`、`tail`：路径已知时，改用 `Read`。
- `sed` 或 `awk`：要就地编辑文件时，改用 `Edit`。
- `echo > file` 或 `cat <<EOF`：改用 `Write`。
- `find` 或递归 `ls`：按名称模式查找文件时，用 Bash `find` 或 `ls` 全量列出。`Glob` 工具在本环境已禁用。
- `grep` 或 `rg`：搜索文件内容时，用 Bash `grep` 全量输出，先 `wc -l` 看总量再全量。`Grep` 工具在本环境已禁用。
- `echo` 或 `printf`：要向用户传达信息时，直接输出文本即可。

**每次调用的环境与返回：**

每次调用都在全新的 shell 环境里执行。变量与 `cd` 都不保留，所以要么传 `cwd` 参数，要么用绝对路径。

stdout 与 stderr 合并成一个字符串返回。输出过长时可能被截断。命令以非零码退出时，输出末尾会附带一行 `Command failed with exit code: N`。

不要运行交互式命令，也不要运行可能永不结束的命令。可能长时间运行的前台命令要设 `timeout` 参数，默认 ${DEFAULT_TIMEOUT_S} 秒，上限 ${MAX_TIMEOUT_S} 秒。前台命令触及超时会转入后台，而不是被杀死，完成时会自动收到通知。

**后台运行：**

设置 `run_in_background=true` 时，命令作为后台任务启动。本工具返回任务 ID，不等待执行完成。这种形态必须提供一段简短的 `description`。

后台命令默认超时 ${DEFAULT_BACKGROUND_TIMEOUT_S} 秒，`timeout` 的上限是 ${MAX_BACKGROUND_TIMEOUT_S} 秒。只有任务确实不该受超时约束时，才设 `disable_timeout=true`。

任务完成时会自动收到通知。启动后台任务后，控制权默认交还用户。查看进度用 `TaskOutput` 做非阻塞快照。确需取消时才用 `TaskStop`。

**使用准则：**

- 用 `&&` 串联真正相互依赖的命令，例如 `npm install && npm test`。相互独立的只读命令（例如分别的 `git show`、`ls` 或状态查询）默认逐个执行：一次只进行一个工具调用，等结果返回后再进行下一个。用户明确说可以并行时，按用户指令发出并行 Bash 调用。不要用 `echo` 分隔符拼接各段输出。
- 避免用 `..` 访问工作目录之外的路径。除明确指示外，不要修改工作目录之外的文件。
- 不要使用超级用户权限，除非有明确指示。只在用户要求时执行 git 变更类命令，例如 `git commit`、`git push`、`git reset`、`git rebase`。
- 命令是否可用取决于宿主环境。不常用的命令，先执行 `which <command>` 确认它存在，再依赖它。托管在 GitHub 上的事务（PR、issue、CI、API 查询）优先使用 `gh` CLI。
- 用管道与重定向可以在命令之间传递输入与输出。但有三类命令形态会被 hook 按证据纪律拦截：
  - 含截断的形态：`head`、`tail` 的定量截取，`git log` 的条数参数。
  - 排除式筛选：`grep -v`。
  - 两个以上筛选工具连用：`grep | sort | uniq` 这一类。

  需要看输出时，先 `wc -l` 统计总量，再全量输出。被拦时按拦截提示改成全量写法，不要绕过。
