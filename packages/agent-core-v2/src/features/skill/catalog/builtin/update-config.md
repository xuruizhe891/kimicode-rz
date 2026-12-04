---
name: update-config
description: 查看或编辑 kimi-code 自身的配置：`config.toml`（模型、供应商、权限、hooks）与 `tui.toml`（主题、编辑器、通知、自动更新）。当用户询问某项设置的作用、想要修改某项设置，或需要处理已废弃配置键与环境变量的警告时使用。
---

# 配置 kimi-code（update-config）

帮助用户查看、修改并校验 kimi-code 的配置文件。这些文件是 **TOML** 格式，键名使用 **snake_case**。

## 两个配置文件

kimi-code 有两个 TOML 配置文件，都位于 `<KIMI_CODE_HOME>/` 下，都使用 snake_case，但归属不同：动手之前先确定用户指的是哪一个。

运行时解析数据目录时优先取 `KIMI_CODE_HOME`，为空则回退到 `~/.kimi-code`。动手之前先用 Bash 解析实际目录，以免写错位置。检查 `KIMI_CODE_HOME` 是否已设置，为空时回退到 `~/.kimi-code`：

```bash
echo "$KIMI_CODE_HOME"
echo "$HOME/.kimi-code"
```

第一行非空时用第一行，否则用第二行。本技能余下内容中的 `<KIMI_CODE_HOME>` 均指这个解析出的根目录，**不得假定它就是 `~/.kimi-code`**。

- **`config.toml`**：agent 与运行时设置，包括 `default_model`、`[secondary_model]`（subagent 模型池：`default_model` 与 `[secondary_model.models]`；subagent 只在池中的条目上运行，只写单个 `default_model` 会把 Agent 与 AgentSwarm 的 subagent 以及 tower worker 锁定到该模型（tower reviewer 改为继承 tower 的模型）；`force` 已废弃并被忽略；只写了旧版 v1 的 `model` 键时，该键作为回退的默认值生效）、`[subagent]`（`timeout_ms`）、`providers`、`models`、`thinking`、`permission`、`hooks`、`loop_control` 等。
- **`tui.toml`**：终端界面与客户端偏好，包括 `theme`、`[editor].command`、`[notifications]`、`[upgrade].auto_install`（自动更新）。这些通常也可以通过交互命令 `/config`、`/theme`、`/editor` 修改，后者更简便，优先建议用户使用这些命令。

下文「读取 → 复制 → Edit → 校验 → 备份 → 覆盖」的流程对两个文件都适用，区别只在**生效所用的重新加载命令**不同（见「能力四」）。

## 前置条件一：官方文档是唯一依据

改动任何配置之前，先用 **FetchURL** 抓取官方配置文档，作为字段的唯一权威依据（键名、类型、允许取值、所属小节）：

```
https://moonshotai.github.io/kimi-code/en/configuration/config-files.html
```

- 键名与小节一律按文档所载的 **snake_case 原样使用**，不得自创，不得猜测 camelCase 写法。
- FetchURL 不可用或抓取失败时，须如实告知用户无法访问在线文档，请用户粘贴相关小节，或确认是否依据已有知识继续。**没有权威依据时严禁盲目编辑。**

## 前置条件二：改动之前先读目标文件

任何修改之前，先用 **Read** 读取目标配置文件（依据上文确定是 `config.toml` 还是 `tui.toml`）：

- 位置：`<KIMI_CODE_HOME>/config.toml` 或 `<KIMI_CODE_HOME>/tui.toml`。其他作用域或其他文件以官方文档为准。
- 文件缺失或为空都可以，稍后会创建一个最小骨架。
- 文件存在但**无法按 TOML 解析**时，原样报告错误并**停止**，不得在原位置覆盖损坏的文件（这可能破坏用户已有的配置）。

---

## 能力一：解释配置（只读，不改文件）

用户问「有哪些配置」「这项设置是做什么的」「怎么使用」时：

1. 抓取官方文档（前置条件一）。
2. 读取当前的 `config.toml`（前置条件二）。
3. 结合两者作答：列出相关小节与键、各自的用途、**当前值与默认值**的对照，以及允许取值范围；说明每一项位于哪个文件的哪个小节。
4. 以紧凑的分组列表或表格呈现。**保持只读，不写任何文件。**

## 能力二：为用户执行改动（复制 → Edit → 校验 → 备份 → 覆盖）

不要在原位置直接编辑目标文件，也**不要从头重写**该文件；先复制一份，用 Edit 改副本，全程让原文件保持完好状态：

1. **明确意图**：改哪个键、改成什么值、改哪个文件（`config.toml` 还是 `tui.toml`）。含义不明时用一句话提问；对离散选项（例如作用域）可以用 AskUserQuestion，自由输入一律用纯文本提问。
2. **读取目标文件**（前置条件二）：通过读取了解当前状态，并确认它能被解析。
3. **复制出副本（不得从头创建）**：用 **Bash** 原样复制目标文件，`cp config.toml config-new.toml`（同一目录，`-new` 后缀；`tui.toml` 则执行 `cp tui.toml tui-new.toml`）。**此时不要改动原文件。**
   - 只有目标文件不存在（没有可复制的对象）时，才用 **Write** 创建一个最小骨架副本（例如仅含注释行 `# <KIMI_CODE_HOME>/config.toml`）。
