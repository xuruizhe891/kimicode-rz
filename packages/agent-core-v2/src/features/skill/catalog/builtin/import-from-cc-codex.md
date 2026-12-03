---
name: import-from-cc-codex
description: 把 Claude Code 与 Codex 的 instructions、skills 与 MCP 设置导入 Kimi Code。
disable-model-invocation: true
---

# 从 Claude Code 与 Codex 导入

用户执行了 `/import-from-cc-codex`（或 `/skill:import-from-cc-codex`）。帮助用户把选定的本地 Claude Code 与 Codex 资产迁移到 Kimi Code。本技能刻意采取保守策略：只导入 instructions、skills 与 MCP server 声明，且在任何写入之前都先让用户预览。

## 必须遵守的规则

- **不得**迁移 `.agents` 内容（`~/.agents/**`、`<project>/.agents/**`）。Kimi Code 已经读取 `~/.agents/skills`、`~/.agents/AGENTS.md` 与 `<project root>/.agents/skills`；Codex 现在也把自己的 skills 与 plugins 存放在该处。
- **不得**迁移 Claude 的自定义命令（`.claude/commands/**`）、自定义 agent 与 subagent（`.claude/agents/**`、`.codex/agents/**`）、hooks、plugins（`.claude-plugin/**`、`.agents/plugins/**`、`$CODEX_HOME/plugins/**`）、输出样式、权限与设置、自动记忆，以及 Codex 的 `requirements.toml` 与 profile 覆盖层（`$CODEX_HOME/<profile>.config.toml`）。
- **不得**迁移凭证、OAuth token、会话、历史记录或日志。
- **不得**运行或安装源目录中的任何内容。
- **不得**在用户选定要迁移的内容、审阅最终预览并明确确认应用之前写入任何内容。
- 只能在 Kimi Code 的目标位置写入：
  - 用户全局：已设置时用 `$KIMI_CODE_HOME`，否则用 `~/.kimi-code`。
  - 项目 instructions：`<dir>/.kimi-code/AGENTS.md`，其中 `<dir>` 是项目根，或项目根与当前工作目录之间的某个目录。项目根是最近的、包含 `.git` 的上级目录；若不存在 `.git`，则用当前工作目录。
  - 项目 skills：`<project root>/.kimi-code/skills/`。
  - 项目本地 MCP：`<project root>/.kimi-code/mcp.json`，因为 Kimi 读取项目根下的 Kimi 专属 MCP 文件，不读取其子目录中的 `.kimi-code/mcp.json`。
- 保留 Kimi 的既有文件。绝不覆盖已有 skill，也不整体替换既有的 `AGENTS.md` 或 `mcp.json`。

## 源位置

路径须显式解析；`~` 指真实的操作系统 home 目录。

- Claude Code 配置目录：已设置时用 `$CLAUDE_CONFIG_DIR`，否则用 `~/.claude`。下文称其为 `<claude home>`。设置了 `CLAUDE_CONFIG_DIR` 时，Claude 的用户配置文件是 `<claude home>/.claude.json`；否则是 `~/.claude.json`。
- Codex home：已设置时用 `$CODEX_HOME`，否则用 `~/.codex`。下文称其为 `<codex home>`。
- Kimi home：已设置时用 `$KIMI_CODE_HOME`，否则用 `~/.kimi-code`。

扫描之前先用 Bash 检查这些环境变量，不得假定其取默认值。

## 对话流程

### 1. 先询问要迁移什么

读取源文件之前，先询问用户要迁移哪些类别。`AskUserQuestion` 可用时使用它，否则用纯文本提问并停止。提供多选：

- instructions（`CLAUDE.md`、Claude rules、Codex 的 `AGENTS.override.md`）
- skills
- MCP 设置
- 以上全部

若用户已在调用参数中给出偏好，将其作为默认与推荐选项呈现，但仍须就类别向用户确认。用户忽略或拒绝该提问时停止。

### 2. 只扫描选定的类别

用户级来源：

- Claude instructions：
  - `<claude home>/CLAUDE.md`
  - `<claude home>/rules/*.md`（递归）
