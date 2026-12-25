---
name: check-kimi-code-docs
description: 依据官方文档站回答 Kimi Code 产品问题：CLI 用法、配置、斜杠命令、功能、会员与配额、API 接入、第三方工具接入与错误码。当用户询问 Kimi Code 如何工作、如何配置某项功能，或某条 Kimi Code 错误提示的含义时使用。
---

# 核对 Kimi Code 文档（check-kimi-code-docs）

Kimi Code **产品**问题须依据官方文档站作答，不得凭记忆作答。本技能覆盖产品用法（「如何配置供应商」「这条错误是什么意思」「会员配额如何运作」），不涉及 Kimi Code 仓库本身的开发。

## 唯一依据

官方文档（英文）：

```
https://www.kimi.com/code/docs/en/
```

作答之前必须用 **FetchURL** 抓取页面。下文所有页面链接均相对于该基址。

## 问题对应页面

| 问题主题 | 页面（相对于基址） |
| --- | --- |
| Kimi Code 是什么；Base URL 与 API Key；标准模型与高速模型；平台对比 | `./`（首页概览） |
| 会员方案、配额与速率限制、加油包 | `kimi-code/membership.html` |
| 安装、登录与用法常见问题 | `kimi-code/faq.html` |
| 错误码及其含义（例如高速模型访问返回 401） | `kimi-code/error-reference.html` |
| 产品动态与近期变更 | `kimi-code/whats-new.html` |
| 社区规范；联系与反馈 | `kimi-code/community-guidelines.html`、`kimi-code/contact-and-feedback.html` |
| `config.toml` 字段、供应商与模型、环境变量、数据位置、配置覆盖 | `kimi-code-cli/configuration/` 下的 `config-files.html`、`providers.html`、`env-vars.html`、`data-locations.html`、`overrides.html` |
| Skills、MCP、hooks、插件、主题、agent 与 subagent、Kimi Datasource | `kimi-code-cli/customization/` 下的 `skills.html`、`mcp.html`、`hooks.html`、`plugins.html`、`themes.html`、`agents.html`；Kimi Datasource 见 `plugins.html#kimi-datasource` |
| 快速上手、会话与上下文、目标、交互与输入、IDE、迁移、使用场景 | `kimi-code-cli/guides/` 下的 `getting-started.html`、`sessions.html`、`goals.html`、`interaction.html`、`ides.html`、`migration.html`、`use-cases.html` |
| 斜杠命令、键盘快捷键、内置工具、`kimi` 命令参数、ACP | `kimi-code-cli/reference/` 下的 `slash-commands.html`、`keyboard.html`、`tools.html`、`kimi-command.html`、`kimi-acp.html` |
| CLI 更新日志 | `kimi-code-cli/release-notes/changelog.html` |
| 在 Claude Code 及其他第三方 agent 中使用 Kimi Code | `third-party-tools/other-coding-agents.html` |

若表中没有与问题匹配的行，抓取文档首页，再按其导航链接继续查找。

## 作答方式

1. 从上表选定页面。
2. **作答之前先用 FetchURL 抓取该页面**，严格依据抓取到的内容作答，不得凭记忆作答。
3. 在作答末尾列出所用的页面链接。
4. 若抓取失败，或文档未覆盖该问题，须如实说明：依据已有知识作答，附上文档入口链接（`https://www.kimi.com/code/docs/en/`），并标明哪些部分未经核实。**严禁编造配置键、命令名、模型 ID 或产品行为。**
