# kimi-code 定制线 ECR 变更台账

本文件是本线全部变更的单一权威记录。与 `docs/kimi-code定制线维护手册-v4.md` 的分工：手册是程序（怎么做），本台账是档案（改了什么、为什么、谁批准、现在还在不在）。两份冲突时以本台账为准。

本文件的读者与手册相同：接手的 AI 会话（没有任何上下文，只知道仓库路径）与不熟悉代码的用户。因此每条记录都要写清两件事：**当时做了什么**，以及**从哪一轮或哪一笔起不再适用**。

---

本文件按区域组织。第一节为总表,列出全部编号、主题、实施提交、状态与所属区域;第二节为生效条目正文,按区域分组;第三节为已作废条目,集中置于文末;第四节以下为暂缓登记、维护纪律、判据表与历史注记。判据表仍在本文件,`python3 kimicode-ecr-check.py` 以它为唯一数据源,位置与节名不变。

---

## 释义

| 词 | 含义 |
|---|---|
| **ECR** | 本线变更登记编号，形态 `ECR-YYMM-NNN`。`YY` 是立项年后两位，`MM` 是立项月，`NNN` 是当月顺序号。编号一经分配不改写，永不携带上游版本号（版本会过期，年月不会） |
| **条目** | 台账里的一节，对应一个编号 |
| **件** | 条目里描述的一个定制文件 |
| **上游端点** | 上一轮同步合入的那个上游提交 |
| **ECR 层提交** | 一轮同步的第二笔提交，只含本线改动 |
| **期后注记** | 条目末尾追加的带日期段落，记录上游后续改动对本条的影响 |
| **失效点** | 本条从哪一轮同步或哪一笔提交起不再适用。每条都写明，没有失效点的表示仍然生效 |
| **判据表** | 本文件第六章的表格。`python3 kimicode-ecr-check.py` 以它为唯一数据源 |

早期条目里出现过 `KC-vX.Y-ZZZ` 这个曾用编号，那是 2026-08 换编号体系之前的旧名，在各条目的括注里保留以便对照旧文档。

## 状态取值

七种。前四种是 2026-08-27 初版口径，后三种是 2026-11-13 新增。

| 状态 | 含义 |
|---|---|
| `proposed` | 已提出，待用户决定 |
| `active` | 用户已同意，排期中 |
| `done` | 已实施且验证证据在案，**当前树上仍然生效** |
| `dropped` | 上游删除承载文件，整条不再存在 |
| `partial-dropped` | 部分件作废，**剩余件仍生效**；作废的是哪几件写在状态行括注里 |
| `reverted` | 本线主动交回上游（与上游逐字相同），定制不再存在 |
| `superseded` | 被后续条目重做覆盖，承接去向写在状态行括注里 |

**后三种为什么新增**：此前作废只记在期后注记里，正文状态字段仍写 `done`，读正文的人会以为改动还在。把作废标在状态字段上才可读。2026-11-13 首次全量存在核查实测出 5 条处于这种状态。

## 当前状态分布

本表按 2026-12-25 第二批当次解析重算(新增 ECR-2612-034、ECR-2612-035;ECR-2612-033 因上游删除 runtime-context.md 改判 `partial-dropped`;ECR-2611-020 因上游删除 agent-background-disabled.md 改判 `partial-dropped`),口径为逐条目读取 `现状:` 或 `状态:` 行取首个状态词;ECR-2612-007 仅见于总表与判据表、无正文条目，未计入本表。前次快照(2026-12-19)新增 ECR-2612-032;更早快照(2026-12-18)新增 ECR-2612-031;再早快照(2026-12-17)新增 ECR-2612-030;再早快照(2026-12-13)新增 ECR-2612-026;再早快照(2026-12-12)新增 ECR-2612-015 至 ECR-2612-025;再早快照(2026-12-11 第 41 轮同步后)新增 ECR-2612-011 至 ECR-2612-014,并把 ECR-2608-003 改判 `superseded`。（2026-12-26 第 52 轮重算：新增 ECR-2612-036 为 `done`，done 89、合计 101；2026-12-26 新增 ECR-2612-037、ECR-2612-038、ECR-2612-039 均为 `done`，done 92、合计 104）

| 状态 | 条数 | 编号 |
|---|---|---|
| `done` | 92 | 2608-001、2608-002、2608-004、2608-005、2608-006、2608-007、2610-001、2610-002、2610-003、2610-004、2610-006、2610-008、2610-009、2611-001、2611-002、2611-004、2611-005、2611-006、2611-007、2611-008、2611-009、2611-010、2611-011、2611-012、2611-013、2611-014、2611-015、2611-016、2611-017、2611-018、2611-019、2611-021、2611-022、2611-023、2611-024、2611-025、2611-026、2611-027、2611-028、2611-029、2611-030、2611-031、2611-032、2611-033、2611-034、2611-035、2611-036、2611-037、2611-038、2611-039、2611-040、2611-041、2611-042、2611-043、2611-044、2612-001、2612-002、2612-003、2612-004、2612-005、2612-006、2612-008、2612-009、2612-010、2612-011、2612-012、2612-013、2612-014、2612-015、2612-016、2612-017、2612-018、2612-019、2612-020、2612-021、2612-022、2612-023、2612-024、2612-025、2612-026、2612-027、2612-028、2612-029、2612-030、2612-031、2612-032、2612-034、2612-035、2612-036、2612-037、2612-038、2612-039 |
| `partial-dropped` | 10 | 2608-008、2608-009、2608-010、2608-011、2608-012、2609-001、2610-007、2611-003、2611-020、2612-033 |
| `superseded` | 2 | 2608-003、2610-005 |
| 合计 | 104 | — |

**分布会随每轮同步变化**。引用前当次跑 `python3 kimicode-ecr-check.py` 重算,不要照抄此表。作废条目的逐件失效原因写在各条的「现状」行,第三节另有集中说明。

## 字段构成

每条七项（2026-08-27 初版采用）：编号与主题、动机、改动内容、权衡记录、实施提交、验证证据出处、状态与失效点。

**字段缺项现状(2026-11-30,65 条基数)**:以下数字由 `python3 kimicode-ledger-field-check.py` 当次实测给出,按其六项必备字段与同义写法口径统计,与旧版按字面统计之结果不同,以脚本输出为准。历史缺项已冻结于 `kimicode-ledger-fields.json`,新增条目出现缺项即报错。

**缺项处置规定**:缺项不得凭推断补写。台账所载者为当时之记录,事后推断填入,读者会当作当时的权衡,较缺项更坏。补写之唯一合法依据为当时的实施记录,即当轮之日志、CONTEXT 或提交说明;此类记录多在 `/tmp` 下且已过保质期,不可复现者保持缺项,并在本节列出。

下表为 2026-11-30 脚本实测之结果，逐条口径以脚本输出为准。

| 缺项 | 条数 | 条目 |
|---|---|---|
| 权衡记录 | 12 | 2608-001、2608-002、2608-003、2608-004、2608-007、2608-011、2608-012、2610-001、2610-003、2610-004、2610-007、2611-001 |
| 验证证据 | 4 | 2608-003、2608-006、2608-008、2608-010 |
| 改动内容 | 1 | 2610-009 |

另有三条在脚本口径下已判为齐全,但其「权衡记录」为原条目的「边界登记」或「力度取舍」,与本表口径不同,故不计入缺项;此三条为 2608-010、2611-002 与 2610-009(后者缺改动内容)。

---

## 一 总表

五列:编号、主题、实施提交、状态、区域。实施提交取该条正文中出现的首个提交 hash;无提交形态者(环境文件、合并期随笔实施)写作 `—`,以正文说明为准。

| 编号 | 主题 | 实施提交 | 状态 | 区域 |
|---|---|---|---|---|
| ECR-2608-001 | 压缩指令模板中文化 | 1bb48d37f | done | 压缩域 |
| ECR-2608-002 | 压缩摘要前缀中文化 | 04ffc9445 | done | 压缩域 |
| ECR-2608-003 | 压缩后用户原始消息最小残片保留（已被 ECR-2612-012 取代） | 04ffc9445 | superseded | 压缩域 |
| ECR-2608-004 | 省略标记文案中文化并适配全新行为语义 | 04ffc9445 | done | 压缩域 |
| ECR-2609-001 | 恢复指针机制告知面摘除(行为层保留为死能力) | 35445edfe | partial-dropped | 压缩域 |
| ECR-2610-001 | 2.1.1 合并期恢复指针告知面与模板比例性处置 | 7228a3a9c | done | 压缩域 |
| ECR-2611-033 | 压缩域 token 估算改用上一次请求的实测值 | 16db156fa | done | 压缩域 |
| ECR-2611-034 | 压缩失败在活跃会话的 Web 警告通道可见 | c2d85752b | done | 压缩域 |
| ECR-2611-036 | 三处面向模型的英文提示中文化 | da768067e | done | 压缩域 |
| ECR-2608-012 | 工具描述环境纪律适配(暂缓批次收口,四件) | 1bb48d37f | partial-dropped | 提示词与工具描述中文化 |
| ECR-2610-003 | bash.md 管道纪律补 hook 拦截说明与快照重录 | 590c63b6b | done | 提示词与工具描述中文化 |
| ECR-2610-006 | explore 子代理禁用(profiles.ts 一行改动) | — | done | 提示词与工具描述中文化 |
| ECR-2610-008 | 工具描述瘦身对齐上游(十件工作区改动) | — | done | 提示词与工具描述中文化 |
| ECR-2611-001 | 提示词中文表述重写(19 件工具描述与三段系统提示词散文) | f52d86bb5 | done | 提示词与工具描述中文化 |
| ECR-2611-002 | 提示文本的 AskUserQuestion 清理重做(ECR-2610-005 的重做) | 1d8381a5b | done | 提示词与工具描述中文化 |
| ECR-2611-005 | skill 清单在 Skill 工具禁用时仍注入(跟随上游 11d9fda8e 并中文化) | 11d9fda8e | done | 提示词与工具描述中文化 |
| ECR-2611-020 | permission 注入、skill 与 agent 变体、notify、sessionInit 七份文案中文化 | — | done | 提示词与工具描述中文化 |
| ECR-2611-021 | CODER_ROLE 常量中文化 | — | done | 提示词与工具描述中文化 |
| ECR-2611-029 | 内置技能九份提示词中文化与标准表述统一 | aa7d508fc | done | 提示词与工具描述中文化 |
| ECR-2611-030 | 系统提示词与注入提醒中文化 | 7fc5cdd4b | done | 提示词与工具描述中文化 |
| ECR-2611-035 | NotifyUser 会话恢复判定兼容本线中文提示 | 0cc71cd38 | done | 提示词与工具描述中文化 |
| ECR-2611-017 | 删除 tower worker 写入面守卫并改写任务书描述 | — | partial-dropped | tower 域 |
| ECR-2611-018 | 解除 mission 标题的 ASCII 限制(不新增 slug 字段) | b010100 | partial-dropped | tower 域 |
| ECR-2611-019 | tower 注入提醒与工具描述中文化(17 份 markdown)并落地四层优先序 | — | partial-dropped | tower 域 |
| ECR-2611-022 | tower 注入提醒频率由每 2/5 轮放宽到每 15/25 轮 | — | done | tower 域 |
| ECR-2611-023 | tower 工具返回与呈现文案中文化(第二层) | eb0a57343 | partial-dropped | tower 域 |
| ECR-2611-024 | worker 任务书运行时追加用户 SYSTEM.md(基线硬编码保留) | 6f9512184 | dropped | tower 域 |
| ECR-2611-027 | tower 中文化措辞审核、协议口径统一与注入频率定值 | 619d1a796 | done | tower 域 |
| ECR-2611-031 | tower 提示词两处非交互分支补回与测试夹具会话缺口修复 | 98861e8f2 | done | tower 域 |
| ECR-2611-032 | tower 模式说明书按当前源码逐条复核 | 2c9c2f429 | done | tower 域 |
| ECR-2608-006 | v2 引擎权限规则注入修复 | — | done | 权限、工具管控与参数校验 |
| ECR-2610-002 | 工具参数校验数字类型归一(mimo line_offset 字符串化修复) | aced52f21 | done | 权限、工具管控与参数校验 |
| ECR-2610-004 | 禁用清单增补五件工具(环境文件,无提交) | — | done | 权限、工具管控与参数校验 |
| ECR-2608-005 | 打包版本号加 `-custom` 后缀 | 78547e2c1 | done | 同步流程、脚本与仓库基建 |
| ECR-2608-007 | `.gitignore` 排除 tmp/测试环境 目录(含真实凭证的夹具目录不入库) | bea36cf9f | done | 同步流程、脚本与仓库基建 |
| ECR-2610-009 | 合并 origin/main(2.4.1 区间 104 笔)冲突处置与合并期适配 | — | done | 同步流程、脚本与仓库基建 |
| ECR-2611-004 | 第 16 轮上游同步(2.5.3 到 2.6.0, 21 笔) | aced52f21 | done | 同步流程、脚本与仓库基建 |
| ECR-2611-006 | 第 17 轮上游同步(2.6.0 到 2.6.1, 16 笔) | 8d939f7dc | done | 同步流程、脚本与仓库基建 |
| ECR-2611-007 | 第 18 轮上游同步(2.6.1 到 2.7.2, 80 笔) | 83e4dde93 | done | 同步流程、脚本与仓库基建 |
| ECR-2611-008 | 第 19 轮上游同步(2.7.3 到 2.7.3+69 笔, 上游 `48cdb62be`) | 48cdb62be | done | 同步流程、脚本与仓库基建 |
| ECR-2611-009 | 第 20 轮上游同步(2.7.3 到 2.8.0, 51 笔, 上游 `90c3ca6b0`) | 90c3ca6b0 | done | 同步流程、脚本与仓库基建 |
| ECR-2611-010 | 第 21 轮上游同步(2.8.0 到 2.8.0+49 笔, 上游 `7f7171709`) | 7f7171709 | done | 同步流程、脚本与仓库基建 |
| ECR-2611-011 | 第 22 轮上游同步(2.8.0+49 笔 到 2.8.1, 13 笔, 上游 `132b91e41`) | 132b91e41 | done | 同步流程、脚本与仓库基建 |
| ECR-2611-012 | 第 23 轮上游同步(2.8.1 到 2.8.1+10 笔, 上游 `d5263af02`) | d5263af02 | done | 同步流程、脚本与仓库基建 |
| ECR-2611-013 | 同步脚本的 ECR 层提交标题同时写交集件数与冲突件数 | c129c6fd0 | done | 同步流程、脚本与仓库基建 |
| ECR-2611-014 | 台账注记核查脚本改用序列比对替代行号对位 | — | done | 同步流程、脚本与仓库基建 |
| ECR-2611-015 | 第 24 轮上游同步(2.8.1+10 笔 到 2.8.1+43 笔, 上游 `e1ff93808`) | e1ff93808 | done | 同步流程、脚本与仓库基建 |
| ECR-2611-016 | 第 25 轮上游同步(2.8.1+43 笔 到 2.8.1+58 笔, 上游 `cc10b4bb7`) | cc10b4bb7 | done | 同步流程、脚本与仓库基建 |
| ECR-2611-026 | 第 27 轮上游同步(上游 `a6ac07d13`,27 笔) | a6ac07d13 | done | 同步流程、脚本与仓库基建 |
| ECR-2611-028 | 仓库规则文件融合与检查豁免登记 | a39d63f5c | done | 同步流程、脚本与仓库基建 |
| ECR-2611-037 | 手册定制面件数改为当次实测口径 | 777420ebe | done | 同步流程、脚本与仓库基建 |
| ECR-2611-038 | 同步脚本新增预演与语义校验三个子命令 | 39ab0028f | done | 同步流程、脚本与仓库基建 |
| ECR-2611-039 | 手册补第三类处置判据与英中对照表 | 29d723182 | done | 同步流程、脚本与仓库基建 |
| ECR-2611-040 | 维护手册拆为作业规程与参照手册并改写为公文式表述 | 2927d89ba | done | 同步流程、脚本与仓库基建 |
| ECR-2611-041 | 台账按区域重组并置作废条目于文末 | 08441559e | done | 同步流程、脚本与仓库基建 |
| ECR-2611-042 | 定制清单按区域重写并补齐全部定制件 | 695cddd74 | done | 同步流程、脚本与仓库基建 |
| ECR-2611-043 | 新增台账七字段核查脚本并冻结历史缺项 | b6ed0f694 | done | 同步流程、脚本与仓库基建 |
| ECR-2611-044 | 参照手册待验证登记改写与台账缺项处置规定 | 814585c4f | done | 同步流程、脚本与仓库基建 |
| ECR-2612-001 | 第 31 轮上游同步（上游 `7ed09816d`，26 笔）与中文化断言适配 | e5b8f130e | done | 同步流程、脚本与仓库基建 |
| ECR-2612-002 | 第 32 轮上游同步（上游 `8bf8ba3c8`，30 笔）与版本行递进至 2.8.6-custom | 1b45ae1c9 | done | 同步流程、脚本与仓库基建 |
| ECR-2612-003 | 第 33 轮上游同步（上游 `262d0ce45`，22 笔）、Node 门槛升至 24.16.0 与版本行递进至 2.8.7-custom | 2fc06d954 | done | 同步流程、脚本与仓库基建 |
| ECR-2612-004 | 第 34 轮上游同步(上游 `20f6d829a`,66 笔) | afc679a6d | done | 同步流程、脚本与仓库基建 |
| ECR-2612-005 | 第 35 轮上游同步(上游 `ca24c469b`,17 笔)与二次出包 | 74290ee1e | done | 同步流程、脚本与仓库基建 |
| ECR-2612-006 | 第 36 轮上游同步(上游 `de1460e71`,72 笔) | def77448b | done | 同步流程、脚本与仓库基建 |
| ECR-2612-007 | tower 中文化与三处行为定制在 sandbox 新结构重建 | ab5e72121 | done | tower 域 |
| ECR-2612-008 | 第 38 轮上游同步(上游 `f82928e44c`,57 笔)与版本行递进至 2.9.2-custom | 813454c3d | done | 同步流程、脚本与仓库基建 |
| ECR-2612-009 | tower 模式说明书按 TowerExec 结构重写与定制清单 tower 域重列 | 4135335e7 | done | tower 域 |
| ECR-2612-010 | 第 40 轮上游同步（上游 `25a619c3`，46 笔）与版本行递进至 2.9.3-custom | 408383dab | done | 同步流程、脚本与仓库基建 |
| ECR-2612-011 | 第 41 轮上游同步（上游 `25a619c3` 至 `e9370caa`，51 笔） | 7b29e73db | done | 同步流程、脚本与仓库基建 |
| ECR-2612-012 | 压缩域回到双零：压缩产物不保留任何用户原始消息 | 7b29e73db | done | 压缩域 |
| ECR-2612-013 | tower 中文化补译十件与 agent 工具描述对齐上游 | 7b29e73db | done | tower 域 |
| ECR-2612-014 | 同步脚本 finish 只把同步清单覆盖的路径写入索引 | — | done | 同步流程、脚本与仓库基建 |
| ECR-2612-015 | cron 三件工具描述按上游新版重译 | — | done | 提示词与工具描述中文化 |
| ECR-2612-016 | journal.test.ts 压缩恢复断言按双零形态改写 | — | done | 压缩域 |
| ECR-2612-017 | goal 四件工具描述按上游新版重译 | — | done | 提示词与工具描述中文化 |
| ECR-2612-018 | task 两件工具描述按上游新版重译 | — | done | 提示词与工具描述中文化 |
| ECR-2612-019 | testkit-model 目录列表断言按本线中文串改写 | — | done | 提示词与工具描述中文化 |
| ECR-2612-020 | 出包暴露之手册修订与同步脚本四项子命令 | — | done | 同步流程、脚本与仓库基建 |
| ECR-2612-021 | 出包脚本 kimicode-package.py 三项子命令 | — | done | 同步流程、脚本与仓库基建 |
| ECR-2612-022 | Agent 工具类型列表收窄至 coder 与 repo-explore 环境件去除 | — | done | 提示词与工具描述中文化 |
| ECR-2612-023 | 第 42 轮上游同步（上游 `e9370caa` 至 `23c7d20173`，12 笔）与版本行递进至 2.10.1-custom | e811c8042 | done | 同步流程、脚本与仓库基建 |
| ECR-2612-024 | read 两件工具描述滞后修补 | c7fd6e073 | done | 提示词与工具描述中文化 |
| ECR-2612-025 | 同步脚本 finish 对上游删除清单放行 | 001d1c9c9 | done | 同步流程、脚本与仓库基建 |
| ECR-2612-027 | 第 45 轮上游同步（上游 `23c7d20173` 至 `3d53fcf622`，90 笔）与 oauth→account 包名跟随 | e0e63ee40 | done | 同步流程、脚本与仓库基建 |
| ECR-2612-026 | tower 注入判定修复与压缩后全量提醒恢复 | 24e29ea1a | done | tower 域 |
| ECR-2612-028 | Edit 与 Write 工具描述按现行并行规则与上游口径修正 | 0f9084be2 | done | 提示词与工具描述中文化 |
| ECR-2612-029 | 工具描述按现役 hook 规则修正与禁用工具引用清理 | 6d7d46cb9 | done | 提示词与工具描述中文化 |
| ECR-2612-030 | 第 47 轮上游同步（上游 `3d53fcf622` 至 `e53db4ee83`，41 笔）与压缩、任务、子代理目录迁移路径跟随 | 6d9cccae9c | done | 同步流程、脚本与仓库基建 |
| ECR-2612-031 | 第 48 轮上游同步（上游 `e53db4ee83` 至 `d02365f0f2`，52 笔） | c99f104250 | done | 同步流程、脚本与仓库基建 |
| ECR-2612-032 | 第 49 轮上游同步（上游 `d02365f0f2` 至 `bfc92de513`，14 笔） | 340b1baab6 | done | 同步流程、脚本与仓库基建 |
| ECR-2612-033 | 第 50 轮上游同步（上游 `bfc92de513` 至 `93c9c80260`，126 笔，分两批）与提示词机制迁移中文化 | 29e858fd6f | done | 同步流程、脚本与仓库基建 |
| ECR-2612-034 | 第 51 轮上游同步第一批（上游 `93c9c80260` 至 `3afb31273c`，119 笔） | 2eb295fd4e | done | 同步流程、脚本与仓库基建 |
| ECR-2612-035 | 第 51 轮上游同步第二批（上游 `3afb31273c` 至 `bb922e4983`，141 笔）与提示词静态化适配 | 715459f3ba | done | 同步流程、脚本与仓库基建 |
| ECR-2612-036 | 第 52 轮上游同步（上游 `bb922e4983` 至 `b097f5bf81`，43 笔） | 2a74c91786 | done | 同步流程、脚本与仓库基建 |
| ECR-2612-037 | environment_snapshot 提醒去除工作目录树渲染 | ee8bf0208f | done | 引擎行为限制 |
| ECR-2612-038 | environment_snapshot 环境提醒中文化并同步过滤标记 | 79aa5a2f67 | done | 提示词与工具描述中文化 |
| ECR-2612-039 | 同步与出包脚本去重口径、断言替换边界及提示修正 | c3b1ca0d75 | done | 同步流程、脚本与仓库基建 |
| ECR-2611-025 | 清理 fullCompaction 测试未用声明并降棘轮基线 | a6ac07d13 | done | 测试适配 |
| ECR-2608-008 | 系统提示词工具表述修改与 AskUserQuestion 禁用 | c5f3e8052 | partial-dropped | 已作废 |
| ECR-2608-009 | 压缩域测试适配到中文化后的行为(原失败豁免清单不再维护) | b263e80ff | partial-dropped | 已作废 |
| ECR-2608-010 | 工具描述文档中文化(第一批,活跃域二十二件) | 0325b755d | partial-dropped | 已作废 |
| ECR-2608-011 | 测试域失败清零批处理(路径解码,断言适配与 token 断言弱化) | 1d8381a5b | partial-dropped | 已作废 |
| ECR-2610-005 | 渲染面 AskUserQuestion 死引用清理 | 37a52ec95 | superseded | 已作废 |
| ECR-2610-007 | plan 域全会话禁用(子代理类型与 Plan 模式工具) | 1d8381a5b | partial-dropped | 已作废 |
| ECR-2611-003 | 定制面压成单一历史 ECR 层并把基底换到 2.5.3 | 11d9fda8e | partial-dropped | 已作废 |

合计 82 条。

---

## 二 生效条目正文

按区域分组。每组内的条目顺序按编号。作废条目不在本节,见第三节。

#### 区域一 压缩域

### ECR-2608-001 压缩指令模板中文化

现状：done，仍生效。失效点：无。判据见第六章。

1. 动机:引擎每次压缩都读取这份模板指导摘要写作;英文模板使摘要语言,结构不可控,也无法携带本线的摘要纪律要求.
2. 改动内容:`packages/agent-core-v2/src/agent/fullCompaction/compaction-instruction.md` 整文替换为中文版,现行 33 行(2026-09-05 当次实测):一,机制事实四条(保留内容/用户消息处理/更早摘要合并/TODO 附加);二,对 system 提示各部分的场景化细化五部分节点(任务与决定/推理与证据链/心智状态/缺口/接续方式);三,输出形态;末行 `${custom_instruction_block}` 占位符保留.摘要体系形态为 2026-08-29 用户批准的摘要体系改造,2026-08-30 由 `1bb48d37f` 定型.
3. 实施提交:`04ffc9445`(初始中文化),`1bb48d37f`(摘要体系化定型).
4. 验证证据出处:REST 自动化验收与隔离 TUI `/compact` 两路径实测摘要均为中文且结构完整;持续验证入口=维护手册 2.7 第 8 项的内容级 grep 判据「本次对话即将被压缩」计数大于等于一(旧写作"5.2 与 4.5",均为 2026-11-12 重写前的旧版节号).
5. 状态:done.
   【2026-12-11 期后注记(第 41 轮上游同步):`compaction-instruction.md` 第 7 行压缩产物结构改为「开头的一条系统标记；本摘要本身；以及压缩切点之后保留的消息」,第 9 行改为「被压缩的历史用户消息不保留任何片段」,两行随 ECR-2612-012 的双零方案改写。判据「本次对话即将被压缩」仍命中 1 处,本条状态维持 done。】

### ECR-2608-002 压缩摘要前缀中文化

现状：done，仍生效。失效点：无。判据见第六章。

1. 动机:每轮压缩后在上下文末端插入的前缀句原文是英文系统文案;它是指引下一任 AI 会话如何使用摘要的门户文件,必须与本线方法论一致.
2. 改动内容:`packages/agent-core-v2/src/agent/contextMemory/compaction-summary-prefix.md` 现行形态 6 行四条规则(2026-09-03 当次 Read 逐字确认)--规则 1 先做会话基础恢复,规则 2 摘要为线索非完成证明,规则 3 生效约束清单为权威汇总且冲突时直接询问用户确认,规则 4 残片口径.残片口径随 ECR-2608-003 最小残片方案写入(2026-08-27),摘要体系化定型随 2026-08-29 用户批准的摘要体系改造(2026-08-30).
3. 实施提交:`04ffc9445`(初始中文化与残片口径重写),`1bb48d37f`(摘要体系化定型).
4. 验证证据出处:本 CLI 会话实际收到的压缩衔接包即为此模板渲染成品,四条规则逐字在场;台账特征句判据见维护手册 2.7 第 8 项 grep 判据「本次对话已被压缩以腾出上下文」(旧写作"手册 4.5",该节是旧版手册节号).
5. 状态:done.

### ECR-2608-003 压缩后用户原始消息最小残片保留（已被 ECR-2612-012 取代）

现状：superseded，承接去向 ECR-2612-012。失效点：2026-12-11 第 41 轮上游同步，ECR 层提交 `7b29e73dbd`。判据表原三行「至少 1 处」改为「零处」，语义为本条定制在 `compactionHandoff.ts` 中已不存在。

1. 动机:脱离场景的历史用户原话在后续会话中产生系统性危害(误导判断,诱导迎合式回应,占用预算);且只要存在"原始消息仍会被保留"的事实,执行摘要写作的模型就会误以为信息还有备用承载处而不写全.两条危害均在本 CLI 会话中有第一手实证.
2. 改动内容(四处联动,缺一即为不自洽的不完整方案):
   1. `compactionHandoff.ts` 双常量(当次 grep 验证于 `:8-9`):总预算 `COMPACT_USER_MESSAGE_MAX_TOKENS` 为 `2`,最老段额度 `COMPACT_USER_MESSAGE_HEAD_TOKENS` 为 `1`(token 单位)--压缩产物固定为省略标记加摘要加两条一字符级截断残片的结构;
   2. `fullCompaction/compaction-instruction.md` 两处段落重写:与最小残片行为一致的表述--一切实质性信息必须自足写入摘要,其后不存在任何原始消息;
   3. `contextMemory/compaction-summary-prefix.md` 规则 3 重写为残片口径(原始消息仅留两处一字符级截断残片,摘要为唯一准据,见 ECR-2608-002);
   4. 省略标记文案中文化(见 ECR-2608-004).
3. 关键性质:会话恢复是对 wire 事件流的完整重放并以当前常量重新计算保留选择,因此本改动对一切旧会话自动追溯生效;wire.jsonl 中原始事件全文物理留存于磁盘,任何被摘掉的原始内容均可人工复核--满足"正文可审核,可查看,透明可见"的目标属性.
4. 实施提交:`04ffc9445`(2026-08-27 用户选择放弃双零方案，最小残片方案定案后实施).
5. 状态:superseded(2026-12-11 改判).沿革:2026-08-27 因 `contextTranscript.ts:133` 的摘要消息裸 push 绕过计数助手,致 `recoverFoldedLength` 分支二守卫 `compactedCount < foldedLength` 恒为假而成为死分支,双零方案不可行,改取最小残片;2026-12-11 第 41 轮同步复核,上游已删除 `contextTranscript.ts`,`recoverFoldedLength` 与 `foldedLength` 于 `packages/agent-core-v2/src` 零命中,技术障碍消失,使用者裁定回到双零,实施见 ECR-2612-012.

### ECR-2608-004 省略标记文案中文化并适配全新行为语义

现状：done，仍生效。失效点：无。

1. 动机:`buildCompactionElisionText` 生成的标记是上下文中唯一的机制注入物(大改后更是如此),原为英文模板字符串,读者无法辨识其来源与含义;且原措辞描述的是"中间被丢弃"的旧形态.
2. 改动内容:`compactionHandoff.ts` 的 buildCompactionElisionText 函数内字符串模板整体替换为中文,措辞与新行为一致(头部此前的全部用户原始消息均已弃置,实质内容由会话末尾的摘要承载,此处数字为被移除的总 token 量级);现行文案无「全部」二字(当次 Read 验证于 `compactionHandoff.ts:143-147`).
3. 实施提交:`04ffc9445`(与 003 同笔).
4. 验证证据出处:文字改动经人工通读渲染结果核对与定向测试覆盖(失败断言中收到的即新文案实物).
5. 状态:done.
   【2026-12-11 期后注记(第 41 轮上游同步):上游 `37e1da286b`(PR #6087)把保留策略自 `compactionHandoff.ts` 迁至 `packages/agent-core-v2/src/agent/contextMemory/compactionRetention.ts`,`buildCompactionElisionText` 随之迁移。本条的中文化定制随函数迁移仍生效,但文案内容已由 ECR-2612-012 按双零口径改写(增加「压缩产物中不保留任何用户原始消息的片段」一句)。判据表本条原行路径 `compactionHandoff.ts` 改为「零处」,新路径与新文案的判据归 ECR-2612-012。】

### ECR-2609-001 恢复指针机制告知面摘除(行为层保留为死能力)

现状：partial-dropped.失效点两处:C 点的 `readTool.ts` event log 引导消息删除已被 ECR-2610-001 反转(该轮取上游整文,保留新版引导句,2026-11-28 实测 HEAD 该文件仍然一句 `Kimi Code agent event log: read one record at a time (n_lines=1); ...`,且 blob 与 `origin/main` 同值 `35445edfe`);D 点的 `read.md` 事件日志读法句随 ECR-2610-008(2026-10-30)删除(2026-11-28 实测 HEAD 该文件 `wire.jsonl` 与 `事件日志` 均零命中,而 `a2652c5da` 版本各命中 1 次).仍生效:A 点模板第 3 条移除(2026-11-28 实测 `Context Recovery`,`恢复指针`,`事件日志留存` 三串在 `compaction-instruction.md` 均零命中),B 点页脚注入摘除(`fullCompactionService.ts` 的 `renderRecoveryFooter` 调用已删,`contextSummary: summaryText` 在位),保留为死代码的三件,以及行为层的落账与行号跟踪.

1. 动机:上游 0.41.0(提交 `b199e3326`,PR #3423)新增恢复指针机制--压缩时记录 wire 日志行区间(`wireLines` 落账),把「## Context Recovery」英文页脚(journal 路径+各窗口行号+读取指南)注入 model-facing contextSummary,并在引导面教模型「事件日志留存磁盘,恢复指针自动附加,长输出无须逐字复述,需要精确内容去读日志」.该机制的目的(PR 原文:"the model has no way to recover exact details the note dropped")是接受摘要丢细节,再提供日志补救.这与定制线 ECR-2608-003 的第一手实证直接冲突--只要模型知道还有备用承载处存在,写摘要时就会少写;其"无须逐字复述长输出"的许可与本线模板「命令与输出仅在支撑推理链时写入,逐字照录」纪律方向相反.决定性论据(用户 2026-09-05 提出):摘要中的命令/输出是写摘要模型当场核验过的证据(它能发现 grep 未命中,读错文件等执行异常),日志只是未经判断的原始堆积--省略输出把核验责任推给下个会话,违反可核验性要求.
2. 处置决定（用户 2026-09-05 确认）：目标不是删除功能，而是让所有模型可见面不再告知该功能存在；最小化改动，行为层与记录全部保留（原话："代码有只是死的"，原文如此）。
3. 改动内容(告知面四个):
   - A. `compaction-instruction.md` 第 3 条(上游新增句:事件日志留存磁盘,恢复指针自动附加,长输出无须逐字复述)**整条移除**,原第 4/5 条顺延为 3/4(现行 33 行四条机制事实);
   - B. `fullCompactionService.ts` 页脚注入摘除三处:删除 `renderRecoveryFooter` 调用,`contextSummary` 改为纯 `summaryText`,删除 footer token 补计;`captureWireLines` 落账与 `wireLines` 字段**保留**;
   - C. `readTool.ts` event log 引导消息**整段删除**(其末句承诺压缩笔记里有 primer,页脚摘除后失效);
   - D. `read.md:10` **保留**--工具能力描述(wire.jsonl 整行返回,grep 定位后 n_lines=1 逐条读),不建立"摘要省略→日志恢复"的连接,与保留的行为层自洽;
   - 保留为死代码(tsconfig 无 noUnusedLocals,编译不报):`renderRecoveryFooter` 方法,`contextRecovery.ts` 全文,`context-recovery-footer.md` 全文,`index.ts` export;
   - 保留为活的行为层(模型不可见):wireService 行号跟踪(`lineCount`/`lastContextClearLine`/`journalPath`),`read.ts` `EVENT_LOG_MAX_LINE_LENGTH`(150k 整行读),`readTool.ts` spill-exempt,`toolResultTruncationService.ts` `isWireJournalPath`,`compactionOps.ts` `fullCompactionWireRangesKey`,`contextMemory` 系 wireLines 字段;
   - 不在范围:contextBudget 提醒(`features/contextBudget/` 五文件,`strategy.ts` `budget()`,reminderService 注入)为独立 feature，另行决定。
4. 测试适配(实施结果):
   - `fullCompaction.test.ts` 恢复指针 describe 块:原 10 用例变 9--删除 footer token 计数用例;首用例反转为「records the journal line range but does not append a recovery pointer」(保留落账断言);多窗口用例改为「records continuous window line ranges after repeated compactions」(保留落账连续性断言,删页脚断言);context.clear 窗口起点用例保留落账断言,删 note 页脚断言;渲染断言去恢复指针引用;`:3335` 与 contextBudget 四用例保留;
   - 指令快照 7 处 `-u` 重录(模板第 3 条移除的机械刷新);
   - `read.test.ts` 引导消息断言反转(`not.toContain('Kimi Code agent event log')`);
   - 全量回归暴露的连带适配:`loop.test.ts` 与 `tool.test.ts` 各一处内联快照重录(0.41 合并取上游版后重录义务补漏,`-u` 4 处);`contextBudget.test.ts` 断言弱化(`'capped at ~20k tokens'` → `'capped at ~'`--本线常量渲染 `~0k`,绝对值与实现常量耦合无机制信息,ECR-011 第 2.4 条先例).
5. 实施提交:`a2652c5da`(代码与测试 8 文件 +33/-83);文档登记见本台账所在提交.
6. 验证证据出处:定向测试 204/204(快照重录 7 处后非更新复跑),read.test.ts 53/53,全量回归复跑 348 文件 6265 passed / 7 skipped 零失败,构建冒烟 `Bundle smoke passed`,出包全流程通过(sha256 校验成功,产物 `--version` 0.41.0-custom).
7. 状态:partial-dropped(2026-11-28 改判).**仍生效**:A 点(`compaction-instruction.md` 第 3 条移除,2026-11-28 实测 `Context Recovery`,`恢复指针`,`事件日志留存` 三串零命中),B 点(`fullCompactionService.ts` 页脚注入摘除,`contextSummary: summaryText` 在位),保留为死代码的三件(`fullCompactionService.ts` 的 `renderRecoveryFooter` 方法,`contextRecovery.ts`,`context-recovery-footer.md`),行为层的落账与行号跟踪.**已作废两处**:C 点——`readTool.ts` event log 引导消息的删除已被 ECR-2610-001 反转,该轮取上游整文并保留新版引导句,2026-11-28 实测 HEAD 仍有 `Kimi Code agent event log: read one record at a time (n_lines=1); follow Next Read ...` 一句且 blob 与 `origin/main` 同值 `35445edfe`;D 点——`read.md` 事件日志读法句随 ECR-2610-008 删除,2026-11-28 实测 HEAD 该件 `wire.jsonl` 与 `事件日志` 零命中,而 `a2652c5da` 版本各 1 次.
   【2026-10-30 期后注记(工具描述瘦身暴露): D 点所载 read.md 事件日志读法句(wire.jsonl 整行返回, grep 定位后 n_lines=1 逐条读)在 2026-10-30 工具描述瘦身(ECR-2610-008)中随上游删除; 上游 PR #4521/#4546 方法论为工具描述只写模型推不出又影响用法的事实, 该句被上游判定可省, 本线裁决跟随删除. D 点"保留"状态不再成立, 以本注记为准. 读法知识丢失面由运行时报错与 Bash grep 惯例兜底; 若后续使用中发现 wire 日志读取误用, 再裁决是否恢复读法引导. 】
   【2026-10-31 期后注记(合并上游处置): 本次合并(基点 f28c51c01, origin/main a2afdbc7d)对 fullCompaction.test.ts 取上游为基底, 本条第 4 条的测试适配形态被上游版覆盖; 已按本条登记形态重新应用(恢复指针 describe 组回置落账断言形态, 13 个定制用例块回置, 顶层 function 测试基建区保留上游版), fullCompaction 134/134 复验通过(日志 /tmp/merge-test-fullcompaction-rerun3.log). 属执行既有登记, 非新裁决; 实施细节与教训见 ECR-2610-009. 】
   【2026-12-05 期后注记(第 36 轮上游同步): 上游 `dc4014accf`(PR #5722,tower 工具重构为单一 TowerExec 沙箱)整件删除 `packages/agent-core-v2/test/agent/contextMemory/contextTranscript.test.ts`,本线在该文件的压缩链适配断言随文件消失. 处置按维护手册 4.4 令删除生效,ECR 层不恢复. 本条状态维持 `partial-dropped`(仍生效项为本条第 7 条所列 A、B 两点与保留为死代码的三件; `contextTranscript.test.ts` 属新增作废项). 判据表对应行改为「路径不存在」. 】
   【2026-12-11 期后注记(第 41 轮上游同步): ECR-2612-012 的双零方案把本条的摘除面扩展至 `compactionRetention.ts` 的裁剪提示,删除其末句 `full input is in the session transcript`,理由与本条动机一致(只要模型知道还有备用承载处存在,写摘要时就会少写)。本条状态维持 `partial-dropped`。】
   【2026-12-19 期后注记(第 49 轮上游同步): 上游 `306a79b7c4`（#6456）重构 `fullCompactionService.ts`（274+/183−，新增 `applyGate`/`try/finally` 与两处 `historySafeToCompact` 检查，保留恢复页脚拼接）。本线按定制内容类以上游新版为底重打本条 B 点页脚摘除三处（删除 `const recoveryFooter = this.renderRecoveryFooter(wireLines);`、`summaryText` 直接作 `contextSummary`、`summaryOutputTokens = attempt.summaryOutputTokens`、`buildContextCompactionShape` 传 `contextSummary: summaryText`），并保留 ECR-2611-033 的 `return usageAnchored ?? estimated;`；`renderRecoveryFooter` 方法保留为死代码。判据 `contextSummary = recoveryFooter` 零处、`attempt.summaryOutputTokens` 至少 1 处、`return usageAnchored ?? estimated;` 至少 1 处均通过。本条状态维持 `partial-dropped`。】

### ECR-2610-001 2.1.1 合并期恢复指针告知面与模板比例性处置

现状：done，仍生效。失效点：无（本条属合并期处置，结论已并入现行模板）。

1. 动机:上游 2.1.1(234 笔区间,#3537 等)对压缩域三文件带来新内容--`readTool.ts` 新版 event log 引导句,`compaction-instruction.md` 英文版的摘要比例性要求段--需要逐项判断是并入还是维持摘除态,防止 ECR-2609-001 的摘除态被合并静默破坏.
2. 改动内容(两项,均随 merge `7228a3a9c` 实施):
   1. `readTool.ts` 取上游整文,保留新版 event log 引导句(约 :495,单句纯工具读法说明:read one record at a time / n_lines=1 / max_chars 提取);该句与旧版措辞不同--已无 primer 承诺,无"摘要省略则日志恢复"连接,ECR-2609-001 摘除理由对其不成立,故不再摘除;`read.test.ts` 断言取上游正向版;
   2. `compaction-instruction.md` 整文取本线 33 行中文版(恢复指针告知句因上游英文版第 51 行内容不并入而自动保持摘除态),并补译上游"摘要长度与任务相称"比例性段入"输出形态"部分(现行第 31 行,grep -c "摘要长度与任务相称" 为 1).
3. 配套:恢复指针零提及复核--grep -cE "Context Recovery|恢复指针|事件日志留存|无须逐字复述" 对模板为 0(2026-10-15 当次实测).
4. 实施提交:随 merge commit `7228a3a9c`(维护手册 2.10 实施纪律段的合并期同步实施项形态,不另立独立提交;旧写作"手册 2.2 第 4 条",该节在旧版手册里是实施纪律).
5. 验证证据出处:维护手册 2.7 的核对八项通过(2026-10-15 重跑,见 CONTEXT-20261014-02 第 3.7 节;旧写作"4.5 三级核验",该节是旧版手册的合并核验节);定向测试 210/210(重放处置后);模板 33 行,比例段在位,恢复指针零提及均为 2026-10-15 当次实测.
6. 状态:done.【2026-10-15 期后注记(全量回归暴露):第 2 条所载"`read.test.ts` 断言取上游正向版"在合并时遗漏一处--该文件 :1180 的 event log 断言仍为 ECR-2609-001 时代的 `not.toContain` 反向形态,与"保留 495 行新句"的裁决矛盾(行为=句在场,断言=句不在场),全量回归该用例失败;已按上游形态改回 `toContain`(一笔待提交 fix),该文件 87/87 复验通过.】

### ECR-2611-033 压缩域 token 估算改用上一次请求的实测值

现状:done.失效点:无.实施提交:`16db156fa`.

1. 动机:`fullCompactionService.ts:284-288` 的 `historyRequestTokens` 取「本地字符估算」与「usage 锚定值」的较大值。实测本机三次手动压缩的 `tokensBefore` 与 provider 回报的 `token_counting.measured` 相差 32% 至 42%(实测 910,718 对 639,720,差 271,000)。高估的直接后果是 `outputSqueezedByWindow`(第 704 至 708 行)在实测仅占窗口 64% 时被判为真,进而使 `truncatedForLackOfRoom` 路径把「窗口挤压」的重试引入 `shrinkCompactionHistoryAfterOverflow`(第 756 至 760 行),该函数从尾部按预算取消息、丢弃头部,导致早期任务定义被静默移出摘要输入。另:压缩触发阈值(1,000,000 x 0.85 = 850,000)按估算值判定,故自动压缩会在实测约 60% 时启动。

2. 改动内容:
   1. `packages/agent-core-v2/src/agent/fullCompaction/fullCompactionService.ts` 第 287 行,由 `usageAnchored === undefined ? estimated : Math.max(estimated, usageAnchored)` 改为 `usageAnchored ?? estimated`。一处表达式。
   2. `usageAnchoredRequestTokens`(第 290 至 298 行)不改:它已含「最后一条带 usage 的 assistant 消息 + 其后所有消息的估算」,故在锚定值之后新增的消息仍被计入。

3. 权衡记录:
   1. 不用「估算值乘 0.85」这一候选:0.85 是经验系数,实测偏差为 32% 至 42%,0.85 只能压低约一半;且不同模型的英文/中文比例不同,固定系数会在一类会话上过度修正、另一类上修正不足。改用实测值无需猜测系数。
   2. 不把 `tokens.ts` 的 `tokensForCharCounts` 一并改:该函数是全仓所有 token 估算的共同基础,改它会影响 `statusSize`、`requestSize` 与各处的触发判定,影响面不可控。限定在压缩域内改调用方式,风险最低。
   3. 保留 `estimated` 作兜底:当历史中没有任何一条 assistant 消息带 `usage.inputCacheRead` 时(例如会话刚开始、或 provider 不回传缓存字段),`usageAnchoredRequestTokens` 返回 undefined,此时必须回落到估算,否则压缩无法启动。本机实测 1099 条 `usage.record` 全部含 `inputCacheRead`,故该兜底在本机不会触发。
   4. 风险:若 provider 突然改为不回传 `inputCacheRead`,压缩触发将退化为纯估算,与改动前等价(不是变差)。可以接受。

4. 实施提交:`16db156fa` feat(agent-core-v2): 压缩域 token 估算改用上一次请求的实测值(ECR-2611-033)。

5. 验证证据出处(2026-11-29 当次):
   - `pnpm exec tsc -p packages/agent-core-v2/tsconfig.json --noEmit` 退出码 0、零输出(`/tmp/20261129-106-tsc.log` 0 行)。
   - `LC_ALL=C LANG=C pnpm exec vitest run --reporter=agent packages/agent-core-v2/test/agent/fullCompaction` 退出码 0(`Test Files 3 passed (3)`、`Tests 133 passed (133)`、`Duration 20.44s`)(`/tmp/20261129-99-test-compaction.log`)。
   - 合并重跑两处改动对应测试:`packages/agent-core-v2/test/agent/fullCompaction` 与 `packages/app-client/test/conversation-events.test.ts` 退出码 0(`Test Files 4 passed (4)`、`Tests 164 passed (164)`)(`/tmp/20261129-111-test-final.log`)。
   - `pnpm lint` 退出码 0(`check-comments: OK (5618 files)`、`Found 0 warnings and 0 errors`、`ratchet: 72 rules frozen at 3010 findings`、`instructions: 13 AGENTS.md files, 296 references resolve`)(`/tmp/20261129-108-lint.log` 17 行)。
   - 偏差量化依据:`/tmp/20261129-99-wire-compaction.py` 对 `session_91e1d1b9.../agents/main/wire.jsonl` 输出三次 `context.apply_compaction` 的 `tokensBefore` 分别为 299295、910718、549505;`/tmp/20261129-99-wire-near-compaction.py` 输出对应时点的 `token_counting.measured` 分别为(其一未取)、639720、416853。
   - `inputCacheRead` 全覆盖依据:`/tmp/20261129-99-wire-usage.py` 输出 `usage.record 总条数: 1099`、`含 input_cache_read/inputCacheRead: 1099`、`不含: 0`。

6. 判据行:见第六章判据表末段。

7. 状态:done。
   【2026-12-11 期后注记(第 41 轮上游同步):本条第 3.2 条所引 `tokens.ts` 的 `tokensForCharCounts` 已随上游 `37e1da286b`(PR #6087)迁至 `packages/core/src/llm/context-usage.ts`,并改用加权口径(`CHAR_WEIGHTS.asciiWord = 0.35`)。本条定制(`usageAnchored ?? estimated`)所在的 `fullCompactionService.ts` 未被该笔改动触及,判据仍成立;引用的路径以本注记为准。】

### ECR-2611-034 压缩失败在活跃会话的 Web 警告通道可见

现状:done.失效点:无.实施提交:`c2d85752b`.

1. 动机:`packages/app-client/src/client/useKimiWebClient.ts` 第 1981 行的 `if (sessionId === rawState.activeSessionId) return;` 使当前活跃会话的错误通知不进警告列表。手动压缩必然发生在活跃会话上,故其失败只显示为对话流内一张卡片,不出现 toast;而主动取消压缩走的 `COMPACTION_CANCELLED_NOTICE` 级别为 `warning`,不受该判据限制,会出现 toast。用户报告的「手动压缩看得到成功、看不到失败」正是这条不对称。压缩失败时上下文未改变(引擎在写回前抛错),用户若不察,会在同一窗口边界上反复触发压缩、反复失败、反复消耗 token。

2. 改动内容:
   1. `packages/app-client/src/client/useKimiWebClient.ts` 第 1981 行,由 `if (sessionId === rawState.activeSessionId) return;` 改为 `if (sessionId === rawState.activeSessionId && notice.code !== 'compaction.failed') return;`。只对 `compaction.failed` 开例外,其余模型错误仍按既有通则隐藏。
   2. `packages/app-client/test/conversation-events.test.ts` 第 778 行的用例由 `shows why a compaction failed in the transcript of the open session, without a toast` 改为 `shows a compaction failure of the open session in the transcript and as one toast`,断言由 `toEqual([])` 改为 `toEqual([failure])`。
   3. 同文件新增一条守卫用例 `still hides other model errors of the open session behind the transcript`,断言 `provider.api_error` 在活跃会话仍不推 toast。

3. 权衡记录:
   1. 只开 `compaction.failed` 一个例外,不推广到 `isModelTurnErrorNotice` 全体:上游的「活跃会话错误只显示在对话流内」是有意的设计取舍(避免同一错误两次呈现),压缩失败之所以需要例外,是因为它不改变上下文、用户无法从对话流状态判断后续是否还能继续。扩大例外面会推翻该通则,代价大于收益。
   2. 不使用「引擎侧提高事件层级」的候选:跨 `agent-core-v2` -> `kap-server` -> `app-client` 三层,且 `AgentErrorEvent` 的 code 映射在 `eventReducer.ts` 已固定,提高层级等于新增一种事件类型,改动面远大于一处判断。
   3. 该改动推翻了上游一条明确的测试断言(用例名即断言内容),属行为变更,按手册 4.2 归入「引擎行为限制」类,须用户批准后实施;本日已获批准。
   4. 风险:活跃会话的压缩失败会出现两次呈现(对话流卡片 + toast)。按「失败必须可见」的优先级,重复呈现优于漏看。

4. 实施提交:`c2d85752b` feat(app-client): 压缩失败在活跃会话的 Web 警告通道可见(ECR-2611-034)。

5. 验证证据出处(2026-11-29 当次):
   - `pnpm --filter kimi-code-app run typecheck` 退出码 0(`/tmp/20261129-107-typecheck-app.log` 14 行)。**AGENTS.md 规定 `packages/app-*` 随桌面端经该命令检查;单跑 `pnpm exec tsc -p packages/app-client/tsconfig.json --noEmit` 报 68 条构建期注入缺失(`ImportMeta.hot`、`.vue` 类型声明、`@fontsource-variable/*`),与本次改动所涉行无关,属口径用错。**
   - `LC_ALL=C LANG=C pnpm exec vitest run --reporter=agent packages/app-client/test/conversation-events.test.ts` 退出码 0(`Test Files 1 passed (1)`、`Tests 31 passed (31)`)(`/tmp/20261129-105-test-conv.log`)。
   - `pnpm lint` 退出码 0(同 ECR-2611-033 第 5 条)。
   - 基线对照:全量跑 `packages/app-client` 时有两条与本改动无关的用例超时(`actionToastDismiss.test.ts:45` 与 `exportToastFacade.test.ts:45`,均为 5006ms 超时),系 `vi.useFakeTimers()` 在并行执行下的既有问题。**三步对照确认与本改动无关**:单独跑两文件 `Test Files 2 passed (2)`、`Tests 7 passed (7)`(`/tmp/20261129-99-test-toast.log`);排除 `conversation-events.test.ts` 后跑全量两条仍超时(`/tmp/20261129-103-test-excl.log`);把两处源码改动全部回退后跑全量两条仍超时、`Tests 2 failed | 2476 passed (2478)`(`/tmp/20261129-104-test-baseline.log`)。

6. 判据行:见第六章判据表末段。

7. 状态:done.期后注记(2026-11-29):本改动推翻上游断言一处,该断言原意即「活跃会话的压缩失败不推 toast」,故本笔属行为变更,须在提交正文「影响范围」段显式声明。

【2026-12-23 期后注记(第 50 轮同步第二批):上游 dcc3cbf029(#6681)等七笔桌面端 hooks 重构把 onMainNotice 由 packages/app-client/src/client/useKimiWebClient.ts 迁至 packages/app-client/src/composables/useMainTurnLifecycle.ts。本线例外随迁:旧文件中该函数整块删除(三路合成时上游侧为空),新位置第 244 行补回 `notice.code !== 'compaction.failed'`;判据表该行路径同步改为 useMainTurnLifecycle.ts,特征串不变。conversation-events.test.ts 的本线用例保留,未变。】
【2026-12-25 期后注记(第 51 轮第一批):上游 `a27b18226e`(#6801)把全部 7 个 `packages/app-*` 包展平至 `apps/desktop/src/renderer` 与 `apps/desktop/tests/renderer`(该笔 1706 条重命名)。本线定制按手册 4.3 随迁:例外判断补回 `apps/desktop/src/renderer/client/composables/useMainTurnLifecycle.ts` 第 247 行;两件测试在 `apps/desktop/tests/renderer/client/` 同名文件重建(`conversation-events.test.ts` 的用例名、`toEqual([failure])` 断言与守卫用例,`modelSwitchConfirmGate.test.ts` 的 20 处中文提示断言)。判据表三行路径同步改为新址,特征串不变。新址两件单跑 112 条全过(`/tmp/20261225-36-新址测试2.txt`)。】

### ECR-2611-036 三处面向模型的英文提示中文化

现状:done.失效点:无.实施提交:`da768067e`.

1. 动机:ECR-2611-030 覆盖了系统提示词与注入提醒的主体,但 `agent/contextMemory/compactionHandoff.ts` 与 `features/notify/notifyUserNudge.ts` 内仍有三处硬编码英文字面串,均会注入模型上下文:空摘要占位 `(no summary available)` 在摘要为空时出现;continuation 文本在每次压缩写回后作为注入消息进入历史;`renderNotifyUserNudge` 在连续工具调用达阈值时注入提醒。三处对模型可见、对使用者不可见,与其余中文提示混排造成语境不一致。

2. 改动内容:
   1. `compactionHandoff.ts` 的 `buildCompactionSummaryText`:`'(no summary available)'` 改 `'（无可用摘要）'`。
   2. `compactionHandoff.ts` 的 `buildCompactionContinuationText`:`'Context compaction is complete — continue the work that was in progress when it began.'` 改 `'压缩已完成，继续压缩开始前正在进行的工作。'`。
   3. `notifyUserNudge.ts` 的 `renderNotifyUserNudge`:整段英文提醒改中文,保留 `${String(count)}` 插值与「约 1000 字以内」的量级信息。

3. 权衡记录:
   1. continuation 译文取「压缩已完成，继续压缩开始前正在进行的工作。」而非更短写法:原句含两个语义要素(压缩已完成、继续被中断的工作),两者都不可省。
   2. nudge 译文保留原文的三项要求(标题一行、结构化正文、与下一次工具调用合并),不因中文化而删减要求项。
   3. 三处一次性处理而非逐件立号:同属「面向模型的英文提示中文化」一类,与 ECR-2611-030 同源,合并一笔便于追溯。

4. 实施提交:`da768067e` feat(agent-core-v2): 三处面向模型的英文提示中文化(ECR-2611-036)。

5. 验证证据出处(2026-11-30 当次):
   - `pnpm exec tsc -p packages/agent-core-v2/tsconfig.json --noEmit` 退出 0、零输出(`/tmp/20261129-165-tsc.log` 0 行)。
   - `pnpm lint` 退出 0(`check-comments: OK (5618 files)`、`Found 0 warnings and 0 errors`、`ratchet: 72 rules frozen at 3010 findings`、`instructions: 13 AGENTS.md files, 296 references resolve`)(`/tmp/20261129-172-lint.log` 17 行)。
   - `env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --reporter=agent --maxWorkers=2 packages/agent-core-v2/test/agent/fullCompaction` 得 `Test Files 1 failed | 2 passed (3)`、`Tests 4 failed | 129 passed (133)`(`/tmp/20261129-165-fullcompaction.log` 130 行)。**四条失败全部为内联快照中的 continuation 文本失配**,位置 `fullCompaction.test.ts:1952`、`:2251`、`:2912`、`:3648`,逐条核对 diff 仅含该文本。该文件在 166 件定制面内,按手册 4.5 可改快照,按用户「断言最后处理」的次序留待后续。
   - 另三条断言失败在 `test/features/notify/` 目录(`notifyUserNudge.test.ts:293`、`notifyUserNudgeService.test.ts:139`、`notify-user.test.ts:55`),该三份文件不在 166 件定制面内,按手册 4.5 登记为已知失败、不改断言(`/tmp/20261129-165-notify-tests.log` 93 行)。

6. 状态:done.未验证项:改为中文后对模型行为的实际影响未做对照实验,仅有字面取值与测试结果作证。

### ECR-2612-012 压缩域回到双零：压缩产物不保留任何用户原始消息

现状：done，仍生效。失效点：无。判据见第六章。

1. 动机：ECR-2608-003 的最小残片方案（总预算 2、最老段 1）是 2026-08-27 因技术障碍放弃双零后的替代。2026-12-11 第 41 轮同步复核时该障碍已消失：上游已删除 `contextTranscript.ts`，`recoverFoldedLength` 与 `foldedLength` 于 `packages/agent-core-v2/src` 零命中。使用者裁定回到双零，即压缩产物彻底移出用户原始消息，只保留一条说明移出量的标记。残片本身是 2 个 ASCII 字符、不含可解读内容，保留它不提供可利用的信息，却使压缩产物由 2 件增为 4 件。

2. 改动内容（`packages/agent-core-v2/src/agent/contextMemory/compactionRetention.ts`，相对上游 8 项差异）：
   1. 新增 `COMPACT_USER_MESSAGE_KEEP_TOKENS = 0`；上游 `COMPACT_USER_MESSAGE_MAX_TOKENS = 20_000` 与 `COMPACT_USER_MESSAGE_HEAD_TOKENS = 2_000` 保持原值，仍被 `retainSuffixMessages` 的 suffix 预算控制使用。
   2. `legacyUnversionedRetention`、`retainHeadTail`、`selectCompactionUserMessages` 三处改用新常量。
   3. `retainHeadTail` 两分支合并为单路径，前缀一律经 `selectCompactionUserMessages`；上游第二分支的三个取数函数随之删除。
   4. `selectCompactionUserMessages` 委托 `selectLegacyTruncatedUserMessages`。
   5. 删除 `takeLeadingMessages`、`takeUnsummarizedLeadingMessages`、`takePinnedLeadingMessages`、`takeTrailingMessages` 四个函数。
   6. `createCompactionElisionMessage` 与 `buildCompactionElisionText` 删除 `hasHead` 选项与 `!hasHead` 死分支；`withUserElision` 删除 `hasHead` 传参。
   7. `replaceMessageText` 与 `selectLegacyTruncatedUserMessages` 泛型化。
   8. 五处注入文案中文化；裁剪提示删除末句 `full input is in the session transcript`。

   三处模型可见文本随方案改写：省略标记默认变体增加「压缩产物中不保留任何用户原始消息的片段」；`compaction-instruction.md` 第 7 行压缩产物结构改为「开头的一条系统标记；本摘要本身；以及压缩切点之后保留的消息」，第 9 行改为「被压缩的历史用户消息不保留任何片段」；`compaction-summary-prefix.md` 第 4 条规则改为「压缩产物中不保留任何用户原始消息的片段」。

3. 权衡记录：
   1. 不保留上游 `retainHeadTail` 的两分支结构：该结构在双零下第二分支永不进入，保留即为死代码，属零碎打补丁。使用者已定方向为「耦合旧逻辑的定制，要么彻底修干净，要么不动」。
   2. 旧会话重放维持本线现状（按当前常量重算），不改为保留原始残片：改为保留会使 ECR-2608-003 的目标失效，属行为回退。使用者已知悉 2026-08-27 之前压缩的会话恢复后再次压缩可能切点错位的既知风险，裁定不处置。
   3. 一项连带行为变化：残片方案下 continuation reminder 在预算紧张时被真实用户消息挤掉；双零下 `beforeSummary` 只有一条省略标记，suffix 预算更宽，该现象减少。成因是 `retainSuffixMessages` 以 `isRealUser` 选出 `primaryUnitIndex` 并优先保留，该优先级是上游既有逻辑，本线未改。

4. 实施提交：`7b29e73dbd33abc887763bf1a144b307c1a7e7bc`（第 41 轮 ECR 层提交）。本条属合并期经使用者决定实施的新定制，按作业规程 2.10 应单独登记、单独提交；因 `kimicode-sync.py` 的 `finish` 执行 `git add -u` 把工作区全部已跟踪改动写入索引，本轮并入 ECR 层提交。该偏离的成因与脚本修正方向见 ECR-2612-011 第 3.3 条。

5. 验证证据出处（2026-12-11 当次）：
   - `pnpm -C packages/agent-core-v2 run typecheck` 退出码 0。
   - `pnpm lint` 退出码 0，19 项检查全绿。
   - 压缩域定向测试 `pnpm -C packages/agent-core-v2 exec vitest run test/agent/fullCompaction test/agent/contextMemory --maxWorkers=6` 得 `Tests 26 failed | 230 passed (256)`。26 条失败全部为断言「上游保留用户消息」或「2000 token 阈值」的用例，与本线「压缩产物不保留任何用户原话」直接矛盾，已登记为已知失败，根因补入参照手册第六节根因表。
   - 四协议 cache-safe 5 条由超时转为通过，`roleOf` 匹配串改为本线中文串 `本次对话即将被压缩`。

6. 状态：done。

---

#### 区域二 提示词与工具描述中文化

### ECR-2608-012 工具描述环境纪律适配(暂缓批次收口,四件)

现状：partial-dropped。失效点：第 2.1 条 `edit.md` 由 ECR-2612-028 删除并改写；第 2.2 条 `read.md` 的「逐个读取」与 hook 说明句、第 2.4 条 `read-media.md` 的「一次只读取一个文件」句已由 ECR-2612-029 删除并改写；第 2.3 条 `write.md` 的 1500 字符约束仍生效。判据见第六章。

1. 动机:ECR-2608-010(工具描述中文化第一批)完成后遗留的「暂缓批次」四件工作区修改(edit/read/write/read-media)此前未登记;内容是本环境纪律(单一调用纪律,Glob/Grep 禁用等价指引,hook 截断拦截说明,单行长度约束)写入工具描述,与 ECR-2608-008 及 hook 规则同主题.2026-08-30 出包前置检查按维护手册 5.1 第 1 条补登记(来历不明的改动不得打包;旧写作"手册 6.1 契约第 1 条",该节是旧版手册节号).
2. 改动内容(当次 diff 核对):
   1. `tools/edit/edit.md`:「同一次响应中可以发出多个 Edit 调用,但不得针对同一个文件」改为「一次只进行一个 Edit 调用,等结果返回后再进行下一个」;
   2. `tools/os/read/read.md`:Glob/Grep 使用引导改为 Bash `find`/`grep` 等价并标注工具禁用;「尽量并行读取」改为「逐个读取」;被截取内容取回方式标注 `cut`/`sed -n`/`head` 会被 hook 拦截;
   3. `tools/os/write/write.md`:追加「写入内容的单行不要超过 1500 字符」约束(超长行在 Read 输出中被行中截断);
   4. `tools/read-media-file/read-media.md`:「通常适合并行调用」改为「一次只读取一个文件」;Glob 引导改为 Bash `find`/`ls` 等价并标注禁用.
3. 实施提交:`1bb48d37f`(docs: 压缩模板摘要体系化与工具描述环境纪律适配,2026-08-30 入库;该提交还含模板体系化两件与 ECR-2608-011 第 2.5/2.6 条,归属以各条目为准).
4. 验证证据出处:四件改动在 2026-08-30 全量 344 文件回归(5944 passed,0 failed)时已在工作区;工具描述渲染形态经全量测试中的快照断言核对.
5. 状态:done.
6. 期后注记(2026-12-16):按 ECR-2612-028,`edit.md` 的并行限制句与同文件连续 Edit 限制句已删除并改写为调用规则；按 ECR-2612-029，`read.md` 的「逐个读取」并行段与 hook 拦截说明句、`read-media.md` 的「一次只读取一个文件」并行句及 `read-merged.md` 同类段落已删除并改写为遵守当前会话并行调用规则与指向 Bash 工具描述的简版；`write.md` 第 2.3 条 1500 字符约束仍生效。判据行「一次只进行一个 Edit 调用」「逐个读取」「一次只读取一个文件」均改判为零处。

### ECR-2610-003 bash.md 管道纪律补 hook 拦截说明与快照重录

现状：done，仍生效。失效点：无。

1. 动机:`bash.md` 效率准则无条件鼓励"用管道与重定向在命令之间传递输入与输出",而本环境 hook 对截断(head/tail 定量截取,git log 条数参数),排除式筛选(grep -v),两个以上筛选工具连用形态按证据纪律拦截--模型按鼓励写出必被拦的命令,浪费拦截往返;且 read.md 已有同类标注(ECR-2608-012),bash.md 是同域两文件中唯一缺标注的(跨文件不同步).
2. 改动内容:
   1. `packages/agent-core-v2/src/agent/tools/os/bash/bash.md` 第 30 行管道条目追加:含截断(`head`/`tail` 定量截取,`git log` 条数参数),排除式筛选(`grep -v`)或两个以上筛选工具连用的命令形态会被 hook 按证据纪律拦截--先 `wc -l` 统计总量再全量输出,被拦时按提示改为全量写法,不规避(措辞对齐 read.md 第 21 行既有风格);
   2. 快照重录:工具描述文本变化触发,`loop.test.ts`(2 行),`plan.test.ts`(6 行),`tool.test.ts`(5 行)三件内联快照以 `vitest run <filters...> -u`(`-u` 置 filter 后)重录,toolsHash 随之更新.
3. 实施提交:`590c63b6b`(test: bash.md 管道条目补 hook 拦截说明与快照重录,2026-10-15 入库).
4. 验证证据出处:重录后非更新模式复跑三目录 15 文件 358 用例全过;diff 核对--plan.test.ts 14 行变更逐行核对全部为旧英文描述换新中文描述与 hash 成对替换,loop/tool 两文件以十六进制串提取法核对(旧新 hash 成对,systemPromptHash 未变).
5. 状态:done
   6. 期后注记(2026-12-16，ECR-2612-029)：本条所补 hook 摘要中的「两个以上筛选工具连用」与示例 `grep | sort | uniq` 经核对不准确（实际阈值为 3 个及以上，工具集合为 `grep`、`rg`、`cut`、`sed`、`awk`，`sort`、`uniq` 不计入），已改为「三个及以上筛选工具连用」；「先 `wc -l` 统计总量」与「改成全量写法」的要求按使用者决定删除并改为按拦截提示处理；`bash.md:6` 的 `sed`/`awk` 条目改为整命令禁用说明，超时与后台段恢复动态占位符。

### ECR-2610-006 explore 子代理禁用(profiles.ts 一行改动)

现状：done，仍生效。失效点：无。判据是 `profiles.ts` 的子代理清单。

1. 动机:explore 子代理(prompt 层强制只读的快速探索代理)本线不用(仓库纪律:派子代理类型一律用 coder),其 overlay 文本的环境适配(Glob/Grep 禁用改造,见 2608-008/011)形成持续维护负担;用户 2026-10-30 选择直接禁用该子代理类型，工程上最简单。
2. 改动内容:`packages/agent-core-v2/src/session/agentLifecycle/profile/profiles.ts` 主 agent 注册的 `subagents` 数组由 ['coder', 'explore', 'plan'] 改为 ['coder', 'plan'].机制依据(2026-10-30 当次读源码确认):agentTool.ts 构建工具描述时按 allowlist 过滤类型清单,派发校验同源,一处改动同时使 explore 在 Agent 工具描述中不可见且不可派发.
3. 代价与边界登记:改动上游活跃文件,每次合并增加一行位置核对(ECR-2610-002 同类权衡);explore-overlay.md 不再被注入,其定制不再需要维护,合并时该文件直接取上游版即可;plan 子代理类型仍保留（其提示词修订另行决定，不在本条范围）。
4. 实施提交:f7bb984cb(2026-10-30, fix: 子代理与 Plan 模式禁用及行为反转跟进, 与 2610-007 合笔).
5. 验证证据出处:改动后 Agent 工具描述的 Available agent types 不含 explore(2026-10-30 渲染面实测:tool.test.ts 三个用例失败的 Received 全文显示 Available agent types 仅 coder 一行;失败用例是期望 explore 行的旧断言(tool.test.ts:698/709/882),属测试面待更新,非回归).静态链当次复核:profiles.ts:94 subagents: ['coder'],profile-shared.ts:34 caller 声明优先,agentTool.ts:161-165 按 allowlist 过滤渲染.
6. 状态:done(渲染面验证已补,2026-10-30).

### ECR-2610-008 工具描述瘦身对齐上游(十件工作区改动)

现状：done，仍生效。失效点：无。十件工具描述已并入工具描述中文化类，`bashTool.ts` 的变量注入仍在。

1. 动机:上游 PR #4521(merged, Edit 前置 Read 删除), #4546(OPEN, 工具描述瘦身), #4538(merged, 动态工具加载)确立方法论 -- 工具描述只写模型推不出又影响用法的事实, 细节移交参数 schema, 运行时报错与 reminder, 动机是长会话 prompt 开销; 上游对工具描述做了系统性缩减与重述. 用户 2026-10-30 决定：上游缩减或重述且不改行为模式的，批准执行；行为模式改变或不确定的，逐件询问用户。
2. 改动内容(十文件, 2026-10-30 工作区, git diff 当次核对):
   1. `compaction-instruction.md` 第 2 条尾追加检查过期句(检查通过后覆盖的代码又变化, 该检查结果同样标为未验证);
   2. `read.md` 由 24 行精简为 13 行: 删 Glob/Grep 禁用引导段, 删 event log 读法句(见 2609-001 期后注记), 删 UTF-16/CRLF/负数 line_offset 等细则; 逐个读取句改为"默认逐个, 用户明确说可以并行阅读时遵循";
   3. `read-media.md` 由 17 行精简为 9 行;
   4. `bash.md` 由 44 行精简为 19 行: 删效率准则等段, 保留 hook 管道纪律短句与超时/后台段(5 个原始变量形态, 见风险登记 1); 并行句同 read.md 形态;
   5. `edit.md` 由 13 行精简为 10 行: 前置 Read 两句保留（用户选择）， 删 CRLF/回车转义两句(见风险登记 2);
   6. `write.md` 三条合并, 父目录句加回, 删"追加不加换行"句(见风险登记 2);
   7. `task-list.md` 精简为 5 行、`task-output.md` 精简为 6 行(terminal_reason 说明保留), `task-wait.md` 精简为 11 行(删 timeout 上限 90 说明, 见风险登记 3);
   8. `wait-for.md` 取上游 5 行英文版;
   9. `compaction-summary-prefix.md` 维持本线不改（用户选择维持本线版）。
3. 风险登记(知识丢失与合并冲突面):
   1. bash.md 超时与后台段现为本线短句加 5 个原始变量(`${DEFAULT_TIMEOUT_S}` 等), 未跟上游 `${TIMEOUT_GUIDANCE}`/`${BACKGROUND_GUIDANCE}` 打包变量; 合并时须核对渲染代码变量表, 若上游删旧变量支持则本线段落失值;
   2. edit.md 删 CRLF/回车转义两句, write.md 删"追加不加换行"句 -- CRLF 文件编辑与 append 行为知识丢失, 由运行时报错暴露;
   3. task-wait.md 删 timeout 上限 90 说明, 由参数 schema 的描述承担(schema 是否足量未核, 开放项);
   4. 上游 read.md 有 prefer parallel, bash.md 有 parallel Bash calls 表述, 本线已改反向(单一调用纪律), 合并时是固定冲突点;
   5. tool.test.ts:698/709/882 三个断言测试期望 explore 在渲染列表, 与 2610-006/007 决定后的行为不符, 断言待更新(应改为只 coder), 处置时机待用户决定。
4. 过程缺陷登记:批量脚本 kc-apply-tool-md-fixes.py 首次执行时整行覆盖误删 compaction-instruction.md 第 2 条前半段(21 行内容), 已用 kc-fix-compaction-instruction-line.py 从 git HEAD 恢复并读回核对; 教训=脚本整行替换必须校验行前缀(已入脚本模板).
5. 实施提交:ecd9c578b(2026-10-30, fix: 工具描述瘦身对齐上游, 含 fullCompaction.test.ts 快照 7 处重录).
6. 验证证据出处:十文件 git diff --stat 当次核对(compaction-instruction 2 行, edit 21 行, bash 53 行, read 29 行, write 6 行, read-media 18 行, task-list 12 行, task-output 14 行, task-wait 22 行, wait-for 15 行); 渲染面实测见 2610-006 期后注记; 内联快照 toolsHash 必变化, loop/plan/tool 三件重录留合并期; 压缩域定向测试待跑.
7. 状态:done(实施完成; 快照重录与断言测试更新已随合并期完成, 见期后注记).
   【2026-10-31 期后注记(合并期风险登记落实): 风险 1 成立并已修复--合并后 bashTool.ts description 变量表仅注入 SHELL_NAME/TIMEOUT_GUIDANCE/BACKGROUND_GUIDANCE, 本线 bash.md 引用的 4 个数值变量(DEFAULT_TIMEOUT_S/MAX_TIMEOUT_S/DEFAULT_BACKGROUND_TIMEOUT_S/MAX_BACKGROUND_TIMEOUT_S)无供给(快照实证描述渲染出字面占位), 已在 bashTool.ts renderPrompt 变量表补 4 变量(String() 包装), bash.test.ts 56/56 通过; 风险 2(CRLF 与 append 行为知识丢失)维持运行时报错承接, 无新增处置; 风险 3 核对收口不成立--task-wait.ts:6 WAIT_FOR_MAX_TIMEOUT_S = 90, schema .max(90) 且 describe 含 (1-90) 上限, 工具描述删 90 说明无损; 风险 4 合并选边消解--工具描述八件取本线, 并行表述固定冲突点随选边消除; 风险 5 已处置--tool.test.ts 三断言更新为只验 coder 渲染(执行契约与 AgentSwarm 八用例块 explore 改 coder, agentSwarmCall 块外 helper 同步), 156/156 通过. 合并期整体见 ECR-2610-009. 】
   【2026-12-16 期后注记(ECR-2612-028): edit.md 的「前置 Read 两句保留」与强制 Edit 句、write.md 的强制 Edit 边界已按使用者选定的 2C 方案删除;本条其余工具描述瘦身与中文化改动仍生效;风险 4 所载单一调用反向表述在 edit.md 已解除,read.md、read-merged.md、read-media.md、bash.md 的并行表述待第三项另行确认。】
   【2026-12-16 期后注记(ECR-2612-029)：read.md、read-merged.md、read-media.md 的并行表述已改为遵守当前会话并行调用规则；bash.md 的并行句同样改写，`sed`/`awk` 改为整命令禁用说明，超时与后台段恢复动态占位符并随 `bashTool.ts` 常量中文化；风险 4 所载并行表述反向定制至此全部解除。】
   【2026-12-18 期后注记(ECR-2612-031)：上游 `a56f12b14d`（#6466）移除后台 bash 默认超时并删除 `DEFAULT_BACKGROUND_TIMEOUT_S` 常量，本线 `bash.md` 模板不再引用后台超时变量，`bashTool.ts` 的 renderPrompt 变量表相应删除 `DEFAULT_BACKGROUND_TIMEOUT_S` 与 `MAX_BACKGROUND_TIMEOUT_S` 两变量，保留 `DEFAULT_TIMEOUT_S` 与 `MAX_TIMEOUT_S`；本条判据特征串由 `MAX_BACKGROUND_TIMEOUT_S: String(` 改为 `DEFAULT_TIMEOUT_S: String(`（本线命中 1 次、上游零命中）。`NO_BACKGROUND_GUIDANCE` 与 `TIMEOUT_KILLS` 随上游 `49420785c4`（#6508）删除。】
   【2026-12-25 期后注记(第 51 轮第一批):上游 `673a0f7bf3`(#6774)清理后台任务提示并简化超时行为,删除 `autoBackgroundOnTimeout()` 分支与 `TIMEOUT_KILLS_WITH_BACKGROUND`,工具描述不再注入 `DEFAULT_TIMEOUT_S` 与 `MAX_TIMEOUT_S`;本线按 4.1 第三种形态保留中文 `BACKGROUND_GUIDANCE`(只删上游已整句删除的「因此应结束本轮并将控制权交还使用者」),跟随删除 `TIMEOUT_KILLS_WITH_BACKGROUND` 与两个注入,`bash.md` 第 18 行删除「前台命令的 `timeout` 默认 ${DEFAULT_TIMEOUT_S} 秒，上限 ${MAX_TIMEOUT_S} 秒」句。本条 2026-10-31 补的四变量注入至此全部退出;判据特征串 `DEFAULT_TIMEOUT_S: String(` 由「至少 1 处」改为「零处」。】

### ECR-2611-001 提示词中文表述重写(19 件工具描述与三段系统提示词散文)

现状：done，仍生效。失效点：无。十九件工具描述已重写，三段散文常量已转中文，判据见第六章。

1. 动机:上一轮登记的 19 件工具描述中文版是首次翻译的产物,表述里存在长难句与一句话跨两个概念的情况;三段系统提示词散文(`ADDITIONAL_DIRS_SECTION_PROSE`、`SKILLS_SECTION_PROSE`、`PLUGIN_SECTIONS_PROSE`)则仍是英文,与本线中文工作语境不一致。用户 2026-11-10 确定中文表述口径：每句清晰直白、专业平实、不限长度、不用长难句、一句话不跨两个概念；上游放松的地方本线不放松（原话以"中文表述改造"四字概括这项要求，原文如此）。

2. 改动内容(逐件):
   1. `packages/agent-core-v2/src/app/agentProfileCatalog/profile-shared.ts` 第 132 至 142 行三段常量转为中文。实测 token(按 `estimateTokens` 公式):三段英文合计 356,中文合计 433,增 77(22%)。
   2. 19 件工具描述全部重写,按"一句话只讲一件事"拆分长句。逐件规模见 `git diff --numstat`。
   3. `bash.md` 补回 `sed`/`awk` 那一行的中文版(上游 2.5.2 删掉了这一行,本线按"上游放松的我们不放松"保留)。`edit.md`、`read.md`、`write.md`、`read-media.md` 的本线环境纪律句(单一调用纪律、hook 拦截说明、1500 字符约束、并行阅读需用户批准)全部保留。

3. 边界登记:
   1. 两份 `delivering-work.md` 与 `delivering-work-read-only.md` 不在本条范围。它们是 `system.md` 里 `${delivering_work_section}` 的正文,与整份 `system.md`(53 行全英文)同层。只把这两份转中文会在同一段系统提示词里造出英文标题加中文正文的混排。整体中文化属于另一个量级(另有 `system.md` 2200 字符与 `coding.md` 759 字符),另行决定。
   2. `compaction-instruction.md` 与 `compaction-summary-prefix.md` 不在本条范围,已是本线定稿中文文本。

4. 实施提交:随 merge commit `f52d86bb5`(2.5.2 合并提交,2026-11-10 用户发话后执行;因为合并冲突的解决和本条改动落在同一批文件上、无法拆成两个提交,按维护手册 2.10 实施纪律段随 merge commit 记录,不另立独立提交;旧写作"手册 2.2 第 4 条").

5. 验证证据出处(2026-11-10 当次):
   - `pnpm -C packages/agent-core-v2 run typecheck` 退出码 0(日志 `/tmp/20261110-typecheck-中文化后.log`,4 行);
   - `test/app/agentProfileCatalog` 2 文件 58 用例全过;
   - `test/tool/tool.test.ts` 156 用例全过(分两批,改动中途与改动完成后各一次);
   - `test/agent/loop` 加 `test/features/plan` 加 `test/app/config` 13 文件 335 用例全过;
   - `test/agent/permissionRules` 加 `test/wire` 加 `test/agent/profile` 19 文件 299 用例全过;
   - 四批去重合计 848 用例,均无需重录快照(toolsHash 与 systemPromptHash 未引起断言失败);
   - 全量回归 390 文件 8083 用例,1 失败(仅 `tower/store.test.ts` 的 locale 恒红项,与改动前的第二轮结果一致),日志 `/tmp/20261110-全量回归-第三轮.log`(8764 行);
   - 出包四步全过,产物核验:`sha256sum -c` 成功、大小 64681677 字节、`--version` 输出 `2.5.2-custom`、产物时效复验"mtime 晚于产物时间的跟踪文件: 0"。

6. 状态:done(已随 merge commit `f52d86bb5` 实施,2026-11-10 用户发话后提交。长句微调后的最终验证:全量回归 8083 个用例只有 1 个失败,是本机语言环境差异的固定失败项(与改动前一致);产物 sha256 `ca36eb9bca189515f81ae60195dfa9fc0d0ad30a17c1d13cc6418fdaad1eaa2a`,大小 64681822 字节,05:39:55 生成,产物时间晚于全部跟踪文件的修改时间)。
   【2026-12-16 期后注记(ECR-2612-028 与 ECR-2612-029)：第 2.3 条的 `sed`/`awk` 行改由整命令禁用说明替代；`edit.md`、`write.md` 的强制 Edit 与单一调用纪律句由 028 删除；`read.md`、`read-merged.md`、`read-media.md`、`bash.md` 的并行句与 hook 说明由 029 改写。】

### ECR-2611-002 提示文本的 AskUserQuestion 清理重做(ECR-2610-005 的重做)

现状：done，仍生效。失效点：无。七件清理仍在，配套断言已更新。

1. 动机:ECR-2610-005 的清理在 2.4.1 合并(`1d8381a5b`)里有 7 个文件被上游版整体覆盖,提示文本里又出现了对已禁用工具 AskUserQuestion 的引用。该工具仍在禁用状态,提示文本里出现它的名字会引导模型去调用一个看不到的工具。用户 2026-11-10 决定重做,替代说法不变:需要用户澄清时,在回复文本里直接提问。
2. 改动内容(7 个 md 文件共 16 处替换,以当前上游版为基础改写):permission-mode-auto-enter-reminder.md 1 处(`Do NOT call AskUserQuestion` 改为 `Do NOT ask the user questions`);plan-mode-full-reminder.md 4 处;plan-mode-inline-full-reminder.md 3 处;plan-mode-inline-reentry-reminder.md 2 处;plan-mode-inline-sparse-reminder.md 2 处;plan-mode-reentry-reminder.md 2 处;plan-mode-sparse-reminder.md 2 处。替换原则与 `c052310c6` 相同:句子意思不变,只把工具名换成直接提问的说法。例如 `use AskUserQuestion to clarify` 改为 `ask in your reply to clarify`;`end with either AskUserQuestion or ExitPlanMode` 改为 `end with either a clarifying question in your reply or ExitPlanMode`;`Never ask about plan approval via text or AskUserQuestion` 改为 `Never ask about plan approval`。
3. 测试适配:planModeInjection.test.ts 第 190 行的断言由 `toContain('AskUserQuestion')` 改为 `toContain('clarifying question in your reply')`——上游的断言检查的是上游文本里的词,本线文本改了以后按本线文本改断言。plan.test.ts 与 tool.test.ts 里写死的期望文本更新 5 处(测试快照更新参数 `-u` 放在文件参数之后),loop.test.ts 无变化。
4. 实施提交:`37a52ec95`(fix: 提示文本里的 AskUserQuestion 引用改写为直接提问,10 文件)。
5. 验证证据出处(2026-11-10 当次):7 个文件 grep AskUserQuestion 命中数全部为 0。期望文本更新后,用不更新快照的模式重跑 test/agent/loop、test/features/plan、test/tool/tool.test.ts,10 个文件 339 个用例全部通过(日志 `/tmp/20261110-复跑验证-2610-005重做.log`)。更新期望文本那一轮的 1 个失败是第 3 条说的断言还没改的状态,改完就通过。
6. 状态:done。与 ECR-2610-005 互引:原条目的状态随本条完成按维护手册 2.10 实施纪律段重新判定为 done(旧写作"手册 2.2 第 5 条",该节是旧版手册的实施纪律).
   【2026-12-05 期后注记(第 36 轮上游同步): 本条判据行原以 `test/features/plan/plan.test.ts` 的「与上游不同」为形态. 本轮该件经 `take-upstream` 取上游全文后,其内容与上游逐字相同,判据不再成立. 核实该件在本线的实质定制仅为 token 计数快照与子代理名替换,不承载本条 `AskUserQuestion` 清理语义(清理落在 `planModeInjection.test.ts`,该件已自动合成保留). 处置:判据表该行删除,本条状态维持 `done`(清理本身在 `planModeInjection.test.ts` 仍生效). 】
   【2026-12-25 期后注记(第 51 轮第一批):上游 `d5587227cf`(#6848)把 plan 覆盖改为 conversation 集成测试,删除 `packages/agent-core-v2/test/features/plan/plan.test.ts`。按手册 4.4 令删除生效、ECR 层不恢复;判据表该行由「至少 1 处」改为「路径不存在」。`AskUserQuestion` 清理的判据仍由 `planModeInjection.test.ts` 一行(特征串「在回复里提出澄清问题」)承载。】

### ECR-2611-005 skill 清单在 Skill 工具禁用时仍注入(跟随上游 11d9fda8e 并中文化)

现状：done。失效点：无（本条本身描述的就是一次交回上游的动作）。

1. 动机:上游 `11d9fda8e`(`fix: keep skill catalog visible when Skill tool is disabled`, PR #4799,2026-11-10)改了两件事:skill 工具被禁用时仍把 skill 清单注入系统提示,为此新增一段提示词(工具在时用 `SKILLS_SECTION_PROSE`,工具不在时用 `SKILLS_SECTION_INACTIVE_PROSE`);同时删掉 `changeNotifierService.ts` 里"Skill 工具禁用时不发 skill 变更提醒"那行判据。本线此前按 ECR-2611-003 保留旧行为(工具禁用时整段不注入)。用户 2026-11-13 的指示是:先看上游代码是否有变动,有变动就跟上游改动并中文化(原话:"现看代码是否有变动 如果有就跟上游改动(并中文化)",原文如此)。该笔属"文本与承载该文本行为的实现同笔改动"(维护手册 4.1 第三种形态),用户已明确指示跟随。

2. 改动内容(逐件):
   1. `packages/agent-core-v2/src/app/agentProfileCatalog/profile-shared.ts`:新增 `SKILLS_SECTION_INACTIVE_PROSE` 中文版。翻译上的两处实质调整:上游原文 `read their SKILL.md files for instructions` 译为"读取它的 `SKILL.md` 文件获取做法";上游原文 `use a user-initiated skill command` 译为"使用用户主动发起的 skill 命令"。与 active 版的差别只在"用 `Skill` 工具调用"与"读 `SKILL.md` 或等用户发起"这一处,其余三段文字与 active 版完全相同(与上游两段的关系一致)。
   2. 同一文件:`skills` 取值由 `skillActive ? (context.skills ?? '') : ''` 改为 `context.skills ?? ''`;`skills_section` 由固定用 `SKILLS_SECTION_PROSE` 改为按 `skillActive` 二选一。这两处与上游改动逐字等价。
   3. `packages/agent-core-v2/src/agent/changeNotifier/changeNotifierService.ts`:删掉 `if (!this.toolActiveForBoundProfile(profileData, 'Skill')) return;` 一行,与上游同形态。该方法仍被 Agent/AgentSwarm 的两处判据使用,未删除。
   4. 五个测试文件翻向:`test/app/agentProfileCatalog/profile-shared.test.ts` 两个用例(禁用时保留清单段、profile 禁用时仍含 `# Skills`)、`test/workspace/workspaceAgentProfileLoader/agentFile.test.ts` 两个用例(`${skills}` 在 allowlist 与 disallowedTools 场景下保留)、`test/workspace/workspaceAgentProfileLoader/systemFile.test.ts` 一个用例、`test/agent/profile/binding.test.ts` 一个用例、`test/agent/changeNotifier/changeNotifier.test.ts` 两个用例。断言文字按本线中文版调整(用中文特征句而不是上游的英文特征句做判据)。

3. 权衡记录:不跟随的代价是上下游行为分叉——上游模型在工具禁用时能看到 skill 清单,本线看不到,后续每一轮同步都要为这两件重新处置。跟随的代价是行为改变:模型在 skill 工具被禁用时会看到清单,可能尝试调用不可用的工具(本线中文版已把"用 `Skill` 工具调用"改成"读取 `SKILL.md` 或使用用户主动发起的命令",这一层已消除)。用户已选择跟随。

4. 实施提交:`4cddb2b61`(`feat: skill 清单在 Skill 工具禁用时仍注入并对齐上游行为`,7 文件 +39/-32);文档登记 `f2b5cfb10`。

5. 验证证据出处(2026-11-13 当次):
   - 直接受影响面 14 文件 392 用例全过(`/tmp/test-skillchange-1.log`)。
   - 扩大到 skill/workspace/profile/changeNotifier 四面 40 文件 811 用例全过、1 跳过(`/tmp/test-skillchange-2.log`)。
   - `pnpm -C packages/agent-core-v2 run typecheck` 退出码 0。
   - `pnpm build` 退出码 0(697 行,`/tmp/build-after-skillchange.log`);`pnpm -C apps/kimi-code run smoke` 输出 `Bundle smoke passed`。

6. 状态:done。

7. 期后注记(2026-11-13): 本条实施后与上游 `origin/main` 的 `changeNotifierService.ts` 逐字相同(`git diff --no-renames origin/main -- <该文件>` 输出 0 行)。这是本线第一次把一件定制完全交回上游——ECR-2611-003 当初为拒绝该行为专门搬了 5 件文件,本轮其中 3 件(changeNotifierService.ts、agentFile.test.ts、systemFile.test.ts)连同 binding.test.ts 与 profile-shared 的相关断言一起跟随。`SKILLS_SECTION_INACTIVE_PROSE` 保留中文版,所以 profile-shared.ts 仍是定制文件(引擎行为限制类的 skill 清单注入行为已与上游一致,但源码中文常量类的改动仍保留)。
   【2026-12-25 期后注记(第 51 轮第二批):上游 `885e1d5659`(#7016)静态化内置系统提示、把动态上下文改为 state reminders,`profile-shared.ts` 不再区分 skill 工具启用与否,`SKILLS_SECTION_INACTIVE_PROSE` 随之删除;`profile-shared.test.ts` 本线旧版基于已删除的 `systemPromptVars`，本轮按 2.5 整件取上游新版。判据表两行(该常量、`使用用户主动发起的 skill 命令`)由「至少 1 处」改为「零处」,语义为这两处定制未复活。】

### ECR-2611-020 permission 注入、skill 与 agent 变体、notify、sessionInit 七份文案中文化

现状:partial-dropped.失效点:agent-background-disabled.md 由上游 02577dda3c(#6647)删除;其余 6 份仍生效.实施提交已回填(条目按手册 2.10 先建于提交,判据行随本台账笔加行).

1. 动机:用户 2026-11-28 对"其余未中文化的工具描述与注入"逐份裁决(草稿纸 12.6 与 12.10):permission 2 份可中文化;`skill.md` 可中文化;`sessionInit/profile/init.md` 在解释后批准;`agent-background-disabled.md` 与 `agent-background-enabled.md` 与已中文化的 `agent.md` 配套;`notify-user.md` 会话中会用到。禁用清单内 11 个工具与 plan/goal/swarm 注入、内置 skill、`context-recovery-footer.md`(死链)按裁决不纳入,不在本条范围。
2. 改动内容(7 份):
   1. `packages/agent-core-v2/src/agent/permissionMode/injection/permission-mode-auto-enter-reminder.md`。
   2. `packages/agent-core-v2/src/agent/permissionMode/injection/permission-mode-auto-exit-reminder.md`。
   3. `packages/agent-core-v2/src/features/skill/tools/skill.md`。
   4. `packages/agent-core-v2/src/agent/tools/agent/agent-background-disabled.md`。
   5. `packages/agent-core-v2/src/agent/tools/agent/agent-background-enabled.md`。
   6. `packages/agent-core-v2/src/features/notify/tools/notify-user/notify-user.md`。
   7. `packages/agent-core-v2/src/features/sessionInit/profile/init.md`(`/init` 断线命令提示词,只在用户主动敲 `/init` 时进上下文)。
3. 权衡记录:与 019 不合并(文件面不重叠、可独立回退);`sessionInit/profile/init.md` 的既有风险随条目存档——`/init` 会按其第 9 行指示重写项目根 `AGENTS.md`,在本仓跑 `/init` 属破坏性操作,不建议执行,中文化不改变该行为。禁用清单依据:`~/.kimi-code/config.toml` 第 403-404 行 `[tools] disabled` 11 项,被禁工具的描述不进上下文,翻译无使用面。
4. 实施提交:`bc67033e30dcc2cb662315328784c15a94ec81b9` feat: 七份工具描述与注入提醒中文化(ECR-2611-020)。
5. 验证证据出处(2026-11-28 当次):tower 定点测试与关联三目录全过、`pnpm lint` 退出 0、类型检查退出 0(本批文件的断言面在 permission 与 profile 测试内,随上述套件覆盖)。中文字数实测:permission 两份 91/52、`skill.md` 179、agent 两份 49/95、`notify-user.md` 458、`init.md` 322。判据行已随本台账笔加行(第六章).
6. 状态:partial-dropped(agent-background-disabled.md 作废,其余 6 份仍生效).

7. 期后注记(2026-12-23,第 50 轮同步第二批):上游 02577dda3c(feat(agent-core-v2): remove background task-tool gates from Agent, AskUserQuestion, and Tower #6647,2026-12-22)删除 packages/agent-core-v2/src/features/subagent/tools/agent/agent-background-disabled.md(该文件 2026-12-16 第 45 轮由旧路径 src/agent/tools/agent/ 迁来)。本线定制随之不存在,ECR 层不恢复该文件(apply 已将删除移出磁盘,备份于 tmp/kimi-sync/当前/移走的上游删除件/);判据表该行改为「路径不存在」形态。其余 6 份(permission 两份、skill.md、agent-background-enabled.md、notify-user.md、init.md)仍生效,其中 notify-user.md 本轮按上游 a0a1afabbb(#6563)补译新增句。

### ECR-2611-021 CODER_ROLE 常量中文化

现状:done.失效点:无(常量已译中文).实施提交已回填(条目按手册 2.10 先建于提交,判据行随本台账笔加行).

1. 动机:用户 2026-11-28 对判断点四(是否把 `CODER_ROLE` 纳入中文化)选甲:纳入,并知悉影响面——该常量不只 tower worker 使用,与普通 `coder` 子代理共用(`TASK_AGENT_ROLE_PREFIX` 在 `profile-shared.ts`),改它影响所有派出的子代理。
2. 改动内容:`packages/agent-core-v2/src/features/tower/workerProfile.ts` `:44-50` 的 `CODER_ROLE` 常量整段译为中文(交接完整性要求:改了什么、为什么、文件路径、验证方式、未尽事项、被停止时上级只收到已写出的内容)。
3. 权衡记录:影响面大于单条 tower 文案(全部 coder 子代理的 system prompt 组成段),用户已知悉并批准;不纳入的替代(保持与上游一致)会留下中英混排的同段文本,与"本地化改造处理干净"的要求相悖。
4. 实施提交:`b43ba79e33a720b62ea08adb77e410b80b283cd4` feat: CODER_ROLE 常量中文化(ECR-2611-021)。
5. 验证证据出处(2026-11-28 当次):tower 定点测试与关联三目录全过、`pnpm lint` 退出 0、类型检查退出 0。中文字数实测 `workerProfile.ts` 114 汉字。判据行已随本台账笔加行(第六章).
6. 状态:done.

### ECR-2611-029 内置技能九份提示词中文化与标准表述统一

现状:done.失效点:无.实施提交已回填(`aa7d508fc`,本条随台账那一笔入库).

1. 动机:用户 2026-11-28 裁决翻译范围按乙边界——跳过 `remote/README.md` 与 6 个被禁用工具的描述;核心要求是「分析旧的 处理新的 都要变成标准表述」,不只翻译英文,既有中文也要按 05 技能判据逐句审查统一。被禁用工具清单见本机 `config.toml` 的 `[tools] disabled`。本任务范围限于 `packages/agent-core-v2/src/features/skill/catalog/builtin` 目录,不涉及其他提示词。
2. 改动内容:
   1. 九份内置技能提示词全文中文化:`check-kimi-code-docs.md`(44 行)、`custom-theme.md`(132 行)、`import-from-cc-codex.md`(487 行)、`mcp-config.md`(136 行)、`update-config.md`(111 行)、`write-goal.md`(94 行)、`sub-skill/SKILL.md`(23 行)、`sub-skill/consolidate/SKILL.md`(43 行)、`sub-skill/review/SKILL.md`(47 行),合计 1117 行。frontmatter 字段名与字段序列逐份与原文一致,仅 `description` 取值译为中文;`name`、`disable-model-invocation`、`has-sub-skill` 三项取值与原文完全相同。
   2. 用词按 05 技能判据逐句审查:跨行业比喻、口语、夸张程度词、自造字母数字代号、emoji 与特殊排版符号的检索均零命中;首稿中的「锚点」改为「基准」、「粒度」改为「划分过细或过宽的情形」、「payload」改为「附属文件」、「vibe」改为「风格」、「UX」改为「交互流程」、「final call」改为「最终决定」、「wall of text」改为「一大段文字」、「relitigating」改为「反复争论」、「bake a turn cap into」改为「把轮次上限写进」。
   3. 标识符、命令、路径、字段名、URL、版本号一律原样保留:九份文件的反引号片段逐项比对,九份合计 443 条片段中缺失 7 条,逐条判定为三类成因且均非缺陷(判定见本条第 3 项)。
   4. `packages/agent-core-v2/test/features/skill/catalog/skill-tool-manager.test.ts:154` 的断言由 `expect.stringContaining('Invoke a registered skill')` 改为 `expect.stringContaining('调用当前 skill 清单里已注册的一个 skill')`。该断言对应的源文件 `src/features/skill/tools/skill.md` 已由 ECR-2611-020 中文化,断言未同步,构成基线既有失败;本笔按 tower 扩展后的范围同步修正,断言强度不变(`stringContaining` 保留)。
3. 权衡记录:标识符覆盖脚本报出 7 条缺失,经逐条判定均非缺陷——`mcp-config.md` 1 条为脚本跨行配对反引号产生的假阳性(`/mcp-config login <server>` 命令本身在位);`write-goal.md` 6 条为「由弱到强对照」中的英文示例目标文本,原文主张「按用户的语言撰写目标」,故译为中文正确,其中的 `npm test`、`test/auth`、`src/auth`、`npm test -- payment`、`bench/render`、`renderFrame` 六类片段全部在位;`update-config.md` 首稿曾有 2 条真实缺陷(把命令占位符 `path` 译成「路径」),已改回原文,现缺失 0。九份 `description` 字符数实测最长 126,远低于 `catalog/registry.ts:13` 的 `LISTING_DESC_MAX = 250` 截断上限。禁令条数经两侧统计与逐条人工核对,九份均一一对应,无丢失、无新增(统计口径差异来自「不要」未纳入正则)。
4. 实施提交:`aa7d508fc` feat(agent-core-v2): 内置技能九份提示词中文化与标准表述统一(ECR-2611-029)。本笔只含代码与测试;本条正文与九条判据随台账那一笔入库。工作树 `feat/skills-zh` 上的原始提交为 `8f15bae959d767e3496f4cbbc6d3d3c581c8c6b4`,未合入主线,主线的最终形态是 `aa7d508fc`。
5. 验证证据出处(2026-11-29 当次):`pnpm install --offline --frozen-lockfile` 在 wt-2 退出 0;基线运行 `LC_ALL=C pnpm exec vitest run --reporter=agent packages/agent-core-v2/test/features/skill` 退出 1(`Test Files 1 failed | 12 passed (13)`、`Tests 1 failed | 196 passed | 1 skipped (198)`,失败项即上述 `skill-tool-manager.test.ts:152` 用例);改后重跑同一命令退出 0(`Test Files 13 passed (13)`、`Tests 197 passed | 1 skipped (198)`);`pnpm lint` 退出 0(`check-comments: OK (5618 files)`、`Found 0 warnings and 0 errors`、`ratchet: 72 rules frozen at 3010 findings`、`instructions: 13 AGENTS.md files, 296 references resolve`)。结构一致性用脚本逐份比对(行数/标题/列表/围栏四项,原文取自 `git show 2f97d938e:<路径>`),九份的标题、列表、围栏三项全部相等;`import-from-cc-codex.md` 与 `mcp-config.md` 行数下降源于英文每句硬换行在译文中合并为整段,条目数未减少。**提交后的 `python3 kimicode-ecr-check.py --quiet` 结果见本条期后注记**:判据脚本按 `git show HEAD:<路径>` 读取(`kimicode-ecr-check.py:114`),只能在提交之后验证,登记本条时工作区改动尚未入 HEAD,故不在此预先记录结果。
6. 状态:done.
7. 期后注记(2026-11-29,主线提交 `aa7d508fc` 与 `7fc5cdd4b` 之后):`python3 kimicode-ecr-check.py --quiet` 退出 0,判据 146 条全部通过(`/tmp/20261129-91-ecr-after3.log` 5 行)。九条 ECR-2611-029 判据在此次运行中均高于阈值。**判据脚本按 `git show HEAD:<路径>` 读取文件内容(`kimicode-ecr-check.py:114`),只能在提交之后验证**;本条登记时(提交前)实测九条均为「中文汉字 0 个」,根因是 HEAD 尚未包含本笔改动,不是阈值或形态写错。工作树 `feat/skills-zh` 上的 `8f15bae95` 同样验证过判据全过(128 条),该结果与主线这一笔等价。
8. 待补事项(经 tower 2026-11-29 裁决):同类夹具断言隐患的清扫不在本条范围,已登记为后续任务;全角与半角标点的统一属既有议题,另行处理;`never substitute an independent review` 的约束经核对已由既有条款承载,不另起句。
9. 期后注记(2026-12-16，ECR-2612-029)：内置技能 `update-config.md`、`custom-theme.md`、`sub-skill/consolidate/SKILL.md` 的备份与覆盖命令改为先单独执行 `date` 取时间戳、`cp` 覆盖与 `mv -n` 移动；`update-config.md`、`custom-theme.md`、`import-from-cc-codex.md`、`mcp-config.md`、`write-goal.md` 的 `AskUserQuestion` 引用改为纯文本选项提问；中文化与表述统一其余内容仍生效。

### ECR-2611-030 系统提示词与注入提醒中文化

现状:done.失效点:无.实施提交已回填(`7fc5cdd4b`,本条随台账那一笔入库).

1. 动机:用户 2026-11-28 裁决按乙边界逐句审查,标准是完整平实的书面中文;不只译英文,既有中文也按 `05-naming-discipline` 判据统一。本批覆盖其余提示词模板与承载常量,与 ECR-2611-020(七份工具描述与注入提醒)、ECR-2611-021(`CODER_ROLE`)、ECR-2611-023(tower 工具返回文案)、ECR-2611-027(tower 提示词港版重写)、ECR-2611-029(内置技能九份)不重叠。

2. 改动内容:
   1. 18 份提示词模板整文译为中文:profile 五份(`system.md` 含五个节标题、`coding.md`、`delivering-work.md`、`delivering-work-read-only.md`、`project-information.md`)、plan 提醒七份、goal 提醒四份、`agent/fullCompaction/compaction-instruction.md` 与 `context-recovery-footer.md`。
   2. 三份承载代码的英文常量转中文:`app/agentProfileCatalog/profile-shared.ts` 六段注入常量与 AGENTS.md 维护句、`features/goal/injection/goalInjection.ts` 四段常量连同进度与预算文案、`agent/fullCompaction/compactionInstruction.ts` 的可选指令标题。
   3. 测试面同步:`test/harness/snapshots.ts` 的 `isPlanModeReminder` 按 `isAutoModeEnterReminder` 形态补中文分支并保留英文分支;七份测试文件断言改中文特征串;`test/features/plan/plan.test.ts` 两条内联快照按实测 token 计数重录。
   4. `project-information.md` 首行的 `# Project information` 按裁决保留英文(`packages/kap-server` 以该串做段名断言)。
   5. `profile-shared.ts` 的 `TASK_AGENT_ROLE_PREFIX` 只译文字、不放宽约束,行为与上游一致。

3. 权衡记录:
   1. 译后中文比原文英文占用更多 token,`profile-shared.ts` 三段合计由 356 增至 433(按 `estimateTokens` 公式,增幅 22%)。这是用户选择中文思考的既定代价,已在 ECR-2611-001 与 ECR-2611-005 记录过。
   2. `context-recovery-footer.md` 属 ECR-2609-001 判定的死代码(`renderRecoveryFooter` 在 `src/` 与 `test/` 只命中定义行),按 ECR-2611-020 第 1 条裁决「死链不纳入中文化」本应不动。本批将其译为中文的理由:该模板虽无调用方,但保留英文会让既有「中文至少 50 字」判据失效,而删除该文件不在本批授权范围。**此条与 ECR-2611-020 的处理口径存在冲突,须在实施提交正文显式声明本批的处理选择,并登记为待裁决项。**
   3. 未纳入本批的英文面:七份 plan 提醒中仍有部分英文工具名与标识符,按「源码标识符保留原文」处置,不译。
   4. `delivering-work-read-only.md` 译后仅 43 汉字,阈值按 80% 取 34;该文件本身极短,阈值只作防回退守护。

4. 实施提交:`7fc5cdd4b` feat(agent-core-v2): 系统提示词与注入提醒中文化(ECR-2611-030)。本笔只含代码与测试;本条正文与十八条判据随台账那一笔入库。工作树 `feat/prompts-zh` 上的原始提交为 `a3846bf84ea5c12c90912c4a4aa71fd0002a2d7a`,未合入主线。

5. 验证证据出处(2026-11-29 当次):
   - `git apply` 应用 `20261129-01-prompts-zh-zhongwen.patch` 退出码 0。
   - `pnpm exec tsc -p packages/agent-core-v2/tsconfig.json --noEmit` 退出码 0、零输出(`/tmp/20261129-91-tsc.log` 0 行)。
   - `LC_ALL=C LANG=C pnpm exec vitest run --reporter=agent packages/agent-core-v2/test/features/tower` → `Test Files 9 passed (9)`、`Tests 593 passed (593)`、`Duration 27.26s`、退出码 0(`/tmp/20261129-91-test-tower.log` 12 行)。
   - `LC_ALL=C LANG=C pnpm exec vitest run --reporter=agent` 覆盖 plan、goal、agentProfileCatalog、fullCompaction、contextMemory、skill 六目录 → `Test Files 34 passed (34)`、`Tests 770 passed | 1 skipped (771)`、退出码 0(`/tmp/20261129-91-test-affected.log` 12 行)。
   - `pnpm lint` 退出码 0(`check-comments: OK (5618 files)`、`Found 0 warnings and 0 errors`、`ratchet: 72 rules frozen at 3010 findings`、`instructions: 13 AGENTS.md files, 296 references resolve`)(`/tmp/20261129-91-lint.log` 17 行)。
   - 判据工作区口径预检(`/tmp/20261129-91-criteria-precheck.py`):追加本条例行之前为 128 条、追加之后为 146 条,两次运行在「工作区文件内容」口径下均为不通过 0 条。**该预检脚本以工作区文件内容评估,与提交后的 `kimicode-ecr-check.py`(`git show HEAD:` 口径)不等价,仅用于提前发现明显不一致;提交后的脚本结果见第 8 条期后注记。**
   - 十八份文件汉字数(按 `[\u4e00-\u9fff]` 口径)实测:951、264、709、43、97、727、87、379、67、614、321、85、774、175、65、106、1504、431。

6. 判据行:见第六章判据表末段(本章表格为唯一数据源,本条正文不重复列示,避免两处漂移)。

7. 状态:done。

8. 期后注记(2026-11-29,主线提交 `7fc5cdd4b` 之后):`python3 kimicode-ecr-check.py --quiet` 退出 0,判据 146 条全部通过(`/tmp/20261129-91-ecr-after3.log` 5 行),十八条 ECR-2611-030 判据均高于阈值。**判据脚本按 `git show HEAD:<路径>` 读取,只能在提交之后验证;本条登记时的预检以工作区文件内容为口径(0 条不通过),与提交后口径不等价,预检脚本为 `/tmp/20261129-91-criteria-precheck.py`。** 本条台账正文与判据随台账那一笔入库,与本条记载的 `7fc5cdd4b` 分属两笔。

### ECR-2611-035 NotifyUser 会话恢复判定兼容本线中文提示

现状:done.失效点:无.实施提交:`0cc71cd38`.

1. 动机:`agent-core-v2/src/features/notify/sessionNotify.ts` 在 `state.json` 缺失时回读 wire 的第一条 `profile.bind` 记录,按两个英文字面串(`When \`NotifyUser\` is available, use it proactively` 与 `The \`NotifyUser\` tool is your channel to the user while you work`)判定该会话是否提供 `NotifyUser` 工具。ECR-2611-030 已把 `NOTIFY_USER_GUIDANCE` 译为中文,`profile.bind` 里写入的 `systemPrompt` 不再含这两串英文,判定恒为 `false`;结果即便实验开关开启且宿主具备 `update_panel` 能力,恢复后的会话也不提供该工具,且无日志、无告警,属静默失败。新建会话走 `notifyUserAvailable(flags, bootstrap)` 这条不依赖提示文本的路径,故故障只在恢复路径出现——这解释了为何工具在新建会话可用、在恢复会话消失。

2. 改动内容:
   1. `packages/agent-core-v2/src/features/notify/sessionNotify.ts` 的判定改为三者并列:新增 `record['systemPrompt'].includes(NOTIFY_USER_GUIDANCE)`,保留两条既有英文字面串。
   2. 同文件新增 `import { NOTIFY_USER_GUIDANCE } from '#/app/agentProfileCatalog/profile-shared';`。

3. 权衡记录:
   1. 用常量本身而不用硬编码的中文副本:提示文本若再次改写,常量与判定同步变化,不会二次失配。
   2. 保留两串英文而不删:历史会话的 `profile.bind` 记录中可能存有上游英文提示,删除会使这类会话同样判为 `false`,构成新的静默失败。
   3. 不改判定机制本身(即改为结构化字段):那需要改 wire 契约(`ProfileBind` 的 schema 加字段),属跨组件契约变更,代价远大于本处修正;已作为上游缺陷报告的一条登记。

4. 实施提交:`0cc71cd38` fix(agent-core-v2): NotifyUser 恢复判定兼容本线中文提示(ECR-2611-035)。

5. 验证证据出处(2026-11-30 当次):
   - `pnpm exec tsc -p packages/agent-core-v2/tsconfig.json --noEmit` 退出 0、零输出(`/tmp/20261129-164-tsc.log` 0 行)。
   - `node packages/agent-core-v2/scripts/check-import-boundaries.mjs` 输出 `check-import-boundaries: OK (1461 files)`、退出 0。导入方向合规:同包内 `features/plan/profile/plan.ts` 与 `features/tower/workerProfile.ts` 均已从 `#/app/agentProfileCatalog/` 导入,属既有惯例。
   - 定向运行 `env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --reporter=agent --maxWorkers=2 packages/node-sdk/test/sdk-rpc-client-v2.test.ts -t "gates NotifyUser"`(`/tmp/20261129-164-notify.log` 56 行):`Tests 2 failed | 1 passed | 171 skipped`。**两条失败均在断言英文字面串的位置**(`:2661` 与 `:2743` 的 `prompt.includes('When \`NotifyUser\` is available')`);同一用例内检查「工具是否提供」的断言(`:2652`、`:2732-2737`)已通过,构成本笔生效的间接证据。该文件在 `packages/node-sdk/test/`,不属 166 件定制面,按手册 4.5 不改断言。
   - 判据行见第六章判据表末段。

6. 状态:done.

---

### ECR-2612-022 Agent 工具类型列表收窄至 coder 与 repo-explore 环境件去除

现状：done，仍生效。失效点：无。实施提交：无（无源码改动；本条为查证确认与环境文件删除，环境文件不入库故无提交形态，本条台账正文随台账那一笔入库）。

1. 动机：使用者 2026-12-11 要求「Agent 工具定义里面只放 coder，其他不写在说明里面」。当次会话的 Agent 工具描述（Available agent types 段）列有 plan、coder、explore、repo-explore 四种类型，使用者要求只保留 coder。

2. 查证过程与结论：
   1. explore 与 plan 早已禁用。ECR-2610-006（explore）与 ECR-2610-007（plan）于 2026-10-30 将 `profiles.ts` 主 agent 的 `subagents` 数组改为 `['coder']`。机制为 `agentTool.ts` 构建工具描述时按 allowlist 过滤类型清单、派发校验同源，一处改动使被禁类型既不可见也不可派发。故这两个类型在 HEAD 源码本就不出现在列表。
   2. repo-explore 是 discovered 自定义 agent。`.kimi-code/agents/repo-explore.md` 经 `rootDelegationExtras`（`profile-shared.ts`）自动并入 allowlist，不受 `subagents` 限制，故额外出现在列表。它是环境文件，不入库。
   3. 当次会话列四类型的原因：当前会话进程为旧构建且未重启，本机 repo-explore.md 尚在时列表为 coder 加 repo-explore（explore 与 plan 已被过滤）。删除 repo-explore.md 后重启，列表只剩 coder。
   4. 探针实证：在 `packages/agent-core-v2/test/tool/` 下建临时探针（已 `gio trash` 清理），以真实 catalog 渲染 Agent 工具描述，得 Available agent types 仅 coder 一行（`PROBE_TYPE_NAMES=["coder"]`），印证 explore 与 plan 被 `subagents:['coder']` 过滤。

3. 改动内容：
   1. 删除 kimi-code 仓 `.kimi-code/agents/repo-explore.md`（gio trash，可恢复）。
   2. 删除 0802 仓 `/mnt/sda3/0621V2-mt798x-6.6-mtwifi-auto-20260802-230353/.kimi-code/agents/repo-explore.md`（gio trash）。
   3. 798x 仓 `/mnt/sda3/immortalwrt-mt798x-6.6/.kimi-code/agents/` 目录存在但本无该文件，无需操作。

4. 权衡记录：
   1. 不改 `agentTool.ts` 的 allowlist 过滤逻辑：改它会在 allowlist 明确指定其它类型时（如子代理测试自造 catalog）破坏 allowlist 机制语义，实测致 `tool.test.ts` 13 条失败；而 explore 与 plan 已由 ECR-2610-006/007 的 `subagents:['coder']` 覆盖，无需重复过滤，故保持源码零改动。
   2. 不改 `agent.md`：`agent.md` 只讲启动子代理的授权纪律与任务书写法，通读确认不列举任何具体子代理类型，无「描述提及但类型已禁」的死引导段落，无需删改。
   3. 保留 plan 模式 reminder 的 explore 死引导：`plan-mode-full-reminder.md:4` 与 `plan-mode-inline-full-reminder.md:4` 仍写「先用 `Agent(subagent_type="explore")` 调查」，而 explore 已禁用，属死引导；但这两处在 Plan 模式 reminder 内，Plan 模式已由 ECR-2610-007 禁用（EnterPlanMode/ExitPlanMode 入口已禁、reminder 不再注入），按该条「plan 模式 reminder 无需改动」的裁决保留，登记为已知死维护。若将来解禁 Plan 模式，须一并处理这两处。
   4. 三仓一致性：删除前 `03-cross-ref-sync.md:9` 称三仓的 8 份技能文件与 repo-explore.md 内容一致、修改须三仓同步；实测 798x 仓本无此文件，该描述已与实际不符。本条删两仓后三仓均无此文件，一致性以「三仓皆无」达成；`03-cross-ref-sync.md` 的表述待后续统一修订（登记为遗留，本条不改技能文件）。

5. 验证证据出处（2026-12-11 当次）：
   - 两仓删除后 `ls` 均确认「没有那个文件或目录」；798x 仓 `ls .kimi-code/agents/` 确认目录为空。
   - 源码零改动：`git status --short packages/agent-core-v2/src/agent/tools/agent/agentTool.ts` 零输出（先前误改已完全恢复）。
   - Agent 工具描述的类型清单由 `profiles.ts` 的 `subagents:['coder']`（ECR-2610-006/007 判据覆盖）与 repo-explore.md 不存在共同保障；前者有判据，后者为文件不存在，无 git 特征可验证。

6. 判据行：不设。本次无源码改动，唯一动作是删除不入库的环境文件 `.kimi-code/agents/repo-explore.md`，无 git 特征串可验证；Agent 工具类型列表的存活已由 ECR-2610-006/007 的 `profiles.ts` `subagents: ['coder']` 判据覆盖（见第六章判据表）。

7. 状态：done。

---

### ECR-2612-024 read 两件工具描述滞后修补

现状：done，仍生效。失效点：无。实施提交：c7fd6e073（fix: read 两件工具描述按上游新版补齐）。

1. 动机：定制面 74 件 `.md` 的中文化滞后检查（按反引号串集合与标题结构逐件对照）发现两处滞后：`read.md` 保留上游 `af183cca00`（#5801）已删除的「ReadMediaFile 接受同样的引用，用来处理图片与视频」一句；`read.md` 与 `read-merged.md` 的预检禁令缺上游 `Glob`、`ls` 具名。两处均属本线译文基于旧版、上游其后重写而本线沿用旧版造成的滞后。

2. 改动内容：
   1. `packages/agent-core-v2/src/agent/tools/os/read/read.md`：删除上述已废弃的 ReadMediaFile 句；预检禁令改为「不要用 `Glob`、`ls` 或其他方式预检查已知文本文件路径」。
   2. `packages/agent-core-v2/src/agent/tools/os/read/read-merged.md`：预检禁令同法补具名。

3. 权衡记录：并行读取一段的本线定制（须用户批准后并行）保留；`read.md` 末行的本线环境纪律句（hook 拦截提示）保留；其余段落与上游当前文本逐句对照。同一轮检查出的其他疑似项经复核不属滞后：`bash.md` 的 Glob 禁用改写、`write-goal.md` 的中文示例、tower 系列文案为有意定制；`write.md` 的 README 引号、`mcp-config.md` 的反引号跨行为翻译形式差异；`exec.md` 与 `worker-exec.md` 的字段已与上游当前 API 对齐。

4. 实施提交：c7fd6e073。

5. 验证证据出处（2026-12-12 当次）：
   - `pnpm -C packages/agent-core-v2 exec vitest run test/os/backends/node-local/tools/read.test.ts` 得 `Tests 99 passed (99)`。
   - `pnpm -C packages/agent-core-v2 exec vitest run test/integration/media/read-media-merged.test.ts` 得 `Tests 11 passed (11)`。
   - 改后文本与 `git show origin/main:<路径>` 逐句对照，删除与补名两处均与上游一致。

6. 判据行：不设。两件的字数判据已由 ECR-2608-010 的「中文至少 50 字」覆盖；本次只删一句、补两处具名，无新增可核对的独有特征串。

7. 状态：done。

---

### ECR-2612-028 Edit 与 Write 工具描述按现行并行规则与上游口径修正

现状：done，仍生效。失效点：无。判据见第六章。

1. 动机：原 `edit.md` 第 7、8 行要求一次只发一个 Edit、不得对同一文件连续 Edit，与现行 0802 `docs/SYSTEM.md:117` 允许满足条件的 Edit 并行调用、`system.md:29` 要求独立工具调用同一次回复并行发起，以及上游提交 `132c91a817` 所载运行时行为（同批 Edit 按消息顺序串行执行）冲突；上游 `d0cd33c300`（#4708）已删除同文件编辑限制与重读要求，`fc3b521b8b`（#4609）已删除 `edit.md` 强制 Edit 与 `write.md` 强制 Edit 边界。使用者 2026-12-16 选定方案 1B + 2C 先行修正 Edit 与 Write 两件。

2. 改动内容：
   1. `packages/agent-core-v2/src/agent/tools/edit/edit.md`：删除原「修改纪律（本环境的强制要求）」整段（强制 Edit、每次先读取、一次只进行一个 Edit 调用、不得对同一文件连续 Edit 四条），保留匹配规则四条，新增「调用规则」两条：同一次回复中可以发出多个 Edit 调用，须遵守当前会话的并行调用规则，这些调用按消息顺序依次执行；同一个文件可以连续执行多次 Edit，若 `old_string` 因前一次修改而不再匹配，按报错提示先重新读取该文件再试。
   2. `packages/agent-core-v2/src/agent/tools/os/write/write.md`：删除「什么时候用本工具、什么时候用 Edit，界线只有一条：」标题与「对已存在文件的任何增量修改都用 Edit。这一条没有例外，包括琐碎的修改、单行的修改、看起来很快的修改、以及纯外观的修改。」一条，保留「只有以下三种情况用 Write」及其余条目（含本线 1500 字符约束），将列表合并为单一列表。

3. 权衡记录：保留本线中文说明与匹配规则；按上游当前文本删除旧限制，同时以调用规则句保留对并行规则与执行顺序的准确说明，避免简单删除后模型在缺少会话规则的客户端中不知道可一次发多个 Edit；代价是工具描述长度较上游略增，且「须遵守当前会话的并行调用规则」依赖会话规则存在（kimi-code 系统提示词与 0802 `SYSTEM.md` 均提供）。仅改模型可见文本，不改 `ToolScheduler`，写操作仍按消息顺序串行执行。

4. 实施提交：`0f9084be2`（fix: Edit 与 Write 工具描述按现行规则修正(ECR-2612-028)）。

5. 验证证据出处（2026-12-16 当次）：
   - `pnpm exec tsc -p packages/agent-core-v2/tsconfig.json --noEmit` 退出码 0；
   - 定向 vitest 66 个文件：65 个文件通过、`fullCompaction.test.ts` 19 条失败（上一轮已登记的压缩域既有基线）；`Tests 19 failed | 1675 passed | 1 skipped (1695)`；补跑 task、edit、write 相关 14 文件 325 条全部通过；
   - `pnpm lint` 退出码 0。

6. 判据行：原 `ECR-2608-012` 对 `edit.md` 的 `一次只进行一个 Edit 调用` 判据改判「零处」；新增 `ECR-2612-028` 对 `edit.md` 新句的判据一行，见第六章。

7. 状态：done。

---

### ECR-2612-029 工具描述按现役 hook 规则修正与禁用工具引用清理

现状：done，仍生效。失效点：无。判据见第六章。

1. 动机：现役 hook 分析器（`/mnt/sda3/0621V2-mt798x-6.6-mtwifi-auto-20260802-230353/.kimi-code/hooks/bash-analyzer.mjs` 当次通读）与既有模型可见文本存在多处冲突：`bash.md` 第 37 行写「两个以上筛选工具连用：`grep | sort | uniq`」，实际阈值为 3 个及以上且 `sort`/`uniq` 不计入、示例只含一个筛选工具；`bash.md` 第 6 行只说明 `sed`/`awk` 就地编辑时改用 `Edit`，实际二者整命令禁用；`bash.md` 第 18、20-26 行的超时与后台段为静态文本，而 `bashTool.ts:137-151` 传入的 `TIMEOUT_GUIDANCE` 与 `BACKGROUND_GUIDANCE` 占位未在模板使用；`read.md:20` 的 hook 说明不准确且 `read-merged.md` 缺同一说明；内置技能 `update-config.md:69-70`、`custom-theme.md:113、115` 与 `sub-skill/consolidate/SKILL.md:22` 的 `$()` 命令替换触发内联代码拒绝，不带 `-n` 的 `mv` 触发 backup_gate（当次以无害命令实测：`date +%Y%m%d-%H%M%S` 与 `cp` 放行、`echo "$(date +%Y%m%d-%H%M%S)"` 返回内联代码提示、`mv` 返回 backup_gate 提示、`mv -n` 放行）；`read.ts:21`、`mergedDefinition.ts:13` 参数描述与 `profile-shared.ts:108` Windows 提示仍引用已禁用的 `Glob`/`Grep`，`task-output.md`、`task-wait.md` 与多份内置技能仍引用已禁用的 `AskUserQuestion`；kimi-code 仓 `.kimi-code/skills/07-session-resume.md` 旧版含「两个及以上筛选工具组合」错误说明，而 0802 与 798x 已是 13 行新版且不含该句。使用者 2026-12-16 逐项选定：Bash 选项二恢复动态占位符并中文化常量；`bash.md` 只修必被拦截的表述，不罗列 hook 现状；`echo` 可用、不强制先 `wc -l`；Read 采用指向 Bash 描述的简版；死代码 `context-recovery-footer.md` 不改；内置技能本轮修改命令流程；07 技能以 0802 版为准同步至 kimi-code 与 798x；其他非 hook 冲突工具表述一并处理。

2. 改动内容：
   1. `packages/agent-core-v2/src/agent/tools/os/bash/bash.md`：删除「真正」等冗词；`sed`/`awk` 条改为整命令禁用并给出替代；`grep` 条删除先 `wc -l` 要求；第 18 行恢复 `${TIMEOUT_GUIDANCE}` 并保留前台默认超时与上限数值；第 20-26 行后台说明整段替换为 `${BACKGROUND_GUIDANCE}`；并行句改为「须遵守当前会话的并行调用规则」并删除 `echo` 分隔符禁令；将「托管在 GitHub 上的事务」改为「GitHub 相关工作（PR、issue、CI 运行、API 查询）」；底部 hook 摘要将「两个以上」改为「三个及以上筛选工具（`grep`、`rg`、`cut`、`sed`、`awk`；`sort`、`uniq` 不计入）」，删除先 `wc -l` 与改成全量写法的强制句，保留被拦时按提示处理。
   2. `packages/agent-core-v2/src/agent/tools/os/bash/bashTool.ts`：将 `BACKGROUND_GUIDANCE`、`NO_BACKGROUND_GUIDANCE`、`TIMEOUT_MOVES_TO_BACKGROUND`、`TIMEOUT_KILLS_WITH_BACKGROUND`、`TIMEOUT_KILLS` 五段常量译为中文；`BACKGROUND_GUIDANCE` 以模板字符串插入后台默认超时与上限数值。
   3. `packages/agent-core-v2/src/agent/tools/os/read/read.md` 与 `read-merged.md`：第 7-12 行并行段替换为「需要读取多个文件时，须遵守当前会话的并行调用规则。」；`read.md` 末行 hook 说明改为「`sed`、`awk` 在本环境整命令禁用，截断与排除式筛选规则见 Bash 工具描述；被拦时按拦截提示处理。」并同步到 `read-merged.md` 末尾。`packages/agent-core-v2/src/agent/tools/read-media-file/read-media.md:5` 替换为「读取多个文件时，须遵守当前会话的并行调用规则。」。
   4. `packages/agent-core-v2/src/agent/tools/os/read/read.ts:21` 与 `mergedDefinition.ts:13` 的参数描述由 `Glob for pattern search` 改为 `find via Bash for pattern search`；`packages/agent-core-v2/src/app/agentProfileCatalog/profile-shared.ts:108` Windows 提示的内置工具列表删除 `Glob`、`Grep`。
   5. `packages/agent-core-v2/src/agent/tools/task/task-output/task-output.md:3` 与 `task-wait/task-wait.md:3` 删除 `AskUserQuestion` 引用；内置技能 `update-config.md`、`custom-theme.md`、`import-from-cc-codex.md`、`mcp-config.md`、`write-goal.md` 的 `AskUserQuestion` 改为在回复文本中列出选项提问。
   6. 内置技能命令流程：`update-config.md:69-70` 与 `custom-theme.md:113、115` 改为先单独执行 `date +%Y%m%d-%H%M%S` 取时间戳并用显式文件名 `cp` 备份，覆盖由不带 `-n` 的 `mv` 改为 `cp`；`custom-theme.md:14、130` 的 `mv` 描述同步改为 `cp`；`sub-skill/consolidate/SKILL.md` 的备份改为先取时间戳后 `cp -r`，第 4 步补充使用 `mv -n` 并在目标已存在时停止确认。
   7. 跨仓同步：0802 仓 `.kimi-code/skills/07-session-resume.md`（13 行新版）复制到 kimi-code 与 798x 两仓（三仓 sha256 一致；该目录不入本仓版本控制），kimi-code 旧版含「两个及以上筛选工具组合」错误随覆盖消除。
   8. 未改动：`context-recovery-footer.md` 按使用者决定保持（核实 `renderRecoveryFooter` 无调用方，模板不进入上下文）；`system.md:29` 维持上游原文。`write-goal.md` 仍引用本机已禁用的 Goal 工具（`CreateGoal` 等），tower 协议提示中的 `git rebase` 等属 backup_gate，上游 `contributing/skills/sync-changelog/references/cli.md:47-48` 的 `rg | head -5` 会被截断拦截；以上未纳入本轮，登记留待另案。

3. 权衡记录：Bash 采用选项二恢复动态占位符并中文化五段常量，使后台被禁用或关闭自动转后台时描述随配置切换，代价是改动 TS 代码并需复核渲染文本；未采用保留静态段的选项一。`bash.md` 按使用者决定不做完整 hook 规则表，只修正必被拦截与错误表述，避免工具描述过长及多处规则漂移。内置技能以单独执行 `date` 取时间戳替代 `$()`，并改用 `cp` 覆盖、`mv -n` 移动，避免 hook 无法解除的 backup_gate（`~/.kimi-code` 不在三仓备份映射内）与内联代码拒绝，不影响备份与校验流程；代价是多一条命令步骤与文字篇幅。禁用工具引用清理只触及本轮列出的模型可见文本，未改动依赖禁用工具的完整功能链（如 Goal 工具）。

4. 实施提交：`6d7d46cb9`（fix: 工具描述按 hook 规则修正与禁用工具引用清理(ECR-2612-029)）。跨仓技能文件不入本仓版本库，无独立提交。

5. 验证证据出处（2026-12-16 当次）：
   - `pnpm exec tsc -p packages/agent-core-v2/tsconfig.json --noEmit` 退出码 0；
   - 定向 vitest 66 个文件：65 个文件通过、`fullCompaction.test.ts` 19 条失败（上一轮已登记的压缩域既有基线）；补充 task、edit、write 相关 14 文件 325 条全部通过；
   - `pnpm lint` 退出码 0（`check-comments: OK (6237 files)`、oxlint 6372 文件零发现、ratchet 无新增）；
   - hook 实测：`date +%Y%m%d-%H%M%S` 放行输出 `20261216-184820`；`echo "$(date +%Y%m%d-%H%M%S)"` 被拒并返回内联代码提示；`cp` 对不存在的源文件返回文件不存在（放行）；`mv` 不带 `-n` 返回 backup_gate 提示；`mv -n` 放行；
   - 三仓 `.kimi-code/skills/07-session-resume.md` 的 sha256 均为 `576a13de1751b8ef723d71f59f666fd0b2c2b4e5bf5e5cb822c69cbc7f4b0458`；
   - 判据校验：`python3 kimicode-ecr-check.py --quiet` 退出码 0（判据条数 221，全部通过，上游引用 `origin/main = 3d53fcf622a27d3bf98976c4166a52b224dd2ecc`）；`python3 kimicode-ledger-field-check.py --quiet` 退出码 0（条目数 94，冻结缺项 17 条、当前缺项 17 条，无新增缺项）。

6. 判据行：见第六章；`ECR-2608-012` 对 `read.md` 的「逐个读取」与 `read-media.md` 的「一次只读取一个文件」两条判据改判「零处」，新增本条对 `read.md`、`read-merged.md`、`read-media.md`、`bash.md`、`bashTool.ts`、`read.ts`、`mergedDefinition.ts`、`profile-shared.ts`、`task-output.md`、`task-wait.md` 与内置技能等的判据行。

7. 状态：done。

8. 出包记录：`tmp/ai-sessions/20261216-05-出包记录.md`（七节齐全）。本机通道已触发；私有仓 CI 通道本轮未触发。

   期后注记(2026-12-25,第 51 轮第二批):上游在 `WINDOWS_NOTES` 的工具列表补 `Glob`、`Grep` 并把该常量加 `export`,本线中文版同步补为「内置工具（Read、Write、Edit、Glob、Grep）」;判据特征串由「内置工具（Read、Write、Edit）」改为新串,判据形态「至少 1 处」不变。

---

#### 区域三 tower 域

### ECR-2611-017 删除 tower worker 写入面守卫并改写任务书描述

现状:done.失效点:无(写守卫整段已删除,树上不再存在该拦截).实施提交已回填(条目按手册 2.10 先建于提交,判据行随本台账笔加行).

1. 动机:tower 的 worker 写守卫把 `Write`/`Edit` 的可写面钉死在 `.tower/worktrees/<slot>` 之内,worker 无法直接修改 798x 仓代码、无法直接写 0802 主 checkout 的 `tmp/ai-sessions/`,既有工作流被迫改经主会话中转。该守卫不读任何配置(函数体内无 `config.get`、无 `flags.enabled`),不存在关闭开关;`AgentTowerService` 在每个 agent scope 创建时即实例化,`[experimental] tower` 旗标管不到 listener 注册,关旗标也不解除拦截。用户 2026-11-28 在三个候选(环境变量路径清单、环境变量总开关、整段删除)中选定整段删除:确需越界写、不希望引入配置层、AI 不会主动执行恶意写操作故隔离消失的风险可接受。
2. 改动内容:
   1. `packages/agent-core-v2/src/features/tower/towerService.ts`:删除写守卫整段与其注册(删除前 `:357-392`,含 `registerLegacyStarting` 块)共 40 行,文件 959→921 行;连带删除因此不再被引用的 4 项导入(`isWithinDirectory`、`ToolFileAccess`、`WORKTREES_DIR`、`TOWER_WORKER_PROFILE`)。
   2. `packages/agent-core-v2/src/features/tower/tools/spawn/spawnTool.ts` `:551`(删除前):任务书原句 `A permission guard hard-denies any Write/Edit outside it` 在守卫删除后与事实相反,改为如实描述(`Your changes belong in your own worktree; if a mission genuinely requires writing outside it, that is a scope question for the tower, not a permission obstacle — reads are unrestricted either way, ...`)。
   3. `packages/agent-core-v2/test/features/tower/towerService.test.ts`:删除 `describe('tower-worker write guard')` 整块 149 行(7 条用例加 `git`/`beforeEach`/`afterEach` 辅助,删除前 `:2653-2801`),文件 4518→4369 行;删后清理因此未用的 `writeHookContext` 函数与 `ToolAccesses` 导入。
   4. `bashGuard.ts` 不动(管 `rm`/`git clean`/`git reset`,保护 `.tower/comms` 协议状态,与改代码无关,用户未要求解除)。
3. 权衡记录:代价三条,均已向用户说明并被接受——其一,不可配置、不可回退,恢复隔离只能从上游取回(`git show origin/main:packages/agent-core-v2/src/features/tower/towerService.ts`);其二,上游对该文件有 24 笔提交(`git log --format=%h origin/main -- <path> | wc -l` 实测),每轮同步都会把守卫带回来,需反复拒绝;其三,删除后 `Write`/`Edit` 路径没有任何一层拦截,现有 hook 只覆盖 Bash(用户说明"除用 python 绕过外都会被拦截"),`bash-analyzer.mjs` 只对 Bash 生效——不能因"hook 严格"就默认全覆盖,此点必须随条目存档。替代方案为何不用:环境变量路径清单与环境变量总开关都要维护配置层,用户明确不接受("toml 不需要"、不希望为此引入配置复杂度)。
4. 实施提交:`80cef98ced49f13ab4eca0bde9a7dae99e34b87b` feat: 放开 tower worker 写入面限制(ECR-2611-017)。
5. 验证证据出处(2026-11-28 当次):`LC_ALL=C LANG=C pnpm exec vitest run --reporter=agent packages/agent-core-v2/test/features/tower` → `Test Files 9 passed (9)`、`Tests 590 passed (590)`(日志 `/tmp/test-tower-c1b.log` 仅作辅助);同命令加 `test/agent/fullCompaction` 与 `test/agent/profile` → 18 文件 903 条全过(`/tmp/test-c1-related.log`);`pnpm lint` 退出 0(`/tmp/lint-c1.log`);`pnpm exec tsc -p packages/agent-core-v2/tsconfig.json --noEmit` 退出 0、零输出。特征串核对:`grep -rn "may only write inside" packages/agent-core-v2/src packages/agent-core-v2/test` 零命中;上游 `git show origin/main:...` 同串命中 1 次作对照。判据行已随本台账笔加行(第六章).
6. 状态:done.
7. 【2026-12-05 期后注记(第 36 轮上游同步 + 重建)】上游 `dc4014accf`(PR #5722)删除 `features/tower/tools/spawn/spawnTool.ts`,本条判据「`不是权限障碍`」的承载文件消失。核实新结构:`sandbox/ops/spawn.ts` 当时仍是上游原文 `A permission guard hard-denies any Write/Edit outside it`,本线改写的等价句未随自动合成进入新结构。**越界写守卫的删除本身仍生效**(`towerService.ts` 的 `registerLegacyStarting` 越界拦截段仍在删除状态,`grep -c "may only write inside their own worktree" towerService.ts` 返回 0),本条状态改 `partial-dropped`:守卫删除生效,任务书等价句待在新结构重建。判据行改「路径不存在」。
   【2026-12-05 期后注记二(重建完成)】等价句已在 `ECR-2612-007` 中重建:`sandbox/ops/spawn.ts` 的 workplace 段写入「若某个任务确实需要写到它之外,那是 tower 需要判断的范围问题,不是权限障碍」,判据行由「路径不存在」改为指向 `sandbox/ops/spawn.ts` 的「不是权限障碍」。本条状态维持 `partial-dropped`(守卫删除与任务书等价句均生效,原 `spawnTool.ts` 路径不复存在)。

### ECR-2611-018 解除 mission 标题的 ASCII 限制(不新增 slug 字段)

现状:done.失效点:无(ASCII 校验已删除,中文标题可创建).实施提交已回填(条目按手册 2.10 先建于提交,判据行随本台账笔加行).

1. 动机:`protocol/store.ts` 的 `plan()` 原以 `hasNonAsciiCharacters` 拒绝任何含非 ASCII 字符的 mission 标题,中文标题直接报错并被要求用英文重写,与用户"允许中文出现在标题里"的诉求冲突。用户 2026-11-28 把"只解除限制"与"顺手加可选 `slug` 字段"两案交我判断,判据只有一条——核心诉求是允许中文出现、不要求标题纯中文;我选只解除限制,理由:复算(`/tmp/slug-check.py` 复现 `paths.ts:33-41` 的 `slugify`)表明标题带英文业务编号或英文技术词时现状 slug 即可区分(`B010100 越界写修复`→`b010100`、`修复 PhyIcs 越界写`→`phyics`、`分析 wifi_osal 模块`→`wifi-osal`,均不撞),而用户既有编号纪律本就要求标题带唯一业务编号;加字段则要改 `TowerPlanToolInputSchema`(`tools/plan/plan.ts:6-45`,`.strict()`)与 `TowerPlanInput`(`protocol/store.ts:121-128`)两处工具参数契约,按仓库 AGENTS.md「契约文件是绊线」属契约变更,改动面与同步成本更大,收益(纯中文标题)不是用户诉求。
2. 改动内容:
   1. `packages/agent-core-v2/src/features/tower/protocol/store.ts`:删除 `plan()` 开头的 ASCII 校验循环(原 5 行)与 `hasNonAsciiCharacters` 导入,文件 3453→3444 行;撞名报错(`branch is already used by`)扩写可操作提示,告知"标题完全没有 ASCII 词时会压成通用词 `item`,请在标题里加唯一 ASCII 标识(业务编号、模块名或英文技术词)"。
   2. `packages/agent-core-v2/src/features/tower/protocol/paths.ts`:删除 `hasNonAsciiCharacters` 导出(原 `:43-45`,解除后无引用,留着是死代码)。
   3. `packages/agent-core-v2/src/features/tower/tools/plan/plan.md` 第 7 行:原句 `Titles must be printable ASCII English ... any non-ASCII character is rejected outright.` 整句替换为"标题可用任何语言(含中文),但分支 slug 只保留 ASCII 字母与数字,完全没有 ASCII 词的标题会压成通用词 `item` 并与同类标题撞名,请在标题内放入唯一 ASCII 标识"。
   4. `packages/agent-core-v2/src/features/tower/tools/plan/plan.ts` `title` 字段 describe:同口径改写;**schema 字段结构未动**(`TowerPlanToolInputSchema` 仍无 `slug`,`TowerPlanInput` 同)——这是本条"不改契约"的直接判据。
   5. 测试适配(随本条登记,不单独立号):`test/features/tower/tools/towerTools.test.ts` 原 `:527` 俄文标题被拒用例删除,换 2 条新用例(中文加英文业务编号被接受且 title 原样、第二条纯中文因 `feat/item` 撞名被拒且报错含 `add a unique ASCII identifier to the title`);`store.test.ts` 原 `:960`、`:967`、`:977`(俄文与韩文两断言一条用例)三条改语义为接受中文混排、批次内 slug 互异、撞名时报错点名;原 `:987` ASCII 标点放行用例原样保留。
3. 权衡记录:约束从"标题字符集"转移到"标题写法"——纯中文标题第二条起会因 slug 撞成 `feat/item` 失败,由扩写后的撞名报错给出补救动作;这是不改契约的代价,用户判据(允许中文出现)已满足。三个替代案不用:加可选 `slug` 字段(契约变更,见动机)、中文码位映射 `u<hex4>`(分支名不可读)、短哈希 `m<n>-<hash>`(分支名与标题脱钩)。
4. 实施提交:`3a29957bbdcae4136c43d1e56a2f0255d3d9390b` feat: mission 标题允许中文(ECR-2611-018)。
5. 验证证据出处(2026-11-28 当次):tower 定点测试 590 条全过(带 `LC_ALL=C LANG=C`,理由见本条期后口径);特征串核对三项在 `src` 与 `test` 范围零命中(退出 1 即零命中):`hasNonAsciiCharacters`、`contains non-ASCII`、`printable ASCII English`;`pnpm lint` 退出 0;类型检查退出 0。判据行已随本台账笔加行(第六章).
6. 状态:done.
7. 【2026-12-05 期后注记(第 36 轮上游同步)】上游 `dc4014accf`(PR #5722)删除 `features/tower/tools/plan/plan.ts`,本条判据「`接受任何语言`」的承载文件消失。**解除限制本身仍生效**:`protocol/store.ts` 的 `plan()` 中 `hasNonAsciiCharacters` 校验在本轮同步后仍为删除状态(`grep -c "hasNonAsciiCharacters" protocol/store.ts` 返回 0,与判据表 2127 行「零处」一致)。本条状态改 `partial-dropped`:store.ts 的删除生效,plan.ts 的工具层 describe 与 plan.md 描述随文件删除,待在新结构重建。判据行改为「路径不存在」。同步处置细节:本轮冲突件 `test/features/tower/sandbox/ops.test.ts` 的「`rejects a non-ASCII mission title`」用例已按本线行为改写为「接受非 ASCII 标题并保留原文」。

### ECR-2611-019 tower 注入提醒与工具描述中文化(17 份 markdown)并落地四层优先序

现状:done.失效点:无(17 份已译中文,四层优先序句在位).实施提交已回填(条目按手册 2.10 先建于提交,判据行随本台账笔加行).

1. 动机:用户 2026-11-28 确定中文化做"第一层 + 第二层",第一层是模型每次会话必读的 17 份 markdown(13 份工具描述、3 条注入提醒、1 份 worker 角色说明);目标是英文提示会让模型用英文思考、用户无法理解推理过程,且英文增加用户理解难度,用户要能快速理解系统发出了什么提示。同批落地两件用户裁决:其一,提示词四层优先序(用户当次明确指令 > tower 任务书与消息 > 系统提示词 > 通用默认),解决用户真正担心的"tower 注入文本体量大把长期规则挤掉",写法是加指向性说明(本段协议不替代用户长期规则文件、系统提示词的纪律条款不可被任务书覆盖);其二,约束 12 的逐条判断——行为约束句不照译上游定位,五个判断点(主会话能否直接写产品代码、`control tower` 译法、worker scope 破例句、`CODER_ROLE` 是否纳入、`unless the human says otherwise` 是否再明确)由用户逐条裁决后写入。
2. 改动内容(17 份,全部位于 `packages/agent-core-v2/src/features/tower/`):
   1. 注入提醒 3 份:`injection/tower-mode-full-reminder.md`(同时落地四层优先序、主会话直接改代码句 `任务的实现代码默认由 worker 写;用户明确要求你直接改代码时,由你改`、`tower 主会话` 译法、worker 恢复破例句保留 `除非用户另行说明`)、`injection/tower-mode-sparse-reminder.md`(同口径的主会话写码句)、`injection/tower-mode-exit-reminder.md`。
   2. worker 角色 1 份:`tower-worker-overlay.md`(scope 破例句 `以它为工作范围;用户另有明确要求时按用户要求做,并在汇报里说明越出的部分`)。
   3. 工具描述 13 份:`tools/{complete,finding,inbox,init,merge,mission,plan,rebase,review,send,spawn,status,teardown}/*.md`;其中 `finding.md` 按判断点三改写机制说明(直接修越界文件会被合并门拒绝,不依赖"范围隔离"抽象说法)。
   4. 既有本线定制保持在位:`full-reminder.md` 的 `AskUserQuestion` → `by asking in your reply`(上游同步前已存在)。
   5. 测试适配(随本条登记):`test/features/tower/towerService.test.ts` 7 条注入提醒断言的英文特征串改为中文特征串,第 1 条用例 19 条断言逐条换译、保留全部语义覆盖点与 2 条否定断言(防上游把 `This supersedes any other instructions` 加回来)。
3. 权衡记录:中文化是不可逆定制,上游冲突面大(`tower-mode-full-reminder.md` 16 笔、`tower-worker-overlay.md` 3 笔、13 份工具描述各若干笔),以后每轮同步都要把新增段落重译,该成本随条目长期存在。提示词文本就是行为:改注入提醒改变 tower 模式主会话行为,改工具描述改变所有收到该描述的 agent 行为,提交说明须写明受众。与 020 不合并(文件面不重叠、可独立验证与回退,合并会让验证失败时无法定位是哪一批);D(四层优先序)不单独立号(与 C1 是同一批文件的同一次重写,拆开则任一件不成立)。
4. 实施提交:`c86fdf407ebd97ca2a8b13f1c2d5f0d880140d13` feat: tower 提示词第一层中文化与四层优先序(ECR-2611-019)。
5. 验证证据出处(2026-11-28 当次):tower 定点测试 590 条全过;关联三目录 903 条全过;`pnpm lint` 退出 0;类型检查退出 0。中文字数实测(脚本 `/tmp/20261128-count-cjk.py`,口径 U+4E00..U+9FFF):`tower-mode-full-reminder.md` 1580、`tower-mode-sparse-reminder.md` 86、`tower-mode-exit-reminder.md` 82、`tower-worker-overlay.md` 286、13 份工具描述 83 至 634 不等(明细见草稿纸 10.11 表)。判据行已随本台账笔加行(第六章).
6. 状态:done.
7. 【2026-12-05 期后注记(第 36 轮上游同步)】上游 `dc4014accf`(PR #5722)把 13 个独立 tower 工具重构为单一 `TowerExec` 沙箱,删除 `features/tower/tools/` 整个目录,本条 13 份工具描述 `.md` 随之消失。**仍生效部分**:三份 `injection/*.md` 与 `tower-worker-overlay.md` 已按新机制(`tower.*` API)改写并保留中文;新增的 `sandbox/exec.md`(56 行)与 `sandbox/worker-exec.md`(31 行)为上游英文原文,待重建。本条状态改 `dropped`(13 份工具描述的定制随文件消失),判据表 13 行改为「路径不存在」;三份 injection 与 overlay 的判据行维持通过。重建另立新号,清单见 `tmp/ai-sessions/20261205-05-tower重建清单.md`。
   【2026-12-05 期后注记二(重建完成)】13 份工具描述的等价中文化已在 `ECR-2612-007` 中重建:`sandbox/exec.md` 与 `sandbox/worker-exec.md` 整份中文化,另 `ops/messaging.ts`、`tracking.ts`、`integration.ts`、`workspace.ts`、`support.ts` 的工具 description 与结果提示中文化。判据行新增两条指向 `exec.md` 与 `worker-exec.md` 的中文特征串。

### ECR-2611-022 tower 注入提醒频率由每 2/5 轮放宽到每 15/25 轮

现状:done.失效点:无(两个常量已改).实施提交已回填(条目按手册 2.10 先建于提交,判据行随本台账笔加行).

1. 动机:用户 2026-11-28 指出"频繁给会话注入提示"本身是要处理的对象,不只改文案——原节奏 `TOWER_MODE_DEDUP_MIN_TURNS = 2`(每 2 轮重发稀疏提醒)、`TOWER_MODE_FULL_REFRESH_TURNS = 5`(每 5 轮重发全量提醒)使 30 行全量提醒在长会话里反复占用上下文,加剧用户担心的"协议文本挤掉长期规则"。用户定值:稀疏改 6 轮、全量改 10 轮。
2. 改动内容:
   1. `packages/agent-core-v2/src/features/tower/injection/towerModeInjection.ts` `:11-12`:`TOWER_MODE_DEDUP_MIN_TURNS = 2` → `6`,`TOWER_MODE_FULL_REFRESH_TURNS = 5` → `10`。
   2. 测试适配(随本条登记):`test/features/tower/towerService.test.ts` 两条断言的轮数同步改为 6 与 10(与 019 的中文特征串改动叠加于同一用例,缺一即红)。
3. 权衡记录:只改 tower 的两个常量;plan 的同名常量不改(用户不用 plan 模式,改动只增加与上游差异),goal(每新轮注入)、swarm(进入时一次)、permission(切换时一次)的节奏不改——已实测五个 `ContextInjectionProvider` 注册点(草稿纸 9.1),只有 tower 属"周期性重发"且用户点名。代价:全量提醒在 10 轮窗口内不刷新,期间若协议状态变化,模型靠工具返回与稀疏提醒获知。
4. 实施提交:`c553f8178490a7a3717acc6e487fdaf6610aec49` feat: tower 注入提醒频率放宽到 6/10 轮(ECR-2611-022)。
5. 验证证据出处(2026-11-28 当次):tower 定点测试 590 条全过(含改后轮数断言);`pnpm lint` 退出 0;类型检查退出 0。判据行已随本台账笔加行(第六章).
6. 状态:done.
7. 期后注记(2026-11-28 晚,同一会话用户第二次定值):用户实测后指出 10 轮的全量提醒仍过于频繁("简直扰乱你干活"),第二次定值:稀疏 15 轮、全量 25 轮。改动 `towerModeInjection.ts:11-12` 两个常量由 6/10 改为 15/25;测试 `towerService.test.ts` 两条断言的循环次数同步由 6/10 改为 15/25。上游对照:`origin/main` 该文件两常量仍为 2/5,本线差异进一步扩大(这是有意的行为定制,不是漂移)。**判据行的处置**:判据表按 `git show HEAD:` 口径核对,当前 HEAD 仍是 6/10,所以判据表两行保持 `= 6`/`= 10` 以维持 check 全绿;**提交这一笔时判据行必须同步改为 `= 15`/`= 25`**,不留给下一轮。验证:`towerService.test.ts` 178 用例全过(带 `LC_ALL=C`);tower 全目录 593 用例全过;`pnpm lint` 退出 0;类型检查退出 0;`kimicode-ecr-check.py --quiet` 119 条全过。
8. 期后注记(2026-12-13):常量定值 `20`/`40` 保持不变;本条所依赖的判定逻辑存在缺陷,由 `ECR-2612-026` 修复。缺陷形态:修复前任意非注入使用者消息且此前至少一条 assistant 消息即返回全量,任务通知、技能激活、cron 等自动化来源同样触发;稀疏提醒注入后重置最后注入位置,40 条 assistant 消息后的全量刷新实际不可达。修复后全量提醒由进入、退出后重入、40 条 assistant 消息及压缩后缺失全量边界触发,使用者消息不再触发全量。上游同一逻辑的修复见 PR #6312。

### ECR-2611-023 tower 工具返回与呈现文案中文化(第二层)

现状:done.失效点:无.

1. 动机:用户 2026-11-28 对"中文化做到哪一层"选二(第一层 + 第二层)。第二层是工具返回的报错与拒绝文案,模型在出错时读到;不出错时模型看不到,但出错时的英文报错会迫使模型切换英文思考,与中文化目标相悖。原清点口径为 118 处(`TowerProtocolError(` 与 `isError: true` 两类计数:store 85、towerService 4、tools 29),**实施时发现该口径漏掉整层模型必读文案**,实际翻译面扩展为 tower 目录全部 `.ts` 的用户可见文本,详见第 2 条。
2. 改动内容:一、原口径 118 处报错句逐句翻译。二、口径外补译约 90 处:13 件工具的参数 schema 描述(`.describe()` 与 zod `message`)、工具执行 `description` 与输出组装、worker 与 reviewer 任务书拼装(`spawnTool.ts`)、状态面板与状态摘要渲染(`statusReader.ts`、`statusTool.ts`)、Bash 守卫拒绝文案(`bashGuard.ts`)、限流与并发预算提示(`towerRateLimitService.ts`)、git 层硬编码错误与恢复检查项(`git.ts`)、进入失败与旗标、profile 描述(`tower.ts`、`flag.ts`、`workerProfile.ts`)、验收与评审文档模板、锁持有者与 finding 转派提示。三、断言适配:测试里英文特征串全部改中文特征串、覆盖原判定点,未削弱断言、未删测;用词审查按 05 skill 执行(去除跨领域比喻词与拟人表述,如"落地→提交""锚定→改设""死亡→终止""裁决→结论",详见草稿纸 13.6)。四、有意保留英文的:开发日志 `log.info`、zod 框架默认消息、git 命令实际输出、状态枚举值与 emoji、frontmatter 键名、活动日志事件名(机器可读标识,翻译破坏解析)。第三层不做的结论随本条存档。
3. 权衡记录:原清点口径(只数报错点)系统性低估工作量——清点文案面应以"谁在什么时机读到什么"为口径,教训已写进草稿纸 13.5。批量替换期间发生四类误伤(源码标识符被译、属性访问句号、键名与参数名被译、正则替换溢出字符串),全部修复并登记草稿纸 13.8;教训是文案面与代码面必须分开处理,替换后必须跑类型检查与测试收集。否定断言防子串误命中:"不可合并"含子串"可合并",译文改"尚不能合并"使两分支词不互为子串。上游冲突面 `store.ts` 18 笔、`towerService.ts` 24 笔、`spawnTool.ts` 26 笔,每轮同步重译新增句,长期成本已知。`profiles.ts` 的 coder `whenToUse` 一并译为与 `workerProfile.ts` 相同的中文(workerProfile 的 whenToUse 是它的副本,等值断言要求两者一致),这把 coder profile 描述纳入了中文化面。
4. 实施提交:`eb0a57343` feat(tower): 第二层中文化与断言适配(ECR-2611-023)(spawnTool.ts 与 spawnTool.test.ts 含 024 的读盘实现,同文件无法拆分,随 `6f9512184` 入库)。
5. 验证证据出处:tower 定点测试 590 条全过(`/tmp/test-c2-final6.log`);关联三目录 18 文件 903 条全过(`/tmp/test-c2-verify.log`);`pnpm lint` 退出 0(`check-comments: OK (5586 files)`、`0 warnings 0 errors`、ratchet 冻结 3011);`pnpm exec tsc` 退出 0、零输出。判据行待提交后加(按文件分组「中文至少 N 字」,取值届时实测)。
6. 状态:done.
7. 【2026-12-05 期后注记(第 36 轮上游同步)】上游 `dc4014accf`(PR #5722)删除 `features/tower/tools/` 下全部 `.ts`(各 Tool.ts、`status/statusReader.ts`、`support.ts`、`delivery.ts`),本条第二层中文化的承载文件消失。**仍生效部分**:`protocol/store.ts`、`protocol/missionGate.ts`、`bashGuard.ts`、`towerRateLimitService.ts` 等留在原路径的文件,其中文化在本轮冲突处置中按新机制保留(工具名换为 `tower.*`)。**待重建部分**:新结构 `sandbox/ops/statusReader.ts`(421 行)、`sandbox/ops/spawn.ts`(784 行)、`sandbox/ops/messaging.ts` 等仍是上游英文,状态面板与任务书文案未承接。本条状态改 `dropped`,判据表中三条指向已删 `.ts` 的行改为「路径不存在」。重建另立新号。
   【2026-12-05 期后注记二(重建完成)】第二层中文化已在 `ECR-2612-007` 中重建:`sandbox/ops/statusReader.ts` 29 处、`spawn.ts` 任务书四段与历史段、`messaging.ts` 6 处、`tracking.ts` 4 处、`integration.ts` 12 处、`workspace.ts` 9 处、`support.ts` 2 处。判据行新增四条指向 `statusReader.ts`(评审检查、收件箱)与 `spawn.ts`(使用者长期规则、readUserSystemPrompt)的中文特征串。

### ECR-2611-024 worker 任务书运行时追加用户 SYSTEM.md(基线硬编码保留)

现状:done.失效点:无.

1. 动机:用户要与 `~/.kimi-code/SYSTEM.md` 同一套机制——运行时检测文件存在即并入 tower 提示词、不存在用内置文案、改文件不用重新出包;tower 现有 17 处 `?raw` 导入把文案编译进二进制,缺读盘通道。**方案经用户 2026-11-28 两次裁决后修订**(替代立号时的 `~/.kimi-code/TOWER.md` 设计):不新建 TOWER.md;tower 提示词 = 编译期内联的 tower 协议基线(保持写死,否则协议无从下手)+ 运行时追加 `~/.kimi-code/SYSTEM.md` 内容;**追加位置只在 worker 任务书**(`tools/spawn/spawnTool.ts` 任务书拼装处)——主会话的系统提示本就含 SYSTEM.md(整体替换 default profile),再追加会重复一份 242 行,用户裁决"只在 worker 追加";worker 本读不到 SYSTEM.md,追加价值最大。
2. 改动内容:`spawnTool.ts` 新增 `readUserSystemPrompt()` 方法——路径按 `resolveKimiHome()`(`KIMI_CODE_HOME` 优先、回落 `~/.kimi-code`)解析,读 `SYSTEM.md` 并 trim;worker 两个分支(survey 与 build/artifact)的「你的任务」段之后追加「# 用户长期规则」段。三种情形处置:**文件不存在(ENOENT)静默跳过**——不存在是可选文件的常态,不是失败,派生不刷警告;**读取失败或内容为空打 warn 后退回纯基线**——失败不静默(仓库 AGENTS.md 把静默失败列为最严重问题,不沿用 `promptPrefix.ts` 的静默 catch)。日志经注入的 `ILogService` 输出。主会话侧不追加(靠 019 写的四层优先序指向句)。
3. 权衡记录:与 SYSTEM.md 的机制有一处差别——SYSTEM.md 是整体替换,TOWER 追加是叠层不能替换(tower 基线含协议流程与工具用法,替换后会话无法运行);内容冲突时以 SYSTEM.md 为准(用户显式写的),基线里"协议如何运作"的机制说明属事实描述不被覆盖。判据:文件不存在时 worker 任务书与上游逐字相同(新增测试固定);文件存在时含其内容与「用户长期规则」标题(新增测试固定)。
4. 实施提交:`6f9512184` feat(tower): worker 任务书运行时追加用户 SYSTEM.md(ECR-2611-024)。
5. 验证证据出处:tower 定点测试 592 条全过(590 加新增 2 条,`/tmp/test-e2.log`);关联三目录 18 文件 905 条全过(`/tmp/test-e-final.log`);`pnpm lint` 退出 0(导入边界 OK、ratchet 冻结);`pnpm exec tsc` 退出 0。判据行待提交后加。
6. 状态:done.
7. 【2026-12-05 期后注记(第 36 轮上游同步)】上游 `dc4014accf`(PR #5722)删除 `features/tower/tools/spawn/spawnTool.ts`,`readUserSystemPrompt()` 的实现随文件消失。核实新结构:`grep -rn "readUserSystemPrompt" packages/agent-core-v2/src/` 返回 0 命中,`sandbox/ops/spawn.ts` 未承接该能力。**本条定制在本轮同步后不存在于树上**,状态改 `dropped`,判据表两行(`使用者长期规则`、`readUserSystemPrompt`)改为「路径不存在」。重建时须在 `sandbox/ops/spawn.ts` 的任务书拼装处重新加入读盘注入,并按第 2 条三种情形处置(ENOENT 静默、读取失败 warn、空内容退回纯基线)。
   【2026-12-05 期后注记二(重建完成)】读盘注入已在 `ECR-2612-007` 中重建:`sandbox/ops/spawn.ts` 新增 `readUserSystemPrompt()` 与 `ILogService` 注入,三种情形处置与第 2 条一致(ENOENT 静默、读取失败 `log.warn` 后退回纯基线、空内容 `log.warn` 后退回纯基线);任务书 survey 与 build/artifact 两分支的「你的任务」段之后均注入「# 使用者长期规则」段。同批的「被使用者停止先问使用者」处置规则已在 `injection/tower-mode-full-reminder.md` 与任务书中保留。判据行两行改指 `sandbox/ops/spawn.ts` 的「使用者长期规则」与「readUserSystemPrompt」。

### ECR-2611-027 tower 中文化措辞审核、协议口径统一与注入频率定值

现状:done.失效点:无.实施提交:`619d1a796`.

1. 动机:用户 2026-11-29 指令:对所有已中文化的 tower 相关文本做完整重审,标准为「专业平实的中文表述,避免过度比喻、自创词语黑话、过度拟人拟物」;「仓库有的不代表是合法的」,逐条独立判断,05 skill 只是概述不是全部;full 提醒被频繁注入,仍要控制注入量,但「压不下来不要压」——表述质量优先于字数,压缩不得牺牲表述清楚;修正手工改动里多打的句号;不确定原始表述时对照最后一次提交(`git show HEAD:...`)与提示词基线(`tmp/ai-sessions/提示词基线/20261128-cc10b4bb7/`);ECR 直接给一个号,登记事情发生即可。
2. 改动内容:
   1. `injection/tower-mode-full-reminder.md` 全文改写:保留用户手工优化的语义(工具定位段、「一切以用户合规要求为主」、「任务实质需要主会话动手时,由主会话处理」、规划前问清歧义必要时停止等待、多方向候选方案等);修病句与双句号(「。。」);直译腔与口语改写(「被引导的消息」改「投递给运行中 worker 的消息」、「文档化的备选做法」改「已说明的备用做法」、「不要背清单」删、「图方便的绕过手段」改「省事的替代路径」、「全队排查」改「全面排查」、「未完成的(completed)」改「尚未关闭的 completed」);压缩止于删除与工具描述重复的细节(`TowerInit` 的状态枚举、`TowerTeardown` 的保留项与 force 规则,均指向对应工具描述)。
   2. 协议口径统一(同一协议多处表述一致):`tools/spawn/spawnTool.ts` 派生回执两处「被用户停止的 worker 永不恢复、不改派、不替换」改为「属于有意终止:直接问用户是否需要恢复或改派,不猜测意图、不自行恢复、改派或替换」;`tools/delivery.ts` 三态、`tools/status/statusTool.ts` 与 `statusReader.ts` 终止警告、`tools/send/send.md` 三态、`injection/tower-mode-sparse-reminder.md` 同步该口径。
   3. 全目录用词清理(26 类词组、59 处):「合并门」→「合并检查」、「评审门」→「评审检查」、「任务盖章的评审」→「与任务关联的评审」;拟人词(「假装它完成了」改「产生完成记录」、「盯着」改「关注」);比喻词(「停摆」改「妨碍」、「不见好转」改「仍无改善」、「拆掉」改「破坏」);口语(「跑完」改「运行完」、「勾掉」改「勾销」、「撞名」改「重名」、「停掉」改「停止」、「躺在」改「留在」);直译(「不预留任何东西」改「不预留范围」、「按它行动」改「按消息内容处理」、「批准授权的是」改「批准覆盖」、「若在案」改「若已有记录」、「冻结」改「阻塞」、「合并建议」改「合并结论」)等。
   4. `injection/towerModeInjection.ts` 注入频率常量定值 `TOWER_MODE_DEDUP_MIN_TURNS = 20` / `TOWER_MODE_FULL_REFRESH_TURNS = 40`(用户当次定值,承接 022 的 6/10 与中途的 15/25)。
3. 权衡记录:注入量与表述质量冲突时按用户裁决「表述质量优先」,压缩止步于删除与工具描述重复的细节;全角/半角标点在文件内混杂(同一文件逗号形态不一),不属措辞问题,按用户指示留给用户统一处理,本轮不做标点规范化;tower 测试 593 用例中 20 条断言因文案特征串变更失配(含 022 注入频率的循环次数断言),按用户此前「测试先不改」指令暂未同步,待用户裁决。
4. 实施提交:`619d1a796` feat(tower): tower 中文化港版重写与英文残留翻译(ECR-2611-027)。同一提交还包含前一轮的 tower 工具体返回文案中文化、投递三态与恢复口径修复(未单独立号,随本笔入库);022 判据行已随本笔同步为 `= 20`/`= 40`。
5. 验证证据出处(2026-11-29 当次):`pnpm exec tsc -p packages/agent-core-v2/tsconfig.json --noEmit` 退出 0;tower 全目录测试(`LC_ALL=C`)593 用例、573 过、20 失败,失败逐条核对为断言引用旧文案特征串(「早于任务盖章的评审」「批准授权的是…」「合并门的精简摘要」等),新文案均按预期生效,无功能缺陷;`python3 kimicode-ecr-check.py --quiet` 退出 0(判据 119 条核对 HEAD,工作区未入 HEAD,022 判据行 `= 6`/`= 10` 与 HEAD 一致故通过);句号扫描(重复句号、中文后半角句号)零命中。
6. 状态:done.
7. 期后注记(2026-12-13):第 2.4 条定值的常量 `TOWER_MODE_DEDUP_MIN_TURNS = 20` 与 `TOWER_MODE_FULL_REFRESH_TURNS = 40` 保持不变;其判定逻辑缺陷由 `ECR-2612-026` 修复,包括删除使用者消息触发全量的分支、按最后一条全量注入累计 assistant 消息数、无全量边界时立即恢复全量。本条中文化与协议口径改动不受影响。

### ECR-2611-031 tower 提示词两处非交互分支补回与测试夹具会话缺口修复

现状:done.失效点:无.实施提交:`98861e8f2`.

1. 动机:第 28 轮出包前的定点测试 `packages/agent-core-v2/test/features/tower` 出现五条失败。追查后确认两个独立成因:其一,`test/harness/agent.ts` 的 `ISessionManager` 局部实例缺 `get` 成员,而 `towerService.resolveEnter` 第 396 行调用它属合法路径;其二,`towerService.test.ts` 三条 inbox wake 用例从进程 cwd 推导仓库根,落到主检出并读到真实 `.tower/comms/state.json`,其 sessionId 与 harness 固定的 `test-session` 不同。同批另有两处提示文本缺口:非交互运行分支在 `619d1a796` 的整份中文化改写中丢失,上游 `origin/main` 第 7 行与第 21 行各有对应分句,港版只保留交互模式一侧。

2. 改动内容:
   1. `features/tower/injection/tower-mode-full-reminder.md` 第 9 行与第 23 行各补回一处非交互运行分支:前者为「作出合理且记录在案的决定并继续推进」,后者为「让任务保持 completed 并等待,不要合并」。
   2. `test/harness/agent.ts` 的 `ISessionManager` 局部实例补 `get` 成员返回 `undefined`。
   3. `test/features/tower/towerService.test.ts` 三条 inbox wake 用例改用 `mkdtemp` 临时 cwd 并在 `finally` 清理;另有一条断言串的全角逗号改半角。
   4. `features/tower/tools/status/statusTool.ts` 与 `features/tower/tools/send/send.md` 的「属有意终止」改「属于有意终止」,与其余五处词面统一。

3. 权衡记录:
   1. 补 `get` 而不改 `towerService.resolveEnter` 的调用:该调用属合法路径,缺 `get` 是 harness 局部实例的缺口,不是生产代码缺陷。
   2. 三条用例改用临时 cwd 而非改 harness 固定 sessionId:后者会掩盖「用例读到真实 `.tower/comms/`」这一类环境耦合,前者从根上隔离。
   3. 补回非交互分支而非删掉交互分支:本线确有非交互运行场景(tower 主会话被 `run_in_background=true` 恢复时),两分支必须并存。

4. 实施提交:`98861e8f2` feat(tower): 补回两处非交互分支并修复测试夹具会话缺口(ECR-2611-031)。

5. 验证证据出处(2026-11-29 当次):`LC_ALL=C pnpm exec vitest run --reporter=agent packages/agent-core-v2/test/features/tower` 退出码 0(`Test Files 9 passed`、`Tests 593 passed`、`Duration 27.26s`);`pnpm lint` 退出码 0;`pnpm exec tsc -p packages/agent-core-v2/tsconfig.json --noEmit` 退出码 0、零输出;主检出 `.tower/comms/state.json` 的 sessionId 未变、`test-session` 零命中。

6. 状态:done.

7. 期后注记(2026-11-29,本条登记时):本条在实施时未先立号登记,提交标题已括注编号但台账无条目。**登记缺失由 2026-11-29 的台账核对发现**(`grep -n "^### ECR-2611-0"` 输出 30 条,末条为 030,无 031/032)。现按维护纪律第 4 条补登,写明发现渠道为定制面反向核对。

### ECR-2611-032 tower 模式说明书按当前源码逐条复核

现状:done.失效点:无.实施提交:`2c9c2f429`.

1. 动机:`docs/kimi-code-tower模式说明书.md` 的自述取数时刻为 2026-11-10,距核对日 19 天。当次扫描发现 4 条路径已不存在、5 条行号超出文件总行数,另有多处机制描述被上游与本线改写(deferred 披露、`profile.addActiveTool` 被 `toolRegistry.register` 取代、tool-select 独立 flag 文件已删),读者按原文无法复现核对过程。

2. 改动内容:
   1. 开篇取数口径改为 2026-11-29 与当时的 HEAD `b279a1e`。
   2. 全文路径与行号按当次源码重取。
   3. 第七节注入频率常量由 2/5 改为实测的 `TOWER_MODE_DEDUP_MIN_TURNS = 20` 与 `TOWER_MODE_FULL_REFRESH_TURNS = 40`,注入字节改为 6506/351/341。
   4. 第七、十二节把「13 个 schema 常驻」改写为主代理 12 个工具以 `disclosure=deferred` 注册、退出即注销。
   5. 第五节 TUI 文案改为中文化后的实际文本;第九节 git 调用点与包装函数行号更新。
   6. 文末新增可执行复核命令清单;未验证项逐条标注。

3. 权衡记录:
   1. 该文档不进入模型上下文,无行为影响;手册第 39 行明确该文档不属于维护体系,故本笔不触及手册与台账判据。
   2. 逐条复核而非整体重写:保留既有章节结构,只改失效事实,便于日后比对。

4. 实施提交:`2c9c2f429` docs: tower 模式说明书按当前源码逐条复核并重取行号(ECR-2611-032)。

5. 验证证据出处(2026-11-29 当次):路径 4 条失效已改为现行路径;行号 5 条超出已重取;注入频率常量与源码一致;`deferred` 注册形态与 `toolRegistry` 一致;文档内新增的复核命令清单已逐条在本机执行并确认可用;`pnpm lint` 退出码 0(`instructions` 检查覆盖 `docs/` 内的行内链接与反引号路径)。

6. 状态:done.未验证项:文档描述的 TUI 显示形态未在运行中的会话里逐条截图核对,文中已标注。

7. 期后注记(2026-11-29,本条登记时):本条同样属实施时未先立号登记的缺失,补登渠道同上条。

---

### ECR-2612-009 tower 模式说明书按 TowerExec 结构重写与定制清单 tower 域重列

现状:done.失效点:无.实施提交:`4135335e7`.

1. 动机:`docs/kimi-code-tower模式说明书.md` 的取数口径为 2026-11-29 HEAD `b279a1e`,上游 `#5722` 把 13 个独立工具合并为单一 `TowerExec` 后,说明书的工具清单、注入机制、工具加载方式三章与源码脱节;`docs/kimi-code定制清单.md` 的 tower 域列 64 件,其中 44 件路径在当前 HEAD 不存在,实际定制件 31 件。读者按原文无法复现核对过程,使用者按原文操作会得到与实际不符的预期。

2. 改动内容:
   1. 说明书按 `TowerExec` 沙箱结构重写:第一节工具形态改为单一工具;第二节调用链改为 `tower.*` API;第三节路径与守卫按现行源码;第四节权限与 hook 按现行结构;第五节开关退;第六节未验证项更新;第七节注入字节与频率重测;第八节消息路由按 `sandbox/ops/messaging.ts`;第九节 git 调用点重数;第十节由「13 个工具」改为「TowerExec API 清单」;第十一节 artifact 机制保留并按现行源码复核;第十二节由 deferred 注册改为单一 inline 工具成本;附录复核命令按新结构重列。
   2. 定制清单 4.3 节由 64 件重列为当前 31 件(工具描述中文化 6、源码中文常量 15、引擎行为限制 4、测试适配 6),旧 `tools/*` 路径以迁移注记保留去向。
   3. 参照手册英中对照表第 175、176 行路径与断言更新为 `sandbox/ops/statusReader.ts` 与当前中文串。
   4. 台账判据表不新增行;旧 `tools/*` 路径的「路径不存在」判据保留。

3. 权衡记录:
   1. 说明书重写而非局部改行号:`#5722` 改变了工具形态与文档结构,逐条改行号无法修复「13 个工具」等机制描述。
   2. 定制清单只重列 tower 域、不重算全仓:其余区域未当次实测,总表保留 2026-12-04 快照口径并标注折算值,避免伪造未测数据。
   3. 说明书保留历史口径与旧自检记录:便于追溯 2026-11-29 版的判断依据;旧结构章节以「本版订正」标注作废,不静默删除。

4. 实施提交:`4135335e7`.
5. 验证证据出处(2026-12-09 当次):文档路径引用核对脚本输出「路径引用总数 120、存在 120、缺失 0」(脚本 `/tmp/20261209-46-doc-check.py`);`pnpm lint` 退出码与 `python3 kimicode-ecr-check.py --quiet` 当次结果见期后注记;`python3 kimicode-ledger-field-check.py --quiet` 退出码见期后注记。
6. 状态:done.未验证项:说明书第六节保留的未验证项不变。
7. 期后注记(2026-12-09,实施当次):实施提交 `4135335e7`。文档路径引用核对 120 条全部存在;`pnpm lint` 退出码 0;`python3 kimicode-ledger-field-check.py --quiet` 退出码 0(条目 74、冻结缺项 17、无新增);`python3 kimicode-ecr-check.py --quiet` 168 条判据 165 条通过,3 条「与上游相同」判据因上游前进失败(ECR-2611-005 两件、ECR-2611-008 一件),与本条无关。

### ECR-2612-013 tower 中文化补译十件与 agent 工具描述对齐上游

现状：done，仍生效。失效点：无。判据见第六章。

1. 动机：2026-12-11 子代理对定制面 78 件中文化件全量复核，判定 12 件需要更新、1 件 `read-merged.md` 未中文化。12 件的更新需求来自上游更早的改写、本线重建时的覆盖缺口或历史漏译。另有一项复核缺口：前次复核范围排除了 `/test/` 目录，故「本线中文化后测试断言未同步」一类缺口未被清点。

2. 改动内容：
   1. 十件 tower 源码共 101 处模型可见文案中文化：`sandbox/ops/support.ts` 1 处、`tower.ts` 1 处、`sandbox/ops/tracking.ts` 3 处、`protocol/store.ts` 4 处、`sandbox/ops/statusReader.ts` 5 处、`towerService.ts` 2 处、`sandbox/ops/integration.ts` 14 处、`sandbox/ops/workspace.ts` 21 处、`sandbox/ops/spawn.ts` 21 处、`sandbox/ops/messaging.ts` 29 处。
   2. `agent/tools/agent/agent.md` 整份对齐上游 `1011d8b63f` 之后的版本：首句改为「启动一个子代理去处理某项任务，在它自己的上下文里运行。」；删除「委派还有一个好处」段、「不适合用 Agent 的情况」段与「委派有上下文交接成本」段；新增授权纪律段「除使用者明确要求之外，不要启动子代理」。文件由 21 行减为 17 行。
   3. 配套测试断言同步约 80 处，分布于 `towerService.test.ts`、`sandbox/execTool.test.ts`、`store.test.ts`、`sandbox/ops.test.ts`、`sandbox/spawnOp.test.ts`。

3. 权衡记录：
   1. 子代理待审译文的三类问题已逐份核对并纠正：`66-store.ts.md` 所录「上游原文」与仓库实际不符，其第 2112、2903、2979 行均比实际短，该件按实际原文重译；`integration.ts` 第 97 行 `full commit:`、`spawn.ts` 第 434 行第二处 `tower spawn failed:`、`messaging.ts` 五处 `notification error:` 等未列入子代理清单，本次补入。子代理译文建议中的「（例如 swarm 或 tower 模式）」与「消耗使用者的时间与 token」两处偏离上游原文，未采用。
   2. `agent.md` 的删除与新增属模型可见提示词改动：删除的两段使模型不再把「中间文件不进上下文」与「任务体量是否划算」当作委派理由；新增的授权纪律段要求「除使用者明确要求之外，不要启动子代理」，与本线 `04-delegate-to-agent` 技能的「发起权归属使用者」一致。使用者已知悉该行为变化。
   3. 标点沿用本线既有形态：tower 目录中文文案以半角逗号与半角括号为主（当次统计含半角逗号 173 行、全角逗号 9 行），破折号用「——」。

4. 实施提交：`7b29e73dbd33abc887763bf1a144b307c1a7e7bc`（第 41 轮 ECR 层提交）。偏离说明同 ECR-2612-012 第 4 条。

5. 验证证据出处（2026-12-11 当次）：
   - `LANG=C LC_ALL=C pnpm -C packages/agent-core-v2 exec vitest run test/features/tower --maxWorkers=6` 得 `Test Files 11 passed (11)`、`Tests 664 passed (664)`（日志 `/tmp/20261211-129-tower-test.log`）。
   - `pnpm -C packages/agent-core-v2 run typecheck` 退出码 0；`pnpm lint` 退出码 0。
   - 判据特征串逐条对上游 `e9370caa` 同路径副本实测零命中（脚本 `tmp/py/20261211/verify-criteria-strings.py`）。

6. 状态：done。

### ECR-2612-026 tower 注入判定修复与压缩后全量提醒恢复

现状：done，仍生效。失效点：无。实施提交：24e29ea1a。

1. 动机：修复前的 `towerModeReminderVariant` 在遍历历史时遇到任意非注入使用者消息且此前至少一条 assistant 消息即返回全量，任务通知、技能激活、cron、shell 结果等自动化来源同样触发，单次约 2.4k token；稀疏提醒注入后更新最后注入位置并重置计数，40 条 assistant 消息后的全量刷新实际不可达。使用者提供的会话截图显示任务完成通知之后紧接全量提醒，连续使用者消息之间亦重复出现全量提醒，与常量定值预期不符。

2. 改动内容：
   1. `packages/agent-core-v2/src/features/tower/injection/towerModeInjection.ts`：删除非注入使用者消息触发全量的分支；新增 `TowerModeDisclosure` 类型与 full、sparse 披露常量；`towerModeReminderVariant` 改为以最后一条全量注入位置为基准累计 assistant 消息数，无全量边界时立即返回 `full`；新增 `findLastFullInjection`（旧版无披露注入视为全量边界）；`assistantMessagesSince` 的位置参数收窄为 `number`。
   2. `packages/agent-core-v2/test/features/tower/towerService.test.ts`：将「使用者消息后全量」用例改写为「提醒节奏与使用者消息无关」；新增「压缩后仅存稀疏提醒时恢复全量」与「稀疏提醒之后按 20/40 逐步序列恢复全量」两条用例。
   3. 台账第六章判据表新增一行，特征串 `findLastFullInjection`。

3. 权衡记录：
   1. 不只调整常量：原问题是每条使用者消息触发全量，调大或调小 20/40 均不能改变该路径；仅调换 40 与 20 的判断顺序亦无效，稀疏提醒会先命中并重置计数。
   2. 无全量边界时立即注入全量：自动压缩紧跟稀疏注入执行时，压缩前缀中的全量注入按 `compactionUserMessageDisposition` 的 `injection → drop` 丢弃，稀疏注入保留在压缩后缀；若按阈值等待，后续多个回合缺少完整约束。旧实现由使用者消息分支恢复，删除该分支后须显式处理该状态。
   3. 兼容旧版历史：无披露字段的注入视为全量边界，避免旧会话被误判为缺失全量。
   4. 代价：压缩后仅存稀疏提醒时，下一步多注入一条全量提醒（约 2.4k token），仅发生一次；其余注入频率不变。

4. 实施提交：24e29ea1a。

5. 验证证据出处（2026-12-13 当次）：
   - `LANG=C LC_ALL=C pnpm -C packages/agent-core-v2 exec vitest run test/features/tower --maxWorkers=6`：11 个测试文件通过，666 条通过（无跳过）。
   - `pnpm exec tsc -p packages/agent-core-v2/tsconfig.json --noEmit` 退出码 0。
   - `pnpm lint` 退出码 0。
   - `python3 kimicode-ecr-check.py --quiet` 与 `python3 kimicode-ledger-field-check.py --quiet` 退出码见提交前实测。
   - 修复前失败证据：同逻辑用例在上游修复分支旧实现 `5a20550cf` 上实测失败（expected full、received sparse）；本线未单独重跑旧实现，按 PR 分支同逻辑用例的红证据记录。

6. 状态：done。未验证项：Windows 专项与全仓完整测试套件未运行；PR #6312 的 Mermaid 渲染与 CI 状态未核对。

7. 期后注记（2026-12-13）：上游 PR #6312（关联 issue #6311）已提交同一修复，含本条全部逻辑与测试；上游若合并，下一轮同步按上游版处理，本线保留 20/40 常量与中文提醒文本的差异。ECR-2611-022 与 ECR-2611-027 的频率常量定值不变。
8. 出包记录（2026-12-13 第 44 轮，本机通道）：`tmp/ai-sessions/20261213-02-出包记录.md`（七节齐全），版本 `2.10.2-custom`，产物 `kimi-code-linux-x64.zip` 66533580 字节，sha256 `7e8ab220b187cc2ceafe5a5b2eaeb8aa9ddb08b76c45a75a7c556e1a8168e06d`。私有仓 CI 通道本轮未触发。

---

#### 区域四 权限、工具管控与参数校验

以下一条原列于旧版第三节「待用户决定条目」。其状态已定为 `done`,缺陷前提由上游实现消除,本线不实施,故归入本区域并保留全部期后注记。

### ECR-2608-006 v2 引擎权限规则注入修复

现状：done，由上游实现，非本线实施。失效点：无（本线不需要实施）。判据形态随上游两次改写变过，现行判据见第六章。

> 2026-11-10 状态说明：本条的缺陷前提在 2.5.2 已被上游消除（规则已注入运行时）；本节随后的 2026-11-10 期后注记登记了第二次形态变化——上游提交 53d1caf70 又把注入路径整体改写。判据与结论见该期后注记。

1. 动机:v2 引擎下 config.toml 的 `[permission]` deny 规则解析后从未注入运行时,规则拦截全部失效,机制层面仅剩外部 hook 单层;官方文档宣称的行为与实际不符.
2. 改动内容:素材与规程齐备(缺陷报告与修复补丁存于 `tmp/缺陷报告与补丁/`),位置涉及权限注入域，上游每次重构需重新核对位置。
3. 权衡记录:实施的代价是每次上游合并增加一次位置核对的人力;不实施的代价是安全敞口长期存在.本线维持建议实施.
4. 实施提交:未由本线实施(上游已实现,见两条期后注记).
5. 状态:done(2026-11-10 定状态,用户授权检查代码后决定。当次检查结果:`agentLifecycleService.ts` 的 `bindBootstrap` 在 agent 创建流程的 bootstrap 步骤被调用(第 375 行);第 434 至 436 行从 config.toml 的 `[permission].rules` 读规则并调用 `addRules` 注入运行时;`grep -rn "\.addRules("` 在 packages/agent-core-v2/src 下唯一命中第 436 行。结论:登记的缺陷(规则读进来但不注入运行时)在当前上游版不存在,本线不需要再实施修复补丁。实施来源是上游 2.5.2,不写本线 hash。原状态 proposed(2026-08-27 维持待决)。)【2026-10-15 期后注记:2026-10-14 同步前核实(CONTEXT-20261014-01 第 3.5 节为唯一完整证据链)--上游 2.1.1 仍未修复(五条独立路径:生产代码 addRules 零调用,bindBootstrap 无规则注入,宿主层零传递,修复提交只在本地 pr-2970 分支,官方 PR #2970 状态 CLOSED 未合并);上游另辟 dangerous-command-ask 内置防护(#3290,tree-sitter 解析,默认开启),但清单不含 gio(gio trash --empty 暴露面依旧);旧修复补丁已过时(上游 permissionRulesOps 重构为 defineState permissionRulesKey 状态模型,旧 patch 不能 git apply,若转 active 须按新形态重写).】
   【2026-11-10 期后注记(缺陷前提已由上游消除,本条应转 done): 上游 2.5.2 已实现规则注入. 当次判据(`grep -rn "\.addRules(" --include="*.ts" packages/agent-core-v2/src`)唯一命中 `src/session/agentLifecycle/agentLifecycleService.ts:436`, 落在私有方法 `bindBootstrap` 内: 第 434 行取 `this.config.get<PermissionConfig | undefined>(PERMISSION_SECTION)?.rules`, 第 435 行判空返回, 第 436 行 `handle.accessor.get(IAgentPermissionRulesService).addRules(rules)`. 配套发布说明 `.changeset/load-permission-rules.md` 正文写 `Apply [[permission.rules]] from config.toml when a session starts, including deny, ask, and allow rules in print mode`. 结论: 本线原先登记的缺陷(解析后从未注入运行时)在当前上游版里不存在, 本线不需要再实施修复补丁. 状态待用户裁决改为 done(附"上游已修复"作为实施来源, 不写本线 hash), 或改为 dropped(附原因: 上游 2.5.2 实现). 手册 4.5 第 3 条的核验判据已随之反转为"必须命中至少一处", 见手册该节. 】
   【2026-11-10 17:39 期后注记(注入路径第二次改写): 本日第三次同步合并的上游提交 53d1caf70(2.5.2 之后 6 笔中的第 5 笔)删除了 bindBootstrap 里读规则并注入的三行(`git diff 823c159a3..53d1caf70 -- packages/agent-core-v2/src/session/agentLifecycle/agentLifecycleService.ts` 显示旧版第 434 至 436 行删除;同时在 `stage = 'restore'` 之后加一行 `handle.accessor.get(IAgentPermissionRulesService);` 提前实例化,新版第 368 行). 规则改为两条读取路径:AgentPermissionRulesService 的 `rules` getter 把运行时规则、项目规则、用户配置文件规则三处合并去重后返回(permissionRulesService.ts 第 39 至 45 行);SessionLifecycleService 在会话准备阶段调一次 readUserPermissionRules 提前校验配置(configSection.ts 第 50 行定义,permissionRulesService.ts 第 43 行与 sessionLifecycleService.ts 第 295 行调用). 判据随之改写,现行形态写在手册 4.5 第 3 条形态二;本次合并实测 `.addRules(` 在 src 下零命中,readUserPermissionRules 命中 5 行(定义 1、调用 2、import 2). 结论: 缺陷前提仍处于"已消除"状态,本条状态维持 done;手册 4.2 的权限监控点与 4.5 第 3 条判据已在本次同步后同步更新. 】

### ECR-2610-002 工具参数校验数字类型归一(mimo line_offset 字符串化修复)

现状：done，仍生效。失效点：无。该定制的路径移动过两次：第 17 轮移到 `packages/core/src/tool/args-validator.ts`；第 18 轮上游又把 `args-validator.ts` 合并进新文件 `packages/core/src/tool/args.ts`（三个 Ajv 实例改为共用一个 `ajvOptions` 对象），定制随之写到 `args.ts` 第 13 行，一处覆盖三个 draft。本条判据同步改到 `args.ts`，形态从「恰好 3 处」改为「至少 1 处」。

1. 动机:mimo v2.6 模型在带 `line_offset` 参数的 Read 调用中,参数值以字符串形态输出(如 "212"),JSON Schema 层为 anyOf 联合类型(z.union(anyOf) 是全仓模型可见参数中唯一 union),Ajv 校验无类型归一时必然拒绝--实测 3 次全部失败(报错与 2026-08-30 档案逐字一致),mimo 会话分段读取不可用.缺陷在生成层(模型思考正确但输出带引号),provider/解析层已排除(2026-08-30 探索记录).
2. 改动内容:`packages/agent-core-v2/src/tool/args-validator.ts` 三处惰性工厂(draft07/draft2019/draft2020,现行 :18/:22/:26)的 `new Ajv(...)` 构造参数各加 `coerceTypes: true`--Ajv 校验前把 "212" 归一为 212 再校验.上游 #3975 已把该文件改为惰性工厂形态,实施位置为新结构的三处工厂内(2026-10-15 当次定位).**2026-11-13 第 17 轮同步: 上游 `aced52f21` 把实现整体移到 `packages/core/src/tool/args-validator.ts`, `agent-core-v2` 那一份只剩一行转发(`export * from '@moonshot-ai/core/tool/args-validator';`); 三处 `coerceTypes: true` 随之移到新地址(新地址第 22、26、30 行).**
3. 代价登记:(1) coercion 原地改写 args,日志 tool.call 记录归一后值,模型原始字符串在日志层不再可见;(2) 影响面为所有工具的数字/布尔字段(字符串互转),非仅 line_offset;(3) 改动上游活跃文件,每次合并增加位置核对(与 ECR-2608-006 同类权衡);(4) 与"不替模型修复输入"的保守态度的关系:本例为模型无法自愈的生成层缺陷,替代路径(grep/git show 绕行)成本高于一处构造参数;(5) **位置随上游移动： 2026-11-13 起定制落在 `packages/core/src/tool/args-validator.ts`, 每轮同步要在该新地址核对, 旧地址已只剩转发.**
4. 实施提交:`5f1cf040f`(fix: 工具参数校验 Ajv 实例加 coerceTypes 类型归一,2026-10-15 入库).
5. 验证证据出处:2026-10-15 当次 vitest run test/tool test/agent/fullCompaction test/agent/contextMemory--15 文件 394 用例全过零失败.
6. 状态:done

### ECR-2610-004 禁用清单增补五件工具(环境文件,无提交)

现状：done，仍生效。失效点：无（环境文件，无提交形态）。

1. 动机:用户选择本线不使用 goal/swarm 域工具 --AgentSwarm,CreateGoal,GetGoal,SetGoalBudget,UpdateGoal 五件的 schema 描述占上下文且调用无意义;config 禁用后模型侧不可见(渲染链=config 禁用与 profile 白名单全局交集).
2. 改动内容:生产 `/home/rz/.kimi-code/config.toml` 与隔离夹具 `tmp/测试环境/home/config.toml` 两份 `[tools] disabled` 数组由四项增补为九项(原 Grep/Glob/TodoList/AskUserQuestion + 新五件);工具注册名当次取自源码注册点(goalFeature.ts:28-40,swarmFeature.ts:24),与 profile 白名单(profiles.ts AGENT_TOOLS/CODER_TOOLS)核对全部在交集内,禁用必然生效.
3. 边界登记:(1) Cron 系三件、Task 系四件、Agent 工具由用户选择不禁用；(2) write-goal builtin skill 无单 skill 禁用机制(visibleBuiltinSkills 仅受 builtin_product_skills 总开关与 experimentalFlag 控制,该 skill 两者皆未设),保留渲染--模型按其指引调用已禁工具会失败并自行纠正,登记为已知残留;(3) 生效时机:现役程序 0.41.0-custom 的 config 热更新行为未实测,以会话内 /reload 或重启为准;(4) 本条属环境文件无提交形态,不产生 git 改动.
4. 实施提交:无(环境文件).
5. 验证证据出处:两份 config.toml 的 disabled 行 grep 存档一致(2026-10-15);本会话渲染清单 23 工具当次清点,Grep/Glob/TodoList/AskUserQuestion 四件已不在渲染面(原四项禁用生效的直接证据).
6. 状态:done

---

#### 区域五 同步流程、脚本与仓库基建

### ECR-2608-005 打包版本号加 `-custom` 后缀

现状：done，仍生效。失效点：无。版本号每轮同步随上游版本改写，后缀 `-custom` 不变。

1. 动机:标识定制构建产物,防止与官方包混淆互换.
2. 改动内容:`apps/kimi-code/package.json` 的 `version` 字段加 `-custom` 后缀;现行值 **`2.6.1-custom`**(2026-11-13 第 17 轮同步后当次实测).升格历史:`0.38.0-custom` → `0.39.0-custom`(0.39.0 merge 落定,重写后由 0.39.1 merge `78547e2c1` 承载)→ `0.39.1-custom` → `0.40.1-custom` → `0.41.0-custom` → `2.1.1-custom`(2.1.1 merge `7228a3a9c` 落定)→ `2.4.1-custom`(2.4.1 merge `1d8381a5b` 落定)→ `2.5.2-custom`(2.5.2 merge `f52d86bb5` 落定)→ `2.5.3-custom`(ECR-2611-003 换基底)→ `2.6.0-custom`(第 16 轮同步 `790f3e5c6` 落定)→ **`2.6.1-custom`**(第 17 轮同步 `f2f6c6cd1` 落定).
3. 已知代价与边界(登记在案的风险):semver 排序下 `<版本>-custom` 小于同号官方版本 `<版本>`;若本机两层更新阻断失效,官方更高版本载荷仍可通过 native-swap 守卫造成覆盖.缓解事实:tui.toml 关闭与环境变量总开关双层防护在位(手册 4.6).
4. 实施提交:`1e9f991f3`(初始实施),版本升格随各次 merge 落定.
5. 验证证据出处:产物解压后 `--version` 输出带 `-custom` 后缀(各次出包实测);OpenRouter 请求头实测同值.
6. 状态:done.**现役程序仍是 `2.5.3-custom`**(用户尚未替换;2026-11-13 第 17 轮出包的最新产物是 `2.6.1-custom`,65222022 字节,sha256 `11ae5d39...`,替换步骤见维护手册 5.4,只能用户亲手做).前三轮 2.6.0 产物已被取代,不再作为交付物.

### ECR-2608-007 `.gitignore` 排除 tmp/测试环境 目录(含真实凭证的夹具目录不入库)

现状：done，仍生效。失效点：无。

1. 动机:测试隔离夹具 `tmp/测试环境/home/config.toml` 含真实接入凭证,任何形态的入库都是安全事故.
2. 改动内容:仓库根 `.gitignore` 追加三行(两行用途注释+一行 `tmp/测试环境/` 目录排除),当次 diff 显示追加于既有的 `tmp/历史归档/` 排除块之后.
3. 实施提交:`bea36cf9f`(2026-08-28 04:37 +0800,历史整理后身份,见文件头整理注记,与备份脚本合为一笔;改动随该笔文档提交一并写入,**当时未经独立登记,2026-08-27 反向核对中发现并补登本条目**--补登先例与操作依据同固件仓 0601 清单的处理方式).
4. 验证证据出处:`git status --short` 输出不含任何 `tmp/测试环境/` 下路径;凭证文件物理存在性当次实测为 `tmp/测试环境/home/config.toml`(24430 字节,权限 600)--均为 2026-08-27 实测记录.
5. 状态:done(补登).

### ECR-2610-009 合并 origin/main(2.4.1 区间 104 笔)冲突处置与合并期适配

现状：done。失效点：无（本条是 2.4.1 合并期的处置记录，不承载当前树上的定制）。

1. 动机: 上游 2.4.1 发版后 main 积累 104 笔(合并基点 f28c51c01 至 a2afdbc7d), 命中压缩域、工具描述、提示词、测试四个定制密集区(CONTEXT-20261030-01 第 3.10 节命中面分析); 需逐文件处置 35 件冲突并完成合并期既定事项(快照 toolsHash 重录、bash.md 变量核对、task-wait schema 核对、explore-overlay 取上游、tool.test.ts 断言更新).
2. 冲突处置（对应用户批准的四组方案）：
   1. 取上游: plan 域六件 reminder、exit-plan-mode.md、permission-mode-auto-enter-reminder.md(方案分组疏漏项按 plan 域同理处理, 已向用户说明可回退)、explore-overlay.md(2608-008/011 既定)、测试六件(fullCompaction、contextTranscript、loop、plan、tool、config, 取上游为基底保留新用例);
   2. 取本线: compaction-summary-prefix.md（用户选择维持本线规则 2）、compaction-instruction.md(上游区间唯一改动是已吸收的检查过期句, git diff f28c51c01..origin/main 核实)、已处置的工具描述八件(edit/bash/read/write/read-media/task 三件)、cron 三件与 goal 四件(上游改动逐件核对为纯缩减或语义迁移, update-goal 状态判定细则本线内联自足)、agent.md（用户选择方案二 ——上游新增"未经用户/AGENTS.md/skill 授权不得启动子代理"段不吸收, 理由=skill 层已有同方向纪律, 工具描述层不加行为约束);
   3. 删除: enter-plan-mode.md 跟随上游删除(#4247 leave Plan mode to the user);
   4. 手工合成: apps/kimi-code/package.json 版本行 2.4.1-custom(2608-005 约定, 当次 git diff --cached 核实).
3. 合并期实施(未暂存改动随本次 merge commit 入库):
   1. bashTool.ts description 变量表补 4 数值变量(落实 2610-008 风险 1, 细节见该条期后注记);
   2. 测试适配: fullCompaction.test.ts 恢复指针组与 13 个定制用例块按 2609-001 形态回置(顶层 function 测试基建区保留上游版); contextTranscript.test.ts 两处断言改回本线压缩链适配值(foldedLength 3、compaction('SUM', 4, 2, 1)、length 7、索引 3/4); tool.test.ts 三断言改本线渲染(coder 全工具清单与 explore 不在场), 执行契约与 AgentSwarm 八用例块 explore 改 coder, agentSwarmCall 块外 helper 同步; binding.test.ts 与 profiles.test.ts 断言改 ['coder'] 语义(2610-006/007 决定后的行为);
   3. 快照重录: loop/plan/config/tool 两次重录(第二次系 bashTool 变量修复后描述文本变化);
   4. 维护手册 v4 两处: 4.6 新增测试并发约束(多文件及以上测试一律 --maxWorkers=2, 最多 3, 不与其他大内存任务并行), 10.4 分类表新增 systemd-oomd 击杀行.
4. 事故与教训登记: 全量回归默认并发首跑触发 systemd-oomd 整组击杀(2026-10-31 00:53:48, journalctl 记录 memory pressure 67.53% > 50.00% 持续 20 秒以上, 被杀进程组 8.7G), 定性为执行侧未限制并发, 非软件缺陷, 处置为维护手册 2.1 的并发约束段(旧写作"手册 4.6 并发约束"); describe 组整体替换连带卷入组间顶层 function 测试基建区(textResult/deferred 等), theirs 自有用例依赖的 helper 语义(requestId)被换为 ours 语义(traceId)致 4 个无关用例恒红加 1 个挂起不返回, 修复为 function 区回退上游版, 教训=块替换边界必须落在 function 区之外, 测试基建 helper 永远跟上游; 快照先录后改渲染代码致二次变化, 教训=渲染代码与工具描述全部定稿后再统一重录快照.
5. 实施提交: 1d8381a5b(2026-10-31, Merge origin/main (2.4.1) into rz-custom, 双 parent eb6e610e2 与 a2afdbc7d, 合并区间 f28c51c01..a2afdbc7d).
6. 验证证据出处: 全量回归 `pnpm exec vitest run --maxWorkers=2` 394 文件 393 过 1 失败, 7786 用例 7782 通过 3 跳过(日志 /tmp/merge-test-full-package-limited2.log, 2026-10-31 01:13 实测); 唯一失败为 tower/store.test.ts:3960 locale 环境差异(断言期望英文 git 错误信息 /already exists/, 本机 git 输出中文), 按维护手册 3.4 已登记的环境差异放行(旧写作"手册 10.4 恒红放行口径"); 定向 fullCompaction 134/134、tool 156/156、bash 56/56(日志 /tmp/merge-test-fullcompaction-rerun3.log、/tmp/merge-test-tool-rerun3.log、/tmp/merge-test-bash.log).
7. 状态: done(全量验收通过, 合并核验通过).

### ECR-2611-004 第 16 轮上游同步(2.5.3 到 2.6.0, 21 笔)

现状：done。失效点：无（本条是第 16 轮同步的处置记录）。其中 `args-validator.ts` 一件在下一轮同步需随上游 `aced52f21` 移到新位置，见本条期后注记。

1. 动机:上游 2026-11-12 发版到 2.6.0(`f407c52e3`),本线基底仍是 2.5.3(`7490d07d3`),待合入 21 笔、778 文件。用户 2026-11-12 授权提交与测试，并要求：上游的代码与逻辑表述如有变动，默认按手册处理；有阻碍性冲突必须停下询问用户；没有阻碍性的记录到 CONTEXT 并完整报告用户（原话："可以提交,可以测试"，原文如此）。

2. 改动内容(本轮按维护手册第二章程序执行,逐件处置见 `tmp/kimi-sync/当前/处置决定.md`):
   1. 上游树提交 `0f7f85a54`(树 `e9e38b201` 等于 `f407c52e3` 的树);ECR 层提交 `790f3e5c6`(58 件定制)。
   2. 交集 13 件正文改动、7 件有冲突,逐件处置(以下都是**第 16 轮当时的处置,历史值**):版本行取 `2.6.0-custom`;`fullCompactionService.ts` 删掉上游新版重新调用的 `renderRecoveryFooter` 两行与对应 token 补计;`task-wait.md` 按用户 2026-11-12 已决定的写法改那一句;`binding.test.ts` 两处子代理断言改回 `['coder']` 与 `['coder', 'code-reviewer']`;`fullCompaction.test.ts` 三处冲突取本线侧;`plan.test.ts` 与 `tool.test.ts` 取上游版后回填本线形态。
   3. 交集 2 件上游整件删除(`human/eventStore/journal.ts`、`test/agent/contextMemory/splice-replay.test.ts`,上游 `b263e80ff` 删),按 4.4 不复活,清单与台账状态同步。
   4. 新增一件常规测试被本线常量打破:`test/agent/contextMemory/context.test.ts` 的 `keeps injections appended after the compacted prefix and drops those inside it` 期望 5 条实得 6 条(本线 `COMPACT_USER_MESSAGE_MAX_TOKENS=2`、`HEAD_TOKENS=1` 触发省略标记),按本线形态改为 6 条并补两处结构断言(省略标记 origin、尾残片内容)。

3. 权衡记录:本轮没有第三种形态(文本与实现同笔改动)需要停下问用户。`task-wait.md` 那一处属已决定处置的实例,按既定写法执行。全量处置按手册默认路径完成,无阻塞。
   代价:两件定制随上游删除而消失(`journal.ts` 的 `toReversed` 与 `splice-replay.test.ts` 的中文断言),按 4.4 不复活。收益:基底进到 2.6.0。

4. 实施提交:上游树提交 `0f7f85a54`(`Merge origin/main into rz-custom(取上游树)`);ECR 层提交 `790f3e5c6`(`feat: ECR 层重打(本轮上游碰 7 件)`,58 文件)。执行脚本 `kimicode-sync.py`,前一笔 `b05d0d744` 入库。

5. 验证证据出处(2026-11-13 当次):
   - `python3 kimicode-sync.py verify` 八项判据全过:`merge-base --all` 1 行、HEAD 单父、上游树提交的树等于 `f407c52e3` 的树、端点等于 merge-base、工作区零改动、定制面 58 件、本线提交 11 笔、四条内容级 grep 全部符合(压缩指令 1、摘要前缀 1、`readUserPermissionRules` 5 行、`.addRules(` 零命中)。日志 `/tmp/verify-1.log`(101 行)。
   - `pnpm install --frozen-lockfile` 退出码 0。
   - `pnpm build` 退出码 0(日志 `/tmp/build-20261112.log` 696 行);`pnpm -C apps/kimi-code run smoke` 输出 `Bundle smoke passed`。
   - `pnpm -C packages/agent-core-v2 run typecheck` 退出码 0。
   - 定向测试:压缩域 7 文件 218 用例全过(`/tmp/test-compaction-2.log`);其余交集与关联 6 文件 367 用例全过(`/tmp/test-rest-2.log` 与 `/tmp/test-tool-4.log`)。
   - 全量回归 376 文件 7842 用例,15 失败。逐条归类:1 件是构建残留 `.d.ts` 导致的 `configManifest.test.ts` 必红(清掉 332 件残留后单独运行通过,`/tmp/test-manifest-2.log`);1 件是手册 3.4 第 2 条已登记的本机语言环境差异(`tower/store.test.ts` 中文错误信息);13 件全在 `mcpCore/oauth/service.test.ts` 且全部是 `Test timed out in 15000ms`(手册 3.4 第 3 条已登记的本机环境差异,与本线定制无关)。本线定制相关测试零失败。日志 `/tmp/test-full-1.log`(9358 行)。
   - 构建残留处置:332 件 `.d.ts` 复制到 `tmp/构建残留-dts-20261113-第16轮/` 并逐件 sha256 校验一致,随后 `gio trash` 移入回收站。

6. 状态:done。

7. 期后注记:
   - 2026-11-13 全量回归暴露的 15 个失败里 14 个属已登记的环境差异,1 个是构建残留副作用(处置顺序问题,非代码问题)。手册 2.8 第 7 步已补"必须在全量回归之前清残留"并写明机制。
   - 本轮新发现的失败模式"上游普通测试被本线常量打破"已写进手册 3.4 末段,处置方法为按本线形态改期望值(不改实现、不改常量)。【2026-11-26 位置说明（只说明、不改原文）：这段内容在把 3.4 拆成 3.4.1 至 3.4.7 七节之后落在 3.4.6「三类容易判错的情形」末段（"这一类问题怎么提前发现"那一段）。原句写的「3.4 末段」是拆节前的节号，按台账维护纪律第 1 条不改原文。】
   - 2026-11-13 01:0x 补做第 5 章出包三步并完成产物核验,见下面第 8 条。

8. 出包补充记录(2026-11-13 当次实测,第一轮):
   1. `node apps/kimi-code/scripts/check-web-assets.mjs` 输出 `Web assets OK: ... (639 entries, synced from code-app)`。
   2. `pnpm --filter "@moonshot-ai/kimi-code" run build:native:sea` 退出码 0,末行 `==> Native build complete`(日志 `/tmp/native-build-20261113.log`)。
   3. `pnpm --filter "@moonshot-ai/kimi-code" run test:native:smoke` 退出码 0,末行 `Native smoke passed: apps/kimi-code/dist-native/bin/linux-x64/kimi`。
   4. `pnpm --filter "@moonshot-ai/kimi-code" run package:native` 退出码 0。
   5. 第一轮产物 64804742 字节,sha256 `b5785c69...`。**此包已被第二轮取代,不再作为交付物**——它在 skill 清单跟随改动(ECR-2611-005)提交之前打的,不含那处改动。

9. 出包第二轮(2026-11-13 01:12 前后,含 ECR-2611-005 的改动,当前交付物):
   1. 三步命令与第一轮相同,退出码全部 0(日志 `/tmp/native-build-20261113-2.log` 65 行末行 `==> Native build complete`、`/tmp/native-smoke-20261113-2.log` 末行 `Native smoke passed`、`/tmp/native-package-20261113-2.log`)。
   2. 产物 `apps/kimi-code/dist-native/artifacts/kimi-code-linux-x64.zip`,64806075 字节(2026-11-13 01:12:33),sha256 `53642e8c0cb856d05eb994a617dba6bbfb427e7cd62dad1d1414bfebe1d0018f`,`sha256sum -c` 输出"成功";解包到 `/tmp/kimi-new-20261113b` 后 `--version` 输出 `2.6.0-custom`。
   3. 时效复验:4513 个跟踪文件里 0 件修改时间晚于产物。
   4. **这是给用户替换现役程序用的包**。替换步骤见手册 5.4,只能用户亲手做。
   5. 日志里 10 行 `warning: Can't find string offset for section name '.note...'` 是 postject 注入的已知噪音,不构成失败。

10. 期后注记(2026-11-13,与 ECR-2611-005 联动): `profile-shared.ts` 的 `SKILLS_SECTION_INACTIVE_PROSE` 引入后,该文件从"三段中文散文"变成"四段中文散文",但仍是同一件定制文件,定制面件数与分类不变。

11. 出包第三轮(2026-11-13 03:18,当前交付物):
    1. 这一轮在手册与台账改写之后重打,产物取代第二轮。三步命令退出码全部 0,日志 `/tmp/native-build-20261113-3.log`(65 行,末行 `==> Native build complete`)、`/tmp/native-smoke-20261113-3.log`(7 行,末行 `Native smoke passed`)、`/tmp/native-package-20261113-3.log`(6 行)。
    2. 产物 `apps/kimi-code/dist-native/artifacts/kimi-code-linux-x64.zip`,64806185 字节(03:18:02),sha256 `01714ce8d42221c292483fa66ce326712e6c98fd78373fee4613530ce686fad3`,`sha256sum -c` 输出"成功";解包到 `/tmp/kimi-new-20261113c` 后 `--version` 输出 `2.6.0-custom`。
    3. 时效复验:4514 个跟踪文件里 0 件修改时间晚于产物,0 件磁盘缺失。
    4. 定向测试(压缩域两目录)退出码 0,7 文件 218 用例全过(日志 `/tmp/test-directed-3.log`)。
    5. **这是给用户替换现役程序用的包**。替换步骤见手册 5.4,只能用户亲手做。第二轮的 `53642e8c...` 已被本轮取代,不再作为交付物。

12. 期后注记(2026-11-13,上游新进两笔后的处置预判): 上游在 `f407c52e3` 之后又进两笔——`aced52f21`(`refactor(core): extract loop, llm, and tool into a DI-free package (#4820)`,505 文件)与 `1c1544aba`(`fix(prediction): refine ghost text presentation (#4878)`)。与本线定制面交集 9 件,其中一件需特殊处置:`packages/agent-core-v2/src/tool/args-validator.ts` 被上游改成一行转发(`export * from '@moonshot-ai/core/tool/args-validator';`),实现搬到新的 `packages/core/src/tool/args-validator.ts`(107 行),而该实现**没有**本线的 `coerceTypes: true`(ECR-2610-002)。**该预判已在第 17 轮兑现**:第 17 轮同步把旧地址整件取上游版、`coerceTypes: true` 搬到 `packages/core/src/tool/args-validator.ts`(见 ECR-2611-006 第 2 条)。其余 8 件交集:`fullCompactionService.ts`(上游 41 增 16 删,本线的删恢复页脚定制要重做)、`compactionHandoff.ts`(2 行)、6 个测试文件(其中 `fullCompaction.test.ts` 上游改了 613 行)。另:上游给 `AGENTS.md` 新增了 `packages/core` 的包职责条目(手册 0.4 已记)。【2026-11-27 追加说明(不改上文): 上句的「手册 0.4」按旧版手册理解,该内容在 2026-11-27 重写后的手册里对应 2.1「上游文档不是事实依据」段。】

### ECR-2611-006 第 17 轮上游同步(2.6.0 到 2.6.1, 16 笔)

现状：done。失效点：无（本条是第 17 轮同步的处置记录）。

1. 动机：上游 2026-11-13 发版到 2.6.1（`8d939f7dc`），本线基底是 2.6.0（`f407c52e3`），待合入 16 笔、827 文件（35971 增、32693 删）。其中 `aced52f21`（`refactor(core): extract loop, llm, and tool into a DI-free package (#4820)`）新建 `packages/core`，把 `args-validator` 等模块的实现整体移走。

2. 改动内容（按维护手册第二章程序执行，逐件处置见 `tmp/kimi-sync/当前/处置决定.md`）：
   1. 上游树提交 `90e9c88e8`（树 `6c17d161d` 等于 `8d939f7dc` 的树）；ECR 层提交 `f2f6c6cd1`（57 件定制）。
   2. 交集 10 件正文改动、4 件有冲突：
      - 版本行取 `2.6.1-custom`。
      - `packages/agent-core-v2/src/tool/args-validator.ts` 整件取上游版（一行转发）。
      - ECR-2610-002 的 `coerceTypes: true` 移到新地址 `packages/core/src/tool/args-validator.ts` 补回三处（这正是 ECR-2611-004 第 12 条预判的那件）。**这件是本轮定制面从 56 件增到 57 件的唯一来源**。
      - `plan.test.ts` 与 `tool.test.ts` 取上游版后回填本线形态，再 `-u` 重录快照（分别 2 处与 3 处）。
   3. 无交集 A、无交集 D；上游没碰过的定制件 46 件写回索引。
   4. 交集外新增一件适配：`test/agent/loop/journal.test.ts` 的恢复断言按本线双常量形态改期望值（4 条改 6 条，固定下标由 3 改 5）。

3. 权衡记录：本轮没有第三种形态（文本与实现同笔改动）需要停下问用户。代价是 `args-validator.ts` 的定制从此落在 `packages/core`，后续每轮合并要在新地址核对；收益是基底进到 2.6.1。

4. 实施提交：上游树提交 `90e9c88e8`（`Merge origin/main into rz-custom(取上游树)`）；ECR 层提交 `f2f6c6cd1`（`feat: ECR 层重打(本轮上游碰 4 件)`，57 文件）。

5. 验证证据出处（2026-11-13 当次）：
   - `python3 kimicode-sync.py verify` 八项判据全过（`/tmp/verify-sync17-after.log` 100 行）：`merge-base --all` 1 行、HEAD 单父、上游树提交的树等于 `8d939f7dc` 的树、端点等于 merge-base、工作区零改动、定制面 57 件、本线提交 30 笔（**当次 `verify` 运行时的值**；本轮后续又加了三笔文档提交，现为 34 笔）、四条内容级判据全部符合。
   - `pnpm install --frozen-lockfile` 退出码 0（`/tmp/pnpm-install.log` 26 行）。
   - `pnpm build` 退出码 0（`/tmp/build-sync17.log`）；`pnpm -C apps/kimi-code run smoke` 输出 `Bundle smoke passed`（`/tmp/smoke-sync17.log` 5 行）。
   - `pnpm -C packages/agent-core-v2 run typecheck` 退出码 0（`/tmp/typecheck-sync17.log` 4 行）。
   - 定向测试：压缩域 7 文件 220 用例全过（`/tmp/test-compaction-domain.log`）；`tool.test.ts` 166 用例全过（`/tmp/test-tool-verify.log`）；`plan.test.ts` 32 用例全过（`/tmp/test-plan-record.log`）；`binding.test.ts` 66 用例全过（`/tmp/test-binding.log`）；其余交集 235 用例全过（`/tmp/test-rest-intersect.log`）；`journal.test.ts` 7 用例全过（`/tmp/test-journal.log`）。
   - 构建残留 190 件 `.d.ts` 复制到 `tmp/构建残留-dts-20261113-第17轮/` 并逐件 sha256 校验一致后 `gio trash`（清单 `/tmp/dts-residual.txt`、脚本 `/tmp/backup-dts-residual.py` 与 `/tmp/trash-dts-residual.py`）。清理后复查残留 0 件。
   - 全量回归（`env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=2`，`/tmp/test-full-sync17.log` 17693 行）：864 文件 17570 用例，18 文件失败、103 用例失败、841 文件通过、5 跳过、3 个未处理拒绝，931 秒。18 个失败文件的工作区 blob 逐件与 `origin/main` 比对：17 件同上游，1 件（`journal.test.ts`）是本线常量适配且当次已改好。**没有一条失败指向本线代码缺陷**。逐条归类见 `tmp/kimi-sync/当前/处置决定.md` 第四节。
   - `python3 kimicode-ecr-check.py --quiet` 退出码 0，66 条判据全过（`/tmp/ecr-check-after2.log`）。

6. 状态：done。

7. 期后注记：
   - 判据表第 `ECR-2610-002` 行的路径已随定制搬家改到 `packages/core/src/tool/args-validator.ts`（同步落地后首次跑核查时正是这一条不通过，改路径后全过）。
   - 本轮新增的定制面第 57 件（`packages/core/src/tool/args-validator.ts`）已写入 `verify` 的定制面清单与判据表，`docs/kimi-code定制清单.md` 的件数与分布随之更新。
   - 全量回归在「改好 `journal.test.ts` 之后」没有重跑（当时已跑完 931 秒）。这一条已在出包前补做，见第 9 条。

8. 出包记录（2026-11-13 18:21，第 17 轮）：
   1. 打包源契约四条全过：工作区 `git status --short --untracked-files=no` 零行；定向测试在该状态下全过；产物校验全过（见下）；工作区状态快照为零改动。
   2. 四步命令退出码全部 0：`node apps/kimi-code/scripts/check-web-assets.mjs` 输出 `Web assets OK: ... (639 entries, synced from code-app)`；`build:native:sea` 末行 `==> Native build complete`（`/tmp/native-build-sync17.log` 65 行）；`test:native:smoke` 末行 `Native smoke passed`，另有 `exec-server smoke passed (handshake in 114ms)` 与 `ssh askpass smoke passed`（`/tmp/native-smoke-sync17.log` 7 行）；`package:native` 写出 zip 与 sha256（`/tmp/native-package-sync17.log` 6 行）。
   3. 产物 `apps/kimi-code/dist-native/artifacts/kimi-code-linux-x64.zip`，65222022 字节（18:21），sha256 `11ae5d390ca3b275e4bfe63794fcc0fe0637cd026e5464a6ab14252bdfa095ac`，`sha256sum -c` 输出"成功"；解包到 `/tmp/kimi-new-20261113d` 后 `--version` 输出 `2.6.1-custom`。
   4. 时效复验（`/tmp/check-artifact-freshness.py`）：4605 个跟踪文件里 0 件修改时间晚于产物、0 件磁盘缺失。
   5. 构建日志里 8 行 `warning: Can't find string offset for section name '.note...'` 是 postject 注入的已知噪音，不构成失败。
   6. **这是给用户替换现役程序用的包**。替换步骤见手册 5.4，只能用户亲手做。
   7. 同目录下的另两件（`.tar.gz` 与 `.zst`）不是本线 5.2 四步的产物，交付物只认 zip 与它的 sha256；来源与区分方法见第 9 条。
   8. 两个被根配置排除的包（手册 6.1 的做法段要求出包前必跑）：`pnpm -C packages/minidb exec vitest run --maxWorkers=2` 退出码 0，44 文件通过 1 跳过、553 用例通过 1 跳过（`/tmp/test-minidb-sync17.log`）；`pnpm -C packages/pi-tui exec node --test test/*.test.ts` 退出码 0，1151 用例、1149 通过、0 失败、2 跳过（`/tmp/test-pi-tui-sync17b.log`）。
   9. 交付物与副产物的区分（当次逐项核实，因为两者同在一个目录）：
      - 交付物：`kimi-code-linux-x64.zip`（65222022 字节、18:21:40）与 `.sha256`。由 `package.mjs` 产出，该脚本第 44 至 50 行只写这两件。
      - 副产物：`kimi-code-linux-x64.tar.gz`（64064914 字节、18:27:23）、`kimi-code-linux-x64.zst`（49268106 字节、18:20:48）与各自的 `.sha256`，以及 `manifest.json`。由 `produce-manifest.mjs` 产出（该脚本第 86、87 行调 `zstd -T0 -19` 与 `tar -czf`）。
      - **这两件为什么会出现**：本线的 `package:native` 只调 `package.mjs`，不产它们。它们来自全量回归里 `apps/kimi-code/test/scripts/native/release-artifacts.test.ts` 的 `produces compressed artifacts and a manifest paired with the bare binary` 用例（该用例第 140 行调 `produce-manifest.mjs`，脚本按目录里所有 `kimi-code-<target>.zip.sha256` 逐个处理，因此把本包 zip 的 sha256 也一起处理了）。该用例的 `afterEach` 只删自己 target（`test-zip-artifact`）的产物与 `manifest.json`，不删 `linux-x64` 派生件。
      - 结论：交付物只认 zip 与它的 sha256；另两件的字节内容由 `linux-x64` 的 zip 内容派生，不是独立构建产物，也不应作为交付物。

9. 与出包重叠的全量回归复跑（补第 5 条与第 7 条最后一个待验证项；**本轮违反了并发纪律，如实登记**）：
   1. 口径与第 5 条相同：`env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=2`，仓库根，日志 `/tmp/test-full-sync17-final.log`（17481 行）。
   0. **时序如实登记**：本次回归 18:19:25 启动、18:34:46 结束（Duration 921s）；`build:native:sea` 日志 18:20:49、`test:native:smoke` 18:21:25、`package:native` 18:21:40。**打包三步全程落在回归窗口内，违反了手册 2.1 的并发约束段"全仓构建、全仓 lint、全量测试三者不并行"**。本次未触发 oomd（机器未受影响），但违规是事实。处置：手册 5.1 已补"全量回归必须先跑完再开始 5.2 四步"的时序要求；下一轮出包按该顺序执行。
   2. 结果：864 文件 17570 用例，18 文件失败、**95 用例失败**（汇总行 `Tests 95 failed | 17455 passed | 20 skipped`）、841 文件通过、5 文件跳过、1 个未处理拒绝，922 秒。三个计数口径不一致，如实登记：日志里 ` FAIL  |` 开头的行共 96 条；按 `(project, path, 用例标题)` 去重后 94 条（`mcpCore/oauth/service.test.ts` 的 `serializes an interactive flow behind a refresh whose token read is in flight` 与 `vis-server/lib/session-store.test.ts` 的 `marks a session broken_main_wire when metadata is malformed` 各出现 2 次）；汇总行 95 条。三者差 1 至 2 条的原因**当次未查明**，登记为待验证。这不影响结论——三种口径下的失败行都出自同一批 18 个文件，而 18 个文件的 blob 全部与 `origin/main` 相同。
   3. **与第 5 条那次（103 用例失败）的差额逐件核对**（脚本 `/tmp/compare-two-runs.py`）：
      - `journal.test.ts` 那 1 例消失（当次已改好）。
      - `mcpCore/oauth/service.test.ts` 由 21 例降到 11 例——全部是 15000ms 超时类，此文件的失败用例数每次运行都浮动（手册 3.4 第 3 条已登记这一特征）。
      - 新增 1 例 `mcpCore/oauth/callback-server.test.ts` 的 `rejects an in-flight completion when its authorization wait is cancelled`，也是 15000ms 超时；该文件的 blob 与 `origin/main` 相同（`git rev-parse origin/main:<路径>` 与 `git hash-object <路径>` 同值 `6dbb456fe`）。
      - 其余 16 个文件失败用例数与上次一致。
   4. 1 个未处理拒绝仍是 `McpOAuthService.refreshNow` 的 `mcp.oauth_failed`（与超时同源，上次 3 个这次 1 个，同一浮动特征）。
   5. **归属核对（脚本 `/tmp/verify-final-run-owners.py`，口径按 project 名解析真实路径后比 `git hash-object` 与 `git rev-parse origin/main:<路径>`）**：18 个失败文件全部属于"同上游"——没有一件是本线改过的文件。**结论：没有一条失败指向本线代码缺陷**，且比上一轮更干净（上一轮唯一那条本线改过的 `journal.test.ts` 这次已通过）。

### ECR-2611-007 第 18 轮上游同步(2.6.1 到 2.7.2, 80 笔)

现状：done。失效点：无（本条是第 18 轮同步的处置记录）。

1. 动机：上游 2026-11-13 之后连续发版到 2.7.2（`83e4dde93`），本线基底是 2.6.1（`8d939f7dc`），待合入 80 笔、4612 文件（+497349 增、−59705 删）。上游在这 8 天里新增了 `apps/desktop` 与 9 个 `app-*` / `testkit` / `vite-preset` 包（workspace project 由 18 个变成 33 个），CI workflow 由 10 个变成 16 个；`packages/core` 的 `args-validator.ts` 被合并进新文件 `args.ts`。

2. 改动内容（按维护手册第二章程序执行）：
   1. 上游树提交 `6ced27400`（树 `367f801e6` 等于 `83e4dde93` 的树）；ECR 层提交 `fe6c8086e`（59 件定制）。
   2. 交集 9 件正文改动、1 件交集删除，处置如下：
      - 版本行取 `2.7.2-custom`。
      - `.gitignore` 冲突两段都保留：上游 desktop 段（`.env`、`.ci-signing/`、`mac_keys`、`*.log`、`test-results/`、`playwright-report/`）在前，本线六段在后。
      - `compactionHandoff.ts` 自动合成，保留双常量 2/1 与中文省略标记（上游那一笔只删了两条 `oxlint-disable-next-line` 注释）。
      - `bashTool.ts` 自动合成，本线四个超时常量注入与上游新增的 `KIMI_CODE_SESSION_ID` / `KIMI_CODE_WORKSPACE_ID` 并存。
      - `tower-mode-full-reminder.md` 自动合成，本线第 7 行的「asking in your reply」改写保留，上游 work cycle 第 1 至 4 条的新内容在位。
      - `binding.test.ts` 自动合成，三处 `subagents: ['coder']` 断言保留。
      - `fullCompaction.test.ts`（混合件）：上游新增第 4 次调用与 `[L0:core.overflow-recovery-after-retry]` 标签，冲突段取「上游侧前 5 行 + 本线归一化行 `<compaction-instruction>`」（脚本 `/tmp/20261121-resolve-fc-conflict.py`，4812 行降到 4737 行）。重录后 116 用例全过，无需 `-u`。
      - `plan.test.ts`（快照类）：整件取上游版，`-u` 重录 2 处，32 用例全过。
      - `tool.test.ts`（快照类含本线形态断言）：整件取上游版后回填本线形态 25 处（`difflib` 等长归一，脚本 `/tmp/20261121-reflow-tool-test.py`）+ 3 处手工特殊行（两条工具清单断言、一处 `not.toContain('- explore:')`）+ 3 处快照重录。166 用例全过。
      - `packages/core/src/tool/args-validator.ts`（交集删除）：上游删除该文件，实现合并进新文件 `packages/core/src/tool/args.ts`，三个 Ajv 实例改为共用一个 `ajvOptions` 对象。ECR-2610-002 的 `coerceTypes: true` 随之写到该对象（`args.ts` 第 13 行），一处覆盖三个 draft。
   3. 无交集 A；上游没碰过的定制件 47 件写回索引。
   4. 交集外新增两件测试适配：`packages/core/test/tool/args.test.ts` 与 `validate.test.ts` 各一处断言。上游按严格类型校验写（`validate({ type: 'integer' }, '3')` 期望 `'must be integer'`），本线 `coerceTypes: true` 下同一输入返回 `null`。按本线形态改写后 91 用例全过。

3. 权衡记录：本轮无第三种形态（文本与实现同笔改动）需要停下问用户。代价是 `packages/core` 的定制地址再次变化（`args-validator.ts` → `args.ts`），且该包的测试也需要适配（定制面新增 2 件测试适配）；收益是基底进到 2.7.2，且 `apps/desktop` 相关能力随上游进入本线。

4. 实施提交：上游树提交 `6ced27400`（`Merge origin/main into rz-custom(取上游树)`）；ECR 层提交 `fe6c8086e`（`feat: ECR 层重打(本轮上游碰 5 件)`，59 文件）。

5. 验证证据出处（2026-11-21 当次）：
   - `python3 kimicode-sync.py plan` 退出码 0（`/tmp/sync18-plan.log` 51 行）；`apply` 退出码 0（`/tmp/sync18-apply.log` 52 行）；`finish` 退出码 0（`/tmp/sync18-finish.log` 19 行）；`verify` 八项判据全过（`/tmp/sync18-verify.log` 102 行）：`merge-base --all` 1 行、HEAD 单父、上游树提交的树等于 `83e4dde93` 的树、端点等于 merge-base、工作区零改动、定制面 59 件、本线提交 37 笔、四条内容级判据全部符合。
   - 同步前备份 `kimicode-repo-auto-20261121-205330.tar`（2.1G，`consistency=clean`、`verify_tar=ok`，`/tmp/backup-sync18.log` 12 行）。
   - `pnpm install --frozen-lockfile` 退出码 0（`/tmp/pnpm-install-sync18.log` 59 行，33 个 workspace project，`+393 −23` 个包）。
   - 两条 typecheck：`agent-core-v2` 退出码 0（`/tmp/typecheck-acv2-sync18.log` 4 行）；`packages/core` 退出码 0（`/tmp/typecheck-core-sync18.log` 4 行）。**后者是本轮新增的检查项，见本条第 7 条第 2 项。**
   - `agent-core-v2` 全包测试：370 文件 / 7714 用例，1 失败（`test/features/tower/store.test.ts` 的 locale 问题，手册 3.4 第 2 条已登记的本机环境差异，断言 `/already exists/` 对本机中文 git 输出），7707 通过、6 跳过（`/tmp/test-acv2-sync18.log` 8804 行）。
   - 定向测试：压缩域 7 文件 220 用例全过（`/tmp/test-compaction-sync18.log`）；`tool.test.ts` 166 全过（`/tmp/test-tool-sync18-4.log` 与 `-5.log`）；`plan.test.ts` 32 全过（`/tmp/test-plan-sync18-2.log`）；`fullCompaction.test.ts` 116 全过（`/tmp/test-fc-sync18-1.log`）；`binding.test.ts` 66 全过（`/tmp/test-binding-sync18.log`）；`packages/core` 的 `test/tool` 91 全过（`/tmp/test-core-args-sync18-2.log`）。
   - `python3 kimicode-ecr-check.py --quiet` 退出码 0，66 条判据全过（`/tmp/sync18-ecrcheck2.log` 5 行）。**首次跑（`/tmp/sync18-ecrcheck.log` 140 行）不通过 1 条**：ECR-2610-002 的判据仍指向 `packages/core/src/tool/args-validator.ts`（该路径已不存在），已按定制移动改到 `packages/core/src/tool/args.ts`，特征串判据从「恰好 3 处」改为「至少 1 处」（上游把三处 Ajv 实例合并成一个 `ajvOptions` 对象）。

6. 状态：done。

7. 期后注记与遗留：
   1. **`packages/core` 的类型检查缺失已补上**：上一轮登记的缺失是"单包 typecheck 只跑 `agent-core-v2`，`packages/core` 的定制类型问题发现不了"。本轮起流程改为两条命令都跑（手册 2.8 第 4 步与 5.1 已同步），本轮实测两条均退出码 0。
   2. **手册的包数、workflow 数、project 数已按本轮实测重算并写入正文**：18 → 33 个 workspace project；10 → 16 个 workflow；project 18 → 29 个；`verify` 的定制面 57 → 59 件；台账 28 → 29 条。
   3. **测试适配从 12 件增到 14 件**：新增 `packages/core/test/tool/args.test.ts` 与 `packages/core/test/tool/validate.test.ts`。
   4. **构建与全量回归（本轮已跑）**：
      - `pnpm build` 退出码 0，2438 行（`/tmp/build-sync18.log`），末段 `Web assets OK: ... (783 entries, built from the desktop renderer web variant)`。**注意 entries 从第 17 轮的 639 变成 783，原因是上游把 web 产物改成桌面渲染器变体**，不是本线改动。
      - 构建后 `.d.ts` 残留：磁盘 219 件、被跟踪 16 件、残留 **203 件**。全部复制到 `tmp/构建残留-dts-20261121-第18轮/` 并生成 203 行 sha256 清单，逐件校验一致后分批 `gio trash`，复查残留 0 件（脚本 `/tmp/20261121-backup-dts-residual.py`、`/tmp/20261121-trash-dts-residual.py`，日志 `/tmp/dts-backup-sync18.log` 与 `/tmp/dts-trash-sync18.log`）。
      - `pnpm -C apps/kimi-code run smoke` 退出码 0，末行 `Bundle smoke passed: .../apps/kimi-code/dist/main.mjs`，版本行 `@moonshot-ai/kimi-code@2.7.2-custom`（`/tmp/smoke-sync18.log`）。
      - 全量回归：`env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=2`，**1574 文件 / 28351 用例**、17 文件失败、85 个 FAIL 行（去重 84 用例）、1551 文件通过、6 跳过，28236 通过、30 跳过，**1141 秒**（`/tmp/test-full-sync18.log` 30254 行）。17 个失败文件的 blob **全部与 `origin/main` 相同**；归类口径见手册 6.2 的根因表（本轮的 84 条里 6 条由本线定制触发、78 条本机环境或上游行为变更，**没有一条指向本线代码缺陷**）。逐条归类脚本 `/tmp/20261121-classify-full-regression2.py` 与 `/tmp/20261121-verify-fail-counts.py`，输出 `/tmp/full-classify2-sync18.log` 22 行、`/tmp/fail-counts-sync18.log` 100 行。本条的数字按手册 6.2 的现行版面纪律保留在此（台账是档案，逐轮数字属于档案）。
      - 两个被根配置排除的包：`packages/minidb` 44 文件通过 1 跳过、**553 用例通过 1 跳过**、退出码 0、耗时 95.58 秒（`/tmp/test-minidb-sync18.log` 129 行）；`packages/pi-tui` **1152 用例、1150 通过、0 失败、2 跳过**、退出码 0、耗时 5.92 秒（`/tmp/test-pi-tui-sync18.log` 1539 行）。
      - 文档站构建 `pnpm -C docs run build` 退出码 0，`build complete in 13.30s`（`/tmp/docs-build-sync18.log` 183 行）。
   5. **本轮未出安装包**（当时的记录，已于 2026-11-21 23:23 补做，见第 8 条）。用户当时的指令是「同步上游」与「文档修整后提交」，没有要求出新包（原话："同步上游"与"文档修整后提交"，原文如此）；手册 5.2 第 5 步的四步构建当时未执行。
   6. **一个本轮观察到的失败面变化供下一轮参考**：`mcpCore/oauth/*` 的超时类用例本轮 0 失败（第 17 轮两次分别是 21 条与 11+1 条）。这类用例的失败条数随机器负载浮动，**不可当作"修好了"**。

8. 出包记录（2026-11-21 23:23，第 18 轮）：
   1. **打包源契约四条全过**：工作区 `git status --short --untracked-files=no` 零行（HEAD `2a6d77cde`）；验证强度四条全过（见下）；产物校验四项全过（见下）；工作区状态快照为零改动、产物时间戳晚于全部 6419 个跟踪文件。
   2. **时序按规定执行**：全量回归先跑完（22:46 结束，1141 秒），`.d.ts` 残留先清（磁盘 16 件全部被跟踪，残留 0），然后才跑 5.2 的四步。**三者没有并行。**
   3. **验证强度四条**：
      - 全量回归（出包前，同工作区状态）：`/tmp/test-full-pack-sync18.log` 30221 行，1574 文件 / 28351 用例，17 文件失败、85 个 FAIL 行、28236 通过。**与同步时那轮（`/tmp/test-full-sync18.log`）按用例标题逐条比对完全一致**（脚本 `/tmp/20261121-diff-two-runs.py`：两轮各 85 条，只在第 1 轮出现 0 条、只在第 2 轮出现 0 条）。失败全部归入已登记根因，没有一条指向本线代码。
      - minidb：44 文件通过 1 跳过、553 用例通过 1 跳过、退出码 0（`/tmp/minidb-pack-sync18.log` 124 行）。
      - pi-tui：`ℹ pass 1150`、`ℹ fail 0`、退出码 0（`/tmp/pi-tui-pack-sync18.log` 1539 行）。
      - 压缩域定向：7 文件 220 用例全过（`/tmp/compaction-pack-sync18.log`）。
      - 两条 typecheck：`agent-core-v2` 退出码 0（`/tmp/tc-acv2-pack-sync18.log` 4 行）、`packages/core` 退出码 0（`/tmp/tc-core-pack-sync18.log` 4 行）。
   4. **四步命令退出码全部 0**：
      - `node apps/kimi-code/scripts/check-web-assets.mjs` 输出 `Web assets OK: ... (783 entries, built from the desktop renderer web variant)`（`/tmp/check-web-assets-sync18.log`）。
      - `build:native:sea` 末行 `==> Native build complete`（`/tmp/native-build-pack-sync18.log` 65 行）；中间产物 `dist-native/intermediates/main.cjs` 19.83 MB、两个 worker 各 38.46 kB 与 470.70 kB；native assets 收 4 组共 8 文件、web assets 782 文件。
      - `test:native:smoke` 末行 `Native smoke passed: .../dist-native/bin/linux-x64/kimi`，另有 `exec-server smoke passed (handshake in 114ms)` 与 `ssh askpass smoke passed`（`/tmp/native-smoke-pack-sync18.log` 7 行）。
      - `package:native` 写出 zip 与 sha256（`/tmp/native-package-pack-sync18.log` 5 行）。
   5. **产物身份**：`apps/kimi-code/dist-native/artifacts/kimi-code-linux-x64.zip`，**66058895 字节**（23:23:12），sha256 **`da6019c0f757c4c277ae05eab007a24c7bf1fd5f3a2b72d6c182a53d5852d8e1`**；`sha256sum -c` 输出"成功"；解包到 `/tmp/kimi-new-20261121` 后 `--version` 输出 **`2.7.2-custom`**；解包出的二进制 sha256 与构建产物 `dist-native/bin/linux-x64/kimi` 相同（均为 `e4a965a9...`）。
   6. **时效复验（`/tmp/20261121-check-artifact-freshness.py`）**：6419 个跟踪文件里 **0 件晚于产物、0 件磁盘缺失**（`/tmp/freshness-pack-sync18.log` 5 行）。
   7. **交付物与副产物**：交付物只认 `kimi-code-linux-x64.zip` 与它的 `.sha256`。目录里的 `kimi-code-linux-x64.tar.gz`（22:48）与 `.zst`（11-13 18:20）是 `release-artifacts.test.ts` 调 `produce-manifest.mjs` 派生的副产物——时间戳都落在全量回归窗口内或更早，与本次打包时刻（23:23）不同。两者的 sha256 各自自洽（`sha256sum -c` 均输出"成功"），但**不是独立构建产物**。
   8. **构建日志里的 9 行 `warning: Can't find string offset for section name '.note...'`** 是 postject 注入的固有输出，不构成失败（上一轮同样是 8 行同类噪音）。
   9. **这是给用户替换现役程序用的包**。替换步骤见手册 5.4，只能用户亲手做；前置是整仓备份已刷新（当前最新 `20261121-205330.tar`，距今 1 小时 20 分，**超过 300 秒新鲜窗口，替换前须重跑 `bash kimicode-backup-repo.sh`**）。

### ECR-2611-008 第 19 轮上游同步(2.7.3 到 2.7.3+69 笔, 上游 `48cdb62be`)

现状：done。失效点：无（本条是第 19 轮同步的处置记录）。

1. 动机：上游 2026-11-21 之后推进 69 笔到 `48cdb62be`（`apps/kimi-code/package.json` 仍写 `2.7.3`，2.8.0 的版本 PR 只在 `changeset-release/release/2026-11-25` 分支上、未合进 main）。本线基底是 2.7.2（`83e4dde93`），待合入 69 笔、848 文件（+41408 增、−11558 删）。上游本轮新增 `tests/e2e` 工作区成员（Playwright 跨面 E2E，版本库 29 文件 3922 行），`pnpm install` 打印的 project 数由 33 变成 **34**（该口径把仓库根也算一个，实际成员由 32 变成 33）；另新增 `packages/agent-core-v2/src/agent/permissionPolicy`（5 文件 1527 行，只读 Bash 自动批准）。

2. 改动内容（按维护手册第二章程序执行）：
   1. 上游树提交 `35b631859`（树 `0c9e8e948` 等于 `48cdb62be` 的树）；ECR 层提交 `00b2694cd`（61 件定制）。
   2. 交集 9 件正文改动（M），无 A、无 D，处置如下：
      - 版本行取 `2.7.4-custom`（用户选定，见第 3 条）。
      - `fullCompactionService.ts` 自动合成，核对本线摘除 `renderRecoveryFooter` 的三处在位（`git diff origin/main --` 该件 28 行）。
      - `bashTool.ts` 自动合成，四个超时常量注入在位（diff 15 行）。
      - `tower-mode-full-reminder.md` 自动合成，本线第 7 行 `by asking in your reply` 与上游第 3 行新增的「Tower tools load dynamically…」并存（diff 13 行）。
      - `profiles.ts` 自动合成，`subagents: ['coder']` 在位（与上游唯一差异即这一行）。
      - `fullCompaction.test.ts` 自动合成，零冲突标记；压缩域定向 226 用例全过。
      - `journal.test.ts` 自动合成，本线双常量形态（`'run '`/`'ecks'` 残片与 `messages[5]`）在位。
      - `plan.test.ts`（快照类）：`take-upstream` 整件取上游版，`-u` 重录 2 处，32 用例全过。
      - `tool.test.ts`（快照类含本线形态断言）：`take-upstream` 后脚本回填本线形态 **22 处**（`difflib` 等长归一，脚本 `tmp/py/20261125/reflow-tool-test.py`，方向 `coder → explore`）+ 手工 4 处（两条工具清单断言、一处 `not.toContain('- explore:')`、5 处 `plan.profileName` 由 `explore` 改 `coder`）+ `-u` 重录 3 处，150 用例全过。
   3. 交集外新增两件测试适配（本线 `coerceTypes: true` 打破上游新增用例）：
      - `packages/agent-core-v2/test/agent/toolSelect/toolSelect.e2e.test.ts`：上游 `29953c86b` 新增 `deferred tool argument correction` describe 块，首轮参数 `'{"query":42}'`。本线 `coerceTypes` 让数字→字符串隐式转换通过，校验不触发 correction，`view.system` 与 `weather.calls` 断言失败。改该参数为 `'{"query":{"nested":true}}'`（object 无法转 string，两种配置下都非法），其余不动。`/tmp/sync19-toolselect-2.log` 单独运行通过，`/tmp/sync19-toolselect-3.log` 整目录 3 文件 123 用例全过。
      - `packages/core/test/llm/settle.test.ts`：上游同一笔 `29953c86b` 新增 5 个用例，其中「validates schemas disclosed through system messages…」首轮参数 `'{"city":42}'`，`expect(attempts).toBe(2)` 实得 1。改该参数为 `'{"city":{"nested":true}}'`，其余不动。`/tmp/sync19-settle-1.log` 单文件 10 用例全过，`/tmp/test-core-sync19-2.log` core 全包 36 文件 398 用例全过。
   4. 上游没碰过的定制件 50 件写回索引（逐件核对工作区与 HEAD 相同，脚本 `/tmp/sync19-check-untouched.py`，输出 `checked 50 / bad 0`）。

3. 权衡记录：本轮无第三种形态。**版本号取 `2.7.4-custom` 的理由**：上游 main 是 `2.7.3`，`2.7.3-custom` 在 semver 上低于已发布的 `2.7.3`（`semver` 实测 `>` 为 `false`）；`2.7.4-custom` 高于它（`true`）且低于下一个 canary `2.8.0-canary.20261124020358-e0a50e8`。用户选定 `2.7.4-custom`，`2.7.3.2-custom` 因不是合法 semver（只允许三段 + prerelease）被排除。**代价**：`-custom` 后缀在 semver 上始终低于同号官方版本，2.8.0 一旦发布即高于 `2.7.4-custom`，更新阻断两层必须继续在位。

4. 实施提交：上游树提交 `35b631859`（`Merge origin/main into rz-custom(取上游树)`）；ECR 层提交 `00b2694cd`（`feat: ECR 层重打(本轮上游碰 3 件)`，61 文件）。

5. 验证证据出处（2026-11-25 当次）：
   - `python3 kimicode-sync.py plan` 退出码 0（`/tmp/sync19-plan.log` 54 行）；`apply` 退出码 0（`/tmp/sync19-apply.log` 52 行）；`finish` 退出码 0（`/tmp/sync19-finish.log` 19 行）；`verify` 八项判据全过（`/tmp/sync19-verify.log` 104 行）：`merge-base --all` 1 行、HEAD 单父、上游树提交的树等于 `48cdb62be` 的树、端点等于 merge-base、工作区零改动、定制面 **61 件**、本线提交 **43 笔**（**当次 `verify` 运行时的值**；这一项随文档提交持续增长，核对时以当次 `git rev-list --count origin/main..HEAD` 的输出为准，不要按本行写死的数比对）、四条内容级判据全部符合。
   - 同步前备份 `kimicode-repo-auto-20261125-020231.tar`（2.8G，`consistency=clean`、`verify_tar=ok`，`/tmp/backup-sync19.log` 12 行）。
   - `pnpm install --frozen-lockfile` 退出码 0（`/tmp/pnpm-install-sync19-b.log`，**34 个 workspace project**，`Already up to date`，2.2 秒）。
   - `agent-core-v2` 全包：374 文件 / 7946 用例，**1 失败**（`test/features/tower/store.test.ts` 的 locale 问题，手册 3.4 第 2 条已登记），7939 通过、6 跳过（`/tmp/test-acv2-sync19-2.log` 9868 行）。
   - `packages/core` 全包：36 文件 / **398 用例全过**（`/tmp/test-core-sync19-2.log`；首次跑 `/tmp/test-core-sync19.log` 807 行是 1 失败，即第 2 条第 3 项第 2 点的 settle 用例，改后全过）。
   - `packages/kap-server` 全包：72 文件 / 1515 用例，**2 失败**，都是 `test/sessions.test.ts` 的 `URL.pathname` 返回 `%20`（手册 3.4 第 5 条已登记，本轮上游把该位置从 1 处变 2 处：第 1497 行与第 1604 行）（`/tmp/test-kap-sync19.log` 401 行）。夹具启动实测：真实路径 `exit=0`、`%20` 路径 `exit=1` 报 `Cannot find module`（`/tmp/sync19-fixture-check.log`）。
   - 定向测试：压缩域 + loop（`test/agent/loop test/agent/contextMemory test/agent/fullCompaction`）18 文件 380 用例全过（`/tmp/test-acv2-loopfold-sync19.log`）。
   - `python3 kimicode-ecr-check.py --quiet` 退出码 0，**68 条判据全过**（`/tmp/sync19-ecr-check2.log` 4 行；首次跑 `/tmp/sync19-ecr-check.log` 137 行是 66 条全过，本轮新增本条第 2 条第 3 项两件后加 2 条）。

6. 状态：done。

7. 期后注记与遗留：
   1. **`ECR-2608-011` 的判据形态缺陷已在本轮得到印证并已修**：该条判据原写「`packages/agent-core-v2/test/os/backends/node-local/tools/bash.test.ts` 与上游相同」。本轮 `apply` 之前首跑不通过（上游改了该文件、工作区还是旧 blob `b405bdc52`），`apply` 之后转通过（blob 回到 `28e48982f`，与上游相同）。**结论：这条判据在 `apply` 之前必然假报、之后必然转真，与定制是否丢失无关。** 2026-11-25 已改为「特征串 `**可用命令：**` / 零处」——该串是 2026-08-30 至 2026-10-31 期间在位的中文断言（`git show 61ecdefe5:...bash.test.ts` 第 826 行实测），2.4.1 合并整体取上游版后归零，此后一直是零。新判据的语义是"这处中文断言仍未复活"，与 `apply` 之前或之后无关，改动前后都通过（当次 `python3 kimicode-ecr-check.py --quiet` 68 条全过、退出码 0）。
   2. **2.8.0 的发布内容与本轮合入的上游新版互不包含**：`origin/changeset-release/release/2026-11-25`（头 `3175031cf`）独有 4 笔（`3175031cf ci: release packages`、`2b1b095f3 feat: add default_swarm_mode config and remove the swarm mode enter reminder`、`2a5523a61`、`baaab0526`），`origin/main` 独有 8 笔。**注意这 8 笔不是本轮合入的 69 笔**：2026-11-25 实测 `git rev-list --count origin/changeset-release/release/2026-11-25..origin/main` 输出 8、`git rev-list --count origin/main..origin/changeset-release/release/2026-11-25` 输出 4，两边是同一个分叉点之后各自前进的部分。**2.8.0 的 minor 特性 `default_swarm_mode` 不在 main 上，本轮未合**；下一轮三个选项：等它合回 main 后随常规同步合入（推荐，与「上游树提交 + ECR 层提交」的历史形态一致）、单独 cherry-pick 那 4 笔、只 cherry-pick `default_swarm_mode` 那一笔。由用户决定。
   3. **`packages/core` 的 `coerceTypes` 落点本轮未搬家**：`grep -rn "coerceTypes" packages/core/src packages/core/test` 输出 3 行，仍是 `packages/core/src/tool/args.ts:13`。`tool/` 目录本轮无结构变化，仍是 5 件扁平结构（`args.ts`、`output-store.ts`、`tool-executor.ts`、`types.ts`、`validate.ts`）。

      【2026-11-25 期后注记（本条原判断有误）：原文写「上游把 `packages/core/src/tool/` 拆出 `runtime/` 子目录（该目录 `ls` 输出 6 项）」，这是把方向看反了，且归属轮次也错。实测：`git ls-tree -r --name-only HEAD -- packages/core/src/tool/runtime/` 与同命令对 `origin/main` 两个方向都**返回空**；`runtime/` 只存在于第 17 轮那次抽取（`aced52f21`，属 `f407c52e3..8d939f7dc` 区间），第 18 轮的 `a656ab627`（`refactor(core): flatten tool runtime directory into tool/ (#5044)`，2026-11-18）把它**压平**回 `tool/` 顶层（`git log --name-status` 显示 `R100 .../runtime/output-store.ts → .../output-store.ts`），同笔创建 `args.ts` 并删除 `args-validator.ts`。磁盘上那个 `packages/core/src/tool/runtime/` 是空目录（`ls` 看得见、`git ls-tree` 看不见），mtime `2026-11-21 20:57:39.429435767` 与 `tmp/kimi-sync/当前/移走的上游删除件/packages/core/src/tool/runtime` 完全相同——它是同步脚本 `apply` 把那 5 个 `runtime/*.ts` 移到「移走的上游删除件」后**没有删掉的腾空目录**，不是上游内容。正确表述：第 18 轮压平，第 19 轮目录结构未变。】
   4. **提示词面本轮只改 4 件 md**：`agent-fork.md` 与 `agent-swarm-fork.md` 随 `314a6bd96` 删除（本线从未改过，不复活）；`tower-mode-exit-reminder.md` 与 `tower-mode-full-reminder.md` 各 +1/−1（上游把「tower tool set remains available」改成「tower tools have been unloaded」并补动态加载说明）。**其余 77 件提示词文件一行未动。**
   5. **`%20` 环境差异的影响面比上一轮记录的大**：手册 6.4 第 5 条原记「2 处、73 个用例」，本轮实测是 **4 处、82 个用例（12 个测试文件）**：
      - `apps/vis/server/test/fixtures/build.ts:10`（72 个用例，10 个测试文件）；
      - `packages/kap-server/test/sessions.test.ts:1497` 与 `:1604`（各 1 个用例，后者是上游新增 `describe('MCP servers of a workspace')` 写进来的第二处）；
      - `packages/node-sdk/test/sdk-rpc-client-v2.test.ts:3103`（8 个用例：`stop once listed`、六条 `stop after a session ...`、`are joined by the servers the first session brings along`）。

      **第三处是本轮新发现**。判据链完整：该 describe 的 `server.args` 用 `new URL(..., import.meta.url).pathname`，本机路径含空格 → 子进程起不来 → 状态 `failed`。实测 `node <真实路径>` exit 0、`node <%20 路径>` exit 1 报 `Cannot find module`（`/tmp/sync19-fixture-check.log` 第 6 行）。**该文件的 blob 与 `origin/main` 相同**（`275d15f58` 两方同值），即不是本线引入。

8. 全量回归（本轮跑完，2026-11-25，口径 `env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=2`，仓库根，日志 `/tmp/test-full-sync19.log`）：
   1. 汇总行：`Test Files 18 failed | 1568 passed | 6 skipped (1592)`、`Tests 102 failed | 28815 passed | 30 skipped (28947)`、耗时 1105.42 秒。
   2. **102 个 FAIL 行 = 101 个唯一用例 + 1 个重复打印**（`vis-server test/lib/session-store.test.ts` 的 `marks a session broken_main_wire when metadata is malformed` 打印两遍）。按唯一用例 101 计，逐条分配唯一根因后合计 101，无差额：
      - 路径编码（`%20`）：**83**（vis-server 73 + kap-server 2 + node-sdk 8）；
      - 本线双常量：**5**（`context-projector.test.ts` 的 `apply_compaction` 系列，期望 4 或 7 条、实得 5 条或条数不符，实得文本含本线中文省略标记）；
      - i18n 选中文：**7**（`app-client test/modelSwitchConfirmGate.test.ts`，夹具同时给 `en` 与 `zh`，断言写死英文文案 `Cache note.` / `Effort hint.` / `Highspeed note.` / `Old-session warning.`，实得中文）；
      - 上游行为变更：**1**（`node-sdk test/sdk-rpc-client-v2.test.ts` 的 `serves suggestFiles`，`ignored-app.ts` 现在会进建议列表，属上游 `5aa81c5e2` 的行为变更）；
      - 本线中文标题：**1**（`node-sdk test/session-prompt-events.test.ts`，断言 `'Available skills'`，本线译成 `'## 当前可用的 skill'`）；
      - minidb 读模型时序：**1**（`kap-server test/sessions.test.ts` 的 `prepares the read model at boot`，启动后立即读得到空列表；单跑该用例通过，判为负载浮动）；
      - 本机 I/O 慢：**1**（`apps/kimi-code test/scripts/native/release-artifacts.test.ts`，`Test timed out in 5000ms`）；
      - oauth 超时：**1**（`agent-core-v2 test/mcpCore/oauth/callback-server.test.ts`，`Test timed out in 15000ms`）；
      - Electron SUID 沙箱：**1**（`apps/desktop tests/main/browser/browser-local-file-probe.test.ts`，`chrome-sandbox` 权限不是 root:4755，Electron abort）；
      - locale：**1**（`agent-core-v2 test/features/tower/store.test.ts`，断言 `/already exists/`，本机 git 输出「已经存在」）。

      **合计 83 + 5 + 7 + 1 + 1 + 1 + 1 + 1 + 1 + 1 = 102，与 102 个 FAIL 行一致。**
   3. **指向本线代码的只有 6 条**（`context-projector` 5 条 + `session-prompt-events` 1 条），全部是「本线定制让上游断言不再成立」，不是缺陷。其余全部是本机环境或上游自身行为变更。**没有一条指向本线代码缺陷。**
   4. **18 个失败文件与本线 61 件定制文件零重合**（口径：`git diff --name-only 35b631859..HEAD` 的 61 件 vs 日志里 18 个失败文件按 project 名解析出的真实路径；脚本 `/tmp/sync19-owners.py`，输出 `/tmp/sync19-owners.log`，逐行标注「未改」18 行、`changed_overlap=0`）。**这是「失败不指向本线代码缺陷」的判据：失败文件没有一件是本线改过的文件。** 但要注意判据的边界：**「失败文件未改动」不等于「与本线定制无关」**——第 3 条里那 6 条的失败文件都是上游文件，失败原因是本线别处的定制（双常量、中文标题）让上游断言不再成立。这两层要分开说：**文件归属层面零重合，因果层面 6 条由本线定制触发但不是缺陷。**
9. 出包前两个被根配置排除的包（2026-11-25 实测）：
   - `pnpm -C packages/minidb exec vitest run --maxWorkers=2` 退出码 0，**44 文件通过 1 跳过、553 用例通过 1 跳过**（`/tmp/sync19-minidb.log` 122 行）。
   - `pnpm -C packages/pi-tui exec node --test test/*.test.ts` 退出码 0，**1152 用例、171 个 suite、1150 通过、0 失败、2 跳过**（`/tmp/sync19-pi-tui.log` 1539 行）。
10. 出包记录（2026-11-25 13:19，第 19 轮）：
    1. **打包源契约四条**：工作区 `git status --short --untracked-files=no` 只有 4 份 docs 文档改动（本线文档，属已登记事项）；验证强度五条全过（见本条第 8、9 条与 3.7 第 3、4 点的当次结果）；产物校验四项全过（见第 4 项）；产物时间晚于全部 6612 个被跟踪文件。
    2. **时序**：第 1 轮全量回归 1105.42 秒跑完、第 2 轮全量回归 1146.32 秒跑完、`.d.ts` 残留清零（磁盘 16 件全部被跟踪、残留 0），然后才跑 5.2 的四步。**三者没有并行。**
    3. **压缩域定向测试复跑**（5.1 第 2 条要求）：`pnpm -C packages/agent-core-v2 exec vitest run test/agent/fullCompaction test/agent/contextMemory --maxWorkers=2` 退出码 0，**7 文件 226 用例全过**（`/tmp/sync19-pack-compaction.log` 77 行）。
    4. **四步命令退出码全部 0**：
       - `node apps/kimi-code/scripts/check-web-assets.mjs` 输出 `Web assets OK: .../dist-web (783 entries, built from the desktop renderer web variant)`（`/tmp/sync19-check-web-assets.log` 1 行）。
       - `build:native:sea` 末行 `==> Native build complete`（`/tmp/sync19-native-build.log` 65 行）；中间产物 `dist-native/intermediates/main.cjs` 19.96 MB、两个 worker 各 38.46 kB 与 470.70 kB；native assets 收 4 组共 8 文件、web assets 782 文件；注入完成后 9 行 `warning: Can't find string offset for section name '.note...'` 是 postject 注入的固有输出。
       - `test:native:smoke` 末行 `Native smoke passed: .../dist-native/bin/linux-x64/kimi`，另有 `exec-server smoke passed (handshake in 112ms)` 与 `ssh askpass smoke passed`（`/tmp/sync19-native-smoke.log` 7 行）。
       - `package:native` 写出 zip 与 sha256（`/tmp/sync19-native-package.log` 6 行）。
    5. **产物身份**：`apps/kimi-code/dist-native/artifacts/kimi-code-linux-x64.zip`，**66160244 字节**（13:19:28），sha256 **`32f05535cfacc8ed47eac35117b6fcac4eb24b87e6d905f7e000081bfc9c219b`**；`sha256sum -c` 输出「成功」；解包到 `/tmp/kimi-new` 后 `--version` 输出 **`2.7.4-custom`**；解包出的二进制 sha256 `e26758ae3978c6e3ca0d7fffcad36893293017f3f4aa0d77bbae35fb68f79391` 与构建产物 `dist-native/bin/linux-x64/kimi` 相同。
    6. **时效复验**（`/tmp/sync19-freshness.py`，输出 `/tmp/sync19-freshness.log`）：**6612 个被跟踪文件里 0 件晚于产物、0 件磁盘缺失**。
    7. **交付物与副产物**：交付物只认 `kimi-code-linux-x64.zip`（13:19:28）与它的 `.sha256`（13:19:29）。同目录的 `kimi-code-linux-x64.tar.gz`（12:30:47）与 `.zst`（11-21 23:20）都不是本次 `package:native` 写出的——前者时间戳落在第 2 轮全量回归窗口内，后者是更早一轮的遗留。三者的 sha256 各自自洽，**所以 sha256 校验不能用来分辨，只能靠时间戳**。
    8. **这是给用户替换现役程序用的包**。替换步骤见手册 5.4，只能用户亲手做；前置是重跑 `bash kimicode-repo-backup.sh` 拿到 300 秒内的新鲜归档。（原记"现有最新两份 `20261125-020231` 与 `20261125-042500` 都已远超该窗口"——**用户已说明 `20261125-042500.tar` 是本人删除的**，2026-11-25 实测盘上当天只有 `20261125-020231.tar` 与 `20261125-132322.tar` 两份。原文保留作历史，引用归档文件名前必须当次 `ls`。）
    9. 【2026-12-05 期后注记（第 36 轮上游同步）】本条判据表两行失配：其一 `test/agent/toolSelect/toolSelect.e2e.test.ts` 的 `{"query":{"nested":true}}`，该件经 `take-upstream` 后本线定制消失（上游 `5475c4647c` 把非法参数改为普通 tool-result，`coerceTypes` 机制已从上游移除，本线旧适配失去依据）；其二 `packages/core/test/llm/settle.test.ts` 的 `{"city":{"nested":true}}`，同样经 `take-upstream` 取上游版。两件处置依据：上游 #5970 行为变更后，本线原「数字转字符串再判非法」的适配不再成立，断言与上游一致即正确。本条状态维持 `done`（同步本身的处置结论不变），判据表两行删除。该轮新增的 `toolSelect.e2e.test.ts` 失败（断言 `Invalid args for tool` 实得 `mcp ok`）已登记为上游 #5970 行为变更与上游用例不一致，见本轮同步条目。】

### ECR-2611-009 第 20 轮上游同步(2.7.3 到 2.8.0, 51 笔, 上游 `90c3ca6b0`)

现状：done。失效点：无（本条是第 20 轮同步的处置记录）。

1. 动机：上游 2026-11-24 至 11-26 推进 51 笔到 `90c3ca6b0`，其中 `4d21e4d4d`（`chore: back-sync release/2026-11-25 to main (#5432)`）把 `apps/kimi-code/package.json` 的版本行从 `2.7.3` 改成 `2.8.0`。本线基底是第 19 轮的上游端点 `48cdb62be`（本线 HEAD 为 `7e3881b3d`），待合入 51 笔、1021 路径（`--no-renames` 口径，+62219 增、−32850 删）。上游本轮做了三处结构性变化，都会影响本线作业：`c6dec96ae`（`refactor: rename the Workspace concept to Project (#5206)`）把 `src/workspace/` 整目录改名为 `src/project/`；`8286e8f62`（`feat(agent-core-v2): add Git worktree service, session presence, and SDK APIs (#5292)`）新增 worktree 服务与一批用例；`e6b16c44d`（`feat: group implicit projects by git repository (#5204)`）改了 `packages/app-client/src/stores/workspaces.ts`。另 `fab15d5bd` 把上游 CI 的 PR 测试面改成「只跑 diff 波及的包」。

2. 改动内容（按维护手册第二章程序执行）：
   1. 上游树提交 `4a9a7b299`（树 `51c53e125ac0025aeed11b8cbdb0e5d19f448867` 等于 `90c3ca6b0` 的树）；ECR 层提交 `7852a3e35`（60 件定制，随后快照重录提交把 `plan.test.ts` 带回定制面，终态 61 件）。
   2. 交集 7 件正文改动（M），无 A、无 D，处置如下：
      - `apps/kimi-code/package.json`：版本行取 `2.8.0-custom`。理由见第 3 条。
      - `bashTool.ts`（自动合成）：本线四个超时常量注入在位（第 110 至 111 行的 `DEFAULT_TIMEOUT_S` 与 `MAX_TIMEOUT_S` 等），上游新增的 `userConfigurable: true`（第 540 行）同时保留。
      - `fullCompaction.test.ts`（自动合成）：本线中文断言 8 处（`grep -c 本次对话` = 8）在位；上游 `e242f104f` 新增的 `completeGoalCall` 与两处 `llmCalls` 断言并存。
      - `journal.test.ts`（自动合成）：本线双常量形态（`'run '`/`'ecks'` 两段残片与 `messages[5]`）在位；上游 `bdae10305` 的 `continuation` 字段同时保留。
      - `mcpCore/stubs.ts`（自动合成）：本线 `fileURLToPath` 8 处改造在位；上游 `4f4dde7b8` 新增的 `mcpServer` 返回值同时保留。
      - `plan.test.ts`（快照类）：`take-upstream` 整件取上游版，`-u` 重录 2 处（4 个快照块），33 用例全过。**该件本线改动全是 token 计数（`inputOther` 766→760、`contextTokens` 789→783），没有形态断言，所以整件取上游版是正确的；重录后它又与上游不同，重新计入定制面。**
      - `tool.test.ts`（快照类含本线形态断言）：**首次照 3.4 的快照类规则跑了 `take-upstream`，结果把本线在该文件的 77 处 `explore` 到 `coder` 替换一并丢掉**（`explore` 出现次数从 77 涨到 102，即上游原样）。改法：从合成结果按段解冲突（保留上游侧、保留其余全部内容），工具 `tmp/py/20261126/resolve-conflicts-take-upstream.py`，执行后行数 5267、`explore` 回到 77；再 `-u` 重录 5 个快照块，149 用例全过。
   3. 交集外没有新增测试适配件：上游本轮新增的 worktree 与 MCP 用例里，与本线定制冲突的只有上文提到的自动合成件。

3. 权衡记录：**版本行取 `2.8.0-custom` 的理由**：上游本轮把版本行改成 `2.8.0`，本线后缀必须跟着上游版本走。`2.7.4-custom` 在 semver 上低于已发布的 `2.8.0`（`semver` 实测 `2.8.0-custom` 小于 `2.8.0`、大于 `2.7.4-custom`），会被更新检查判成旧版；`2.8.0-custom` 高于 `2.7.4-custom`、低于下一个 canary（`2.9.0-canary.*`）。**代价**：`-custom` 后缀在 semver 上始终低于同号官方版本，2.8.0 正式发布后，本线的 `2.8.0-custom` 低于 `2.8.0`，更新阻断两层必须继续在位——这一点与第 19 轮的结论相同，但阈值从 `2.7.4` 上移到 `2.8.0`。

4. 实施提交：上游树提交 `4a9a7b299`（`Merge origin/main into rz-custom(取上游树)`）；ECR 层提交 `7852a3e35`（`feat: ECR 层重打(本轮上游碰 3 件)`，60 文件）；快照重录与文档改动另行成笔。

5. 验证证据出处（2026-11-26 当次）：
   - `python3 kimicode-sync.py plan` 退出码 0（`/tmp/sync20-plan.log` 36 行）；`apply` 退出码 0（`/tmp/sync20-apply.log` 50 行）；`finish` 退出码 0（`/tmp/sync20-finish.log` 19 行）；`verify` 八项判据全过（`/tmp/sync20-verify.log` 103 行）：`merge-base --all` 1 行 = `90c3ca6b0`、HEAD 单父、上游树提交的树等于 `90c3ca6b0` 的树、端点等于 merge-base、工作区零改动、定制面 **60 件**、本线提交 52 笔（**当次 `verify` 运行时的值**，核对时以 `git rev-list --count origin/main..HEAD` 为准）、四条内容级判据全部符合（压缩指令 1、摘要前缀 1、`readUserPermissionRules` 5 行构成"定义 1 + 调用 2 + import 2"、`.addRules(` 直调 0）。
   - **权限规则装载路径的目录本轮变了**：`sessionLifecycleService.ts` 从 `src/workspace/sessionLifecycle/` 移到 `src/project/sessionLifecycle/`（上游 `c6dec96ae` 改名），命中行数仍是 5、构成不变。
   - 同步前备份 `kimicode-repo-auto-20261126-020012.tar`（2.9G，`verify_tar=ok`，`/tmp/backup20b.log`）；`apply` 前再跑一次 `kimicode-repo-auto-20261126-020734.tar`（`/tmp/backup20b.log` 5 行，`verify_tar=ok`）。
   - `pnpm install --frozen-lockfile` 退出码 0（`/tmp/sync20-install.log` 25 行，`Scope: all 34 workspace projects`、`Already up to date`、2.5 秒）。
   - `pnpm build` 退出码 0（`/tmp/sync20-build.log` 2434 行，`apps/kimi-code build: Web assets OK: ... (783 entries ...)`，末行 `apps/desktop build: Done`）；`pnpm -C apps/kimi-code run smoke` 退出码 0，末行 `Bundle smoke passed: .../dist/main.mjs`（`/tmp/sync20-smoke.log` 5 行）。
   - 定向测试：`plan.test.ts`、`tool.test.ts`、`journal.test.ts` 三件首次 3 条失败（快照不匹配），`-u` 重录 `Snapshots 5 updated` 后 190 用例全过（`/tmp/sync20-update-1.log`）；不更新模式复跑 190 用例全过（`/tmp/sync20-targeted-2.log`）。
   - 压缩域定向：`test/agent/fullCompaction` 与 `test/agent/contextMemory` 7 文件 226 用例全过（`/tmp/sync20-compaction.log`）。
   - 两条单包 typecheck 退出码都是 0（`/tmp/sync20-typecheck-acv2.log`、`/tmp/sync20-typecheck-core.log`）。
   - `.d.ts` 残留：磁盘 16 件、被跟踪 16 件、差集 0（脚本 `tmp/py/20261126/diff-dts.py`）。
   - `python3 kimicode-ecr-check.py --quiet` 退出码 0，**68 条判据全过**（`/tmp/ecr-check-3.log`），上游引用 `origin/main = 90c3ca6b0`。首次跑有 3 条不通过（`ECR-2611-002` 的 `plan.test.ts` 判据方向、`ECR-2611-005` 两件的路径随上游改名），修判据后全过；修法记在第六章末段。

6. 状态：done。

7. 期后注记与遗留：
   1. **`plan.test.ts` 的两阶段状态**：ECR 层提交时它是上游版（`verify` 报 60 件），`-u` 重录把 token 计数快照改成实得值后又与上游不同（61 件）。**这不是丢了一件又找回来，是快照类文件在 ECR 层与重录提交之间的中间态**；判据是 `git rev-parse HEAD:<该件>` 与 `git rev-parse origin/main:<该件>` 比。
   2. **`take-upstream` 会丢掉本线形态改动，这条已写进手册 2.5**：本轮踩到的实例是 `tool.test.ts`（77 处 `explore` 到 `coder`）。手册新增的判据是「跑 `take-upstream` 之前先 `git diff <上游端点> HEAD -- <该件>`，输出含本线形态时不用整件替换，改为只解冲突段」。
   3. **`plan` 会因陈旧远端子引用中止，这条已写进手册 2.2 前置检查第 6 条**：本轮 38 个 `refs/remotes/origin/pr-assets/<N>` 残留使 `git fetch origin` 退出码非零，脚本 `check=True` 直接中止。处置是逐个 `git update-ref -d`（删前留重建命令），不用 `git remote prune origin`。
   4. **`%20` 风险点从 4 处变成 5 处**：`grep -rn "import.meta.url" --include='*.ts' packages apps` 得 152 行，其中真正把 URL 转文件路径且用 `.pathname` 的 5 处（`apps/vis/server/test/fixtures/build.ts:10`、`packages/kap-server/test/sessions.test.ts:2018` 与 `:2125`、`packages/node-sdk/test/sdk-rpc-client-v2.test.ts:3960` 与 `:4116`）。手册 3.4 第 5 条已更新。
   5. **上游 CI 的 `ci.yml` 与 `e2e.yml` 变了**：`ci.yml` 从 7 个顶格 job 变成 6 个（`release-workflow-tests` 并入 `lint` 的具名步骤、`test-pi-tui` 与 `test-vscode-legacy` 合并成 `test-standalone-suites`），`build` job 新增「生成声明文件检查」与「构建产物上跑 reconnect 回归」两步，`test` job 改成 PR 只跑 diff 波及的包；`e2e.yml` 从「手动 + PR」扩成「手动 + push 到 main + PR 五种 types」并新增 `gate` job。手册 6.4 已按当次实测改写。
   6. **备份归档份数从 22 增到 24**（本轮新增两份：`20261126-020012.tar` 与 `20261126-020734.tar`）。引用归档文件名前必须当次 `ls`。
   7. **待用户决定的事项**：`context-recovery-footer.md` 中文化、英文提示词模板中文化（现为五份、四档做法）、备份脚本是否入台账正表——三条仍无决定记录。**第 4 条（`default_swarm_mode` 怎么处理）本轮查清后已不再是待决定项**：`origin/release/2026-11-25` 独有的 17 笔里，`2b1b095f3`（`feat: add default_swarm_mode config and remove the swarm mode enter reminder`，2026-11-24）与 `2a5523a61`、`baaab0526` 都已随 `4d21e4d4d` 的 back-sync 进入 main 的历史，但 **`default_swarm_mode` 那一笔的净效果是零**——`75a378d16`（2026-11-25，`revert: remove default_swarm_mode config and restore swarm enter reminder`）把它撤销了，提交正文写明「Reverts 2b1b095f3bbf (#5352). Keeps the shared config schema field extraction in node-sdk and kap-server without the swarm keys.」。实测：`git merge-base --is-ancestor 2b1b095f3 origin/main` 与对 `75a378d16` 均为非零（两笔都不在 main 祖先链上），两笔也不在 main 上共存。**结论：不需要跟进 `default_swarm_mode`，也不必单独 cherry-pick 那 4 笔——它们的净效果已经体现在 main 上（版本行 2.8.0 与本轮的 51 笔），唯一没有的是被上游自己撤回的那项实验特性。**

### ECR-2611-010 第 21 轮上游同步(2.8.0 到 2.8.0+49 笔, 上游 `7f7171709`)

现状：done。失效点：无（本条是第 21 轮同步的处置记录）。

1. 动机：上游 2026-11-25 至 11-26 推进 49 笔到 `7f7171709`（本线起点 `a28371157`，是第 20 轮同步完成点）。待合入 49 笔、611 路径（`--no-renames` 口径，+26935 增、−7260 删）。上游本轮的结构性变化集中在一处：`1e1ceb608`（`test: serve every fake MCP server from the testkit (#5477)`）把八份假 MCP 服务端夹具从 `packages/agent-core-v2/test/mcpCore/fixtures/*.mjs` 迁进 `packages/testkit/src/fixtures/`，并整件重写 `stubs.ts`；`2def6b449` 是第 22 轮才对压缩请求起作用的那一笔，本轮未合入。

2. 改动内容（按维护手册第二章程序执行）：
   1. 上游树提交 `bc1dbb60e`（树 `e7bee919e68be77eac440d141d4b12e654041f66` 等于 `7f7171709` 的树，双父：第一父 `a28371157`、第二父 `7f7171709`）；ECR 层提交 `e11c81e37`（59 件定制，比起点 60 件少 1，见第 2.2 条）。
   2. 交集 5 件正文改动（M），无 A、无 D，处置如下：
      - `fullCompactionService.ts`（自动合成）：本线摘除恢复页脚的改动（ECR-2609-001）在位，上游 `e74f14284`（`fix: show a failed context compaction in the conversation (#5478)`）与 `5b4fa96cb`（`fix(agent-core-v2): wait for in-flight auto compaction before the next step (#5454)`）的改动同时保留。
      - `bashTool.ts`（自动合成）：本线四个超时常量注入在位，上游 `c33c8b297`（`revert: remove built-in tool settings and mode availability (#5489)`）的改动同时保留。
      - `fullCompaction.test.ts`（自动合成）：本线中文断言在位，上游四笔（`e74f14284`、`51a0ea4f9`、`c80bb2df1`、`5b4fa96cb`）的改动同时保留。
      - `toolSelect.e2e.test.ts`（自动合成）：本线 `'{"query":{"nested":true}}'` 参数改动（ECR-2611-008 第 2 条第 3 项）在位，上游两笔（`1e1ceb608`、`51a0ea4f9`）的改动同时保留。
      - `packages/agent-core-v2/test/mcpCore/stubs.ts`（**冲突件，整件取上游版**）：本线八处 `new URL(...).pathname` → `fileURLToPath(new URL(...))` 的承载对象被上游 `1e1ceb608` 整件移除，改造无处可补。执行 `python3 kimicode-sync.py take-upstream` 后与 `origin/main` 逐字相同。**这一件退出定制面**，59 件与起点 60 件的差就是它。全仓 `grep -rn 'fixtures/mock-stdio-server.mjs\|stdioFixture'` 零命中，不产生悬挂引用。
   3. 随后三笔：`f62861c80`（`docs: 叠加文档整理成果并改判 ECR-2608-011 判据形态`，9 件，含三份查阅资料与它们的索引册入库）、`e4a155416`（`test: 上游 7f7171709 合并后重录快照并补声明压缩的 cache break`，3 件）、`f4f56d1b2` 是第 22 轮的事，不属本条。

3. 权衡记录：**冲突件取上游版而不是手工补回本线改造的理由**：本线那八处改造的对象是八个 `export const xxxFixture = new URL(...).pathname` 常量，上游新版里这八个常量完全不存在（改成 `mockStdioServer(...)` 这类返回 `StdioServerCommand` 的工厂函数）。**没有承载对象可补**，强行按本线旧形态复活八个常量会得到一个没有引用的文件，而且下一轮同步会被上游的删除再次覆盖。代价是本线在 MCP 夹具路径解码这一处不再有定制；收益是不留无引用代码、不改上游新形态。**判据改「零处」的做法与理由见文件头「2026-11-26 判据表维护注记」。**

4. 实施提交：上游树提交 `bc1dbb60e`（`Merge origin/main into rz-custom(取上游树)`）；ECR 层提交 `e11c81e37`（`feat: ECR 层重打(本轮上游碰 1 件)`，59 文件）；文档入库 `f62861c80`；快照重录 `e4a155416`。

5. 验证证据出处（2026-11-26 当次）：
   - `python3 kimicode-sync.py plan` 退出码 0（`/tmp/kimi-plan-104.log` 41 行）：上游端点 `90c3ca6b0`、上游新版 `7f7171709`、待合入 49 笔、611 文件、定制面 60 件、交集 M 5 件、上游没碰过的定制件 55 件、上游单方面改动新增 114 / 删除 22 / 修改 470。`git merge-base --all HEAD origin/main` 输出 1 行，唯一最佳共同祖先。
   - `apply` 退出码 0（`/tmp/kimi-apply-104.log` 53 行）：八段逐段与 plan 对账，[3] 移走 22 件 = plan 删除 22、[4] 写出 114 件 = plan 新增 114、[5] 覆盖 470 件 = plan 修改 470、[6] 交集 4 件自动合成 + 1 件冲突 = plan 交集 M 5、[7] 写回 55 件 = plan 未碰 55。
   - `finish` 退出码 0（`/tmp/kimi-finish-104.log` 23 行）：ECR 树 `08651687578d2489bd78ff2963a77dcefa00d6c1`、ECR 提交 `e11c81e371971e02e967df35e4adf46958238759`、`update-ref` 退出码 0。
   - `verify` 八项判据全过（`/tmp/kimi-verify-104.log` 106 行）：`merge-base --all` 1 行 = `7f7171709`、HEAD 单父、上游树提交的树 = `e7bee919e` 与上游新版树相同、端点等于 merge-base、工作区 4 行全是未跟踪的查阅资料、定制面 **59 件**、本线提交 55 笔（**当次 `verify` 运行时的值**，核对时以 `git rev-list --count origin/main..HEAD` 为准）、四条内容级判据全部符合（压缩指令 1、摘要前缀 1、`readUserPermissionRules` 5 行构成「定义 1 + 调用 2 + import 2」、`.addRules(` 直调 0）。
   - `python3 kimicode-ecr-check.py` 首次 68 条中 66 条通过、2 条不通过（退出码 1）：`ECR-2608-011` 的 `stubs.ts`（`fileURLToPath` 零命中，承载对象消失，按手册 4.4 改判据形态为「零处」）、`ECR-2611-002` 的 `plan.test.ts`（ECR 层那一刻是上游版，`-u` 重录后转绿，属手册 2.8 第 5 步已知的两阶段状态）。**修判据后全过、退出码 0，最终态见第 22 轮的核查行。**
   - `pnpm install --frozen-lockfile` 退出码 0（`/tmp/kimi-install-104.log` 28 行，`Scope: all 34 workspace projects`、`Lockfile is up to date`）；`pnpm build` 退出码 0（`/tmp/kimi-build-104.log` 2441 行，第 1511 行 `Web assets OK: ... (783 entries, built from the desktop renderer web variant)`）；`pnpm -C apps/kimi-code run smoke` 退出码 0（`/tmp/kimi-smoke-104.log` 5 行，末行 `Bundle smoke passed`，版本行 `@moonshot-ai/kimi-code@2.8.0-custom`）。
   - 压缩域定向 `test/agent/fullCompaction` 与 `test/agent/contextMemory` 7 文件 228 用例全过（`/tmp/kimi-targeted-104.log` 75 行）；两条单包 typecheck 退出码都是 0（`/tmp/kimi-typecheck-acv2-104.log`、`/tmp/kimi-typecheck-core-104.log`）。
   - `.d.ts` 残留 dry-run：磁盘 16 件、被跟踪 16 件、差集 0（`/tmp/kimi-dts-dry-104.log`）。**本轮 `pnpm build` 没有产生残留**，与手册记的「必然产生」不同，如实登记。
   - 第一轮「上游改动面含 test/」的 other 组 39 件补跑（第 21 轮 plan 的清单文件已被第 22 轮 plan 覆盖，用 `tmp/py/20261126/rebuild-other-104.py` 按 plan 同一口径重建：上游 M 面 475 → 本线定制面 60 → 未碰 470 → 含 test/ 138 → 去掉 `agent-core-v2`、`apps/kimi-code`、`packages/pi-tui` 三组与夹具本体 2 件、Playwright 1 件、磁盘上已不存在者，得 39 件）：`pnpm exec vitest run <39 路径> --maxWorkers=2` 退出码 1，`Test Files 2 failed | 37 passed (39)`、`Tests 8 failed | 1267 passed (1275)`（`/tmp/kimi-other-test-run-round21-104.log` 3336 行）。**8 条失败全部是同一组已登记根因**：`@moonshot-ai/app-client` 的 `modelSwitchConfirmGate.test.ts` 7 条（i18n 选中文，断言 `'Cache note.'` / `'Highspeed note.'`，实得 `'缓存提示。'` / `'高速提示。'`）、`kimi-sdk` 的 `session-prompt-events.test.ts` 1 条（本线中文标题，断言 `'Available skills'`）。**两件都在全量回归里报同一组失败，根因与第 7.1 条一致。**
   - 全量回归 `env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=2` 退出码 1（`/tmp/kimi-full-regression-104.log` 36245 行）：`Test Files 18 failed | 1600 passed | 6 skipped (1624)`、`Tests 95 failed | 30057 passed | 31 skipped (30183)`、`Snapshots 1 failed`、耗时 1239.48 秒。**95 条失败逐条归因完毕，没有一条指向本线代码**（表见第 7.1 条）。

6. 状态：done。

7. 期后注记与遗留：
   1. **全量回归 18 件失败文件的逐条归因**（口径：`tmp/py/20261126/group-fails-104.py` 按 `FAIL  |project| 路径` 前缀分组、`first-error-104.py` 取每条块的首个错误行，脚本在 `tmp/py/20261126/`，非永久保留；判据是每件的错误体能被手册 6.2 已登记根因或 3.4 已登记环境差异解释）：路径含空格 `%20` 10 件 78 条（vis-server 全部，`build.ts:10` 的 `new URL(...).pathname`）、本线双常量 1 件 5 条（`context-projector.test.ts` 的断言按上游常量写）、i18n 选中文 1 件 7 条（`modelSwitchConfirmGate.test.ts`）、本线中文标题 1 件 1 条（`session-prompt-events.test.ts` 断言 `'Available skills'`）、本机 I/O 慢 1 件 1 条（`release-artifacts.test.ts` 超时 5000ms）、Electron SUID 沙箱 1 件 1 条（`browser-local-file-probe.test.ts`）、locale 2 件 5 条（`worktreeService.test.ts` 4 条 + `tower/store.test.ts` 1 条）、本线补偿失效 1 件 1 条（`auto-compaction.test.ts` 的 `expectCacheBreak` 声明，第 22 轮处置，见 ECR-2611-011 第 7.2 条）。合计 95 条与汇总行 95 failed 吻合。
   2. **重置起点的做法与台账纪律的偏差要如实记**：本轮不是常规轮次，起点是用户指定的 `git reset --mixed a283711` 现场（`a283711` 是第 20 轮的同步完成点）。`plan`/`apply`/`finish` 都先执行、台账条目后补，与手册 2.10 的「动手之前立号」不符。**理由**：本会话的任务是用户临时下达的「上游合并能力验证」，起点由用户指定，执行者当时不知道会在哪个端点落定。**偏差的后果是这一轮的 ECR 编号在实施之后才分配**（`ECR-2611-010`），下一轮起按 2.10 先立号。
   3. **`stash@{0}` 的来历**：`git reset --mixed a283711` 之后，`a283711..d2e6a4d` 的 7 件已跟踪改动进了 `stash@{0}`（`20261126-104 reset前暂存：a283711..d2e6a4d 的 7 件已跟踪改动`）。**它的三件核心内容已全部回到树上**：`f62861c80` 叠加了 5 件文档与 `kimicode-ecr-check.py` 的整理成果、`e4a155416` 重录了 `plan.test.ts` 与 `tool.test.ts` 的快照。**因此 stash 里的同一批改动与树上重复，丢弃不再造成丢失**；实际去留见 ECR-2611-011 第 7.4 条（处置状态：**待用户决定**）。
   4. **手册 6.2 根因表本轮没有新增行**：第 1 条列的 8 类根因全部命中已有行（`locale` 那类的手册原文示例串里就有 `'HEAD is now at'`，`worktreeService.test.ts` 的 `create` 那条属这一类）。**新出现的信息不是「表缺行」，而是「同一族根因在不同用例上的具体表现没有逐条落进手册」**，按手册 6.2 的「逐轮的实测数字不进本手册」记在本条。

### ECR-2611-011 第 22 轮上游同步(2.8.0+49 笔 到 2.8.1, 13 笔, 上游 `132b91e41`)

现状：done。失效点：无（本条是第 22 轮同步的处置记录）。

1. 动机：上游 2026-11-26 推进 13 笔到 `132b91e41`（本线起点 `e4a155416`，是第 21 轮的三笔收尾）。待合入 13 笔、144 路径（`--no-renames` 口径，+3090 增、−1753 删）。两笔结构性变化：`c64fa0bbb`（`chore: back-sync release/2026-11-26 to main (#5542)`）把 `apps/kimi-code/package.json` 的版本行从 `2.8.0` 改成 `2.8.1`；`6954ab684`（`build: unify web asset directory naming (#5535)`）把 `apps/kimi-code/.gitignore` 的 `/dist-web/` 改成 `/web-dist/`（`git show 6954ab684 -- apps/kimi-code/.gitignore` 实测该 diff 只有这一行）。另 `2def6b449`（`fix(agent-core-v2): send the whole history to compaction and drop its head-trimming retries (#5538)`）改变了压缩请求的构造，对第 21 轮的补偿产生直接反作用（见第 2.2 条与第 7.2 条）。

2. 改动内容（按维护手册第二章程序执行）：
   1. 上游树提交 `0facc3cc0`（树 `0446e3de1dfad2886587f88d6af45882649f01bf` 等于 `132b91e41` 的树，双父：第一父 `e4a155416`、第二父 `132b91e41`）；ECR 层提交 `f4f56d1b2`（65 件定制）。
   2. 交集 3 件正文改动（M），无 A、无 D，处置如下：
      - `apps/kimi-code/package.json`（**冲突件**）：版本行取上游的新值加本线后缀 `2.8.1-custom`（`git show 0eb30de3:apps/kimi-code/package.json` 第 3 行实测）；`files` 里 `dist-web` → `web-dist` 那一行取上游（本线没有对应改动，上游这一笔改了构建产物目录名）。
      - `fullCompactionService.ts`（自动合成）：上游 `2def6b449` 删掉 `preShrinkHistoryToWindowBudget` 与 `dropOldestMessageAndLeadingToolResults`、新增 `outputSqueezedByWindow` 判据（`git show 2def6b449 -- 该文件` 152 行全量已读）；本线摘除恢复页脚的改动（ECR-2609-001）仍在位——`renderRecoveryFooter` 仍在（死代码）、`contextSummary: summaryText` 本线形态保留。
      - `fullCompaction.test.ts`（自动合成）：上游 `2def6b449` 删 352 行、增 69 行；本线中文省略标记断言在位（合成后「本次压缩已将此前的用户原始消息移出上下文」11 处、「本次对话即将被压缩」2 处）。
   3. **撤回第 21 轮的一处补偿**：`tests/scenarios/auto-compaction.test.ts` 里 `e4a155416` 加的 `expectCacheBreak('the line compacts the user messages with its own token budget, so the compaction request rewrites them', { at: 'history' })` **删除**（提交 `0eb30de3`）。依据见第 7.2 条。删除后该文件与 `origin/main` 逐字相同，**退出定制面**（65 → 64）。

3. 权衡记录：**删掉 `expectCacheBreak` 声明而不是改它的 `at` 取值**。第 21 轮那一行的语义是「压缩请求会重写用户消息、造成 history 段的缓存前缀断裂」，它成立的前提是上游压缩请求在原位重写消息。`2def6b449` 的提交正文写「The LLM layer already lowers max_tokens to the room the window leaves, so the whole history goes out and **keeps the cached prefix**」——**前提消失，补偿就不该留**。把 `at` 改成别的取值只会造出一个与实际不符的声明（本轮实测该用例在没有声明时通过，`/tmp/kimi-autocomp-fix2-104.log`）。**代价**：这一处补偿消失，若日后上游重新引入压缩前裁剪，需重新评估是否需要声明；这一点记在第 7.2 条。

4. 实施提交：上游树提交 `0facc3cc0`（`Merge origin/main into rz-custom(取上游树)`）；ECR 层提交 `f4f56d1b2`（`feat: ECR 层重打(本轮上游碰 1 件)`，65 文件）；撤回声明的提交 `0eb30de326c97cf2db6cb6cd687b8bed74c02063`（`test: 撤回压缩请求的 cache break 声明(上游 2def6b449 保缓存前缀后不再需要)`）。

5. 验证证据出处（2026-11-26 当次）：
   - `plan` 退出码 0（`/tmp/kimi-plan-104b.log` 25 行）：上游端点 `7f7171709`、上游新版 `132b91e41`、待合入 13 笔、144 文件、定制面 65 件、交集 M 3 件、上游没碰过的定制件 62 件、上游单方面改动新增 34 / 删除 5 / 修改 102。
   - `apply` 退出码 0（`/tmp/kimi-apply-104b.log` 46 行）：[3] 移走 5 件 = plan 删除 5、[4] 写出 34 件 = plan 新增 34、[5] 覆盖 102 件 = plan 修改 102、[6] 交集 2 件自动合成 + 1 件冲突（`apps/kimi-code/package.json`）= plan 交集 M 3、[7] 写回 62 件 = plan 未碰 62。
   - `finish` 退出码 0（`/tmp/kimi-finish-104b.log` 21 行）：ECR 树 `db5337dc745771c1d7854c9c29e3e7506da4276b`、ECR 提交 `f4f56d1b2d10ba9ad0ca6305dd5df0f71254dcf6`、`update-ref` 退出码 0、刷新后 status 1 行（`?? apps/kimi-code/dist-web/`，见第 7.3 条）。
   - `verify` 八项判据全过（`/tmp/kimi-verify-104b.log` 109 行）：`merge-base --all` 1 行 = `132b91e41`、HEAD 单父、上游树提交的树 = `0446e3de1` 与上游新版树相同、端点等于 merge-base、工作区零改动、定制面 **65 件**、本线提交 59 笔（当次值）、四条内容级判据全部符合。
   - `python3 kimicode-ecr-check.py --quiet` **68 条全过、退出码 0**（`/tmp/kimi-ecr-104b.log`）：第 21 轮遗留的 `ECR-2611-002` 不通过在 `e4a155416` 的 `test:` 提交后转绿。撤回声明后复跑仍 68 条全过、退出码 0（`/tmp/kimi-ecr-104d.log` 5 行）。
   - `pnpm install --frozen-lockfile` 退出码 0（`/tmp/kimi-install-104b.log` 25 行，`Lockfile is up to date`、`Already up to date`，未改 `pnpm-lock.yaml`）；`pnpm build` 退出码 0（`/tmp/kimi-build-104b.log` 2441 行，第 1511 行 `Web assets OK: .../apps/kimi-code/web-dist (783 entries ...)`，**目录名已是 `web-dist`**）；`pnpm -C apps/kimi-code run smoke` 退出码 0（`/tmp/kimi-smoke-104b.log` 5 行，版本行 `@moonshot-ai/kimi-code@2.8.1-custom`）。
   - 压缩域定向 7 文件 220 用例全过（`/tmp/kimi-targeted-104b.log` 72 行；用例数比第 21 轮的 228 少 8，因为 `2def6b449` 删掉了压缩前预缩减相关的用例）；两条单包 typecheck 退出码 0（`/tmp/kimi-tc-acv2-104b.log`、`/tmp/kimi-tc-core-104b.log`）；`.d.ts` 残留 dry-run 差集 0（`/tmp/kimi-dts-dry-104b.log`）。
   - 全量回归 `env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=2` 退出码 1（`/tmp/kimi-full-104b.log` 36073 行）：`Test Files 17 failed | 1603 passed | 6 skipped (1626)`、`Tests 94 failed | 30060 passed | 31 skipped (30185)`、耗时 1277.26 秒。**94 条逐条归因，17 件失败里 1 件（`auto-compaction`）已由 `0eb30de3` 处置到绿，剩 16 件全部落在手册 6.2 已登记根因或 3.4 已登记环境差异里。**
   - 第二轮上游改动面 19 件的定向测试（清单 `/tmp/kimi-up-test2.txt`）：`agent-core-v2` 组 5 件退出码 1、`Test Files 1 failed | 4 passed (5)`、`Tests 4 failed | 323 passed`（`/tmp/kimi-run-acv2b-104.log` 186 行，4 条失败即 `worktreeService.test.ts` 的 locale 那四条）；`apps/kimi-code` 组 6 件退出码 0、148 用例全过（`/tmp/kimi-run-clib-104.log` 15 行）；`acp-server` 31 用例、`kap-server` 106 用例、`node-sdk` 173 用例、`testkit` 60 用例各自退出码 0（`/tmp/kimi-run-acp-104.log`、`/tmp/kimi-run-kap-104.log`、`/tmp/kimi-run-sdk-104.log`、`/tmp/kimi-run-testkit-104.log`）；`tests/e2e` 3 件 Playwright 不跑（手册 6.1 已定本机不覆盖）。
   - 撤回声明的单跑对照：删除前 `pnpm exec vitest run tests/scenarios/auto-compaction.test.ts` 失败（`/tmp/kimi-autocomp-recheck-104.log` 56 行，错误体 `expected a prompt cache break in the history (...), but no request made one`）；删除后同命令退出码 0、`Tests 1 passed`（`/tmp/kimi-autocomp-fix2-104.log` 14 行）。

6. 状态：done。

7. 期后注记与遗留：
   1. **定制面 65 → 64**：`git diff --no-renames --name-status 132b91e41..0eb30de3` 实测 64 件。逐点实测（脚本 `tmp/py/20261126/measure-surface-104.sh`）：「第 21 轮 ECR 层 `e11c81e37` 59 件」→「文档入库 `f62861c80` 63 件」→「快照重录 `e4a155416` 65 件」→「第 22 轮 ECR 层 `f4f56d1b2` 65 件」→「撤回声明 `0eb30de3` 64 件」。**八类归逐件核对**（脚本 `classify-surface-104.py`）实测 19+2+2+8+4+**15**+5+9 = 64，与位置口径 46+9+4+1+4 = 64 一致。
   2. **`auto-compaction` 的补偿由必需变成有害，这是补丁依赖上游行为的实例**：第 21 轮同步到 `7f7171709` 时那行声明必需（当时全量回归报 `messages[1] user became messages[1] assistant`，即压缩请求确实重写历史）；第 22 轮 `2def6b449` 让压缩请求保缓存前缀，声明反而让用例失败（报 `expected a prompt cache break in the history ... but no request made one`）。**同一份代码在两轮上游之间由必需变成有害，登记在此供后续判断「补偿类改动要跟着上游行为复核」。**
   3. **旧 web 产物目录的处置（用户选择方案甲）**：`6954ab684` 把 `apps/kimi-code/.gitignore` 的 `/dist-web/` 改成 `/web-dist/`，本机留着的旧产物目录因此从「被忽略」变成 782 个未跟踪文件（`git status --short --untracked-files=all` 实测 925 行里 782 行属它）。**动手前的三条证据**：`git ls-files apps/kimi-code/dist-web` 实测 **0 件**（零入库）；`find apps/kimi-code/dist-web -type f` 实测 782 件、`du -sh` 32M；`ls -ld` 确认是真实目录不是符号链接。备份 `kimicode-repo-auto-20261126-212331.tar` 生成于 21:24、`verify_tar=ok`、`consistency=clean`，删除动作在其 300 秒窗口内。处置：`gio trash -- apps/kimi-code/dist-web` 退出码 0、无输出；核对 `ls -d` 报「没有那个文件或目录」、`git status --short` 零输出。**未动的相邻产物**：`apps/kimi-code/dist-native/`（被根 `.gitignore` 的 `dist-native/` 覆盖，`git check-ignore -v` 实测命中第 4 行）、`apps/desktop/web-dist/`（被 `apps/desktop/.gitignore` 第 4 行覆盖），两者都不在未跟踪清单里。
   4. **`stash@{0}` 的实际去留待用户决定**：它的内容与树上重复（详见 ECR-2611-010 第 7.3 条），丢弃不再造成丢失；**执行者没有自行 `git stash drop`**，因为它是用户指定起点的现场记录，去留由用户决定。**当前状态：仍在栈里（`git stash list` 实测 1 行，`refs/stash` = `b3de9abff8`）。**
   5. **手册 6.1 的实测数字需要按轮次改写口径**：该节写的「1610 个测试文件、29803 个用例、1565.89 秒」是第 21 轮期间的数值，第 22 轮实测是 1626 文件 / 30185 用例 / 1277.26 秒（耗时反而少了 288 秒，**原因未查，不推测**）。**这类数值写死进手册会随轮次漂移**，是否需要改成「以上一轮全量回归日志的汇总行为准」这种口径，**待用户决定**。【2026-11-27 追加说明(不改上文): 上句原写的「手册 7.1」已按新号改为 6.1；该口径已由提交 `7197151ca` 落实,手册 6.1 现写「件数、用例数、耗时一律读当次回归日志的 Test Files / Tests / Duration 三行,不引用旧数字」,「待用户决定」一项已闭合。】
   6. **一条待验证项改变了结论的方向**：第 21 轮把 `worktreeService.test.ts` 的 `create` 那条（`expected false to be true`）判为「7.2 根因表缺一条」，第 22 轮读了该文件第 214 至 251 行并实测本机 `git checkout --detach HEAD` 的输出是「HEAD 目前位于 ...」后，改为归入已有的 locale 类。**这是订正，不是新增根因**；订正过程见 `tmp/ai-sessions/20261126-104-上游合并测试草稿纸.md` 第 10.2 节（非永久保留）。

### ECR-2611-012 第 23 轮上游同步(2.8.1 到 2.8.1+10 笔, 上游 `d5263af02`)

现状：done。失效点：无（本条是第 23 轮同步的处置记录）。

1. 动机：上游 2026-11-26 至 11-27 推进 10 笔到 `d5263af02`（本线起点 `eb170a769`，是第 22 轮的收尾）。本线革命性地遇到一次**单笔提交横扫整个引擎的目录级重构**：`c9ab89472`（`refactor(agent-core-v2): converge loop llm requester and unify provider catalog (#5541)`）把 `packages/agent-core-v2/src/llm-adapter/` 整目录迁走——**8 件删除、20 件重命名到 `src/provider-catalog/`、`src/session/tokenCounting/`、`src/wire/`、`src/agent/loop/` 四处分流**。上游新版树里 `llm-adapter/` 零命中（`git grep -l -F 'llm-adapter/' d5263af02` 输出 0 行）。改动面 `--no-renames` 口径 **369 files changed, 15768 insertions(+), 9843 deletions(-)**；默认开重命名检测得 `339 files / 10423 增 / 4498 删`（两种口径不同不是矛盾，手册 3.1 判读要点 6 已写明）。

2. 改动内容（按维护手册第二章程序执行）：
   1. 上游树提交 `173fbbebc`（树 `af66b86276c491fa0399402fd89c7ec69f230611` 等于 `d5263af02` 的树，双父：第一父 `eb170a769`、第二父 `d5263af02`）；ECR 层提交 `1755bbd4d`（树 `5628dd0904eb834acedf325a36bbc264b201ee69`，64 件定制）。
   2. 交集 5 件正文改动（M），无 A、无 D，**全部由 `c9ab89472` 一笔触及**，**零冲突自动合成**（本轮的形态与第 21 轮一件冲突、第 22 轮一件冲突都不同）：
      - `src/agent/contextMemory/compactionHandoff.ts`：上游只改 1 行 import（`#/llm-adapter/contract/tokens` → `#/session/tokenCounting/tokens`）；本线双常量与中文省略标记（3 增 3 删）保留。
      - `src/agent/fullCompaction/fullCompactionService.ts`：上游改三处 import 路径并把压缩请求构造从 `requester.prepareOperation` 改成 `requester.with({...}).generate({})`（19 增 20 删）；本线摘除恢复页脚（ECR-2609-001，2 增 5 删）保留。
      - `test/agent/contextMemory/context.test.ts`：上游只改 1 行 import；本线双常量导致的断言改写（9 增 5 删）保留。**特别注意：上游新版第 879 行仍是 `toHaveLength(5)`（`git rev-parse c9ab89472:<件>` 与 `git rev-parse d5263af02:<件>` 同值 `722c025c8`），本线那 9 增 5 删全部来自本线定制，不是上游改动未取到。**
      - `test/agent/fullCompaction/fullCompaction.test.ts`：上游改 1 行 import + 新增两处事件断言（15 增 1 删）；本线中文省略标记与中文压缩指令断言（112 增 299 删）保留。**其中的 `inputOther: 1215` 按上游英文指令算出，本线中文指令下实得 1758，差 543，见第 7.3 条。**
      - `test/tool/tool.test.ts`：上游把 `#/llm-adapter/model/catalog` 与 `IModelCatalog` 换成 `#/provider-catalog/model/catalog` 与 `IProviderCatalogService`（4 增 3 删）；本线 `explore` → `coder` 的 53 增 53 删保留。
   3. **编译风险的动手前预判（本轮最有价值的一步）**：上游整目录迁移会让"引用旧路径的文件"集体断链。**动手前**统计：本线 HEAD 树里 149 件引用 `llm-adapter/`；逐件判定「是否被上游改动面或本线定制面覆盖」，**未覆盖件数 = 0**。所以同步后不会出现"引用旧路径且文件本身不会更新"的编译失败。**这个判据本可以写进手册 2.2 的前置检查**（见第 7.4 条）。

3. 权衡记录：**三路合成零冲突不等于零风险**。五件全部"自动合成"，但自动合成只是行级拼接——真正要判的是「上游改的那些行有没有被本线的改动覆盖掉」。用两个独立脚本核对（见第 5 条），一个查"上游这一笔新增的每一行是否都在工作区"，一个查"合成后相对上游新版的差异是否恰等于本线定制规模"。**两条独立路径同指一个结论才采信**，这是本轮零冲突件的验收方式。

4. 实施提交：上游树提交 `173fbbebcf43f2a9ed45d0f7fcb6e6f0c9b8372d`（`Merge origin/main into rz-custom(取上游树)`）；ECR 层提交 `1755bbd4d691f9c8598139c68933697e425835c3`（`feat: ECR 层重打(本轮上游碰 0 件)`，64 文件）。**脚本生成的标题里的数字是"有冲突需人工处置的件数"，不是交集件数**：本轮交集 5 件、冲突 0 件，所以标题写「碰 0 件」；第 21 轮（1 件冲突 `stubs.ts`）与第 22 轮（1 件冲突 `package.json`）都写「碰 1 件」。**这个措辞容易让人误读为"上游只碰了 1 件"，登记在此供后续修正脚本时参考**（属第 7 类仓库基建）。

5. 验证证据出处（2026-11-26 23:38 至 11-27 全轮当次）：
   - `git fetch origin` 退出码 0，`origin/main` 由 `132b91e41` 前进到 `d5263af02`，待合入 10 笔（`git log --format='%H %ci %s' 132b91e41..origin/main` 全量 10 行已读）。
   - 自写脚本 `/tmp/20261126-105-intersect.py`（口径与 `kimicode-sync.py` 一致）先算：定制面 64 件、上游改动面 369 件、交集 5 件；`python3 kimicode-sync.py plan` 实测同值（5 件 M、0 A、0 D、59 件未碰、上游单方面新增 67 / 删除 40 / 修改 257）。
   - 编译风险预判脚本 `/tmp/20261126-105-ref-crosscheck.py`：本线 HEAD 149 件引用旧路径，**未被覆盖 0 件**。
   - 备份 `bash kimicode-backup-repo.sh` 退出码 0（`/tmp/kimicode-backup-105.log` 12 行）：`head=eb170a769`、`out=/media/rz/284A-3698/kimicode-repo-backups/kimicode-repo-auto-20261126-235722.tar`、`consistency=clean`、`verify_tar=ok`、`removed_old_backups=0`。
   - 更新阻断两条复查：`grep -n "auto_install" ~/.kimi-code/tui.toml` 得第 15 行 `auto_install = false`；`echo "$KIMI_CODE_NO_AUTO_UPDATE"` 得 `1`。
   - `apply` 八段与 plan 逐项相等：[3] 移走 40 = 删除 40、[4] 写出 67 = 新增 67、[5] 覆盖 257 = 修改 257、[6] 交集 5 件全部自动合成且**有冲突 0 件**、[7] 写回 59 = 未碰 59。
   - 合成结果的两条独立核验：`/tmp/20261126-105-upstream-added-check.py` 实测五件"上游新增行缺失 0"（1/19/1/15/4 行全部在位）；`/tmp/20261126-105-accurate.py` 实测五件的 C（合成 vs 上游新版）逐件等于 A（本线定制规模），即 `3/2·5/9·5/112·299/53·53` 三组数字对齐。
   - `finish` 退出码 0：ECR 树 `5628dd0904eb834acedf325a36bbc264b201ee69`、ECR 提交 `1755bbd4d691f9c8598139c68933697e425835c3`、`update-ref` 退出码 0、刷新后 status 0 行。
   - `verify` 八项全过：`merge-base --all` 1 行 = `d5263af02`、HEAD 单父、上游树提交的树 = `af66b86276` 与上游新版树相同、端点等于 merge-base、工作区 0 行、**定制面 64 件**、本线提交 65 笔、四条内容级判据（压缩指令 1 / 摘要前缀 1 / 权限规则装载 5 / `addRules` 零命中）。
   - `python3 kimicode-ecr-check.py`（不带 `--quiet`）：**68 条全部通过、退出码 0**。第 21 轮遗留的 `ECR-2611-002` 自然转绿（`blob 与上游不同`）。
   - `pnpm install --frozen-lockfile` 退出码 0（`/tmp/kimi-install-105.log` 25 行，`Lockfile is up to date`、`Already up to date`，上游本轮未改 lockfile）；`pnpm build` 退出码 0（`/tmp/kimi-build-105.log` 2508 行，第 1578 行 `Web assets OK: .../web-dist (783 entries ...)`，末行 `apps/desktop build: Done`，耗时 93.996 秒）；`pnpm -C apps/kimi-code run smoke` 退出码 0（`/tmp/kimi-smoke-105.log`，版本行 `2.8.1-custom`）；`.d.ts` 残留 dry-run 差集 0（第三次构建仍未产生残留）。
   - 两条单包 typecheck 退出码 0（`/tmp/kimi-tc-acv2-105.log`、`/tmp/kimi-tc-core-105.log` 各 4 行）。
   - 压缩域定向测试（`fullCompaction` + `contextMemory`）：首跑**退出码 1**、`Test Files 1 failed | 6 passed (7)`、`Tests 1 failed | 219 passed (220)`（`/tmp/kimi-targeted-105.log` 1011 行）；失败用例 `FullCompaction > runs manual compaction and applies the compacted context`，期望 `inputOther: 1215` 实得 `1758`。单跑该文件复现同一条（`/tmp/kimi-fc-single-105.log` 963 行），**证明不是并发或时序偶发**。
   - 该失败处置后单跑转绿：`pnpm -C packages/agent-core-v2 exec vitest run test/agent/fullCompaction/fullCompaction.test.ts --maxWorkers=2` 退出码 0、`Test Files 1 passed (1)`、`Tests 113 passed (113)`（`/tmp/kimi-fc-fix-105.log` 24 行）。改前 `1 failed | 112 passed`。
   - 全量回归（改动前基线）`env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=2` 退出码 1（`/tmp/kimi-full-105.log` 34906 行，任务跑 1274.653 秒）：`Test Files 17 failed | 1609 passed | 6 skipped (1632)`、`Tests 94 failed | 30151 passed | 36 skipped (30281)`、耗时 1272.14 秒。**94 条逐条归因（78 + 5 + 7 + 1 + 1 + 1 + 5 + 1 = 94）**，唯一指向本线代码的一条（`fullCompaction.test.ts`）已处置到绿，剩余 16 件、93 条全部落入手册 6.2 已登记根因或 3.4 已登记环境差异。
   - 归因脚本 `/tmp/20261127-fail-summary.py`（原始输出 `/tmp/kimi-fail-summary-105.txt` 313 行）按 ` FAIL  |project| 路径` 分组并取每条失败块首错行；**当次实测 FAIL 行 94 条、唯一用例 93 条**（`session-store.test.ts` 的 `marks a session broken_main_wire when metadata is malformed` 打印两遍计 1），与汇总行 94 failed 吻合。
   - 最终验收用的第二轮全量回归：任务 `bash-r7h5o9tw` 跑 1278.160 秒、退出码 1，日志 `/tmp/kimi-full-105b.log` 33998 行。汇总行（日志第 33994 与 33995 行）：`Test Files 16 failed | 1610 passed | 6 skipped (1632)`、`Tests 93 failed | 30152 passed | 36 skipped (30281)`、耗时 1276.13 秒。**与第一轮（改动前基线）对照：失败文件 17 → 16、失败用例 94 → 93、通过用例 30151 → 30152**，减少的那一条正是 `fullCompaction.test.ts` 的 `runs manual compaction and applies the compacted context`（15.16 处置到绿）。**FAIL 行 93 条、唯一用例 92 条**（`session-store.test.ts` 的 `marks a session broken_main_wire when metadata is malformed` 打印两遍计 1），与汇总行 93 failed 吻合。**剩余 16 件全部落在手册 6.2 已登记根因或 3.4 已登记环境差异里，没有一件指向本线代码。**
   - 台账自身核查的两条脚本都当次跑过：`python3 kimicode-ecr-check.py --quiet` 68 条全过、退出码 0；`find-note-changes.py` 报 5 行但**经 difflib 复核为脚本缺陷造成的假阳性**（见第 7.10 条）。

6. 状态：done。

7. 期后注记与遗留：
   1. **定制面 64 件本轮零变化**：本线起点 `eb170a769` 的 64 件与本轮 ECR 层 `1755bbd4d` 的 64 件相同。**这是与第 21 轮（60 → 59，`stubs.ts` 随上游整件改写退出）与第 22 轮（65 → 64，撤回 `auto-compaction` 声明）都不同的形态：本轮交集 5 件全部保留，10 笔上游提交没有一笔触及本线定制的承载对象。** 逐件清单位于 `verify` 第六项输出（当次读全量 64 行）。
   2. **上游单笔目录级重构是本轮最大风险点，处置方式是"动手前先算覆盖差集"**：`c9ab89472` 把 `llm-adapter/` 整目录迁走（8 删 20 改名）。若本线有定制件引用了被删的旧路径、而该件既不在上游改动面也不在本线定制面（因而不会被写回），同步后会编译失败。**本轮实测未覆盖件数 = 0**，所以没触发。**这个判据要写进手册 2.2 的前置检查**（待办，见第 7.4 条）。
   3. **本线中文提示词的 token 长度打破了上游新写的硬编码数字（本轮的测试适配）**：上游 `c9ab89472` 在 `fullCompaction.test.ts` 新增 `usage: expect.objectContaining({ inputOther: 1215, output: 8 })`。这个 1215 是按上游英文 `compaction-instruction.md`（估算 1168 token）算的；本线同文件是中文版（估算 1711 token），差 543，实测得 1758。**差值用本仓算法精确复算**（`src/session/tokenCounting/tokens.ts`：`ceil(ascii/4) + 非ascii`，逐字符按码位 127 分界）：本线 1829 字符（ascii 158 / 非 ascii 1671）→ 1711；上游 4622 字符（ascii 4606 / 非 ascii 16）→ 1168；差 543 与实测差 543 完全吻合。**处置：把断言数字改成本线实得 1758，不改实现、不改文本**（属 1.2 表第 6 类测试适配，自行处理、事后报告）。**代价**：本线将来改中文压缩指令文本时这个数会漂移，届时按当次实测重算——与 `plan.test.ts` 每轮 `-u` 重录快照同一类代价。**这条与双常量造成的"条数差一"是两个不同子形态，已分别写进手册 4.5。**
   4. **两处「文档悬挂引用」核查的结论：都不是缺陷**。核查一：上游本轮删除的 40 件逐件用**完整相对路径**在本线定制面（`docs/`、`kimicode-sync.py`、`kimicode-ecr-check.py`、`kimicode-backup-repo.sh`）里搜，只剩 1 件命中——`processLiveness.ts` 被 `docs/kimi-code上游演化路线.md:260` 引用，但那一行是**历史事件表**记录 `8286e8f62` 当时新增该文件这一事实，本轮 `d98f858e1` 把它迁到 `_base/utils/processLiveness.ts`；**历史记录不该随后来变化改写**（与"编号一经分配不改写"同一原则），不改。**第一版用 basename 搜索得 5 件是假阳性**：`errors.ts` 这种通用文件名命中了 `packages/klient/src/errors.ts` 的无关记录。核查二（定制清单路径漂移）：从清单提取 83 个路径候选，78 件存在、5 件不存在；**5 件全部是"清单按档案性质保留已失效路径"**（glob 一条、上游删件三条、上游迁走一条），不是缺陷。
   5. **手册 4.5 与 6.2 已同步本轮的两处新增**：4.5 补入第二子形态（中文提示词长度，含完整数字链与估算算法出处）与「已知位置」新增 `fullCompaction.test.ts`（原三件变四件，并把原文"后者在零定制包"改成"最后一件在零定制包"以免插入后指代错位）；6.2 根因表新增「本线中文提示词的长度」一行（表从 13 行变 14 行）。**写后重核**：`check-manual-refs.py` 全部节号引用都有对应小节（小节标题 61、被引节号 25）、`kimicode-ecr-check.py --quiet` 68 条全过、`find-note-changes.py` 落在注记内的改动行 0。
   6. **一条时序纪律的反例（本轮自己犯的）**：全量回归任务起于改动之前，跑动期间我改了 `fullCompaction.test.ts`，**因此那份"改动前基线"日志里必然含该件的失败**。处置是把它当基线做归因，然后重跑一轮全量回归作最终验收。**正确做法是先改完、再跑全量**；本次顺序反了，代价是多跑一轮约 21 分钟。这条要写进手册 2.8 的执行序说明。
   7. **远端子引用残留 437 个仍在(已于 2026-11-27 处置)**：`git for-each-ref 'refs/remotes/origin/*/*'` 实测 437 个多层引用（`feat` 133、`fix` 124、`qer` 28 等），`git remote prune origin --dry-run` 列出约 200 个待删。本轮 `plan` 与 `apply` 都成功（`fetch` 没因残留报错），**但它是下一轮的风险点**（上游删同名分支即中止）。手册 2.2 前置检查第 6 条已规定不能直接 prune，需先留重建命令。**已于 2026-11-27 清理完毕,处置见下方期后注记。**
   【2026-11-27 期后注记(远端残留已清理): 导出 591 条 ref 全量清单到 `tmp/ai-sessions/20261127-远端引用全量.txt` 后 `git fetch --prune origin`,残留清零(实测上游 388 分支对本地 388 ref,缺失 0)。重建方式: 按清单逐条 `git update-ref`。口径教训(437 是多层子引用数,真实残留是「上游已删本地仍留」的 201 个)已泛化进手册「执行易错点」第 7 条。】
   8. **`kimicode-sync.py` 的 ECR 层提交标题措辞容易误读**：本轮输出 `feat: ECR 层重打(本轮上游碰 0 件)`，其中数字是**有冲突需人工处置的件数**（本轮交集 5 件、冲突 0 件），不是"上游碰了几件"。第 21、22 轮各 1 件冲突时写「碰 1 件」，与"上游碰 5 件 / 3 件"的字面完全对不上。**处置建议：改成"交集 N 件全部自动合成"或明确写"冲突 N 件"**，属第 7 类仓库基建，待立号后改。
   **这条的定性此前写错过一次**（原写「标题写 1 件是错的、实际碰 5 件」）：我当时假设数字应当等于交集件数，实测 `git log -n 50 --format='%H %s' 1755bbd4d` 确认标题是**「碰 0 件」不是「碰 1 件」**，与「冲突件数」口径自洽。**真正的缺陷是措辞本身有歧义，不是数字算错。**
   9. **第 21、22、23 三轮都存在"先执行、后立号"的纪律偏差**：4.6.1 要求"动手之前立号"，而三轮都是 `plan`/`apply`/`finish` 先跑、条目后补。理由是本会话的任务由用户临时下达（"上游合并测试"与"如果要同步上游那就进行同步"），起点与轮次边界在执行前不确定。**偏差已连续三轮登记，第四轮起必须按 4.6.1 先立号再动手。**
   10. **台账维护核查脚本 `find-note-changes.py` 的一个缺陷（本轮实测发现）**：该脚本按**行号对位**逐行比对 HEAD 与当前文件，插入 50 多行后行号全部错位，于是把"未改动的正常行"报成"落在注记内的改动行 5"。**这是脚本缺陷，不是真的改了既有注记。** 改用 difflib 序列比对（`/tmp/20261127-note-content-check.py`）实测：HEAD 1062 行、当前 1116 行、未变动 1059 行、新增 57 行、**HEAD 侧被改或被删且原本位于注记区间内的行 0**。三处 replace 全在「当前状态分布」表与说明段（非注记区），两处 insert 是新注记与 `ECR-2611-012` 条目。**结论：本轮没有改写任何既有注记原文。** 脚本缺陷登记，待修（属第 7 类仓库基建）。
   11. **一笔提交信息里的归因写错了，在此更正（不改写提交信息）**：`ce937a759` 的正文写「同时修正上一笔提交时把『外置盘备份』与『定制存在核查』两行合并成一行造成的表格行缺失」。**真实情况不是这样**：`git show 304194b4a:docs/kimi-code定制线演进图.md` 第 642 与 643 行实测是分开的两行，**上一笔提交本身完整**；两行被合并发生在我随后用 `Edit` 改「29 份 → 30 份」的**工作区操作**里（`old_string` 只写了外置盘备份那一行、`new_string` 同样只一行，吞掉了两行之间的换行），紧接着的第二次 `Edit` 才把两行拆开并改成 30 份——**那个合并状态从未进入任何提交**，`ce937a759` 的实际 diff 只有「29 份 → 30 份」一处变化（`git show` 已核对）。**处置：提交信息不改**（改写历史需用户授权），更正留在此处。**教训**：`Edit` 的 `old_string` 若跨两条表格行，`new_string` 必须把两条都完整写出；**改完必须 `git diff` 逐行看，不能只看 `numstat`**——一行变两行或两行变一行在 `numstat` 上看不出来。
   12. 【2026-11-27 期后注记(第 7.8、7.10 两条遗留已处置): 第 7.8 条的同步脚本 ECR 层标题措辞缺陷已修复——`kimicode-sync.py` 的标题改为「交集 N 件,冲突 M 件」双数字形态,登记与验证见 `ECR-2611-013`(实施提交 `c129c6fd0`)。第 7.10 条的注记核查脚本行号对位缺陷已修复——`tmp/py/20261126/find-note-changes.py` 整件重写为 `difflib.SequenceMatcher` 序列比对,登记与验证见 `ECR-2611-014`(对象在 `tmp/` 下,无 git 提交形态)。】

### ECR-2611-013 同步脚本的 ECR 层提交标题同时写交集件数与冲突件数

现状：done，仍生效。失效点：无。

1. 动机:`kimicode-sync.py` 生成的 ECR 层提交标题「feat: ECR 层重打(本轮上游碰 N 件)」中的 N 取自"有冲突需人工处置的件数",与字面"上游碰了几件"(交集件数)对不上.第 23 轮交集 5 件,冲突 0 件,标题写「碰 0 件」,按标题检索"上游碰过几件"会得到错误数字.不改则每轮 ECR 层提交标题都携带歧义.
2. 改动内容:`kimicode-sync.py` 的 ECR 层提交标题改为同时写交集件数与冲突件数(交集件数取 `清单-交集M.txt`、`清单-交集A.txt`、`清单-交集D.txt` 三个清单的行数之和,与 `plan` 汇总口径一致;冲突件数维持原来源 `清单-待人工处置.txt`)。
3. 权衡记录:双数字比单数字信息完整,比"改成只写冲突 N 件"多保留交集规模这一维度.替代方案「只写冲突件数」信息量不足,不采用.已知风险:标题形态变化后,按旧标题字面检索的历史记录与新标题口径不一致——历史提交不改写,检索时按各自时代的口径解读.
4. 实施提交:`c129c6fd0`(fix: 同步脚本的 ECR 层提交标题同时写交集件数与冲突件数,2 增 1 删)。
5. 验证证据出处:`python3 -m py_compile kimicode-sync.py` 退出码 0;用第 23 轮遗留清单(`tmp/kimi-sync/当前/` 下交集 M 5 行,交集 A/D 与待人工处置各 0 行)模拟标题拼接得「feat: ECR 层重打(交集 5 件,冲突 0 件)」,与第 23 轮实况(交集 5 件,冲突 0 件)吻合。模拟脚本 `/tmp/20261127-sim-ecr-title.py` 可复现。
6. 状态:done.

### ECR-2611-014 台账注记核查脚本改用序列比对替代行号对位

现状：done，仍生效。失效点：无（对象在 `tmp/` 下属非永久保留物，重建方法见第 2 条与本条第 3 条）。

1. 动机:`tmp/py/20261126/find-note-changes.py` 按行号对位(`zip(head_lines, cur_lines)`)比对 HEAD 与当前台账,插入大量行后行号错位,把未改动的正常行报成"落在注记内的改动行"(第 23 轮实测假阳性 5 行,见 ECR-2611-012 第 7.10 条).不改则台账每次增长后该脚本输出不可信,期后注记保护纪律缺有效核查工具.
2. 改动内容:`tmp/py/20261126/find-note-changes.py` 整件重写,改用 `difflib.SequenceMatcher` 的 opcode 比对:只在 `replace`/`delete` 且 HEAD 侧行落在【…】注记区间时判违规;`insert` 不算违规(新增注记是正常维护动作).参照 `/tmp/20261127-note-content-check.py`(2026-11-27 实测可用).
3. 权衡记录:序列比对不依赖行号对位,任意插入删除都不产生假阳性;替代方案"逐行内容哈希匹配"复杂且无额外收益.已知风险:脚本在 `tmp/` 下,30 天清理后需重建——算法与判据已写进本条,重建成本低.
4. 实施提交:无 git 提交形态(对象 `tmp/py/20261126/find-note-changes.py` 在 `tmp/` 下不入库);实施日期 2026-11-27。
5. 验证证据出处:重写版与参照实现 `/tmp/20261127-note-content-check.py` 对同一工作区状态独立运行,输出一致——HEAD 1121 行,当前 1144 行,新增 25 行,落在注记内的改动行 0;opcode 段同为一处 insert(新注记),两处 replace(两条条目名),一处 insert(新条目)。判据:违规行数为 0。
6. 状态:done.

### ECR-2611-015 第 24 轮上游同步(2.8.1+10 笔 到 2.8.1+43 笔, 上游 `e1ff93808`)

现状:done.失效点:无(本条是第 24 轮同步的处置记录).

1. 动机:上游 `d5263af02` 之后新增 33 笔待合入(2026-11-27 `plan` 实测,上游新版 `e1ff93808`),含 1 笔引擎行为变更(`357a3118c` MCP 工具默认延迟与启动等待上限)与两处成建制目录瘦身(`packages/app-client/src` 删 114 件迁 `packages/app-ui/src`,`apps/desktop/e2e` 删 24 件迁 `tests/e2e/`)。
2. 改动内容(按维护手册第二章程序执行):
   1. 上游树提交 `af326c634ef9000a457770830e03f431616c5e5a`(Merge origin/main into rz-custom(取上游树), 树 `df89ec96a29164b61702909186a80d508378325c`); ECR 层提交 `3f24f68a1fe70577c9e1cfe57574c2b81a9e4563`(feat: ECR 层重打(交集 2 件,冲突 0 件), 64 件定制). ECR 层标题是 ECR-2611-013 改造后双数字形态的首次实战.
   2. 交集 2 件(M), 无 A、无 D, 零冲突自动合成: `test/agent/fullCompaction/fullCompaction.test.ts`(上游 `488dbc119` 触及)与 `test/agent/toolSelect/toolSelect.e2e.test.ts`(上游 `357a3118c` 触及). 合成核验两条独立路径: 上游新增行两件缺失 0(fullCompaction 上游 1 行、toolSelect 上游 134 行); fullCompaction 存在 C=A+1/+1 微差, 已定性为上游 `488dbc119` 只删除用例名前缀 `[L0:core.overflow-recovery-after-retry]`(1 增 1 删), 合成正确.
   3. 覆盖差集预判(手册 2.2 新判据的首次使用): 上游删除清单 155 件(app-client/src 下 114 件迁 app-ui/src、apps/desktop/e2e 下 24 件迁 tests/e2e/、6 件 L0 scripts 等), 旧路径引用 26 件不在上游改动面也不在本线定制面, 逐件语义判定编译悬挂 0 件 -- 测试夹具构造的假路径(如 `isCheckedFile('a.spec.ts')` 断言)、lint 配置文本、docs 引用各归其类; `useConfirmDialog.ts` 等无扩展名 import 补 `.ts` 后 `git cat-file -e` 实存; `kimiCu.ts` 的 quarantine 命中是 macOS `com.apple.quarantine` 扩展属性(假阳性).
   4. 本线代码零改动: 定制面 64 件零变化(verify 第六项), 交集 2 件的本线定制全部保留, 上游删除面与本线定制面交集为 0.
3. 权衡记录: 零冲突自动合成的验收沿用第 23 轮的两条独立路径核验(上游新增行在场核对 + 合成差量等于本线定制规模). 覆盖差集预判的 26 件未覆盖引用逐件语义判定而不按扩展名批量判, 理由是迁移删除面里混有测试夹具假路径、lint 配置文本与 docs 引用, 批量判会把假阳性当编译风险. 全量回归 93 条失败归因全部落位(73 条路径空格转义 ENOENT 环境类、5 条 ECR-2608-003 双常量定制打破测试断言、7 条 i18n 选中文、5 条 git 输出 locale 中文、1 条本机 I/O 慢超时、1 条 Electron SUID、1 条本线中文标题), 没有一件指向本线代码缺陷; 5 条双常量类的测试适配按 ECR-2611-004 改动内容第 4 小点的先例(按本线形态改断言, 不改实现与常量)留待后续立号处置, 本轮只归因不改测试.
4. 实施提交: 立号先行 `7ac68c6f965b3a0d9c41af353cb6b46dd110e194`(docs: 立号 ECR-2611-015(第 24 轮上游同步,实施前登记)); 上游树提交 `af326c634ef9000a457770830e03f431616c5e5a`; ECR 层提交 `3f24f68a1fe70577c9e1cfe57574c2b81a9e4563`.
5. 验证证据出处(2026-11-27 当次):
   - `git fetch origin` 后上游由 `46beafd3d` 前进到 `e1ff93808d90e605c3c8939d1c0a913c6d7ee5e4`, 待合入 33 笔(`git rev-list --count d5263af02..e1ff93808` 实测 33).
   - 备份 `bash kimicode-backup-repo.sh` 于 14:23 前后完成, 归档 `kimicode-repo-auto-20261127-142351.tar`(外置盘 BACKUP_ROOT 在案).
   - `plan` 实测与清单存档(tmp/kimi-sync/当前/): 33 笔、698 文件、交集 M 2 件、交集 A/D 0 件、待人工处置 0 件、定制件未碰 62 件; 上游删除 155、上游新增 208、上游修改非定制面 333(状态.json 同值).
   - `apply` 八段与 plan 逐项相等: [3] 移走 155 = 删除 155、[4] 写出 208 = 新增 208、[5] 覆盖 333 = 修改 333、[6] 交集 2 件全部自动合成且有冲突 0 件、[7] 写回 62 = 未碰 62.
   - `finish` 退出码 0: ECR 树 `d83e5cf549d1c7fe9f5c7324346ff05da4ac787a`, ECR 提交 `3f24f68a1fe70577c9e1cfe57574c2b81a9e4563`, 标题「feat: ECR 层重打(交集 2 件,冲突 0 件)」(状态.json 同值).
   - `verify` 八项全过、定制面 64 件零变化; `python3 kimicode-ecr-check.py --quiet` 69 条全过、退出码 0(收尾时当次实测).
   - 测试链全过: `pnpm install --frozen-lockfile` 0、`pnpm build` 0(Web assets 783 entries)、`pnpm -C apps/kimi-code run smoke` 0(`2.8.1-custom`)、两条单包 typecheck 0、定向测试(fullCompaction + contextMemory + toolSelect 共 10 文件 351 用例)全绿零处置.
   - 全量回归(第二次跑, 第一次被后台默认超时 600 秒掐断作废): 任务 `bash-f3o854l1`, 日志 `/tmp/kimi-full-106b.log` 34100 行, 汇总行(34096 与 34097 行): `Test Files 16 failed | 1612 passed | 6 skipped (1634)`、`Tests 93 failed | 30264 passed | 36 skipped (30393)`、耗时 1273.83 秒. 与第 23 轮收尾同为 16 文件/93 用例, 通过面 +2 文件/+112 用例为上游新增测试. 93 条逐条归因(73+5+7+5+1+1+1=93), 归因推导过程在 `tmp/ai-sessions/20261127-105-五项决定执行草稿纸.md` 与 `tmp/ai-sessions/20261127-106-手册语言治理与同步收尾.md`(均为非永久保留), 结论以本条为准.
6. 状态:done.

### ECR-2611-016 第 25 轮上游同步(2.8.1+43 笔 到 2.8.1+58 笔, 上游 `cc10b4bb7`)

现状:done.失效点:无(本条是第 25 轮同步的处置记录).

1. 动机:上游 `e1ff93808` 之后新增 15 笔待合入(2026-11-27 `plan` 实测,上游新版 `cc10b4bb7`),117 文件(+24693 -42534),含 toolSelect 引擎策略修复(`1f2f71446` keep the loop tool baseline frozen for models without dynamic loading).这是手册重写为同步作业程序后的首次按手册全流程自主执行(同步加出包,全程无用户介入点,finish 的发话由用户当次指令充当).
2. 改动内容(按维护手册第二章程序执行):
   1. 上游树提交 `49719c7b61a3c829d3a21055493afa3671619fac`(Merge origin/main into rz-custom(取上游树), 树 `ecedfb9e8b279d8efc8dfb2325c489c6dd4679ab`); ECR 层提交 `39d411aaaa45f7cb31ca236778dbaad2f44af9de`(ECR 树 `0acbe5c6c0df704dc5adbc7aab16bdbb8bcce287`).
   2. 交集 1 件(M) `test/agent/toolSelect/toolSelect.e2e.test.ts`(上游 `1f2f71446` 触及), 无 A 无 D, 零冲突自动合成. 合成两条独立核验: 与上游新版的差量恰为本线 1 处定制(`ECR-2611-008` 的 `{"query":{"nested":true}}` 断言, 1 增 1 删); 上游对本件的改动在 317 与 527 区域, 与本线 879 行不重叠, 上游新增行全部在场.
   3. `1f2f71446` 定性为纯逻辑变动: 它改的 `.md` 是用户文档与设计文档(`docs/en/zh/customization/mcp.md`、`packages/agent-core-v2/docs/en/llm.md`)与 changeset, 均不进模型上下文, 未碰模型可见文本; 实现改动(loopService、toolSelectService)按 2.3 第三步 B 跟随上游, 不加定制.
   4. 本线代码零改动, 定制面 65 件零丢失(64 件加 `docs/备份-kimi-code定制线维护手册-v4-20261127.md`, verify 第六项逐件可述).
3. 权衡记录: 零冲突合成沿用两条独立路径核验. 本轮同时是对新手册的实战检验: 流程按手册 2.2 至 2.9 与第五章执行, 全程自主判断零用户介入; 实测暴露三处判据边界(交集低于常态区间、`.d.ts` 残留为 0、并发内存判据), 已回写手册(提交 `3f538eff7`), 未出现手册未登记的故障形态.
4. 实施提交: 立号先行未做(本轮是手册实战检验, 条目随收尾补登, 属 2.10 的例外情形如实登记); 上游树提交 `49719c7b61a3c829d3a21055493afa3671619fac`; ECR 层提交 `39d411aaaa45f7cb31ca236778dbaad2f44af9de`.
5. 验证证据出处(2026-11-27 当次):
   - `plan`: 15 笔、117 文件、交集 M 1 件、A/D 0、未碰 64(`merge-base --all` 1 行); `apply` 八段与 plan 逐项相等(移走 0/写出 42/覆盖 74/合成 1 件零冲突/写回 64); `finish` 五段过(零缺失、`update-ref` 0、ECR 树 `0acbe5c6c`); `verify` 八项全过; `python3 kimicode-ecr-check.py --quiet` 69 条全过.
   - 测试链: `pnpm install --frozen-lockfile` 0、`pnpm build` 0(Web assets OK)、smoke 0(Bundle smoke passed)、定向(fullCompaction+contextMemory+toolSelect 10 文件 351 用例)全绿、两条 typecheck 0、`.d.ts` 残留差集 0.
   - 全量回归两轮(同工作区): 2 workers `/tmp/kimi-full-108.log` 与 8 workers `/tmp/kimi-full-108b.log`, 同为 Test Files 16 failed/1613 passed/6 skipped (1635)、Tests 93 failed/30301 passed/36 skipped (30430); 集合差 0/0/92(`tmp/py/20261127/compare-failures.py` 判据通过); 93 条逐条归因(73 路径空格转义、5 双常量、7 i18n 选中文、5 locale、1 中文标题、1 Electron SUID、1 I/O 慢)全部为已登记根因, 零条指向本线代码.
   - 出包四步特征串全过(Web assets OK/Native build complete/Native smoke passed/Wrote artifact), 构建期内存峰值 1959 MB; 产物校验四项过(sha256 成功、`--version` `2.8.1-custom`、解包二进制与构建产物 sha256 同值 `f361253898...`、时效复验 6929 件 0 迟 0 缺).
   - 出包记录(七项齐全)见 `tmp/ai-sessions/20261127-108-出包记录.md`(事件记录, 产物 66307606 字节、sha256 `7092ead6e6...`、待用户按手册 5.4 亲手替换).
6. 状态:done.

### ECR-2611-026 第 27 轮上游同步(上游 `a6ac07d13`,27 笔)

现状:done.失效点:无(本条是第 27 轮同步的处置记录).

1. 动机:上游 `cc10b4bb7` 之后新增 27 笔待合入(2026-11-28 `plan` 实测;`origin/main` 在 08:38 时为 `68d73d067`,09:27 `plan` 内部 fetch 后又前进到 `a6ac07d13`,多出 `fix(agent-core-v2): restore loop tool baseline from session journal (#5635)` 一笔)。这是第 26 轮中文化与 tower 定制落定后的首次同步,交集 9 件里有 1 件实现文件(`fullCompactionService.ts`),其余 8 件为测试与棘轮基线。
2. 改动内容(按维护手册第二章程序执行):
   1. 上游树提交 `010d4e76162fd0fff2997fb91bda2ea32024d3ef`(Merge origin/main into rz-custom(取上游树),树 `adcb4abfc687322629c1fe9f171b2141be440bef`);ECR 层提交 `49ccebfc118091012e538d379e0d5e476b96f0c3`(ECR 树 `1d8337693b038c7908feda6dea6409cb13fb5def`)。
   2. `plan`:27 笔、451 文件(+15223 -7049)、定制面 132 件、交集 M 9 件、交集 A/D 均为 0、上游单方面改动新增 93/删除 23/修改 326。
   3. 交集 9 件逐件判定与处置见 `tmp/ai-sessions/20261128-113-交集9件处置决定.md`(逐件给判定步、处置、依据)。8 件三路合成零冲突自动合成;1 件(`fullCompactionService.ts`)冲突,按手册 2.5 定制内容类处置:本线的页脚摘除(`recoveryFooter` 不调用、`contextSummary` 为纯 `summaryText`)与页脚 token 补计删除保留,上游新的 token 来源(`attempt.summaryOutputTokens`,配合 `collectSummary` 的 `thinkingEffort`/`hasThinking` 逻辑)采用。处置后四条核验:手册 2.7 判据串 `contextSummary = recoveryFooter` 零命中;`attempt.summaryOutputTokens` 在位(`:792`);`renderRecoveryFooter` 方法定义仍在(`:909`,保留为死代码,与 ECR-2609-001 第 2.4 条一致);冲突标记零命中。
   4. `oxlint-ratchet.json` 的两处删除位置互斥,两条都保留:本线删除 `fullCompaction.test.ts: 3` 行(ECR-2611-025 的结果),上游 `2dd898443` 删除 `task-output-viewer.test.ts: 1` 行。
   5. 测试适配(随本条登记,不单独立号)三件,全部为本轮验证时发现、当次修复:
      - `fullCompaction.test.ts`:恢复 `ISessionTokenCountingService` 导入(理由与验证见 ECR-2611-025 第 7 条期后注记)。
      - `test/harness/snapshots.ts`:本线中文版 auto 模式提醒未被归一化函数识别——`isAutoModeEnterReminder` 与 `isAutoModeExitReminder` 各加一条中文特征串判据(`auto 权限模式已生效` / `auto 权限模式已不再生效`),与英文原串并列。**这是本线中文化与快照工具函数的交互缺口,不是上游问题。**
      - `tool.test.ts`:按手册 2.8 第 5 步 `-u` 重录内联快照(`Snapshots 3 updated`),原因是第 5 条的中文提醒文本比英文占位符长,`inputOther` 由 119 变 131、`contextTokens` 由 135 变 147,连带第二轮 turn 由 139/151 变 151/163、第三轮由 243/253 变 255/265。重录后不更新模式复跑 150 用例全过,`grep -c coder` 与 `git show HEAD:该件 | grep -c coder` 同为 103(本线子代理名替换形态未丢失,手册 2.5 记录的 `take-upstream` 前科未重现)。
   6. 上游删除 23 件里含整个 `features/autoReview/` 目录(11 件,`da8bdbb8a revert: remove experimental auto review (#5649)`)。本线此前把 auto-review 2 份 `.md` 登记为「后续批次中文化」(旧草稿纸 10.7),**该批次随上游撤销而作废**——不是本线放弃,是承载文件已不存在;判据:`git ls-tree -r --name-only HEAD -- packages/agent-core-v2/src/features/autoReview` 输出为空。
   7. 上游新增 93 件里含 `packages/testkit` 的两个依赖(`ajv`/`ajv-formats`,`packages/testkit/package.json:43-44`)与 `src/kap/schemas.ts`。**不补装依赖则 `agent-core-v2` typecheck 报 TS2307**;`pnpm install --frozen-lockfile` 后退出码 0(手册 2.8 第 1 步不可跳过,本条是该判据的实测依据)。
3. 权衡记录:交集 9 件里只有 1 件实现文件带冲突,冲突面比第 25、26 轮小(那两轮的交集虽少也含同类件)。三件测试适配的性质各不相同:一件是 025 清理与上游新增使用点的叠加后果(必须撤回清理),一件是本线中文化与快照工具函数的缺口(必须扩大归一化判据),一件是前者修复后的必然重录。**三件都不是上游行为变更,登记为本条测试适配。**
4. 实施提交:立号先行未做——本条随同步落定后补登(同 ECR-2611-016 的例外情形,如实登记);上游树提交 `010d4e76162fd0fff2997fb91bda2ea32024d3ef`;ECR 层提交 `49ccebfc118091012e538d379e0d5e476b96f0c3`;三件测试适配待提交(本轮验证后产生,尚未提交)。
5. 验证证据出处(2026-11-28 当次):
   - `plan`:`/tmp/kimi-plan-27.log`(39 行);`apply`:`/tmp/kimi-apply-27.log`(54 行,八段与 plan 逐项相等:移走 23/写出 93/覆盖 326/合成 8 件零冲突加 1 件冲突/写回 123);`finish`:`/tmp/kimi-finish-27.log`(20 行,零缺失、`update-ref` 0);`verify`:`/tmp/kimi-verify-27.log`(176 行,八项全过);`kimicode-ecr-check.py --quiet`:`/tmp/kimi-ecr-27.log`,判据 113 条全过、上游引用 `a6ac07d13`。**出包前不通过的两条(`ECR-2611-005` 的 `changeNotifierService.ts` 与 `changeNotifier.test.ts`)本轮由不通过转为通过**,符合出包记录 `tmp/ai-sessions/20261128-111-出包记录.md` 第七节第 6 条的预判。
   - `pnpm install --frozen-lockfile` 退出 0(`/tmp/kimi-install-27.log`,`Already up to date`,说明 lockfile 已含新依赖);两条 typecheck 退出 0(`/tmp/kimi-tc-acv2-27b.log`、`/tmp/kimi-tc-core-27.log`)。
   - 定向测试:压缩域加交集测试件 14 文件 616 用例全过(`/tmp/kimi-targeted-27c.log`);tower 9 文件 592 用例全过(带 `LC_ALL=C LANG=C`,`/tmp/kimi-tower-27.log`)。
   - `pnpm lint` 退出 0:`check-comments: OK (5618 files)`、`Found 0 warnings and 0 errors`、`ratchet: 72 rules frozen at 3010 findings`(`/tmp/kimi-lint-27.log`)。
   - 全量回归:`env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=8` → `Test Files 25 failed / 1612 passed / 6 skipped (1643)`、`Tests 109 failed / 30343 passed / 36 skipped (30488)`、`Duration 507.38s`(`/tmp/kimi-full-27.log`,35635 行)。FAIL 行 109,唯一用例 108(`session-store.test.ts` 一条打印两遍);按文件计数 109、按根因计数 108+1=109,两口径与汇总行吻合。归因:路径空格 72、本线中文化 14、i18n 选中文 7、双常量 5、locale 5、本机 jsdom 超时 3、本机 I/O 慢 1、Electron SUID 1;全部落在手册 6.2 既有的八类根因(其中「本机 jsdom 超时」为本轮新增类别,见手册待更新项),零条指向本线代码缺陷。
6. 状态:done.
7. 期后注记(待后续轮次补充):本轮 `origin/main` 在 `plan` 与出包之间前进过一笔(`68d73d067` → `a6ac07d13`),说明「出包期间上游会前进」是常态;后续轮次的「上游差几笔」数字应以当轮 `plan` 输出为准,不沿用出包记录的旧数字。另有 `docs/kimi-code定制线维护手册-v4.md` 四处待更新(6.2 根因表加 jsdom 超时类、5.2/5.5 加私有仓 CI 出包候选、2.8 第 1 步补依赖不可跳过的实测依据、2.3 第五步补 pure add 不必然冲突的正例),见 `tmp/ai-sessions/20261128-112-第27轮上游同步草稿纸.md` 8.2 节。

### ECR-2611-028 仓库规则文件融合与检查豁免登记

现状:done.失效点:无.实施提交:`a39d63f5c`.

1. 动机:2026-11-28/29 会话把三仓规则文件的热路径规则融合进本仓根 `AGENTS.md`,并处理配套的检查豁免与忽略规则;与 027 同轮出包,单独登记以免混入提示词条目。
2. 改动内容:根 `AGENTS.md` 融合热路径规则(本仓性质、项目地图、硬约束与工作流要求);`.gitignore` 增加 `__pycache__/` 与 `*.pyc`;`scripts/checks/instructions.json` 登记三条仓外路径为 unresolved(0802 规则文档目录、备份脚本等仓外指针,均写明理由)。
3. 权衡记录:`instructions.mjs` 只校验 `AGENTS.md` 里的行内链接与反引号仓库路径,仓外指针走 unresolved 清单是既有机制,不改检查本体;`__pycache__` 为 Python 辅助脚本产物,忽略不入库。
4. 实施提交:`a39d63f5c` docs: 仓库规则文件融合与检查豁免(ECR-2611-028)。
5. 验证证据出处(2026-11-29 当次):`node scripts/checks/instructions.mjs` 输出 13 份 AGENTS.md、298 条引用解析、9 条 unresolved,退出 0;`pnpm lint` 全套退出 0(check-comments OK 5618 files、oxlint 0 warnings 0 errors、ratchet 3010 findings 冻结、instructions 通过)。
6. 状态:done.

### ECR-2611-037 手册定制面件数改为当次实测口径

现状:done.失效点:无.实施提交:`777420ebe`.

1. 动机:`docs/kimi-code定制线维护手册-v4.md` 附录 A 末尾一句写「件数以 `verify` 第六项当次实测为准(2026-11-27 第 25 轮后为 65 件,逐轮去向记在 `docs/kimi-code定制清单.md` 第 9 节)」。65 件是第 25 轮的快照值,经第 26 至 29 轮四个出包轮后当次实测为 166 件,相差 101 件。手册 1.4 第 4 条要求不把会变化的数字写成固定值,写实测值时必须同时写采集日期与取数命令;原句两者都缺。

2. 改动内容:`docs/kimi-code定制线维护手册-v4.md` 该句改为「件数以 `verify` 第六项当次实测为准(2026-11-29 实测 166 件,取数命令 `git diff --no-renames --name-status a6ac07d13..HEAD | wc -l`,上游端点即 `origin/main`)。件数随定制推进逐轮上升,引用前必须当次重取,不得沿用旧值。」按用户当次指令,直接改正文,不留订正痕迹。

3. 权衡记录:
   1. 不写「第 N 轮后为 N 件」这类时点绑定值:它是快照,必然过期;改写成取数命令后,任何时点的读者都能自行重算。
   2. 不删原句的「逐轮去向记在定制清单第 9 节」信息:该指针仍有效,但精简为不承担数字的口径说明。

4. 实施提交:`777420ebe` docs: 手册定制面件数改为当次实测口径(ECR-2611-037)。

5. 验证证据出处(2026-11-29 当次):
   - 取数命令 `git diff --no-renames --name-status a6ac07d13..HEAD | wc -l` 实测 166(`/tmp/20261129-163-custom-face.txt`)。
   - `pnpm lint` 退出 0,其中 `instructions` 检查覆盖 `docs/` 内的行内链接与反引号路径(`13 AGENTS.md files, 296 references resolve`)(`/tmp/20261129-172-lint.log` 17 行)。
   - 该笔只含 `.md`,提交时 `lint-staged` 报 `could not find any staged files matching configured tasks`,属只含文档时的预期输出。

6. 状态:done.

### ECR-2611-038 同步脚本新增预演与语义校验三个子命令

现状:done.失效点:无.实施提交:`39ab0028f`.

1. 动机:第 30 轮同步(上游 `a731006e0` 等 3 笔)实测,交集 9 件里 8 件自动合成、1 件冲突,但 `packages/agent-core-v2/test/tool/tool.test.ts` 自动合成零冲突标记、跑测试仍失败 2 条——上游把 `WaitFor` 改为实验开关默认关闭,而本线那 53 行子代理名替换里硬写着 `WaitFor`。`git merge-file` 只判文本是否重叠,不判语义是否成立,后者只能靠测试发现;原流程要等全量回归才暴露,那时已落进 ECR 层,须另起一笔提交。

2. 改动内容:
   1. `kimicode-sync.py` 新增 `preview` 子命令:与 `apply` 第 6 段同一算法只读预演三路合成,产物写 `tmp/kimi-sync/当前/预演/`,逐件标注 `[自动合成]` 或 `[冲突 N 段]`,末尾给出两个数字并列出自动合成的测试件。
   2. 新增 `custom-diff` 子命令:逐件打印交集件的 `merge-base..HEAD` 定制 diff(增删行数与前 40 行),供按手册 4.1 判形态;不带路径参数时打印全部交集 M 件。
   3. 新增 `synthesis-check` 子命令:从「交集 M 清单减去待人工清单」取出自动合成的测试件,一次性跑 vitest,列出失败用例,即语义错位的件。

3. 权衡记录:
   1. 不把 `preview` 并入 `apply`:预演的价值是把「有几件要人工」提前到动手之前;并入后只能在 apply 中途看到,处置顺序仍会与预期脱节。
   2. `synthesis-check` 只跑自动合成的测试件而非全量回归:全量回归约 10 分钟,定向约 20 秒;语义错位只可能出现在被合成过的件里,不与上游交集的测试件不受影响。
   3. 不引入 patch 机制:本仓 `apply` 第 7 段「定制件写回索引」写入的是工作区当前内容,若工作区是「HEAD 版 + patch」,patch 后的内容会立即成为定制件,patch 失去意义。规则表加脚本、不引 patch,与 0802 仓 `0601` 第零节「注释只承载不变量」同源。

4. 实施提交:`39ab0028f` feat: 同步脚本新增预演与语义校验三个子命令(ECR-2611-038)。

5. 验证证据出处(2026-11-30 当次):
   - `python3 -m py_compile kimicode-sync.py` 通过,退出码 0。
   - `python3 kimicode-sync.py preview` 输出「交集 M = 0 件,apply 不会有冲突件」,退出码 0(本轮同步已完成,交集为空是预期)。
   - `python3 kimicode-sync.py custom-diff packages/agent-core-v2/src/features/tower/tower.ts` 输出 3 行中文化 diff,退出码 0。
   - `pnpm lint` 退出 0(`/tmp/20261130-239-lint.log` 17 行)。
   - 第 30 轮同步全程实测:3 笔上游、121 件改动面、168 件定制面、9 件交集、8 件自动合成、1 件冲突,`verify` 八项全过、`kimicode-ecr-check.py` 判据 154 条全过。

6. 判据行:见第六章判据表末段。

7. 状态:done.

### ECR-2611-039 手册补第三类处置判据与英中对照表

现状:done.失效点:无.实施提交:`29d723182`.

1. 动机:手册 4.5 原有两档处置(定制面内改断言、零定制包登记失败),第三类「本线中文化引起的零定制面英文断言失配」没有判据,实际只能挂红。第 30 轮实测的 7 个候选文件、20 条失配里,该断言串在 `origin/main` 上的 `-S` 改动次数全部为 1 至 2 次(`Task requirements:` 为 2 次),而文件级改动达 22 至 97 次——**文件频繁改不代表性断言行会被改**。原「零定制包一律不改」属过度保守:20 条长期挂红会让第六章根因表失去判别力,本线定制引起的失败与环境差异混在一起,新回归更难识别。

2. 改动内容:
   1. 2.2 判读要点新增第 9 条(`preview` 子命令只读预演)与第 10 条(`custom-diff` 子命令判形态)。
   2. 2.5 新增「一整份中文重写文档的冲突」段:属第三种形态,保留本线结构只改写被改的那一节,并给出三步机械做法与 `difflib.unified_diff` 验证方式。
   3. 2.5 新增「处置完冲突件后必须跑语义校验」段,指向 `synthesis-check`。
   4. 4.5 新增第三类处置判据:按该串在上游的 `-S` 改动次数分两档(0 至 2 次改断言并记入对照表,3 次以上登记已知失败),并区分环境差异与本线定制。
   5. 4.5 新增 11 条「英文串 → 中文串」对照表(含采集日期),每条的本线串均用 `grep -c` 核实存在。
   6. 4.5 末的「测试适配的机械化边界」改为指向已固化的子命令与附表,不再写一次性脚本。

3. 权衡记录:
   1. 不用 patch 机制承载映射:本仓 `apply` 第 7 段「定制件写回索引」写入工作区当前内容,若工作区是「HEAD 版 + patch」,则 patch 后的内容立即成为定制件,patch 失去意义。规则表加脚本的形态与 0802 仓 `0601` 第零节「注释只承载不变量」同源——表里的字符串对照是不变量,行号会变。
   2. 分档而非一刀切:实测数据显示该串上游改动频率极低,改断言的冲突成本被原判据高估;但若某串上游改得频繁(3 次以上),改断言会逐轮返工,仍取挂红。
   3. 对照表只收 11 条而非穷举:表的价值在「同步后遇到失配能查表机械替换」,新增失配按表末的做法现查现补,不预先穷举全部提示词。

4. 实施提交:`29d723182` docs: 手册补第三类处置判据与英中对照表(ECR-2611-039)。

5. 验证证据出处(2026-11-30 当次):
   - 对照表 11 条逐条 `grep -c` 核本线树存在性(`/tmp/20261130-238-check-mapping.py`),10 条命中、1 条写错并已改正(`你是 Kimi Code CLI` 实为模板占位符 `${product_name}`,`DEFAULT_PRODUCT_NAME` 在 `profile-shared.ts:109`)。
   - `pnpm lint` 退出 0(`check-comments: OK (5621 files)`、`instructions: 13 AGENTS.md files, 296 references resolve, 9 listed as unresolved`,日志 `/tmp/20261130-239-lint.log`)。
   - `python3 kimicode-ecr-check.py --quiet` 判据 157 条全部通过。

6. 判据行:本笔为文档改动,手册不在 `kimicode-ecr-check.py` 的核对范围(判据表只覆盖源码与测试文件),故不设判据行;可核对性由本节第 5 条的验证命令保障。

7. 状态:done.

### ECR-2611-040 维护手册拆为作业规程与参照手册并改写为公文式表述

现状:done.失效点:无.实施提交:`2927d89ba`.

1. 动机:`docs/kimi-code定制线维护手册-v4.md` 原 921 行,同时承载作业程序(第二章)、异常处置(第三章)、机制说明(第四章)、出包程序(第五章)、验证强度与失败归类(第六章)、历史查询(第七章)、待验证登记(第八章)与术语表、章号对照、复核索引三个附录。读者执行一步,须在八章与三附录之间往返跳转;术语表置于第 802 行起,而正文自第二章即大量使用「三路合成」「定制面」「上游端点」等词,读到使用时尚无定义。另有一类结构问题:正文内嵌 37 行带日期之实测记录与 28 行「本轮」「当次」字样,属档案性质,与程序混排;61 行跨节指针构成第二层跳转。

2. 改动内容:
   1. 新建 `docs/kimi-code定制线参照手册.md`,承载术语与定制面分类(原附录 A)、本机环境差异(原 3.4)、写入与编辑工具已知行为(原 3.6)、定制打破上游测试之三类判据与英中对照表(原 4.5)、判定方法五条纪律(原 4.7)、全量回归验证强度与失败归类(原第六章)、待验证登记(原第八章)、章号沿革(原附录 B)、复核索引(原附录 C)。
   2. `docs/kimi-code定制线维护手册-v4.md` 只留作业步骤与停止条件,被移出之各节保留原节标题与一行指针,原节号继续作稳定标识使用,使台账与索引册中按节号写成之引用不立即失效。
   3. 两份正文改写为公文式表述:以文言虚词凝练句式,以序号项承载动作,逐段以完整句陈述,去除口语化表述与感叹式断语。
   4. 全角标点统一:凡中文语境之逗号、分号、冒号、括号,悉改为全角;行内代码与代码围栏内之符号保持原样。

3. 权衡记录:
   1. 候选三案中采乙案,即拆为作业规程与参照手册两份。甲案为单文件重排,丙案为最小改动(仅前置术语表、移出三张查表),均不解决八章导航密度问题;使用者选定乙案。
   2. 不采用「整份删除重写」之做法,而采逐章重写:原文中经实测得出之判据与纪律仍有效,逐章重写可保留其内容,仅更换结构与表述。
   3. 参照手册各节保留原节号而非重排,代价是章序不自洽,收益是台账 43 行按节号写成之引用与索引册 8 行「附录 A」引用不必同步改写。
   4. 旧版全文另存于 `tmp/ai-sessions/20261130-242-手册重写前副本/`,供逐字比对;该副本不入库。

4. 实施提交:`2927d89ba` docs: 维护手册拆为作业规程与参照手册并改写为公文式表述(ECR-2611-040)。

5. 验证证据出处(2026-11-30 当次):
   - `pnpm lint` 退出 0(`check-comments: OK (5621 files)`、`Found 0 warnings and 0 errors`、`instructions: 13 AGENTS.md files, 297 references resolve, 9 listed as unresolved`,日志 `/tmp/20261130-245-lint.log` 17 行)。
   - `python3 kimicode-ecr-check.py --quiet` 判据 157 条全部通过,退出码 0。
   - 两份文件行数:作业规程 780 行,参照手册 363 行,合计 1143 行,较原 921 行增 222 行,增量来自两份文件之引言、目录与互引说明。
   - 半角标点残留统计:中文语境之逗号与分号零残留;冒号残留 51 处、括号残留 25 处,均为行内代码内部或代码围栏内之符号。

6. 判据行:本笔只改本线文档,手册不在 `kimicode-ecr-check.py` 之核对范围(判据表只覆盖源码与测试文件),故不设判据行;可核对性由本节第 5 条之验证命令保障。

7. 状态:done.

---

### ECR-2611-041 台账按区域重组并置作废条目于文末

现状:done.失效点:无.实施提交:`08441559e`、`1281b5bc0`.

1. 动机:原台账 1928 行按编号线性排列,编号序与行序不一致(ECR-2611-030 排在 037 之后),七条作废条目与生效条目混于同一节。查某区域当前有何定制须逐条翻检;判断某条是否仍生效须先读其现状行,而作废条目与生效条目同处一节能见度低。使用者要求将过期条目全部挪至文末,并按区域组织。

2. 改动内容:
   1. 新增第一节总表,五列:编号、主题、实施提交、状态、区域。实施提交取条目正文中出现的首个 hash;无提交形态者写作 `—`。
   2. 第二节为生效条目正文,按六组排列,组标题用四级标题并加「区域一」至「区域六」前缀,与条目自身之三级标题拉开层级:压缩域、提示词与工具描述中文化、tower 域、权限与工具管控与参数校验、同步流程与脚本与仓库基建、测试适配。
   3. 七条作废条目移入第三节,集中置于文末,置于暂缓登记之前,含六条 `partial-dropped` 与一条 `superseded`。
   4. 历史注记十一节移入第七节,原文件头「本文件的历史注记」层级取消。
   5. 文件头「当前状态分布」按当次实测重算,并补「字段构成」之缺项现状说明:23 条缺权衡记录、4 条缺验证证据、2 条缺改动内容。

3. 权衡记录:
   1. 区域按主题划分而非按包路径划分。按包路径划分时,同一区域的定制被拆散到不与其它区域相邻的位置,读者查「压缩域现在有什么」须跨多个包;按主题划分后,一区域的条目相邻,查表即得。
   2. 组标题用四级而非三级:三级留给条目,目录层面区域与条目不并列。
   3. 条目正文逐字不动。重排只改位置,不改内容,故 62 条正文与重组前逐行比对零差异,判据表 157 行逐行相同。

4. 实施提交:`08441559e` docs: 台账按区域重组并置作废条目于文末(ECR-2611-041);`1281b5bc0` docs: 台账区域标题改用四级标题(ECR-2611-041)。

5. 验证证据出处(2026-11-30 当次):
   - `python3 kimicode-ecr-check.py --quiet` 判据 157 条全部通过,退出码 0。
   - 条目正文逐条比对:62 条对 62 条,仅在旧版与仅在新版者均为空,正文差异条目数为零,合计 1387 行对 1387 行。
   - 判据行比对:按脚本口径只统计「定制存在判据」节内,157 行对 157 行,逐行完全相同。
   - 状态分布比对:`done` 54、`partial-dropped` 7、`superseded` 1,与重组前一致;历史注记段数 39 对 39。
   - `pnpm lint` 退出 0(`check-comments: OK (5621 files)`、`Found 0 warnings and 0 errors`、`instructions: 13 AGENTS.md files, 297 references resolve, 9 listed as unresolved`,日志 `/tmp/20261130-262-lint.log`)。

6. 判据行:本笔只改台账结构与标题层级,不涉源码与测试,故不设判据行;可核对性由本节第 5 条之比对脚本保障。

7. 状态:done.

---

### ECR-2611-042 定制清单按区域重写并补齐全部定制件

现状:done.失效点:无.实施提交:`695cddd74`.

1. 动机:`docs/kimi-code定制清单.md` 第 199 至 220 行自载 65 件,而定制面当次实测 169 件,相差 104 件。缺件集中于 tower 域 64 件与后期提示词中文化、测试适配约 40 件。清单之定位为「按文件路径组织的定制面地图」,缺件即失去地图作用。另有一项结构问题:原清单按性质分八类罗列,件数表与逐件表分处两节,读者查「某目录下有哪些定制」须跨节拼接。

2. 改动内容:
   1. 改为按区域分组,与台账各区域一一对应,共八节:压缩域 9 件、提示词与工具描述 57 件、tower 域 64 件、packages/core 1 件、app-client 1 件、其他测试文件 17 件、仓库基建 9 件、本线文档 11 件。
   2. 分布总表改为区域与类别两维交叉,八个类别保留原定义与审批方式。
   3. 逐件清单列全部 169 件之路径与类别,两列,路径可直接复制。
   4. 叙述段改写为公文式表述;新增第六节「如何重新核对」六条命令,第七节「如何维护本清单」五条纪律。
   5. 保留原清单第五节关于提示词文件多于定制面之说明,并更正其中件数:工具描述中文化 68 件、压缩模板中文化 3 件、本线未改 8 件。

3. 权衡记录:
   1. 采区域分组而非性质分组,理由与 `ECR-2611-041` 台账重组同:按性质分组时,同一目录之定制被拆散到不同节,查「某目录下有哪些定制」须跨节拼接;按区域分组后一节即一目录族。
   2. 两维交叉表之价值在于自校验:区域合计与类别合计须相等,不相等即说明分类有漏,无需人工逐件核对。
   3. 八类仍保留而不重定,因其与审批方式绑定,改类别即改审批规则,超出本笔范围。

4. 实施提交:`695cddd74` docs: 定制清单按区域重写并补齐全部定制件(ECR-2611-042)。

5. 验证证据出处(2026-11-30 当次):
   - 逐件清单路径行 169 条,与 `git diff --no-renames --name-status c90910b77..HEAD` 实测 169 条逐条比对:缺件 0、多余 0、重复 0。
   - 八节实际行数与节标题所载件数逐一相符:9、57、64、1、1、17、9、11。
   - 类别分布合计 169:工具描述中文化 68、源码中文常量 42、测试适配 26、本线文档 11、引擎行为限制 10、仓库基建 9、压缩模板中文化 3。
   - `pnpm lint` 退出 0(`check-comments: OK (5621 files)`、`Found 0 warnings and 0 errors`、`instructions: 13 AGENTS.md files, 297 references resolve, 9 listed as unresolved`,日志 `/tmp/20261130-283-lint.log`)。
   - `python3 kimicode-ecr-check.py --quiet` 判据 157 条全部通过,退出码 0。

6. 判据行:本笔只改本线文档,不在 `kimicode-ecr-check.py` 之核对范围,故不设判据行;可核对性由本节第 5 条之逐条比对保障。

7. 状态:done.

---

### ECR-2611-043 新增台账七字段核查脚本并冻结历史缺项

现状:done.失效点:无.实施提交:`b6ed0f694`.

1. 动机:台账文件头写明七字段缺一项即视为未登记,而 64 条中 17 条缺项,缺者集中于 2026-10 至 11 月上旬。手工逐条核验不可靠,且每轮新增条目后须重核。按 `AGENTS.md` 「可通过自动化检查拦截者优先工程化而非仅写文字规则」,改为脚本承担。

2. 改动内容:
   1. 新增 `kimicode-ledger-field-check.py`,按台账每个条目核验六项必备字段:动机、改动内容、权衡记录、实施提交、验证证据、状态。每项接受若干同义写法,因早期条目命名不统一(权衡记录一项接受「权衡记录」「力度取舍」「已知代价」「代价与边界」「风险登记」「冲突面代价登记」「处置决定」「冲突处置」八种)。
   2. 新增 `kimicode-ledger-fields.json`,冻结当次实测之 17 条历史缺项。
   3. 脚本行为:新增或变动之缺项报错并退出 1;无新增退出 0;`--update-baseline` 把当前缺项写入基线,供修复后下调。
   4. `AGENTS.md` 交付前验证规范新增一行;作业规程 2.10 新增「字段校验」段。

3. 权衡记录:
   1. 采棘轮式冻结而非一律报错。早期条目缺项属历史事实,补写须依据当时的实施记录,不得凭推测填空;若一律报失败,则每次运行皆失败,失去判别力。冻结之后,新增条目缺项当场报出,历史缺项可逐条补写并以 `--update-baseline` 下调。
   2. 字段判据用同义写法而非精确字符串。早期条目之「权衡记录」有「力度取舍」「已知代价」「风险登记」「冲突面代价登记」「处置决定」「冲突处置」等写法,精确匹配会把已有内容误报为缺项。
   3. 不并入 `pnpm lint` 检查链。`scripts/checks/guards.mjs` 之注册表登记的是上游既有检查项,本线新增脚本若并入注册表,每轮上游同步都多一处可能冲突之处置对象;改为独立命令,列于 `AGENTS.md` 对照表,由执行者按规程调用。

4. 实施提交:`b6ed0f694` feat: 新增台账七字段核查脚本并冻结历史缺项(ECR-2611-043)。

5. 验证证据出处(2026-11-30 当次):
   - `python3 -m py_compile kimicode-ledger-field-check.py` 退出 0。
   - `python3 kimicode-ledger-field-check.py --quiet` 报「条目数 64、冻结缺项 17 条、当前缺项 17 条、无新增缺项」,退出 0;`--update-baseline` 后复跑同值。
   - `python3 kimicode-ecr-check.py --quiet` 判据 157 条全部通过,退出码 0。
   - `pnpm lint` 退出 0(`Found 0 warnings and 0 errors`、`guards: 21 check invocations wired`、`instructions: 13 AGENTS.md files, 297 references resolve, 9 listed as unresolved`,日志 `/tmp/20261130-289-lint.log`)。

6. 判据行:本笔新增之两个文件不在上游树内,天然属本线独有;但脚本行为之可核对性由本节第 5 条之退出码保障,故不另设判据行。

7. 状态:done.

---

### ECR-2611-044 参照手册待验证登记改写与台账缺项处置规定

现状:done.失效点:无.实施提交:`814585c4f`.

1. 动机:参照手册第七节三小节仍是旧版句式，与作业规程之公文风格不一致，且长段落无分段标题，读者难以定位。台账原缺项表按字面统计，与脚本按同义写法之口径不同，两口径并存会使读者误解。

2. 改动内容:
   1. 参照手册 7.1 拆为「何以不能下结论」「后果链」「验证方法」三段；7.2 拆为「未查实之一项」「验证方法」「不执行时之约束」三段；7.3 拆为「实施内容」「查实后处置」两段。判据未改，只改表述与结构。
   2. 台账「字段构成」一节新增「缺项处置规定」一段，明确缺项不得凭推断补写，补写之唯一合法依据为当时的实施记录。
   3. 台账缺项表按脚本实测口径重写：权衡记录由 23 条改为 12 条，改动内容由 2 条改为 1 条；并声明三条在脚本口径下已判齐全，其「权衡记录」为原条目的「边界登记」或「力度取舍」，与本表口径不同。

3. 权衡记录:
   1. 「不得凭推断补写」写入正文而非只写在提交说明里：该判断约束后续每一任执行者，仅在提交历史中出现等于没约束；写在台账正文，读者打开即见。
   2. 缺项表改用脚本口径而非保留原字面口径：两口径并存会让读者误以为 23 条缺项；统一为脚本口径后，表与 `python3 kimicode-ledger-field-check.py` 之输出一一对应。
   3. 不补写 17 条缺项：补写所需之当时实施记录多在 `/tmp` 下且已过保质期，现存的实施记录不足以支撑逐条权衡；以今日推断填入，读者会当作当时之记录，较缺项更坏。

4. 实施提交:`814585c4f` docs: 参照手册待验证登记改写与台账缺项处置规定(ECR-2611-044)。

5. 验证证据出处(2026-11-30 当次):
   - `python3 kimicode-ecr-check.py --quiet` 判据 157 条全部通过，退出码 0。
   - `python3 kimicode-ledger-field-check.py --quiet` 报「条目数 65、冻结缺项 17 条、当前缺项 17 条、无新增缺项」，退出码 0。
   - `pnpm lint` 退出 0（`check-comments: OK (5621 files)`、`Found 0 warnings and 0 errors`、`instructions: 13 AGENTS.md files, 297 references resolve, 9 listed as unresolved`，日志 `/tmp/20261130-299-lint.log`）。

6. 判据行:本笔只改本线文档，不在 `kimicode-ecr-check.py` 之核对范围，故不设判据行；可核对性由本节第 5 条之两条脚本退出码保障。

7. 状态:done.

---

### ECR-2612-002 第 32 轮上游同步（上游 `8bf8ba3c8`，30 笔）与版本行递进至 2.8.6-custom

现状:done.失效点:无.实施提交:见第 4 条。

1. 动机:上游 2026-12-01 推进 30 笔，本线基底 `7ed09816d`。待合入 30 笔、617 件改动面（`--no-renames` 口径，49969 增 6340 删）。本轮上游零删除件，交集 11 件、零 D 件、零 A 件，改动集中于四笔大改动：`48de2e117` 按会话隔离 git worktree（230 件，+23777/-1447）、`7e16ccdda` 组织托管策略与运行时强制（136 件，+6394/-198）、`1f5ed3055` Windows 桌面端自带 Bash（48 件，+3747/-111）、`d57c6e55b` 终端界面默认全屏（27 件，+822/-102）。其中 `fae5dadf4`、`1784facb6`、`27bc2db11` 三笔属同一 10 层重构栈 `refact-477` 的第 1 至 3 层，第 4 至 10 层未合入。

2. 改动内容:
   1. 上游树提交 `1b45ae1c9`，树 `e4ab8ac54` 等于 `8bf8ba3c8` 的树；ECR 层提交 `ad6fd72c6`。定制面 180 件，与同步前 `1521e29d1` 同数、零增零减。
   2. 交集 11 件：自动合成 9 件（`fullCompactionService.ts`、`fullCompaction.test.ts`、`journal.test.ts`、`toolSelect.e2e.test.ts`、`harness/agent.ts`、`harness/snapshots.ts`、`useKimiWebClient.ts`、`conversation-events.test.ts`、`oxlint-ratchet.json`），人工处置 2 件（`plan.test.ts` 4 段、`tool.test.ts` 3 段）。上游单方面新增 209 件、删除 0 件、修改 397 件；定制件未碰 169 件写回索引。
   3. 两件冲突全部按段取上游侧、保留冲突段之外的本线内容：`plan.test.ts` 丢弃本线侧 42 行过期快照，保留 1124 至 1177 行本线中文断言（`Plan 模式已生效` 等五项）；`tool.test.ts` 丢弃本线侧 29 行过期快照，保留 863 至 3455 行本线形态（工具清单 17 件加 `mcp__*` 三处、`profile: 'coder'` 两处、`actual_subagent_type: coder` 两处、1024 行 `not.toContain('- explore:')`）。处置后本线形态计数与同步前 HEAD 逐项相同。
   4. 版本行由 `2.8.5-custom` 递进至 `2.8.6-custom`。上游本轮仍为 `2.8.1`，未随其字面回落。

3. 权衡记录:
   1. 两件冲突不整体 `take-upstream`：手册 2.5 规定整件取上游版仅在「该件本线改动全为随引擎行为变化之数字」时成立。实测两件的本线形态（中文断言、工具清单、`coder` 子代理、断言方向反转）全部位于冲突段之外，整体取上游版会连带丢弃这些形态，故改用「只解冲突段、保留其余」。
   2. 冲突根因为上游 `fae5dadf4` 新增 `core.loop.event` 事件流：该事件在生产代码中零订阅者（`git grep` 26 行命中，除定义处与 `loopService.ts` 发布点外全在测试文件），PR 正文自述「本层尚无生产订阅者」。当前无运行时收益，代价为全部含事件流的测试快照须补新增事件行。
   3. 版本行递进而不回落：同 `ECR-2612-001` 权衡记录第 3 条，字面回落构成 semver 降版。
   4. 不跟随上游新增的组织托管策略能力：该能力为 136 件新子系统，本线零定制、无需跟；其对 `externalHooks` 的改动属 `AGENTS.md` 契约高危区，本轮只接受上游实现，不改本线中文 hook 说明。

4. 实施提交:上游树提交 `1b45ae1c9`（`Merge origin/main into rz-custom(取上游树)`）；ECR 层提交 `ad6fd72c6`（`feat: ECR 层重打(交集 11 件,冲突 2 件)`）；版本行 `4d3ae293a`（`feat: 版本行递进至 2.8.6-custom(第 32 轮出包)`）；台账 `580627aae`（`docs: 台账补登 ECR-2612-002 与状态分布`）；回填 `41fae69b4`；测试适配 `f4aa78d0d`（`test: 解冲突件的 token 期望值改本线实得值`）。

5. 验证证据出处（2026-12-02 当次）:
   - `python3 kimicode-sync.py plan`：上游端点 `7ed09816d`、上游新版 `8bf8ba3c8`、30 笔、617 件、交集 11 件（M 11 / A 0 / D 0）、定制面 180 件、未碰 169 件、上游单方新增 209 修改 397 删除 0。日志 `/tmp/20261202-plan.log`，55 行。
   - `python3 kimicode-sync.py preview`：自动合成 9 件、冲突 2 件（`plan.test.ts` 4 段、`tool.test.ts` 3 段）。日志 `/tmp/20261202-preview.log`，36 行。
   - `python3 kimicode-sync.py apply`：上游树 `e4ab8ac54`、上游树提交 `1b45ae1c9`、移走 0 件、写出 209 件、覆盖 397 件、合成 9 件、写回 169 件，八段数字与 `plan` 逐项相等。日志 `/tmp/20261202-apply.log`，54 行。
   - `python3 kimicode-sync.py synthesis-check`：4 个自动合成测试件 186 条用例全过，退出码 0。日志 `/tmp/20261202-synthesis.log`，14 行。
   - `python3 kimicode-sync.py finish`：2 件处置完、零缺失、ECR 树 `a6637eba7`、ECR 提交 `ad6fd72c6`、`update-ref` 退出码 0、刷新后 status 0 行。日志 `/tmp/20261202-finish.log`，19 行。
   - `python3 kimicode-sync.py verify`：八项判据全过（上游端点唯一、HEAD 单父、上游树提交之树等于上游树、上游端点等于 merge-base、工作区零改动、定制面 180 件、本线提交数 149、四条内容级判据 1/1/5/0）。日志 `/tmp/20261202-verify.log`，223 行。
   - `python3 kimicode-ecr-check.py`：判据 157 条全部通过，退出码 0。上游引用已更新至 `8bf8ba3c8`。日志 `/tmp/20261202-ecr2.log`，319 行。
   - `python3 kimicode-ledger-field-check.py --quiet`：条目 67、冻结缺项 17、无新增，退出码 0。日志 `/tmp/20261202-field2.log`，5 行。
   - 同步前备份：`bash kimicode-backup-repo.sh` 输出 `verify_tar=ok`，归档 `/media/rz/284A-3698/kimicode-repo-backups/kimicode-repo-auto-20261202-124129.tar`，2.9G。日志 `/tmp/20261202-backup.log`，13 行。`consistency=changed:1`（`.git`），因同轮执行 `fetch` 与只读命令所致。
   - 测试适配提交 `f4aa78d0d`：两件解冲突件的 token 期望值 70 处改为本线实得值。首轮替换漏 `raw.prompt_tokens` 键，补 5 处；`tool.test.ts` 第三段 15 处以区间 5076-5099 补；末段用 vitest `-u` 重录（仅 1 处更新），diff 逐行核验 30 组全部仅数字不同。
   - 定向测试：20 文件 525 用例全过、退出码 0。日志 `/tmp/20261202-targeted5.log`。
   - 全量回归：`Test Files 18 failed | 1676 passed | 7 skipped (1701)`、`Tests 90 failed | 31586 passed | 42 skipped (31718)`，耗时 627.58 秒。失败归因七类合计 89 条唯一用例：路径含空格 77、locale 5、jsdom 3、Electron SUID 1、本机 I/O 慢 1、上游 reason 分类受 locale 影响 1、auto-compaction 既有登记 1；汇总行 90 与 89 之差为 `vis-server` 一条重复打印。无一指向本线代码。日志 `/tmp/20261202-full-regression.log`，38431 行。
   - `pnpm lint`：退出 0（`check-comments: OK (5779 files)`、`Found 0 warnings and 0 errors`、`check-import-boundaries: OK (1483 files)`、`ratchet: 72 rules frozen at 2985 findings in 838 files`、`instructions: 14 AGENTS.md files, 298 references resolve`）。日志 `/tmp/20261202-lint.log`，17 行。
   - 两条 typecheck（`agent-core-v2` 与 `core`）：均零输出、退出 0。
   - `pnpm --filter @moonshot-ai/minidb test`：44 文件 553 用例过、1 跳过、零失败，日志 165 行。
   - `pnpm --filter @moonshot-ai/pi-tui test`：1264 用例、1262 过、0 失败、2 跳过，日志 1687 行。
   - 构建四步：`Web assets OK: ... (783 entries)`、`==> Native build complete`、`Native smoke passed`、`Wrote native artifact:` 与 `Wrote artifact checksum:` 齐备。
   - 产物身份：`kimi-code-linux-x64.zip` 66581122 字节，sha256 `d79fb3b5aa7c7610e1711dc53214819b62af87174626e6354e2a3abf4460135d`，`sha256sum -c` 输出「成功」；`--version` 为 `2.8.6-custom`；解包二进制 190778560 字节、sha256 `fea202ba7aa6c8f22bce9992dac8f8ff12b77818b9a4f0d0f849b56ffe7fb1b2`；产物时间戳 2026-12-02 13:19:27，`git ls-files` 7308 件晚于产物者 0 件。出包记录 `tmp/ai-sessions/20261202-02-出包记录.md`。

6. 判据行:本笔改动集中于上游同步、两件测试解冲突与版本行，判据表既有 157 行已覆盖对应源文件与测试件；`kimicode-ecr-check.py` 退出码 0 即证定制仍在，其中 `ECR-2611-002` 之 `plan.test.ts` blob 与上游不同、`ECR-2611-034` 之 `useKimiWebClient.ts` 特征串命中，直接证明两件冲突处置未丢本线形态。

7. 状态:done.

---

### ECR-2612-001 第 31 轮上游同步（上游 `7ed09816d`，26 笔）与中文化断言适配

现状:done.失效点:无.实施提交:`e5b8f130e`（ECR 层重打）与后续断言适配提交。

1. 动机:上游 2026-11-30 推进 26 笔，本线基底 `c90910b77`。待合入 26 笔、486 件改动面（`--no-renames` 口径，17818 增 4912 删）。其中与 tower 相关者一笔，即 `b31ad09c4` 把模式互斥由事件订阅改为进入前显式调用，并修复 tower 进入失败不回滚，另删 worker profile 的 `NotifyUser`。其余 25 笔为桌面端与 app-client 重构、provider 显示名与 id 固定、ui-preferences 新增路由、toolSelect 压缩后目录播报、工具调用顺序恢复、占用会话只读恢复、wire 日志避免物化、kap-server SSH EPIPE 防护、feedback 上传加固与遥测、内建浏览器改 native tool、文档站重构。本轮另一项实质工作为全量回归中的中文化断言失配：第 31 轮同步后全量回归实测 14 条英文断言失败，另有 `modelSwitchConfirmGate` 7 条 i18n 选中文失配，合计 21 处，须按参照手册第四节第三类判据逐串处置。

2. 改动内容:
   1. 上游树提交 `288325bc0`，树 `f69af87b7` 等于 `7ed09816d` 的树；ECR 层提交 `e5b8f130e`，定制面 171 件，与同步前 `a6df78e73` 同数、零增零减。
   2. 交集 8 件全部自动合成、零冲突：`towerService.ts`、`workerProfile.ts`、`toolSelect.e2e.test.ts`、`plan.test.ts`、`tool.test.ts`、`useKimiWebClient.ts`、`conversation-events.test.ts`、`oxlint-ratchet.json`。上游单方面新增 93 件、删除 8 件、修改 377 件；定制件未碰 163 件写回索引。
   3. 中文化断言适配 9 个测试文件、21 处英文断言改为本线中文实得串：`notifyUserNudge.test.ts`、`notifyUserNudgeService.test.ts`、`notify-user.test.ts`、`sessionInit.test.ts`、`session-prompt-events.test.ts`、`sdk-rpc-client-v2.test.ts`、`kap-server/test/sessions.test.ts`、`prompt-cache.test.ts`、`modelSwitchConfirmGate.test.ts`。此 9 件因本次适配进入定制面，故定制面由 171 件升至 180 件；`docs/kimi-code定制清单.md` 分布总表与逐件清单同步更新。
   4. `docs/kimi-code-tower模式说明书.md` 两处 `modeMutexService.ts` 行号引用改为方法名与特征串，因上游 `b31ad09c4` 把该文件由 74 行改为 82 行、被引三段订阅代码整段删除。
   5. `docs/kimi-code定制线参照手册.md` 两处更新：第二节第二条补入 `worktreeService.test.ts` 三条实得中文与 `LC_ALL=C` 单跑实证；第四节英中对照表加三行共十七串。

3. 权衡记录:
   1. 8 件交集零冲突即不再逐件人工处置：三路合成结果经 `synthesis-check` 跑四个测试件 240 条用例全过，语义成立的证据在案；手工再改一次无依据，且会引入无出处之第三种内容。
   2. 中文化断言按参照手册第四节第三类判据改：逐串以 `git log -S '<英文串>' origin/main -- <文件>` 实测上游改动次数，`Cache note.` 为 2 次、其余全部为 1 次，皆落零至二次档，故改断言为本线实得串，并将新增对照补入参照手册第四节附表。
   3. 版本行在同期提交中递进至 `2.8.5-custom`，不回落至 `2.8.1-custom`：上游本轮未改版本号，本线现行 `2.8.4-custom` 高于 `2.8.1-custom`；若按 `<上游版本>-custom` 字面回落，semver 上反而降版，故按既有惯例在同一上游版本号下递进补丁位。
   4. 不改 `toolSelect.e2e.test.ts` 之无关差异：本线该处 1 行改动与上游 40 行新增分处不同区块，合成后零冲突、测试通过。

4. 实施提交:上游树提交 `288325bc0`（`Merge origin/main into rz-custom(取上游树)`）；ECR 层提交 `e5b8f130e`（`feat: ECR 层重打(交集 8 件,冲突 0 件)`）；断言适配随 `ECR-2612-001` 单独提交。

5. 验证证据出处（2026-12-01 当次）:
   - `python3 kimicode-sync.py verify`：八项判据全过（上游端点唯一、HEAD 单父、上游树提交之树等于上游树、上游端点等于 merge-base、工作区零改动、定制面 171 件、本线提交数 143、四条内容级判据 1/1/5/0）。日志 `/tmp/20261201-verify.log`，214 行。
   - `python3 kimicode-sync.py synthesis-check`：4 个自动合成测试件 240 条用例全过，退出码 0。
   - `python3 kimicode-ecr-check.py --quiet`：判据 157 条全部通过，退出码 0。
   - `python3 kimicode-ledger-field-check.py --quiet`：条目 67、冻结缺项 17、无新增，退出码 0。
   - `pnpm install --frozen-lockfile`：退出码 0，`Scope: all 34 workspace projects`、`Lockfile is up to date`。
   - `pnpm lint`：退出码 0（`check-comments: OK (5662 files)`、`Found 0 warnings and 0 errors`、`ratchet: 72 rules frozen at 3000 findings in 843 files`、`instructions: 13 AGENTS.md files, 297 references resolve`）。日志 `/tmp/20261201-lint3.log`，17 行。
   - `pnpm build`：退出码 0，`Web assets OK: ... (783 entries)` 与各包 `Build complete` 齐备。日志 `/tmp/20261201-build.log`，2511 行。
   - 全量回归两轮：改断言前 24 文件 108 用例失败、30658 通过（`/tmp/20261201-full-regression2.log`，10221 行）；改断言后 17 文件 88 用例失败、30678 通过（`/tmp/20261201-full-regression3.log`，9087 行）。三元组比对：只在本轮出现 2 条，均为 jsdom 5000ms 超时；上一轮有本轮消失 22 条，即所改断言。
   - 单跑各适配文件：`notify` 与 `sessionInit` 5 文件 40 用例全过；`sdk-rpc-client-v2` 与 `session-prompt-events` 与 `kap-server sessions` 3 文件 358 用例全过；`prompt-cache` 18 用例全过；`modelSwitchConfirmGate` 33 用例全过；`worktreeService`（`LC_ALL=C`）85 过 1 跳。
   - 事实核对脚本 `/tmp/20261201-ctx-verify2.py` 二十项比对，除定制面件数因断言适配由 171 升至 180 外全部一致。

6. 判据行:本笔改动集中于测试断言与文档，判据表既有 157 行已覆盖对应源文件；`kimicode-ecr-check.py` 退出码 0 即证定制仍在。

7. 状态:done.

---

### ECR-2612-003 第 33 轮上游同步（上游 `262d0ce45`，22 笔）、Node 门槛升至 24.16.0 与版本行递进至 2.8.7-custom

现状:done.失效点:无.实施提交:见第 4 条。

1. 动机:上游 2026-12-02 推进 22 笔，本线基底 `8bf8ba3c8`。待合入 22 笔、327 件改动面（`--no-renames` 口径，22654 增 2170 删）。本轮上游零删除件、零重命名（`--diff-filter=R` 零命中），交集 6 件、零 A 件、零 D 件。改动集中于七簇：业务工作区支持（`f3beb188c1` CLI 与业务工作区状态 63 件、`6c6021b89e` 桌面端账户菜单 65 件、`8f30d0648f` VSCode 同功能 23 件，配套 `packages/oauth` 新增业务成员资格与托管工作区模块 21 件 +2944）；配置写回与诊断（`83fa7566e5` 保留 `config.toml` 注释与顺序、`262d0ce45f` 各面显示无效配置节警告 45 件）；Windows 路径规范化（`59b372df00` 本地目录统一存正斜杠 47 件）；Node 门槛（`821ff4551c` 构建要求由 24.15.0 升至 24.16.0，因旧版内置 libuv 在 Windows 打开 TCP 时崩溃）；TUI 与 ACP（`099f5a8f40` 后台任务通知不计入 transcript 窗口轮次预算、`ff4cf7bad` ACP 上报模型重试进度）；桌面端界面修复五笔；测试稳定性六笔。

2. 改动内容:
   1. 上游树提交见第 4 条，其树等于 `262d0ce45` 的树；ECR 层提交见第 4 条。定制面 180 件，与同步前 `ff6930e59` 同数、零增零减。
   2. 交集 6 件：自动合成 5 件（`packages/agent-core-v2/test/tool/tool.test.ts`、`packages/app-client/src/client/useKimiWebClient.ts`、`packages/kap-server/test/sessions.test.ts`、`packages/node-sdk/test/sdk-rpc-client-v2.test.ts`、`scripts/checks/baselines/oxlint-ratchet.json`），人工处置 1 件（`AGENTS.md`）。上游单方面新增 61 件、删除 0 件、修改 260 件；定制件未碰 174 件写回索引。
   3. `AGENTS.md` 处置：三路合成在上游侧与本地侧整体对撞，产生单段冲突（合成结果第 9 至 65 行）。实测剔除上游侧整片后重建结果与本地旧版逐行一致（238 行、差异 0 段），确认本线全文未被上游改动涉及；上游该笔 `821ff4551c` 对该文件仅改「环境要求」一节 Node 版本一行。故保留本线全文，只把该行 `>=24.15.0` 与 `.nvmrc` 两处版本号改为 `24.16.0`。处置后与本地旧版序列比对：差异 1 段、仅该行、无残留冲突标记、行数 238 不变。
   4. 五件自动合成件经序列比对核实语义：`tool.test.ts` 上游仅加 `WATCH_ENV` 环境变量桩（`beforeEach` 十七行新增与 `afterEach` 的 `vi.unstubAllEnvs()`），本线 `coder` 子代理形态、工具清单断言与 `not.toContain('- explore:')` 全部位于冲突段外、逐项保留；`useKimiWebClient.ts` 上游新增工作区切换与成员资格逻辑，本线 `notice.code !== 'compaction.failed'` 判定行保留；`sessions.test.ts` 与 `sdk-rpc-client-v2.test.ts` 上游改路径断言为 `slashPathOf`，本线 `tower 实验未启用`、八处 tower 状态中文断言保留；`oxlint-ratchet.json` 上游调低两处计数并删 `serialize.ts` 一条，本线已删的 `fullCompaction.test.ts: 3` 一条按本线删除生效（三路合成结果中该条不再出现）。
   5. 版本行由 `2.8.6-custom` 递进为 `2.8.7-custom`。上游本轮版本号仍为 `2.8.1`，未随其字面回落。

3. 权衡记录:
   1. `AGENTS.md` 不整件取上游版：本线为整份中文重写，取上游版会丢失「仓库性质」「规则文档分布」「定制线权威维护文档」三段本线特有内容。实测剔除上游侧后与本地旧版逐行一致，证明该文件本线内容零改动，只须跟随上游唯一那一行。
   2. `tool.test.ts` 不整体 `take-upstream`：本线该件改动为子代理名替换与断言方向反转（`explore` 改 `coder` 共六类变体、`not.toContain('- explore:')`），属定制内容类，整件取上游版必致测试失败。上游该笔仅新增文件监视环境变量桩，与这些改动分处不同区块。
   3. 版本行递进而不回落：同 `ECR-2612-001` 与 `ECR-2612-002` 权衡记录，字面回落构成 semver 降版。
   4. 不跟随上游新增的业务工作区能力：该能力为跨六包的子系统，本线零定制、无对应使用需求；只接受上游实现。
   5. 不跟随上游 `AGENTS.md` 的措辞：上游该文件本身即为中文（`git show origin/main:AGENTS.md` 当次实读），与本说明书 2.5 所记「上游英文、本线整份中文重写」之历史描述不同。仍按手册 2.5 处置，因本线该文件相对上游有 218 行增、196 行删的实质差异，取上游版会丢掉本线全部特有段落。

4. 实施提交：上游树提交 `2fc06d954`（`Merge origin/main into rz-custom(取上游树)`，树 `9393ade8b` 等于 `262d0ce45` 的树）；ECR 层提交 `ff1c5119af`（`feat: ECR 层重打(交集 6 件,冲突 1 件)`，ECR 树 `6633b8d3de`）；版本行 `b2aef05041`（`feat: 版本行递进至 2.8.7-custom(第 33 轮出包)`）；台账 `0be1fdfc34`（`docs: 台账补登 ECR-2612-003 与状态分布`）。

5. 验证证据出处（2026-12-03 当次）:
   - `python3 kimicode-sync.py plan`：上游端点 `8bf8ba3c8`、上游新版 `262d0ce45`、22 笔、327 件、交集 6 件（M 6 / A 0 / D 0）、定制面 180 件、未碰 174 件、上游单方新增 61 修改 260 删除 0。日志 `/tmp/20261202-07-plan.log`，34 行。
   - `python3 kimicode-sync.py preview`：自动合成 5 件、冲突 1 件（`AGENTS.md` 单段）。日志 `/tmp/20261202-24-preview.log`，22 行。
   - `python3 kimicode-sync.py apply`：上游树 `9393ade8b`、上游树提交 `2fc06d954`、移走 0 件、写出 61 件、覆盖 260 件、合成 5 件、写回 174 件，八段数字与 `plan` 逐项相等。日志 `/tmp/20261203-02-apply.log`，49 行。
   - `AGENTS.md` 处置验证：`/tmp/20261203-04-verify-rebuild.log`（剔除上游侧后与本地旧版差异 0 段）、`/tmp/20261203-05-verify-agents.log`（处置后差异 1 段、仅 Node 版本行、无残留冲突标记）。
   - `python3 kimicode-sync.py status`：待人工处置 1 件，`AGENTS.md` 显示「无冲突标记，可提交」。日志 `/tmp/20261203-06-status.log`，7 行。
   - `python3 kimicode-sync.py finish`：1 件处置完、零缺失、ECR 树 `6633b8d3de`、ECR 提交 `ff1c5119af`、`update-ref` 退出码 0、刷新后 status 0 行。日志 `/tmp/20261203-24-finish.log`，19 行。
   - `python3 kimicode-sync.py verify`（出包后复跑）：八项判据全过（上游端点唯一、HEAD 单父、上游树提交之树等于上游树、上游端点等于 merge-base、工作区零改动、定制面 180 件、本线提交数 159、四条内容级判据 1/1/5/0）。日志 `/tmp/20261203-87-verify2.log`。
   - 定向测试：`packages/agent-core-v2/test/tool/tool.test.ts`、`packages/kap-server/test/sessions.test.ts`、`packages/node-sdk/test/sdk-rpc-client-v2.test.ts` 三文件 492 用例全过、退出码 0，耗时 105.04 秒。日志 `/tmp/20261203-13-targeted2.log`，119 行。首跑失败原因为上游新增依赖 `toml-eslint-parser` 未安装（`ERR_MODULE_NOT_FOUND`，日志 `/tmp/20261203-09-targeted.log` 第 193 行），`pnpm install --frozen-lockfile` 退出码 0 后复测通过。
   - 同步前备份：`bash kimicode-backup-repo.sh` 输出 `verify_tar=ok`、`consistency=clean`，归档 `/media/rz/284A-3698/kimicode-repo-backups/kimicode-repo-auto-20261203-000946.tar`，3.0G。日志 `/tmp/20261203-01-backup.log`，12 行。
   - `pnpm install --frozen-lockfile`：退出码 0，`Scope: all 34 workspace projects`、`Lockfile is up to date`、`Packages: +3 -1`。日志 `/tmp/20261203-12-install.log`，31 行。
   - `pnpm lint`：退出 0（`check-comments: OK (5807 files)`、`Found 0 warnings and 0 errors`、`check-import-boundaries: OK (1483 files)`、`ratchet: 72 rules frozen at 2982 findings in 838 files`、`app-boundaries` 无新增、`test-doubles` 70 文件冻结、`fixed-waits` 613 处冻结、`instructions: 14 AGENTS.md files, 299 references resolve, 9 listed as unresolved`、`e2e-boundary: 179 files`）。日志 `/tmp/20261203-39-lint.log`，17 行。
   - 两条 typecheck（`packages/agent-core-v2` 与 `packages/core`）：均退出 0、零编译错误。日志 `/tmp/20261203-40-tsc-acv2.log`（4 行）、`/tmp/20261203-41-tsc-core.log`（4 行）。
   - 全量回归：`env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=6`，耗时 737.13 秒，`Test Files 18 failed | 1687 passed | 7 skipped (1712)`、`Tests 90 failed | 31883 passed | 42 skipped (32015)`。日志 `/tmp/20261203-42-full-regression.log`，39108 行。FAIL 行 92 条、唯一用例 89 条，差 3 条为同一用例重复打印（`vis-server` 的 `marks a session broken_main_wire when metadata is malformed` 1 条、`scenarios` 的 `auto-compaction` 2 条）。失败归因七类：路径含空格（`%20`）72 条，全在 `vis-server`，错误体 `ENOENT ... lstat '/home/rz/Openwrt%20Developer/...'`；locale（本机 git 输出中文）5 条，含 `worktreeService` 四条与 `tower/store` 一条；jsdom 与 I/O 超时 4 条（`release-artifacts` 1、`browser-overlay-annotation-shortcut` 2、`browser-overlay-locale` 1，均 5000ms）；Electron SUID 1 条（`browser-local-file-probe`）；`kap-server` 实际行为分类 1 条（`worktreeInventory` 期望 `in_use` 实得未含 `in_use`，属上游按英文 git 错误串分类）；`vis-server` 上下文投影条数偏移 4 条（`context-projector.test.ts` 直接导入本线 `compactionHandoff.ts` 之 `COMPACT_USER_MESSAGE_MAX_TOKENS = 2` 与 `COMPACT_USER_MESSAGE_HEAD_TOKENS = 1`，该文件不在本线 ECR 层且与 `origin/main` 逐字相同，属参照手册第四节第一类）；`scenarios` 的 `auto-compaction` 1 条（第 29 轮已登记的既有项）。无一指向本线代码。
   - 台账校验：`python3 kimicode-ecr-check.py --quiet` 判据 158 条全部通过、退出码 0，上游引用已更新至 `262d0ce45`；`python3 kimicode-ledger-field-check.py --quiet` 条目 69、冻结缺项 17、当前缺项 17、无新增，退出码 0。日志 `/tmp/20261203-65-ecr-check4.log`、`/tmp/20261203-37-field-check.log`。
   - 补充测试：minidb 44 文件 553 用例过、1 跳过；pi-tui 1264 用例、1262 过、0 失败、2 跳过；压缩域与解冲突件定向 10 文件 719 用例全过。日志 `/tmp/20261203-71-minidb.log`（235 行）、`/tmp/20261203-73-pi-tui.log`（1687 行）、`/tmp/20261203-75-targeted.log`（176 行）。
   - 构建四步：`Web assets OK: ... (783 entries)`、`==> Native build complete`、`Native smoke passed`（握手 115ms）、`Wrote native artifact:` 与 `Wrote artifact checksum:`。日志 `/tmp/20261203-76-webassets.log`、`/tmp/20261203-77-build-sea.log`（65 行）、`/tmp/20261203-78-smoke.log`（7 行）、`/tmp/20261203-79-package.log`（6 行）。
   - 产物校验四项：`sha256sum -c` 输出「成功」；`--version` 为 `2.8.7-custom`；解包二进制 190975168 字节、sha256 `b7906e7d4a91a94c4da95a09b681289722ad388b0ccc3fc6c670cc0ac8f9ab6c`，与构建产物同值；时效复验 7369 件跟踪文件晚于产物者 0 件。zip 66641636 字节、sha256 `f463dc00177710e87f05f92cb1239751a95d790f69896274a7de5dc5c00e3c41`。出包记录 `tmp/ai-sessions/20261203-01-出包记录.md`。
   - 出包前备份：`bash kimicode-backup-repo.sh` 输出 `verify_tar=ok`、`consistency=clean`，归档 `/media/rz/284A-3698/kimicode-repo-backups/kimicode-repo-auto-20261203-005129.tar`，3.0G，HEAD `0be1fdfc34`。日志 `/tmp/20261203-70-backup2.log`，12 行。

6. 判据行:本笔改动集中于上游同步、`AGENTS.md` 一行版本号与版本行递进，判据表既有 158 行（含本轮新增之 `AGENTS.md` 行）已覆盖对应源文件与测试件；`kimicode-ecr-check.py` 退出码 0 即证定制仍在。

7. 状态:done.

8. 期后注记(2026-12-03 出包):本轮产物 `kimi-code-linux-x64.zip` 66641636 字节，sha256 `f463dc00177710e87f05f92cb1239751a95d790f69896274a7de5dc5c00e3c41`，`--version` 为 `2.8.7-custom`，解包二进制 sha256 与构建产物同值 `b7906e7d4a91a94c4da95a09b681289722ad388b0ccc3fc6c670cc0ac8f9ab6c`，时效复验 7369 件跟踪文件晚于产物者 0 件。构建四步依次输出 `Web assets OK: ... (783 entries)`、`==> Native build complete`、`Native smoke passed`（握手 115ms）、`Wrote native artifact:` 与 `Wrote artifact checksum:`。出包记录见 `tmp/ai-sessions/20261203-01-出包记录.md`。现役程序仍为旧版，替换须由使用者亲手施行（手册 5.4）。

### ECR-2612-004 第 34 轮上游同步(上游 `20f6d829a`,66 笔)

现状:done.失效点:无.实施提交:见第 4 条。

1. 动机:上游 2026-12-03 由 `262d0ce45` 推进至 `20f6d829a`,共 66 笔;本线基底为 `262d0ce45`。上游本轮改动面 512 件(`--no-renames` 口径,17201 增 3650 删),交集 16 件(正文改动 M 16、上游新增 A 0、上游删除 D 0),定制面 180 件,未碰 164 件,上游单方面新增 121 件、删除 4 件、修改 371 件。上游新增标签 `@moonshot-ai/kimi-code@2.9.0` 与 `kimi-code-desktop@1.6.0`。改动集中于:core loop 事件生命周期重构 7 笔(`633d9de8e1`、`6c151acd17`、`9d9477e352`、`6b9282012c`、`7c9559a2e3`、`69509194f7`、`d219188653`);组织管理型系统提示词(`38b3655b6e` #5809);稳定更新通道(`fd4913da25` #5766);引擎与 SDK 共享权限规则 schema(`20f6d829a0` #5917);恢复后首次请求探测提示词缓存(`0b44c231c5` #5858);桌面端后代进程内存上报(`4a30fdec7a` #5815);MCP 进程清理、Bash 启动中终止、git 读状态不改写索引等修复;其余为测试基础设施(testkit preset 与共享夹具)与 e2e 稳定性改造。

2. 改动内容:
   1. 上游树提交见第 4 条,其树 `7eb96bfcbf` 等于 `20f6d829a` 的树;ECR 层提交见第 4 条。定制面 180 件,与同步前 `7934d7f35` 同数、零增零减。
   2. `apply` 八段与 `plan` 逐项相等:移走上游删除件 4 件、写出上游新增件 121 件、覆盖上游单方修改 371 件、交集三路合成 13 件、冲突 3 件、写回未碰定制件 164 件。
   3. 交集 16 件处置:
      1. 冲突 3 件。`AGENTS.md` 属整份中文重写文档,保留本线全文结构,只按上游两笔(`5c3363a8c7` 的 lint 单跑语义、`701c7d6097` 的测试放置规则)改写对应中文段,与同步前 HEAD 差异 3 增 3 删,行数 237 不变。`packages/agent-core-v2/test/features/plan/plan.test.ts` 与 `packages/agent-core-v2/test/tool/tool.test.ts` 属快照与定制断言混合件,保留本线中文断言、`coder` 子代理名、`not.toContain('- explore:')` 与工具清单断言,两段冲突各取上游结构,`step.end` 的 `inputOther` 改为本线实得值(前者 965 与 961,后者 151 与 255),删去本线侧重复的 `turn.ended` 行。
      2. 自动合成 13 件,逐件行级核对本线新增行零缺失;其中 7 件测试件经 `synthesis-check` 复跑,6 个测试文件 460 用例全过。`system.md` 保留本线 22 行中文并接纳上游第 53 行 `${organization_section}` 插槽;`profile-shared.ts` 保留本线 18 行中文常量并接纳上游组织指令渲染调用。
   4. 同步前置检查发现本地陈旧远端跟踪引用 91 条,按手册 2.2 第六条先导出 `git remote prune origin --dry-run` 清单并核对远端 425 个 heads 无同名分支,随后逐条 `git update-ref -d` 删除,失败 0 条;复查 prune dry-run 输出为空。

3. 权衡记录:
   1. `AGENTS.md` 不整件取上游版:本线为整份中文重写,取上游版会丢失「仓库性质」「规则文档分布」「定制线权威维护文档」等本线特有段落。上游两笔对该文件仅改「结束前的验证」与「工作流要求」两节,按 2.5 只改对应中文段即可。
   2. `plan.test.ts` 与 `tool.test.ts` 不整体 `take-upstream`:两件均含本线定制内容(`plan.test.ts` 含「Plan 模式已生效」等中文断言,`tool.test.ts` 含 `coder` 子代理名与断言方向),整件取上游必致测试失败;两段冲突只涉及快照 token 值与 `turn.ended` 事件行,按段取上游结构、token 改本线实得值即可。
   3. 不跟随上游新增的组织管理型提示词中的英文常量:新增文件 `organizationInstructions.ts` 上游零本线定制,按纯逻辑变动跟随上游;其模型可见英文提示不在本线既定中文化范围内,本轮不扩定制面。
   4. 版本行不随上游 `2.9.0` 立即递进:本轮任务为同步,出包另行执行;版本行留待出包轮按 `<上游版本>-custom` 处置。
   5. 不跟随上游新增的稳定更新通道与业务侧能力:均为上游产品能力,本线零定制、无对应使用需求,只接受上游实现。

4. 实施提交:上游树提交 `afc679a6d8`(`Merge origin/main into rz-custom(取上游树)`,树 `7eb96bfcbf` 等于 `20f6d829a` 的树);ECR 层提交 `6c29028663`(`feat: ECR 层重打(交集 16 件,冲突 3 件)`,ECR 树 `2b084d3112`)。

5. 验证证据出处(2026-12-03 当次):
   - `git fetch origin`:`origin/main` 由 `262d0ce45f` 推进至 `20f6d829a0`,退出码 0。
   - `python3 kimicode-sync.py plan`:上游端点 `262d0ce45`、上游新版 `20f6d829a`、66 笔、512 件、交集 16 件(M 16 / A 0 / D 0)、定制面 180 件、未碰 164 件、上游单方新增 121 修改 371 删除 4。日志 `/tmp/20261203-92-plan.log`,66 行。
   - `python3 kimicode-sync.py preview`:自动合成 13 件、冲突 3 件(`AGENTS.md`、`plan.test.ts`、`tool.test.ts` 各 2 段)。日志 `/tmp/20261203-98-preview.log`,41 行。
   - 陈旧远端引用清理:prune dry-run 待删 91 条、远端 heads 425 条、同名冲突 0 条;删除 91 条、失败 0 条。日志 `/tmp/20261203-99-prune-dryrun.log`(93 行)、`/tmp/20261203-99-prune-check.log`(95 行)、`/tmp/20261203-99-prune-apply.log`(4 行)。
   - `python3 kimicode-sync.py apply`:上游树 `7eb96bfcbf`、上游树提交 `afc679a6d8`、移走 4 件、写出 121 件、覆盖 371 件、自动合成 13 件、冲突 3 件、写回 164 件,八段数字与 `plan` 逐项相等。日志 `/tmp/20261203-103-apply.log`,59 行。
   - `python3 kimicode-sync.py status`:待人工处置 3 件,三件均显示「无冲突标记,可提交」。日志 `/tmp/20261203-114-status.log`,9 行。
   - `python3 kimicode-sync.py synthesis-check`:自动合成测试件 7 件,退出码 0,`Test Files 6 passed (6)`、`Tests 460 passed (460)`。日志 `/tmp/20261203-115-synthesis.log`,15 行。
   - 交集自动合成件行级核对:13 件本线新增行工作区缺失 0 行。日志 `/tmp/20261203-116-verify-overlap.log`,13 行。
   - `python3 kimicode-sync.py finish`:3 件处置完、零缺失、ECR 树 `2b084d3112`、ECR 提交 `6c29028663`、`update-ref` 退出码 0、刷新后 status 0 行。日志 `/tmp/20261203-117-finish.log`,19 行。
   - `python3 kimicode-sync.py verify`:八项判据全过(上游端点唯一、HEAD 单父、上游树提交之树等于上游树 `7eb96bfcbf`、上游端点等于 merge-base、工作区零改动、定制面 180 件、本线提交数 162、四条内容级判据 1/1/5/0)。日志 `/tmp/20261203-118-verify.log`,223 行。
   - `python3 kimicode-ecr-check.py --quiet`:判据 158 条全部通过、退出码 0,上游引用 `20f6d829a0`。日志 `/tmp/20261203-119-ecr-check.log`,5 行。
   - 同步前备份:`bash kimicode-backup-repo.sh` 输出 `verify_tar=ok`、`consistency=clean`,归档 `/media/rz/284A-3698/kimicode-repo-backups/kimicode-repo-auto-20261203-212910.tar`,3.0G。日志见后台任务输出,行 1 至 12。
   - `pnpm install --frozen-lockfile`:退出码 0。日志 `/tmp/20261203-120-install.log`,37 行。
   - `pnpm build`:退出码 0,`Web assets OK: ... (783 entries, built from the desktop renderer web variant)`。日志 `/tmp/20261203-121-build.log`,2525 行。
   - `pnpm -C apps/kimi-code run smoke`:退出码 0,末行 `Bundle smoke passed: .../apps/kimi-code/dist/main.mjs`。日志 `/tmp/20261203-124-smoke.log`,5 行。
   - 定向测试:压缩域 7 文件 229 用例全过(日志 `/tmp/20261203-125-targeted-compaction.log`,81 行);交集五件 5 文件 320 用例全过(日志 `/tmp/20261203-126-targeted-overlap.log`,237 行);`app-client` 的 `conversation-events.test.ts` 36 用例全过(日志 `/tmp/20261203-127-appclient.log`,1730 行);`kap-server` 的 `sessions.test.ts` 166 用例全过(日志 `/tmp/20261203-128-kapserver.log`,68 行)。
   - 两条 typecheck(`packages/agent-core-v2` 与 `packages/core`):均退出 0、零编译错误。日志 `/tmp/20261203-129-tsc-acv2.log`(4 行)、`/tmp/20261203-130-tsc-core.log`(4 行)。
   - `.d.ts` 残留扫描:find 16 件、`git ls-files` 16 件、差集 0 件,无需处理。日志 `/tmp/20261203-131-dts-scan.log`。
   - 全量回归:`env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=6`,退出码 1,耗时 761.18 秒,`Test Files 18 failed | 1703 passed | 7 skipped (1728)`、`Tests 91 failed | 32183 passed | 42 skipped (32316)`。日志 `/tmp/20261203-132-full-regression.log`,39846 行。FAIL 行 93 条、唯一用例 91 条,差 2 条为重复打印(`session-store` 的 broken_main_wire 1 条、`auto-compaction` 2 次)。归因七类:路径含空格(`%20`)73 条,全在 `vis-server`;本线双常量致条数与下标偏移 5 条,全在 `vis-server` 的 `context-projector.test.ts`,实得文本含本线中文压缩残片;locale 与本机 git 中文输出 6 条(`worktreeService` 4、`tower/store` 1、`kap-server` 的 `worktreeInventory` 1);测试隔离屏蔽全局 git 身份 3 条(`tower/store` 2、`towerService` 1,根因为上游 testkit preset 以 `GIT_CONFIG_GLOBAL` 指向不含 user 的 fixture,临时仓库无作者身份);超时 5000ms 2 条(`release-artifacts` 1、`browser-overlay-locale` 1);Electron SUID 1 条;既有 `auto-compaction` 1 条。无一指向本线代码。
   - `pnpm lint`:退出码 0;`check-comments: OK (5863 files)`、`oxlint: 6006 files have no findings`、`ratchet: 72 rules frozen at 2963 findings in 833 files`、`check-import-boundaries: OK (1496 files)`、`instructions: 14 AGENTS.md files, 334 references resolve`、`e2e-boundary: 187 files`。日志 `/tmp/20261203-139-lint.log`,18 行。
   - 台账字段校验:`python3 kimicode-ledger-field-check.py --quiet` 条目 70、冻结缺项 17、当前缺项 17、无新增,退出码 0。修改前基线为条目 69、缺项 17,日志 `/tmp/20261203-140-field-before.log`。

6. 判据行:本轮无新增定制件,判据表既有 158 行覆盖对应源文件与测试件;`kimicode-ecr-check.py` 退出码 0 即证定制仍在。

7. 状态:done.

8. 期后注记(2026-12-04 出包):产物 `kimi-code-linux-x64.zip` 66704102 字节,sha256 `18b26b198d0e6e9fdb754778d865e9cc09430db9fe2e5d4c8429208ae593e43b`;解包二进制 191237312 字节,sha256 `59ab738f2355a07d92f5d6b7ac7023379c36aee3b1ccf784f5e97084ce1108c0`,与构建产物同值;`--version` 为 `2.9.0-custom`;时效复验 7486 件跟踪文件晚于产物者 0 件。出包轮全量回归 `Tests 92 failed | 32182 passed | 42 skipped`、`Test Files 19 failed | 1702 passed | 7 skipped`,与同步轮集合差仅 `useFilePicker` 偶发 1 条(单跑三次全过)。出包记录见 `tmp/ai-sessions/20261204-01-出包记录.md`。现役程序仍为旧版,替换须由使用者亲手施行(手册 5.4)。

---

### ECR-2612-005 第 35 轮上游同步(上游 `ca24c469b`,17 笔)与二次出包

现状:done.失效点:无.实施提交:见第 4 条。

1. 动机:上游 2026-12-04 由 `20f6d829a` 推进至 `ca24c469b`,17 笔;本线基底为 `20f6d829a`。上游改动面 724 件(`--no-renames` 口径,12432 增 3763 删),交集 13 件(正文改动 M 13、上游新增 A 0、上游删除 D 0),定制面同步前 180 件、未碰 167 件,上游单方面新增 60 件、删除 333 件、修改 318 件。333 件删除全部位于 `.changeset/`,系 `b0949f15d8`(`chore: sync release/2026-12-03 back to main` #5918)清空;同笔把 `apps/kimi-code/package.json` 的版本行由 2.8.1 改为 2.9.0。其余主要改动:oxlint 后端切换至 tsrs 并升级 1.96.0(`7e32763998` #5906、`9107619d07` #5924);`read_media_merged` 实验开关(`af183cca00` #5801);clientKind 与 visibility 记录(`10eb8aaf13` #5731);SDK 复用引擎 schema 与 `permission.dangerous_command_guard`(`8fffd0ed92` #5933、`8f88a8c5e4` #5922);恢复后提示词缓存检查(`0b7b06e33c` #5932、`ca24c469ba` #5926 等);app-client profile revision 修复(`93133b1f06` #5934、`8167ac38d8` #5929);桌面端退出修复(`b43156c0b2` #5936)。

2. 改动内容:
   1. 上游树提交与 ECR 层提交见第 4 条。`apply` 八段与 `plan` 逐项相等:移走上游删除件 333 件、写出上游新增件 60 件、覆盖上游单方修改 318 件、交集三路合成 10 件、冲突 3 件、写回未碰定制件 167 件。
   2. 冲突 3 件:`apps/kimi-code/package.json` 保留本线 `2.9.0-custom`;`packages/agent-core-v2/src/agent/tools/os/read/read.md` 保留本线中文版,含 ReadMediaFile 交叉引用句;`packages/agent-core-v2/src/features/tower/tools/complete/complete.ts` 采用上游 `error` 键并保留本线中文文案。
   3. 自动合成 10 件,`synthesis-check` 复跑 5 个测试文件 572 用例全过。
   4. 测试适配 1 件:`packages/agent-core-v2/test/integration/media/read-media-merged.test.ts` 两处 Read 描述英文断言改为本线中文首句,单跑 11 用例全过。该件纳入定制面后定制面为 181 件(`git diff --no-renames --name-status 74290ee1e8..HEAD` 输出 181 行)。
   5. 同步前置清理陈旧远端跟踪引用 4 条(`chore/oxlint-tsrs-backend`、`feat/session-surface-tags-pr1`、`test/e2e-tui-agent-opened-turn-reply`、`test/testkit-preset-renderer-projects`)。核对 `git ls-remote --heads origin` 426 行零命中后逐条 `git update-ref -d`,退出码全 0,复查 prune dry-run 为空。
   6. 环境清理:上游新增 `scripts/checks/test-preset.mjs` 后,根 `vitest.config.ts` 的 `projects: ['packages/*']` 把六个上游已删除包的残留目录当作 Vitest 项目,`pnpm lint` 退出码 1。经使用者批准,以 `gio trash` 将 `packages/acp-adapter`、`packages/agent-core`、`packages/kaos`、`packages/kosong`、`packages/protocol`、`packages/transcript` 六个残留目录移入回收站;复查六者不存在、`git status` 仅剩测试适配一处、`pnpm lint` 退出码 0。演进图 2.5 已追加同日补记。

3. 权衡记录:
   1. `read.md` 属上游同笔既改模型可见文本又改实现的第三种形态。`read_media_merged` 在 `src/agent/media/flag.ts` 中三端 `stages` 均为 `experimental`、`effectTiming` 为 `next-session`,默认关闭时 ReadMediaFile 仍注册并接受同一引用,本线中文该句仍成立,故沿用本线,不改写。若启用该开关,该句须改写并另行立号。
   2. 版本行不递进:使用者当次指令明确版本号不动。上游 `b0949f15d8` 把版本行由 2.8.1 回写为 2.9.0,本线保留 `2.9.0-custom`。此与手册 5.2 前置条件 0.5「版本须高于上次出包」存在偏离,依据为使用者指令,出包记录须写明。
   3. 测试断言改而不挂红:该英文串在测试文件的上游历史仅出现 1 次(`git log -S'Read a UTF-8 or UTF-16 text file' origin/main -- <该测试文件>` 命中 `af183cca00`),按参照手册第四节第三类零至二次档处置,改断言不改实现;该文件为上游本轮新增,纳入定制面 1 件。
   4. 残留目录删除而非加例外:`scripts/checks/test-preset.json` 对无对应项目的例外条目报错(脚本第 40 至 42 行),在其他机器必然失败,故不采用;改根配置会把本机环境写入仓库,且每轮上游改该文件会增加交集。删除可恢复且不增定制面。

4. 实施提交:上游树提交 `74290ee1e8256278cd7e62bbd4c432c8b6ab81ef`(`Merge origin/main into rz-custom(取上游树)`,树 `258bb0b126` 等于 `ca24c469ba` 的树);ECR 层提交 `24e22f25c727d0f125cb52f8bc7c987df811cb19`(`feat: ECR 层重打(交集 13 件,冲突 3 件)`,ECR 树 `c7ba18b290`);测试适配提交 `8daccad4a84b1cb2145fdd0bc4f4dc7e1faae9cb`(`test: 适配 Read 合并用例的中文描述断言(ECR-2612-005)`)。

5. 验证证据出处(2026-12-04 当次):
   - `git fetch origin`:`origin/main` 由 `20f6d829a0` 推进至 `ca24c469ba`,17 笔,退出码 0。
   - `python3 kimicode-sync.py plan`:上游端点 `20f6d829a`、上游新版 `ca24c469ba`、17 笔、724 件、交集 13 件(M 13 / A 0 / D 0)、定制面 180 件、未碰 167 件、上游单方新增 60 修改 318 删除 333。日志 `/tmp/20261204-05-plan.log`,53 行。
   - `preview`:自动合成 10 件、冲突 3 件(`package.json`、`read.md`、`complete.ts` 各 1 段)。日志 `/tmp/20261204-06-preview.log`,34 行。
   - 陈旧远端引用清理:prune dry-run 待删 4 条、远端 heads 426 条、同名零命中;删除 4 条、失败 0 条,复查为空。日志 `/tmp/20261204-02-prune-dry.log`、`/tmp/20261204-03-lsremote.log`。
   - `apply`:上游树 `258bb0b126`、上游树提交 `74290ee1e8`、移走 333、写出 60、覆盖 318、自动合成 10、冲突 3、写回 167,八段数字与 `plan` 逐项相等。日志 `/tmp/20261204-10-apply.log`,56 行。
   - `synthesis-check`:测试件 5 文件,退出码 0,`Test Files 5 passed (5)`、`Tests 572 passed (572)`。日志 `/tmp/20261204-11-synthesis.log`,14 行。
   - `finish`:3 件处置完、零缺失、ECR 树 `c7ba18b290`、ECR 提交 `24e22f25c7`、`update-ref` 退出码 0、刷新后 status 0 行。日志 `/tmp/20261204-12-finish.log`,19 行。
   - `verify`:八项判据全过(上游端点唯一、HEAD 单父、上游树提交之树等于 `258bb0b126`、上游端点等于 merge-base、工作区零改动、定制面 180 件、本线提交 167、四条内容级判据 1/1/5/0)。日志 `/tmp/20261204-13-verify.log`,223 行。
   - `python3 kimicode-ecr-check.py`:判据 158 条全部通过、退出码 0,上游引用 `ca24c469ba`。日志 `/tmp/20261204-14-ecr.log`,321 行。
   - `pnpm install --frozen-lockfile`:退出码 0;oxlint 1.94.0 升 1.96.0,oxlint-tsgolint 换 tsrs 7.1.0-beta.tsrs9。日志 `/tmp/20261204-15-install.log`,47 行。
   - `pnpm build`:退出码 0,`Web assets OK: ... (783 entries)`。日志 `/tmp/20261204-16-build.log`,2525 行。
   - `pnpm -C apps/kimi-code run smoke`:退出码 0,末行 `Bundle smoke passed`。日志 `/tmp/20261204-17-smoke.log`,5 行。
   - 压缩域定向:7 文件 229 用例全过。日志 `/tmp/20261204-18-targeted-compaction.log`,75 行。
   - 两条 typecheck(`packages/agent-core-v2` 与 `packages/core`):均退出 0、零编译错误。日志 `/tmp/20261204-19-tsc-acv2.log`、`/tmp/20261204-20-tsc-core.log`,各 4 行。
   - `.d.ts` 残留扫描:find 16 件、`git ls-files` 16 件、差集 0 件,无需处理(脚本 `tmp/py/20261204/dts-scan.py`)。
   - 同步轮全量回归:`env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=6`,退出码 1,耗时 674.42 秒,`Test Files 19 failed | 1711 passed | 7 skipped (1737)`、`Tests 93 failed | 32369 passed | 42 skipped (32504)`。日志 `/tmp/20261204-21-full-regression.log`,40244 行。归因:路径含空格(`%20`)73 条,全在 `vis-server`;本线双常量致条数与下标偏移 5 条,`vis-server` 的 `context-projector.test.ts`;locale 与本机 git 中文输出 6 条;测试隔离屏蔽全局 git 身份 3 条;超时 5000ms 2 条;Electron SUID 1 条;既有 `auto-compaction` 1 条;本线中文化英文断言 2 条(`read-media-merged.test.ts`,已改断言,单跑 11 用例全过,日志 `/tmp/20261204-23-readmedia-kw.log`)。无一指向本线代码。
   - `pnpm lint`:首次退出码 1,唯一失败项为 `test-preset` 对六个残留目录;删除后退出码 0,`check-comments: OK (5905 files)`、`oxlint: 6048 files have no findings`、`ratchet: 72 rules frozen at 2960 findings in 831 files`、`test-preset: 31 Vitest projects ... 1 listed exception(s)`。日志 `/tmp/20261204-24-lint.log`(29 行,失败态)、`/tmp/20261204-27-lint.log`(20 行,通过态)。
   - 删除前备份:`bash kimicode-backup-repo.sh` 输出 `verify_tar=ok`、`consistency=clean`,归档 `/media/rz/284A-3698/kimicode-repo-backups/kimicode-repo-auto-20261204-021903.tar`,3.1G。日志 `/tmp/20261204-26-backup.log`。

6. 判据行:第六章新增一行,路径 `packages/agent-core-v2/test/integration/media/read-media-merged.test.ts`,特征串 `从当前激活环境的文件系统读取 UTF-8 或 UTF-16 文本文件`,判据「至少 2 处」。

7. 状态:done.

8. 期后注记(2026-12-04 出包):产物 `kimi-code-linux-x64.zip` 66720568 字节,sha256 `d1e832ea092f0638136063942586f112e921b4e01984b5f731337f1fb4ef006a`;解包二进制 191302848 字节,sha256 `398896b1ec030d6771fe2e0051ba2273753309b5b1170799b4c6fc481ab29ab5`,与构建产物同值;`--version` 为 `2.9.0-custom`;时效复验 7213 件跟踪文件晚于产物者 0 件。出包轮全量回归 `Tests 91 failed | 32371 passed | 42 skipped`、`Test Files 18 failed | 1712 passed | 7 skipped`,与同步轮集合差为零(两轮 FAIL 条目各 90 条、共有 90 条)。出包记录见 `tmp/ai-sessions/20261204-03-出包记录.md`。版本行未递进,与手册 5.2 前置条件 0.5 存在偏离,依据使用者当次指令,已在出包记录第一节登记。现役程序仍为旧版,替换须由使用者亲手施行(手册 5.4)。

【2026-12-25 期后注记(第 51 轮第一批):上游 `80264186bb`(#6769)把 Read 媒体工具转正并重写 `read-media-merged.test.ts`,冲突处置取上游新结构(`const initial = model.requests('main')[0]!`)、删除本线旧用例块,该文件中本条特征串由 2 处降为 1 处;判据由「至少 2 处」改为「至少 1 处」。】

### ECR-2612-006 第 36 轮上游同步(上游 `de1460e71`,72 笔)

现状:done.失效点:无(同步本身完成).实施提交:见第 4 条。

1. 动机:上游 2026-12-04 至 12-05 由 `ca24c469b` 推进至 `de1460e71`,72 笔;本线基底为 `ca24c469b`。上游改动面 1647 件(`--no-renames` 口径,61761 增 93507 删),交集 42 件(正文改动 M 42、上游新增 A 0、上游删除 D 46),定制面同步前 181 件、未碰 93 件,上游单方面新增 230 件、删除 319 件、修改 1056 件。本轮为近几轮规模最大的一次,含多处结构性重构:其一 `dc4014accf`(PR #5722)把 13 个独立 tower 工具重构为单一 `TowerExec` 沙箱,工具 schema 开销由约 7200 token 降至约 1840(官方称降约 75%);其二 `827dc5f507`(PR #4845)删除整个 `packages/minidb`(约 5 万行),会话索引换 `node:sqlite`,并下线全局搜索 `POST /api/v1/search`;其三 `aa25c2e99c`(PR #5984)把自动标题、动态工具选择、worktree 管理与会话导出等 161 件收敛进 `src/features/`;其四 `refact-477` 事件驱动重构栈 6 笔(`#5825` 至 `#5831`),改写回合边界、取消与子代理生命周期的驱动方式。其余为测试基建改造(约 25 笔,核心是 `process.env` 直写改 `vi.stubEnv` 并新增 `scripts/checks/process-env-writes.mjs` 检查)、死代码清理 6 笔、客户端可见性矩阵(`583a20875e` #5743)、遥测审计事件(`e9237048c9` #5897)、非法工具参数改走 tool-result(`5475c4647c` #5970)、OpenHarmony rg/fd 引导(`e9a080e3d2` #5689)、hooks 热重载(`d0a3461cab` #5992)、blobref 媒体水合(`30fcc5ea0b` #5986)、append-log 线性扫描(`2d5b605640` #5977)、compaction 输出预算(`b5169dda67` #5913)等。

2. 改动内容:
   1. 上游树提交与 ECR 层提交见第 4 条。`apply` 八段与 `plan` 逐项相等:移走上游删除件 319 件、写出上游新增件 230 件、覆盖上游单方修改 1056 件、交集三路合成 25 件、冲突 17 件、写回未碰定制件 93 件。
   2. 冲突 17 件逐件处置:`AGENTS.md` 属整份中文重写文档,以本线旧版为底,删除 minidb 项目地图行与 minidb 测试表格行,测试规范增补 `process.env` 条款,235 行 16 章无重名;`tower/injection/` 三份 reminder 与 `tower-worker-overlay.md` 保留本线中文,把工具名由 `Tower*` 改为 `tower.*` API;`protocol/missionGate.ts` 9 段、`protocol/store.ts` 26 段、`towerService.ts` 5 段、`workerProfile.ts` 1 段均为纯中文化,保留中文并按新机制替换工具名;`test/agent/fullCompaction/fullCompaction.test.ts` 保留本线中文压缩断言,import 路径取上游;`test/features/plan/plan.test.ts`、`test/features/tower/towerDeferredTools.e2e.test.ts`、`packages/core/test/llm/settle.test.ts` 经 `take-upstream` 取上游版;`test/features/tower/store.test.ts` 5 段、`towerService.test.ts` 3 段、`test/tool/tool.test.ts` 6 段、`packages/node-sdk/test/sdk-rpc-client-v2.test.ts` 1 段保留本线断言并按实得值调整。
   3. 三处行为定制全部保留:`towerService.ts` 的越界写守卫删除(`grep -c "may only write inside their own worktree"` 返回 0)、`protocol/store.ts` 的 ASCII 标题校验删除(`hasNonAsciiCharacters` 零命中)、`towerService.test.ts` 的 write guard 测试块整块删除(150 行)。
   4. 自动合成 25 件,`synthesis-check` 复跑 15 个测试件零失败。
   5. 同步前置清理陈旧远端跟踪引用 25 条(含 `refact-477` 系列 7 条多级子引用)。核对 `git ls-remote --heads origin` 429 行零命中后逐条 `git update-ref -d`,退出码全 0,复查 prune dry-run 为空(0 行)。
   6. 环境清理:上游删除 `packages/minidb` 后,磁盘残留空壳(`src`/`test`/`bench` 已空,剩 `dist` 与 `node_modules` 构建产物 528K)被 `projects: ['packages/*']` 枚举,`pnpm lint` 的 `test-preset` 退出码 1。备份后以 `gio trash` 移入回收站,`pnpm lint` 退出码 0(`test-preset: 29 Vitest projects ... 1 listed exception(s)`)。
   7. 测试适配:24 条判据因上游删除或行为变化失配,其中 21 条改为「路径不存在」(上游删除承载文件),`ECR-2611-002` 与 `ECR-2611-008` 的两条改为「与上游相同」(`take-upstream` 后定制消失但文件仍在),`ECR-2611-008` 的 `toolSelect.e2e.test.ts` 改路径为 `test/features/toolSelect/`。5 个条目状态改判:`ECR-2611-017`/`018`/`019`/`023` 改 `partial-dropped`,`ECR-2611-024` 改 `dropped`。定制面由 181 件降至 132 件。

3. 权衡记录:
   1. tower 区的定制不只是中文化,另有三处行为改动:`towerService.ts` 删除「worker 只能在自己工作树内写文件」的硬拦截(ECR-2611-017),`spawnTool.ts` 新增读取 `~/.kimi-code/SYSTEM.md` 注入 worker 任务书(ECR-2611-024),被使用者停止的 worker/reviewer 改为「先问使用者,不自行恢复/改派/替换」。上游 `dc4014accf` 把这三处承载文件整体删除,新结构 `sandbox/ops/spawn.ts` 第 623 行仍是上游英文原文 `A permission guard hard-denies any Write/Edit outside it`,`readUserSystemPrompt` 零命中。处置:按维护手册 4.4 令删除生效,ECR 层不恢复;三处定制的等价实现待在新结构重建,另立新号,清单见 `tmp/ai-sessions/20261205-05-tower重建清单.md`。**这是本轮最重要的未完成事项,须在出包前完成,否则客户端 tower 界面与三处行为改动均回退为上游英文形态。**
   2. 版本行不动:上游仍为 `2.9.0`,本线保持 `2.9.0-custom`。依据为使用者当次指令(「版本号不动」),与手册 5.2 前置条件 0.5 存在偏离,出包记录须写明。
   3. 上游删除 minidb 属官方已确认的产品决策(PR #4845 原文),本线零定制,跟随上游。全局搜索下线影响外部脚本与客户端,官方 changeset 已声明,本线不额外处置。
   4. 两条失败登记为「上游行为变更与上游用例不一致」,不修改测试与实现:`toolSelect.e2e.test.ts` 断言 `Invalid args for tool` 实得 `mcp ok`(上游 #5970 把非法参数改为普通 tool-result,该串已从源码删除;该用例的 `StubMcpTool` schema 为 `query: string`,`query: 42` 应非法但被执行);`loopEventFold.test.ts` 长度期望 6 实得 7(本线双常量 `COMPACT_USER_MESSAGE_MAX_TOKENS=2`、`HEAD_TOKENS=1` 致压缩后消息数偏移,该文件不在定制面)。

4. 实施提交:上游树提交 `def77448b4e21313ed9266a69814bf045fea23fb`(`Merge origin/main into rz-custom(取上游树)`,树 `863aa644ed` 等于 `de1460e71` 的树);ECR 层提交 `5844664d67ba27500ad828e58525f65de56c0a34`(`feat: ECR 层重打(交集 42 件,冲突 17 件)`,ECR 树 `2878c0db9b`)。

5. 验证证据出处(2026-12-05 当次):
   - `git fetch origin`:`origin/main` 由 `ca24c469b` 推进至 `de1460e71`,72 笔,退出码 0。
   - `python3 kimicode-sync.py plan`:上游端点 `ca24c469b`、上游新版 `de1460e71`、72 笔、1647 件、交集 42 件(M 42 / A 0 / D 46)、定制面 181 件、未碰 93 件、上游单方新增 230 修改 1056 删除 319。日志 `/tmp/20261205-07-plan.log`,161 行。
   - `preview`:自动合成 25 件、冲突 17 件。日志 `/tmp/20261205-11-preview.log`,148 行。
   - 72 个 PR 正文全部拉取通读,合计 448578 字符(`/tmp/20261205-42-all-prs.json`)。
   - 陈旧远端引用清理:prune dry-run 待删 25 条、远端 heads 429 条、同名零命中;删除 25 条、失败 0 条,复查为空。日志 `/tmp/20261205-04-prune-dry.log`、`/tmp/20261205-01-lsremote.log`。
   - `apply`:上游树 `863aa644ed`、上游树提交 `def77448b4`、移走 319、写出 230、覆盖 1056、自动合成 25、冲突 17、写回 93,八段数字与 `plan` 逐项相等。日志 `/tmp/20261205-54-apply.log`,87 行。
   - `synthesis-check`:测试件 15 文件,零失败。日志 `/tmp/20261205-81-synthesis.log`,21 行。
   - `finish`:17 件处置完、零缺失、ECR 树 `2878c0db9b`、ECR 提交 `5844664d67`、`update-ref` 退出码 0、刷新后 status 1 行(未跟踪的说明文档)。日志 `/tmp/20261205-98-finish.log`,20 行。
   - `verify`:八项判据全过(上游端点唯一、HEAD 单父、上游树提交之树等于 `863aa644ed`、上游端点等于 merge-base、工作区仅 1 件未跟踪、定制面 132 件、四条内容级判据 1/1/5/0)。日志 `/tmp/20261205-99-verify.log`,176 行。
   - `python3 kimicode-ecr-check.py --quiet`:判据 159 条全部通过、退出码 0,上游引用 `de1460e71`。日志 `/tmp/20261205-160-ecr3.log`。
   - `python3 kimicode-ledger-field-check.py --quiet`:条目 71、冻结缺项 17、无新增缺项、退出码 0。日志 `/tmp/20261205-161-field.log`。
   - `pnpm install --frozen-lockfile`:退出码 0,33 个 workspace project,2.6 秒。日志 `/tmp/20261205-85-install.log`,33 行。
   - 两条 typecheck(`packages/agent-core-v2` 与 `packages/core`):均退出 0、零编译错误。日志 `/tmp/20261205-151-tsc.log`、`/tmp/20261205-89-tsc-core.log`。
   - `pnpm lint`:首次退出码 1(`test-preset` 报 minidb 残留目录);`gio trash` 后退出码 0,`check-comments: OK (5775 files)`、`oxlint: 5918 files have no findings`、`ratchet: 72 rules frozen at 2678 findings in 750 files`、`test-preset: 29 Vitest projects ... 1 listed exception(s)`。日志 `/tmp/20261205-90-lint.log`(失败态)、`/tmp/20261205-152-lint.log`(通过态)。
   - 同步轮全量回归:`env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=6`,退出码 1,耗时 613.65 秒,`Test Files 27 failed | 1709 passed | 7 skipped (1743)`、`Tests 137 failed | 32395 passed | 1 expected fail | 42 skipped (32575)`。日志 `/tmp/20261205-105-regression.log`,33927 行。归因见 `tmp/ai-sessions/20261205-06-回归失败归因表.md`。
   - 定向复跑:`tower` 与 `plan` 目录 18 文件 751 用例全过(`/tmp/20261205-131-final-tower.log`);`sdk-rpc-client-v2.test.ts` 191 用例全过(`/tmp/20261205-138-sdk2.log`);`prompt-cache.test.ts` 18 用例全过(`/tmp/20261205-134-pc.log`);`worktreeService.test.ts` 带 `LC_ALL=C` 92 过 1 跳(`/tmp/20261205-140-wt.log`)。
   - 删除残留目录前备份:`bash kimicode-backup-repo.sh` 输出 `verify_tar=ok`、`consistency=clean`,归档 `/media/rz/284A-3698/kimicode-repo-backups/kimicode-repo-auto-20261205-050634.tar`,3.1G。日志 `/tmp/20261205-96-backup2.log`。
   - 定制 patch 备份:`tmp/ai-sessions/20261205-02-tower定制patch/`,含 D 件 46 全文、M 件 42 diff、tower 全目录 diff,91 文件 1.5M(使用者当次指令要求)。

6. 判据行:24 行改判据,条数仍 159。明细见文件头「2026-12-05 判据表维护注记」。

7. 状态:done.

8. 期后注记(2026-12-05 待办):tower 中文化与三处行为定制的新结构重建未完成,清单见 `tmp/ai-sessions/20261205-05-tower重建清单.md`,共 7 项(exec.md 与 worker-exec.md 中文化、statusReader.ts 状态面板中文化、spawn.ts 的 `readUserSystemPrompt` 与越界写等价句、messaging.ts 等返回文案中文化)。重建须另立新号、单独一笔提交,并在重建后重跑 `tower` 与 `plan` 定向测试与全量回归。现役程序仍为旧版,替换须由使用者亲手施行(手册 5.4)。
   【2026-12-05 期后注记(本条待办已完成)】tower 重建已于同日完成,另立 `ECR-2612-007`,12 文件 300 增 273 删。`sandbox/exec.md`、`worker-exec.md`、`ops/statusReader.ts`、`ops/spawn.ts`、`ops/messaging.ts`、`ops/tracking.ts`、`ops/integration.ts`、`ops/workspace.ts`、`ops/support.ts` 九件源码与三个测试件全部中文化;`readUserSystemPrompt`、越界写放宽句、被停止者处置规则三处行为定制已在新结构恢复。tower 目录 646 用例全过,重建后全量回归 97 失败,全部归入已登记项。
   【2026-12-05 期后注记（出包与版本行递进）】使用者当次指令要求出包并将版本行递进至 `2.9.1-custom`，第 3 条第 2 款「版本行不动」自本条起失效，以本注记为准。产物 `kimi-code-linux-x64.zip` 66371359 字节，sha256 `82c237a17a0f7e1e68139b1b9c832716fe22e0d762d5925a8927f32e1d555b91`；解包二进制 190188736 字节，sha256 `4ec6e58434f537d6e789dc4f6a762182040bbd3ffde0015a7a0e3173efdcf326`，与构建产物同值；`--version` 为 `2.9.1-custom`；时效复验 7124 件跟踪文件晚于产物者 0 件。出包轮全量回归 `Tests 97 failed | 32435 passed | 1 expected fail | 42 skipped`、`Test Files 23 failed | 1713 passed | 7 skipped (1743)`，与同步轮集合差为：只在出包轮 2 条（`kap-server` 的 `sessions.test.ts` 与 `worktrees.test.ts`），只在同步轮 2 条（`kimi-sdk` 的 `sdk-rpc-client-v2.test.ts`），三文件单跑 396 用例全过，判为时序浮动。维护手册 4 处、参照手册 9 处，合计 13 处 minidb 相关过期表述与 workflow 清单同日修正。出包记录见 `tmp/ai-sessions/20261205-10-出包记录.md`。现役程序仍为 `2.9.0-custom`，替换须由使用者亲手施行（手册 5.4）。

### ECR-2612-008 第 38 轮上游同步(上游 `f82928e44c`,57 笔)与版本行递进至 2.9.2-custom

现状:done.失效点:无.实施提交:见第 4 条。

1. 动机:例行上游同步与出包。使用者当次指令为「更新上游然后出包」。本轮区间为 `de1460e71`(上一轮合入位置)至 `f82928e44c`,57 笔。同期上游发布 CLI 2.9.1 与桌面端 1.6.1,并推进至 canary 2.10.0。

2. 改动内容:
   1. 上游大范围目录迁移。`0d601bb060`(PR #6006)把 `src/app/{auth,authLegacy,kosongConfig,web}`、`src/debug`、`src/provider-catalog`、`src/agent/{interaction,tools/{ask-user-question,fetch-url,web-search}}` 迁至 `src/features/*`,该笔改 267 件。本线在这些目录的定制件按新路径重组,`src/app/agentProfileCatalog` 与 `src/agent/tools/{agent,edit,os,read-media-file,task}` 未被迁移,对应定制件不受影响。
   2. tower 面。上游 `195d88c484`(PR #6033)改 `features/tower/` 12 件(未验证评审的拦截、锁死锁与静默唤醒停滞)。本线逐件判定:中文化与三处行为定制按新机制保留,`exec.md`、`worker-exec.md`、`spawn.ts`、`statusReader.ts` 四件按上游新机制改写中文表述,`protocol/store.ts`、`sandbox/ops/{integration,messaging}.ts`、`tower.ts`、`towerService.ts` 自动合成。
   3. 两件提示词迁移。`src/agent/tools/fetch-url/fetch-url.md` 与 `src/agent/tools/web-search/web-search.md` 被上游整体移至 `src/features/web/tools/`,上游自身旧新路径内容相同(`diff` 零差异,R100)。按维护手册 4.3,旧路径令删除生效,本线中文全文写入新路径;两件本线旧版各 9 行。
   4. 12 件冲突逐件处置。`AGENTS.md` 保留本线整份中文结构,只把 Windows 测试说明改写为上游新机制(desktop-ci 专项用例、夜间全量单测与飞书卡片、`gh workflow run` 触发);`apps/kimi-code/package.json` 版本行定为 `2.9.2-custom`;`fullCompaction.test.ts` 八段按上游 testkit API 与上游新断言处置,保留本线中文特征串「本次对话即将被压缩」与「## 上下文恢复」标题;tower 测试四件取本线中文化断言并吸收上游 `skipIf(win32)` 标注;`towerService.test.ts` 两段取上游移除临时仓库 `cwd` 依赖,并同步删除两处 `rm(repo, ...)`;`tool.test.ts` 取上游 `call(...)` 工厂并保留本线 `subagent_type: 'coder'`;`oxlint-ratchet.json` 取上游新增基线 2 条。逐件明细见草稿纸 `tmp/ai-sessions/20261208-02-第38轮上游同步与出包.md` 第三节第 7 条。
   5. `spawn.ts` 语法修正。ECR 层提交 `813454c3d1` 中该件的 reviewer 提示词替换块末行缺少连接运算符,致 `return (` 未闭合。修复后 `spawnOp.test.ts` 68 用例全过。
   6. 压缩域测试适配。`loopEventFold.test.ts` 的「tracks the live context length across compaction」按本线双常量实得 7 条改断言,并将 origin 索引后移、补 `compaction_elision` 结构断言;棘轮基线删除 `fullCompaction.test.ts`:2 一行。

3. 权衡记录:
   1. `AGENTS.md` 不整件取上游:本线为整份中文重写,上游本轮只改一行;按手册 2.5 文档类第三种形态,保留本线结构、只改写被改的那一行。整件取上游会丢失本线全部中文规则。
   2. 两件提示词按旧路径删除、新路径写入本线中文,不保留旧路径转发件:上游 R100 表示内容未变,旧路径无引用方(全树检索旧路径仅本线备份与台账引用),保留转发件会新增一件下游无消费的定制。
   3. `fullCompaction.test.ts` 头部四个导入按合成结果的实际使用删除:`ToolCall`、`resolveEndpoint`、`sessionServices`、`providerHttpError` 在合成结果除冲突段外均零使用;删除后由定向测试与类型检查验证。
   4. 版本行取 `2.9.2-custom` 而非上游 `2.9.1`:本线第 37 轮已出 `2.9.1-custom`,手册 5.2 前置 0.5 要求高于上次出包。
   5. 上游迁移的旧路径引用覆盖差集为零:按 `#/`、`src/`、包名子路径三种前缀检索 HEAD 树命中 69 行,所涉文件全部落在上游改动面;按相对路径形态补检,两处命中属 `apps/desktop` 自身 `debug` 目录,与引擎迁移无关。

4. 实施提交:`8024dab0f0`(上游树提交,取上游树 `6644618601`)与 `813454c3d1`(ECR 层提交);`spawn.ts` 语法修正一笔 `fix:` 提交 `74ce6b3c50`;压缩恢复脚注补回与测试适配一笔 `fix(agent-core-v2):` 提交 `79b1ddde4b`;`loopEventFold` 断言适配一笔 `test(agent-core-v2):` 提交 `37b4f72b7`;棘轮基线下调一笔 `fix:` 提交 `b9d9fa382`;恢复页脚摘除定制一笔 `fix(agent-core-v2):` 提交 `2be3c8004`。

5. 验证证据出处(2026-12-08 当次):
   - `python3 kimicode-sync.py plan`:上游端点 `de1460e71`、上游新版 `f82928e44c`、57 笔、1148 件(54419 增 33656 删)、定制面 146 件、交集 M 31 / A 0 / D 2、未碰 113 件、上游单方新增 355 删除 151 修改 611。日志 `/tmp/20261208-04-plan.log`,120 行。
   - `preview`:无冲突 19 件、有冲突 12 件(44 段)。日志 `/tmp/20261208-05-preview.log`,96 行。
   - `apply`:上游树 `6644618601`、上游树提交 `8024dab0f0`、移走 151、写出 355、覆盖 611、自动合成 19、写回 113、冲突 12,八段与 `plan` 逐项相等。日志 `/tmp/20261208-07-apply.log`,74 行。
   - `status`:12 件全部「无冲突标记,可提交」;全树冲突标记扫描零命中。日志 `/tmp/20261208-19-status.log` 18 行、`/tmp/20261208-18-conflict-scan.log` 0 行。
   - `pnpm install --frozen-lockfile`:退出码 0,`Packages: +7 -2`,9.3 秒。日志 `/tmp/20261208-24-install.log`,39 行。
   - `finish`:12 件处置完、零缺失、ECR 树 `8fe58af332`、ECR 提交 `813454c3d1`、`update-ref` 退出码 0、刷新后 status 0 行。日志 `/tmp/20261208-25-finish.log`,19 行。
   - `verify`:八项全过(上游端点唯一、HEAD 单父、上游树提交之树等于 `6644618601`、上游端点等于 merge-base、工作区干净、定制面 145 件、`origin/main..HEAD` 180 笔、内容级判据 1/1/5/0)。日志 `/tmp/20261208-26-verify.log`,188 行。
   - `.d.ts` 残留:find 16 件、`git ls-files` 16 件、差集 0。日志 `/tmp/20261208-27-dts.log`。
   - `spawnOp.test.ts`:68 用例全过,6.44 秒。日志 `/tmp/20261208-29-spawnop.log`,12 行。
   - 同步轮全量回归:首次启动即因 `spawn.ts` 语法错误失败(日志 `/tmp/20261208-28-regression-sync.log`);修正后重跑,退出码 1,耗时 634.55 秒,`Test Files 22 failed | 1733 passed | 7 skipped (1762)`、`Tests 74 failed | 32885 passed | 1 expected fail | 48 skipped (33008)`(日志 `/tmp/20261208-34-regression-sync.log`,30154 行)。FAIL 行 76 条、唯一用例 74 条,清单 `/tmp/20261208-43-failures.txt`。
   - 74 条归因:`randomSequences` 32 条(上游 `faad444599` 新增用例,本线压缩摘要前缀中文致 fake model 脚本失配)、`released-sessions` 6 条(上游 `a59c079c50` 新增录制夹具,本线压缩模板、bash 输出 `Wall time` 前缀与工具顺序不同)、`vis-server` 6 条与 `loopEventFold` 1 条(本线压缩双常量致条数偏移)、`resume-twin` 1 条与 `auto-compaction` 1 条(压缩域既有)、`store` 4 条与 `towerService` 1 条与 `worktreeService` 4 条(本机 git 无全局身份与中文 locale)、`fsService` 1 条(本机 fd)、`toolSelect` 1 条(上游 #5970)、`kap-server` 1 条(`worktreeInventory` 分类)、`cli` 1 条(超时)、`kimi-code-app` 2 条(Electron SUID 与超时)。其中 `fullCompaction` 6 条与 `execTool` 2 条经修复后复跑全过,已从失败集合移除。
   - 修复复跑:`fullCompaction.test.ts` 133 用例全过(`/tmp/20261208-50-fc-retest2.log`);`execTool.test.ts` 14 用例全过(`/tmp/20261208-52-exectool.log`)。
   - 判据校验:`python3 kimicode-ecr-check.py --quiet` 判据 168 条全过、退出码 0,上游引用 `f82928e44c`(`/tmp/20261208-30-ecr-check.log`)。
   - 字段校验:`python3 kimicode-ledger-field-check.py --quiet` 条目 73、冻结缺项 17、无新增缺项(`/tmp/20261208-31-field-check.log`)。
   - `pnpm install --frozen-lockfile`:见前条。
   - 全量回归第二轮:`env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=6`,退出码 1,耗时 600.24 秒,`Test Files 20 failed | 1735 passed | 7 skipped (1762)`、`Tests 66 failed | 32893 passed | 1 expected fail | 48 skipped (33008)`(日志 `/tmp/20261208-54-regression-sync2.log`,28507 行)。与第一轮集合差:只在第一轮 8 条(`fullCompaction` 6、`execTool` 2),只在第二轮 0 条。
   - 压缩域定向首跑发现 `loopEventFold.test.ts` 1 条失败,根因为本线双常量 2/1 致省略标记插入(上游 20000/2000);按参照手册第四节第一类改断言为本线实得 7 条并补 `compaction_elision` 结构断言,提交 `37b4f72b7`;单跑 28 用例全过(`/tmp/20261208-60-loopfold.log`),压缩域定向 223 用例全过(`/tmp/20261208-61-compaction2.log`)。
   - 补充测试:两条 typecheck 均退出 0(`/tmp/20261208-62-tc-agentcore.log`、`/tmp/20261208-63-tc-core.log`);pi-tui `tests 1266`、`pass 1264`、`fail 0`、`skipped 2`(`/tmp/20261208-64-pi-tui.log`)。
   - 全量回归第三轮(提交后工作区状态):`Test Files 20 failed | 1735 passed | 7 skipped (1762)`、`Tests 67 failed | 32892 passed | 1 expected fail | 48 skipped (33008)`(日志 `/tmp/20261208-65-regression-sync3.log`,28699 行)。与第二轮集合差:转绿 1 条(`loopEventFold`),新增 2 条(`store.test.ts` 并发锁回收用例与 `sdk-rpc-client-v2.test.ts` 15000ms 超时),两文件单跑均通过(store 235 过 3 条已登记环境失败,`/tmp/20261208-68-store-single.log`;kimi-sdk 191 全过,`/tmp/20261208-69-sdk-single.log`),判为时序浮动。
   - 全量回归第四轮(页脚摘除恢复后):`Test Files 19 failed | 1736 passed | 7 skipped (1762)`、`Tests 66 failed | 32892 passed | 1 expected fail | 48 skipped (33007)`(日志 `/tmp/20261208-89-regression-sync4.log`,28499 行)。与第二轮集合差:转绿 1 条(`loopEventFold`),新增 1 条(`store.test.ts` 并发锁回收用例,与第三轮同一条,单跑通过),无其他新增。
   - 恢复页脚摘除:第三轮后判据校验报出 `ECR-2609-001` 与 `ECR-2611-026` 两条,特征 `contextSummary = recoveryFooter` 期望零处;查台账确认该行为使用者 2026-09-05 确认的页脚摘除定制,前笔 `79b1ddde4b` 补回页脚属撤销定制;`2be3c8004` 恢复 `contextSummary: summaryText` 与纯 `summaryOutputTokens`,测试恢复六个本线形态用例并删除 footer token 计数用例;压缩域定向 222 用例全过(`/tmp/20261208-84-compaction3.log`),typecheck 退出 0(`/tmp/20261208-85-tc2.log`),lint 退出 0(`/tmp/20261208-86-lint3.log`);提交后判据 168 条全过(`/tmp/20261208-88-ecr-check3.log`)。
   - `pnpm lint`:首跑退出码 1,棘轮基线 `fullCompaction.test.ts`:2 与实际 0 不符;运行 `node scripts/checks/ratchet.mjs --update` 下调(2585→2583 findings、749→748 files),提交 `b9d9fa382`;复跑退出码 0(`check-comments: OK (5870 files)`、`oxlint: 6011 files have no findings`、`ratchet: 72 rules frozen at 2583 findings in 748 files`)(`/tmp/20261208-72-lint2.log`,21 行)。
   - 出包前置:工作区零改动、分支 `rz-custom`;`auto_install=false` 与 `KIMI_CODE_NO_AUTO_UPDATE=1` 在位;外置盘 `ok`;版本行 `2.9.2-custom`;`pnpm install --frozen-lockfile` 退出码 0(`/tmp/20261208-57-install.log`,24 行);整仓备份 `kimicode-repo-auto-20261208-022722.tar`,2.9G,`consistency=clean`、`verify_tar=ok`,`head=b9d9fa382`(`/tmp/20261208-73-backup.log`,12 行)。
   - `.d.ts` 残留:find 16、`git ls-files` 16、差集 0,输出「无需处理」。
   - 四步构建:`Web assets OK`(783 entries,`/tmp/20261208-74-webassets.log`);`==> Native build complete`(`/tmp/20261208-75-sea.log`,49 行);`Native smoke passed: .../dist-native/bin/linux-x64/kimi`(`/tmp/20261208-76-smoke.log`,7 行);`Wrote native artifact:` 与 `Wrote artifact checksum:`(`/tmp/20261208-77-package.log`,6 行)。
   - 产物校验:zip 66390397 字节、sha256 `73cf2ff9aded44f7c2598a5952020eb42488cebdedda78749dac6c6770c7945f`,`sha256sum -c` 输出「成功」;解包 `/tmp/kimi-new/kimi` 190188736 字节、sha256 `f7bc4b88a2028137553739d25a18e935125cad4d8b302447a624db8f9b3580ce`,与构建产物同值;`--version` 输出 `2.9.2-custom`;时效复验 `git ls-files` 7329 件、晚于产物者 0 件(`/tmp/20261208-80-freshness.log`);artifacts 目录本次产物只有 zip 与 `.sha256`,`.tar.gz` 与 `.zst` 为 12-04 至 12-05 旧副产物。
   - 出包记录:`tmp/ai-sessions/20261208-03-出包记录.md`。

6. 判据行:判据表两行改路径,条数不变。`ECR-2608-010` 的 `packages/agent-core-v2/src/agent/tools/fetch-url/fetch-url.md` 与 `packages/agent-core-v2/src/agent/tools/web-search/web-search.md` 改为 `packages/agent-core-v2/src/features/web/tools/{fetch-url/fetch-url.md,web-search/web-search.md}`,判据形态「中文至少 50 字」不变。

7. 状态:done.

8. 期后注记(2026-12-08):使用者报告图片读取功能在旧路径模式(不开启实验功能)下不可用,Web 端上传图片导致请求失败。补充取证:两张图片均为网页端发送,失败发生在手机端网页,失败形似 403 请求且本地 magipie 反代后端无该请求记录,界面曾出现一条字迹闪烁、无法看清的媒体错误;同日在终端会话中 `ReadMediaFile` 读取同一媒体目录的 PNG 成功(268755 字节、1545x972)。使用者复测未再现失败,判为待复现;候选方向为手机端所访问的服务链路与本地反代不一致、403 来自中继或认证层。未定位,不宣称修复。

### ECR-2612-010 第 40 轮上游同步（上游 `25a619c3`，46 笔）与版本行递进至 2.9.3-custom

现状:done.失效点:无(同步本身完成).实施提交:见第 4 条。

1. 动机:例行上游同步与出包。使用者当次指令为「更新上游同步出包」并授权自主处理。本轮区间为 `f82928e44c`(第 38 轮合入位置)至 `25a619c355`(2026-12-10 plan 实测),46 笔。上游改动面 973 件(`--no-renames` 口径,35392 增 15869 删),定制面 147 件,交集 30 件(M 30 / A 0 / D 0),未碰 117 件,上游单方面新增 259、删除 125、修改 559。TOWER 相关 3 笔行为变更:`0c20b67dc6`(#6102 死锁回收串行化)、`e6d677de76`(#6131 异常死亡唤醒与通知抑制)、`58f516afb5`(#6173 恢复屏障重构)。

2. 改动内容:
   1. 上游删除面 125 件:旧 Desktop E2E 全套(含三个 workflow 与 `scripts/checks/legacy-e2e.*`)、`agent/loop/toolSelectPolicy.ts`(迁至 `features/toolSelect/`)、`kap-server` 环境路由两件、app-client 面板动画三件与旧版本测试夹具;引用方全部落于上游改动面,覆盖差集零悬挂(本线未碰的 117 件中命中 4 处均为 docs 历史叙述)。
   2. 交集 30 件逐件处置:10 件冲突、20 件自动合成。`.gitignore` 补 `tests/e2e/run-records/`;`AGENTS.md` 按整份中文重写专条只补 `tests/scenarios/perf` 说明;`system.md` 插入 #6187 五条反防御性措辞规则的中文译文、删除 #6163 已移除的无沙箱断言;三份塔提示词保留本线中文全文,补 `tower.worker.transcript` 诊断与「收件箱消息、异常死亡与缺失完成」唤醒类型;`store.ts` 的 `createExclusively` 错误处理跟随上游 `throw error`;`fullCompaction.test.ts` 采用上游 `openTestAgent`/`sessionServices` 导入、`recoveryAgent` 补 `await`、保留本线「不追加恢复指针」测试名与断言、删除上游恢复页脚 token 测试;`store.test.ts` 采用上游新形态断言、保留本线 `需恢复` 中文测试名、去掉 Windows skipIf;`towerService.test.ts` 删除上游重新引入的 write guard 测试块(本线源码零命中,实现已于 ECR-2611-017 移除)、`createTestAgent` 改 `await openTestAgent({ cwd: repo }, ...)`。
   3. `synthesis-check` 首跑发现 `profile-shared.test.ts` 1 用例失配(上游 #6187 新增测试按英文标题截取段落,本线标题已中文化致截取为空),改断言为本线中文标题与中文规则文本后通过。
   4. 同步轮全量回归发现 1 条本线处置遗漏:`store.test.ts` 的 `reports 需恢复` 断言保留上游英文错误串而本线实现输出中文,改为 `/需恢复:.*git rebase --abort 也失败:.*fixture abort failure/`,单跑通过。
   5. 版本行递进至 `2.9.3-custom`(上游仍为 `2.9.1`,本线上次出包为 `2.9.2-custom`)。

3. 权衡记录:
   1. `store.ts` 的 `createExclusively` 中文包装不保留:`rel` 是上游已删除的旧循环变量,保留会编译失败;`TowerProtocolError` 无 `cause`,包装会吞掉原始 errno。跟随上游 `throw error` 保留根因。
   2. write guard 测试块删除:本线 ECR-2611-017 已移除写守卫实现(源码 `tower workers may only write` 零命中),上游 #6151 在该块新增 Windows 用例,冲突呈现为上游侧 160 行对本线空。保持删除状态,不重新引入测试。
   3. `#6131` 属第三种形态(提示词与实现同改):三份塔提示词不整份取上游、不整份保留旧版,保留本线中文结构,只补上游新增的 transcript 诊断与唤醒类型;本线既有段落一字不动。

4. 实施提交:上游树提交 `408383dabba33a56d5300980cda53254a36ca0f2`(树 `63b7d0171c` 等于上游新版树);ECR 层提交 `2ed5b85307741b662b1b1ac027840ad4293ad577`(ECR 树 `adc85c4a21`);测试断言适配 `be065fa15`;台账与参照手册 `89ed54e87`;版本行 `ff2b89f6b`;判据表零改动注记 `713609523`。

5. 验证证据出处(2026-12-10 当次):
   - `plan`:上游端点 `f82928e44c`、上游新版 `25a619c355`、46 笔、973 件(35392 增 15869 删)、定制面 147 件、交集 M 30 / A 0 / D 0、未碰 117 件、上游单方新增 259 删除 125 修改 559。日志 `/tmp/20261210-06-plan.log`,93 行。`merge-base --all` 唯一一行 `f82928e44c`。
   - `preview`:自动合成 20 件、冲突 10 件(17 段)。日志 `/tmp/20261210-08-preview.log`,80 行。
   - `apply`:上游树 `63b7d0171c`、上游树提交 `408383dabba33a56d5300980cda53254a36ca0f2`、移走 125、写出 259、覆盖 559、自动合成 20、写回 117、冲突 10,八段与 `plan` 逐项相等。日志 `/tmp/20261210-10-apply.log`,73 行。
   - `status`:10 件全部「无冲突标记,可提交」。日志 `/tmp/20261210-12-status.log`,16 行。
   - `synthesis-check`:首跑退出码 1(`profile-shared.test.ts` 1 条失配,日志 `/tmp/20261210-14-synthesis.log`,25 行);改断言后重跑退出码 0,13 文件 808 用例全过(日志 `/tmp/20261210-17-synthesis-retry.log`,22 行)。
   - `pnpm install --frozen-lockfile`:退出码 0,`Packages: +1`,10.1 秒。日志 `/tmp/20261210-13-install.log`,40 行。
   - `finish`:10 件处置完、零缺失、ECR 树 `adc85c4a21`、ECR 提交 `2ed5b85307`、`update-ref` 退出码 0、刷新后 status 0 行。日志 `/tmp/20261210-18-finish.log`,19 行。
   - `verify`:八项全过(上游端点唯一、HEAD 单父、上游树提交之树等于 `63b7d0171c`、上游端点等于 merge-base、工作区干净、定制面 147 件、`origin/main..HEAD` 193 笔、内容级判据 1/1/5/0)。日志 `/tmp/20261210-19-verify.log`,190 行。
   - `python3 kimicode-ecr-check.py`:判据 168 条全过、退出码 0,上游引用 `25a619c3`。日志 `/tmp/20261210-20-ecr.log`,341 行。
   - `pnpm build`:退出码 0,108 秒,`Web assets OK: ... (783 entries)`。日志 `/tmp/20261210-21-build.log`,2502 行。
   - `pnpm -C apps/kimi-code run smoke`:退出码 0,`Bundle smoke passed`。日志 `/tmp/20261210-22-smoke.log`,5 行。
   - `.d.ts` 残留:tracked 16、found 16、差集 0(`/tmp/20261210-23-dts-dryrun.log`)。
   - 定向测试(`test/agent/fullCompaction` 与 `test/agent/contextMemory`):6 文件 222 用例全过,20.44 秒。日志 `/tmp/20261210-24-targeted.log`,62 行。
   - 两条 typecheck(agent-core-v2 与 core):均退出码 0。日志 `/tmp/20261210-25-typecheck-corev2.log`、`/tmp/20261210-26-typecheck-core.log`。
   - 同步轮全量回归:`env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=6`,退出码 1,684.34 秒,`Test Files 21 failed | 1744 passed | 7 skipped (1772)`、`Tests 77 failed | 33143 passed | 1 expected fail | 53 skipped (33274)`(日志 `/tmp/20261210-27-regression.log`,29438 行;FAIL 行 81 条、唯一用例 77 条,清单 `/tmp/20261210-28-failures.log`)。77 条归因:randomSequences 39 条(本线压缩摘要前缀中文致 fake model 脚本失配)、released-sessions 6 条(本线压缩模板与工具顺序)、request-cost 8 条(本线中文提示词长度致 token 偏移)、vis-server 6 条(本线双常量致条数偏移)、本机 git 无全局身份 3 条(store 2、towerService 1)、本机 git 中文 locale 1 条(store 任务分支 already exists)、worktreeService 4 条(本机 git 身份与 locale)、环境类 5 条(kap-server worktreeInventory 1、release-artifacts I/O 1、kimi-code-app jsdom 与 Electron 2、fsService 本机 fd 1)、压缩域既有 2 条(resume-twin 1、auto-compaction 1)、上游行为变更 1 条(toolSelect #5970)、本线处置遗漏 1 条(`reports 需恢复`,已修复并单跑通过,`/tmp/20261210-30-store-retry2.log`)、零定制包测试被本线定制影响 1 条(`testkit-model` 写作规则、子代理清单与中文化)。
   - pi-tui:`node --test test/*.test.ts`,tests 1266、suites 188、pass 1264、fail 0、skipped 2(`/tmp/20261210-31-pi-tui.log`,1687 行)。
   - 出包:见期后注记。

6. 判据行:条数不变(168),无改动;上游引用随 HEAD 指向 `25a619c3`。

7. 状态:done.

8. 期后注记(2026-12-10 出包):产物 `kimi-code-linux-x64.zip` 66439929 字节,sha256 `d9ff6f699988b28ded9407fc6039708ec0556237f3dd53d45b986e6ed216796e`;解包二进制 190319808 字节,sha256 `f0576eca7631ba89c923d005c92e9a45f4f6d6d505e5c5b5fa0e08e8ee599818`,与构建产物同值;`--version` 为 `2.9.3-custom`;时效复验 7463 件跟踪文件晚于产物者 0 件。出包轮全量回归 `Test Files 21 failed | 1744 passed | 7 skipped (1772)`、`Tests 76 failed | 33144 passed | 1 expected fail | 53 skipped (33274)`,与同步轮集合差为只在同步轮 1 条(已修复的 `reports 需恢复`)、只在出包轮 0 条。出包记录见 `tmp/ai-sessions/20261210-02-出包记录.md`。现役程序替换须由使用者亲手施行(手册 5.4)。

现状:done.失效点:无.实施提交:见第 4 条。

1. 动机:上游 `dc4014accf`(PR #5722)把 13 个独立 tower 工具重构为单一 `TowerExec` 沙箱,删除 `features/tower/tools/` 整个目录。本线在该目录的中文化与三处行为定制随文件消失,新结构 `features/tower/sandbox/` 为上游英文原文。同步阶段(`ECR-2612-006`)按维护手册 4.4 令删除生效、ECR 层不恢复,重建另立本条。使用者当次指令要求「先同步 然后再中文化」,故分两笔,使结构适配与新增中文化各自可独立验证与回退。

2. 改动内容(12 文件,300 增 273 删):
   1. `sandbox/exec.md`(88 行 diff):整份中文化。含 `tower.*` 读取 API 6 项(`status`、`missions`、`gate`、`worker.transcript`、`inbox.list`、`inbox.ack`)与动作 API 10 项(`init`、`plan`、`spawn`、`review`、`merge`、`rebase`、`mission`、`send`、`finding`、`teardown`)全部说明。`title` 字段按 `ECR-2611-018` 行为改写为「标题可用任何语言(含中文),但分支 slug 只保留 ASCII 字母与数字……」。
   2. `sandbox/worker-exec.md`(44 行 diff):整份中文化。
   3. `sandbox/ops/statusReader.ts`(70 行 diff):29 处文案中文化,含状态标题(`tower 状态——开启`/`tower 模式:关闭`)、base 行、任务、名册、评审检查、收件箱、并发、最近活动、待派发、已终止 worker、自动唤醒、恢复提示、就绪与被拒。
   4. `sandbox/ops/spawn.ts`(139 行 diff):任务书四段全文中文化(workplace、survey、worker、reviewer);新增 `readUserSystemPrompt()` 与 `ILogService` 注入(`ECR-2611-024` 重建);「不是权限障碍」越界放宽句恢复(`ECR-2611-017` 重建);「被使用者停止先问使用者」处置规则保留(`ECR-2611-024` 同批);历史段与附加指令段中文化。
   5. `sandbox/ops/messaging.ts`(12 行 diff):6 处工具 description 与执行描述中文化。
   6. `sandbox/ops/tracking.ts`(10 行 diff):4 处中文化。
   7. `sandbox/ops/integration.ts`(24 行 diff):12 处中文化(merge/rebase 的 description 与结果提示)。
   8. `sandbox/ops/workspace.ts`(18 行 diff):9 处中文化(init/plan/teardown)。
   9. `sandbox/ops/support.ts`(4 行 diff):2 处中文化(主 agent 专用与打开 tower 模式的提示)。
   10. 测试适配 3 件:`execTool.test.ts` 2 处、`ops.test.ts` 约 40 处(含「rejects a non-ASCII mission title」用例按 `ECR-2611-018` 行为改写为「接受非 ASCII 标题并保留原文」)、`spawnOp.test.ts` 约 30 处,断言由英文串改为本线实得中文串。

3. 权衡记录:
   1. 分成两笔而非一笔:同步(`ECR-2612-006`)与重建(本条)分开,使结构适配与新增中文化各自可独立验证与回退。使用者当次指令明确此顺序。
   2. 越界写守卫删除与 ASCII 校验删除在同步后仍然生效(`towerService.ts` 与 `store.ts` 的删除未回退),本条只重建随文件删除而丢失的三处:任务书等价句、`readUserSystemPrompt`、被停止者处置规则。
   3. 中文化会改变模型可见文本,进而改变 tower 模式主会话、worker、reviewer 三类角色的行为表述。按仓库 `AGENTS.md`「提示词文本即核心行为」,本条受影响面为:全量 tower 会话(三份 `injection/*.md` 已在同步阶段改写)、worker 与 reviewer 任务书(`spawn.ts`)、全部 tower 工具描述(`exec.md`、`worker-exec.md` 与 `ops/*.ts` 的 description)。
   4. 上游后续若再改 `sandbox/` 结构,本轮中文化会再次冲突。代价已知,与 `ECR-2611-019`、`ECR-2611-023` 的历史权衡一致。

4. 实施提交:`ab5e721214` feat(tower): 中文化与三处行为定制在 sandbox 新结构重建(ECR-2612-007)。

5. 验证证据出处(2026-12-05 当次):
   - `pnpm -C packages/agent-core-v2 run typecheck`:退出 0、零编译错误(`/tmp/20261205-235-tsc.log`)。
   - `pnpm lint`:退出 0、零失败项(`/tmp/20261205-253-lint.log`)。
   - tower 定向测试:`LC_ALL=C LANG=C pnpm exec vitest run --maxWorkers=4 packages/agent-core-v2/test/features/tower`,11 文件 646 用例全过(`/tmp/20261205-239-tower17.log`)。
   - `sdk-rpc-client-v2.test.ts` 191 用例全过(`/tmp/20261205-251-sdk2.log`)。
   - 全量回归:`env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=6`,586.92 秒,`Test Files 22 failed | 1714 passed | 7 skipped (1743)`、`Tests 97 failed | 32435 passed | 1 expected fail | 42 skipped (32575)`(`/tmp/20261205-241-regression2.log`,32754 行)。97 条失败全部归入已登记项:`vis-server` 79 条(`%20` 路径)、locale 与 testkit 隔离 8 条、I/O 慢 1 条、jsdom 与 Electron 2 条、既有 `auto-compaction` 3 条、上游 #5970 行为变更 1 条(零定制包)、本线双常量 1 条(`loopEventFold`)、`fsService` 1 条(本机安装 fd 二进制致自签名引导路径被绕过)。无一指向本条代码。
   - `python3 kimicode-ecr-check.py --quiet`:判据 159 条全过、退出码 0(`/tmp/20261205-256-ecr2.log`)。

6. 判据行:新增 9 行,条数由 159 增至 168。

7. 状态:done.

8. 期后注记(无)。

### ECR-2612-011 第 41 轮上游同步（上游 `25a619c3` 至 `e9370caa`，51 笔）

现状：done，仍生效。失效点：无。

1. 动机：把上游自第 40 轮以来的 51 笔提交合入本线，维持与上游的 pull-only 关系。

2. 改动内容：
   1. 上游树提交 `cec0893e8d0740ef37abcd99953b9ac13352a92a`，树 `f9ac90286c` 等于上游新版树；ECR 层提交 `7b29e73dbd33abc887763bf1a144b307c1a7e7bc`，ECR 树 `d7c95e6047`。
   2. 交集 22 件，其中自动合成 14 件、冲突 8 件。冲突 8 件逐件处置：`AGENTS.md` 取本线侧全文；`apps/kimi-code/package.json` 版本行 `2.10.0-custom`；`compactionHandoff.ts` 两段取上游侧，本线定制迁至 `compactionRetention.ts`；`fullCompactionService.ts` 的 `contextSummary: summaryText` 加 `compactedCount`；`context.test.ts` 一段取本线侧；`fullCompaction.test.ts` 十一段逐段处置；`oxlint-ratchet.json` 取上游侧；`instructions.json` 取本线侧后删失效登记。
   3. 上游删除 23 件全部移出磁盘并随上游树删除。其中 `.agents/skills/` 下 7 件随上游 `28503b0bee`（#6243）迁至 `contributing/skills/`，`review-duplication` 被上游删除。
   4. 合并期新定制三项：压缩域双零见 ECR-2612-012；tower 中文化补译与 `agent.md` 对齐见 ECR-2612-013；`AGENTS.md` 技能体系节与 `docs/kimi-code定制清单.md` 第 340 行按上游目录迁移改写路径。

3. 权衡记录：
   1. 冲突件 `compactionHandoff.ts` 取上游侧而非手工合并：上游 `37e1da286b`（#6087）把保留策略整段迁往新文件 `compactionRetention.ts`，旧文件的双常量已无承载对象，强行保留会得到无引用代码。本线定制在新文件重建，见 ECR-2612-012。
   2. 上游技能目录迁移按跟随上游处理：项目级技能发现机制只扫描 `.kimi-code/skills` 与 `.agents/skills`，`contributing/skills/` 下 8 项技能不再能经 `Skill` 工具加载。使用者 2026-12-11 裁定跟随上游并改写路径，`AGENTS.md` 已写明须显式读取 `contributing/skills/<技能名>/SKILL.md`。
   3. 合并期新定制并入 ECR 层提交，偏离作业规程 2.10「合并期经使用者决定实施之新定制，按新号单独登记、单独提交，不并入 ECR 层」。成因是 `kimicode-sync.py` 第 458 至 460 行的 `finish` 执行 `git add -u`，把工作区全部已跟踪改动写入索引，而脚本假设工作区只有同步改动。本轮按现状执行；脚本修正列入本轮手册修正范围，使下一轮起 `finish` 只把同步清单覆盖的路径写入索引。

4. 实施提交：上游树提交 `cec0893e8d0740ef37abcd99953b9ac13352a92a`；ECR 层提交 `7b29e73dbd33abc887763bf1a144b307c1a7e7bc`。

5. 验证证据出处（2026-12-11 当次）：
   - `python3 kimicode-sync.py verify` 八项全过：上游端点唯一、单父、上游树相同、端点等于 merge-base、工作区 0 行、定制面 149 件、四条内容级判据命中 1/1/5/0。
   - `python3 kimicode-sync.py synthesis-check` 退出码 0，`Test Files 9 passed (9)`、`Tests 710 passed (710)`。
   - `pnpm lint` 退出码 0，19 项检查全绿；`pnpm -C packages/agent-core-v2 run typecheck` 退出码 0。

6. 判据行：本轮无新增判据行，新增判据归 ECR-2612-012 与 ECR-2612-013。

出包记录：`tmp/ai-sessions/20261211-07-出包记录.md`（七节齐全）。本机通道已触发，产物 `kimi-code-linux-x64.zip` 66537804 字节、sha256 `d2a409e634f952b690d41cdc16bcefc08d310dcab963bd4e79879b22aaddbea7`；私有仓 CI 通道本轮未触发。

7. 状态：done。

### ECR-2612-014 同步脚本 finish 只把同步清单覆盖的路径写入索引

现状：done，仍生效。失效点：无。

1. 动机：`kimicode-sync.py` 的 `cmd_finish` 第 10 步原执行 `git add -u`，把工作区全部已跟踪改动写入索引。作业规程 2.10 要求「合并期经使用者决定实施之新定制，按新号单独登记、单独提交，不并入 ECR 层」，2.6 要求「进 `finish` 之前，除冲突件之外不应有其他未提交改动」。脚本假设工作区只有同步改动，与合并期实施新定制的实际流程不符：第 41 轮有 23 件定制改动被并入 ECR 层提交，见 ECR-2612-011 第 3.3 条。

2. 改动内容：`cmd_finish` 第 10 步改为按 `清单-交集M.txt`、`清单-交集A.txt`、`清单-交集D.txt`、`清单-上游新增A.txt`、`清单-上游修改M非定制面.txt` 五份清单去重后逐件执行 `git add -u -- <路径>`，每批 200 件。清单之外的已跟踪改动留在工作区并打印清单。留在工作区的改动含删除时停止并提示先处置。第 11 步完整性核对不变。

3. 权衡记录：
   1. 不采用「`finish` 前由主会话先提交定制改动」：提交会移动 HEAD，而 `update-ref` 以状态文件的「同步前 HEAD」为旧值，HEAD 变化后该步必然失败。
   2. 不采用 `git stash` 暂存定制改动：`stash` 会把同步改动一并暂存，且与 `checkout-index -a -f` 刷新工作区的时序难以保证。
   3. 保留第 11 步完整性核对不变：该步检查索引中有而工作区无的路径，恰好能拦住「留在工作区的定制改动含删除」的情形，故在第 10 步之后显式检测该情形并提前停止，避免报错信息误导为「漏写上游新增文件」。

4. 实施提交：待提交。本轮 `finish` 已在改动前执行完毕，改动于 `finish` 之后实施。

5. 验证证据出处（2026-12-11 当次）：`python3 -m py_compile kimicode-sync.py` 通过；`python3 kimicode-sync.py status` 输出正常。新逻辑自下一轮同步起生效，尚未经实际 `finish` 验证。

6. 判据行：不设。`kimicode-sync.py` 不在 `kimicode-ecr-check.py` 的核对范围，判据表只覆盖源码与测试文件；可核对性由第 5 条的验证命令保障。

7. 状态：done。

---

### ECR-2612-015 cron 三件工具描述按上游新版重译

现状：done，仍生效。失效点：无。

1. 动机：上游 `cca9bae3d7`（#4557，2026-10-30）把 cron 三件工具描述精简为 7、1、1 行，本线中文化仍基于旧版长描述（95、20、22 行）。`ECR-2610-008` 动机第 1 条载使用者 2026-10-30 的决定「上游缩减或重述且不改行为模式的，批准执行；行为模式改变或不确定的，逐件询问用户」。核实上游 `cronService.ts` 与本线同为 587 行，抖动、7 天过期、合并计数与 stale 四项实现位置逐行相同，上游仅精简描述而未改行为模式，符合该决定的执行条件。`ECR-2610-008` 当次处置十件工具描述，cron 三件未纳入，属遗漏。

2. 改动内容：三件整份重译，行数与上游新版一致。
   1. `cron-create.md` 由 95 行改为 7 行：删除五字段格式详解、一次性与重复任务分节、触发信封、7 天过期、抖动行为、会话生命周期、数量限制、返回字段、主动告知用户九节，译入上游新版四项要点。
   2. `cron-delete.md` 由 20 行改为 1 行：删除 id 取值来源、删除行为分型、续期模式、使用指引四段，译入上游新版三项要点。
   3. `cron-list.md` 由 22 行改为 1 行：删除返回字段逐项说明与使用指引五项，译入上游新版四项要点。

3. 权衡记录：
   1. 不采用「维持本线版并登记为有意定制」：本线三件无环境纪律句，不属 `ECR-2608-012`「上游放松的我们不放松」的适用对象；`ECR-2611-001` 第 2.3 条保留的 `edit.md`、`read.md`、`write.md`、`read-media.md` 纪律句与 `bash.md` 的 `sed`/`awk` 行均为本线环境约束，cron 三件无此类内容。
   2. 不采用「维持本线版并补齐上游新版要点」：上游方法论（PR #4521、#4546）为工具描述只写模型推不出又影响用法的事实，细节移交参数 schema。本线 `cronCreateTool.ts`、`cronDeleteTool.ts`、`cronListTool.ts` 三件工具实现与上游相同（`git diff --stat e9370caa HEAD -- packages/agent-core-v2/src/features/cron/` 的差异仅三份 `.md`），细节已由 schema 承载。
   3. 删除的细节（抖动偏移量、7 天窗口、触发信封 XML 格式、返回字段）由参数 schema 与运行时 `stale` 标记承接，本线未另加替代说明。

4. 实施提交：待提交。

5. 验证证据出处（2026-12-11 当次）：
   - 三件行数与汉字数（脚本 `tmp/py/20261211/cron-md-hanzi.py`）：`cron-create.md` 7 行 187 字、`cron-delete.md` 1 行 51 字、`cron-list.md` 1 行 50 字。
   - 断言残留检索：`提示词安排到未来`、`按 id 取消一个已排期`、`列出当前会话中全部已排期`、`cron 表达式使用标准` 四串于 `packages/agent-core-v2/test` 与 `src` 零命中；`Schedule a prompt to be enqueued`、`Cancel a live cron task`、`List this session's cron tasks` 三串于 `packages/agent-core-v2` 零命中。
   - `LANG=C LC_ALL=C pnpm -C packages/agent-core-v2 exec vitest run test/features/cron --maxWorkers=6` 得 `Test Files 6 passed (6)`、`Tests 94 passed (94)`。
   - `LANG=C LC_ALL=C pnpm -C packages/agent-core-v2 exec vitest run test/agent/loop test/features/plan test/tool --maxWorkers=6` 得 `Test Files 1 failed | 27 passed (28)`、`Tests 1 failed | 571 passed (572)`，唯一失败为 `journal.test.ts` 的压缩恢复断言，与本条无关，见 ECR-2612-016。

6. 判据行：新增三行「零处」，特征串 `抖动行为`、`续期模式`、`ageDays` 于本线与上游 `e9370caa` 同路径副本均零命中（脚本 `tmp/py/20261211/verify-new-criteria.py`）。另把 `ECR-2608-010` 三行的「中文至少 50 字」改为实测汉字数的 80% 向下取整，即 149、40、40：重译后 `cron-list.md` 恰为 50 字，原阈值无余量，译文微调即会误报定制失效；改判口径与 `ECR-2611-030` 一致。

7. 状态：done。

---

### ECR-2612-016 journal.test.ts 压缩恢复断言按双零形态改写

现状：done，仍生效。失效点：无。

1. 动机：`ECR-2612-012` 把压缩产物保留策略改为双零后，`packages/agent-core-v2/test/agent/loop/journal.test.ts` 的恢复断言仍为最小残片形态（期望 6 条消息，含 `'run '` 与 `'ecks'` 两段残片），与实现不符。该断言为第 17 轮按当时的双常量形态所改（见 ECR-2611-006 第 2 条第 4 项），双零后未同步。第 41 轮收尾验证未跑该文件，故未被发现。

2. 改动内容：`restores multi-step tool exchanges and mid-step compaction without mutating input records` 用例的 `toMatchObject` 断言由 6 条改为 4 条，按实得形态逐条写出 origin：首条 `compaction_elision`，次条 `compaction_summary` 且文本为 `compacted summary`，第三条 `compaction_continuation`，末条为 assistant 的 `done after compaction`。补两条结构断言：`toHaveLength(4)` 与 `JSON.stringify(restored.input.messages)` 不含 `'run checks'`。冻结断言的下标由 `[5]` 改为 `[3]`。

3. 权衡记录：
   1. 不改实现与常量：按参照手册第四节第一类「定制面内之测试文件按本线形态改断言，先例见 `ECR-2611-004`」，该文件在定制面内（本线改过，上游本轮未改）。
   2. 不删该用例：用例验证的是「恢复后消息序列与压缩记录一致」，双零下仍有效，仅期望形态随策略变化。
   3. 省略标记文本不断言具体内容：该文本含 token 数量，随输入变化，故只断言 origin 变体。

4. 实施提交：待提交。

5. 验证证据出处（2026-12-11 当次）：
   - 改前：`LANG=C LC_ALL=C pnpm -C packages/agent-core-v2 exec vitest run test/agent/loop/journal.test.ts --maxWorkers=6` 得 `Tests 1 failed | 19 passed (20)`，错误块实得 4 条消息，首条 origin 为 `compaction_elision`、文本为本线中文省略标记。
   - 改后：同一命令得 `Test Files 1 passed (1)`、`Tests 20 passed (20)`。

6. 判据行：新增两行。`text: 'ecks'` 零处（本线与上游均零命中，语义为最小残片断言已移除）；`toHaveLength(4)` 至少 1 处（本线 1 处、上游 0 处）。

7. 状态：done。

---

### ECR-2612-017 goal 四件工具描述按上游新版重译

现状：done，仍生效。失效点：无。

1. 动机：上游 `cca9bae3d7`（#4557，2026-10-30）把 goal 四件工具描述精简为 3、1、1、1 行，本线中文化基于 `fc0f275dd4`（#3130，2026-08-20）的精简前版本，行数为 14、5、22、22。`ECR-2610-008` 动机第 1 条载使用者 2026-10-30 的决定「上游缩减或重述且不改行为模式的，批准执行」。核实 `git diff --stat e9370caa HEAD -- packages/agent-core-v2/src/features/goal/` 的差异落在四份工具描述、四份提醒与 `goalInjection.ts`，`setGoalBudgetTool.ts` 与 `set-goal-budget.ts` 无差异，上游仅精简描述而未改行为模式。`ECR-2610-008` 当次处置十件，goal 四件与 cron 三件同属遗漏，后者见 ECR-2612-015。

2. 改动内容：四件整份重译，行数与上游新版一致。
   1. `create-goal.md` 由 14 行改为 3 行：合并调用条件、模糊请求处理、完成判定标准与 `replace` 四段。
   2. `get-goal.md` 由 5 行改为 1 行：删除上游 `fc0f275dd4` 版「Use `GetGoal` before deciding whether to continue working, report completion, report a blocker, or respect a pause.」一句的中文译文。
   3. `set-goal-budget.md` 由 22 行改为 1 行：删除数值约束句与受支持单位列表。
   4. `update-goal.md` 由 22 行改为 1 行：删除 `active`、`complete`、`blocked` 三值判据与阻塞审计阈值两节，改为指向生效期间的完整提醒。

3. 权衡记录：
   1. 不保留 `update-goal.md` 的详列判据：本线 `goal-active-reminder.md` 第 14 行已含 `complete` 与 `blocked` 的完整判据，含 3 轮阻塞阈值与例外；上游新版改为指向提醒，语义未变。
   2. 不保留 `set-goal-budget.md` 的单位列表与数值约束：`set-goal-budget.ts` 的 `SetGoalBudgetToolInputSchema` 已含 `z.enum(BUDGET_UNITS)` 与 `value: z.number().positive()`；四舍五入与最小 1 秒由 `setGoalBudgetTool.ts` 的 `normalizeBudgetInput` 与 `MIN_REASONABLE_TIME_BUDGET_MS` 在运行时承接，违规时返回「is not a reasonable goal budget」。
   3. 不保留 `get-goal.md` 的调用时机句：该句为上游 `fc0f275dd4` 版的原文，上游于 `cca9bae3d7` 删除，非本线环境纪律句。

4. 实施提交：待提交。

5. 验证证据出处（2026-12-11 当次）：
   - 四件行数与汉字数（脚本 `tmp/py/20261211/goal-md-verify.py`）：`create-goal.md` 3 行 217 字、`get-goal.md` 1 行 49 字、`set-goal-budget.md` 1 行 91 字、`update-goal.md` 1 行 134 字。
   - 断言残留检索：旧版七个中文串与四个英文串于 `packages/agent-core-v2/test` 与 `src` 全部零命中。
   - 上游两版对照（脚本 `tmp/py/20261211/goal-md-versions.py`）：四件在 `fc0f275dd4` 为 20、5、26、7 行，在 `cca9bae3d7` 与 `e9370caa` 为 3、1、1、1 行。

6. 判据行：新增四行「零处」，特征串取旧版独有内容。另把 `ECR-2608-010` 四行的「中文至少 50 字」改为实测汉字数的 80% 向下取整，即 173、39、72、107：`get-goal.md` 重译后为 49 字，原阈值 50 已不满足。

7. 状态：done。

---

### ECR-2612-018 task 两件工具描述按上游新版重译

现状：done，仍生效。失效点：无。

1. 动机：上游 `cca9bae3d7`（#4557，2026-10-30）把 `task-output.md` 精简为 3 行，`b263e80ff3`（#4630，2026-11-11）把 `task-wait.md` 改为 17 行并删除 timeout 说明。本线两件分别停留于 8 行与 13 行：前者缺上游现行新增的 `AskUserQuestion(background=true)` 触发情形，并保留上游已删的终态元数据与 `output_path` 说明；后者缺 `AskUserQuestion`，并保留上游已删的 timeout 必填说明。按 `ECR-2610-008` 动机第 1 条「上游缩减或重述且不改行为模式的，批准执行」，上游两笔只改描述，本线未改两件工具的实现，属该决定的执行条件。

2. 改动内容：两件整份重译，行数与上游现行一致。
   1. `task-output.md` 由 8 行改为 3 行：补入 `AskUserQuestion(background=true)`，删除终态元数据与 `output_path` 两条说明。
   2. `task-wait.md` 由 13 行改为 17 行：补入 `AskUserQuestion` 与「无后台任务运行时立即返回」「只返回等待结果」两条独立准则，删除 timeout 必填说明，并把合并的一条拆回上游的九条准则。

3. 权衡记录：
   1. 不保留 `task-output.md` 的终态元数据说明：`terminal_reason` 与 `stop_reason` 的取值由运行时返回字段承载，上游判定该说明可省；本线未改实现，行为不变。
   2. 不保留 `task-wait.md` 的 timeout 说明：`ECR-2610-008` 风险登记第 3 条的期后注记已核实 `task-wait.ts` 的 schema 含 `.max(90)` 与 describe 的 (1-90) 上限，工具描述删该说明无损。
   3. `task-list.md`、`task-stop.md`、`fetch-url.md`、`web-search.md` 不在本条范围：四件与上游现行逐句对照后语义完全对应，行数差异来自中文按句换行，判定无滞后。

4. 实施提交：待提交。

5. 验证证据出处（2026-12-11 当次）：
   - 两件行数与汉字数（脚本 `tmp/py/20261211/task-md-verify.py`）：`task-output.md` 3 行 85 字、`task-wait.md` 17 行 442 字。
   - 断言残留检索：旧版四个中文串与 `capped at 90` 于 `packages/agent-core-v2/test` 与 `src` 零命中；`terminal_reason` 与 `output_path` 的命中全部落在实现与其它测试，非对本线描述的断言。
   - 上游版本对照（脚本 `tmp/py/20261211/web-task-md-versions.py`）：`task-output.md` 上游提交三笔，`task-wait.md` 四笔。

6. 判据行：新增两行「零处」。另把 `ECR-2608-010` 两行的「中文至少 50 字」改为实测汉字数的 80% 向下取整，即 68、353。

7. 状态：done。

8. 期后注记(2026-12-16，ECR-2612-029)：`task-output.md` 与 `task-wait.md` 中补入的 `AskUserQuestion` 引用因本机已禁用该工具而删除，其余内容保持；本条其余改动仍生效。

---

### ECR-2612-019 testkit-model 目录列表断言按本线中文串改写

现状：done，仍生效。失效点：无。

1. 动机：上游 `7c2783d2d8`（#6262，2026-12-11）新增用例 `sends a workspace directory listing with VCS metadata and node_modules collapsed and .DS_Store omitted in the model request`，断言系统提示词含英文片段 `The directory listing of current working directory is:`。本线系统提示词已中文化，实得「当前工作目录的目录列表如下：」，该用例失败。参照手册第四节第三类判据：该串在上游改动 2 次（`ceb158dc54` 于 2026-07-12 引入、`7c2783d2d8` 于 2026-12-11 改动），落在「零至二次」档，处置为改断言为本线实得之中文串并记入对照表。目录列表内容本身与上游期望一致（`.git/`、`.github/`、`node_modules/`、`src/`、`package.json`，不含 `objects/`、`typescript/`、`.DS_Store`），说明 #6262 的折叠逻辑已合入。

2. 改动内容：`packages/agent-core-v2/test/integration/conversation/testkit-model.test.ts` 第 178 行的 `toContain` 与第 179 行的正则，两处英文串改为「当前工作目录的目录列表如下：」。

3. 权衡记录：
   1. 不改实现：#6262 的目录列表折叠逻辑落在 `src/agent/profile/context.ts`，该件零定制，已随第 41 轮同步合入上游版。
   2. 不改本线系统提示词：系统提示词中文化是既定定制，回退为英文会使全部中文化判据失效。
   3. 该文件自此成为本线定制件，下一轮同步多一件交集；这是第四节第三类「改断言」档的既定代价。

4. 实施提交：待提交。

5. 验证证据出处（2026-12-11 当次）：改前 `Tests 2 failed | 23 passed (25)`；改后 `Tests 1 failed | 24 passed (25)`，剩余一条为 `sends the writing rules in the communication section for built-in full and read-only profiles`，属第 40 轮已登记的 subagent lane 失败（本线禁用 explore 子代理）。

6. 判据行：新增一行，特征串 `当前工作目录的目录列表如下：` 至少 2 处；该串于上游 `e9370caa` 同路径副本零命中。
   期后注记(2026-12-25,第 51 轮第二批):上游 `885e1d5659`(#7016)把工作区目录列表移出系统提示、改由 state reminder 以 user 消息下发,`testkit-model.test.ts` 冲突段按 2.5 取上游断言(英文 `The directory listing of current working directory is:`),本线中文串在该文件消失。判据由「至少 2 处」改为「零处」,语义为本线在该文件的中文断言未复活;目录列表本身改由 `environmentSnapshotReminder.ts` 承载,该文件本轮未中文化。
   期后注记(2026-12-26,ECR-2612-037):`testkit-model.test.ts` 原目录树断言用例已改为 `omits the workspace directory listing from model requests`（断言请求不含目录树代码块标记、仍含工作目录路径），中文串 `当前工作目录的目录列表如下：` 在该文件仍为零处，本条判据无需改动、继续通过；「目录树完全不注入」的新判据由 `ECR-2612-037` 承载。

7. 状态：done。

---

### ECR-2612-020 出包暴露之手册修订与同步脚本四项子命令

现状：done，仍生效。失效点：无。

1. 动机：第 41 轮出包过程暴露手册六处问题与脚本四项缺口。其一，参照手册第四节称「可机械化之部分已固化为 `kimicode-sync.py` 之子命令」，实测该脚本 776 行、十个子命令，无对照表驱动的替换逻辑，`git log -S'explore'` 与 `-S'fileURLToPath'` 对该脚本零命中，即从未实现；该陈述会使后续执行者误以为已自动处理。其二，作业手册 5.2 第三步通过标准写「测试零失败；已登记之零定制包失败除外」，本轮压缩域定向 26 条失败属本线双零定制，按字面不通过。其三，作业手册 5.2 第二步未禁止添加环境变量前缀，本轮加 `LANG=C LC_ALL=C` 致七条假失败。其四，作业手册 5.2 第四步未覆盖「同步后出包而同步轮未跑全量回归」的处置。其五，作业手册 5.2 前置 0.4「归档时间在 300 秒内」口径歧义，第 40 轮备份与出包相隔 11 分钟仍出包。其六，参照手册第四节第三类未写「改断言使零定制包转为定制件」之代价，本轮定制面由 149 件增至 150 件。脚本缺口四项：`synthesis-check` 只跑自动合成件而漏掉待人工处置件（`journal.test.ts` 即此缺口之实例）；失败归因仍全人工；定制面 `.md` 的中文化滞后无检测手段；对照表驱动的断言替换未实现。

2. 改动内容：
   1. 作业手册七处：2.2 判读要点新增第十一条「定制面 `.md` 须查中文化滞后」；2.5 末段改写 `synthesis-check` 覆盖范围；2.8 第六步补「命令不得添加其它环境变量前缀」并记本轮事故；4.5 其三补 `assert-fix`；5.2 前置 0.4 澄清备份新鲜度口径；5.2 主程序第二、三、四步分别补命令纪律、通过标准与缺同步轮回归之处置；5.5 补台账指针之写法与位置。
   2. 参照手册四处：第四节第三类补「改断言之代价」；第四节「已固化」段改为与实际一致；6.2 根因表新增「全量回归命令被加环境变量前缀」行；6.2「归因之机械化」由待实施改为已实施并记实测数字。
   3. `kimicode-sync.py` 四项：`synthesis-check` 扩展为交集 M 全部测试件；新增 `failure-classify`（读日志按 `FAILURE_RULES` 归类）；新增 `md-lag-check`（比对定制面 `.md` 与上游之反引号串集合）；新增 `assert-fix`（按对照表预览或写入断言替换）。

3. 权衡记录：
   1. `failure-classify` 的规则表置于脚本内而非解析参照手册表格：表格含「影响断言」「含变量」等非机械形态，解析易误；脚本内规则表与 6.2 根因表一一对应，新增根因须同步两处，已写入两处之说明。
   2. `assert-fix` 默认只读预览，加 `--apply` 才写入；同行已含本线串者跳过，该形态属 mock 定义或映射表本身，误替换会破坏数据结构。
   3. `md-lag-check` 输出「可疑」而非「确定」：本线有意定制亦会多出串，如 `edit.md` 多出 `new_string` 与 `sed` 属环境纪律句；判定须人工按 2.2 第十一条逐件语义对照。
   4. `worktreeService.test.ts` 之 `expected false to be true` 保留为未归类：其期望值 `HEAD is now at` 在错误块中被 vitest 截断，特征无法命中；强行按路径归类会掩盖同类新根因。

4. 实施提交：待提交。

5. 验证证据出处（2026-12-11 当次）：
   - `python3 -m py_compile kimicode-sync.py` 通过。
   - `python3 kimicode-sync.py failure-classify /tmp/20261211-203-full-regression-final.log` 得「FAIL 行 83 条;唯一用例 78 条;已知根因 77 条;未归类 1 条」。
   - `python3 kimicode-sync.py md-lag-check <cron-create.md> <edit.md> <set-goal-budget.md>` 得「扫描 3 件;可疑 1 件」，可疑者为 `edit.md`，多出 `new_string` 与 `sed`。
   - `python3 kimicode-sync.py assert-fix` 得「对照表 15 行;候选替换点 0 处」，唯一命中因同行已含本线串而跳过。
   - `pnpm lint` 退出码 0，日志 `/tmp/20261211-231-lint.log`。

6. 判据行：不设。`kimicode-sync.py` 不在 `kimicode-ecr-check.py` 的核对范围，判据表只覆盖源码与测试文件；可核对性由第 5 条的验证命令保障。

7. 状态：done。

---

### ECR-2612-021 出包脚本 kimicode-package.py 三项子命令

现状：done，仍生效。失效点：无。

1. 动机：出包的前置核对、产物校验与两轮回归集合差全靠手敲。第 41 轮手工执行约十五分钟，且时效复验须遍历 7459 件跟踪文件比对修改时间，手敲易漏。使用者 2026-12-11 询问「相关出包的 py 脚本有必要更新完善吗」，本仓此前无出包脚本，遂新建。

2. 改动内容：新增 `kimicode-package.py`，三项子命令。
   1. `preflight [--install]`：核对作业手册 5.2 前置条件之分支、工作区、更新阻断两层、外置盘、版本行、依赖一致，以及主程序第一步 `.d.ts` 残留差集。`--install` 才执行 `pnpm install --frozen-lockfile`。
   2. `verify-artifact`：核对 5.3 产物校验四项，即 sha256 自洽、版本鉴别、时效复验、交付物与副产物分辨，另加解包二进制与构建产物之 sha256 对照。
   3. `regression-diff <日志A> <日志B>`：按用例去重后比对两轮回归的失败集合，输出只在 A、只在 B 与共有条数。

3. 权衡记录：
   1. 不并入 `kimicode-sync.py`：该脚本服务于上游同步，本脚本服务于出包，两者触发时机、读取文件与失败后果都不同，合并会让同步流程的改动风险波及出包流程。
   2. `preflight` 默认不跑 `pnpm install`：该命令会改动 `node_modules`，须在上一轮全量回归跑完之后再跑，故设为显式开关。
   3. 不做记录生成子命令：出包记录七节含归因判断与措辞，机械生成会产出无判断的模板文字；记录仍由执行者撰写，脚本只提供实测值。

4. 实施提交：待提交。

5. 验证证据出处（2026-12-11 当次）：
   - `python3 -m py_compile kimicode-package.py` 通过。
   - `preflight` 得八项核对，其中「0.1 工作区」不通过并列出 `docs/kimi-code定制线ECR变更台账.md`，与当时工作区状态一致。
   - `verify-artifact` 得五项核对：sha256 自洽、版本鉴别 `2.10.0-custom`、解包二进制对照一致、交付物分辨同批 2 件；时效复验不通过并列出 4 件晚于产物时间的文件，即出包后修订的台账、参照手册、作业手册与 `kimicode-sync.py`。
   - `regression-diff` 对第 41 轮两份日志得「只在 A 1 条，只在 B 0 条，共有 78 条」，与手工比对一致。

6. 判据行：不设。脚本不在 `kimicode-ecr-check.py` 的核对范围；可核对性由第 5 条的验证命令保障。

7. 状态：done。

---

### ECR-2612-023 第 42 轮上游同步（上游 `e9370caa` 至 `23c7d20173`，12 笔）与版本行递进至 2.10.1-custom

现状：done，仍生效。失效点：无。实施提交：e811c8042（ECR 层提交；上游树提交 59733e7d7）。

1. 动机：使用者 2026-12-12 要求更新上游并重新出包。

2. 改动内容：
   1. 合入上游 12 笔（`e9370caa`..`23c7d20173`），532 文件、8375 增、9329 删；上游端点唯一（`git merge-base --all` 一行）。
   2. 交集 9 件处置：7 件自动合成、1 件冲突（`sessionNotify.ts` 按定制内容类保留 `NOTIFY_USER_GUIDANCE` 导入与判定，删除上游已删的两行导入）；另 1 件 `package.json` 取上游 dev 脚本并保留版本行。
   3. 版本行按使用者决定由 `2.10.0-custom` 递进至 `2.10.1-custom`。该值与上游 `version` 字段的 `2.10.0` 不同，偏离手册 5.2 前置 0.5 的 `<上游版本>-custom` 字面口径；依使用者当次明确指令执行，用于区分本轮产物与上一轮同名产物。
   4. 定制面 151 件无消失件；上游单方面新增 63 件、删除 24 件（按台账 4.4 不恢复）、修改 436 件，全部跟随上游。

3. 权衡记录：版本号沿用 `2.10.0-custom` 会使本轮产物与上一轮（纯重新打包）同名，产物身份只能靠出包记录区分；使用者选定 `2.10.1-custom`，仍为 `-custom` 后缀且高于上一轮。覆盖差集预判：组合根重构删除 3 件（`featureAssembly.ts`、`featureAssemblyService.ts`、`featureRegistry.ts`）与请求结构重构删除 3 件（`projection.ts`、`projectionPolicy.ts`、`projector.ts`），相关符号在本线 HEAD 树中的引用件 41 件全部落于上游改动面或定制面，未覆盖 0 件。

4. 实施提交：e811c8042（ECR 层提交），59733e7d7（上游树提交）。

5. 验证证据出处（2026-12-12 当次）：
   - `python3 kimicode-sync.py verify` 八项全过：`merge-base --all` 一行、HEAD 单父、上游树等于上游新版树 `629355fe8`、端点等于 merge-base、工作区 0 行、定制面 151 件、本线提交数 217、内容级判据 1/1/5/0。
   - `python3 kimicode-sync.py synthesis-check` 退出码 0，176 条用例通过。
   - `python3 kimicode-ecr-check.py --quiet` 退出码 0，195 条判据全过，上游引用 `origin/main = 23c7d20173`。
   - 整仓备份 `kimicode-repo-auto-20261211-235206.tar`（3.0G，`verify_tar=ok`，归档时间 2026-12-11 23:52:06）。

6. 判据行：不设。本轮无新增源码定制；版本行由既有 ECR-2608-005 的 `-custom` 判据覆盖。

6.1 出包记录（本机通道）：`tmp/ai-sessions/20261212-01-出包记录.md`（七节齐全），产物 `2.10.1-custom`，66534080 字节，sha256 `e8d3eeb55e3a19d0e0d8131d46bed3ed4df95c408fc9784b81155c4e185387be`。
6.2 出包记录（私有仓 CI 通道）：本轮未触发。

7. 状态：done。

---

### ECR-2612-025 同步脚本 finish 对上游删除清单放行

现状：done，仍生效。失效点：无。实施提交：001d1c9c9（fix: 同步脚本 finish 对上游删除清单放行）。

1. 动机：本轮 `finish` 在第二段停止：24 件上游删除件相对同步前 HEAD 显示 `D `（索引无、工作区无），被 `any("D" in l[:2])` 判为需处置的删除。该批删除由 `apply` 第三段按台账 4.4 移走，属预期生效，不是手工删除；`finish` 阶段不可 `abort`，不修正只能手工绕过。

2. 改动内容：`kimicode-sync.py` 的 `cmd_finish` 第二段删除检查改为读取 `清单-上游删除D.txt`，凡 `X=D` 且路径在该清单内者放行；清单外删除仍打印并停止。第三段完整性核对不变。

3. 权衡记录：不放行全部 `D`：清单外删除可能是执行者手工删除，须人工确认；只按 `apply` 产出的清单白名单放行。未采用「先提交该删除」路径：先提交会使 HEAD 前移，`finish` 的 `update-ref` 旧值校验（同步前 HEAD）失败。

4. 实施提交：001d1c9c9。

5. 验证证据出处（2026-12-12 当次）：`python3 -m py_compile kimicode-sync.py` 通过；修正后 `finish` 实测成功（1 件处置完、508 件写入索引、零缺失、ECR 提交 e811c8042、`update-ref` 退出码 0、刷新后 status 0 行）；`status` 子命令显示阶段 `finished`。

6. 判据行：第六章新增一行，`kimicode-sync.py` 特征串 `upstream_removed = set(read_list` 至少 1 处。

7. 状态：done。

---

### ECR-2612-027 第 45 轮上游同步（上游 `23c7d20173` 至 `3d53fcf622`，90 笔）与 oauth→account 包名跟随

现状：done，仍生效。失效点：无。实施提交：e0e63ee40（feat: ECR 层重打(交集 30 件,冲突 9 件)）。

1. 动机：上游 2026-12-14 至 2026-12-16 推进 90 笔（端点 `23c7d20173` → 新版 `3d53fcf622`），改动 1445 文件 +73958/−45147。主要变更：`8cfe5e97fa` release/2026-12-16 回同步（CLI 2.10.1）、`5c31e0cae8` #6393 全部工具迁移 native core tool contract、`4289f273cb` #6394 删除 legacy tool adapter/hooks、`1549a84f4a` #6390 工具准入与结果收敛、`bb58aedbf7` #6391 压缩改经 setContext 与 loop.remind、`2c38574823` #6042 提示队列与手动压缩、`e960295e76` #6333 oauth→account 整包改名、`7ceba4f3bb` #6308 tui_dom 全屏渲染实验。不同步则 tower 与压缩域实现与上游契约脱节，本线无法使用上游新能力。

2. 改动内容：交集 M 30 件（冲突 9、自动合成 21，A 0、D 0）；上游单方面新增 255、删除 185、修改 975；定制件未碰 121 写回索引。逐件处置见 `tmp/kimi-sync/当前/处置决定.md`。冲突件：`apps/kimi-code/package.json` 保留 `2.10.2-custom`；`tower/sandbox/ops/{integration,messaging,tracking,workspace}.ts` 取上游 `prepare`/`execute` 新结构并重放中文文案；`spawn.ts` 另补回 `readUserSystemPrompt`、`ILogService` 注入与 `systemSection`；`towerService.ts` 取上游 `registerHook` 结构并中文化，删除上游重新引入的 worker 写守卫段，`TOWER_ACTIVE_MODE_VETO_REASONS` 中文化；`spawnOp.test.ts` 与 `towerService.test.ts` 取上游 `kind: 'deny'`/`result`/`vetoOf` 形态并中文化，删除上游重新引入的 `writeHookContext` 与 write guard 测试块，保留 20/40 提醒节奏与压缩恢复用例。文档：根 `AGENTS.md` 包名改 `packages/account`；参照手册项目名对照改 `kimi-account`。

3. 权衡记录：中文文案重放而非取上游英文，因本线中文化为既有定制，取上游会丢失全部中文化；worker 写守卫继续删除（ECR-2611-017 判据「零处」维持）；版本行保留 `2.10.2-custom`，出包时单独一笔递进至 `2.10.3-custom`；磁盘残留 `packages/oauth` 空壳目录移入回收站（否则 `test-preset` 报 `oauth has no setupFiles`，源文件已由 `apply` 移入 `tmp/kimi-sync/当前/移走的上游删除件/`，本轮备份已含该目录）；中文化滞后 20 件不改（本轮 90 笔无一笔改动定制面 `.md`，属历史既有）。

4. 实施提交：上游树提交 `9539579b39`（`Merge origin/main into rz-custom(取上游树)`，树 `029236a3c6` 等于上游 `3d53fcf622` 之树）；ECR 层提交 `e0e63ee40`（`feat: ECR 层重打(交集 30 件,冲突 9 件)`，ECR 树 `f72cd65a61`）。

5. 验证证据出处（2026-12-16 当次）：`pnpm install --frozen-lockfile` 退出码 0；`pnpm build` 退出码 0（`Web assets OK ... (783 entries)`）；`pnpm -C apps/kimi-code run smoke` 末行 `Bundle smoke passed`；两条 typecheck（agent-core-v2、core）退出码 0；`pnpm lint` 退出码 0（`oxlint: 6372 files have no findings`、`ratchet: 72 rules frozen at 2436 findings`）；`python3 kimicode-sync.py verify` 八项全过（`origin/main..HEAD = 227`，四条内容级判据 1/1/5/0）；`python3 kimicode-ecr-check.py` 退出码 0（判据 197 条全过）；全量回归 898.34 秒，`Test Files 23 failed | 1985 passed | 7 skipped (2015)`、`Tests 73 failed | 38238 passed | 1 expected fail | 56 skipped (38368)`，73 条全部归因（已知根因 69、人工归类 4），无一指向本线代码缺陷；其中 `tests/scenarios/session-lifecycle.test.ts` 为本轮上游新增用例，其「压缩后保留首条用户原话」期望与本线 `COMPACT_USER_MESSAGE_KEEP_TOKENS = 0` 保留策略定制（ECR-2608-003、ECR-2608-004）冲突，已登记为人工归类。日志路径仅作辅助，结论以上述退出码与汇总行为准。

6. 判据行：本轮判据表零改动，条数 197 不变。依据：本轮无新增定制特征串，冲突处置均为既有定制件上的文案重放与结构跟随；`ECR-2611-005` 两件与 `ECR-2611-008` 一件「与上游相同」判据在 `apply` 后、`finish` 前显示不通过，`finish` 后复跑全过。

7. 状态：done。

8. 出包记录：`tmp/ai-sessions/20261216-02-出包记录.md`（七节齐全）。私有仓 CI 通道本轮未触发。

---

### ECR-2612-030 第 47 轮上游同步（上游 `3d53fcf622` 至 `e53db4ee83`，41 笔）与压缩、任务、子代理目录迁移路径跟随

现状：done，仍生效。失效点：无。实施提交：6d9cccae9c（feat: ECR 层重打(交集 32 件,冲突 5 件)）。

1. 动机：上游 2026-12-16 推进 41 笔（端点 `3d53fcf622` → 新版 `e53db4ee83`），改动 858 文件 +75698/−53016。主要变更：`4021accfc6` #6463 将 agent 任务运行时与工具迁入 features、`d3f177ff34` #6462 将子代理迁入 features、`c2f6eb6948` #6461 将 MCP 迁入 features、`5a54ad8bb9` #6460 将压缩迁入 features、`8f7a8ff330` #6459 将插件迁入 features、`a9c5bb0097` #6341 tower 自动唤醒按过载与配额分别退避、`661fa2ec4c` #5739 goal 运行中恢复、`d2893c0e79` #6494 新增 KIMI_CODE_TOOLS_DISABLED、`ecf52048f3` #6496 支持 stream=false、`05dd8a2b3f` 等桌面端 facade 重构。不同步则本线 12 件定制所在的 `fullCompaction`、`agent/tools/agent`、`agent/tools/task` 旧路径已被上游删除，定制落入不存在的路径。

2. 改动内容：交集 M 20 件（冲突 5、自动合成 15）、交集 D 12 件（上游目录迁移删除旧路径）、交集 A 0 件；上游单方面新增 238、删除 151、修改 449；上游未碰定制件 121 件写回索引。逐件处置见 `tmp/kimi-sync/当前/处置决定.md`。冲突 5 件：`goal-blocked-reminder.md` 保留本线中文结构，末句按上游 `661fa2ec4c` 新机制改写为「除非使用者明确要求继续该目标，否则不要处理它。若使用者确实要求你处理该目标，先调用 UpdateGoal 并传入 `active`，再恢复目标驱动的工作。使用者也可以用 `/goal resume` 恢复它；在此之前，正常处理当前请求。」（第三种形态，按手册 4.1）；`tower.ts` 保留 4 条既有中文消息，上游新增的 `tool-unavailable` 分支译为中文；`towerService.ts` 取上游新版结构，保留本线中文文案与删除 worker 写守卫（ECR-2611-017），冲突段保留新增 import `ToolSelectToolsChanged`、`toolSelectKey` 与 `towerEnterFailureMessage`，不恢复 `toolExecutionMetadata`、`TOWER_WORKER_PROFILE`；`useKimiWebClient.ts` 保留 `notice.code !== 'compaction.failed'` 例外，活动会话 id 随上游改取 `sessionsStore().activeSessionId`；`oxlint-ratchet.json` 删除旧路径条目，新路径 `test/features/compaction/fullCompaction.test.ts` 的第一处计数按 ECR-2611-025 基线由 2 降为 1。`towerService.test.ts` 的 `tool-unavailable` 消息断言随中文化同步改为本线中文期望。交集 D 12 件迁移（上游 `5a54ad8bb9`、`d3f177ff34`、`4021accfc6`）按三路合成重放至新路径，全部零冲突：`src/agent/fullCompaction/{compaction-instruction.md,compactionInstruction.ts,context-recovery-footer.md,fullCompactionService.ts}` → `src/features/compaction/` 同名文件；`src/agent/tools/agent/{agent-background-disabled.md,agent-background-enabled.md,agent.md}` → `src/features/subagent/tools/agent/`；`src/agent/tools/task/{task-list/task-list.md,task-output/task-output.md,task-stop/task-stop.md,task-wait/task-wait.md}` → `src/features/task/tools/` 对应子目录；`test/agent/fullCompaction/fullCompaction.test.ts` → `test/features/compaction/fullCompaction.test.ts`。文档与脚本路径跟随：`kimicode-sync.py` 内容级判据路径改 `src/features/compaction/compaction-instruction.md`；`docs/kimi-code定制清单.md` 12 行路径更新；`docs/kimi-code定制线维护手册-v4.md` 第 358、378 行命令路径更新；`docs/kimi-code定制线参照手册.md` 第 171 行英文串对照表路径更新；`docs/kimi-code-tower模式说明书.md` `subagentService.ts` 路径更新；台账判据表 24 行路径更新并新增 2 行判据。

3. 权衡记录：12 件迁移按维护手册 4.3 令旧地址删除生效、定制写至新路径，不在旧地址恢复，定制件数上限不增；`661fa2ec4c` 同时改提示文本与实现，按 4.1 第三种形态只改写描述已消失行为的那一句，其余中文段落一字不动；`a9c5bb0097` 新增的 `tool-unavailable` 失败消息随 `towerEnterFailureMessage` 原有中文化一并译为中文，保持同一函数各分支语言一致；`oxlint-ratchet.json` 沿用 ECR-2611-025 的 2→1 下调，不扩大基线；`kimicode-sync.py` 的 `FAILURE_RULES` 子串 `fullCompaction/fullCompaction.test.ts` 仍可匹配新路径，不改；台账正文历史条目中的旧路径引用属当时记录，原文不改，仅改判据表并与文件头历史注记同步说明。

4. 实施提交：上游树提交 `9230c30e34`（`Merge origin/main into rz-custom(取上游树)`，树 `230be138f1` 等于上游 `e53db4ee83` 之树）；ECR 层提交 `6d9cccae9c`（`feat: ECR 层重打(交集 32 件,冲突 5 件)`，ECR 树 `890edaaa74`）。

5. 验证证据出处（2026-12-17 当次）：`pnpm install --frozen-lockfile` 退出码 0（`Lockfile is up to date`，`Already up to date`）；`pnpm build` 退出码 0（`Web assets OK ... (787 entries)`）；`pnpm -C apps/kimi-code run smoke` 末行 `Bundle smoke passed: /home/rz/Openwrt Developer/kimi-code/apps/kimi-code/dist/main.mjs`；两条 typecheck（agent-core-v2、core）退出码 0；`pnpm lint` 退出码 0（`check-comments: OK (6290 files)`、`oxlint: 6403 files have no findings`、`ratchet: 72 rules frozen at 2428 findings`）；`python3 kimicode-sync.py synthesis-check` 首跑 2 条失败（既有基线 `enter() bootstraps...` 与 `tool-unavailable` 中文期望），改测试期望后复跑 `Test Files 1 failed | 9 passed (10)`、`Tests 1 failed | 856 passed (857)`，唯一失败为既有基线（git 作者身份未知）；`pnpm -C packages/agent-core-v2 exec vitest run test/features/compaction test/agent/contextMemory --maxWorkers=6` 为 `Test Files 2 failed | 4 passed (6)`、`Tests 26 failed | 237 passed (263)`（与第 46 轮同值，既有基线）；`python3 kimicode-sync.py verify` 八项通过（`origin/main..HEAD = 236`，四条内容级判据 1/1/5/0）。

6. 判据行：判据表 24 行路径随目录迁移改为新路径，新增 2 行 `ECR-2612-030` 判据（`goal-blocked-reminder.md` 特征串「除非使用者明确要求继续该目标」至少 1 处；`tower.ts` 特征串「本会话中不可用」至少 1 处），条数由 221 增至 223；已加判据行维护注记。

7. 状态：done。

8. 期后注记（2026-12-17 第 47 轮同步全量回归与出包前更正）：同步轮全量回归（`env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=6`）实测 717.75 秒，`Test Files 25 failed | 1997 passed | 7 skipped (2029)`、`Tests 77 failed | 38559 passed | 1 expected fail | 57 skipped (38694)`。首次 `failure-classify` 输出已知根因 50 条、未归类 25 条：未归类中 `fullCompaction.test.ts` 19 条经人工核对为「本线压缩产物不保留用户原话」，`tower/store.test.ts` 1 条与相邻用例共用错误体「作者身份未知」属「测试隔离屏蔽全局 git 身份」，其余 5 条为既有基线（jsdom 用例超时、OpenHarmony `fdSearches`、`worktreeService.test.ts` 检出断言、`session-lifecycle.test.ts` 压缩保留策略冲突，以及新增 `kimi-tui-message-flow.test.ts` 断言失配）。较第 46 轮 73 条按脚本标题口径新增 2 条：其一为上游 `00449b36fa`（#6493）新增的两条 `KIMI_LOOP_COMPACTION_TRIGGER_RATIO` 参数化用例，沿用既有根因（该两条末段标题相同，脚本标题去重合并为 1 条，按项目与标题计为 2 条）；其二为上游 `661fa2ec4c`（#5739）新增的 `apps/kimi-code/test/tui/kimi-tui-message-flow.test.ts` 真实引擎用例断言英文阻塞目标提醒，与本线 `goal-blocked-reminder.md` 中文串失配，按参照手册第四节第三类（该英文串上游改动 1 次，属零至二次档）改断言为本线中文串，提交 `f4379c2a8b`，并补入第四节英文串对照表，该测试文件进入定制面（153 件增至 154 件）。第 3 条原记「`FAILURE_RULES` 子串 `fullCompaction/fullCompaction.test.ts` 仍可匹配新路径，不改」经当次实测有误：新路径 `test/features/compaction/fullCompaction.test.ts` 不含该子串，已改规则路径为 `compaction/fullCompaction.test.ts`，提交 `bbd36edc25`。

9. 出包记录：`tmp/ai-sessions/20261217-02-出包记录.md`（七节齐全）。本机通道已触发；私有仓 CI 通道本轮未触发。

---

### ECR-2612-031 第 48 轮上游同步（上游 `e53db4ee83` 至 `d02365f0f2`，52 笔）

现状：done，仍生效。失效点：无。实施提交：c99f104250（feat: ECR 层重打(交集 16 件,冲突 4 件)）。

1. 动机：上游 2026-12-17 至 12-18 推进 52 笔（端点 `e53db4ee83` → 新版 `d02365f0f2`），改动 687 文件 +37083/−7247。主要变更：`b3866ec20c` #5490 与 `82997c3b60` #5817 重构 secondary_model 配置（follow_main、providers、rule、per-entry effort，移除 default_model/model/default_effort 键）；`a56f12b14d` #6466 移除后台 bash 默认超时并内联小任务输出；`49420785c4` #6508 移除 bash 后台执行门控；`dba7ce9f40` #6060 新增实验性 auto review；`5787b638d9` #6472 与 `3de2880460` #6474 把 api.json 凭据存入 provider registry 并在设置中显示；`9f71aa107f` #6522 从已消费输入推导 prompt 元数据；`4037599eba` #6512 在 LLM 层解析流式 toolCallId；`b337b00811` #6489 移动端浏览器界面重设计；`ad26d70cf8` #6571 TUI 粘贴图片预览；桌面端 facade 重构系列（`48d2edbde5` 等 10 笔）；`e7d3196569` #6523 tower Windows 锁重试；`d02365f0f2` #6582 超大 prompt 请求体返回可读错误。不同步则本线 16 件定制所在文件与上游新版分叉，且 secondary_model 配置契约变更后本线中文描述与实现不一致。

2. 改动内容：交集 M 16 件（冲突 4、自动合成 12）、交集 A 0 件、交集 D 0 件；上游单方面新增 174、删除 7、修改 490；上游未碰定制件 138 件写回索引。逐件处置见 `tmp/kimi-sync/当前/处置决定.md`。冲突 4 件：`bashTool.ts` 保留本线中文，BACKGROUND_GUIDANCE 按 `a56f12b14d` 新机制改写为「后台命令默认不设超时」，删除上游已删的 NO_BACKGROUND_GUIDANCE 与 TIMEOUT_KILLS，模板上下文保留 DEFAULT_TIMEOUT_S、MAX_TIMEOUT_S 并删除 DEFAULT_BACKGROUND_TIMEOUT_S、MAX_BACKGROUND_TIMEOUT_S（第三种形态，按手册 4.1）；`update-config.md` 保留本线中文全文结构，config.toml 段按 `b3866ec20c`、`82997c3b60` 新机制改写为中文（follow_main、providers、rule、`{ description, effort }`、单候选自动绑定、多候选须传 model、reviewer 继承）；`exec.md` 保留本线中文全文结构，tower.spawn 第三行按 `b3866ec20c` 新机制改写为中文（遵循最新 subagent 模型通知）；`tool.test.ts` 冲突 1 保留本线 `subagent_type: 'coder'` 并保留上游新增 `model: 'provider/smart'`，冲突 2 保留本线 `profileName: 'coder'`，model 与 thinking 跟随上游（`provider/smart`、`thinking: 'off'`）。

3. 权衡记录：`b3866ec20c`、`82997c3b60`、`a56f12b14d`、`49420785c4` 同时改模型可见文本与实现，按 4.1 第三种形态只改写描述已消失行为的那一处，其余中文段落一字不动；`bashTool.ts` 的 DEFAULT_BACKGROUND_TIMEOUT_S 常量已被上游删除，本线 bash.md 模板不再引用后台超时变量，renderPrompt 变量表相应删除两变量，ECR-2610-008 判据特征串由 `MAX_BACKGROUND_TIMEOUT_S: String(` 改为 `DEFAULT_TIMEOUT_S: String(`（本线命中 1 次、上游零命中）；`tool.test.ts` 的 `supports Bash background mode without task management tools` 与 `bash.test.ts` 的 `documents foreground and background execution and aligns timeout guidance with config` 断言英文串 `moved to the background instead of being killed` 与本线中文描述失配，该串上游改动分别 4 次（`49420785c4`、`fc3b521b8b`、`cca9bae3d7`、`83e175399f`）与 3 次（`49420785c4`、`86674ac895`、`83e175399f`），按参照手册第四节三次及以上档不改，登记为已知失败；md-lag-check 扫描 62 件、可疑 22 件，逐件语义对照均为本线中文化或有意定制（去 AskUserQuestion、去命令替换等），无真滞后。

4. 实施提交：上游树提交 `2da0d7d011`（`Merge origin/main into rz-custom(取上游树)`，树 `82e1b34d9e` 等于上游 `d02365f0f2` 之树）；ECR 层提交 `c99f104250`（`feat: ECR 层重打(交集 16 件,冲突 4 件)`，ECR 树 `017f1995ec`）。

5. 验证证据出处（2026-12-18 当次）：`python3 kimicode-sync.py synthesis-check` 得 `Test Files 3 failed | 7 passed (10)`、`Tests 5 failed | 2154 passed (2159)`，5 条失败全部归因（tool.test.ts 英文断言失配 1 条按参照手册第四节不改；store.test.ts git 身份 2 条与 locale 1 条为既有基线；testkit-model.test.ts 3 条参数化用例为既有基线）；`python3 kimicode-sync.py verify` 八项通过（`origin/main..HEAD = 245`，定制面 154 件，四条内容级判据 1/1/5/0）；`pnpm install --frozen-lockfile` 退出码 0；`pnpm build` 退出码 0（`Web assets OK ... (787 entries)`）；`pnpm -C apps/kimi-code run smoke` 末行 `Bundle smoke passed: .../apps/kimi-code/dist/main.mjs`；压缩域定向 `pnpm -C packages/agent-core-v2 exec vitest run test/features/compaction test/agent/contextMemory --maxWorkers=6` 得 `Test Files 2 failed | 4 passed (6)`、`Tests 26 failed | 237 passed (263)`（与第 46、47 轮同值，既有基线）；两条 typecheck 退出码 0；`pnpm lint` 退出码 0（`check-comments: OK (6384 files)`、`oxlint: 6496 files have no findings`、`ratchet: 72 rules frozen at 2423 findings`）；`.d.ts` 残留差集 0（磁盘 17、被跟踪 17）；全量回归 `env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=6` 日志 `/tmp/20261218-08-全量回归.log`（32577 行），汇总行 `Test Files 25 failed | 2030 passed | 7 skipped (2062)`、`Tests 77 failed | 39068 passed | 1 expected fail | 58 skipped (39204)`、`Duration 794.76s`；`python3 kimicode-sync.py failure-classify` 得 FAIL 行 86 条、唯一用例 76 条，已知根因 69 条（不保留用户原话 35、中文前缀 fake model 9、token 偏移 8、压缩模板 6、locale 4、git 身份 2、本机环境 1、本机 I/O 慢 1、Electron SUID 1、上游行为变更 1、零定制包 1），未归类 7 条逐条人工归类：5 条既有基线（`browser-overlay-locale.test.ts` jsdom 超时、`store.test.ts > snapshots` 作者身份未知、`fsService.test.ts` OpenHarmony `fdSearches` 实得 `expected 2 to be +0`、`worktreeService.test.ts > creates a detached checkout...` 检出断言、`session-lifecycle.test.ts` 压缩保留策略冲突），2 条本轮新增（`tool.test.ts > supports Bash background mode without task management tools` 与 `bash.test.ts > documents foreground and background execution and aligns timeout guidance with config`，均为断言英文串 `moved to the background instead of being killed` 与本线中文描述失配，该串上游改动分别 4 次与 3 次，按参照手册第四节三次及以上档不改，归入 6.2 根因表「本线中文标题」行）；按项目与标题计 77 条与汇总行一致（脚本按标题末段去重，两条 `KIMI_LOOP_COMPACTION_TRIGGER_RATIO` 参数化用例去重为 1 条）；与第 47 轮出包轮 75 条对比新增 2 条，其余 75 条与上一轮一致。

6. 判据行：改判 1 行（`ECR-2610-008` 的 `bashTool.ts` 特征串 `MAX_BACKGROUND_TIMEOUT_S: String(` → `DEFAULT_TIMEOUT_S: String(`），新增 3 行 `ECR-2612-031` 判据（`bashTool.ts` 特征串「后台命令默认不设超时」至少 1 处；`update-config.md` 特征串「只有一个候选时自动绑定」至少 1 处；`exec.md` 特征串「中最新的 subagent 模型通知」至少 1 处），条数由 223 增至 226；已加判据行维护注记。

7. 状态：done。

8. 出包记录：`tmp/ai-sessions/20261218-02-出包记录.md`（七节齐全）。本机通道已触发；私有仓 CI 通道本轮未触发。

### ECR-2612-032 第 49 轮上游同步（上游 `d02365f0f2` 至 `bfc92de513`，14 笔）

现状：done，仍生效。失效点：无。实施提交：340b1baab6（feat: ECR 层重打(交集 16 件,冲突 1 件)）。

1. 动机：上游 2026-12-19 推进 14 笔（端点 `d02365f0f2` → 新版 `bfc92de513`），改动 391 文件 +16906/−6208。主要变更：`34f7a9fd26` #6454 冻结 turn 事件语义（output-only steps、payload-only blocked prompts、quiescent scheduling）；`716027a41e` #6455 prompt 提交回执改在接纳时返回并退役 waitPrompt；`306a79b7c4` #6456 收敛 loop 原语（quiescent history checkpoints、policy-driven compaction retries、single input cursor、shared token prefix estimator）；`0617ada337` #6595 promptPrediction 跳过陈旧与未加载会话；`d3ecb12c7d` #6598 Windows TUI 干净退出并把 Bash 测试改到真实宿主；`d6d4ebbde7` #6612 e2e 等待确认的 steer；`bfc92de513` #6574 TUI 的 /status、/usage、/mcp 改为对话框；`c07c0d822f` #6601 OpenAI Responses 缓存写入单独计费；`9df3c3ff76` #6602 GPT-6.2/6.3 Responses 指令改 developer 消息前缀；`6d61b0f3e6` #6150 桌面端删除 inspector 并调整上下文用量弹层；`d50cf7db1c` #6591 桌面端 browser control 绑定主回合；`ea829ba9f8` #6579 e2e Windows Desktop 清理跟踪；`ddbbcd4ba3` #6590 auto review 遥测增加用量与 request_id；`8a0018e6a8` #6583 描述-only 工具更新不再提醒。不同步则本线 16 件定制所在文件与上游新版分叉。

2. 改动内容：交集 M 16 件（冲突 1、自动合成 15）、交集 A 0 件、交集 D 0 件；上游单方面新增 73、删除 9、修改 293；上游未碰定制件 138 件写回索引。逐件处置见 `tmp/kimi-sync/当前/处置决定.md`。冲突 1 件 `fullCompactionService.ts`（定制内容类，`306a79b7c4` #6456 改 274+/183−）：以上游新版为底保留本线三处（`return usageAnchored ?? estimated;`；摘除恢复页脚三处：`summaryText` 直接作 `contextSummary`、`summaryOutputTokens = attempt.summaryOutputTokens`；`buildContextCompactionShape` 传 `contextSummary: summaryText`），保留上游 `applyGate`/`try/finally`、两处 `historySafeToCompact` 检查与 `captureWireLines`/`wireLines` 字段。自动合成 15 件：`towerService.ts` 保留中文化与删除 worker 写入范围限制并合入 `34f7a9fd26` 的 `onDidDispatch(TurnEnded)` 重构；`useKimiWebClient.ts` 保留 `notice.code !== 'compaction.failed'`；`oxlint-ratchet.json` 保留 `fullCompaction.test.ts` 计数 1 并合入上游 `panelComponents.ts` 9→8；其余 12 件为测试适配。

3. 权衡记录：`34f7a9fd26` #6454（`userPrompt.ts` 删除 `text` 字段、blocked prompt 不再作为 hook reminder 重发；界面 i18n 文案）与 `8a0018e6a8` #6583（删除模型可见 tool 更新提醒文本）属第三种形态，涉及文件本线零定制（`git diff --no-renames --name-status d02365f0f2 HEAD -- packages/agent-core-v2/src/features/externalHooks/ packages/agent-core-v2/src/agent/prompt/errors.ts packages/agent-core-v2/src/features/toolSelect/toolSelectService.ts packages/app-i18n/` 无输出），按 2.3 跟随上游；`306a79b7c4` 纯逻辑（无模型可见文本改动），交集冲突件按 2.5 定制内容类处置；其余 11 笔纯逻辑或纯测试跟随上游。模型可见 `.md` 提示词零改动；契约文件命中 11 件均跟随上游；`_native-build.yml` 未改。`synthesis-check` 得 `Test Files 4 failed | 8 passed (12)`、`Tests 22 failed | 2236 passed (2258)`，失败 22 条（按唯一用例标题计：fullCompaction.test.ts 19、towerService.test.ts 1、testkit-model.test.ts 1（3 行参数化）、tool.test.ts 1）与第 48 轮全量回归日志逐一对应（既有基线「本线压缩产物不保留用户原话」等），按参照手册 6.2 登记为已知失败，不改断言。

4. 实施提交：上游树提交 `2713b2c9e3`（`Merge origin/main into rz-custom(取上游树)`，树 `178ed879fb` 等于上游 `bfc92de513` 之树）；ECR 层提交 `340b1baab6`（`feat: ECR 层重打(交集 16 件,冲突 1 件)`，ECR 树 `aa69950917`）。

5. 验证证据出处（2026-12-19 当次）：`python3 kimicode-sync.py verify` 八项通过（`origin/main..HEAD = 250`，定制面 154 件，四条内容级判据 1/1/5/0）；`python3 kimicode-ecr-check.py` 判据 226 条全部通过；`pnpm install --frozen-lockfile` 退出码 0（`/tmp/20261219-01-install.log`）；`pnpm build` 退出码 0（`Web assets OK ... (787 entries)`，`/tmp/20261219-02-build.log`）；`pnpm -C apps/kimi-code run smoke` 末行 `Bundle smoke passed: .../apps/kimi-code/dist/main.mjs`（`/tmp/20261219-03-smoke.log`）；压缩域定向 `pnpm -C packages/agent-core-v2 exec vitest run test/features/compaction test/agent/contextMemory --maxWorkers=6` 得 `Test Files 2 failed | 5 passed (7)`、`Tests 26 failed | 238 passed (264)`（失败 26 条为既有基线，上游新增 `compactionBoundary.test.ts` 通过，`/tmp/20261219-04-compaction.log`）；两条 typecheck 退出码 0（`/tmp/20261219-05-typecheck-acv2.log`、`/tmp/20261219-06-typecheck-core.log`）；`pnpm lint` 退出码 0（`check-comments: OK (6416 files)`、`oxlint: 6520 files have no findings`、`ratchet: 72 rules frozen at 2417 findings in 717 files`，`/tmp/20261219-07-lint.log`）；`.d.ts` 残留差集 0（磁盘 17、被跟踪 17）；全量回归 `env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=6` 日志 `/tmp/20261219-08-全量回归.log`（32781 行），汇总行 `Test Files 25 failed | 2043 passed | 7 skipped (2075)`、`Tests 77 failed | 39293 passed | 1 expected fail | 58 skipped (39429)`、`Duration 802.16s`；`python3 kimicode-sync.py failure-classify` 得 FAIL 行 86 条、唯一用例 76 条，已知根因 69 条（不保留用户原话 35、中文前缀 fake model 9、token 偏移 8、压缩模板 6、locale 4、git 身份 2、本机环境 1、本机 I/O 慢 1、Electron SUID 1、上游行为变更 1、零定制包 1），未归类 7 条与第 48 轮完全相同（5 条既有基线：`browser-overlay-locale.test.ts` jsdom 超时、`store.test.ts > snapshots` 作者身份未知、`fsService.test.ts` OpenHarmony `fdSearches`、`worktreeService.test.ts > creates a detached checkout...`、`session-lifecycle.test.ts` 压缩保留策略冲突；2 条本线中文标题：`tool.test.ts > supports Bash background mode...` 与 `bash.test.ts > documents foreground and background execution...` 英文断言 `moved to the background instead of being killed` 失配，按参照手册第四节三次及以上档不改）；按项目与标题计 77 条与汇总行一致，与第 48 轮 77 条完全一致，无新增失败，无一条指向本线代码缺陷。

6. 判据行：本轮判据表零改动，条数保持 226（既有判据 `ECR-2609-001`、`ECR-2611-026`、`ECR-2611-033`、`ECR-2611-034`、`ECR-2611-017`、`ECR-2612-013` 等全部通过）；`ECR-2609-001` 条目追加 2026-12-19 期后注记（#6456 重构后 B 点页脚摘除重打）；已加判据表维护注记。

7. 状态：done。

8. 出包记录：`tmp/ai-sessions/20261219-02-出包记录.md`（七节齐全）。本机通道已触发（出包轮全量回归按使用者指示未重跑，依据见出包记录第二节与第七节）；私有仓 CI 通道本轮未触发。

---

### ECR-2612-033 第 50 轮上游同步（上游 `bfc92de513` 至 `93c9c80260`，126 笔，分两批）与提示词机制迁移中文化

现状：done，仍生效。失效点：无。实施提交：第一批 `ea30ea45d3`（feat: ECR 层重打(交集 9 件,冲突 0 件)）、第二批 `29e858fd6f`（feat: ECR 层重打(交集 33 件,冲突 19 件)）。

1. 动机：上游 2026-12-19 至 12-22 推进 126 笔（端点 `bfc92de513` → 新版 `93c9c80260`），改动 1586 文件 +112263/−34090。主要变更：`a0a1afabbb` #6563 把 `system.md` 拆为内置指令与新增 `runtime-context.md`，并把 NotifyUser、TodoList、Plan 模式引导移入工具描述；`d4626aa904` #6644 TaskOutput 增加阻塞等待（`timeout` 0 至 1500 秒）与增量输出；`cec3a0a311` #6645 退役 WaitFor，`${wait_for_guidance}` 改为 `${task_output_guidance}`；`7ae3b50791` #6646 TaskList 元数据与时长；`02577dda3c` #6647 移除 background task-tool gates 并删除 `agent-background-disabled.md`；`000d2953e9` #6724 回灌 release/2026-12-21 hotfix（CLI 2.10.2）；桌面端七笔 hooks 重构（#6677 至 #6683）把 `useKimiWebClient.ts` 的大段逻辑移入 composables。不同步则本线 33 件定制所在文件与上游新版分叉。

2. 改动内容：按使用者决定分两批合入，切分点取 #6563 的父提交 `27df6f86d9`，使第一批不含提示词提交。第一批 56 笔、699 文件 +37957/−12030，交集 M 9 件（冲突 0、自动合成 9）、A 0、D 0，上游单方面新增 276、删除 19、修改 395，未碰定制件 145 件写回。第二批 70 笔、1057 文件 +74937/−22691，交集 M 33 件（冲突 19、自动合成 14）、A 0、D 1，上游单方面新增 403、删除 44、修改 577，未碰定制件 120 件写回。逐件处置见 `tmp/kimi-sync/当前/处置决定.md`。
   1. 第一批 9 件全部自动合成，本线形态逐一核对保留：版本行 `2.10.6-custom`、`bashTool.ts` 中文 `BACKGROUND_GUIDANCE` 与超时常量注入、`harness/agent.ts` 的 `get: () => undefined,`、`testkit-model.test.ts` 中文目录列表断言、`tool.test.ts` 十二处 `subagent_type: 'coder'`、`useKimiWebClient.ts` 的 `notice.code !== 'compaction.failed'`、`conversation-events.test.ts` 本线用例、`sessions.test.ts` 的 `tower 实验未启用`、`oxlint-ratchet.json` 的 `fullCompaction.test.ts: 1`。
   2. 第二批 19 件冲突按「保留中文、只按新机制改写被上游改动的那一节」处置：`system.md` 取本线中文内置指令，删除运行环境段与 `${notify_user_guidance}`，新建 `runtime-context.md` 中文版承载运行环境段（含机密保护纪律句，按 4.3 位置迁移）；`delivering-work.md` 删除 `${plan_mode_guidance}` 与 `${todo_list_guidance}`；`profile-shared.ts` 的 `DEFAULT_REPLY_STYLE_GUIDE` 改名 `DEFAULT_REPLY_RENDERING` 并去 emoji 句，删除 `NOTIFY_USER_GUIDANCE`、`TODO_LIST_GUIDANCE`、`PLAN_MODE_GUIDANCE` 三常量；`notify-user.md` 补译「主动使用它，让最终用户在你工作期间获知进展」；`goal-active-reminder.md` 与 `goal-active-sparse-reminder.md` 的 `${wait_for_guidance}` 改 `${task_output_guidance}`；`goalInjection.ts` 的 `GOAL_WAIT_FOR_GUIDANCE` 改名 `GOAL_TASK_OUTPUT_GUIDANCE` 并按 TaskOutput 正超时重译；`task-output.md` 按上游新机制（timeout、增量输出）重译；`task-list.md` 补译 Wall time、起止时间、输出字节数与条数提示；`task-stop.md` 的 `TaskOutput` 改 `TaskOutput(task_id=..., timeout=0)`；`bashTool.ts` 的 `BACKGROUND_GUIDANCE` 按上游新版重译；`tower-mode-full-reminder.md` 删除「后台执行不可用」句；`tower-worker-overlay.md` 与 `messaging.ts` 的 WaitFor 表述改 TaskOutput 正超时；`useKimiWebClient.ts` 删除整块（上游已移入 hooks）并在 `useMainTurnLifecycle.ts` 第 244 行补回 `notice.code !== 'compaction.failed'`；`profile-shared.test.ts`、`towerService.test.ts`、`sdk-rpc-client-v2.test.ts` 取上游新结构并把英文断言改本线中文实得值。
   3. 连带处置：`sessionNotify.ts` 的 `NOTIFY_USER_GUIDANCE` 导入与引用随上游删除，改为中文字面串 `` '`NotifyUser` 可用时，主动使用它' `` 判定（保留本线中文旧会话兼容）；`agent-background-disabled.md` 由上游 `02577dda3c` 删除，按 4.4 不恢复，`ECR-2611-020` 改判 `partial-dropped`。

3. 权衡记录：
   1. 分批合入的理由：全量交集 35 件、冲突 19 件、10 件中文提示词同受 #6563 与 #6644 至 #6647 影响，单轮处置面过大。按使用者决定分两批，切分点取 #6563 的父提交 `27df6f86d9`；第一批不含任何模型可见提示词改动（`git diff --name-only bfc92de513..27df6f86d9 -- 'packages/agent-core-v2/src/**/*.md' 'packages/core/src/**/*.md' 'apps/kimi-code/src/**/*.md'` 无输出），第二批 70 笔含全部 5 笔提示词提交。代价：两轮各跑一次 plan、preview、synthesis-check、verify 与备份。
   2. 提示词处置统一按「保留中文、只按新机制改写被上游改动的那一节」（使用者当次决定），与 4.1 第三种形态的正确做法一致：不整份取上游英文，也不整份保留旧中文。
   3. `system.md` 拆分属位置迁移：本线运行环境段随上游迁至新文件 `runtime-context.md`，按 4.3 定制写至新地址，旧地址取上游版；`runtime-context.md` 因此成为新定制件。
   4. `sessionNotify.ts` 不在第二批交集（上游改动面与定制面不相交），但上游删除 `NOTIFY_USER_GUIDANCE` 会使本线旧引用悬挂；按 4.3 令删除生效，改用中文字面串判定，保留本线中文旧会话的识别能力。
   5. 版本行不随上游 `2.10.2` 字面回落（低于本线上次出包 `2.10.6-custom`），按既有惯例在同一上游版本号下递进补丁位，出包时单独提交 `2.10.7-custom`。
   6. `synthesis-check` 第一批 `Test Files 2 failed | 2 passed (4)`、`Tests 2 failed | 423 passed (425)`：`tool.test.ts` 英文断言失配（该串上游改动 4 次，按三次及以上档不改）与 `testkit-model.test.ts` 写作规则用例（本线禁用 explore 子代理，第 40 轮已登记）。第二批首跑 `Test Files 5 failed | 9 passed (14)`、`Tests 23 failed | 2321 passed (2344)`：`modelSwitchConfirmGate.test.ts` 1 条为本线中文化致上游新增用例英文期望失配，改中文后单跑 36 条全过；其余 22 条与第 49 轮既有基线一致（fullCompaction.test.ts 19、tool.test.ts 1、testkit-model.test.ts 3、towerService.test.ts 1）。全量回归首跑（`/tmp/20261223-21-全量回归.log`，835.40 秒）得 `Test Files 31 failed | 2185 passed | 4 skipped (2220)`、`Tests 114 failed | 40940 passed | 1 expected fail | 48 skipped (41103)`；`failure-classify` 得 FAIL 行 147、唯一用例 113，113 条全部归因（压缩产物不保留用户原话 36、tower 守卫拦截 27、压缩摘要前缀致 fake model 9、中文提示词 token 偏移 8、中文化致上游新增测试失配 8、locale 6、压缩模板 6、git 身份 3、本机环境 2、本线中文标题 2、零定制包 2、I/O 慢 1、jsdom 超时 1、Electron SUID 1、上游行为变更 1），未归类 0。其中 9 条属本轮可修复项并已改：`modelSystemPrompt.test.ts` 5 条与 `model-system-prompt.test.ts` 1 条（`# Environment`→`# 运行环境`、`# Tool use`→`# 工具使用`、目录列表中文、`You are ...` 中文首句、`explore`→`coder`）、`turn-failure.test.ts` 2 条（`Plan mode is active`→`Plan 模式已生效`）、`swarm-mode.test.ts` 1 条（`subagent_type: 'plan'`→`'coder'`），均单跑全过；`toolPermissions.test.ts` 27 条为本线 tower 守卫拦截 `rm -rf /`（根路径是 tower 根目录的祖先）所致，按保护性拦截保留、登记已知失败。失败归类脚本新增三条根因规则（tower 守卫拦截、中文化致上游新增测试失配、jsdom 超时）并修正连续 FAIL 行共享错误块的解析，113 条全部归类、未归类 0。

4. 实施提交：第一批上游树提交 `829b823af6`（树 `016c3fd882` 等于 `27df6f86d9` 之树）、ECR 层提交 `ea30ea45d3`（ECR 树 `71c5e5fb07`）；第二批上游树提交 `ae55d8fadb`（树 `db7c5877ba` 等于 `93c9c80260` 之树）、ECR 层提交 `29e858fd6f`（ECR 树 `cac97dffd8`）。

5. 验证证据出处（2026-12-23 当次）：
   - 第一批 plan：端点 `bfc92de513`、新版 `27df6f86d9`、56 笔、699 件、交集 M 9 / A 0 / D 0、未碰 145；`merge-base --all` 唯一。
   - 第一批 preview：自动合成 9、冲突 0。
   - 第一批 apply：上游树 `016c3fd882`、上游树提交 `829b823af6`、移走 19、写出 276、覆盖 395、自动合成 9、写回 145，八段与 plan 相等。
   - 第一批 verify 八项通过（`27df6f86d9..HEAD = 255`，定制面 154 件，内容级判据 1/1/5/0）；`kimicode-ecr-check.py` 判据 226 条全部通过（`/tmp/20261223-06-ecr-batch1.log`）。
   - 第二批 plan：端点 `27df6f86d9`、新版 `93c9c80260`、70 笔、1057 件、交集 M 33 / A 0 / D 1、未碰 120。
   - 第二批 preview：自动合成 14、冲突 19。
   - 第二批 apply：上游树 `db7c5877ba`、上游树提交 `ae55d8fadb`、移走 44、写出 403、覆盖 577、自动合成 14、冲突 19、写回 120，八段与 plan 相等。
   - 第二批 status：19 件全部「无冲突标记,可提交」。
   - 第二批 synthesis-check：`Test Files 5 failed | 9 passed (14)`、`Tests 23 failed | 2321 passed (2344)`（归因见第 3.6 条，`/tmp/20261223-08-batch2-synthesis-detail.log`）；`modelSwitchConfirmGate.test.ts` 改后单跑 `Tests 36 passed (36)`。
   - 第二批 finish：19 件处置完、清单覆盖 1014 件、零缺失、ECR 树 `cac97dffd8`、ECR 提交 `29e858fd6f`、`update-ref` 退出码 0、刷新后 status 0 行（`/tmp/20261223-09-batch2-finish.log`）。
   - 第二批 verify 八项通过（`origin/main..HEAD = 257`，定制面 154 件，内容级判据 1/1/5/0，`/tmp/20261223-10-batch2-verify.log`）。

6. 判据行：条数由 226 改为 227，新增 `runtime-context.md` 一行（特征串「专用工具会跳过版本控制元数据」，至少 1 处；上游副本 `grep -c` 零命中）；`ECR-2611-020` 的 `agent-background-disabled.md` 行改为「路径不存在」；`ECR-2611-034` 的路径改为 `packages/app-client/src/composables/useMainTurnLifecycle.ts`。`ECR-2611-020` 改判 `partial-dropped` 并追加期后注记；`ECR-2611-034` 追加期后注记。`python3 kimicode-ecr-check.py` 退出码 0（227 条全部通过）。

7. 状态：partial-dropped（2026-12-25 改判：`runtime-context.md` 由上游 `885e1d5659`(#7016)删除，本条在该文件的中文化随文件消失；同轮按 4.1 把运行环境段、日期披露句与机密文件保护句迁入 `system.md` 中文版，判据行路径改 `system.md`、特征串不变）。

8. 出包记录：`tmp/ai-sessions/20261223-01-出包记录.md`（七节齐全）。本机通道已触发；私有仓 CI 通道本轮未触发。

---

### ECR-2612-034 第 51 轮上游同步第一批（上游 `93c9c80260` 至 `3afb31273c`，119 笔）

现状：done，仍生效。失效点：无。实施提交：上游树提交 `8bc2782197`、ECR 层提交 `2eb295fd4e`。

1. 动机：上游自 2026-12-23 起推进 247 笔（端点 `93c9c80260` → 新版 `a25e1374ea`，后续 fetch 复为 `24a51a0a32`），改动 6631 文件 +572880/−380234，其中两笔为整目录级重构：`a27b18226e`（#6801）把全部 7 个 `packages/app-*` 包展平至 `apps/desktop/src/renderer` 与 `apps/desktop/tests/renderer`（该笔 1706 条重命名、2108 文件）；`885e1d5659`（#7016）静态化内置系统提示、把动态上下文改为 state reminders 并删除 `runtime-context.md`。不同步则本线 38 件定制所在文件与上游新版分叉。

2. 改动内容：按使用者决定分两批合入。切分点取 `3afb31273c`（第 119 笔，#6989），系使两批交集均不超过手册 3.1 的三十件阈值的均衡切分（实测第一批 29、第二批 29，候选仅 3 个，`/tmp/20261225-05-搜切分点.py`）。第一批 119 笔、5688 文件 +494007/−360489；交集 M 25 件（冲突 8、自动合成 17）、A 0、D 4；上游单方面新增 2446、删除 1996、修改 1221；未碰定制件 129 件写回。逐件处置见 `tmp/kimi-sync/当前/处置决定.md`。
   1. 8 件冲突：`package.json` 取 `2.11.0-custom`；`bashTool.ts` 按 #6774 新机制重译中文 `BACKGROUND_GUIDANCE`（只删上游整句删除的「因此应结束本轮并将控制权交还使用者，不要等待其完成」）、删除 `TIMEOUT_KILLS_WITH_BACKGROUND`、`description` 只注入 `TIMEOUT_GUIDANCE` 与 `BACKGROUND_GUIDANCE`；`agent.md` 保留本线中文全文并逐句核对；`spawn.ts` 保留上游新增 `IEventDispatcher` 导入并补回本线 `resolveKimiHome` 与 `ILogService` 导入；`sessionInit.test.ts`、`read-media-merged.test.ts`、`tool.test.ts`、`session-prompt-events.test.ts` 取上游新结构，英文断言改本线中文实得值。
   2. 17 件自动合成核对本线定制在位：`profile-shared.ts`（`DEFAULT_REPLY_RENDERING` 2 处）、`workerProfile.ts`（`CODER_ROLE` 中文段）、`towerService.ts`（中文文案 4 处）等；测试件新增失败 4 类共 12 条已改断言。
   3. D 件 4 件：`test/features/plan/plan.test.ts` 由 `d5587227cf`（#6848）删除，按 4.4 令删除生效；3 件 app-client 定制随 #6801 迁至 `apps/desktop/src/renderer/client/composables/useMainTurnLifecycle.ts` 与 `apps/desktop/tests/renderer/client/`，按 4.3 重建，单跑 112 条全过。
   4. 连带处置：`bash.md` 第 18 行删除已不再注入的 `${DEFAULT_TIMEOUT_S}` 与 `${MAX_TIMEOUT_S}`（该件不在同步清单，`finish` 后单独提交）。
   5. 全量回归后另修 3 件零定制包测试断言：`goals.test.ts`（`call TaskOutput with a positive timeout` 串上游改动 1 次）、`plan-mode.test.ts`（`planNotes()` 前缀匹配与第 393、413 行，`plan exists` 串上游改动 1 次）、`towerTodoState.e2e.test.ts`（`TodoList is not available while tower mode is active` 串上游改动 1 次）；三件由此进入定制面。`bash.test.ts` 两条按「三次及以上」档不改（`moved to the background instead of being killed` 上游改动 4 次），登记为已知失败。

3. 权衡记录：
   1. 分批理由：单轮交集 38 件已超手册 3.1 阈值，使用者决定分批；切分点经全量搜索取两批交集均衡且均不超过 30 件的唯一区间。代价是两轮各跑一次 plan、preview、synthesis-check、verify 与备份，且部分件在两批各处置一次（合计 52 次对单批 38 次）。
   2. 提示词处置沿用第 50 轮口径「保留中文、只按新机制改写被上游改动的那一节」（使用者本轮重申），与 4.1 第三种形态一致。
   3. app-* 展平属整目录改名（R 行 1706 条不小于 5），按 4.3 判为位置移动而非 4.4 删除；旧地址令删除生效、定制写至新址，定制件数上限不增。3 件中引擎行为限制一件经使用者当次批准（第五类），两件测试适配属第六类自行处理并事后报告。
   4. `bashTool.ts` 的超时注入（ECR-2610-008 于 2026-10-31 补的四变量）随 #6774 全部退出；判据改「零处」而非删行，语义为「这处注入未复活」。
   5. 语义校验首跑 27 条失败降至 15 条，全部可归因且无一指向本线代码；`store.test.ts` 的 `detached HEAD` 一条上游改动 4 次，按「三次及以上」档登记已知失败。

4. 实施提交：上游树提交 `8bc2782197c25eef430cf50b480157b19b154b10`（树 `f986e5726f` 等于 `3afb31273c` 之树）、ECR 层提交 `2eb295fd4efbfacaba4c0716ac0025c33ee11b74`（ECR 树 `8c5aa5dc56`）。

5. 验证证据出处（2026-12-25 当次）：
   - plan：端点 `93c9c80260`、新版 `3afb31273c`、119 笔、5688 件、交集 M 25 / A 0 / D 4、未碰 129；`merge-base --all` 唯一。
   - preview：自动合成 17、冲突 8。
   - apply：上游树 `f986e5726f`、上游树提交 `8bc2782197`、移走 1996、写出 2446、覆盖 1221、自动合成 17、冲突 8、写回 129，八段与 plan 相等。
   - synthesis-check：首跑 `Test Files 6 failed | 12 passed (18)`、`Tests 27 failed | 2575 passed (2602)`；处置后终检 `Test Files 5 failed | 13 passed (18)`、`Tests 15 failed | 2587 passed (2602)`（`/tmp/20261225-27-synth终检.txt`）。
   - finish：8 件处置完、零缺失、ECR 树 `8c5aa5dc56`、ECR 提交 `2eb295fd4e`、`update-ref` 退出码 0、刷新后 status 0 行。
   - verify 八项通过（`origin/main..HEAD = 266`，定制面 154 件，内容级判据 1/1/5/0，`/tmp/20261225-31-verify1.txt`）；第二父树 `f986e5726f` 与树提交之树相同。
   - 新址两件单跑 `Test Files 2 passed (2)`、`Tests 112 passed (112)`（`/tmp/20261225-36-新址测试2.txt`）；`pnpm install --frozen-lockfile` 退出码 0（`/tmp/20261225-35-install.txt`）。

6. 判据行：判据表四类六行改判据、另新增六行，条数由 227 增至 233。`ECR-2610-008` 的 `bashTool.ts` 特征串由「至少 1 处」改为「零处」；`ECR-2611-002` 的 `plan.test.ts` 行改为「路径不存在」；`ECR-2611-034` 三行路径改为 `apps/desktop/...` 新址、特征串不变；`ECR-2612-005` 的 `read-media-merged.test.ts` 由「至少 2 处」改为「至少 1 处」。上述四条各追加 2026-12-25 期后注记。新增六行为 `ECR-2611-030` 的 `goalInjection.ts`（特征「预算提示：你的预算接近用尽」）与 `compactionInstruction.ts`（特征「可选的使用者指令：」）、`ECR-2611-023` 的 `towerRateLimitService.ts`（特征「tower 并发预算已耗尽」）、`protocol/git.ts`（特征「执行失败：」）、`tower/flag.ts`（特征「启用 tower 模式」）、`protocol/frontmatter.ts`（特征「的值必须是单行」），均「至少 1 处」；六串对 `origin/main` 同路径副本实测零命中、本线各命中 1 次（`/tmp/20261225-14-特征串核对.py`）。依据是使用者当次要求核查覆盖面，实测 154 件定制面中 51 件无判据行，其中 6 件属源码中文常量、需补守护。`ECR-2611-005` 四行「与上游相同」在第一批后仍不通过，因上游在 `3afb31273c..24a51a0a32` 之间又改了这四件，第二批合入后应恢复。

7. 状态：done。

8. 出包记录：`tmp/ai-sessions/20261225-01-出包记录.md`（七节齐全）。本机通道已触发，产物 `kimi-code-linux-x64.zip` 67816610 字节、sha256 `4f4227e85db5e382720fe035192033e8b14c28c036c9efa91d1296c64d319820`；私有仓 CI 通道本轮未触发。

---

### ECR-2612-035 第 51 轮上游同步第二批（上游 `3afb31273c` 至 `bb922e4983`，141 笔）与提示词静态化适配

现状：done，仍生效。失效点：无。实施提交：上游树提交 `a481771b39`、ECR 层提交 `715459f3ba`。

1. 动机：上游自 2026-12-24 起再推进 141 笔（端点 `3afb31273c` → 新版 `bb922e4983`），改动 1633 文件 +92817/−31784。核心变更 `885e1d5659`（#7016）静态化内置系统提示、把动态上下文（运行环境、工作区目录、AGENTS.md、技能目录、插件说明）改为 state reminders，并删除 `runtime-context.md`、`profile-shared.ts` 的 `systemPromptVars` 与 `SKILLS_SECTION_INACTIVE_PROSE`；桌面端 hooks 重构延续到第一批重建的新址文件；`9d5d1e7185`（#7175）改 `packages/core/src/tool/args.ts` 的 schema 共享逻辑。不同步则本线 33 件定制所在文件与上游新版分叉。

2. 改动内容：141 笔、1633 文件 +92817/−31784；交集 M 33 件（冲突 15、自动合成 18）、A 0、D 1；上游单方面新增 607、删除 23、修改 970；未碰定制件 126 件写回。逐件处置见 `tmp/kimi-sync/当前/处置决定.md`。
   1. 15 件冲突：`AGENTS.md` 保留本线全文 230 行、仅按 #7076 补「本地优先跑相关测试、全量交 CI」一句；`profile-shared.ts` 取上游新结构（删 `systemPromptVars`、`SKILLS_SECTION_INACTIVE_PROSE`），保留三处中文 SECTION_PROSE 与 `SYSTEM_PROMPT_TOKENS`；`system.md` 补回 `${reply_rendering}` 并补译日期披露段与机密文件保护段；`compaction-instruction.md` 保留本线中文全文、补 `<summary>` 标签要求（`fullCompactionService.ts` 第 1590 至 1609 行按该标签解析）；`towerService.ts` 取上游 #7015 新结构、subject 用中文；其余 9 件按 2.5 取上游新结构并把英文断言改本线中文实得值，`profile-shared.test.ts` 整件取上游版（本线旧版基于已删除的 `systemPromptVars`）。
   2. D 件 1 件：`runtime-context.md` 由 #7016 删除，按 4.4 令删除生效；其运行环境段、日期披露句与机密文件保护句按 4.1 迁入 `system.md` 中文版。
   3. 语义修复：`profile-shared.test.ts` 22 处英文断言改中文（单跑 39 条全过）；`packages/core/test/tool/args.test.ts` 一处按本线 `coerceTypes` 定制改断言（与 `validate.test.ts` 合计 20 条全过）。
   4. 连带处置：第一批已按 app-* 展平更新 `AGENTS.md` 项目地图，本轮 `pnpm lint` 的 instructions 检查通过。

3. 权衡记录：
   1. `systemPromptVars` 被上游删除，本线其中承载的中文变量（`reply_style_guide`、`agents_section` 的中文更新句、`additional_dirs_section` 与 `skills_section` 的中文标题）随之消失；按 4.1 不恢复已消失的函数，改由上游 state reminders 承载，相关 reminder 本轮未中文化，登记为待重建。
   2. `SKILLS_SECTION_INACTIVE_PROSE`、`使用用户主动发起的 skill 命令`、`当前工作目录的目录列表如下：` 三处判据改「零处」，语义为对应定制未复活；`ECR-2612-033` 的判据路径由已删除文件改到 `system.md`，特征串不变。
   3. `compaction-instruction.md` 补 `<summary>` 标签要求，依据是实现按该标签解析，上游 #7067 的重试提示同样要求该标签。
   4. 语义校验首跑 33 条降至 25 条，剩余全部为既有根因（压缩域 22、git 身份 1、写作规则中文化 3），无一指向本线代码。

4. 实施提交：上游树提交 `a481771b3921b4660f79076a4a03762bddda936b`（树 `6484b63f30` 等于 `bb922e4983` 之树）、ECR 层提交 `715459f3ba83939f6992c5388ae7d6ce3a50f84e`（ECR 树 `49192a59a6`）。

5. 验证证据出处（2026-12-25 当次）：
   - plan：端点 `3afb31273c`、新版 `bb922e4983`、141 笔、1633 件、交集 M 33 / A 0 / D 1、未碰 126；`merge-base --all` 唯一。
   - preview：自动合成 18、冲突 15。
   - apply：上游树 `6484b63f30`、上游树提交 `a481771b39`、移走 23、写出 607、覆盖 970、自动合成 18、冲突 15、写回 126，八段与 plan 相等。
   - synthesis-check：首跑 `Test Files 5 failed | 13 passed (18)`、`Tests 33 failed | 2338 passed (2371)`；处置后终检 `Test Files 3 failed | 15 passed (18)`、`Tests 25 failed | 2346 passed (2371)`（`/tmp/20261225-79-synth3.txt`）。
   - finish：15 件处置完、零缺失、ECR 树 `49192a59a6`、ECR 提交 `715459f3ba`、`update-ref` 退出码 0、刷新后 status 0 行（`/tmp/20261225-81-finish2.txt`）。
   - verify 八项通过（`origin/main..HEAD = 275`，定制面 158 件，内容级判据 1/1/5/0，`/tmp/20261225-82-verify2.txt`）；上游树提交之树与上游新版树同为 `6484b63f30`。
   - `kimicode-ecr-check.py --quiet` 退出码 0（233 条全部通过，`/tmp/20261225-85-ecrcheck5.txt`）。

6. 判据行：五条改判据，条数保持 233。`ECR-2611-005` 两行（`SKILLS_SECTION_INACTIVE_PROSE`、`使用用户主动发起的 skill 命令`）由「至少 1 处」改「零处」；`ECR-2612-019` 一行改「零处」；`ECR-2612-029` 一行特征串改「内置工具（Read、Write、Edit、Glob、Grep）」；`ECR-2612-033` 一行路径由 `runtime-context.md` 改 `system.md`。上述四条各追加 2026-12-25 期后注记；`ECR-2612-033` 改判 `partial-dropped`。

7. 状态：done。

8. 出包记录：`tmp/ai-sessions/20261225-01-出包记录.md`（七节齐全）。本机通道已触发，产物 `kimi-code-linux-x64.zip` 67816610 字节、sha256 `4f4227e85db5e382720fe035192033e8b14c28c036c9efa91d1296c64d319820`；私有仓 CI 通道本轮未触发。

【2026-12-25 期后注记（出包轮全量回归发现之测试适配）】第二轮全量回归（`/tmp/20261225-93-全量回归-3.txt`，`Tests 126 failed | 47266 passed`）与第一批二跑（`/tmp/20261225-63-全量回归-2.txt`，111 条唯一用例）做集合差，只在第三轮出现 15 条，分三组，根因均为上游本轮新增用例与本线中文化不适配，按参照手册第四节「零至二次」档改断言：其一，`packages/klient/test/invalid-input-matrix.test.ts` 6 条——上游 `ee50c0ff92`（#6909）以 `AMBIENT_REMINDER_MARKERS` 英文串过滤环境提醒，本线 Skills 提醒已中文化且经 #7016 注入 wire，标记不命中致过滤失效，标记表补 `Skill 是可复用的能力封装`；其二，四件提醒测试 5 条——`agentsMdContextReminder.test.ts` 第 78 行、`environmentSnapshotReminder.test.ts` 第 104、105、133 行、`skillsCatalogReminder.test.ts` 第 86 行、`pluginInstructionsReminder.test.ts` 第 94 行，英文断言改本线中文实得值（上游 #7016、#7100、#7119）；其三，`packages/agent-core-v2/test/features/compaction/fullCompaction.test.ts` 4 条——上游 `14af8d0c8b`（#7067）新增退化摘要用例以消息文本含 `Create a handoff summary for the` 判定压缩通道，本线压缩指令全中文致压缩请求被路由到主通道，`roleOf` 特征串改本线首句 `本次对话即将被压缩`，与该文件第 5311 行既有适配一致。验证：5 文件定向 `Test Files 5 passed (5)`、`Tests 55 passed (55)`（`/tmp/20261225-102-定向重跑.txt`）；退化摘要用例 `Tests 8 passed | 156 skipped (164)`（`/tmp/20261225-103-degenerate.txt`）；`pnpm lint` 退出 0（26 项检查，`/tmp/20261225-110-lint.txt`）。归因脚本新增两条根因规则（「本线中文提醒 prose 致英文标记表失配」「本线压缩指令中文化致 fake model 通道判定失配」），第三轮日志重跑归因 125 条全部归类、未归类 0（`/tmp/20261225-109-归因-3终2.txt`）；参照手册 6.2 同步加两行。


### ECR-2612-036 第 52 轮上游同步（上游 `bb922e4983` 至 `b097f5bf81`，43 笔）

现状：done，仍生效。失效点：无。实施提交：上游树提交 `d93b89840c`、ECR 层提交 `2a74c91786`。

1. 动机：上游自上一轮合入点 `bb922e4983` 起推进 43 笔至 `b097f5bf81`（含使用者关注的上游 #7209 `ui_plugins` 升 canary 档并在预发布构建默认开启），改动 541 文件 +39485/−7262（`--no-renames` 口径）。核心变更包括 #7209（canary 阶段与 DebugMenu 管理）、#7217（插件私有 Node.js 后端、动态模型供应商与统一 UI 运行时）、#7234（CLI 启动性能与 native 启动代码缓存，`test:native:smoke` 改由 `tsx` 执行）、#7225/#7109/#7233/#7231（新全屏渲染器 transcript 与面板元素化）、#7188（`kimi -p` 编辑文件或读者断开后正常完成保存）。使用者指令全量一次拉上游并出包。

2. 改动内容：43 笔、541 文件 +39485/−7262（`--no-renames`）；交集 M 6 件（冲突 1、自动合成 5）、A 0、D 0；上游单方面新增 148、删除 0、修改 387；未碰定制件 157 件写回。上游 `-M` 重命名记录为零。逐件处置表见 `tmp/kimi-sync/当前/处置决定.md`。
   1. 冲突 1 件：`AGENTS.md` 保留本线全文结构，在「实验特性管控」节末补入上游 `2f33eabe82`（#7209）新增的 canary 规则原文（原文为中文），`difflib.unified_diff` 核对差异仅 2 行（规则加空行）落在该节内，`status` 显示无冲突标记可提交。
   2. 自动合成 5 件：`apps/kimi-code/package.json` 保留 `2.11.0-custom`、合入上游 `test:native:smoke` 改 `tsx`；`apps/kimi-code/test/tui/kimi-tui-message-flow.test.ts` 保留中文断言、合入上游删除 `footer ctrl+o hint` 两用例；`packages/agent-core-v2/src/features/notify/sessionNotify.ts` 保留中文特征串 `可用时，主动使用它`、合入上游 `void this.ready.catch(() => undefined)`；`packages/node-sdk/test/sdk-rpc-client-v2.test.ts` 保留中文断言、合入上游 stage 数组增加 `'canary'`；`scripts/checks/baselines/oxlint-ratchet.json` 合入上游删 `tasks-browser.test.ts` 基线行（本线此前已删 `fullCompaction.test.ts` 行）。
   3. 同步后新增适配与登记文件：上游新失败根因补入 `kimicode-sync.py` 的 `FAILURE_RULES` 首部与参照手册 6.2 根因表（规则名「上游跳转守卫错误重试超测试等待窗口」）；本条台账、总表与状态分布更新。测试文件断言本轮无需改动。

3. 权衡记录：
   1. `AGENTS.md` 严格按手册 2.5 只并入上游新增的 canary 规则一句，本线其余各节一字不动；canary 与 beta/experimental 的展示差异（TUI 实验选择器只收 `beta` 与 `experimental`）沿用上游机制，不额外扩面修改 TUI 面板。
   2. 版本行维持 `2.11.0-custom`：上游 `apps/kimi-code/package.json` 版本仍为 `2.11.0`，满足 `<上游版本>-custom` 契约；本线 `-custom` 不匹配上游稳定版正则，按 #7209 机制判为预发布通道，`ui_plugins` 默认开启（来源 `default`），故 `config.toml` 无需写入。
   3. `verify` 第八条 `readUserPermissionRules` 命中 7 行（手册文本写 5 行构成）：多出 2 行来自上游新增文件 `packages/agent-core-v2/src/features/plugin/app/workspaceReadonly.ts` 的 1 处 import 与 1 处调用；定义处与既有 2 处调用均在，`\.addRules(` 零命中，判据语义成立，计数增长源于上游新增消费方。
   4. 唯一新增失败 `packages/kap-server/test/pluginDynamicProvidersAndAcp.test.ts` 经独立诊断查明为上游自身重试退避与用例 15 秒等待窗口不匹配（详见第 5 项与参照手册 6.2 新行）。该测试与相关实现文件均与 `origin/main` blob 相同，按定制面最小化原则不改测试断言，也不改上游引擎重试机制，登记为已知失败并补归因规则。
   5. 本轮交集仅 6 件、D 件 0 件，未达手册 3.1 的三十件分批阈值，按使用者指令一次合入全量 43 笔。

4. 实施提交：上游树提交 `d93b89840c47dc3578312523d66debd11b63888c`（上游树 `357ee768e47e0b56b603303b0b44fecdec231b37` 等于 `b097f5bf81` 之树）、ECR 层提交 `2a74c917866e2948662112b69805ada2ed7b38d8`（ECR 树 `e1b8cd95407fb260cadf065589d5d3d2235f431b`）。归因规则补充提交 `1acd6041c5`（`fix:`）与台账及根因表登记提交 `09a1945952`（`docs:`）于其后分笔落定。

5. 验证证据出处（2026-12-26 当次）：
   - 前置与备份：分支 `rz-custom`、工作区干净、`merge-base --all` 仅一行 `bb922e4983`、`auto_install = false`、`KIMI_CODE_NO_AUTO_UPDATE=1`、外置盘挂载正常；备份 `kimicode-repo-auto-20261226-141732.tar` 输出 `verify_tar=ok`。
   - plan / preview / apply：`plan` 报端点 `bb922e4983`、新版 `b097f5bf81`、43 笔、541 件、定制面 163 件、交集 M 6 / A 0 / D 0、未碰 157；`preview` 自动合成 5、冲突 1；`apply` 输出上游树 `357ee768e4`、上游树提交 `d93b89840c`，移走 0、写出 148、覆盖 387、自动合成 5、冲突 1、写回 157，八段数字与 plan 逐项相等。
   - `synthesis-check`：退出码 0，`Test Files 3 passed (3)`、`Tests 1441 passed (1441)`。
   - `finish`：1 件处置完，零缺失，ECR 树 `e1b8cd95`、ECR 提交 `2a74c91786`，`update-ref` 退出码 0，刷新后 `status` 0 行。
   - `verify` 与 `ecr-check`：八项核对通过（`origin/main..HEAD = 282`、定制面 163 件、四条内容级判据 `1 / 1 / 7 / 0`，7 行缘由见第 3.3 项）；`python3 kimicode-ecr-check.py` 退出码 0，233 条判据全部通过。同步后、测试适配前 `ecr-check` 亦全过。
   - 构建与静态检查：`pnpm install --frozen-lockfile` 退出码 0；`pnpm build` 退出码 0（日志 `Web assets OK: ... (787 entries, built from the desktop renderer web variant)`）；`pnpm -C apps/kimi-code run smoke` 输出 `Bundle smoke passed: .../apps/kimi-code/dist/main.mjs`；`.d.ts` 残留差集为 0；`pnpm -C packages/agent-core-v2 run typecheck` 与 `pnpm -C packages/core run typecheck` 均退出码 0；`pnpm lint` 退出码 0（26 项检查通过，engine-deep-imports 仅告警不拦截）。
   - 定向测试：压缩域定向 `pnpm -C packages/agent-core-v2 exec vitest run test/features/compaction test/agent/contextMemory --maxWorkers=6` 结果 `Test Files 2 failed | 6 passed (8)`、`Tests 26 failed | 262 passed (288)`，与第 51 轮出包轮压缩域 26 条基线完全一致，26 条全部归入已登记根因「本线压缩产物不保留用户原话」、未归类 0（日志 `/tmp/20261226-03-压缩域定向.log`）。
   - 两轮全量回归（根目录原命令 `env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=6`，两轮之间工作区跟踪文件零改动）：第 1 轮与第 2 轮汇总行完全相同，`Test Files 31 failed | 2555 passed | 4 skipped (2590)`、`Tests 112 failed | 47791 passed | 1 expected fail | 108 skipped (48012)`（第 1 轮 Duration 1361.12s，日志 `/tmp/20261226-07-全量回归-1.log`；第 2 轮 Duration 1404.71s，日志 `/tmp/20261226-12-全量回归-2.log`）。`python3 kimicode-package.py regression-diff` 比对两轮：只在第 1 轮 0 条、只在第 2 轮 0 条，核对项通过。两轮 `failure-classify` 补入新规则后均为已知根因 111 个去重 key、未归类 0（`scenarios/auto-compaction.test.ts` 两条参数化用例共享末段标题合并为 1 个 key，与第 51 轮相同口径，112 条真实失败全部有已知根因归属，无一指向本线代码）。
   - 唯一新增失败诊断证据：`pluginDynamicProvidersAndAcp.test.ts` 与 `origin/main` diff 为 0 行，单跑与独立诊断共 4 次均稳定复现；独立诊断（脚本移至 `/tmp/20261226-zz-diag-redirect.test.ts` 存档，临时测试文件已从仓库测试目录移走，`git status` 零残留）打印 turn `retry` 字段：`attempt:5, next_attempt:6, max_attempts:10, delay_ms:9824, message: 'HOST_NOT_ALLOWED: Redirect target ... is not in approved permissions.network'`，重定向 fixture 收到请求时间戳为 `+362ms、+895ms、+2003ms、+4091ms、+8399ms`，对应 `core/src/llm/policy/retry.ts` 的 500ms 起倍增退避（默认 `DEFAULT_MAX_RETRY_ATTEMPTS = 10`），而用例 `waitSessionIdle`（`test/pluginDynamicProvidersAndAcp.test.ts:460`）写死 `:wait` `timeout_ms: 15_000`。
   - 补充测试 pi-tui：`pnpm -C packages/pi-tui exec node --test test/*.test.ts` 退出码 0，`pass 2092`、`fail 0`（日志 `/tmp/20261226-13-pi-tui.log`）。

6. 判据行：本轮判据表零改动（不加行、不改路径与形态），条数保持 233；立号后复核 `python3 kimicode-ecr-check.py --quiet` 与 `python3 kimicode-ledger-field-check.py --quiet` 均退出码 0。

7. 状态：done。

8. 出包记录：`tmp/ai-sessions/20261226-01-出包记录.md`（七节齐全）。本机通道已触发，产物 `kimi-code-linux-x64.zip` 69377852 字节、sha256 `dd62c85380b293cc8d90c57864be87067e580086735daab4dbf31550a8c81ccb`；私有仓 CI 通道本轮未触发。

【2026-12-26 期后注记（归因规则补充与上游已知失败登记）】本轮唯一新增失败为上游 `pluginDynamicProvidersAndAcp.test.ts` 的 `guards dynamic HTTP provider redirects...` 用例 15000ms 超时，根因与证据见第 3.4 与第 5 项；按参照手册 6.2 归类纪律补根因「上游跳转守卫错误重试超测试等待窗口」一行，`kimicode-sync.py` 的 `FAILURE_RULES` 首部补对应规则（路径限定 `pluginDynamicProvidersAndAcp.test.ts`）。补后两轮全量日志归因均为已知根因 111、未归类 0。归因规则提交 `1acd6041c5`（`fix: 失败归类脚本补一条上游跳转守卫重试根因规则(ECR-2612-036)`），台账与根因表登记提交 `09a1945952`（`docs: 第 52 轮同步台账登记与根因表维护(ECR-2612-036)`）。

---

### ECR-2612-037 environment_snapshot 提醒去除工作目录树渲染

现状：done，仍生效。失效点：无。

1. 动机：使用者长期规则文件 `SYSTEM.md` 早在 0802 仓提交 `813b240f27`（2026-11-08）中删除了 `${cwd_listing}` 模板变量，理由是目录树快照只列根目录 30 项、子目录各 10 项（`context.ts` 的 `LIST_DIR_ROOT_WIDTH` 与 `LIST_DIR_CHILD_WIDTH`），既不全又与跨目录作业脱节，改由模型按需 `find <目录> -maxdepth 1 -mindepth 1` 单层列举。上游 `885e1d5659`（#7016）把动态上下文从系统提示词模板变量迁入 state reminder 后，`environmentSnapshotReminder.ts` 在代码里直接调用 `listDirectory` 拼接「The directory listing of current working directory is:」代码块，不再读取 `SYSTEM.md` 是否含 `${cwd_listing}`，导致提示词文字「系统提示词中不预先渲染目录树」失效，且每次上下文压缩后因 fold 重置还会重新注入目录树。不改则目录树持续占用上下文并与规则文件矛盾；改则消除该注入，同时保留 OS/shell、工作目录路径、Windows 提示与附加目录列表。

2. 改动内容：
   1. `packages/agent-core-v2/src/agent/environmentBinding/environmentSnapshotReminder.ts`：`renderSnapshot` 去掉对 `listDirectory(deps, view.workDir, ...)` 的调用与「The directory listing of current working directory is:」代码块拼接；`loadAdditionalDirsInfo` 仅在 `view.additionalDirs.length > 0` 时调用（避免无附加目录时空跑或产出空段）；保留英文标题、OS/shell 句、工作目录句、`WINDOWS_NOTES`、`ADDITIONAL_DIRS_SECTION_PROSE` 与尾句，使 diff 最小以方便后续跟随上游。
   2. 测试断言同步（随本条登记，不单独立号）：`test/agent/environmentBinding/environmentSnapshotReminder.test.ts` 首条用例改为断言提醒不含目录树代码块标记而附加目录仍含 `extra.txt`，压缩后重注入用例断言含工作目录路径且不含 `a.txt` 列表项；`test/integration/conversation/testkit-model.test.ts` 原目录树列表用例改为断言模型请求不含目录树代码块标记；`test/integration/conversation/model-system-prompt.test.ts` 第 37 行由断言 user 消息含目录树标记改为 `not.toContain`。
   3. 0802 仓使用者长期规则正本 `docs/SYSTEM.md` 与 `~/.kimi-code/SYSTEM.md` 同步清理因 #7016 失效的 10 个占位符（改为指向对应 `<system-reminder>` 段落，环境段指向本线中文化后的 `# 运行环境`），修正第 170 行压缩结构描述（不保留用户原始消息片段，保留省略说明 system-reminder、摘要消息与切点后尾部消息），保留五个摘要模块定义，不加 `${base_prompt}`；0802 仓 `docs/08-提示词层级与生效时机.md` 同步更新机制说明。两项已在 0802 仓 `tmp/v9.2-work` 分支提交 `15b44cebc6cce759a69b71beee0683a34a460718`（短 hash `15b44cebc6`），不进入本仓提交。

3. 权衡记录：
   1. 不恢复源码模板变量 `os`、`cwd`、`agents_md` 等：上游已把这些字段从 `AgentProfileContext` 移除并改由 `<system-reminder>` 下发，恢复会造成双重注入、破坏上游静态化缓存收益，且每次同步都扩大冲突面。
   2. 不在 `SYSTEM.md` 加 `${base_prompt}`：会同时拉入内置 `system.md` 的通用规则（其压缩表述与本线「不保留用户原始消息片段」冲突）并改变云端 `model_system_prompt` 行为；上游明确保证 `<system-reminder>` 与 `${base_prompt}` 无关、照常下发。
   3. 英文骨架的中文本条未合并翻译，以便去目录树逻辑与中文化各自独立提交、独立回退；其后使用者决定中文化环境提醒骨架，已在 `ECR-2612-038` 单独实施。
   4. `environmentSnapshotReminder.ts` 原为与上游一致的零定制文件，本次改动后成为定制件；测试件 `environmentSnapshotReminder.test.ts`、`model-system-prompt.test.ts` 已是定制件，`testkit-model.test.ts` 在本次重新与上游产生差异。

4. 实施提交：`ee8bf0208f8cc445892594da6d38363b8a1c1ff6`（短 hash `ee8bf0208f`，标题 `fix: environment_snapshot 提醒去除工作目录树渲染(ECR-2612-037)`）。注：本条首版曾误以旧提交标签格式提交并填入已撤销的 hash `7acf0a2541`，经 `git reset --soft` 回退至 `58e61c572d` 后按 `01-commit-message` 技能方括号标签格式重新提交为上述有效 hash；台账与手册登记另行 `docs:` 提交。

5. 验证证据出处（2026-12-26 当次）：
   - 重做提交前定向 vitest：`env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run packages/agent-core-v2/test/agent/environmentBinding/environmentSnapshotReminder.test.ts packages/agent-core-v2/test/integration/conversation/testkit-model.test.ts packages/agent-core-v2/test/integration/conversation/model-system-prompt.test.ts --maxWorkers=6`，结果 `environmentSnapshotReminder.test.ts` 7 条全过、`model-system-prompt.test.ts` 1 条通过；`testkit-model.test.ts` 中目录树反向断言用例通过，仅基线已有的 `sends the writing rules in the communication section for built-in full and read-only profiles`（explore 子代理禁用所致）1 条失败。
   - 静态检查：提交时 lint-staged 的 `check-comments.mjs` 与 `oxlint --type-aware` 通过；本条后续中文化提交上 `pnpm -C packages/agent-core-v2 run typecheck` 与 `pnpm lint` 均退出码 0。
   - 判据核验：`kimicode-ecr-check.py` 读取 HEAD，本条判据须待源码提交后核验（重做代码提交后已通过，最终全表结果见本次 `docs:` 收尾记录）。
   - 0802 仓 `docs/SYSTEM.md` 与 `~/.kimi-code/SYSTEM.md` 同步后 sha256 均为 `9fd7af506a28c12b618ce8190b7ed150e44fddabadd39962ef98870559b85d2e`，全文无任何 `${...}` 形态占位符残留，不含 `${base_prompt}`，0802 提交号见第 2.3 项。

6. 判据行：新增一行：`ECR-2612-037` 对 `packages/agent-core-v2/src/agent/environmentBinding/environmentSnapshotReminder.ts` 特征串 `The directory listing of current working directory is:` 判「零处」（代码提交后实测通过）；同时给 `ECR-2612-019` 追加期后注记（其判据 `当前工作目录的目录列表如下：` 在 `testkit-model.test.ts` 仍为零处）。

出包记录：`tmp/ai-sessions/20261226-05-出包记录.md`（七节齐全；含 `ECR-2612-037`、`ECR-2612-038`、`ECR-2612-039` 的快速出包验证，按使用者选择未重跑两轮全量回归）。本机通道已触发；私有仓 CI 通道未触发。

7. 状态：done。

---

#### 区域二 补充条目（提示词与工具描述中文化）

### ECR-2612-038 environment_snapshot 环境提醒中文化并同步过滤标记

现状：done，仍生效。失效点：无。

1. 动机：本线 Skills、AGENTS.md、插件提醒正文均已中文化，而 `environmentSnapshotReminder.ts` 骨架仍为英文标题与英文句，与已中文化的 `ADDITIONAL_DIRS_SECTION_PROSE` 在同一条提醒里混排；同时尾句仍写 `directory listing information`，在 `ECR-2612-037` 去除目录树后表述失真。不改则模型收到中英混杂且尾句指向已移除内容的环境提醒；改则骨架全中文、尾句只提环境、工作目录与附加目录，且 klient 环境提醒过滤标记同步覆盖中文首句。

2. 改动内容：
   1. `packages/agent-core-v2/src/agent/environmentBinding/environmentSnapshotReminder.ts`：`renderSnapshot` 标题 `# Environment` 改为 `# 运行环境`；OS/shell 句改为 `` `当前运行在 **${host.osKind}**，Bash 工具通过 **${shell}** 执行命令。` ``；工作目录句改为 `` `当前工作目录为 \`${view.workDir}\`。` ``；附加目录标题改为 `## 附加目录`；尾句改为 `以上环境快照取代此前所有关于运行环境、工作目录与附加目录的信息。`（去掉 `directory listing`）。不抽取新常量文件，保持单文件小 diff。
   2. `packages/klient/test/invalid-input-matrix.test.ts`（测试适配，随本条登记）：`AMBIENT_REMINDER_MARKERS` 在保留原英文 `'You are running on **'` 的基础上补中文标记 `'当前运行在 **'`，保证无附加目录、无中文附加目录正文的纯英文主机环境下，中文环境提醒仍被 `isAmbientReminderMessage` 过滤。`klient` 该文件由零定制转为定制件。
   3. `packages/agent-core-v2/test/agent/environmentBinding/environmentSnapshotReminder.test.ts` 与 `test/integration/conversation/testkit-model.test.ts`（测试断言随本条适配）：正向断言改为中文 OS/shell 句、中文工作目录句、`## 附加目录` 及负向 `## 附加目录` 检查；`sp.not.toContain` 断言同步改中文标题，保持「系统提示词静态、不含环境段」测试原意。`model-system-prompt.test.ts` 的英文目录树 `not.toContain` 负向断言在中文化后依然成立，不改动。`profile-shared.test.ts:117` 的 `not.toContain('The current working directory is')` 属静态系统提示负向断言，保留英文不影响判别。

3. 权衡记录：
   1. 保留 klient 原英文标记 `'You are running on **'` 并追加中文标记而非替换：成本仅一行数组元素，换回英文或上游测试夹具含英文标记时仍能过滤，不会误伤用户消息（用户消息极少同时包含该精确格式且属环境注入测试请求；测试期望已实测全过）。
   2. 对照表映射第 2 列不收录会出现在 `not.toContain` 负向断言中的英文串（如英文目录树标记），防止 `assert-fix` 机械替换把反向断言改成中文而破坏语义；正向断言需要的英文串（如 `You are running on **Linux**...`）按上游改动次数 1 次落入「零至二次」档记入第四节对照表。
   3. 目标字符串在上游改动次数：对 `environmentSnapshotReminder.ts` 路径以 `git log --format=%h -S'<串>' origin/main` 实测，`# Environment`、`You are running on **`、`The current working directory is`、`## Additional Directories`、`This environment snapshot supersedes` 均为 1 次（上游 `885e1d5659` 引入），全部落入参照手册第四节「零至二次」档。

4. 实施提交：`79aa5a2f67f67924425ecf7276c4b789bf5c657f`（短 hash `79aa5a2f67`，标题 `fix: environment_snapshot 环境提醒中文化并同步过滤标记(ECR-2612-038)`）；台账、判据、参照手册对照表与根因表另行 `docs:` 提交。

5. 验证证据出处（2026-12-26 当次，命令前缀均为 `env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run`）：
   - 核心与标记过滤回归：`environmentBinding` 目录、`model-system-prompt.test.ts`、`klient/test/invalid-input-matrix.test.ts`、`profile-shared.test.ts`、`testkit-model.test.ts` 共 7 文件 `126 passed | 1 failed (127)`；唯一失败为 `testkit-model.test.ts` 已知的 explore 禁用基线用例，`klient/test/invalid-input-matrix.test.ts` 23 条全部通过。
   - 跨包回归：`modelSystemPrompt.test.ts`、`sessionAdditionalDirs.test.ts`、`packages/node-sdk/test/sdk-rpc-client-v2.test.ts` 3 文件 `222 passed (222)` 全过。
   - 静态检查：`pnpm -C packages/agent-core-v2 run typecheck` 退出码 0；`pnpm lint` 26 项检查全部通过（其中 `engine-deep-imports` 为 advisory 提示、脚本整体通过，与本条无关）。

6. 判据行：新增一行：`ECR-2612-038` 对 `packages/agent-core-v2/src/agent/environmentBinding/environmentSnapshotReminder.ts` 特征串 `当前运行在 **` 判「至少 1 处」（在 HEAD 实测命中 1 次，`git grep -c` 对上游 `origin/main` 副本实测零命中）。

7. 状态：done。

---

### ECR-2612-039 同步与出包脚本去重口径、断言替换边界及提示修正

现状：done，仍生效。失效点：无。

1. 动机：使用者要求完整评估根目录四个 Python 脚本（`kimicode-sync.py`、`kimicode-ecr-check.py`、`kimicode-ledger-field-check.py`、`kimicode-package.py`）。逐文件通读并实测后查实 `kimicode-sync.py` 三处、`kimicode-package.py` 一处缺陷：其一，`failure-classify` 与 `parse_fails`（供 `regression-diff`）按 `head.split(">")[-1]` 末段标题去重，会把同一参数化用例的不同参数实例合并成一条（四份历史全量日志实测均比 vitest `Tests N failed` 少算 1 条）；其二，`cmd_assert_fix` 的 `--apply` 写入用 `"\n".join(lines_in).replace(en, zh)` 全文替换，绕过了循环中算出的 `skipped` 下标，会把「同行已含中文串」而按规则跳过的 mock 定义或映射表也替换掉；其三，`cmd_apply` 收尾提示对测试文件笼统建议 `take-upstream`，与维护手册 2.5「含中文特征串或断言方向定制则不得 take-upstream」冲突，会诱导覆盖本线断言；其四，`verify` 第三条 label 写死「应为 5 行」，上游新增 `workspaceReadonly.ts` 消费方后实测已为 7 行，label 误导判读。

2. 改动内容（均属仓库基建，不进引擎产物）：
   1. `kimicode-sync.py` 与 `kimicode-package.py`：`failure-classify` 的 `unique` 键与 `parse_fails` 的 `key` 改为完整 FAIL 行 `e["head"]`（含项目、文件与中间套件路径），docstring 同步注明按完整 FAIL 行去重。
   2. `kimicode-sync.py` `cmd_assert_fix`：`--apply` 改为遍历 `enumerate(lines_in)`，仅对 `index in hit_set` 的行执行 `line.replace(en, zh)`，`skipped` 行与其余行原样保留。
   3. `kimicode-sync.py` `FAILURE_RULES`「本线中文提醒 prose 致英文标记表失配」的 `errors` 补入 `当前运行在 **`、`当前工作目录为 \``，覆盖 `ECR-2612-038` 中文化后可能出现的环境提醒断言失配形态。
   4. `kimicode-sync.py` `cmd_apply` 收尾测试提示改为先按维护手册 2.5 查本线 diff，仅数字/快照形态用 `take-upstream`，含中文特征或断言方向定制则保留本线形态解冲突；`cmd_verify` 第三条 label 改为 `权限规则装载路径(readUserPermissionRules 行数,含上游新增消费方)`。

3. 权衡记录（含另外两脚本评估结论）：
   1. 去重键改为完整 FAIL 行而非末段标题：旧口径在两次回归比较中虽对称、却与 vitest 失败总数恒差 1 条，且跨文件同名测试会错误合并；新口径在 2026-12-23 与 2026-12-26 四份历史日志上实测唯一用例数分别为 114、105、112、112，与 vitest 汇总 114、105、112、112 完全一致，且四份日志按 `FAILURE_RULES` 归因均为未归类 0。两轮对比两侧同用新口径，不损害 `regression-diff` 对称性；若拿新脚本跑出的唯一键集合与历史手写的旧口径清单直接做集合差，数量差 1 属口径订正所致。
   2. `kimicode-ecr-check.py`：核对判据解析（限定第六章判据节内表格）、七种判据匹配优先级（`路径不存在`、`与上游相同/不同`、`中文至少 N 字`、`至少/恰好 N 处`、`零处` 互不吞吃）、读取 HEAD 语义均正确，无代码缺陷；注意工作区未提交的新增判据在源码提交前跑会因 HEAD 未含定制而报不通过，属读取 HEAD 的设计口径，须先提交源码再跑核验。
   3. `kimicode-ledger-field-check.py`：核对 `parse_entries` 按 `### ECR-` 切分并在任意 `#{2,6}` 标题结束、剥离末尾 `---`、按冻结基线比较新增/变动缺项的逻辑均正确，无代码缺陷；`--update-baseline` 仅应在历史缺项被合法补齐后下调，不用于掩盖新增缺项。

4. 实施提交：`c3b1ca0d7525d37df6446cbf89a5bc6de0d71d17`（短 hash `c3b1ca0d75`，标题 `fix: 修正同步与出包脚本去重口径及断言替换边界(ECR-2612-039)`）；脚本口径说明在参照手册 6.2 与维护手册同步，另行 `docs:` 提交。

5. 验证证据出处（2026-12-26 当次）：
   - `python3 -m py_compile` 与脚本内 `py_compile.compile(..., doraise=True)` 对 `kimicode-sync.py`、`kimicode-package.py` 均通过。
   - 对 `/tmp/20261223-21-全量回归.log`、`/tmp/20261223-26-全量回归-2.log`、`/tmp/20261226-07-全量回归-1.log`、`/tmp/20261226-12-全量回归-2.log` 运行 `python3 kimicode-sync.py failure-classify`：唯一用例分别为 114、105、112、112（FAIL 行 147、135、143、143），与日志内 vitest `Tests N failed` 的 114、105、112、112 逐一相等，未归类均为 0。
   - `python3 kimicode-package.py regression-diff` 对第 52 轮两份日志 `/tmp/20261226-07-全量回归-1.log` 与 `/tmp/20261226-12-全量回归-2.log`：两侧均 `FAIL 行 143,唯一用例 112`，只在 A 0 条、只在 B 0 条、共有 112 条，集合差检查通过。
   - `assert-fix` 隔离写入测试：脚本在 `/tmp` 临时目录复制脚本全局命名空间与模拟 `docs/`、`packages/demo/test/sample.test.ts`，文件第 1 行为普通断言、第 2 行同时含英文与中文映射值；执行 `cmd_assert_fix(['--apply'])` 后断言第 1 行被替换为中文、第 2 行（skipped 行）与第 3 行保持逐字不变，测试结束清理临时目录，未触碰真实仓库文件。
   - 修复参照手册对照表失效行后运行 `python3 kimicode-sync.py assert-fix`（只读预览）：`对照表 21 行`，`候选替换点 0 处`，无「文件不存在」跳过提示（修正了 `packages/app-client/test/modelSwitchConfirmGate.test.ts` 与已删除的 `runtime-context.md` 两行失效路径）。

6. 判据行：新增两行：`ECR-2612-039` 对 `kimicode-package.py` 特征串 `key = e["head"]` 判「至少 1 处」；对 `kimicode-sync.py` 特征串 `if index in hit_set else line` 判「至少 1 处」。两个文件均不在上游 `origin/main` 树内，特征串天然本线独有（参照台账 2026-11-30 ECR-2611-038 判据先例）。

7. 状态：done。

#### 区域六 测试适配

### ECR-2611-025 清理 fullCompaction 测试未用声明并降棘轮基线

现状:done.失效点:无(未用声明已删,棘轮基线已降).实施提交已回填(条目按手册 2.10 先建于提交,判据行随本台账笔加行).

1. 动机:`pnpm lint` 要求 0 退出是本批全部定制条目的共同验证前提,而 `test/agent/fullCompaction/fullCompaction.test.ts` 存在 4 处未用声明触发 `eslint/no-unused-vars`(棘轮基线该文件冻结在 3 条)。这 4 处是上游遗留的未用代码,与本批定制无关;不清理则 lint 无法作为验证手段。按用户约束「删除的遗留物单独提交,标题带 ECR 编号」单独立号,不并入任何定制条目。
2. 改动内容:
   1. `packages/agent-core-v2/test/agent/fullCompaction/fullCompaction.test.ts`:删除 4 处未用声明(`StreamedMessagePart`、`sessionServices`、`ISessionTokenCountingService`、`overflowOnlyCompactionStrategy` 函数)。
   2. `scripts/checks/baselines/oxlint-ratchet.json`:该文件条目由 3 降 0,删除对应行(棘轮只降不升,`node scripts/checks/ratchet.mjs --update` 语义)。
3. 权衡记录:不删的代价是 lint 恒非 0,失去全部条目的验证手段;删的代价是失去 4 处未用声明原本可能的未来用途(实为上游遗留死代码,零调用点)。不并入定制条目的理由:主题不同(工程基建维护 vs 定制变更),合并会让后续按条目回溯提交历史时找不到清理动作的独立位置。
4. 实施提交:`08e5aa10e3c329b128c9e2a5f7554f35aa74997f` fix: 清理 fullCompaction 测试未用声明(ECR-2611-025)。
5. 验证证据出处(2026-11-28 当次):`pnpm lint` 退出 0,`check-comments: OK (5586 files)`、`Found 0 warnings and 0 errors`、`ratchet: 72 rules frozen at 3011 findings`(日志 `/tmp/lint-c1.log` 仅作辅助);类型检查退出 0。判据行已随本台账笔加行(第六章).
6. 状态:done.
7. 期后注记(2026-11-28 第 27 轮同步,本条删除的两项之一被撤回):第 2.1 条删掉的 `ISessionTokenCountingService` 导入,在合入上游 `a6ac07d13`(`fix(agent-core-v2): restore loop tool baseline from session journal (#5635)`)之后必须恢复——该笔新增了 `expectedEstimatedCompactionTokensAfter` helper(用 `ctx.get(ISessionTokenCountingService)`)与 `withFooter.get(ISessionTokenCountingService).estimateText(footer)` 调用,符号从"未使用"变成"必须导入";不恢复则四条用例报 `ReferenceError: ISessionTokenCountingService is not defined`(定向测试首跑实测 `/tmp/kimi-targeted-27.log` 第 555-579 行)。处置:恢复该 import 行(紧接 `IAgentToolSelectService` 之后);另三项(`StreamedMessagePart`、`sessionServices`、`overflowOnlyCompactionStrategy`)的删除仍然成立(上游新版里三者仍零使用点)。**这是"清理未用声明"与"上游新增使用点"两类改动叠加的标准形态:清理动作的判据是当时的零使用点,上游一旦引入使用点,清理必须撤回。** 恢复后的验证:该文件 116 用例全过;`pnpm lint` 退出 0(`ratchet: 72 rules frozen at 3010 findings`,该文件条目已删,不再计入)。

---

## 三 已作废条目

本节的条目状态为 `partial-dropped` 或 `superseded`,即部分件作废或已被后续条目重做覆盖。条目正文按台账纪律一律保留,不删不并;作废的是哪几件写在各条「现状」行。原列于旧版第一节正文之中,现集中置于文末,使第二节只留生效条目。

### ECR-2608-008 系统提示词工具表述修改与 AskUserQuestion 禁用

现状：partial-dropped。失效点：`explore-overlay.md` 的两处修订自 ECR-2610-006（2026-10-30）禁用 explore 子代理后失效——该文件不再被注入，ECR 层重打时取上游版。仍生效：两份 `config.toml` 的禁用清单（环境文件）。

1. 动机:系统提示词与子代理覆盖中的部分表述与仓库现实冲突--鼓励并行多工具调用(违反单一调用纪律),指导使用已被全局禁用的 Glob/Grep/TodoList 工具(形成死引导);AskUserQuestion 由用户选择禁用（理由：该工具的问询形态与本线的交互习惯不合）。
2. 改动内容:
   1. `session/agentLifecycle/profile/explore-overlay.md` 两处局部修订:Glob/Grep 死文案改造,删除并行鼓励(system.md 母本的五处同类修改已经用户选择全部撤销--覆盖层在场时母本不进入真实请求,修改属无效维护且徒增合并冲突面);
   2. 生产与隔离两份 `config.toml` 的 `[tools] disabled` 数组为四项:`Grep`/`Glob`/`TodoList`/`AskUserQuestion`(环境文件无提交形态).
3. 力度取舍(登记备查):`AskUserQuestion` 在上游源码共有二十八处文件级提及,本线仅做 schema 层禁用--配置禁用后模型不可见该工具,其余提及成为不可达死文案,不进行源码清除(清除侵入面大且每次上游合并扩大冲突面,收益为零).禁用后逐处不可达性未逐条实证,登记为低优先开放项.
4. 实施提交:`c5f3e8052`(explore-overlay 修订部分);两份 config.toml 禁用清单属环境文件无提交形态.
5. 遗留小瑕疵(登记不处置):explore-overlay.md 第 9 行 strengths 段只读命令列举已含 `grep`,第 15 行 Bash ONLY 行列举仍为五项不含 `grep`,同文件两处清单不同步,待后续批次统一.
6. 状态:partial-dropped(2026-11-13 改判).**仍生效**:两份 config.toml 的 `[tools] disabled` 禁用清单(环境文件,无提交形态)。**已作废**:`explore-overlay.md` 的修订 —— ECR-2610-006 禁用 explore 子代理后该文件不再被注入,2026-11-13 实测 blob 与 `origin/main` 逐字相同(`003f173cc`),定制不保留。SYSTEM.md 三方(固件仓底稿/生产/隔离夹具)2026-09-03 实测 md5 一致(cfe15ae7),夹具同步义务见手册 8.2「~/.kimi-code/SYSTEM.md 与仓库内提示词的组合顺序」(旧引用"手册 9.1 第 3 条"已失效,该节是旧版手册的节号;2026-11-13 当时手册为 0 至 8 章,2026-11-27 重写为一至八章)。
   【2026-10-30 期后注记: ECR-2610-006 禁用 explore 子代理后, 第 2.1 条对 explore-overlay.md 的修订(Glob/Grep 死文案改造, 删除并行鼓励)不再被注入, 成为死维护; 合并时该文件直接取上游版, 本条定制不保留. 】
   【2026-11-13 存活核查注记(定状态为 partial-dropped): 判据来自 `python3 kimicode-ecr-check.py`，「定制存活判据」节对本条给两条判据 —— explore-overlay.md 期望"与上游相同"(实测相同)、`tmp/测试环境/` 那件属 ECR-2608-007 不归本条。第 2.2 条那份 `AskUserQuestion` 环境禁用清单无法从 git 取证(环境文件),按"仍生效"处理并在本行写明。】

### ECR-2608-009 压缩域测试适配到中文化后的行为(原失败豁免清单不再维护)

现状：partial-dropped。失效点：`test/agent/contextMemory/splice-replay.test.ts` 的同类断言适配随上游 `b263e80ff`（2026-11-11）整件删除该文件而失效。仍生效：`fullCompaction.test.ts` 的断言改写与快照基线、`contextTranscript.test.ts` 的适配。

1. 动机:ECR-2608-003 大改使行为语义发生有意变更,`test/agent/fullCompaction/fullCompaction.test.ts` 内十余处显式断言与七份 inline snapshot 快照全部过时;旧约定"九个预期失败不改断言文案，以行号清单为准"的适用前提(仅文案语言之争)已消失,验收判据处于预期内不可用状态.
2. 改动内容(用户已批准,三文件两域适配):快照以更新模式重录为大改后基线(最小残片四件结构:头残片+标记+尾残片+摘要);显式断言逐条改写为新行为正确值(历史列表改为系统标记加摘要形态,特征词断言改为中文笔记特征句,超大待发输入的原文在场检查替换为摘要在场加标记在场双重检查);`contextTranscript` 与 `splice-replay` 两文件的同类断言一并处理.
3. 实施提交:`86b5dd447`(定向测试适配最小残片保留基线).后续 0.41.0 合并期的适配与快照刷新见 ECR-2609-001 第 4 条(loop/tool 快照补重录属同类义务履行).
4. 验证证据出处:压缩域两目录 190 用例全通过(2026-08-27 23:21 实测);后续每次模板/工具描述文本变化后按维护手册 2.8 第 3 步与第 5 步重跑核对(旧写作"手册 4.6 第 3/5 条",该节是旧版手册节号).
5. 冲突面代价登记:触碰上游测试文件三个共约六十行,此后每次合并这三个测试文件都可能产生冲突--这是把"持续维护失败豁免清单"换成"一次性对齐行为"的交换.
6. 当前有效结论（维持登记状态，处置等用户决定）：
   - 恢复公式失步:`recoverFoldedLength` 三个分支全是「从事件字段推计数」的近似公式,与 live 侧 `buildContextCompactionShape` 实际输出条数结构性不同构;分支二并非死代码(legacy 部分压缩事件可达).完全对齐的唯一方向是 reducer 侧改用 buildContextCompactionShape 同源计数--触及上游文件,改动面大,未实施;维持现状无行为错误(计数偏差仅出现在旧式事件与缺字段边缘输入).相关测试覆盖缺失(事件缺 keptHead 的旧记录重放)随之保留.
   - `fullCompaction.test.ts` normalizeInputText 函数(约 :3430)以英文特征串 first-person handoff note 归一化,模板中文化后恒不命中,退化为恒等映射,导致部分 inputs 内联快照嵌入完整中文模板文本(快照体积大,模板再润色时这些快照会再漂移)--清理候选,与 token 数字断言的进一步结构化改造同批判断。【2026-10-15 期后注记:2.1.1 合并后当次核对,该函数仍在(fullCompaction.test.ts:3855-3857),英文归一化串在模板中零命中(grep -c 为 0),恒等映射状态不变,结论维持.】
   - token 计数类断言脆弱面(随系统提示与工具描述文本长度变化)已登记于维护手册 2.8 第 7 步与 3.2 的分类表(旧写作"手册 4.6 第 4 条");ECR-2608-011 已对七处绝对值断言弱化.
   - 源码阅读缺失:fullCompactionService.ts 主流程曾登记无任何会话全文读过,建议在出包替换前检查批次内全文读完(本会话已分段读相关段落,全文覆盖仍待补).
7. 状态:partial-dropped(2026-11-13 改判).**仍生效**:`fullCompaction.test.ts` 的显式断言改写与 inline snapshot 基线、`contextTranscript.test.ts` 的同类断言适配。**已作废**:`splice-replay.test.ts` 的同类断言适配 —— 上游 `b263e80ff` 整件删除该文件(见下方期后注记)。
   【2026-11-13 期后注记(上游删除承载文件): 上游 `b263e80ff`(`refactor(agent-core-v2): port agent loop runtime core (#4630)`, 2026-11-11) 删除了 `packages/agent-core-v2/test/agent/contextMemory/splice-replay.test.ts`(该笔同时整目录删除 `src/human/eventStore/`)。本条第 2 条里"`splice-replay` 两文件的同类断言一并处理"所指的那件随之不再存在,ECR 层重打不做复活。本条其余部分(尤其 `fullCompaction.test.ts` 的断言适配)仍然有效;仅 `splice-replay.test.ts` 这一件按维护手册 4.4 视为 dropped,原因: 上游删除承载文件(`b263e80ff`)。本条状态因此定为 `partial-dropped`(2026-11-13 改判,与状态行一致)。同一笔还删掉了另一件本线定制 `src/human/eventStore/journal.ts`(其 `chain.reverse()` 改 `chain.toReversed()` 未单独立号,清单里记为"随合并提交"),两件的删除登记同见 ECR-2611-004 第 3 条。】

### ECR-2608-010 工具描述文档中文化(第一批,活跃域二十二件)

现状：partial-dropped.失效点三处:`enter-plan-mode.md` 的整份译文随上游 `0325b755d`(2026-10-22,#4247 leave Plan mode to the user)删除该文件而消失;`exit-plan-mode.md` 的译文在 2.4.1 合并 `1d8381a5b`(2026-10-31)被整件取上游版覆盖(2026-11-28 实测 HEAD 该件中文字数 0,blob `39fd397ab` 与 `origin/main` 同值);`skill.md` 不在本笔的改动面(`2d7c20de1` 的 21 件改动清单里没有它,该文件 blob 在 `2d7c20de1^` 与 `2d7c20de1` 同为 `a1a66c8ac`).仍生效:其余十九件的整份中文化,逐件判据见第六章.

1. 动机:AI 会话日常读取的工具行为说明全部为英文,与本线的中文工作语境不一致;描述性散文应转为中文,命令与代码示例按实质判断保留英文原文.
2. 改动范围(二十二个 `.md` 文件):`os/read`/`os/bash`/`edit`/`os/write`/`fetch-url`/`web-search`/`read-media-file`/`agent/agent.md`/task 系四件(list/output/stop/wait)/skill(零字节空文件)/cron 系三件/goal 系四件/plan 系两件(enter/exit).第二批另议:Agent 背景模式变体两件及 `profile-shared.ts` 四段英文散文常量.
3. 翻译纪律:描述性散文转中文;工具名,参数名,命令,schema 键名等以英文为准确的标识保留原文;语义只做等值转换不做顺手改进--发现原文缺陷时登记不擅改.
4. 实施提交:`2d7c20de1`(全部二十二件合为一笔).
5. 原版备份(冲突对照与弃仓保险):全部二十二件已按相对路径结构复制至 `tmp/ai-sessions/工具描述英文原版备份/`.
6. 状态:partial-dropped(2026-11-28 改判).**仍生效**:其余十九件工具描述的中文版(判据见第六章,该编号在判据表里 19 行).**已作废三件**:`enter-plan-mode.md` 的整份译文(上游 `0325b755d` 删除该文件,2026-11-28 实测 `git cat-file -e HEAD:<该路径>` 退出码 128);`exit-plan-mode.md` 的译文(2.4.1 合并 `1d8381a5b` 整件取上游版,2026-11-28 实测中文字数 0,blob `39fd397ab` 与上游同值);`skill.md`(第 2 条把它列为「零字节空文件」,但 `2d7c20de1` 的改动清单 21 件里没有它,该文件在 `2d7c20de1^` 与 `2d7c20de1` 同为 blob `a1a66c8ac`,既不是本笔改动对象,也不是零字节文件;2026-11-28 实测 HEAD 与上游同为 blob `336a62857`).

### ECR-2608-011 测试域失败清零批处理(路径解码,断言适配与 token 断言弱化)

现状：partial-dropped.失效点四处:`test/os/backends/node-local/tools/bash.test.ts` 的中文断言在 2.4.1 合并 `1d8381a5b`(2026-10-31)被整体取上游版覆盖;`explore-overlay.md` 补 `grep` 随 ECR-2610-006 失效;`stubs.ts` 的 `fileURLToPath` 路径解码随上游 `1e1ceb608`(2026-11-26)整件改写而消失;第 2.3 条的 `loop.test.ts` 内联快照同步已不在(2026-11-28 实测 HEAD 与 `origin/main` 同为 blob `4476c2edc`,该件 HEAD 侧无本线差异;同条第 2.3 条的 `plan.test.ts` 与 `tool.test.ts` 仍与上游不同——HEAD `2bc3066f7` / 上游 `3966cea27`,HEAD `b31439307` / 上游 `439ae9407`).仍生效:`fullCompaction.test.ts` 的 token 断言弱化,两处口语词清理(`agent.md` 的「死负担」→「反而成为负担」,`cron-create.md` 的「拿不准」→「不确定」);另两处口语词清理已不在——`task-output.md` 的「直接等待」与 `bash.md` 的「不确定」在 ECR-2610-008 工具描述瘦身(`ecd9c578b`,2026-10-30)随整段重写被删,2026-11-28 实测两串在 HEAD 均零命中.

1. 动机:全量测试面首次暴露的失败全部处置--mcpCore/workspaceMcp/mcpManagement 共 46 处失败,根因是测试夹具路径经 `new URL(..., import.meta.url).pathname` 被 URL 编码(仓库绝对路径含空格时返回含 `%20` 的字符串,按字面打开必然 ENOENT;官方 CI 的 checkout 路径无空格,缺陷官方不可见);bash.test.ts 2 处失败为官方英文断言与 ECR-2608-010 中文化后的工具描述失配;fullCompaction.test.ts 的 token 绝对值断言随工具描述文本润色反复变化,用户 2026-08-30 选择采用结构弱化。
2. 改动内容:
   1. `test/mcpCore/stubs.ts` 八处夹具路径由 `new URL(...).pathname` 改为 `fileURLToPath(new URL(...))`(node:url 标准解码);
   2. `test/os/backends/node-local/tools/bash.test.ts` 断言特征串由英文改为中文(`Commands available`→`**可用命令:**` 等),用例名保持英文;
   3. `test/agent/loop/loop.test.ts`,`test/features/plan/plan.test.ts`,`test/tool/tool.test.ts` 三件内联快照随工具描述文本变化同步(含 toolsHash);
   4. `test/agent/fullCompaction/fullCompaction.test.ts` 七处 token 绝对值断言(`tokens_before`/`tokens_after`/`token_count`)弱化为 `expect.any(Number)`--断言意图为字段在场与类型正确,绝对值与实现文本耦合,变化不含机制信息;`input_tokens`/`output_tokens` 等 mock 注入固定值保持精确断言;
   5. 工具描述四处边缘口语词清理(05 命名纪律):`agent.md`「死负担」→「反而成为负担」;`task-output.md`「坐等」→「等待」,「干等」→「直接等待」;`cron-create.md` 与 `bash.md`「拿不准」→「不确定」;
   6. `session/agentLifecycle/profile/explore-overlay.md` 第 15 行 Bash 只读列举补 `grep`(ECR-2608-008 登记的同文件两处清单不同步瑕疵处置).
3. 关联现象登记(-u 模式 filter 行为,根因已查清并实测验证):vitest 4.1.4 的 update 选项定义带可选参数(`argument: "[type]"`),`-u` 会把紧随其后的第一个 token 当作自己的可选值--正确形态为 `vitest run <filters...> -u`(`-u` 置后)或长选项 `--update=false`(等号传值不把它当作可选值),已写入维护手册 2.8 第 5 步(旧写作"手册 4.6 第 5 条").
4. 实施提交:`61ecdefe5`(主体六件:stubs 路径解码,bash 中文断言,loop/plan/tool 快照,fullCompaction token 弱化),`1bb48d37f`(口语词清理四件与 explore-overlay 补 grep).
5. 验证证据出处(2026-08-30 当次 vitest 输出):mcpCore 全域 141 用例零失败(原 34 失败);workspaceMcp+mcpManagement 103 用例零失败(原 12 失败);bash.test.ts 53 用例零失败(原 2 失败);压缩域定向测试 190 用例零失败;loop/plan/tool 187 用例零失败;全量 344 文件回归另记.
6. 状态:partial-dropped(2026-11-13 改判;第 2.5 条口语词件数与第 2.3 条 loop.test.ts 2026-11-28 订正).**仍生效**:`fullCompaction.test.ts` 的 token 绝对值弱化;`plan.test.ts` 与 `tool.test.ts` 两件内联快照(2026-11-28 实测 HEAD 与 `origin/main` 不同,blob 分别为 HEAD `2bc3066f7` / 上游 `3966cea27` 与 HEAD `b31439307` / 上游 `439ae9407`);工具描述两处口语词清理(`agent.md` 的「死负担」→「反而成为负担」,`cron-create.md` 的「拿不准」→「不确定」,2026-11-28 实测两串在 HEAD 各命中 1 次).**已作废四件**:第 2.2 条 `bash.test.ts` 中文断言(被 2.4.1 合并 `1d8381a5b` 整体取上游版覆盖;2026-11-13 实测 `**可用命令:**` 零命中),第 2.6 条 `explore-overlay.md` 补 `grep`(随 ECR-2610-006 禁用 explore 子代理成为死维护,同 ECR-2608-008),第 2.1 条 `stubs.ts` 的 `fileURLToPath` 路径解码(上游 `1e1ceb608` 整件改写该文件并迁走八份夹具,载体消失;2026-11-26 实测该文件 `fileURLToPath` 与 `node:url` 均零命中),第 2.3 条 `loop.test.ts` 内联快照同步(2026-11-28 实测 HEAD 与 `origin/main` 同为 blob `4476c2edc`,该件无本线差异).**第 2.5 条口语词清理原写「四处」,2026-11-28 实测只剩两处**:`task-output.md` 的「直接等待」与 `bash.md` 的「不确定」在 ECR-2610-008 工具描述瘦身(`ecd9c578b`,2026-10-30)的整段重写里被删(`git show 1bb48d37f:<该件>` 两串各 1 次,`git show ecd9c578b:<该件>` 与本轮 HEAD 均 0 次).
   第 3 条里的「手册 4.6 第 5 条」已于 2026-11-13 改为 3.7 第 5 点(快照重录;2026-11-27 手册重写后对应 2.8 第 5 步)。
   【2026-10-30 期后注记: 第 2.6 条 explore-overlay.md 补 grep 修订随 ECR-2610-006 explore 禁用成为死维护, 合并取上游版(见 2608-008 注记); 第 2.3 条 loop/plan/tool 三件内联快照随 ECR-2610-008 工具描述瘦身将再次漂移(toolsHash 必变), 重录留合并期. 】
   【2026-11-10 期后注记(存活复核, 两条实测订正):
   (1) 第 2.2 条 bash.test.ts 中文断言已丢失. 该断言由本笔加在 4 行(`**可用命令：**`、`后台任务面板`、`**安全与防护准则：**`、`**效率准则：**`; 61ecdefe5 版本该文件中文字符 21 个), 被合并提交 1d8381a5b 整体取成上游版而删除(判据: `git diff 1d8381a5b^1 1d8381a5b -- test/os/backends/node-local/tools/bash.test.ts` 的删除行含这 4 行, 新增行中文 0; 该次合并相对 `1d8381a5b^2` 的该文件 diff 为空). 当前工作区该文件 2019 行, 中文字符 0, head 与 origin/main 同 blob `e7bcdd9fd`. 原记录"该底线项从未存在"的提法不成立——它存在过, 2026-08-30 至 2026-10-31 在位, 在 2.4.1 合并被覆盖. 是否重做需用户裁决(上游该文件已被 #4062 大改 145 行, 重做的冲突面比 2026-08 时更大).
   (2) 第 2.1 条"八处夹具路径"的口径正确, 不是九处. 当前 `test/mcpCore/stubs.ts` 336 行中, `fileURLToPath` 出现在 9 行: 第 4 行 import 一行, 第 25/26/27/30/33/36/39/42 行共 8 处夹具路径调用点(第 27/30/33/36/39/42 行是多行形态, 函数名在首行). 原清单写"八处"指夹具路径数, 正确; 若按"含该标识符的行数"口径才是 9. 两处 `url.pathname` 残留（第 275、291 行）是 HTTP 请求路径比较（`url.pathname === '/mcp'`）, 与本条的 URL 编码缺陷无关, 不属于遗漏. 】

### ECR-2610-005 渲染面 AskUserQuestion 死引用清理

现状：superseded。承接：ECR-2611-002（实施提交 `37a52ec95`）。失效点：本条 13 件清理在2.4.1 合并 `1d8381a5b` 被 9 件覆盖，重做已完成，本条只作来龙去脉保留。

1. 动机:AskUserQuestion 已由 config `[tools]` disabled 禁用(模型不可见),但其工具名仍出现在渲染面文本中--EnterPlanMode/ExitPlanMode/WaitFor/TaskOutput 工具描述,plan 系与权限模式 reminder,tower reminder 逐字可见于会话渲染面,模型读到会试图调用不可见工具,形成死引导.用户 2026-10-15 选择清理；禁用动机即该工具不好用,替代语义为需要用户澄清时在回复文本中直接提问.
2. 改动内容:13 个 md 共 24 处替换(工具描述四件 enter-plan-mode/exit-plan-mode/task-wait/task-output,plan 系 reminder 六件,permission-mode-auto-enter-reminder,tower-mode-full-reminder,human/tool/wait-for.md),替换原则=语义等值去工具名.不处理两类(登记边界):skill 正文五件(write-goal 用户豁免,其余同理非常规渲染面);代码层六件(工具本体 ask-user-question,权限策略 auto-mode-ask-user-question-deny 等,profiles.ts 白名单--保留供将来解禁).
3. 实施提交:`c052310c6`(fix: 渲染面 AskUserQuestion 死引用清理,13 md + 3 测试快照共 16 文件).
4. 验证证据出处(2026-10-15 当次):改后 13 文件 grep AskUserQuestion 残留全部为 0;loop/plan/tool 三目录内联快照重录 6 处(`-u` 置 filter 后),非更新复跑 15 文件 358 用例零失败;plan.test.ts 110 行 diff 与 loop.test.ts diff 人工核对--仅 toolsHash 成对变化与 token 计数变化（描述文本缩短）,systemPromptHash 未变,无计划外内容.
5. 状态:superseded(2026-11-13 改判).**重做动作已由 ECR-2611-002 完成,实施提交 `37a52ec95`;本条原实施 hash 保留 `c052310c6`。**逐件终态(2026-11-13 用 `kimicode-ecr-check.py` 复核)**:7 件重做的文件 `AskUserQuestion` 零命中,清理在位;`exit-plan-mode.md` 与 `wait-for.md` 两件被上游整体重写后已不含该工具名;`enter-plan-mode.md` 被上游删除;`task-output.md` 与 `task-wait.md` 在位(本线中文版);`tower-mode-full-reminder.md` 在位(合并结果)。**本条不再是"待重做"状态**:重做已完成,本条只作为这次清理的来龙去脉保留。
   注:2026-10-30 期后注记里的「手册 10.2」是旧版手册节号,2026-11-27 手册重写后对应 2.5(处置冲突件);该行内容按原文保留,读到时按 2.5 理解。
   【2026-10-30 期后注记: 上游本次区间将 enter-plan-mode 工具整体删除(三文件 119 行, #4247 leave Plan mode to the user), 本条实施点 enter-plan-mode.md 随之消失; 合并后该文件不存在, 其定制无需保留; exit-plan-mode.md, task-wait.md, task-output.md 仍在且被上游瘦身改动, 合并时按预期内冲突处置(处置程序见维护手册 3.4).】
   【2026-11-10 期后注记(清理存活复核): 逐件比对 HEAD 与 origin/main 的 blob(命令 `git rev-parse HEAD:<文件>` 与 `git rev-parse origin/main:<文件>`), 本条 13 件实施点的清理当前 0 件在位. 9 件被合并提交 1d8381a5b(2.4.1 合并, 2026-10-31)整体取成上游版: permission-mode-auto-enter-reminder.md(残留 1), plan-mode-full-reminder.md(4), plan-mode-inline-full-reminder.md(3), plan-mode-inline-reentry-reminder.md(2), plan-mode-inline-sparse-reminder.md(2), plan-mode-reentry-reminder.md(2), plan-mode-sparse-reminder.md(2), exit-plan-mode.md(0), wait-for.md(0). 括号内为当次工作区 AskUserQuestion 命中数, 实测命令 `grep -c`. 另 3 件本线另有版本(task-output.md 与 task-wait.md 中文版, tower-mode-full-reminder.md 合并结果), 1 件已删除(enter-plan-mode.md). 判据补充: `git diff 1d8381a5b^1 1d8381a5b -- <文件>` 的删除行里含该文件的中文版内容, 说明覆盖发生在该次合并; 该次合并相对 second-parent 的 diff 对这些文件为空, 即合并结果与上游侧逐字相同. 复核口径更正一条: c052310c6 当时对这些文件删掉的 AskUserQuestion 处数, 从该笔 diff 的 `-` 行统计为 exit-plan-mode.md 4 处, wait-for.md 1 处(不是各 2 处); 两件当前都是 0 处, 因上游 #4247 与 human 层重构已重写这两件, 提法本身不再出现.
   处置结论: 本条所列清理要重做. 重做面按当前工作区实测为 7 件(不是 9 件): 上游已把 exit-plan-mode.md 与 wait-for.md 整体重写, 这两件当前 0 处 AskUserQuestion, 本线无需再动; 其余 7 件仍需以当前上游版为底改写, 逐件残留处数为 permission-mode-auto-enter-reminder.md 1 处, plan-mode-full-reminder.md 4 处, plan-mode-inline-full-reminder.md 3 处, plan-mode-inline-reentry-reminder.md 2 处, plan-mode-inline-sparse-reminder.md 2 处, plan-mode-reentry-reminder.md 2 处, plan-mode-sparse-reminder.md 2 处. 改完按维护手册 3.7 第 5 点重录 loop/plan/tool 三件内联快照(工具描述文本变化使 toolsHash 与 token 计数漂移;旧写作"手册 4.6 第 5 条"). 重做属新的实施动作, 按当时维护手册的规则立新编号, 不沿用本条 done 状态(该重做后来由 ECR-2611-002 承担). 】
   【2026-11-10 期后注记(重做完成): 需要重做的 7 个文件已按 ECR-2611-002 实施完成(实施提交 `37a52ec95`)。7 个文件 grep AskUserQuestion 命中数全部为 0。plan.test.ts 与 tool.test.ts 里写死的期望文本更新 5 处。用不更新快照的模式重跑 10 个文件 339 个用例,全部通过。本条状态按当时维护手册的规则重新判定为 done(2026-11-13 因重做已由 ECR-2611-002 完成,状态改判为 superseded,见上方状态行)。13 个文件的最终状态:7 个重做的文件清理已生效;3 个本线版本的文件清理还在(task-output.md、task-wait.md、tower-mode-full-reminder.md);2 个文件被上游重写后已不含这个工具名(exit-plan-mode.md、wait-for.md,不用再动);1 个文件被上游删除(enter-plan-mode.md)。】

### ECR-2610-007 plan 域全会话禁用(子代理类型与 Plan 模式工具)

现状：partial-dropped.失效点两处:`exit-plan-mode.md` 的三句改写(第 6/19/20 行旧 auto 自动退出语义改为所有模式人审)在 2.4.1 合并 `1d8381a5b`(2026-10-31)被整件取上游版覆盖(2026-11-28 实测 `f7bb984cb` 版本该件 blob `65a2a0f1b`,中文 539 字,HEAD 版本 blob `39fd397ab`,中文 0 字,且 HEAD 与 `origin/main` 同值);`permission-mode-auto-enter-reminder.md` 第 4 行的改写被上游 `a2afdbc7d` 的同义句取代(`f7bb984cb` 版本里的 `Plan mode is the exception: ExitPlanMode still waits for the user to review the plan.` 已在 `1d8381a5b^2` 上游侧出现,2026-11-28 实测该件 HEAD 与 `origin/main` 的差异只剩一行 `Do NOT call AskUserQuestion` → `Do NOT ask the user questions`,即 ECR-2611-002 的改写,不再是本条那处语义改写).仍生效:`profiles.ts` 主 agent 的 `subagents: ['coder']`,以及生产 config.toml 的十一项禁用清单(环境文件).

1. 动机:用户 2026-10-30 选择全会话禁用 plan（原话："plan 直接全会话禁用"，原文如此）。本线不用 plan 子代理(其提示词未修订)也不用 Plan 模式(工作方式不依赖计划模式),禁用消除模型侧的调用入口与死引导;用户并要求核对 config 禁用现状(当次实测:改动前九项不含 plan 系).
2. 改动内容:(1) profiles.ts 主 agent 的 `subagents` 数组由 ['coder', 'plan'] 改为 ['coder'](与 ECR-2610-006 同机制:描述层过滤加派发校验同源);(2) 生产 config.toml 的 [tools] disabled 由九项增补为十一项(加 EnterPlanMode 与 ExitPlanMode;环境文件无提交形态,脚本 kc-config-disable-plan-tools.py 原子改行,不触碰凭证内容).
3. 边界登记:plan 模式 reminder 七件与 plan 相关工具描述无需改动(入口已禁,不再注入);上游已删 enter-plan-mode 工具(#4247),合并后该差异自动消解;若将来需要 Plan 模式,解禁顺序为 config 两项加 profiles.ts 一行.
4. 实施提交:profiles.ts 与 plan 域行为反转两件随 f7bb984cb(2026-10-30, 与 2610-006 合笔);config.toml 为环境文件无提交.
5. 验证证据出处:config disabled 行当次 grep 确认十一项(548 行);profiles.ts 第 94 行当次读回 subagents: ['coder'].
6. 状态:partial-dropped(2026-11-28 改判).**仍生效**:`profiles.ts` 主 agent 的 `subagents: ['coder']`(2026-11-28 实测该串命中 1 次,`['coder', 'plan']` 零命中),以及生产 config.toml 的十一项禁用清单(环境文件).**已作废两件**:`exit-plan-mode.md` 的三句改写(2.4.1 合并 `1d8381a5b` 整件取上游版,2026-11-28 实测 `f7bb984cb` 版本 blob `65a2a0f1b`,中文 539 字,HEAD blob `39fd397ab`,中文 0 字,与 `origin/main` 同值);`permission-mode-auto-enter-reminder.md` 第 4 行改写(上游 `a2afdbc7d` 已写入同义句,2026-11-28 实测该件 HEAD 与上游差异只剩 ECR-2611-002 那一行改写).
   【2026-10-30 期后注记(行为反转跟进): 上游 f28c51c01..a2afdbc7d 将 auto 权限模式下 ExitPlanMode 的行为从自动批准反转为一律人审(permission-mode-auto-enter-reminder.md 新句 "Plan mode is the exception: ExitPlanMode still waits for the user to review the plan"; exit-plan-mode.md 整体重写含 "The user reviews it before plan mode ends, in every permission mode", 2026-10-30 当次 git diff f28c51c01..a2afdbc7d 核对). 用户裁决行为反转必须跟: 本线 exit-plan-mode.md 三句改写(第 6/19/20 行旧 auto 自动退出语义改为所有模式人审)加 permission-mode-auto-enter-reminder.md 第 4 行改写, 2026-10-30 实施并读回(提交 f7bb984cb). 澄清: 第 3 条"plan 相关工具描述无需改动"仅指无需为死维护做内容适配, 行为反转跟进属用户独立指示; permission-mode-auto-enter-reminder.md 属 auto 权限模式注入面(与 Plan 工具禁用无关), 其改动为真实生效面, exit-plan-mode.md 改动消除合并时旧语义复活面. plan reminder 七件当次 grep 清点无 auto 自动批准语义, 无需改动. 上游重写引入的五节计划结构(Context/Approach/Key changes/Verification/Assumptions)与 Questions 自行解决指引属语义增量, 是否吸收待用户裁决. 】

### ECR-2611-003 定制面压成单一历史 ECR 层并把基底换到 2.5.3

现状：partial-dropped.失效点:第 2.4 条里拒绝上游 `11d9fda8e` 这处决定已被用户 2026-11-13 的选择推翻,五件里有四件已与上游逐字相同——`changeNotifierService.ts`(HEAD 与 `origin/main` 同为 blob `b832e5bdb`),`changeNotifier.test.ts`(同为 `a33460b9b`),`agentFile.test.ts`(同为 `d9e9cf8c1`),`systemFile.test.ts`(同为 `41bfe57c6`),2026-11-28 实测.仍生效:新历史形态,48 件原样复制,三件手工适配(`package.json` 版本行现为 `2.8.1-custom`,`profile-shared.ts` 与 `origin/main` 不同,`binding.test.ts` 与 `origin/main` 不同——2026-11-28 实测 blob 分别为 HEAD `bffafc4b9` / 上游 `ae80ee449`,HEAD `06a5af0e3` / 上游 `347e72d8`).

1. 动机:此前每一轮上游同步都产生一笔合并提交,合并提交里同时装着"官方这一轮的全部改动"和"我们的定制在新版本上重算出来的差异"。后果是:打开任何一件定制文件看历史,最后一条永远是 `Merge origin/main ...`,看不出我们改了什么。2026-11-11 实测,旧分支 53 件定制里 38 件的最后改动落在合并提交上。用户 2026-11-11 选择更换历史形态：废弃旧 `main`，重开纯净 `main` 与本条定制线；每轮同步时合并取纯上游树，再把定制以「历史 ECR 合集一笔 + 新 ECR 各一笔」重打进去。这一形态的代价是单笔提交里看不出逐件来历，补偿手段是台账承担该查询（原话："因为你有一个ECR历史清单,那我们就知道塞进去了什么"，原文如此）。

2. 改动内容(新旧基底之间逐件处置):
   1. 旧分支两笔改名归档:`main` → `archive/main-20261031`,`rz-custom` → `archive/rz-custom-merge-20261111`。旧历史完整保留,不删。
   2. 新建 `main` = `origin/main`（`7490d07d3`,版本 2.5.3）；新建 `rz-custom` 从同一提交产生。
   3. 从旧 HEAD 原样搬 48 件(上游本轮 20 笔没碰过的定制文件);逐件 blob 比对,不一致 0 件。
   4. 从合并基点 `1eb3c537e` 取 5 件,完整拒绝上游 `11d9fda8e`（skill 目录可见性）的行为。这 5 件是 `changeNotifierService.ts` 与 4 个测试文件(`changeNotifier.test.ts`、`profile-shared.test.ts`、`agentFile.test.ts`、`systemFile.test.ts`)。理由是用户此前选择"拒绝该处、保留本线旧行为",而只拒一半(系统提示不注入清单但变更提醒照发)会造出行为不一致。
   5. 三件手工适配:`package.json` 版本取 `2.5.3-custom`;`profile-shared.ts` 以上游版为底换三段中文散文、删上游新增的 `SKILLS_SECTION_INACTIVE_PROSE`、`skills` 取值改回 `skillActive ? (...) : ''`;`binding.test.ts` 以上游版为底把四处改回本线形态(两处子代理清单断言、一处用例名、一处 `not.toContain` 断言)。
   6. `packages/kap-server/src/routes/messages.ts` 不需要复制:本线的改名与上游逐字相同,上游只多做了一处删 `err.stack` 的改动,直接取上游版。
   7. 两份本线文档:手册取工作区重写版(680 行),清单为新增(235 行)。
   8. worktree 布局:主目录检出 `rz-custom`,新目录 `kimi-code-main` 检出 `main`。

3. 权衡记录:不做这一步的代价是"每轮都要在一堆上游合并提交里找我们的改动"。做这一步的代价是旧分支的 44 笔自有提交不再出现在新分支历史里,追溯要走 `archive/rz-custom-merge-20261111`。选择做的理由：用户明确要求避免「现在简单、将来复杂」的形态，而保持 merge 现状正属这一类（原话："别搞现在简单未来复杂的东西"，原文如此）。

4. 实施提交: `f8a7cc771`(feat: 定制面压成单一历史 ECR 层并把基底换到 2.5.3(ECR-2611-003), 58 文件 +3774/-664)。

5. 验证证据出处:
   - 逐件自证:48 件与旧 HEAD 的 blob 逐字节相同、5 件与 `1eb3c537e` 逐字节相同、3 件手工适配件与旧 HEAD `git diff` 为空。脚本 `/tmp/20261111-批量取文件.py`、`/tmp/20261111-新分支与旧HEAD逐件比对.py`,输出 55 件相同、2 件预期内差异(`package.json` 与手册)、1 件新增(清单)。
   - `pnpm install --frozen-lockfile` 退出码 0(日志 `/tmp/20261111-pnpm-install.log`)。
   - `pnpm -C packages/agent-core-v2 run typecheck` 退出码 0(日志 `/tmp/20261111-typecheck-重组后.log`)。
   - `pnpm build` 退出码 0,末段 `Web assets OK: ... (639 entries)`(日志 `/tmp/20261111-build-重组后.log`);`pnpm -C apps/kimi-code run smoke` 末行 `Bundle smoke passed`(日志 `/tmp/20261111-smoke-重组后.log`)。
   - `pnpm build` 的 dts 副作用 46 件已复制到 `tmp/构建残留-dts-20261111-重组后/` 并逐件校验 sha256 一致。
   - 定向测试:压缩域 9 文件 237 用例全过(日志 `/tmp/20261111-定向测试-压缩域.log`);其余 8 目录 36 文件 884 用例,3 失败全在 `mcpCore/oauth/service.test.ts`(日志 `/tmp/20261111-定向测试-其余面.log`)。
   - 全量回归:390 文件 8089 用例,5 失败全部属已登记的两类本机环境差异(`tower/store.test.ts` locale 差异 1 条 + `oauth/service.test.ts` 超时 4 条),本线定制相关测试零失败(日志 `/tmp/20261111-全量回归-重组后.log`,8836 行;失败行号 8759、8779、8792、8805、8818)。
   - oauth 超时与定制无关的三组对照:本线同跑 3 个失败、本线单跑 3 个、纯上游 `main` 单跑 2 个;该测试文件 blob 在本线 HEAD 与 `origin/main` 完全相同(`1b9284984`)。手册 3.4 第 3 条已登记。
   - 提交后实测(`f8a7cc771` 提交时):`git rev-list --count origin/main..HEAD` 为 1;`git diff --name-only origin/main..HEAD` 为 58 行;`git status --short` 零输出;HEAD 树 `2b13b820b` 与 `origin/main` 树 `834c4938f` 不同。随后另有两笔文档提交(`1cb363133` 台账回填、`b47bff63d` 演进图补记),当前 HEAD 为 `b47bff63d`,本线提交共 3 笔、合并提交 0 笔、定制面 58 件。

6. 状态: partial-dropped(2026-11-28 改判,依据见下).**2026-11-13 期后注记(第 4 条那处拒绝已被用户选择推翻)**: 本条把 5 件按"拒绝上游 `11d9fda8e`"搬回本线(见第 2.4 条),其中 `changeNotifierService.ts`,`changeNotifier.test.ts`,`agentFile.test.ts`,`systemFile.test.ts` 四件在 2026-11-13 由 ECR-2611-005 交回上游(实测 blob 与 `origin/main` 逐字相同);`profile-shared.test.ts` 因本线中文 `SKILLS_SECTION_INACTIVE_PROSE` 保留而仍属定制.**本条的"拒绝"决定不再有效**,历史记录保留(它记的是当时那一轮为什么这么搬).**2026-11-28 改判为 partial-dropped**:第 2.4 条的 5 件里 4 件已与上游逐字相同(`changeNotifierService.ts` HEAD 与 `origin/main` 同为 blob `b832e5bdb`,`changeNotifier.test.ts` 同为 `a33460b9b`,`agentFile.test.ts` 同为 `d9e9cf8c1`,`systemFile.test.ts` 同为 `41bfe57c6`,2026-11-28 实测四条 `git rev-parse <rev>:<路径>` 两方同值);这 5 件里剩下的一件 `profile-shared.test.ts` 与 `origin/main` 不同(HEAD `e9c9d775e` / 上游 `7b65e0585`),且按 ECR-2611-005 第 2.1 条保留 `SKILLS_SECTION_INACTIVE_PROSE` 中文版,仍属本条搬入的定制.**不是整条 `reverted`**:新历史形态,48 件原样复制,三件手工适配仍在生效(第 2.5 条三件 2026-11-28 实测都与 `origin/main` 不同:`package.json` 版本行 `2.8.1-custom`,`profile-shared.ts` HEAD `bffafc4b9` vs 上游 `ae80ee449`,`binding.test.ts` HEAD `06a5af0e3` vs 上游 `347e72d8`).

7. 期后注记:
   - 2026-11-11 03:22 全量回归完成, 结果见第 5 条最后三项。当时未出包, 也未在实机替换现役程序。
   - 2026-11-11 04:05 出包完成。出包前按 `git fetch origin` 核实 `origin/main` 未前进(`7490d07d3`, `git rev-list --count HEAD..origin/main` 为 0), 因此本轮没有上游提交可合并, 也未执行空合并。产物 `apps/kimi-code/dist-native/artifacts/kimi-code-linux-x64.zip`, 64716569 字节, sha256 `f15661e305f376f9dbfb05f947753e2ec2b5d12f998827b45cd108064f4b9ea7`, 解包后 `--version` 输出 `2.5.3-custom`, 时效复验 4577 个跟踪文件里 0 件晚于产物。日志 `/tmp/20261111-出包-01-build-native-sea.log`(65 行)、`/tmp/20261111-出包-02-native-smoke.log`(7 行)、`/tmp/20261111-出包-03-package-native.log`(6 行)、`/tmp/20261111-出包-05-时效复验.txt`。过程记录 `tmp/ai-sessions/20261111-05-合并与出包记录.md`。未替换现役程序(只能用户亲手做)。

---

## 四 暂缓登记事项与说明

1. 仓库根备份脚本 `kimicode-backup-repo.sh`(实施提交 `bea36cf9f`,2026-08-28 04:37 历史整理后身份,与 .gitignore 凭证目录排除合为一笔;可执行位修复随 `ade1d058b`):是否入册取决于登记口径--严格口径(仅登记对官方代码的修改)则不入册,归工程基建资产清单管理;宽口径参照固件仓 0601 对本地工具建条的先例则应入册.当前本线正式定义取严格口径(即本句前半的分号两侧所述),故暂不入正表,留档于此等待用户确定口径归属。【2026-11-27 说明(只追加、不改上文): 本句原写的「该口径定义在手册第二章开头」两处实测都不成立——现行手册第二章是「一轮上游同步的完整流程」, 备份版手册第 2 章是「更新阻断」, 两者都没有口径定义段;该口径的定义只在本句前半与台账全表的用法里, 故删去那半句指向。】
2. 上游合并带入的全部提交(含 `.changeset/*.md` 十四个发布说明文件,两份压缩域测试文件的历次官方修改等)不属于本线定制,不入本台账;鉴别方法=提交作者为官方贡献者或标注 PR 号(2026-08-27 抽样核验通过).

---

## 五 本台账自身的维护纪律

1. 正文七字段写最终正确节点:状态直接写最终值(见文件头的状态取值表,不留"待提交"等中间态),实施提交写链上有效 hash;历史过程由 git 记录承载,不以追加记载堆砌演变叙述;确需记录的期后事实以日期标注追加,同时把正文节点更新为最新值,不保留已失效表述.
2. 编号一经分配永不改写;作废条目注明承接去向.
3. **每次上游合并后跑一次存在核查**:`python3 kimicode-ecr-check.py`。它按本节「定制存在判据」那张表逐条核对,退出码非 0 就说明有条目的状态与实际不符。
   判为作废时按形态改状态:上游删除承载文件 → `dropped`(见维护手册 4.4);部分件作废、剩余件仍生效 → `partial-dropped`,在状态行写明哪几件作废;本线主动交回上游 → `reverted`;被后续条目重做覆盖 → `superseded`,写明承接编号。
   **本条改自旧版"按维护手册第 4.5 节做存在核查"**:第 4.5 节是旧版手册(0 至 10 章)的节号,现行手册没有这一节,那个程序也就不存在了。现在程序由 `kimicode-ecr-check.py` 承担,判据表在本节第 6 条之后。
4. 发现未登记的实施行为时按 ECR-2608-007 先例即刻补号登记,补登时必须写明发现渠道(本轮为定制面反向核对).
5. 条目细节引用第三方文档时须附相对路径,不得只给笼统出处.
6. 引用维护手册的节号前先确认该节存在。2026-11-25 复查实测:本台账里所有形如「手册 X.Y」与「手册第 N 章」的引用共 76 处,**63 处指向现行手册真实存在的节,另 13 处全部落在「旧写作……」附注或注解性举例里**——没有一处活引用指向不存在的节号。13 处「旧写作」附注的写法是"改成现行节号 + 括号里保留旧号",按设计保留,不是缺陷。**因此本条此前的「28 处」表述已过期**(那是 2026-11-13 当时的计数,此后已逐条改完)。新写引用一律用现行节号;读到旧引用按特征词到现行手册里重新定位,不按数字硬找。

   **维护动作的位置**:判据表的每一处改动(改路径、改判据形态、加行、删行),除在第六章判据表后注记段说明外,还要在第七章「历史注记」末尾追加一段(格式见维护手册 2.10)。依据是 2026-11-26 第 20 轮的存量缺失——那一轮的两次改路径与一次改判据方向只写在第六章末段,历史注记里没有记录,查"这一行为什么改过"要翻正文。该缺失当时已补记；后历史注记由文件头整体移入第七章，位置表述据此更新。

   **还有一类更隐蔽的情况,数字对得上但语义不对**:ECR-2608-006 的两条 2026-11-10 期后注记里写着「手册 4.5 第 3 条」与「手册 4.2 的权限监控点」——2026-11-27 重写后的手册 4.5 是「本线定制打破上游测试」、4.2 是「审批边界」,同样与权限判据无关。按台账维护纪律第 1 条,期后注记是历史原文,不改写;但读到时必须按**旧版手册**理解(旧版 4.5 讲权限判据、4.2 讲权限监控点),不要按数字到现行手册里找。**判据是:期后注记里的节号,即使数字与现行某节重合,一律按旧版理解。**
7. **`/tmp` 路径只作辅助指针,不作唯一证据**。本文件里的 `/tmp` 路径共有 89 行,其中 86 行同时写了结论、数字或退出码(路径只是"原始输出在哪"的补充),3 行只有路径。**`/tmp` 在本机是 ext4 上的普通目录,由 `/usr/lib/tmpfiles.d/tmp.conf` 的 `D /tmp 1777 root root 30d` 每 30 天清理一次**——路径有保质期,与本台账的永久性不匹配。所以:证据的主体必须是可重跑的命令加通过标准;`/tmp` 路径可以留,但引用的结论不得依赖该路径是否仍在。新写条目时按此执行。

8. **「用户裁决」一词只用于真正的技术裁定，其余写「用户选择」或「用户决定」**。判据：该决定有没有可复现依据（实测、命令输出、semver 比较、契约、行号）。
   - 有依据、且否定会引出可验证后果的，写「用户批准」或「用户确定」，并把依据写在同一句或紧邻句；
   - 没有依据、属使用习惯或个人偏好的，写「用户选择」，不写裁决；
   - 尚未发生的，写「待用户决定」，不写待裁决；
   - 执行者自己做的逐件处置，写「逐件处置」或「冲突处置」，不写裁决。
   依据：用户本人 2026-11-26 指出，本线很多「裁决」实际只是使用习惯上的选择，用「裁决」会把它抬成技术结论；同时用户也指出用户本人不是专业开发，早期之外的记录多已记不清，因此任何抬高的措辞都必须有当次依据支撑，否则按选择记录。

---

## 六 定制存在判据

`python3 kimicode-ecr-check.py` 的唯一数据源。每条 ECR 至少一行,写清"这条定制现在还在不在、怎么判"。判据形态**七种**,写在表格第 4 列(下面列的条数与脚本头注释的清单一致):

- `至少 N 处`:特征串在 HEAD 里出现 >= N 次
- `恰好 N 处`:特征串在 HEAD 里出现正好 N 次
- `零处`:特征串在 HEAD 里零命中(用于"清理类"定制)
- `中文至少 N 字`:HEAD 里该文件的中文汉字 >= N 个(用于"整份中文化"类,不依赖某一句具体措辞)
- `路径不存在`:HEAD 里没有这个路径(上游整件删除)
- `与上游相同`:HEAD 的 blob 与 `origin/main` 相同(本线把定制交回上游,或上游吸收了同样的改动)
- `与上游不同`:HEAD 的 blob 与 `origin/main` 不同(定制仍在)

第 3 列的 `-` 表示本条不用特征串(改看 blob 或路径存在性)。

| 编号 | 路径 | 特征串 | 判据 |
|---|---|---|---|
| ECR-2608-001 | `packages/agent-core-v2/src/features/compaction/compaction-instruction.md` | `-` | 中文至少 50 字 |
| ECR-2608-002 | `packages/agent-core-v2/src/agent/contextMemory/compaction-summary-prefix.md` | `-` | 中文至少 50 字 |
| ECR-2608-003 | `packages/agent-core-v2/src/agent/contextMemory/compactionHandoff.ts` | `COMPACT_USER_MESSAGE_MAX_TOKENS = 2` | 零处 |
| ECR-2608-003 | `packages/agent-core-v2/src/agent/contextMemory/compactionHandoff.ts` | `COMPACT_USER_MESSAGE_HEAD_TOKENS = 1` | 零处 |
| ECR-2608-004 | `packages/agent-core-v2/src/agent/contextMemory/compactionHandoff.ts` | `本次压缩已将此前的用户原始消息移出上下文` | 零处 |
| ECR-2608-005 | `apps/kimi-code/package.json` | `-custom` | 至少 1 处 |
| ECR-2608-006 | `packages/agent-core-v2/src/agent/permissionRules/configSection.ts` | `readUserPermissionRules` | 至少 1 处 |
| ECR-2608-007 | `.gitignore` | `tmp/测试环境/` | 至少 1 处 |
| ECR-2608-008 | `packages/agent-core-v2/src/session/agentLifecycle/profile/explore-overlay.md` | `-` | 与上游相同 |
| ECR-2608-009 | `packages/agent-core-v2/test/agent/contextMemory/splice-replay.test.ts` | `-` | 路径不存在 |
| ECR-2608-009 | `packages/agent-core-v2/test/features/compaction/fullCompaction.test.ts` | `本次压缩已将此前的用户原始消息移出上下文` | 至少 1 处 |
| ECR-2608-010 | `packages/agent-core-v2/src/features/subagent/tools/agent/agent.md` | `-` | 中文至少 50 字 |
| ECR-2608-010 | `packages/agent-core-v2/src/agent/tools/edit/edit.md` | `-` | 中文至少 50 字 |
| ECR-2608-010 | `packages/agent-core-v2/src/features/web/tools/fetch-url/fetch-url.md` | `-` | 中文至少 50 字 |
| ECR-2608-010 | `packages/agent-core-v2/src/agent/tools/os/bash/bash.md` | `-` | 中文至少 50 字 |
| ECR-2608-010 | `packages/agent-core-v2/src/agent/tools/os/read/read.md` | `-` | 中文至少 50 字 |
| ECR-2608-010 | `packages/agent-core-v2/src/agent/tools/os/write/write.md` | `-` | 中文至少 50 字 |
| ECR-2608-010 | `packages/agent-core-v2/src/agent/tools/read-media-file/read-media.md` | `-` | 中文至少 50 字 |
| ECR-2608-010 | `packages/agent-core-v2/src/features/task/tools/task-list/task-list.md` | `-` | 中文至少 50 字 |
| ECR-2608-010 | `packages/agent-core-v2/src/features/task/tools/task-output/task-output.md` | `-` | 中文至少 68 字 |
| ECR-2608-010 | `packages/agent-core-v2/src/features/task/tools/task-stop/task-stop.md` | `-` | 中文至少 50 字 |
| ECR-2608-010 | `packages/agent-core-v2/src/features/task/tools/task-wait/task-wait.md` | `-` | 中文至少 353 字 |
| ECR-2608-010 | `packages/agent-core-v2/src/features/web/tools/web-search/web-search.md` | `-` | 中文至少 50 字 |
| ECR-2608-010 | `packages/agent-core-v2/src/features/cron/tools/cron-create/cron-create.md` | `-` | 中文至少 149 字 |
| ECR-2608-010 | `packages/agent-core-v2/src/features/cron/tools/cron-delete/cron-delete.md` | `-` | 中文至少 40 字 |
| ECR-2608-010 | `packages/agent-core-v2/src/features/cron/tools/cron-list/cron-list.md` | `-` | 中文至少 40 字 |
| ECR-2608-010 | `packages/agent-core-v2/src/features/goal/tools/create-goal/create-goal.md` | `-` | 中文至少 173 字 |
| ECR-2608-010 | `packages/agent-core-v2/src/features/goal/tools/get-goal/get-goal.md` | `-` | 中文至少 39 字 |
| ECR-2608-010 | `packages/agent-core-v2/src/features/goal/tools/set-goal-budget/set-goal-budget.md` | `-` | 中文至少 72 字 |
| ECR-2608-010 | `packages/agent-core-v2/src/features/goal/tools/update-goal/update-goal.md` | `-` | 中文至少 107 字 |
| ECR-2608-011 | `packages/agent-core-v2/test/mcpCore/stubs.ts` | `fileURLToPath` | 零处 |
| ECR-2608-011 | `packages/agent-core-v2/test/os/backends/node-local/tools/bash.test.ts` | `**可用命令：**` | 零处 |
| ECR-2608-012 | `packages/agent-core-v2/src/agent/tools/edit/edit.md` | `一次只进行一个 Edit 调用` | 零处 |
| ECR-2608-012 | `packages/agent-core-v2/src/agent/tools/os/read/read.md` | `逐个读取` | 零处 |
| ECR-2608-012 | `packages/agent-core-v2/src/agent/tools/os/write/write.md` | `单行不要超过 1500 字符` | 至少 1 处 |
| ECR-2608-012 | `packages/agent-core-v2/src/agent/tools/read-media-file/read-media.md` | `一次只读取一个文件` | 零处 |
| ECR-2609-001 | `packages/agent-core-v2/src/features/compaction/fullCompactionService.ts` | `contextSummary = recoveryFooter` | 零处 |
| ECR-2609-001 | `packages/agent-core-v2/test/agent/contextMemory/contextTranscript.test.ts` | `-` | 路径不存在 |
| ECR-2609-001 | `packages/agent-core-v2/test/tool/tool.test.ts` | `agent-coder-` | 至少 1 处 |
| ECR-2609-001 | `packages/agent-core-v2/test/session/agentLifecycle/profile/profiles.test.ts` | `subagents).toEqual(['coder']);` | 至少 1 处 |
| ECR-2608-008 | `packages/agent-core-v2/test/agent/profile/binding.test.ts` | `subagents).toEqual(['coder` | 至少 1 处 |
| ECR-2610-001 | `packages/agent-core-v2/src/features/compaction/compaction-instruction.md` | `摘要长度与任务相称` | 至少 1 处 |
| ECR-2610-002 | `packages/core/src/tool/args.ts` | `coerceTypes: true` | 至少 1 处 |
| ECR-2610-003 | `packages/agent-core-v2/src/agent/tools/os/bash/bash.md` | `hook 按证据纪律拦截` | 至少 1 处 |
| ECR-2610-005 | `packages/agent-core-v2/src/agent/permissionMode/injection/permission-mode-auto-enter-reminder.md` | `AskUserQuestion` | 零处 |
| ECR-2610-005 | `packages/agent-core-v2/src/features/plan/injection/plan-mode-full-reminder.md` | `AskUserQuestion` | 零处 |
| ECR-2610-005 | `packages/agent-core-v2/src/features/plan/injection/plan-mode-inline-full-reminder.md` | `AskUserQuestion` | 零处 |
| ECR-2610-005 | `packages/agent-core-v2/src/features/plan/injection/plan-mode-inline-reentry-reminder.md` | `AskUserQuestion` | 零处 |
| ECR-2610-005 | `packages/agent-core-v2/src/features/plan/injection/plan-mode-inline-sparse-reminder.md` | `AskUserQuestion` | 零处 |
| ECR-2610-005 | `packages/agent-core-v2/src/features/plan/injection/plan-mode-reentry-reminder.md` | `AskUserQuestion` | 零处 |
| ECR-2610-005 | `packages/agent-core-v2/src/features/plan/injection/plan-mode-sparse-reminder.md` | `AskUserQuestion` | 零处 |
| ECR-2610-006 | `packages/agent-core-v2/src/session/agentLifecycle/profile/profiles.ts` | `subagents: ['coder']` | 至少 1 处 |
| ECR-2610-007 | `packages/agent-core-v2/src/session/agentLifecycle/profile/profiles.ts` | `subagents: ['coder']` | 至少 1 处 |
| ECR-2610-008 | `packages/agent-core-v2/src/agent/tools/os/bash/bashTool.ts` | `DEFAULT_TIMEOUT_S: String(` | 零处 |
| ECR-2611-001 | `packages/agent-core-v2/src/app/agentProfileCatalog/profile-shared.ts` | `ADDITIONAL_DIRS_SECTION_PROSE` | 至少 1 处 |
| ECR-2611-001 | `packages/agent-core-v2/src/app/agentProfileCatalog/profile-shared.ts` | `PLUGIN_SECTIONS_PROSE` | 至少 1 处 |
| ECR-2611-002 | `packages/agent-core-v2/test/features/plan/injection/planModeInjection.test.ts` | `在回复里提出澄清问题` | 至少 1 处 |
| ECR-2611-002 | `packages/agent-core-v2/test/features/plan/plan.test.ts` | `Plan 模式已生效` | 路径不存在 |
| ECR-2611-004 | `packages/agent-core-v2/test/agent/contextMemory/context.test.ts` | `compaction_elision` | 至少 1 处 |
| ECR-2611-004 | `packages/agent-core-v2/test/harness/snapshots.ts` | `本次对话即将被压缩` | 至少 1 处 |
| ECR-2611-005 | `packages/agent-core-v2/src/app/agentProfileCatalog/profile-shared.ts` | `SKILLS_SECTION_INACTIVE_PROSE` | 零处 |
| ECR-2611-005 | `packages/agent-core-v2/src/agent/changeNotifier/changeNotifierService.ts` | `-` | 与上游相同 |
| ECR-2611-005 | `packages/agent-core-v2/test/agent/changeNotifier/changeNotifier.test.ts` | `-` | 与上游相同 |
| ECR-2611-005 | `packages/agent-core-v2/test/project/projectAgentProfileLoader/agentFile.test.ts` | `-` | 与上游相同 |
| ECR-2611-005 | `packages/agent-core-v2/test/project/projectAgentProfileLoader/systemFile.test.ts` | `-` | 与上游相同 |
| ECR-2611-005 | `packages/agent-core-v2/test/app/agentProfileCatalog/profile-shared.test.ts` | `使用用户主动发起的 skill 命令` | 零处 |
| ECR-2611-008 | `packages/agent-core-v2/test/features/toolSelect/toolSelect.e2e.test.ts` | `-` | 与上游相同 |
| ECR-2611-008 | `packages/core/test/llm/settle.test.ts` | `-` | 与上游相同 |
| ECR-2611-013 | `kimicode-sync.py` | `feat: ECR 层重打(交集` | 至少 1 处 |
| ECR-2611-017 | `packages/agent-core-v2/src/features/tower/towerService.ts` | `may only write inside their own worktree` | 零处 |
| ECR-2611-017 | `packages/agent-core-v2/src/features/tower/tools/spawn/spawnTool.ts` | `-` | 路径不存在 |
| ECR-2611-017 | `packages/agent-core-v2/test/features/tower/towerService.test.ts` | `tower-worker write guard` | 零处 |
| ECR-2611-018 | `packages/agent-core-v2/src/features/tower/protocol/store.ts` | `hasNonAsciiCharacters` | 零处 |
| ECR-2611-018 | `packages/agent-core-v2/src/features/tower/protocol/store.ts` | `唯一的 ASCII 标识` | 至少 1 处 |
| ECR-2611-018 | `packages/agent-core-v2/src/features/tower/tools/plan/plan.ts` | `-` | 路径不存在 |
| ECR-2611-019 | `packages/agent-core-v2/src/features/tower/injection/tower-mode-full-reminder.md` | `-` | 中文至少 1500 字 |
| ECR-2611-019 | `packages/agent-core-v2/src/features/tower/injection/tower-mode-sparse-reminder.md` | `-` | 中文至少 60 字 |
| ECR-2611-019 | `packages/agent-core-v2/src/features/tower/injection/tower-mode-exit-reminder.md` | `-` | 中文至少 60 字 |
| ECR-2611-019 | `packages/agent-core-v2/src/features/tower/tower-worker-overlay.md` | `-` | 中文至少 280 字 |
| ECR-2611-019 | `packages/agent-core-v2/src/features/tower/tools/complete/complete.md` | `-` | 路径不存在 |
| ECR-2611-019 | `packages/agent-core-v2/src/features/tower/tools/finding/finding.md` | `-` | 路径不存在 |
| ECR-2611-019 | `packages/agent-core-v2/src/features/tower/tools/inbox/inbox.md` | `-` | 路径不存在 |
| ECR-2611-019 | `packages/agent-core-v2/src/features/tower/tools/init/init.md` | `-` | 路径不存在 |
| ECR-2611-019 | `packages/agent-core-v2/src/features/tower/tools/merge/merge.md` | `-` | 路径不存在 |
| ECR-2611-019 | `packages/agent-core-v2/src/features/tower/tools/mission/mission.md` | `-` | 路径不存在 |
| ECR-2611-019 | `packages/agent-core-v2/src/features/tower/tools/plan/plan.md` | `-` | 路径不存在 |
| ECR-2611-019 | `packages/agent-core-v2/src/features/tower/tools/rebase/rebase.md` | `-` | 路径不存在 |
| ECR-2611-019 | `packages/agent-core-v2/src/features/tower/tools/review/review.md` | `-` | 路径不存在 |
| ECR-2611-019 | `packages/agent-core-v2/src/features/tower/tools/send/send.md` | `-` | 路径不存在 |
| ECR-2611-019 | `packages/agent-core-v2/src/features/tower/tools/spawn/spawn.md` | `-` | 路径不存在 |
| ECR-2611-019 | `packages/agent-core-v2/src/features/tower/tools/status/status.md` | `-` | 路径不存在 |
| ECR-2611-019 | `packages/agent-core-v2/src/features/tower/tools/teardown/teardown.md` | `-` | 路径不存在 |
| ECR-2611-019 | `packages/agent-core-v2/src/features/tower/injection/tower-mode-full-reminder.md` | `本段协议不替代使用者的长期规则文件` | 至少 1 处 |
| ECR-2611-020 | `packages/agent-core-v2/src/agent/permissionMode/injection/permission-mode-auto-enter-reminder.md` | `-` | 中文至少 90 字 |
| ECR-2611-020 | `packages/agent-core-v2/src/agent/permissionMode/injection/permission-mode-auto-exit-reminder.md` | `-` | 中文至少 50 字 |
| ECR-2611-020 | `packages/agent-core-v2/src/features/skill/tools/skill.md` | `-` | 中文至少 170 字 |
| ECR-2611-020 | `packages/agent-core-v2/src/features/subagent/tools/agent/agent-background-disabled.md` | `-` | 路径不存在 |
| ECR-2611-020 | `packages/agent-core-v2/src/features/subagent/tools/agent/agent-background-enabled.md` | `-` | 中文至少 90 字 |
| ECR-2611-020 | `packages/agent-core-v2/src/features/notify/tools/notify-user/notify-user.md` | `-` | 中文至少 450 字 |
| ECR-2611-020 | `packages/agent-core-v2/src/features/sessionInit/profile/init.md` | `-` | 中文至少 300 字 |
| ECR-2611-021 | `packages/agent-core-v2/src/features/tower/workerProfile.ts` | `-` | 中文至少 110 字 |
| ECR-2611-022 | `packages/agent-core-v2/src/features/tower/injection/towerModeInjection.ts` | `TOWER_MODE_DEDUP_MIN_TURNS = 20` | 至少 1 处 |
| ECR-2611-022 | `packages/agent-core-v2/src/features/tower/injection/towerModeInjection.ts` | `TOWER_MODE_FULL_REFRESH_TURNS = 40` | 至少 1 处 |
| ECR-2612-026 | `packages/agent-core-v2/src/features/tower/injection/towerModeInjection.ts` | `findLastFullInjection` | 至少 1 处 |
| ECR-2611-025 | `packages/agent-core-v2/test/features/compaction/fullCompaction.test.ts` | `overflowOnlyCompactionStrategy` | 零处 |
| ECR-2611-026 | `packages/agent-core-v2/test/features/compaction/fullCompaction.test.ts` | `ISessionTokenCountingService` | 零处 |
| ECR-2611-026 | `packages/agent-core-v2/src/features/compaction/fullCompactionService.ts` | `attempt.summaryOutputTokens` | 至少 1 处 |
| ECR-2611-026 | `packages/agent-core-v2/src/features/compaction/fullCompactionService.ts` | `contextSummary = recoveryFooter` | 零处 |
| ECR-2611-026 | `packages/agent-core-v2/test/harness/snapshots.ts` | `auto 权限模式已生效` | 至少 1 处 |
| ECR-2611-026 | `packages/agent-core-v2/test/harness/snapshots.ts` | `auto 权限模式已不再生效` | 至少 1 处 |
| ECR-2611-026 | `.github/workflows/custom-native-bundle.yml` | `kimi-code-custom` | 至少 1 处 |
| ECR-2611-023 | `packages/agent-core-v2/src/features/tower/protocol/store.ts` | `-` | 中文至少 2500 字 |
| ECR-2611-023 | `packages/agent-core-v2/src/features/tower/protocol/missionGate.ts` | `-` | 中文至少 1000 字 |
| ECR-2611-023 | `packages/agent-core-v2/src/features/tower/tools/spawn/spawnTool.ts` | `-` | 路径不存在 |
| ECR-2611-023 | `packages/agent-core-v2/src/features/tower/tools/status/statusTool.ts` | `-` | 路径不存在 |
| ECR-2611-023 | `packages/agent-core-v2/src/features/tower/tools/status/statusReader.ts` | `-` | 路径不存在 |
| ECR-2611-023 | `packages/agent-core-v2/src/features/tower/bashGuard.ts` | `-` | 中文至少 200 字 |
| ECR-2611-023 | `packages/agent-core-v2/src/features/tower/protocol/missionGate.ts` | `合并被拒` | 至少 5 处 |
| ECR-2611-024 | `packages/agent-core-v2/src/features/tower/tools/spawn/spawnTool.ts` | `-` | 路径不存在 |
| ECR-2611-024 | `packages/agent-core-v2/src/features/tower/tools/spawn/spawnTool.ts` | `-` | 路径不存在 |
| ECR-2611-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/check-kimi-code-docs.md` | `-` | 中文至少 406 字 |
| ECR-2611-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/custom-theme.md` | `-` | 中文至少 1652 字 |
| ECR-2611-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/import-from-cc-codex.md` | `-` | 中文至少 3028 字 |
| ECR-2611-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/mcp-config.md` | `-` | 中文至少 1076 字 |
| ECR-2611-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/update-config.md` | `-` | 中文至少 1695 字 |
| ECR-2611-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/write-goal.md` | `-` | 中文至少 2361 字 |
| ECR-2611-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/sub-skill/SKILL.md` | `-` | 中文至少 185 字 |
| ECR-2611-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/sub-skill/consolidate/SKILL.md` | `-` | 中文至少 491 字 |
| ECR-2611-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/sub-skill/review/SKILL.md` | `-` | 中文至少 464 字 |
| ECR-2611-030 | `packages/agent-core-v2/src/app/agentProfileCatalog/system.md` | `-` | 中文至少 760 字 |
| ECR-2611-030 | `packages/agent-core-v2/src/app/agentProfileCatalog/coding.md` | `-` | 中文至少 211 字 |
| ECR-2611-030 | `packages/agent-core-v2/src/app/agentProfileCatalog/delivering-work.md` | `-` | 中文至少 567 字 |
| ECR-2611-030 | `packages/agent-core-v2/src/app/agentProfileCatalog/delivering-work-read-only.md` | `-` | 中文至少 34 字 |
| ECR-2611-030 | `packages/agent-core-v2/src/app/agentProfileCatalog/project-information.md` | `-` | 中文至少 77 字 |
| ECR-2611-030 | `packages/agent-core-v2/src/features/plan/injection/plan-mode-full-reminder.md` | `-` | 中文至少 581 字 |
| ECR-2611-030 | `packages/agent-core-v2/src/features/plan/injection/plan-mode-sparse-reminder.md` | `-` | 中文至少 69 字 |
| ECR-2611-030 | `packages/agent-core-v2/src/features/plan/injection/plan-mode-reentry-reminder.md` | `-` | 中文至少 303 字 |
| ECR-2611-030 | `packages/agent-core-v2/src/features/plan/injection/plan-mode-exit-reminder.md` | `-` | 中文至少 53 字 |
| ECR-2611-030 | `packages/agent-core-v2/src/features/plan/injection/plan-mode-inline-full-reminder.md` | `-` | 中文至少 491 字 |
| ECR-2611-030 | `packages/agent-core-v2/src/features/plan/injection/plan-mode-inline-reentry-reminder.md` | `-` | 中文至少 256 字 |
| ECR-2611-030 | `packages/agent-core-v2/src/features/plan/injection/plan-mode-inline-sparse-reminder.md` | `-` | 中文至少 68 字 |
| ECR-2611-030 | `packages/agent-core-v2/src/features/goal/injection/goal-active-reminder.md` | `-` | 中文至少 619 字 |
| ECR-2611-030 | `packages/agent-core-v2/src/features/goal/injection/goal-active-sparse-reminder.md` | `-` | 中文至少 140 字 |
| ECR-2611-030 | `packages/agent-core-v2/src/features/goal/injection/goal-blocked-reminder.md` | `-` | 中文至少 52 字 |
| ECR-2611-030 | `packages/agent-core-v2/src/features/goal/injection/goal-paused-reminder.md` | `-` | 中文至少 84 字 |
| ECR-2611-030 | `packages/agent-core-v2/src/features/compaction/compaction-instruction.md` | `-` | 中文至少 1203 字 |
| ECR-2611-030 | `packages/agent-core-v2/src/features/compaction/context-recovery-footer.md` | `-` | 中文至少 344 字 |
| ECR-2611-033 | `packages/agent-core-v2/src/features/compaction/fullCompactionService.ts` | `return usageAnchored ?? estimated;` | 至少 1 处 |
| ECR-2611-035 | `packages/agent-core-v2/src/features/notify/sessionNotify.ts` | `可用时，主动使用它` | 至少 1 处 |
| ECR-2611-036 | `packages/agent-core-v2/src/agent/contextMemory/compactionHandoff.ts` | `压缩已完成，继续压缩开始前正在进行的工作。` | 至少 1 处 |
| ECR-2611-036 | `packages/agent-core-v2/src/agent/contextMemory/compactionHandoff.ts` | `（无可用摘要）` | 至少 1 处 |
| ECR-2611-036 | `packages/agent-core-v2/src/features/notify/notifyUserNudge.ts` | `你已经连续` | 至少 1 处 |
| ECR-2611-034 | `apps/desktop/src/renderer/client/composables/useMainTurnLifecycle.ts` | `notice.code !== 'compaction.failed'` | 至少 1 处 |
| ECR-2611-034 | `apps/desktop/tests/renderer/client/conversation-events.test.ts` | `shows a compaction failure of the open session in the transcript and as one toast` | 至少 1 处 |
| ECR-2611-034 | `apps/desktop/tests/renderer/client/conversation-events.test.ts` | `still hides other model errors of the open session behind the transcript` | 至少 1 处 |
| ECR-2611-038 | `kimicode-sync.py` | `def cmd_preview` | 至少 1 处 |
| ECR-2611-038 | `kimicode-sync.py` | `def cmd_synthesis_check` | 至少 1 处 |
| ECR-2611-038 | `kimicode-sync.py` | `def cmd_custom_diff` | 至少 1 处 |
| ECR-2612-003 | `AGENTS.md` | `定义于根` | 至少 1 处 |
| ECR-2612-005 | `packages/agent-core-v2/test/integration/media/read-media-merged.test.ts` | `从当前激活环境的文件系统读取 UTF-8 或 UTF-16 文本文件` | 至少 1 处 |
| ECR-2612-007 | `packages/agent-core-v2/src/features/tower/sandbox/exec.md` | `这是唯一的 tower 工具` | 至少 1 处 |
| ECR-2612-007 | `packages/agent-core-v2/src/features/tower/sandbox/worker-exec.md` | `这是唯一的 tower 协议工具` | 至少 1 处 |
| ECR-2612-007 | `packages/agent-core-v2/src/features/tower/sandbox/ops/statusReader.ts` | `评审检查` | 至少 1 处 |
| ECR-2612-007 | `packages/agent-core-v2/src/features/tower/sandbox/ops/statusReader.ts` | `收件箱` | 至少 2 处 |
| ECR-2612-007 | `packages/agent-core-v2/src/features/tower/sandbox/ops/spawn.ts` | `使用者长期规则` | 至少 1 处 |
| ECR-2612-007 | `packages/agent-core-v2/src/features/tower/sandbox/ops/spawn.ts` | `readUserSystemPrompt` | 至少 2 处 |
| ECR-2612-007 | `packages/agent-core-v2/src/features/tower/sandbox/ops/spawn.ts` | `不是权限障碍` | 至少 1 处 |
| ECR-2612-007 | `packages/agent-core-v2/src/features/tower/injection/tower-mode-full-reminder.md` | `属于有意终止` | 至少 1 处 |
| ECR-2612-007 | `packages/agent-core-v2/src/features/tower/sandbox/ops/messaging.ts` | `发送一条 tower 收件箱信息` | 至少 1 处 |
| ECR-2612-012 | `packages/agent-core-v2/src/agent/contextMemory/compactionRetention.ts` | `COMPACT_USER_MESSAGE_KEEP_TOKENS = 0` | 至少 1 处 |
| ECR-2612-012 | `packages/agent-core-v2/src/agent/contextMemory/compactionRetention.ts` | `压缩产物中不保留任何用户原始消息的片段` | 至少 1 处 |
| ECR-2612-012 | `packages/agent-core-v2/src/features/compaction/compaction-instruction.md` | `被压缩的历史用户消息不保留任何片段` | 至少 1 处 |
| ECR-2612-012 | `packages/agent-core-v2/src/agent/contextMemory/compaction-summary-prefix.md` | `压缩产物中不保留任何用户原始消息的片段` | 至少 1 处 |
| ECR-2612-013 | `packages/agent-core-v2/src/features/subagent/tools/agent/agent.md` | `除使用者明确要求之外，不要启动子代理` | 至少 1 处 |
| ECR-2612-013 | `packages/agent-core-v2/src/features/tower/sandbox/ops/support.ts` | `tower 模式未生效——只有使用者能打开它` | 至少 1 处 |
| ECR-2612-013 | `packages/agent-core-v2/src/features/tower/tower.ts` | `另一个存活会话拥有工作区 tower` | 至少 1 处 |
| ECR-2612-013 | `packages/agent-core-v2/src/features/tower/sandbox/ops/tracking.ts` | `发现已记录` | 至少 1 处 |
| ECR-2612-013 | `packages/agent-core-v2/src/features/tower/protocol/store.ts` | `拒绝拿` | 至少 1 处 |
| ECR-2612-013 | `packages/agent-core-v2/src/features/tower/sandbox/ops/statusReader.ts` | `属于有意终止` | 至少 2 处 |
| ECR-2612-013 | `packages/agent-core-v2/src/features/tower/towerService.ts` | `已不再是工具——tower 编排现在改经 TowerExec` | 至少 1 处 |
| ECR-2612-013 | `packages/agent-core-v2/src/features/tower/towerService.ts` | `tower 空闲期间仍有未读的 tower 收件箱消息` | 至少 1 处 |
| ECR-2612-013 | `packages/agent-core-v2/src/features/tower/sandbox/ops/integration.ts` | `部分合并:只合并了` | 至少 1 处 |
| ECR-2612-013 | `packages/agent-core-v2/src/features/tower/sandbox/ops/workspace.ts` | `工作区 tower 由一个存活会话拥有` | 至少 2 处 |
| ECR-2612-013 | `packages/agent-core-v2/src/features/tower/sandbox/ops/spawn.ts` | `reviewer 是一次性的:诊断上一轮` | 至少 1 处 |
| ECR-2612-015 | `packages/agent-core-v2/src/features/cron/tools/cron-create/cron-create.md` | `抖动行为` | 零处 |
| ECR-2612-015 | `packages/agent-core-v2/src/features/cron/tools/cron-delete/cron-delete.md` | `续期模式` | 零处 |
| ECR-2612-015 | `packages/agent-core-v2/src/features/cron/tools/cron-list/cron-list.md` | `ageDays` | 零处 |
| ECR-2612-016 | `packages/agent-core-v2/test/agent/loop/journal.test.ts` | `text: 'ecks'` | 零处 |
| ECR-2612-016 | `packages/agent-core-v2/test/agent/loop/journal.test.ts` | `toHaveLength(4)` | 至少 1 处 |
| ECR-2612-017 | `packages/agent-core-v2/src/features/goal/tools/create-goal/create-goal.md` | `创建一个持久的结构化目标` | 零处 |
| ECR-2612-017 | `packages/agent-core-v2/src/features/goal/tools/get-goal/get-goal.md` | `在决定是否继续工作、报告完成` | 零处 |
| ECR-2612-017 | `packages/agent-core-v2/src/features/goal/tools/set-goal-budget/set-goal-budget.md` | `受支持的单位` | 零处 |
| ECR-2612-017 | `packages/agent-core-v2/src/features/goal/tools/update-goal/update-goal.md` | `三个取值各有明确条件` | 零处 |
| ECR-2612-018 | `packages/agent-core-v2/src/features/task/tools/task-output/task-output.md` | `任务已进入终态时，元数据会说明其结束原因` | 零处 |
| ECR-2612-018 | `packages/agent-core-v2/src/features/task/tools/task-wait/task-wait.md` | `必填，单位是秒，按任务的预期时长选值` | 零处 |
| ECR-2612-019 | `packages/agent-core-v2/test/integration/conversation/testkit-model.test.ts` | `当前工作目录的目录列表如下：` | 零处 |
| ECR-2612-025 | `kimicode-sync.py` | `upstream_removed = set(read_list` | 至少 1 处 |
| ECR-2612-028 | `packages/agent-core-v2/src/agent/tools/edit/edit.md` | `同一次回复中可以发出多个 Edit 调用` | 至少 1 处 |
| ECR-2612-029 | `packages/agent-core-v2/src/agent/tools/os/read/read.md` | `需要读取多个文件时，须遵守当前会话的并行调用规则。` | 至少 1 处 |
| ECR-2612-029 | `packages/agent-core-v2/src/agent/tools/os/read/read-merged.md` | `需要读取多个文件时，须遵守当前会话的并行调用规则。` | 至少 1 处 |
| ECR-2612-029 | `packages/agent-core-v2/src/agent/tools/read-media-file/read-media.md` | `读取多个文件时，须遵守当前会话的并行调用规则。` | 至少 1 处 |
| ECR-2612-029 | `packages/agent-core-v2/src/agent/tools/os/read/read.md` | `本环境整命令禁用` | 至少 1 处 |
| ECR-2612-029 | `packages/agent-core-v2/src/agent/tools/os/bash/bash.md` | `三个及以上筛选工具连用` | 至少 1 处 |
| ECR-2612-029 | `packages/agent-core-v2/src/agent/tools/os/bash/bash.md` | `本环境整命令禁用` | 至少 1 处 |
| ECR-2612-029 | `packages/agent-core-v2/src/agent/tools/os/bash/bashTool.ts` | `为可能长时间运行的命令设置` | 至少 1 处 |
| ECR-2612-029 | `packages/agent-core-v2/src/agent/tools/os/read/read.ts` | `via Bash for pattern search` | 至少 1 处 |
| ECR-2612-029 | `packages/agent-core-v2/src/agent/tools/os/read/mergedDefinition.ts` | `via Bash for pattern search` | 至少 1 处 |
| ECR-2612-029 | `packages/agent-core-v2/src/app/agentProfileCatalog/profile-shared.ts` | `内置工具（Read、Write、Edit、Glob、Grep）` | 至少 1 处 |
| ECR-2612-029 | `packages/agent-core-v2/src/features/task/tools/task-output/task-output.md` | `AskUserQuestion` | 零处 |
| ECR-2612-029 | `packages/agent-core-v2/src/features/task/tools/task-wait/task-wait.md` | `AskUserQuestion` | 零处 |
| ECR-2612-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/update-config.md` | `AskUserQuestion` | 零处 |
| ECR-2612-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/update-config.md` | `cp config-new.toml config.toml` | 至少 1 处 |
| ECR-2612-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/update-config.md` | `$(date` | 零处 |
| ECR-2612-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/custom-theme.md` | `AskUserQuestion` | 零处 |
| ECR-2612-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/custom-theme.md` | `cp <name>.json.new <name>.json` | 至少 1 处 |
| ECR-2612-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/custom-theme.md` | `$(date` | 零处 |
| ECR-2612-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/sub-skill/consolidate/SKILL.md` | `mv -n <root>/<child> <root>/<parent>/<child>` | 至少 1 处 |
| ECR-2612-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/sub-skill/consolidate/SKILL.md` | `$(date` | 零处 |
| ECR-2612-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/import-from-cc-codex.md` | `AskUserQuestion` | 零处 |
| ECR-2612-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/mcp-config.md` | `AskUserQuestion` | 零处 |
| ECR-2612-029 | `packages/agent-core-v2/src/features/skill/catalog/builtin/write-goal.md` | `AskUserQuestion` | 零处 |
| ECR-2612-030 | `packages/agent-core-v2/src/features/goal/injection/goal-blocked-reminder.md` | `除非使用者明确要求继续该目标` | 至少 1 处 |
| ECR-2612-030 | `packages/agent-core-v2/src/features/tower/tower.ts` | `本会话中不可用` | 至少 1 处 |
| ECR-2612-031 | `packages/agent-core-v2/src/agent/tools/os/bash/bashTool.ts` | `后台命令默认不设超时` | 至少 1 处 |
| ECR-2612-031 | `packages/agent-core-v2/src/features/skill/catalog/builtin/update-config.md` | `只有一个候选时自动绑定` | 至少 1 处 |
| ECR-2612-031 | `packages/agent-core-v2/src/features/tower/sandbox/exec.md` | `中最新的 subagent 模型通知` | 至少 1 处 |
| ECR-2612-033 | `packages/agent-core-v2/src/app/agentProfileCatalog/system.md` | `专用工具会跳过版本控制元数据` | 至少 1 处 |
| ECR-2611-030 | `packages/agent-core-v2/src/features/goal/injection/goalInjection.ts` | `预算提示：你的预算接近用尽` | 至少 1 处 |
| ECR-2611-030 | `packages/agent-core-v2/src/features/compaction/compactionInstruction.ts` | `可选的使用者指令：` | 至少 1 处 |
| ECR-2611-023 | `packages/agent-core-v2/src/features/tower/towerRateLimitService.ts` | `tower 并发预算已耗尽` | 至少 1 处 |
| ECR-2611-023 | `packages/agent-core-v2/src/features/tower/protocol/git.ts` | `执行失败：` | 至少 1 处 |
| ECR-2611-023 | `packages/agent-core-v2/src/features/tower/flag.ts` | `启用 tower 模式` | 至少 1 处 |
| ECR-2611-023 | `packages/agent-core-v2/src/features/tower/protocol/frontmatter.ts` | `的值必须是单行` | 至少 1 处 |
| ECR-2612-037 | `packages/agent-core-v2/src/agent/environmentBinding/environmentSnapshotReminder.ts` | `The directory listing of current working directory is:` | 零处 |
| ECR-2612-038 | `packages/agent-core-v2/src/agent/environmentBinding/environmentSnapshotReminder.ts` | `当前运行在 **` | 至少 1 处 |
| ECR-2612-039 | `kimicode-package.py` | `key = e["head"]` | 至少 1 处 |
| ECR-2612-039 | `kimicode-sync.py` | `if index in hit_set else line` | 至少 1 处 |

**2026-11-29 ECR-2611-031/032 补登与 033/034 新增**(按维护纪律记录):

1. `ECR-2611-031` 与 `ECR-2611-032` 属实施时漏登:两笔提交(`98861e8f2`、`2c9c2f429`)的标题已括注编号,但台账无条目。发现渠道为定制面反向核对(`grep -n "^### ECR-2611-0"` 实测 30 条,末条为 030)。按维护纪律第 4 条补登七字段。**两条均未新增判据行**:031 的五件改动已由既有 tower 判据(中文至少 N 字与特征串)覆盖,其两处非交互分支文本不构成新的独立判据;032 是文档复核,手册第 39 行明确该文档不属于维护体系,不设判据。
2. `ECR-2611-033` 与 `ECR-2611-034` 属本日新增定制,按 4.2 审批表归入「引擎行为限制」类,已获用户批准后实施。各设判据行如上表:033 的特征串 `return usageAnchored ?? estimated;` 在 `origin/main` 的同一路径文件中实测零命中(`git show origin/main:<路径> > /tmp/20261129-110-upstream-fcs.ts` 后 `grep -c` 退出码 1);034 的三条特征串在 `origin/main` 的对应文件中实测零命中(`/tmp/20261129-110-upstream-ukwc.ts` 同法核对),其中两条为测试用例名。
3. **033 的判据形态选择说明**:选特征串而非「与上游不同」,因为该文件的差异可能来自上游后续改动;特征串命中才说明「本线那处改动还在」。**034 同理**。两条均按「改动里独有的字符串」判据取串,已对上游副本 `grep -c` 核对全部零命中。

**2026-11-30 ECR-2611-035/036/037 的新增**(按维护纪律记录):

1. `ECR-2611-035` 新增一条特征串 `includes(NOTIFY_USER_GUIDANCE)`:该形态是本线独有,上游 `sessionNotify.ts` 不存在 `NOTIFY_USER_GUIDANCE` 的任何引用(`git show a6ac07d13:<路径> > /tmp/20261130-171-sn-upstream.ts` 后 `grep -c "NOTIFY_USER_GUIDANCE"` 退出码 1)。选特征串不用「与上游不同」的理由同上。
2. `ECR-2611-036` 新增三条:continuation 中文串、`（无可用摘要）`、nudge 的 `你已经连续`。三条对上游副本逐条 `grep -c` 实测零命中(`/tmp/20261130-172-ch-upstream.ts`、`/tmp/20261130-172-nun-upstream.ts`)。continuation 与占位串同在 `compactionHandoff.ts`,故该文件两行判据;`notifyUserNudge.ts` 一行。
3. `ECR-2611-037` **不设判据行**:本笔改的是手册正文的一句口径说明,手册不在 `kimicode-ecr-check.py` 的核对范围(判据表只覆盖源码与测试文件的定制件)。该笔的可核对性由手册 1.4 第 4 条的纪律本身保障——数字必须附采集日期与取数命令。

**2026-11-30 ECR-2611-039 不设判据行**(按维护纪律记录):该笔只改本线文档(手册),手册不在判据脚本核对范围;其可核对性由 `pnpm lint` 的 `instructions` 检查(覆盖 `docs/` 内的行内链接与反引号路径)与本条正文的验证命令保障。

**2026-11-30 ECR-2611-038 的三条判据新增**(同步脚本扩展,按维护纪律记录):

`kimicode-sync.py` 新增三个子命令,各设一条特征串判据(`def cmd_preview`、`def cmd_synthesis_check`、`def cmd_custom_diff`)。该文件不在上游树内(`git cat-file -e origin/main:kimicode-sync.py` 退出码 128),故特征串天然是本线独有,不需对上游副本核零命中。判据条数由 154 增至 157。

**判据为什么用特征串而不是"文件与上游不同"**:文件与上游不同只能说明"有差异",差异可能全是上游的单方面改动;特征串命中才说明"我们那处改动还在"。2026-11-13 首次全量跑时是 68 条判据、67 条通过(当时 `ECR-2610-002` 的判据还指向旧地址、`ECR-2611-004` 与 `ECR-2611-006` 尚未立号);现行条数以 `python3 kimicode-ecr-check.py` 打印的"判据条数"为准(2026-11-13 第 17 轮后实测 66 条),下面这句记的是那次首跑的现场: 68 条判据,67 条通过,1 条暴露了我自己写判据时的错误(`tool.test.ts` 里 `- explore:` 的 6 处命中全是"验证 Agent 工具描述里不含该行"的负向断言与夹具构造,不是遗漏),判据已改成正向的 `agent-coder-`。

**判据随定制面一起维护**:新增定制时在台账立号,同时在本表加一行;定制作废时改该行的判据形态(改成"路径不存在"/"与上游相同"),不删行——删了就没法再核对"它真的不在了"。

**2026-11-26 第 20 轮的两条路径改名与一条判据改判**（属维护动作，按本节的"不删行"纪律执行）：

1. `ECR-2611-005` 的两条 `test/workspace/workspaceAgentProfileLoader/{agentFile,systemFile}.test.ts` 改写到 `test/project/projectAgentProfileLoader/`：上游 `c6dec96ae`（`refactor: rename the Workspace concept to Project (#5206)`）把整个目录改名，两件文件的内容未变（`agentFile.test.ts` blob `d9e9cf8c1`、`systemFile.test.ts` blob `41bfe57c6`，HEAD 与 `origin/main` 同值）。**定制交回上游的状态不变，只是位置改名。**
2. `ECR-2611-002` 的 `test/features/plan/plan.test.ts` 判据从「与上游不同」回到「与上游不同」：ECR 层提交 `7852a3e35` 那一刻它是上游版（`take-upstream` 整件取上游全文），`-u` 重录把 token 计数快照改成实得值后又与上游不同。**这条判据因此在 ECR 层那一刻会短暂不通过，重录提交后恢复通过。** 判据本身不改,改动记录在此备查。

**2026-11-29 第 28 轮出包前的五条判据同步**(ECR-2611-027 港版重写的连带,按维护纪律记录):

1. 三处「中文至少 N 字」下限随港版重写后的实际字数下调并留余量:`tower-mode-sparse-reminder.md` 80→60(实测 75)、`tower-mode-exit-reminder.md` 80→60(实测 78)、`tools/review/review.md` 500→450(实测 494)。判据仍是防回退成英文的存在性守护,下限按实测留约两成余量。
2. 两条特征串随「用户→使用者」词面统一改写:`tower-mode-full-reminder.md` 的「本段协议不替代用户的长期规则文件」改为「使用者的长期规则文件」;`spawnTool.ts` 的「用户长期规则」改为「使用者长期规则」。词面统一本身登记在 ECR-2611-027。

**2026-11-29 ECR-2611-029 的九条判据新增**(内置技能九份提示词首次中文化,按维护纪律记录):

九份文件各设一条「中文至少 N 字」,阈值取 `kimicode-ecr-check.py` 汉字口径(`[\u4e00-\u9fff]` 基本区)下实测字数的 80% 向下取整:`check-kimi-code-docs.md` 508→406、`custom-theme.md` 2066→1652、`import-from-cc-codex.md` 3785→3028、`mcp-config.md` 1346→1076、`update-config.md` 2119→1695、`write-goal.md` 2952→2361、`sub-skill/SKILL.md` 232→185、`sub-skill/consolidate/SKILL.md` 614→491、`sub-skill/review/SKILL.md` 581→464。**口径说明**:`\p{Han}` 会把 U+3001 中文逗号、U+3002 中文句号、U+300C 与 U+300D 直角引号一并计入汉字数,按该口径实测会把 `check-kimi-code-docs.md` 从 508 字虚增到 578 字(逐字符定位:逗号 52、句号 12、左直角引号 3、右直角引号 3),与脚本口径不一致。九份文件在基本区之外的汉字(扩展 A、扩展 B、兼容区、U+3007)逐项实测均为 0。留两成余量的理由与台账既有同类判据一致:判据是防回退成英文的存在性守护,不是精确字数审计,取 90% 会在后续微调措辞时误报。

**2026-11-29 ECR-2611-030 的十八条判据新增**(系统提示词与注入提醒中文化,按维护纪律记录):

十八份文件各设一条「中文至少 N 字」,阈值同为实测汉字数的 80% 向下取整:`system.md` 951→760、`coding.md` 264→211、`delivering-work.md` 709→567、`delivering-work-read-only.md` 43→34、`project-information.md` 97→77、`plan-mode-full-reminder.md` 727→581、`plan-mode-sparse-reminder.md` 87→69、`plan-mode-reentry-reminder.md` 379→303、`plan-mode-exit-reminder.md` 67→53、`plan-mode-inline-full-reminder.md` 614→491、`plan-mode-inline-reentry-reminder.md` 321→256、`plan-mode-inline-sparse-reminder.md` 85→68、`goal-active-reminder.md` 774→619、`goal-active-sparse-reminder.md` 175→140、`goal-blocked-reminder.md` 65→52、`goal-paused-reminder.md` 106→84、`compaction-instruction.md` 1504→1203、`context-recovery-footer.md` 431→344。**判据面的一处订正**:同日预检发现 `ECR-2611-002` 的 `planModeInjection.test.ts` 判据「`clarifying question in your reply` 至少 1 处」在本批译后失效——该英文串只存在于旧断言里,而旧断言已由本批改为中文特征串「在回复里提出澄清问题」。按本节「定制作废时改判据形态、不删行」的纪律,该行判据改为中文特征串,条目编号与路径不变。`ECR-2611-030` 第 3.2 条另登记:本批把 `context-recovery-footer.md` 译为中文,与 `ECR-2611-020` 第 1 条「死链不纳入中文化」的口径存在冲突,已在实施提交正文声明。

---

## 七 历史注记

以下各段依台账纪律原文保留,系历次维护动作与状态改判的当时记录。新写注记追加于本节末尾。

【2026-09-05 历史整理注记】2026-08-28 凌晨本线 git 历史经整理重写（多笔合并，新提交时间戳统一为 08-28 04:36 至 04:37），本台账早期条目录入的 hash 均为整理前旧身份，对象仍在对象库但已不在 HEAD 祖先链（`git merge-base --is-ancestor` 实测为否），引用即不可信。现行一律以各条目「实施提交」字段所列 hash 为准。旧到新的映射：`8fab76074` / `2fca3b66c` / `0b1f41933` 对 `04ffc9445`；`e338dea16` 对 `1e9f991f3`；`dfa37a829`（0.39.0 合并）对 `78547e2c1`（0.39.1 合并，0.39.0 合并随重写消融）；`53a471f7a` / `4e7c8219c` 对 `bea36cf9f`；`0afa0a4be` 对 `c5f3e8052`；`e553d232d` 对 `86b5dd447`；`7df76de57` 对 `2d7c20de1`。

【2026-10-30 标点统一注记】应用户指示，本文件全文标点由全半角混用统一为半角形态（映射：全角冒号、逗号、分号、括号、斜杠等转半角，顿号转逗号，破折号转 `--`，句号转 `.`；统计 1033 处，另有全角等号与加号 11 处；替换脚本 `tmp/20261030-台账全半角标点统一替换.py` 可复现）。动机：全半角混用使脚本锚点与 Edit 匹配反复失配（实测 U+FF1A 冒号、U+FF0F 斜杠肉眼无法分辨）。本日之前引用本台账原文的外部记录若标点形态与此不一致，以语义为准。

【2026-11-13 节号引用校正注记】本文件原有 28 处按旧版手册（0 至 10 章）写成的节号引用，指向不存在的小节。已全部改为现行手册（0 至 8 章）的节号，并在原位注明旧引用。此后新写引用一律用现行节号；读到旧引用按特征词到现行手册里重新定位，不按数字硬找。
【2026-11-26 判据表维护注记】ECR-2608-011 判据行 `packages/agent-core-v2/test/mcpCore/stubs.ts` 的期望形态由「至少 1 处」改为「零处」，同条「现状：」行与第 6 字段的失效面由两处改为三件。依据：上游 `1e1ceb608`（`test: serve every fake MCP server from the testkit (#5477)`）删掉 `test/mcpCore/fixtures/` 下八份 `.mjs`（`git show --name-status 1e1ceb608` 实测八个 `D` 行）并整件重写 `stubs.ts`；本线新版 `stubs.ts` 279 行、`fileURLToPath` 与 `node:url` 均零命中（两次 `grep -c` / `grep -n` 各自退出码 1）。本线那八处改造的载体（八个 `export const xxxFixture = new URL(...).pathname`）在上游版里不存在，改成 `mockStdioServer(...)` 一类返回 `StdioServerCommand` 的工厂函数，实现迁到 `packages/testkit/src/fixtures/mcp.ts`（该文件第 9 行自己用了 `fileURLToPath`，属上游实现，不构成本线定制仍在）。全仓已无本线旧常量的引用（`grep -rn 'fixtures/mock-stdio-server.mjs' packages apps` 零命中），整件取上游版不产生悬挂引用。**判据改「零处」的理由**：本线那处改造仍在时的语义是「八处 `fileURLToPath` 在场」，改后语义是「这处改造仍未复活」，与 ECR-2608-011 第 2.2 条 `bash.test.ts` 的「零处」做法同源；若日后本线在新形态上重做这处改造，另立新编号并改回「至少 1 处」，不在本条上反复。为什么改：上游把承载对象整件移除，不是本线丢失定制。

【2026-11-26 出包记录迁出注记】本文件里有 5 处出包记录（ECR-2611-004 第 8、9、11 条、ECR-2611-006 第 8 条、ECR-2611-007 第 8 条、ECR-2611-008 第 10 条），记录的是当轮的产物字节数、sha256、`--version`、时效复验计数。按维护手册 5.6 的新规定，出包是「事件」、ECR 是「变更」，两类记录的寿命与查法不同：查「上次打的包是什么」应按时间查，查「为什么改」才按编号查台账。**这 5 处的原文按台账纪律保留不动**（它们是那几轮的真实记录），此后新出的包按 5.6 写到 `tmp/ai-sessions/<日期>-<序号>-出包记录.md`，台账条目里只留一行指针。**本次迁出不影响历史记录的可信度：那 5 处的数字当时是实测的，只是位置不适合长期按时间检索。**

出包记录的迁移完成后，查产物身份的两个入口：
1. `ls -t tmp/ai-sessions/*-出包记录.md` 取最新一份（结构见维护手册 5.5）；
2. `ls -la --time-style=full-iso apps/kimi-code/dist-native/artifacts/`（目录只保留最后一次的包）。

【2026-11-26 判据表维护注记（补记）】第 20 轮同步后首次跑 `python3 kimicode-ecr-check.py` 报 3 条不通过，处置如下，按手册 4.6.4 在此补记（该轮当时只写在第六章末段，未写本处，属本节立规前的存量缺口）：

1. `ECR-2611-005` 的两行路径由 `packages/agent-core-v2/test/workspace/workspaceAgentProfileLoader/{agentFile,systemFile}.test.ts` 改为 `packages/agent-core-v2/test/project/projectAgentProfileLoader/{agentFile,systemFile}.test.ts`。依据：上游 `c6dec96ae`（`refactor: rename the Workspace concept to Project (#5206)`）整目录改名；`git rev-parse HEAD:<新路径>` 与 `git rev-parse origin/main:<新路径>` 实测同值（`d9e9cf8c1` 与 `41bfe57c6`），定制交回上游的状态不变。判据形态（`与上游相同`）不变。
2. `ECR-2611-002` 的 `packages/agent-core-v2/test/features/plan/plan.test.ts` 判据形态维持 `与上游不同`，不改。记录在案的理由：该行在 ECR 层提交 `7852a3e35` 那一刻会短暂不通过（当时该件是上游版），`-u` 重录后恢复通过。**这是快照类文件的两阶段状态，不是判据写错。**

维护动作的效果：修后 68 条判据全过、退出码 0（2026-11-26 实测）。

【2026-11-27 判据表维护注记（第 23 轮）】本轮**判据表零改动**：68 条判据全部原样通过（`python3 kimicode-ecr-check.py` 不带 `--quiet` 逐条输出、退出码 0）。改的是三处正文：第二节新增 `ECR-2611-012`（第 23 轮同步）、文件头的「当前状态分布」表由 33 条更新为 34 条、`ECR-2611-012` 第 7 条的九项期后注记。依据：第 23 轮同步（上游 `132b91e41` → `d5263af02`，10 笔，交集 5 件全部自动合成、零冲突）。**为什么判据表不用改**：`c9ab89472` 把 `packages/agent-core-v2/src/llm-adapter/` 整目录迁走（8 件删除、20 件重命名），但迁走的 28 件里没有一件在判据表里——68 条判据逐条核对：路径全部存在、特征串全部命中、blob 比对全部符合。第 21 轮遗留的 `ECR-2611-002`（`plan.test.ts` 的「blob 与上游不同」）在第 22 轮 `e4a155416` 的 `test:` 提交后已转绿，本轮复跑仍绿。

【2026-11-27 条目名修订注记】应用户 2026-11-27 的命名要求（专业平实的中文命名，不用比喻与拟人拟物化表述），两条条目的标题主题改写：`ECR-2608-007` 由「.gitignore 凭证目录排除防线(补登)」改为「.gitignore 排除 tmp/测试环境 目录(含真实凭证的夹具目录不入库)」；`ECR-2608-009` 由「定向测试套件适配大改后行为(含闸门豁免清单退役评估)」改为「压缩域测试适配到中文化后的行为(原失败豁免清单不再维护)」。只改标题主题，编号、现状行、七字段与期后注记原文均不动；其余条目名一律不动（用户只授权这两条）。旧名在 git 历史与本注记里可查。

【2026-11-27 节号引用校正注记（手册重写为作业程序后）】维护手册于 2026-11-27 由旧版（0 至 8 章）重写为新版（一至八章加附录 A、B、C），附录 B 给出新旧章号对照。本文件里指向旧节号的**条目正文活引用已按新号回改**（`git diff` 实测：含「手册」引用并被改写的行共 70 行，其中条目正文 69 行、本段注记 1 行），改动清单可由 `git diff` 复核。**期后注记与历史注记的原文一律不改**（它们是当时的记录）；注记区内仍出现旧节号（如 2026-11-26 出包记录迁出注记里的「5.6」、2026-11-10 权限期后注记里的「4.5 第 3 条」与「4.2 的权限监控点」），读到时一律按旧版手册理解，不要按数字到新版里硬找。旧号与新号的主要对应：0.6 执行者准则 → 2.1 执行约定；1.3 三种形态 → 4.1；2.2 实施纪律 → 2.10；3.4 处置冲突件 → 2.5；3.6 核对 → 2.7；3.7 构建与测试 → 2.8；4.3 实施纪律 → 2.10；4.6.1 立号 → 2.10；5.6 出包记录 → 5.5；6.3 构建或测试异常 → 3.2；6.4 环境差异 → 3.4；7.1 覆盖面 → 6.1；7.2 根因表 → 6.2；7.4 workflow 清单 → 6.4；第 3 章上游同步程序 → 第二章。

【2026-11-30 判据表维护注记(ECR-2611-035/036 立号)】判据表新增四行:`ECR-2611-035` 一行(特征串 `includes(NOTIFY_USER_GUIDANCE)`)、`ECR-2611-036` 三行(continuation 中文串、`（无可用摘要）`、`你已经连续`)。`ECR-2611-037` 不设判据行,理由是它改的是手册正文而非源码或测试。四条特征串均已对 `origin/main` 同路径副本实测零命中(`grep -c` 退出码 1),符合手册 2.10「取本线那处改动里独有的字符串」。判据条数由 150 增至 154,加行后 `python3 kimicode-ecr-check.py --quiet` 须全过。

【2026-11-29 判据同步注记(第 28 轮出包前)】ECR-2611-027 的港版重写连带五条判据改动:三处中文下限下调(sparse 80→60、exit 80→60、review.md 500→450,均按重写后实测字数留余量)、两条特征串随「用户→使用者」改写(full-reminder 的「使用者的长期规则文件」、spawnTool.ts 的「使用者长期规则」)。详情见第六章末段同日说明。

【2026-11-29 判据表维护注记(ECR-2611-029 立号)】新增九条「中文至少 N 字」判据,对应内置技能九份提示词的首次中文化(ECR-2611-029)。阈值按 `kimicode-ecr-check.py` 的汉字口径(`[\u4e00-\u9fff]` 基本区)取实测字数的 80% 向下取整:508→406、2066→1652、3785→3028、1346→1076、2119→1695、2952→2361、232→185、614→491、581→464,九份合计 14203 字。**为什么用基本区口径而不是 `\p{Han}`**:后者把 U+3001、U+3002、U+300C、U+300D 四类中文标点也计入,按该口径统计会将 `check-kimi-code-docs.md` 的 508 字虚增到 578 字,阈值取 90% 则该判据在脚本侧当场不通过。留约两成余量,与台账既有同类判据(如 `tower-mode-sparse-reminder.md` 实测 75 字判据 60 字)一致,目的是防回退成英文的存在性守护,不是精确字数审计。本次判据行加在第六章判据表末尾,正文条目 ECR-2611-029 在第二节。

【2026-11-28 状态改判注记】本节按台账自身纪律(状态取值表 `done` 的定义是"已实施且验证证据在案,当前树上仍然生效";第五节维护纪律第 3 条的形态对照;第 1 条"正文七字段写最终正确节点")对四条做全量存在核查后改判,四条均由 `done` 改为 `partial-dropped`:

1. `ECR-2608-010`(标题写二十二件):判据表里该编号只有 19 行,差集三件 —— `enter-plan-mode.md`(上游 `0325b755d` 2026-10-22 删除该文件,`git cat-file -e HEAD:<该路径>` 退出码 128),`exit-plan-mode.md`(2.4.1 合并 `1d8381a5b` 整件取上游版,HEAD 中文字数 0,blob `39fd397ab` 与 `origin/main` 同值),`skill.md`(`2d7c20de1` 的 21 件改动清单里没有它,该文件在 `2d7c20de1^` 与 `2d7c20de1` 同为 blob `a1a66c8ac`,既非本笔改动对象也非零字节文件).**判据表零改动**:这三件在判据表里从来没有行(逐行核对 69 条,`enter-plan-mode`,`exit-plan-mode`,`features/skill/tools/skill.md` 三个特征各零命中),十九条判据全部指向仍生效的十九件,所以改判不需要动判据表,条数保持 69.

2. `ECR-2609-001`:A 点与 B 点仍在位(`compaction-instruction.md` 的 `Context Recovery`,`恢复指针`,`事件日志留存` 三串零命中;`fullCompactionService.ts` 的 `contextSummary: summaryText` 在位),保留死代码三件与行为层行号跟踪仍在位;**C 点作废**——`readTool.ts` event log 引导消息的删除已被 `ECR-2610-001` 反转(该轮取上游整文并保留新版引导句,HEAD 该文件仍有该句且 blob 与 `origin/main` 同值 `35445edfe`);**D 点作废**——`read.md` 事件日志读法句随 `ECR-2610-008` 删除(HEAD 该件 `wire.jsonl` 与 `事件日志` 零命中,`a2652c5da` 版本各 1 次).

3. `ECR-2610-007`:**`exit-plan-mode.md` 三句改写作废**(2.4.1 合并 `1d8381a5b` 整件取上游版;`f7bb984cb` 版本该件 blob `65a2a0f1b`,中文 539 字,HEAD blob `39fd397ab`,中文 0 字且与 `origin/main` 同值);**`permission-mode-auto-enter-reminder.md` 第 4 行改写作废**(上游 `a2afdbc7d` 已写入同义句;2026-11-28 实测该件 HEAD 与 `origin/main` 的差异只剩一行 `Do NOT call AskUserQuestion` → `Do NOT ask the user questions`,即 `ECR-2611-002` 的改写).`profiles.ts` 的 `subagents: ['coder']` 仍在位.

4. `ECR-2611-003`:第 2.4 条五件里四件已与上游逐字相同(`changeNotifierService.ts` `b832e5bdb`,`changeNotifier.test.ts` `a33460b9b`,`agentFile.test.ts` `d9e9cf8c1`,`systemFile.test.ts` `41bfe57c6`,四条 `git rev-parse <rev>:<路径>` 两方同值);剩下一件 `profile-shared.test.ts` 与上游不同(HEAD `e9c9d775e` / 上游 `7b65e0585`)且按 `ECR-2611-005` 保留 `SKILLS_SECTION_INACTIVE_PROSE` 中文版.新历史形态,48 件原样复制,三件手工适配仍生效,故不标 `reverted`.

**另订正两条非状态问题**:

- `ECR-2608-011` 第 2.5 条原写"工具描述四处口语词清理",2026-11-28 实测只剩两处 —— `task-output.md` 的「直接等待」与 `bash.md` 的「不确定」在 `ECR-2610-008` 的整段重写(`ecd9c578b`)里被删(`git show 1bb48d37f:<该件>` 两串各 1 次,`git show ecd9c578b:<该件>` 与本轮 HEAD 均 0 次);`agent.md` 与 `cron-create.md` 两处仍在(各 1 次).
- `ECR-2608-011` 第 2.3 条的三件内联快照里,`loop.test.ts` 已不在(2026-11-28 实测 HEAD 与 `origin/main` 同为 blob `4476c2edc`,HEAD 侧无本线差异;`plan.test.ts` 与 `tool.test.ts` 仍与上游不同,blob 分别为 HEAD `2bc3066f7` / 上游 `3966cea27` 与 HEAD `b31439307` / 上游 `439ae9407`).该条状态不变,只订正件数口径.

**分布影响**:`done` 34 → 30,`partial-dropped` 3 → 7,合计仍 38.改判后当次跑 `python3 kimicode-ecr-check.py --quiet` 得"判据条数 69"与"全部通过",退出码 0,即四条改判与判据表无冲突.(核对口径:判据表 69 行按 `^| ECR-` 前缀逐行解析,`ECR-2608-010` 19 行,`ECR-2609-001` 4 行,`ECR-2610-007` 1 行,`ECR-2611-003` 0 行.)

---

【2026-11-28 判据表维护注记(tower 定制批次立号)】判据表新增 35 行(`ECR-2611-017` 至 `022` 与 `025`,编号区间连续、`023` 与 `024` 未实施故无行),条数由 69 增至 104。加行依据:七笔源码提交已入 HEAD(`80cef98ce` 删写守卫、`3a29957bb` 解除 ASCII 限制、`c86fdf407` 第一层中文化与四层优先序、`bc67033e3` 七份文案中文化、`b43ba79e3` `CODER_ROLE` 中文化、`c553f8178` 注入频率 6/10、`08e5aa10e` 遗留清理),判据核对 HEAD 方可通过。特征串选取按手册 2.10:清理类用「零处」(`may only write inside their own worktree`、`tower-worker write guard`、`hasNonAsciiCharacters`、`overflowOnlyCompactionStrategy`),本线独有新句用「至少 1 处」并对 `origin/main` 逐条实测计数为 0(`not a permission obstacle`、`add a unique ASCII identifier`、`Any language is accepted`、`本段协议不替代用户的长期规则文件`、`TOWER_MODE_DEDUP_MIN_TURNS = 6`、`TOWER_MODE_FULL_REFRESH_TURNS = 10`);整份中文化用「中文至少 N 字」25 行,取值为当次实测汉字数向下取整(脚本 `/tmp/20261128-count-cjk.py`,口径 U+4E00..U+9FFF)。加行后 `python3 kimicode-ecr-check.py --quiet` 全过、退出码 0。条目侧同步回填七笔实施提交 hash、状态行与验证段的「待回填」「待提交后加」标记改为已回填。

【2026-11-30 维护文档拆分注记】维护手册拆为两份:作业规程(`docs/kimi-code定制线维护手册-v4.md`)与参照手册(`docs/kimi-code定制线参照手册.md`),登记为 `ECR-2611-040`。参照手册各节保留其在作业规程中之原编号(3.4、3.6、4.5、4.7、六、八、附录 A、B、C),原节号继续作稳定标识使用。故本文件与索引册中按节号写成之引用**不必同步改写**,读到「手册 3.4」「手册 4.5」「手册 6.2」「手册附录 A」一类引用时,按所引节号到参照手册中查。判据表位置不变,仍在本人所辖第六章,`kimicode-ecr-check.py` 之 `LEDGER` 指向不变。

【2026-12-04 判据表维护注记(ECR-2612-005 立号)】判据表新增一行:`packages/agent-core-v2/test/integration/media/read-media-merged.test.ts` 的中文描述断言,判据「至少 2 处」。该文件为上游本轮 `af183cca00` 新增,本线因 `read.md` 已整份中文化,把两处英文描述断言改为中文首句;特征串为中文,对 `origin/main` 同路径文件 `grep -c` 零命中。判据条数由 158 增至 159,加行后 `python3 kimicode-ecr-check.py --quiet` 须全过。本条同时记录:定制面由 180 件增至 181 件,新增件为测试适配;六个上游已删除包的残留目录经使用者批准以 `gio trash` 移入回收站,处置依据与复查结果见演进图 2.5 同日补记。

【2026-12-05 判据表维护注记(ECR-2612-006 立号)】判据表 24 行改判据,条数仍 159,无需加行。改判依据:上游 `dc4014accf`(PR #5722)把 13 个独立 tower 工具重构为单一 `TowerExec` 沙箱,删除 `features/tower/tools/` 整个目录;`827dc5f507`(PR #4845)删除 `packages/minidb`;`aa25c2e99c`(PR #5984)把 `test/agent/toolSelect/` 迁至 `test/features/toolSelect/`。逐条处置:一、23 行改为「路径不存在」——`ECR-2609-001` 的 `contextTranscript.test.ts`,`ECR-2611-017` 的 `spawnTool.ts`,`ECR-2611-018` 的 `plan.ts`,`ECR-2611-019` 的 13 份 `tools/*.md`,`ECR-2611-023` 的 `spawnTool.ts`/`statusTool.ts`/`statusReader.ts`,`ECR-2611-024` 的两行 `spawnTool.ts`。二、`ECR-2611-002` 的 `plan.test.ts` 与 `ECR-2611-008` 的 `settle.test.ts` 改为「与上游相同」(两件经 `take-upstream` 取上游版,定制消失但文件仍在)。三、`ECR-2611-008` 的 `toolSelect.e2e.test.ts` 改路径为 `test/features/toolSelect/` 并改判据为「与上游相同」。五条总表状态同步:`ECR-2611-017`/`018`/`019`/`023` 改 `partial-dropped`,`ECR-2611-024` 改 `dropped`。改判后 `python3 kimicode-ecr-check.py --quiet` 判据 159 条全过、退出码 0。定制面由 181 件降至 132 件(上游删除 46 件定制件、本线新增 0 件)。tower 中文化与三处行为定制的重建另立新号,清单见 `tmp/ai-sessions/20261205-05-tower重建清单.md`。

【2026-12-10 判据表维护注记(ECR-2612-010 立号)】本轮判据表零改动:168 条判据全部原样通过(`python3 kimicode-ecr-check.py` 逐条输出、退出码 0,上游引用 `25a619c3`)。为什么不用改:`dbaeb49a8b`(#6137)删除旧 Desktop E2E 全套与三个 workflow、`fa87436e8a`(#6085)把 `agent/loop/toolSelectPolicy.ts` 迁至 `features/toolSelect/`、`c365bc7928`(#6189)删除 `kap-server` 环境路由两件,这些路径均不在判据表内;判据表 168 行逐条核对,路径存在、特征串命中、blob 比对符合。上一轮因上游前进失配的 3 条「与上游相同」判据(`ECR-2611-005` 两件、`ECR-2611-008` 一件)随本轮更新恢复通过。定制面 147 件,与上一轮同值(上游未删除本线定制件,本线未新增定制件)。
【2026-12-11 判据表维护注记(ECR-2612-011/012/013 立号)】判据表三条改判据、新增 15 行,条数由 168 增至 183。改判三条:`ECR-2608-003` 的 `COMPACT_USER_MESSAGE_MAX_TOKENS = 2` 与 `COMPACT_USER_MESSAGE_HEAD_TOKENS = 1`,`ECR-2608-004` 的 `本次压缩已将此前的用户原始消息移出上下文`,路径均为 `compactionHandoff.ts`,判据由「至少 1 处」改为「零处」。改判依据:上游 `37e1da286b`(PR #6087)把保留策略自 `compactionHandoff.ts` 迁至 `compactionRetention.ts`,三条判据的承载对象在新路径;`ECR-2608-003` 状态改 `superseded`,`ECR-2608-004` 维持 `done` 并加期后注记。新增 15 行:`ECR-2612-012` 四行(新常量、新文案与两份模板),`ECR-2612-013` 十一行(tower 十件与 `agent.md` 各一条)。特征串逐条对上游 `e9370caa` 同路径副本实测零命中(脚本 `tmp/py/20261211/verify-criteria-strings.py`)。定制面由 147 件增至 149 件,新增两件为 `compactionRetention.ts` 与 `read-merged.md`。

【2026-12-11 判据表维护注记(ECR-2612-015/016 立号)】判据表三行改阈值、新增五行,条数由 183 增至 188。改阈值三行:`ECR-2608-010` 的 `cron-create.md`、`cron-delete.md`、`cron-list.md`,判据由「中文至少 50 字」分别改为「中文至少 149 字」「中文至少 40 字」「中文至少 40 字」,取值为重译后实测汉字数(187、51、50)的 80% 向下取整,口径与 `ECR-2611-029` 及 `ECR-2611-030` 一致;改判依据是重译后 `cron-list.md` 恰为 50 字,原阈值无余量,译文微调即会误报定制失效。新增五行:`ECR-2612-015` 三行「零处」(特征串 `抖动行为`、`续期模式`、`ageDays`,语义为旧版长描述已清除),`ECR-2612-016` 两行(`text: 'ecks'` 零处、`toHaveLength(4)` 至少 1 处)。五条特征串对本线 HEAD 与上游 `e9370caa` 同路径副本逐条实测(脚本 `tmp/py/20261211/verify-new-criteria.py`):`抖动行为`、`续期模式`、`ageDays`、`text: 'ecks'` 四串两侧均零命中,`toHaveLength(4)` 本线 1 处、上游 0 处。定制面件数不变(两笔改动落在既有定制件上,未新增定制件)。

【2026-12-11 判据表维护注记(ECR-2612-017 立号)】判据表四行改阈值、新增四行,条数由 188 增至 192。改阈值四行:`ECR-2608-010` 的 `create-goal.md`、`get-goal.md`、`set-goal-budget.md`、`update-goal.md`,判据由「中文至少 50 字」分别改为「中文至少 173 字」「中文至少 39 字」「中文至少 72 字」「中文至少 107 字」,取值为重译后实测汉字数(217、49、91、134)的 80% 向下取整;改判依据是 `get-goal.md` 重译后为 49 字,原阈值 50 已不满足。新增四行:`ECR-2612-017` 四行「零处」,特征串 `创建一个持久的结构化目标`、`在决定是否继续工作、报告完成`、`受支持的单位`、`三个取值各有明确条件`,语义为精简前版本的内容已清除。四条特征串对本线 HEAD 与上游 `e9370caa` 同路径副本逐条实测:上游 `cca9bae3d7` 起四件已精简,两侧均零命中。定制面件数不变。

【2026-12-11 判据表维护注记(ECR-2612-018 立号)】判据表两行改阈值、新增两行,条数由 192 增至 194。改阈值两行:`ECR-2608-010` 的 `task-output.md` 与 `task-wait.md`,判据由「中文至少 50 字」分别改为「中文至少 68 字」「中文至少 353 字」,取值为重译后实测汉字数(85、442)的 80% 向下取整。新增两行:`ECR-2612-018` 两行「零处」,特征串 `任务已进入终态时，元数据会说明其结束原因` 与 `必填，单位是秒，按任务的预期时长选值`,语义为上游已删的说明已清除;两串于本线与上游 `e9370caa` 同路径副本均零命中。定制面件数不变。

【2026-12-11 判据表维护注记(ECR-2612-019 立号)】判据表新增一行,条数由 194 增至 195。`ECR-2612-019` 一行,特征串 `当前工作目录的目录列表如下：`,判据「至少 2 处」,对应 `testkit-model.test.ts` 第 178 行 `toContain` 与第 179 行正则两处改动;该串于上游 `e9370caa` 同路径副本零命中。定制面由 149 件增至 150 件,新增件为 `testkit-model.test.ts`(由零定制包转为定制件,依据见参照手册第四节第三类「零至二次」档)。

【2026-12-12 判据表维护注记(ECR-2612-023/024/025 立号)】判据表新增一行,条数由 195 增至 196,另两条不设行。新增一行为 `ECR-2612-025`:路径 `kimicode-sync.py`,特征串 `upstream_removed = set(read_list`,判据「至少 1 处」,对应 `cmd_finish` 第二段对上游删除清单的白名单放行;该文件不在上游树内(2026-12-12 当次 `git cat-file -e origin/main:kimicode-sync.py` 退出码 128,报「不在 origin/main 中」),特征串天然为本线独有。`ECR-2612-023`(第 42 轮同步)不设行,本轮无新增源码定制;`ECR-2612-024`(read 两件滞后修补)不设行,两件字数判据已由 `ECR-2608-010` 的「中文至少 50 字」覆盖,本次只删一句、补两处具名。加行与两条不设行的依据分别见各条目第 6 字段。定制面 151 件,与同步前同值(上游未删除本线定制件,本线未新增定制件;read 两件与脚本的改动均落在既有定制件上)。

【2026-12-13 判据表维护注记(ECR-2612-026 立号)】判据表新增一行,条数由 196 增至 197。新增一行为 `ECR-2612-026`:路径 `packages/agent-core-v2/src/features/tower/injection/towerModeInjection.ts`,特征串 `findLastFullInjection`,判据「至少 1 处」。该特征串于上游 `origin/main` 同路径副本实测零命中(`git grep -n 'findLastFullInjection' origin/main -- <路径>` 退出码 1),于本线修复前 HEAD 亦零命中,本线工作区命中 2 处(函数定义与调用),为本线独有。加行后 `python3 kimicode-ecr-check.py --quiet` 须全过。本条不新增定制件:改动落在既有定制件 `towerModeInjection.ts` 与其测试上。同批对 `ECR-2611-022` 与 `ECR-2611-027` 各追加一段期后注记,说明 20/40 常量不变、判定逻辑由本条修复。

【2026-12-16 判据表维护注记(ECR-2612-028 立号)】判据表一行改判据、新增一行,条数由 197 增至 198。改判一行为 `ECR-2608-012` 的 `packages/agent-core-v2/src/agent/tools/edit/edit.md`:特征串「一次只进行一个 Edit 调用」由「至少 1 处」改为「零处」,依据是该句已由 ECR-2612-028 删除并改写为调用规则;新增一行为 `ECR-2612-028` 的同一路径,特征串「同一次回复中可以发出多个 Edit 调用」,判据「至少 1 处」,该串于上游 `origin/main` 同路径副本实测零命中。同批 `ECR-2608-012` 状态改判 `partial-dropped`,依据见该条期后注记。

【2026-12-16 判据表维护注记(ECR-2612-029 立号)】判据表两行改判据、新增 23 行,条数由 198 增至 221。改判两行为 `ECR-2608-012` 的 `packages/agent-core-v2/src/agent/tools/os/read/read.md` 特征串「逐个读取」与 `packages/agent-core-v2/src/agent/tools/read-media-file/read-media.md` 特征串「一次只读取一个文件」,均由「至少 1 处」改为「零处」,依据是该两处并行限制句已由 ECR-2612-029 删除并改写。新增 23 行为 `ECR-2612-029` 对 `read.md`、`read-merged.md`、`read-media.md`、`bash.md`、`bashTool.ts`、`read.ts`、`mergedDefinition.ts`、`profile-shared.ts`、`task-output.md`、`task-wait.md` 与内置技能 `update-config.md`、`custom-theme.md`、`consolidate/SKILL.md`、`import-from-cc-codex.md`、`mcp-config.md`、`write-goal.md` 的判据。新增特征串逐条对 HEAD 文件核对(脚本 `tmp/py/20261216/verify-029-criteria.py`),均为预期命中或预期零命中。同批 `ECR-2608-012` 状态行更新为 028 与 029 后的失效点说明;状态分布重算依据见本条记录。
【2026-12-17 判据表维护注记(ECR-2612-030 立号)】判据表 24 行改路径、新增 2 行,条数由 221 增至 223。改路径依据:上游 `5a54ad8bb9`、`d3f177ff34`、`4021accfc6` 分别把压缩、子代理与 agent 任务运行时及工具迁入 `src/features/`;本线 12 件定制随迁至新路径,判据表不删行、只改路径:`ECR-2608-001` 1 行(`features/compaction/compaction-instruction.md`)、`ECR-2608-009` 1 行(`test/features/compaction/fullCompaction.test.ts`)、`ECR-2608-010` 5 行(`features/subagent/tools/agent/agent.md`、`features/task/tools/task-{list,output,stop,wait}/task-{list,output,stop,wait}.md`)、`ECR-2609-001` 1 行(`features/compaction/fullCompactionService.ts`)、`ECR-2610-001` 1 行、`ECR-2611-020` 2 行(`features/subagent/tools/agent/agent-background-{disabled,enabled}.md`)、`ECR-2611-025` 1 行、`ECR-2611-026` 3 行、`ECR-2611-030` 2 行、`ECR-2611-033` 1 行、`ECR-2612-012` 1 行、`ECR-2612-013` 1 行、`ECR-2612-018` 2 行、`ECR-2612-029` 2 行。新增 2 行为 `ECR-2612-030` 对 `goal-blocked-reminder.md` 特征串「除非使用者明确要求继续该目标」至少 1 处,与 `tower.ts` 特征串「本会话中不可用」至少 1 处。同批 `docs/kimi-code定制清单.md` 12 行路径、`docs/kimi-code定制线维护手册-v4.md` 第 358 与 378 行、`docs/kimi-code定制线参照手册.md` 第 171 行、`docs/kimi-code-tower模式说明书.md` 第 255 行与 `kimicode-sync.py` 第 592 行同步更新。
【2026-12-18 判据表维护注记(ECR-2612-031 立号)】判据表一行改判据、新增 3 行,条数由 223 增至 226。改判一行为 `ECR-2610-008` 的 `packages/agent-core-v2/src/agent/tools/os/bash/bashTool.ts`:特征串由 `MAX_BACKGROUND_TIMEOUT_S: String(` 改为 `DEFAULT_TIMEOUT_S: String(`,依据是上游 `a56f12b14d`(#6466)移除后台默认超时并删除 `DEFAULT_BACKGROUND_TIMEOUT_S` 常量,本线模板不再引用后台超时变量,renderPrompt 变量表删除 `DEFAULT_BACKGROUND_TIMEOUT_S` 与 `MAX_BACKGROUND_TIMEOUT_S` 两变量、保留 `DEFAULT_TIMEOUT_S` 与 `MAX_TIMEOUT_S`;新特征串本线命中 1 次、上游零命中。新增 3 行为 `ECR-2612-031` 对 `bashTool.ts` 特征串「后台命令默认不设超时」、`update-config.md` 特征串「只有一个候选时自动绑定」、`exec.md` 特征串「中最新的 subagent 模型通知」,均至少 1 处,三条特征串本线各命中 1 次、上游各零命中。同批 `ECR-2610-008` 条目追加 2026-12-18 期后注记。
【2026-12-19 判据表维护注记(ECR-2612-032 立号)】本轮判据表零改动,条数保持 226,既有 226 条全部通过(`python3 kimicode-ecr-check.py` 退出码 0)。依据:本轮同步未新增定制,交集冲突件 `packages/agent-core-v2/src/features/compaction/fullCompactionService.ts` 按定制内容类重打本线既有三处(页脚摘除与 `usageAnchored ?? estimated`),已有判据 `ECR-2609-001`(`contextSummary = recoveryFooter` 零处)、`ECR-2611-026`(`attempt.summaryOutputTokens` 至少 1 处、`contextSummary = recoveryFooter` 零处)、`ECR-2611-033`(`return usageAnchored ?? estimated;` 至少 1 处)覆盖并通过;其余交集件 `towerService.ts`、`useKimiWebClient.ts`、测试件与棘轮基线的既有判据(`ECR-2611-017`、`ECR-2612-013`、`ECR-2611-034`、`ECR-2608-009` 等)均通过。同批 `ECR-2609-001` 条目追加 2026-12-19 期后注记。

【2026-12-23 判据表维护注记(ECR-2612-033 立号)】判据表两行改判据、新增一行,条数由 226 增至 227。改判两行:`ECR-2611-020` 的 `packages/agent-core-v2/src/features/subagent/tools/agent/agent-background-disabled.md` 由「中文至少 45 字」改为「路径不存在」,依据是上游 `02577dda3c`(#6647)删除该文件,按手册 4.4 不恢复;`ECR-2611-034` 的路径由 `packages/app-client/src/client/useKimiWebClient.ts` 改为 `packages/app-client/src/composables/useMainTurnLifecycle.ts`,特征串不变,依据是上游 #6677 至 #6683 七笔 hooks 重构把 `onMainNotice` 迁入新文件、本线例外随之迁移。新增一行为 `ECR-2612-033` 的 `packages/agent-core-v2/src/app/agentProfileCatalog/runtime-context.md`,特征串「专用工具会跳过版本控制元数据」,判据「至少 1 处」;该文件为上游 `a0a1afabbb`(#6563)从 `system.md` 拆出的新增文件,本线中文化后成为新定制件,特征串于上游同路径副本实测零命中(`git show 93c9c80260:<路径> | grep -c` 退出码 1)、本线 HEAD 命中 1 次。同批 `ECR-2611-020` 改判 `partial-dropped` 并追加期后注记,`ECR-2611-034` 追加期后注记。加行后 `python3 kimicode-ecr-check.py` 退出码 0(227 条全部通过)。

【2026-12-23 判据表维护注记（ECR-2612-033 出包前复验）】两条判据随实现与测试清理改形态，条数仍 227。其一，`ECR-2611-026` 的 `packages/agent-core-v2/test/features/compaction/fullCompaction.test.ts` 特征 `ISessionTokenCountingService` 由「至少 1 处」改为「零处」：上游 `000d2953e9`(#6724) 改写该测试后三路合成残留的未使用导入已清理，该特征不再存在；语义改为「这处残留未复活」。其二，`ECR-2611-035` 的 `packages/agent-core-v2/src/features/notify/sessionNotify.ts` 特征由 `includes(NOTIFY_USER_GUIDANCE)` 改为 `可用时，主动使用它`（该串不含反引号，避免判据行正则失配）：上游 `a0a1afabbb`(#6563) 删除该常量，本线历史会话判定改用中文字面串，定制仍在但载体变化。改后 `python3 kimicode-ecr-check.py --quiet` 退出码 0（227 条全部通过）。
【2026-12-25 判据表维护注记（ECR-2612-034 立号）】判据表四类六行改判据，条数仍 227。其一，`ECR-2610-008` 的 `packages/agent-core-v2/src/agent/tools/os/bash/bashTool.ts` 特征 `DEFAULT_TIMEOUT_S: String(` 由「至少 1 处」改为「零处」，依据上游 `673a0f7bf3`(#6774) 删除超时注入机制、本线跟随删除（四变量注入自 2026-10-31 至此全部退出）。其二，`ECR-2611-002` 的 `packages/agent-core-v2/test/features/plan/plan.test.ts` 由「至少 1 处」改为「路径不存在」，依据上游 `d5587227cf`(#6848) 删除该文件、按手册 4.4 不恢复。其三，`ECR-2611-034` 三行路径由 `packages/app-client/...` 改为 `apps/desktop/src/renderer/client/composables/useMainTurnLifecycle.ts` 与 `apps/desktop/tests/renderer/client/conversation-events.test.ts`，特征串不变，依据上游 `a27b18226e`(#6801) 展平 app-* 包、本线定制按 4.3 随迁。其四，`ECR-2612-005` 的 `packages/agent-core-v2/test/integration/media/read-media-merged.test.ts` 由「至少 2 处」改为「至少 1 处」，依据上游 `80264186bb`(#6769) 重写该测试、冲突处置取上游新结构后本线特征串只剩 1 处。四条条目各追加 2026-12-25 期后注记。改后复跑 `python3 kimicode-ecr-check.py` 报 7 条不通过：`ECR-2611-005` 四行「与上游相同」因上游在 `3afb31273c..24a51a0a32` 之间又改这四件（第二批合入后应恢复），`ECR-2611-034` 三行因新址定制当时未提交（提交后应通过）。
【2026-12-25 判据表维护注记（覆盖面补齐）】按使用者当次要求核查判据覆盖面：定制面 154 件中 103 件有判据行、51 件无。51 件分四类：`docs/` 本线文档 12 件（判据表只覆盖源码与测试文件，按既有口径不设）；脚本与基建 7 件（`kimicode-ecr-check.py`、`kimicode-ledger-field-check.py`、`kimicode-package.py`、`kimicode-backup-repo.sh`、`kimicode-ledger-fields.json`、`oxlint-ratchet.json`、`instructions.json`，同口径不设）；测试适配 32 件（判据由所适配条目的源码判据承载，按「测试适配随其所适配之条目登记」不单设）；源码中文常量 6 件（本轮补齐：`goalInjection.ts`、`compactionInstruction.ts`、`towerRateLimitService.ts`、`protocol/git.ts`、`tower/flag.ts`、`protocol/frontmatter.ts`）。补行依据为六串对 `origin/main` 同路径副本零命中、本线各命中 1 次。条数由 227 增至 233。
【2026-12-25 判据表维护注记（ECR-2612-035 立号）】判据表五条改判据，条数保持 233。`ECR-2611-005` 两行（`SKILLS_SECTION_INACTIVE_PROSE`、`使用用户主动发起的 skill 命令`）由「至少 1 处」改「零处」，依据上游 `885e1d5659`(#7016) 删除该常量并重写该测试、本线旧版基于已删的 `systemPromptVars` 而整件取上游版。`ECR-2612-019` 一行改「零处」，依据目录列表已移出系统提示、`testkit-model.test.ts` 冲突段取上游英文断言。`ECR-2612-029` 一行特征串由「内置工具（Read、Write、Edit）」改「内置工具（Read、Write、Edit、Glob、Grep）」，依据上游在 `WINDOWS_NOTES` 补 `Glob`、`Grep` 两工具。`ECR-2612-033` 一行路径由 `runtime-context.md` 改 `system.md`、特征串不变，依据上游 #7016 删除该文件并把机密保护句迁入 `system.md`；同条状态改判 `partial-dropped`。四条各追加 2026-12-25 期后注记。改后 `python3 kimicode-ecr-check.py --quiet` 退出码 0（233 条全部通过）。
【2026-12-26 判据表维护注记（ECR-2612-036 立号）】判据表零改动，条数保持 233。本轮上游同步交集 M 6 件（冲突 1、自动合成 5），未删除或移动定制件，现有判据在同步后树上全部命中（`python3 kimicode-ecr-check.py` 233 条全部通过）；`AGENTS.md` 新增上游 canary 规则一句随 ECR-2612-003 既有 `AGENTS.md` 判据覆盖，不单加判据行。
【2026-12-26 判据表维护注记（ECR-2612-037 立号）】判据表新增一行，条数由 233 增至 234。`ECR-2612-037` 对 `packages/agent-core-v2/src/agent/environmentBinding/environmentSnapshotReminder.ts` 特征串 `The directory listing of current working directory is:` 判「零处」；该串在上游 `origin/main` 同路径副本命中 1 次（`git grep -c` 实测），语义为「引擎状态提醒里的工作目录树代码块未复活」。同批给 `ECR-2612-019` 追加期后注记，其「零处」判据不变。`ECR-2612-037` 代码提交前 `kimicode-ecr-check.py` 因读取 HEAD 该串仍存在而报 1 条不通过，代码提交后转绿。
【2026-12-26 判据表维护注记（ECR-2612-038、ECR-2612-039 立号）】判据表新增三行，条数由 234 增至 237。`ECR-2612-038` 加一行：环境提醒源文件特征串 `当前运行在 **` 判「至少 1 处」（上游零命中）。`ECR-2612-039` 加两行：`kimicode-package.py` 特征串 `key = e["head"]`、`kimicode-sync.py` 特征串 `if index in hit_set else line` 各判「至少 1 处」（两脚本均不在上游树内）。`ECR-2612-037` 判据「零处」在中文化后仍成立（英文引导句已随去目录树删除）。三条均在源码/脚本提交后跑 `python3 kimicode-ecr-check.py` 核验通过。另同步修订第五节维护纪律第 6 条与参照手册第九章中「文件头『本文件的历史注记』」的过时位置描述：历史注记早已整体移入第七章，新注记追加于第七章末尾（本条同时按惯例在判据表后附一段）。