- Claude skills：
  - `<claude home>/skills/`
- Claude MCP 候选：
  - 仅在选定 MCP 时读取 `<claude home>/.claude.json`（或 `~/.claude.json`）。Claude Code 在该文件中存放用户级与项目本地的 MCP 声明；只导入 instructions 或 skills 时不要读取它。
- Codex instructions：
  - 存在且非空时用 `<codex home>/AGENTS.override.md`，否则用 `<codex home>/AGENTS.md`。Codex 只读取两者中第一个符合条件的文件。
- Codex skills：
  - `<codex home>/skills/`，跳过 `.system` 目录（Codex 内置的系统 skills）。
- Codex MCP 候选：
  - `<codex home>/config.toml`

项目级来源。从项目根逐级向下走到当前工作目录（含两端），逐层扫描；Claude Code 与 Codex 都会从每一层加载 instructions。

- Claude instructions，对每个目录 `<dir>`：
  - `<dir>/CLAUDE.md`
  - `<dir>/.claude/CLAUDE.md`
  - `<dir>/CLAUDE.local.md`（私有，通常被 git 忽略）
  - `<dir>/.claude/rules/*.md`（递归）
- Claude skills，对每个目录 `<dir>`：
  - `<dir>/.claude/skills/`
- Codex skills，对每个目录 `<dir>`：
  - `<dir>/.codex/skills/`（Codex 的项目配置层仍支持该位置）
- Codex instructions，对每个目录 `<dir>`。Codex 按下列顺序取该目录中第一个存在的文件，忽略其余：
  - `<dir>/AGENTS.override.md`
  - `<dir>/AGENTS.md`（Kimi 可读；永不导入，但它存在即意味着下列回退文件名在 `<dir>` 中不生效）
  - Codex `config.toml` 中 `project_doc_fallback_filenames` 列出的任何文件名，仅当上述两个文件在 `<dir>` 中都不存在、且该名称未被本清单中其他来源覆盖时使用
- Codex MCP 候选，对每个目录 `<dir>`：
  - `<dir>/.codex/config.toml`（Codex 仅在项目被信任时应用这些层；无论是否信任都照常导入，因为用户已选定它们）

本技能不扫描 `AGENTS.md`、`agents.md`、`.agents/**` 与项目根的 `.mcp.json`：Kimi 已经读取普通的 `AGENTS.md` 文件、`<project root>/.agents/skills`、`~/.agents/skills`、`~/.agents/AGENTS.md` 与项目根的 `.mcp.json`。`.claude/AGENTS.md`、`.codex/AGENTS.md` 与 `.codex/CLAUDE.md` 不是独立的 instruction 入口，不要单独扫描。当受支持的 instruction 来源通过符号链接或 `@path` 导入解析到这些文件时，按其内容处理。

Claude Code 还会从项目根之上的每一级目录读取 `CLAUDE.md`、`.claude/CLAUDE.md`、`.claude/rules/` 与 `CLAUDE.local.md`，直到文件系统根（其 `.claude/skills/` 的遍历止于 git 根）。这些内容不得导入；若存在，列入警告并标注「位于项目之外，未导入」，由用户决定如何处理。

### 3. 构建导入方案

方案分三部分：instructions、skills 与 MCP，须写明确切的源路径与目标路径。

#### Instructions 方案

用户级 instruction 来源映射到：

- `$KIMI_CODE_HOME/AGENTS.md`；未设置该环境变量时映射到 `~/.kimi-code/AGENTS.md`。

在 `<dir>` 中发现的项目级 instruction 来源映射到：

- `<dir>/.kimi-code/AGENTS.md`

Kimi 从项目根到当前工作目录逐级读取 `.kimi-code/AGENTS.md`，因此导入后的文件保持它在 Claude Code 或 Codex 中的目录作用域。

须为全部选定的 instruction 来源制定方案，包括符号链接与 `@AGENTS.md` 导入。应用导入之后须按后文说明检查内容重复；文件名匹配或源内容匹配本身并不构成覆盖关系的证据。

