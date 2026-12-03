# kimi-code 定制面清单

本清单回答一个问题：本仓库与官方版本差在何处。按区域分组，一件一行，同时标注该件之改动类别。

与台账之分工：台账按 ECR 编号组织，回答「为何改、何人批准、今是否仍在」；本清单按文件路径组织，回答「哪一文件、属何类」。两份须并看时，先以本清单定文件与类别，再至台账查该条变更之原委。

**口径**：件数以当次命令实测为准，本清单不写死。重算命令见末节。区域划分与台账各区域一致，两组文件可一一对应。

---

## 一 这份清单如何使用

三种场合。

其一，上游同步时。无须人工比对本清单，径跑 `python3 kimicode-sync.py plan`。该命令自动算出上游本轮改动之文件与本清单所列定制面之交集，并把每件交集溯至具体上游提交。命中者须逐件判为快照类或定制内容类，判法见作业规程 2.5。

其二，审核定制改动时。须知某件属何类。类别决定审批方式：前三类与提示文本改写须使用者逐件审核，引擎行为限制须使用者批准后实施，测试适配、仓库基建、本线文档可自行处理并事后报告。

其三，查某改动之来历时。按文件路径得类别，再至台账按区域查该区域的条目，或按主题检索。

**每轮同步只产生两笔提交**：一笔上游树提交，其树等于纯上游；一笔 ECR 层提交，只含本线改动。故欲数定制共几件，看 ECR 层那笔之 diff即可，即 `git diff <上游树提交>..HEAD --name-only`，无须翻上游合并历史。

---

## 二 八个类别与审批方式

下表中之类名为改动性质之名，非编号。前四类改变模型读到之内容，后四类不改变。

| 类别 | 所为何事 | 审批方式 |
|---|---|---|
| 工具描述中文化 | 整份工具说明或提示词模板译为中文 | 使用者逐件审核，看中英对照后批准 |
| 压缩模板中文化 | 压缩指令模板与摘要前缀译为中文 | 同上 |
| 源码中文常量 | 写在 `.ts` 里的提示词段落译为中文 | 同上 |
| 提示文本改写 | 将已禁用工具之名换成等价说法，改后仍是英文 | 使用者审核改写后之意思是否等价 |
| 引擎行为限制 | 超时上限、子代理清单、参数类型归一、行为判据 | 使用者批准后实施 |
| 测试适配 | 因上述改动而调整的测试期望值 | 自行处理，事后报告 |
| 仓库基建 | 脚本、配置、版本号后缀、检查清单 | 自行处理，事后报告 |
| 本线文档 | 本线自有的维护文档与查阅资料 | 自行处理 |

**上游改动与审批之关系**：上游改动本清单所列前三类与提示文本改写所涉之同一文件时，无论改的是哪一句，一律交使用者审核；使用者未批准时，沿用本线旧版，不跟随上游。此四类改变模型读到之内容，属模型行为之调整，非使用者之使用需求。上游改动只落于引擎行为限制、测试适配、仓库基建三类文件时，按普通代码改动处理，读 diff 判影响即可。

---

## 三 分布总表

按 2026-12-04 当次实测，定制面共 181 件。下表为区域与类别两个维度之交叉。

| 区域 | 件数 | 工具描述中文化 | 压缩模板中文化 | 源码中文常量 | 提示文本改写 | 引擎行为限制 | 测试适配 | 仓库基建 | 本线文档 |
|---|---|---|---|---|---|---|---|---|---|
| 压缩域 | 9 | 0 | 3 | 2 | 0 | 1 | 3 | 0 | 0 |
| 提示词与工具描述 | 57 | 51 | 0 | 3 | 0 | 3 | 0 | 0 | 0 |
| tower 域 | 64 | 17 | 0 | 37 | 0 | 4 | 6 | 0 | 0 |
| packages/core | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| app-client | 2 | 0 | 0 | 0 | 0 | 1 | 1 | 0 | 0 |
| 其他测试文件 | 26 | 0 | 0 | 0 | 0 | 0 | 26 | 0 | 0 |
| 仓库基建 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 11 | 0 |
| 本线文档 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 11 |
| 合计 | 181 | 68 | 3 | 42 | 0 | 10 | 36 | 11 | 11 |

