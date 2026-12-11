---
name: mcp-config
description: 配置 MCP server，并处理 MCP OAuth 登录。
---

# 交互式 MCP server 配置

用户通过 `/mcp-config` 或 `/skill:mcp-config` 调用了本技能。用户可能是要登录一个要求 OAuth 的 MCP server，也可能是要编辑列出 MCP server 的 `mcp.json`。这项工作体量小且在本地，由你在本回合自行处理，不派发子代理，也不建立规划用的待办清单。

根据用户消息与你的工具清单判断走哪条流程：

- 工具清单里有 `mcp__<server>__authenticate` 工具，用户说「登录」（log in）、「认证」（auth）、「sign in」，用户执行 `/mcp-config login <server>`，或用户引用了 `needs-auth` 状态 → **登录**。
- 需要新增、修改、删除或列出 `mcp.json` 条目 → **配置编辑**。
- 只输入 `/mcp-config` 且工具清单里没有 `authenticate` 工具 → **配置编辑**。若存在待处理的登录，authenticate 工具会出现在你的工具清单里。

## 登录

每个处于 `needs-auth` 状态的 MCP server 都提供一个 `mcp__<server>__authenticate` 工具。对用户所指的那个 server 调用它；OAuth 的交互流程由该工具自己的描述定义（打印 URL、阻塞等待回调、成功后重连）。原样呈现它的输出，授权 URL 不得改动；该 URL 含有 state 与 PKCE 参数，被改动后会失效。

若用户指定的 server 没有 authenticate 工具，用一句话说明并停止，**不得**转入配置编辑。用户想登录的 server 当前并未处于等待登录的状态，此时悄悄改写 `mcp.json` 是错误的处理。若存在多个 authenticate 工具而用户未指定，问用户要登录哪一个。

## 配置编辑

配置分布在三个文件中；键冲突时，按下列优先级顺序，后出现的条目覆盖先出现的条目。

kimi-code 运行时解析用户全局目录时优先取 `KIMI_CODE_HOME`，为空则回退到 `~/.kimi-code`。改动用户全局文件之前，先用 Bash 解析实际目录，以免读错或写错位置。检查 `KIMI_CODE_HOME` 是否已设置，为空时回退到 `~/.kimi-code`：

```bash
echo "$KIMI_CODE_HOME"
echo "$HOME/.kimi-code"
```

第一行非空时用第一行，否则用第二行。本技能余下内容中的 `<KIMI_CODE_HOME>` 均指这个解析出的数据根目录，**不得假定它就是 `~/.kimi-code`**。

- 用户全局：`<KIMI_CODE_HOME>/mcp.json`。用于在所有项目中都要启用的 server。
- 项目根：`<project root>/.mcp.json`，项目根由 `<cwd>` 向上查找到最近的 `.git` 确定；若不存在 `.git`，项目根即 `<cwd>`。用于与 Claude 兼容、随仓库共享或跨 agent 使用的 server。
- 项目本地：`<project root>/.kimi-code/mcp.json`。用于 Kimi 专属的覆盖配置；Kimi 不读取该目录下子目录中的该文件。`<cwd>` 不是项目根时，须在写入前的说明中告知：Kimi 会为这个 git 检出范围内的任意会话加载该文件，而直接在 `<cwd>` 打开的项目（例如在桌面应用中为该文件夹创建的项目）读取的是 `<cwd>/.kimi-code/mcp.json`。

须说明一次：项目根与项目本地的 stdio 条目会在会话开始时启动命令，因此只应放在可信的仓库中。

三个文件对条目的包装方式相同：

```json
{ "mcpServers": { "<name>": { /* entry */ } } }
```

最小的 stdio 条目需要 `command`，可选 `args`、`env`、`cwd`。对项目根的 `.mcp.json`，stdio 条目默认在项目根运行；相对路径的 `cwd` 按包含 `.mcp.json` 的目录解析。最小的 http 条目需要 `url`；使用环境变量中静态 bearer token 认证的 server 须再加 `bearerTokenEnvVar: "ENV_NAME"`。使用 OAuth 的 server 不填任何 token 字段，由上文登录流程处理。`transport` 会依据 `command` 与 `url` 推断，因此不要写。较少用的字段（`enabled`、`startupTimeoutMs`、`toolTimeoutMs`、`enabledTools`、`disabledTools`、`headers`）以 `packages/node-sdk/src/config/schema.ts` 中的 `McpServerStdioConfigSchema` 与 `McpServerHttpConfigSchema` 为准。

用户想为**所有** server 调整超时时间时，不要把 `startupTimeoutMs` 与 `toolTimeoutMs` 写进每个条目；全局默认值位于 `config.toml`（`[mcp] startup_timeout_ms` 与 `[mcp] tool_timeout_ms`）或环境变量 `KIMI_MCP_STARTUP_TIMEOUT_MS` 与 `KIMI_MCP_TOOL_TIMEOUT_MS`；逐 server 的字段会覆盖这些默认值。每个超时值必须是 `1` 到 `2147483647` 之间的整数毫秒数。

若用户只是想**查看**已配置的内容，读取全部三个文件，展示合并后的视图，并附上足够的来源路径信息，以便定位并删除真正声明该 server 的那个文件中的条目，然后停止，不询问作用域，也不写入。

需要改动时，流程如下：

1. **确定作用域。** 能推断时就从用户措辞推断（global、everywhere、all projects → 用户全局；root、repo、shared、cross-agent、Claude、`.mcp.json` → 项目根；cwd、current directory、Kimi-specific、`.kimi-code` → 项目本地）。请求确实未指明作用域时，用一次 `AskUserQuestion` 询问用户全局、项目根还是项目本地，默认取用户全局。其他问题一律用纯文本提问，`AskUserQuestion` 不适用于自由输入。用户忽略作用域问题时停止，无法安全推断用户希望改在哪里。
2. **读取并说明。** 读取目标文件（文件缺失或为空都可以，你将创建 `{ "mcpServers": {} }`）。JSON 解析失败时，原样呈现错误并停止，静默覆盖损坏的文件可能破坏用户的既有配置。随后向用户展示目标路径、其中当前已有的内容，以及即将写入或删除的条目。这一步是为了透明，不构成确认环节：Edit 与 Write 的权限提示才是真正的确认环节，你的说明是让用户在提示出现时掌握上下文。在 yolo 与 auto 模式下没有权限提示，这是这两种模式的明确约定。
3. **写入，并告知用户如何重新加载 MCP server。** 保留无关条目与 `mcpServers` 包装层。MCP server 在会话开始时加载，因此须告知用户新建会话（例如 `/new`）或重启 `kimi-code`，改动才会生效。

## 机密信息

不得把机密信息（token、密钥、密码）以字面值存放在 `mcp.json` 中，它是磁盘上的普通配置文件。http server 应使用 `bearerTokenEnvVar` 引用环境变量；若 stdio 条目必须在 `env` 中直接内联，写入之前须提醒用户。