导入 `AGENTS.override.md` 时须提醒：Codex 用它**替代**同目录的 `AGENTS.md`，而 Kimi 会同时读取两者；请用户检查两者是否存在相互冲突的指令。

Claude rules（`rules/*.md`）的 frontmatter 可含 `paths:` 列表，用 glob 把规则限定到匹配的文件。Kimi 没有按路径限定的规则：

- 规则不含 `paths` 时，把其正文（不含 frontmatter）导入到拥有该 `rules/` 文件夹的目录所对应的目标文件。
- frontmatter 含 `paths` 时，跳过该规则，并报告源路径与 glob。须说明目录级 `AGENTS.md` 无法保留按文件模式限定的条件，该规则需要人工改写。此项同样适用于用户级规则与空的 `paths` 列表；不得自动放宽或收窄其作用范围。

Claude Code 会在 `CLAUDE.md` 文件中展开 `@path` 导入行（`@./docs/style.md`、`@~/notes.md`），并忽略围栏代码块、行内代码片段与 HTML 注释中的 `@`。Kimi 完全不展开导入。对每个含此类行的导入块，当被引用的文件存在、是文本文件、且位于项目根或用户 home 之内时，用该文件内容就地替换该行；否则保持该行不变，并提醒 Kimi 不会展开它。导入层级最多向下追踪 5 层，绝不追踪这些边界之外的路径。相对路径导入按包含该导入语句的文件解析，包括 `@AGENTS.md` 与 `@./AGENTS.md`。

导入 `CLAUDE.local.md` 时须提醒：`.kimi-code/AGENTS.md` 按惯例并不私密，用户可能需要把 `.kimi-code/` 加入 git 忽略。

导入的 instruction 内容以带标记的块追加。目标文件中已存在的块不得重复追加。

标记形式如下：

```md
<!-- Imported from Claude Code: /absolute/source/path -->

<source content>

<!-- End imported from Claude Code: /absolute/source/path -->
```

对 Codex 使用 `Imported from Codex` 与 `End imported from Codex`。

源文件为空时跳过并报告为已跳过。目标文件存在但无法按 UTF-8 文本读取时，写入之前停止并报告该阻塞项。

#### Skills 方案

用户级 skill 来源映射到：

- `$KIMI_CODE_HOME/skills/`；未设置该环境变量时映射到 `~/.kimi-code/skills/`。

项目级 skill 来源（来自任意 `<dir>/.claude/skills/` 或 `<dir>/.codex/skills/`）映射到：

- `<project root>/.kimi-code/skills/`

Claude Code 与 Codex 都只加载目录形式的技能包：`<skill-name>/SKILL.md`（目录可以是符号链接）。skills 目录下的散放 `<name>.md` 文件会被这两个工具忽略，因此不得导入，须报告为已跳过。

复制整个目录技能包。保留技能包内的辅助文件。不得复制隐藏目录、`node_modules` 或缓存。跳过下列条目并报告：

- `<claude home>/skills/synced/`（claude.ai 的账号同步根目录，其内容为只读缓存）。
- `<codex home>/skills/.system/`。

含 `.claude-plugin/plugin.json` 的技能包属插件管理的 skill。除非该插件在其设置的 `enabledPlugins` 中被禁用，Claude Code 会加载它。按普通技能包导入即可（隐藏的 `.claude-plugin/` 目录不复制），但须提醒该技能包由插件管理，可能在 Claude Code 中已被禁用。

规划复制之前：

- 须读取技能包的 `SKILL.md` 到足以确认其 frontmatter 含非空的 `name` 与 `description`，因为 Kimi 要求目录型 skill 具备这两个字段。Claude Code 在缺少 `name` 时回退到目录名，Kimi 不做此回退。
- 目标的顶层条目已存在时跳过，不得覆盖。
- 两个源条目会写入同一目标路径时，按下列顺序保留第一个，并把后一个报告为已跳过：
  1. 项目级 Claude（最接近当前工作目录的目录优先）
  2. 项目级 Codex（最接近当前工作目录的目录优先）
  3. 用户级 Claude
  4. 用户级 Codex