两个维度之合计须相等。本表按区域分列合计 181，按类别分列合计 181，两者相等。若某轮之后不等，说明有用例与判据取数口径不一致，须先查清再补。

**件数增长轨迹**：2026-11-30 实测 169 件（ECR-2611-042 重写时点）；ECR-2611-043 新增 `kimicode-ledger-field-check.py` 与 `kimicode-ledger-fields.json` 两件；2026-12-01 第 31 轮中文化断言适配新增 9 件测试文件，合计 180 件；2026-12-04 第 35 轮 Read 合并用例中文化断言适配新增 1 件，合计 181 件。

---

## 四 逐件清单

八节，与台账区域一一对应。每节一表，两列：路径与类别。路径为仓库内完整相对路径，可逐字复制。

### 4.1 压缩域（9 件，压缩与恢复指针）

| 路径 | 类别 |
|---|---|
| `packages/agent-core-v2/src/agent/contextMemory/compaction-summary-prefix.md` | 压缩模板中文化 |
| `packages/agent-core-v2/src/agent/contextMemory/compactionHandoff.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/agent/fullCompaction/compaction-instruction.md` | 压缩模板中文化 |
| `packages/agent-core-v2/src/agent/fullCompaction/compactionInstruction.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/agent/fullCompaction/context-recovery-footer.md` | 压缩模板中文化 |
| `packages/agent-core-v2/src/agent/fullCompaction/fullCompactionService.ts` | 引擎行为限制 |
| `packages/agent-core-v2/test/agent/contextMemory/context.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/agent/contextMemory/contextTranscript.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/agent/fullCompaction/fullCompaction.test.ts` | 测试适配 |

### 4.2 提示词与工具描述（57 件，工具描述与系统提示词）

| 路径 | 类别 |
|---|---|
| `packages/agent-core-v2/src/agent/permissionMode/injection/permission-mode-auto-enter-reminder.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/agent/permissionMode/injection/permission-mode-auto-exit-reminder.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/agent/tools/agent/agent-background-disabled.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/agent/tools/agent/agent-background-enabled.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/agent/tools/agent/agent.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/agent/tools/edit/edit.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/agent/tools/fetch-url/fetch-url.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/agent/tools/os/bash/bash.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/agent/tools/os/bash/bashTool.ts` | 引擎行为限制 |
| `packages/agent-core-v2/src/agent/tools/os/read/read.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/agent/tools/os/write/write.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/agent/tools/read-media-file/read-media.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/agent/tools/task/task-list/task-list.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/agent/tools/task/task-output/task-output.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/agent/tools/task/task-stop/task-stop.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/agent/tools/task/task-wait/task-wait.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/agent/tools/web-search/web-search.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/app/agentProfileCatalog/coding.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/app/agentProfileCatalog/delivering-work-read-only.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/app/agentProfileCatalog/delivering-work.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/app/agentProfileCatalog/profile-shared.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/app/agentProfileCatalog/project-information.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/app/agentProfileCatalog/system.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/cron/tools/cron-create/cron-create.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/cron/tools/cron-delete/cron-delete.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/cron/tools/cron-list/cron-list.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/goal/injection/goal-active-reminder.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/goal/injection/goal-active-sparse-reminder.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/goal/injection/goal-blocked-reminder.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/goal/injection/goal-paused-reminder.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/goal/injection/goalInjection.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/goal/tools/create-goal/create-goal.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/goal/tools/get-goal/get-goal.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/goal/tools/set-goal-budget/set-goal-budget.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/goal/tools/update-goal/update-goal.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/notify/notifyUserNudge.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/notify/sessionNotify.ts` | 引擎行为限制 |
| `packages/agent-core-v2/src/features/notify/tools/notify-user/notify-user.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/plan/injection/plan-mode-exit-reminder.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/plan/injection/plan-mode-full-reminder.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/plan/injection/plan-mode-inline-full-reminder.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/plan/injection/plan-mode-inline-reentry-reminder.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/plan/injection/plan-mode-inline-sparse-reminder.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/plan/injection/plan-mode-reentry-reminder.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/plan/injection/plan-mode-sparse-reminder.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/sessionInit/profile/init.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/skill/catalog/builtin/check-kimi-code-docs.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/skill/catalog/builtin/custom-theme.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/skill/catalog/builtin/import-from-cc-codex.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/skill/catalog/builtin/mcp-config.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/skill/catalog/builtin/sub-skill/SKILL.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/skill/catalog/builtin/sub-skill/consolidate/SKILL.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/skill/catalog/builtin/sub-skill/review/SKILL.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/skill/catalog/builtin/update-config.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/skill/catalog/builtin/write-goal.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/skill/tools/skill.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/session/agentLifecycle/profile/profiles.ts` | 引擎行为限制 |