4. **编辑副本**：用 **Edit** 工具在副本上**只改或只加目标键**，不得整文件重写。这样既有的每个小节、条目、注释与格式都原样保留，只有应当变化的部分发生变化。副本与原文件完全一致，因此用第 2 步读到的内容定位 Edit 的匹配位置。改完后对照官方文档核对（键名、小节、值类型、允许取值、snake_case 写法）。
5. **校验副本**（见「能力三」，通过 `kimi doctor` 执行）。**校验不通过时继续编辑副本并重新校验，循环直到全部通过。**
6. **备份并覆盖**（仅在校验全部通过之后）：
   - **备份原文件**，每次都创建带时间戳的新备份，全部保留，不得覆盖已有备份。用 **Bash** 原样执行（`config.toml`）：`cp config.toml "config.toml.$(date +%Y%m%d-%H%M%S).bak"`；`tui.toml`：`cp tui.toml "tui.toml.$(date +%Y%m%d-%H%M%S).bak"`。仅在目标文件原先不存在时跳过备份。
   - 用副本覆盖：`mv config-new.toml config.toml`。
   - 覆盖后如重新加载报错，用户可从**最近的带时间戳备份**恢复。
7. 告知用户如何使改动生效（见「能力四」）。

## 能力三：校验副本文件（覆盖之前必须通过）

用 **`kimi doctor`** 校验你写出的副本：它不启动 TUI，也不修改任何文件，而是运行 kimi 自身的解析器与 schema（语法与 schema 同时校验），因此是权威检查。按改动的文件选择子命令，并显式传入**副本**路径：

- 改动的是 `config.toml` → `kimi doctor config <config-new.toml path>`
- 改动的是 `tui.toml` → `kimi doctor tui <tui-new.toml path>`

显式传入路径时文件必须存在（你的副本存在，因此满足要求）。**退出码 0 表示通过（合法或已跳过）；非 0 表示指定的文件缺失或配置不合法**，此时原样展示输出，修正副本并重新执行，循环直到退出码为 0。

随后再做两项 `kimi doctor` 无法覆盖的核对：

1. **对照官方文档核对取值**（唯一依据）：键名、小节、枚举值是否与文档一致，是否使用 snake_case。doctor 只保证「符合 schema」，而「合法但不是用户想要的值」（例如模型别名拼错）需要靠文档判断。
2. **完整性**：既有条目是否全部仍在（副本会完整替换目标文件，丢一行就等于删除一行）。

> 若要检查当前**生效**的配置整体是否正常，执行不带路径的 `kimi doctor`（它会校验默认的 `config.toml` 与 `tui.toml`，缺失的按已跳过显示）。

## 能力四：告知用户如何使改动生效

本地校验通过后，告知用户如何使改动生效，**重新加载命令取决于改动的是哪个文件**：

- 改动的是 **`config.toml`** → 在 TUI 中执行 **`/reload`**（重新加载会话并应用 `config.toml`，同时也会重新加载 `tui.toml`）。
- 改动的是 **`tui.toml`** → 执行 **`/reload-tui`**（只重新加载 `tui.toml`，开销更小）；`/reload` 也可用（两者都重新加载）。
- 两个文件都改动 → 执行一次 **`/reload`** 即可覆盖。

注意：**`/reload` 仅在空闲时可用**，若正在流式输出回复，先按 Esc 或 Ctrl-C 停止。覆盖之前 `kimi doctor` 已校验过 schema，重新加载通常能顺利应用；若仍报错，按提示修复，或从最近的带时间戳备份恢复。若暂时不想重新加载，**下一个新会话**会自动采用新配置。

## 能力五：处理已废弃的键或环境变量警告

kimi 以警告形式报告配置废弃项，出现在 TUI 启动通知中，也以 `event.config.warning` 事件推送给客户端。警告有两种形态，处理方式不同：

- **已废弃的 TOML 键**：例如 `[loop_control] 'max_retries_per_step' is deprecated and no longer used; rename it to 'max_attempts_per_step'.` 旧值已不再生效，须及时修正：按「能力二」的流程（复制 → Edit → 校验 → 备份 → 覆盖）在 `config.toml` 中**重命名该键，保持取值不变**。警告中明确给出了所在小节与替换后的键名，按警告所述执行，不得猜测其他重命名。执行 `/reload` 之后警告消失。
- **已废弃的环境变量**：例如 `Environment variable KIMI_LOOP_MAX_RETRIES_PER_STEP is deprecated; use KIMI_LOOP_MAX_ATTEMPTS_PER_STEP instead.` 旧变量仍然有效，但这**无法通过编辑 `config.toml` 或 `tui.toml` 修复**；须告知用户在设置该变量的位置（shell 配置文件、CI 环境、启动脚本）重命名变量。不要为此向配置文件添加任何内容。

## 禁止事项

- **覆盖之前一律先备份**，备份名带时间戳并保留全部历史；不得跳过备份，不得只留一个 `.bak`，不得覆盖旧备份。
- 不得丢弃无关条目（副本会完整替换目标文件，丢一行就等于删除一行）。
- 无法访问文档、没有权威依据时，不得凭猜测编辑。