- `SKILL.md` 使用了 Kimi 解释方式不同的字段或语法时须提醒。保留该文件，除非用户明确要求，否则不得改写。
  - Kimi 支持 `name`、`description`、`when_to_use`（或 `when-to-use`）、`disable-model-invocation` 与 `arguments`（参数名列表或空白分隔的字符串）。参数占位符使用与 Claude Code 相同的语法（带美元符号前缀的 `ARGUMENTS` 占位符、其 `[N]` 索引形式、位置参数 `$N` 与已声明的参数名），因此无需提醒。Kimi 的 skill 目录与会话 ID 占位符名为 `KIMI_SKILL_DIR` 与 `KIMI_SESSION_ID`，写法与 Claude 的 `${CLAUDE_SKILL_DIR}` 同为美元符号加花括号形式。
  - 仅 Claude 支持：`allowed-tools`、`disallowed-tools`、`context: fork`、`agent`、`background`、`model`、`effort`、`hooks`、`paths`、`user-invocable`、`argument-hint`、`${CLAUDE_SKILL_DIR}`（建议改用 Kimi 的 `KIMI_SKILL_DIR` 占位符）、`${CLAUDE_SESSION_ID}`（建议改用 Kimi 的 `KIMI_SESSION_ID` 占位符）、`${CLAUDE_PROJECT_DIR}`、`${CLAUDE_EFFORT}`，以及 ``!`command` `` 形式的动态 shell 注入。
  - 仅 Codex 支持：技能包内的 `agents/openai.yaml` 元数据。
- 用户若不愿复制，说明一次：Kimi 也可以通过 `config.toml` 的 `extra_skill_dirs` 就地读取源目录；但不得在本技能中配置该项。

不得转换 `.claude/commands/*.md`，命令不在本技能范围内。

#### MCP 方案

本导入技能不直接编辑 `mcp.json`。须准备 MCP 条目，交由用户手动以 `/mcp-config` 跟进；该内置 skill 仅限用户主动调用，因此不得尝试通过 `Skill` 工具调用它。

为预览收集 MCP 候选，并在可能时归一化为 Kimi 的 MCP 结构。Kimi 依据 `command`（stdio）与 `url`（http）推断 transport；仅对 SSE server 写 `"transport": "sse"`：

```json
{
  "mcpServers": {
    "name": {
      "command": "...",
      "args": ["..."],
      "env": { "KEY": "VALUE" },
      "cwd": "...",
      "enabled": true,
      "deferred": false,
      "startupTimeoutMs": 30000,
      "toolTimeoutMs": 60000,
      "enabledTools": ["..."],
      "disabledTools": ["..."]
    },
    "remote": {
      "url": "https://example.com/mcp",
      "headers": { "X-Header": "value" },
      "bearerTokenEnvVar": "EXAMPLE_TOKEN",
      "auth": "oauth"
    }
  }
}
```

Kimi 的 stdio server 继承父进程环境，再叠加 `env`，因此透传式声明（Codex 的 `env_vars`、Claude 的 `"KEY": "${KEY}"`）不需要对应的 Kimi 写法；删除它们，并注明该变量为继承所得。

Kimi 不展开 `mcp.json` 中的 `${VAR}` 或 `${VAR:-default}` 占位符。对 Claude 条目中的占位符按下列规则处理：

- `Authorization: Bearer ${VAR}` 头改写为 `bearerTokenEnvVar: "VAR"`。
- `env` 中的 `"KEY": "${KEY}"` 删除（继承所得，见上文）。
- `command`、`args`、`env`、`url` 或 `headers` 中其他任何占位符会阻断该条目：列出涉及的变量名，告知用户手工填入真实值。绝不得把机密的当前取值代入预览。

Claude Code MCP（用户文件 `.claude.json`）：