### 4.3 tower 域（64 件，tower 多 agent 协作）

| 路径 | 类别 |
|---|---|
| `packages/agent-core-v2/src/features/tower/bashGuard.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/flag.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/injection/tower-mode-exit-reminder.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/tower/injection/tower-mode-full-reminder.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/tower/injection/tower-mode-sparse-reminder.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/tower/injection/towerModeInjection.ts` | 引擎行为限制 |
| `packages/agent-core-v2/src/features/tower/protocol/frontmatter.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/protocol/git.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/protocol/missionGate.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/protocol/paths.ts` | 引擎行为限制 |
| `packages/agent-core-v2/src/features/tower/protocol/store.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/complete/complete.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/tower/tools/complete/complete.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/complete/completeTool.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/delivery.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/finding/finding.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/tower/tools/finding/finding.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/finding/findingTool.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/inbox/inbox.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/tower/tools/inbox/inbox.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/inbox/inboxTool.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/init/init.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/tower/tools/init/init.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/init/initTool.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/merge/merge.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/tower/tools/merge/merge.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/merge/mergeTool.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/mission/mission.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/tower/tools/mission/mission.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/mission/missionTool.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/plan/plan.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/tower/tools/plan/plan.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/plan/planTool.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/rebase/rebase.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/tower/tools/rebase/rebase.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/rebase/rebaseTool.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/review/review.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/tower/tools/review/review.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/review/reviewTool.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/send/send.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/tower/tools/send/send.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/send/sendTool.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/spawn/spawn.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/tower/tools/spawn/spawn.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/spawn/spawnTool.ts` | 引擎行为限制 |
| `packages/agent-core-v2/src/features/tower/tools/status/status.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/tower/tools/status/status.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/status/statusReader.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/status/statusTool.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/support.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/teardown/teardown.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/tower/tools/teardown/teardown.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tools/teardown/teardownTool.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/tower-worker-overlay.md` | 工具描述中文化 |
| `packages/agent-core-v2/src/features/tower/tower.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/towerRateLimitService.ts` | 源码中文常量 |
| `packages/agent-core-v2/src/features/tower/towerService.ts` | 引擎行为限制 |
| `packages/agent-core-v2/src/features/tower/workerProfile.ts` | 源码中文常量 |
| `packages/agent-core-v2/test/features/tower/store.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/features/tower/tools/spawnTool.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/features/tower/tools/towerTools.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/features/tower/towerDeferredTools.e2e.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/features/tower/towerRateLimit.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/features/tower/towerService.test.ts` | 测试适配 |

### 4.4 packages/core（1 件，packages/core）

| 路径 | 类别 |
|---|---|
| `packages/core/src/tool/args.ts` | 引擎行为限制 |

### 4.5 app-client（2 件，app-client 与 Web 端）

| 路径 | 类别 |
|---|---|
| `packages/app-client/src/client/useKimiWebClient.ts` | 引擎行为限制 |
| `packages/app-client/test/modelSwitchConfirmGate.test.ts` | 测试适配 |

### 4.6 其他测试文件（26 件，其余测试文件）

