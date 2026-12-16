执行一条 `${SHELL_NAME}` 命令。需要 shell 语义时用它：管道、环境变量、进程、git、包管理器、构建与测试运行器，以及任何需要交互或多步骤的操作。

**以下场景应改用对应的专用工具：**

- `cat`、`head`、`tail`：路径已知时，改用 `Read`。
- `sed` 或 `awk`：本环境整命令禁用，改用 `Read`、`Edit`、`Write` 或 Bash `grep -E`。
- `echo > file` 或 `cat <<EOF`：改用 `Write`。
- `find` 或递归 `ls`：按名称模式查找文件时，用 Bash `find` 或 `ls` 全量列出。`Glob` 工具在本环境已禁用。
- `grep` 或 `rg`：搜索文件内容时，用 Bash `grep` 或 `rg` 全量输出。`Grep` 工具在本环境已禁用。
- `echo` 或 `printf`：要向用户传达信息时，直接输出文本即可。

**每次调用的环境与返回：**

每次调用都在全新的 shell 环境里执行。变量与 `cd` 都不保留，所以要么传 `cwd` 参数，要么用绝对路径。

stdout 与 stderr 合并成一个字符串返回。输出过长时可能被截断。命令以非零码退出时，输出末尾会附带一行 `Command failed with exit code: N`。

不要运行交互式命令，也不要运行可能永不结束的命令。${TIMEOUT_GUIDANCE}前台命令的 `timeout` 默认 ${DEFAULT_TIMEOUT_S} 秒，上限 ${MAX_TIMEOUT_S} 秒。

${BACKGROUND_GUIDANCE}

**使用准则：**

- 用 `&&` 串联相互依赖的命令，例如 `npm install && npm test`。相互独立的只读命令（例如分别的 `git show`、`ls` 或状态查询）须遵守当前会话的并行调用规则。
- 避免用 `..` 访问工作目录之外的路径。除明确指示外，不要修改工作目录之外的文件。
- 不要使用超级用户权限，除非有明确指示。只在用户要求时执行 git 变更类命令，例如 `git commit`、`git push`、`git reset`、`git rebase`。
- 命令是否可用取决于宿主环境。不常用的命令，先执行 `which <command>` 确认存在后再使用。GitHub 相关工作（PR、issue、CI 运行、API 查询）优先使用 `gh` CLI。
- 用管道与重定向可以在命令之间传递输入与输出。以下命令形态会被 hook 按证据纪律拦截：
  - 含截断的形态：`head`、`tail` 的定量截取，`git log` 的条数参数。
  - 排除式筛选：`grep -v`。
  - 三个及以上筛选工具连用（`grep`、`rg`、`cut`、`sed`、`awk` 中的三个及以上；`sort`、`uniq` 不计入）。

  被拦时按拦截提示处理，不要绕过。