- 仅在选定 MCP 时读取。
- 顶层 `mcpServers` 存放用户作用域的 server。
- `projects["<absolute path>"].mcpServers` 存放某个项目的本地作用域 server。项目是 git 仓库时，Claude 以该仓库根为键；否则以启动该项目的目录为键；先查项目根，再查当前工作目录（比较解析后的路径）。
- 归一化候选之前，先读取该项目对象中的 `disabledMcpServers`。名称列于其中的 Claude 用户作用域或本地作用域候选一律跳过，并报告为「在源项目中已禁用，未导入」。这是项目专属的选择，因此不得转成用户全局的 `enabled: false` 条目，也不得静默重新启用该 server。
- 条目结构：可选 `type`（默认 `stdio`，或 `sse`、`http`、`streamable-http`）、`command`、`args`、`env`、`url`、`headers`、`timeout`（每次工具调用的毫秒数）、`alwaysLoad`、`tools`、`role`、`request_timeout_ms`、`headersHelper`。
- Claude 字段映射到 Kimi 字段：
  - `type: stdio` 或缺失 `type` 且有 `command` → stdio 条目
  - `type: http` 或 `streamable-http` → http 条目
  - `type: sse` → `transport: "sse"`
  - `command`、`args`、`env`、`url`、`headers` → 同名字段
  - `timeout` → `toolTimeoutMs`
  - `alwaysLoad: true` → `deferred: false`
- `type` 为 `ws`、`sdk`、`claudeai-proxy`、`sse-ide` 或 `ws-ide` 的条目须丢弃并报告；Kimi 没有这些 transport。
- `tools`（逐工具的权限策略）、`role`、`request_timeout_ms` 与 `headersHelper` 须丢弃并报告。
- 不得导入项目根的 `.mcp.json`，Kimi 已经读取它。但当 `.claude/settings.json` 或 `.claude/settings.local.json` 把其中某个 server 列在 `disabledMcpjsonServers` 中时须警告：Claude 拒绝该 server，而 Kimi 会启动 `.mcp.json` 中的每一个 server。建议在 `<project root>/.kimi-code/mcp.json` 中给出完整的 server 条目并设 `"enabled": false`；只含 `enabled` 的条目不合法。

Codex MCP（`config.toml`）：

- 仅在选定 MCP 时读取选定的 `config.toml` 文件。
- 查找 `[mcp_servers.<name>]` 表。
- Codex 字段映射到 Kimi 字段：
  - `command` → `command`
  - `args` → `args`
  - `env` → `env`
  - `cwd` → `cwd`
  - `url` → `url`
  - `bearer_token_env_var` → `bearerTokenEnvVar`
  - `http_headers` → `headers`
  - `auth = "oauth"` → `auth: "oauth"`（同时是 Codex 的默认值；缺省时省略）
  - `enabled` → `enabled`
  - `enabled_tools` → `enabledTools`
  - `disabled_tools` → `disabledTools`
  - `startup_timeout_sec`（可为小数）→ `startupTimeoutMs`
  - `startup_timeout_ms` → `startupTimeoutMs`
  - `tool_timeout_sec` → `toolTimeoutMs`
- `environment_id` 被设为 `local` 以外的值（该 server 运行在 Codex 的远程环境中），或 `auth` 为 `chatgpt` 或 `ema_auth`（OpenAI 专属的登录流程）时，丢弃该条目并报告。
- 绝不复制字面的 `bearer_token`（当前 Codex 同样拒绝该字段）；告知用户把它移入环境变量并使用 `bearerTokenEnvVar`。
- 丢弃不受支持的 Codex 专属字段并报告：`required`、`startup_readiness`、`supports_parallel_tool_calls`、`tool_input_schema_max_bytes`、`omit_tools_from`、`default_tools_approval_mode`、`tools.<tool>.approval_mode`、`tools.<tool>.output_token_limit`、`env_http_headers`、`http_headers_helper`、`scopes`、`oauth.*`、`oauth_resource`，以及旧版的 `name`。
- 每个超时值最终必须是 1 到 2147483647 之间的整数毫秒数。

对每个 MCP 候选，在预览中选择目标作用域：