| 路径 | 类别 |
|---|---|
| `packages/agent-core-v2/test/agent/loop/journal.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/agent/permissionMode/permissionMode.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/agent/profile/binding.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/agent/toolSelect/toolSelect.e2e.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/app/agentProfileCatalog/profile-shared.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/features/goal/injection/goalInjection.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/features/plan/injection/planModeInjection.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/features/plan/plan.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/features/skill/catalog/skill-tool-manager.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/harness/agent.ts` | 测试适配 |
| `packages/agent-core-v2/test/harness/snapshots.ts` | 测试适配 |
| `packages/agent-core-v2/test/session/agentLifecycle/profile/profiles.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/tool/tool.test.ts` | 测试适配 |
| `packages/app-client/test/conversation-events.test.ts` | 测试适配 |
| `packages/core/test/llm/settle.test.ts` | 测试适配 |
| `packages/core/test/tool/args.test.ts` | 测试适配 |
| `packages/core/test/tool/validate.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/features/notify/notifyUserNudge.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/features/notify/notifyUserNudgeService.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/features/notify/tools/notify-user.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/features/sessionInit/sessionInit.test.ts` | 测试适配 |
| `packages/kap-server/test/sessions.test.ts` | 测试适配 |
| `packages/node-sdk/test/sdk-rpc-client-v2.test.ts` | 测试适配 |
| `packages/node-sdk/test/session-prompt-events.test.ts` | 测试适配 |
| `tests/scenarios/prompt-cache.test.ts` | 测试适配 |
| `packages/agent-core-v2/test/integration/media/read-media-merged.test.ts` | 测试适配 |

### 4.7 仓库基建（11 件，仓库基建）

| 路径 | 类别 |
|---|---|
| `.github/workflows/custom-native-bundle.yml` | 仓库基建 |
| `.gitignore` | 仓库基建 |
| `AGENTS.md` | 仓库基建 |
| `apps/kimi-code/package.json` | 仓库基建 |
| `kimicode-backup-repo.sh` | 仓库基建 |
| `kimicode-ecr-check.py` | 仓库基建 |
| `kimicode-ledger-field-check.py` | 仓库基建 |
| `kimicode-ledger-fields.json` | 仓库基建 |
| `kimicode-sync.py` | 仓库基建 |
| `scripts/checks/baselines/oxlint-ratchet.json` | 仓库基建 |
| `scripts/checks/instructions.json` | 仓库基建 |

### 4.8 本线文档（11 件，本线文档）

| 路径 | 类别 |
|---|---|
| `docs/kimi-code-tower模式说明书.md` | 本线文档 |
| `docs/kimi-code上游功能域地图.md` | 本线文档 |
| `docs/kimi-code上游演化百科索引.md` | 本线文档 |
| `docs/kimi-code上游演化路线.md` | 本线文档 |
| `docs/kimi-code定制与上游耦合分析.md` | 本线文档 |
| `docs/kimi-code定制清单.md` | 本线文档 |
| `docs/kimi-code定制线ECR变更台账.md` | 本线文档 |
| `docs/kimi-code定制线参照手册.md` | 本线文档 |
| `docs/kimi-code定制线演进图.md` | 本线文档 |
| `docs/kimi-code定制线维护手册-v4.md` | 本线文档 |
| `docs/备份-kimi-code定制线维护手册-v4-20261127.md` | 本线文档 |

---

## 五 一件容易混淆之事：提示词文件多于定制面

仓库中进入模型上下文的提示词文件共 79 件，口径为 `packages/agent-core-v2/src` 与 `apps/kimi-code/src` 下被 `.ts` 以 `?raw` 导入之 `.md`（2026-11-25 第 19 轮复核实测：`grep -rn "?raw" --include='*.ts' packages/agent-core-v2/src apps/kimi-code/src` 命中 80 行，其中 `packages/agent-core-v2/src/env.d.ts` 那一行为 `declare module '*?raw'` 之类型声明、非导入，扣除后为 79 行导入）。按本线改动分组：

| 组 | 件数 | 语言 |
|---|---|---|
| 工具描述中文化 | 68 | 中文 |
| 压缩模板中文化 | 3 | 中文 |
| 本线未改（英文原样） | 8 | 英文 |

**口径边界**：`?raw` 在全仓 `git grep` 下命中数百行，其中多数不是提示词，而是桌面端与前端包之图标导入（`~icons/*` 下之 svg）、`.vue` 源文件导入、以及 `vite-preset` 之测试。此等不进入模型上下文，不得计入本节。判据为「被 `agent-core-v2` 或 `kimi-code` 之 `.ts` 以 `?raw` 导入之 `.md`」，非全仓所有 `?raw`。

源码中文常量所改者，为 `.ts` 中之常量（`profile-shared.ts`、`compactionHandoff.ts`、`goalInjection.ts`、`notifyUserNudge.ts`、`compactionInstruction.ts`），不在此 79 件 `.md` 之内。提示文本改写之配套测试断言亦不在。

这意味着：上游改动上述未改之 8 件英文文件时，本线无对应改动，读一遍 diff 判影响即可；改动工具描述中文化、压缩模板中文化、源码中文常量、提示文本改写四类文件时，须交使用者审核。

---

## 六 如何重新核对

全部命令在仓库根目录执行。先确认分支为 `rz-custom`，以 `git branch --show-current` 核之。

**其一，定制面共几件、每件改了多少行**。

新版流程下最可靠之口径，为「最近一笔上游树提交至 HEAD」之差异，因其即 ECR 层之内容。

```sh
git log -n 50 --format='%h %s' origin/main..HEAD
```

找到最近一笔以 `Merge origin/main` 开头、message 含「取上游树」之提交，记作 `<上游树提交>`。

```sh
git diff --name-status "<上游树提交>"..HEAD
git diff --shortstat "<上游树提交>"..HEAD
```

两点说明。其一，亦可径用 `git merge-base HEAD origin/main` 求基点：一轮同步之后，`merge-base` 落于本轮合入之上游端点，两种口径所得差异相同。其二，上一轮 ECR 层与本轮 ECR 层之差异，以 `git diff <上一轮ECR层>..<本轮ECR层>` 看，它等于本轮新增或调整之定制。上一轮 ECR 层即最近一笔上游树提交之第一父。

**其二，每件定制最后一次由哪笔提交改**。

```sh
git log -n 50 --format='%h %s' HEAD -- <文件路径>
```

首行即最后一次改动该文件之提交。新版流程下应为 ECR 层那笔或其后之某笔定制提交，不应为 `Merge origin/main`。若首行仍为 `Merge origin/main`，说明该文件系 2026-11-11 换基底之前由合并提交带入，查那次改动须至 `archive/rz-custom-merge-20261111` 分支。

**其三，逐件之改动内容**。

```sh
git diff "<上游树提交>"..HEAD -- <文件路径>
```

**其四，哪些提示词文件进入模型上下文**。

```sh
grep -rn '?raw' --include='*.ts' packages/agent-core-v2/src apps/kimi-code/src
```

输出中每一行 `.md?raw` 对应一个提示词文件。按 `path/to/file.ts:行号:'…md?raw'` 之形态解析出 `.md` 之仓库内路径，去重后得总量。

**其五，某件定制在上游是否亦改过**。

```sh
git diff --no-renames --name-status "<上游树提交>^2"..origin/main -- <文件路径>
```

`<上游树提交>^2` 为该笔合并之第二父，即上一轮合入之上游端点；自它至当前 `origin/main`，即上游本轮所改。不得用 `^1`：第一父为上一轮同步结束时本线之末尾，自它算起会把本线全部定制算入差异。输出非空表示上游亦改过，按作业规程 2.2 与 2.3 处置。同步结束后 `<上游树提交>^2` 恰等于 `origin/main`，故新一轮开始前跑此命令输出必为空；欲读上游本轮所改，须先 `git fetch origin`。

**其六，哪些 `.md` 进入模型上下文，哪些只供文档站**。

判据为有无被 `.ts` 以 `?raw` 导入。`docs/en/` 与 `docs/zh/` 下之页面供 VitePress 文档站，不进入模型上下文；`.agents/skills/` 下之说明供开发本仓库者阅读，亦不进入。进入模型上下文者，只有 `packages/agent-core-v2/src/` 下被导入之那批。

---

## 七 如何维护本清单

其一，每次上游同步完成、定制面有增删时更新本清单。所更新者为表格行，非叙述。

其二，不写死件数与行数。件数写「以当次命令实测为准」，或写实测值并同时载采集日期与取数命令。

其三，新增一件定制时，先在台账立号登记，再于本清单加一行并写明类别与所属区域，两处互相引用。

其四，八个类别固定，不新增类别。遇归不进任何一类之新改动，先判其属「改变模型读到之内容」抑或「改变引擎行为」：前者归工具描述中文化、压缩模板中文化、源码中文常量、提示文本改写四类中最接近者，后者归引擎行为限制。

其五，区域划分随台账。台账区域调整时，本清单同步调整。