- 用户级来源 → 用户全局 MCP 目标（`$KIMI_CODE_HOME/mcp.json` 或 `~/.kimi-code/mcp.json`）。
- 项目级来源（Claude 本地作用域、`<dir>/.codex/config.toml`）→ 项目本地 Kimi MCP 目标（`<project root>/.kimi-code/mcp.json`）。`<cwd>` 不是项目根时，须在预览中说明：Kimi 会为这个 git 检出范围内的任意会话加载该文件，而直接在 `<cwd>` 打开的项目（例如在桌面应用中为该文件夹创建的项目）读取的是 `<cwd>/.kimi-code/mcp.json`。

须提醒：stdio MCP 条目会在会话开始时启动命令，用户只应导入其信任的 MCP server。MCP 条目的 `env`、`headers` 或类似 token 的字段中另有明显的字面机密时须警告，优先改用环境变量引用。

用户确认应用最终预览之后，不得写入 MCP 配置，也不得以编程方式调用 `mcp-config`。改为完成 MCP 之外的写入，并向用户展示可直接复制粘贴的手动跟进内容，包括：

- 用户应执行的 `/mcp-config` 命令；
- 目标作用域与目标路径；
- 需新增的归一化后的 JSON 条目；
- 冲突处理：名称冲突时保留 Kimi 的既有条目；
- 提醒：无关条目必须保留。

须明确说明：在用户手工执行 `/mcp-config` 并带入准备好的条目之前，MCP 导入处于待处理状态。

### 4. 展示最终预览并停止

扫描完成后，按目标文件或目录分组展示一份简洁的最终预览：

- 将追加的 instruction 块；
- 将复制的 skill 技能包；
- 将留待用户手动以 `/mcp-config` 跟进处理的 MCP 条目；
- 已存在或已跳过的条目，含按路径限定的规则与被禁用的 MCP 候选及其原因；
- 新追加的 instruction 块会在导入后检查重复；只有经证实属本次导入新增的重复块才可删除；
- 警告与阻塞项。

随后在写入之前请求用户明确确认。使用清晰的选项，例如：

- 应用导入
- 取消

存在阻塞项时，不得提供应用选项；须说明必须先解决哪些问题。

### 5. 仅在确认之后应用

用户确认后：

- 尽可能以私有权限创建目标目录。
- 追加 instruction 块，不得与既有已导入的源块重复。
- 复制 skills，不得覆盖既有的目标条目。
- 不写入 MCP 条目。展示准备好的 `/mcp-config` 跟进命令，并把 MCP 导入标记为待用户操作。

### 6. 导入后检查 instruction 重复

在最终报告之前，读回各 instruction 目标，逐一核对每个新追加的块与 Kimi 在同一或更大作用域中实际加载的内容：

- 用户全局 instructions：`<kimi home>/AGENTS.md`，以及第一个可读且非空的 `~/.agents/AGENTS.md` 或 `~/.agents/agents.md`。
- 项目 instructions：上述全局文件，以及从项目根到目标所属目录的每一层。每一层 Kimi 读取 `.kimi-code/AGENTS.md`，以及第一个可读且非空的 `AGENTS.md` 或 `agents.md`。

把去空白后的块正文与保留的 instruction 内容或其他保留块正文逐一比较。只删除本次导入追加、且其内容被同一或更大作用域中另一份保留副本完全重复的块。保留全部既有内容，并至少保留一份覆盖该内容的副本。项目文件不能覆盖全局块，下级文件不能覆盖上级块。`.claude` 或 `.codex` 中源文件旁的 `AGENTS.md` 不会被 Kimi 自动加载。

若内容仅相似、存在冲突，或其加载作用域不确定，保留新块并报告该不确定性。清理完成后须重新读取目标，确认每条导入的 instruction 仍有覆盖，并逐块报告被删除的块及其保留副本路径。

须准确报告改动了什么、跳过了什么及原因，以及重复检查结果。告知用户新建会话（例如 `/new`）或重启 Kimi Code，新导入的 skills 与 instructions 才会被采用；MCP 导入仍需用户手动执行 `/mcp-config` 跟进。

## 输出风格

简洁而精确。预览与汇总中使用绝对路径。优先使用小型表格或项目符号列表，避免长篇散文。选定的类别中未发现任何内容时，如实说明，不得视为错误。
