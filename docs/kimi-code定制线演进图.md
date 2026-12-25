# kimi-code 定制线演进图

本文是给用户本人看的一篇说明，不是作业程序。作业程序在 `docs/kimi-code定制线维护手册-v4.md`，判据与查表在 `docs/kimi-code定制线参照手册.md`，逐条改动登记在 `docs/kimi-code定制线ECR变更台账.md`。本文只回答五个问题：

1. 从 2026-08-25 到现在，这条线做过几次上游同步，每次上游是哪个版本；
2. 这条线现在由哪些改动组成，每类改在哪个文件、影响什么、登记在台账哪一条；
3. 每一段在干什么，遇到过什么障碍，做过什么决定；
4. 历史上真正出过错的地方有哪几处，错在哪一步，被什么发现，怎么修的；
5. 现在停在哪里，有哪几件事在等你决定。

读法建议：想查"我改过什么"看第二部分；想查"这段为什么这么定"看第三部分；想在下次会话里避免重犯错误看第四部分；想知道现在要不要动手看第五部分。

## 关于本文的事实来源与三种标注

本文的时间线、hash、笔数、行数分两批取得：**第 1 至第 18 轮的数字来自 2026-11-13 与 2026-11-21 的当次命令输出与当次 `Read`；第 19 轮与"现行状态"那批数字来自 2026-11-25 的当次实测**。凡同一个数值在新旧两批之间冲突，一律以 2026-11-25 那批为准（第五部分 5.0 与文末核对清单逐项列了 2026-11-25 的实测结果）。核对用的命令集中在下面这张清单里，任何人都可以原样重跑得到同一份输出：

| 用途 | 命令原文（都在 `/home/rz/Openwrt Developer/kimi-code` 下执行） |
|---|---|
| 当前分支与提交 | `git branch --show-current`；`git rev-parse --short=9 HEAD` |
| 工作区状态 | `git status --short --untracked-files=no` |
| 现行形态的合并提交 | `git log -n 50 --format='%h %p %s' --merges HEAD` |
| 归档形态的合并提交 | `git log -n 50 --format='%h %p %s' --merges archive/rz-custom-merge-20261111` |
| 上游还剩多少笔没合并 | `git rev-list --count HEAD..origin/main` |
| 本线自有提交总数 | `git rev-list --count origin/main..HEAD` |
| 某轮同步的笔数 | `git rev-list --count <基点>..<上游侧父>` |
| 某轮同步的规模（**本表统一用这一种口径**） | `git diff --no-renames --shortstat <基点>..<上游侧父>`（两点、`--no-renames`，与 `kimicode-sync.py plan` 同口径） |
| 定制面件数与分布 | `git diff --no-renames --name-status <本轮上游树提交>..HEAD` |
| 台账条目数 | `grep -c '^### ECR-' docs/kimi-code定制线ECR变更台账.md` |
| 定制存在核查 | `python3 kimicode-ecr-check.py` |
| 上游当前头与版本 | `git rev-parse origin/main`；`git show origin/main:apps/kimi-code/package.json` 后 `grep -n '"version"'` |
| 本地版本号 | `grep -n '"version"' apps/kimi-code/package.json` |
| 进入模型上下文的提示词文件 | `grep -rn '?raw' --include='*.ts' packages/agent-core-v2/src apps/kimi-code/src`（逐条解析路径后去重） |
| 外置盘备份份数与最新归档 | `ls -1 /media/rz/284A-3698/kimicode-repo-backups/*.tar \| wc -l` 与 `ls -1t` 的第一行 |

**规模口径为什么不统一是错的**：`git diff A..B` 会把本线的定制改动也算进差异（A 是本线提交时），`git diff A...B` 用合并基点、只算上游那一侧的改动。两种口径算出的数字在同一轮可以差一倍（实测第 17 轮：两点 `--no-renames` 是 827 文件 / +35971 −32693，三点是 665 文件 / +17533 −14255）。本文的规模表统一取**两点 `--no-renames`**，理由是它与 `kimicode-sync.py plan` 打印的"上游本轮改动"同口径，执行者可以直接对照 `plan` 的输出核对。表里每个数字都注明用的是哪一种。

本文把内容分成三类，互相不混写：

- **已做的事实**：当次命令或当次读文件能证明的，直接陈述并附证据。
- **当前在等的决定**：用户还没有答复的事项，写在第五部分，其余部分不夹带。
- **还没验证的猜测**：材料里写成"推测""待验证"的，本文照原样标注"记录称……本次未验证"或"待验证"，不当结论用。

正文里出现的"记录称"一律表示：CONTEXT 文件里有这条记载，但本文没有重新验证它；"本次实测"表示这条是当次命令输出。

### 本文读过的材料与没读的材料

读过的（分三批：**第 1 批 2026-11-13 / 2026-11-21**，第 17 与第 18 轮当时；**第 2 批 2026-11-25**，第 19 轮当时；**第 3 批 2026-11-26**，第 20 轮当时）：

- **第 1 批**规则类：0802 仓 `docs/01-rules.md`（154 行全文）、`.kimi-code/skills/05-naming-discipline.md`（67 行全文）、0802 仓 `docs/SYSTEM.md`（242 行全文）。
- **第 1 批**手册与台账：维护手册全文（2026-11-13 第 17 轮后 1336 行，分七段读完）、台账全文（740 行，分四段读完）、清单全文（296 行，分三段读完）。
- **第 1 批**上游 CI/CD：`.github/workflows/` 下十个文件，合计 1173 行，逐个读完。
- **第 1 批**源码与配置核对点：`compaction-instruction.md`、`compaction-summary-prefix.md`、`compactionHandoff.ts`、`fullCompactionService.ts` 的 `renderRecoveryFooter` 定义、当时的 `packages/core/src/tool/args-validator.ts` 三处 `coerceTypes`、当时的 `profiles.ts` 第 91 行、五件工具描述行数、`apps/kimi-code/package.json` 第 3 行、`.gitignore` 的 tmp 规则行。
- **第 2 批**四份本线文档**全文重读**（手册 1388 行、台账 903 行、演进图 700 行、清单 304 行，各分 2 至 3 段；四份的行数是 2026-11-25 时点值，2026-11-27 手册重写后已变）。**这一批是本文 2026-11-25 修订的依据**。
- **第 2 批**源码与配置核对点（2026-11-25 逐个复跑）：`compaction-instruction.md`（33 行）、`compaction-summary-prefix.md`（6 行）、`compactionHandoff.ts` 的七个 `COMPACT_USER_MESSAGE` 行（10、11、91、92、220、242、243）、`fullCompactionService.ts` 的 `renderRecoveryFooter`（942 行，无调用方）与 `renderContextRecoveryPointer`（`contextRecovery.ts:13`、`fullCompactionService.ts:50` 与 `:947`）、`packages/core/src/tool/args.ts` 的 `coerceTypes`（13 行）、`profiles.ts` 的 `subagents`（100 行）、五件工具描述行数（39/20/15/16/9）、`apps/kimi-code/package.json` 第 3 行（`2.7.4-custom`）、`origin/main` 的版本行（`2.7.3`）、`.gitignore` 的 7 处 tmp 行、`apps/kimi-code/package.json` 的出包脚本定义（第 58、60、63 行）、`scripts/native/package.mjs`（52 行）、`scripts/native/build.mjs`（55 行）、`scripts/native/05-verify.mjs`（44 行）。
- **第 2 批**git 事实（下面这些是 2026-11-25 当时的值，现值见第 3 批与 5.0 表）：现行形态 4 笔 merge（`git log -n 50 --format='%h %p %s' --merges HEAD`）、归档分支 7 笔 merge（同一个命令换分支）、61 件定制面与分布、30 条台账、79 件 `?raw` 提示词文件、22 份备份 tar、17 个 workflow 合计 2600 行、13 轮同步的规模数字**逐轮重跑两种口径比对**（脚本 `tmp/py/20261125/evo-shortstat-compare.py`）。
- **第 1 批**全量回归：第 17 轮根配置 864 文件 17570 用例两次（首次 18 文件 103 用例失败、出包前复跑 18 文件 95 用例失败）与第 16 轮 861 文件 17516 用例（18 文件 133 用例）、三处单独复跑（preflight、minidb、pi-tui）。
- **第 3 批**四份本线文档的**改动部分通读**（不是全文重读：本轮只改手册 138 行、台账 60 行、清单 14 行、演进图 128 行，逐处读过并核对上下文；行数同为 2026-11-25 时点值）。
- **第 3 批**当次实测：`git ls-tree` 的两面残留目录（packages 24 / apps 4）、`git log -n 50 --merges` 的 5 笔、`git rev-list --count` 的两组数（上游 51 笔、本线 59 笔）、17 个 workflow 的 `on:` 段逐个提取（脚本 `tmp/py/20261126/extract-on.py`）、`%20` 风险点的两条 grep（152 行、5 处）、`grep -c` 的判据条数（68 条）、四份文档的 `wc -l`。
- **第 3 批**全量回归（1610 文件 / 29803 用例 / 1565.89 秒）与 22 件失败文件的 blob 比对（脚本 `tmp/py/20261126/compare-blobs.py`）。

**没读的材料**（读者要知道本文没覆盖到哪里）：

- `tmp/ai-sessions/` 下五份专题长文档（压缩机制研究、mimo 参数探索、出包工作流设计、源码重验记录、历史重组操作档案）没有逐篇全文读；本图相关处只用它们被 CONTEXT 引用的片段。**`tmp/` 非永久保留，这些指针可能失效。**
- 各包的包级 `AGENTS.md`：第 2 批只读了 `kimi-code/AGENTS.md`（214 行）与 `docs/AGENTS.md`（148 行）与 `apps/kimi-code/AGENTS.md`（74 行），其余包级文档未读。
- 上游 `origin/release/2026-11-25` 的那批提交（本轮实测 17 笔与 main 分叉）：只读了 `git rev-list` 与 `git merge-base --is-ancestor` 的判定结果，以及 `75a378d16`（revert `default_swarm_mode`）与 `2b1b095f3`（原始特性）两笔的标题与正文，其余 15 笔的改动内容未逐件读。
- **现役二进制只读了版本号，没比对二进制本体**：`~/.kimi-code/bin/kimi --version` 第 2、3 批各执行过，输出 `2.7.4-custom`（现役程序本轮未替换，见 5.0 表）。

---

## 第一部分：一张总图

### 1.1 完整时间线

现行历史形态自 2026-11-11 起:每轮同步产生两笔提交(上游树提交 + ECR 层提交),不再用旧式 merge。但**上游树提交本身仍是一笔 merge**(它的树等于上游,第二父是上游端点),所以 merge 笔数随轮次增长:2026-11-27 第 25 轮后 HEAD 祖先链里有 **10 笔**(`49719c7b6` 第 25 轮、`af326c634` 第 24 轮、`173fbbebc` 第 23 轮、`0facc3cc0` 第 22 轮、`bc1dbb60e` 第 21 轮、`4a9a7b299` 第 20 轮、`35b631859` 第 19 轮、`6ced27400` 第 18 轮、`90e9c88e8` 第 17 轮、`0f7f85a54` 第 16 轮)。下表的早期形态(每轮同步一笔普通 merge)已归档到 `archive/rz-custom-merge-20261111`,只作追溯。

**第一段：merge 形态（2026-08-25 至 2026-11-10，已归档）**

```
2026-08-25  建立 rz-custom 分支（起点提交 243f34832，上游 0.38.0）
     |
     +-- 08-26 02:56  68f791c63   上游 12 笔   0.38.0
     +-- 08-26 15:32  b0d6e2c798  上游  3 笔   0.38.0
     +-- 08-26 20:12  be9d68d3a   上游  4 笔   0.38.0
     +-- 08-27 20:34  dfa37a829   上游 17 笔   0.39.0
     |     上面四个合并已不在任何现存分支的祖先链里：2026-08-28 04:36
     |     做过一次历史整理，把 44 笔本地提交重写成 8 笔，这四个随之离开。
     +-- 08-29 22:59  78547e2c1   上游 15 笔   0.39.1
     +-- 09-03 19:46  cc4b6a347   上游 71 笔   0.40.1
     +-- 09-05 03:45  d67b918bc   上游 12 笔   0.41.0
     +-- 10-14 23:08  7228a3a9c   上游 234 笔  2.1.1
     +-- 10-31 01:41  1d8381a5b   上游 104 笔  2.4.1
     +-- 11-10        f52d86bb5   上游 2.5.2
     +-- 11-10        1016fa3ca   上游 2.5.2 之后 6 笔
```

**第二段：现行形态（2026-11-11 起，两笔提交一轮）**

```
2026-11-11  f8a7cc771  定制面压成单一历史 ECR 层，基底换到 2.5.3（7490d07d3）
2026-11-13  0f7f85a54  第 16 轮：上游树提交（树等于 f407c52e3 的树，2.6.0）
            790f3e5c6  ECR 层提交（58 件定制）
2026-11-13  90e9c88e8  第 17 轮：上游树提交（树等于 8d939f7dc 的树，2.6.1）
            f2f6c6cd1  ECR 层提交（57 件定制）
2026-11-21  6ced27400  第 18 轮：上游树提交（树等于 83e4dde93 的树，2.7.2）
            fe6c8086e  ECR 层提交（59 件定制）
2026-11-25  35b631859  第 19 轮：上游树提交（树等于 48cdb62be 的树，2.7.3）
            00b2694cd  ECR 层提交（61 件定制）
2026-11-26  4a9a7b299  第 20 轮：上游树提交（树等于 90c3ca6b0 的树，2.8.0）
            7852a3e35  ECR 层提交（60 件定制；重录后定制面回到 61）
```

**核对手上这份历史形态的两条命令**：

```sh
git log -n 50 --format='%h %p %s' --merges HEAD
git log -n 50 --format='%h %p %s' --merges archive/rz-custom-merge-20261111
```

2026-11-26 实测：第一条输出 5 行（`4a9a7b299`、`35b631859`、`6ced27400`、`90e9c88e8`、`0f7f85a54`），第二条输出 7 行（`1016fa3ca`、`f52d86bb5`、`1d8381a5b`、`7228a3a9c`、`d67b918bc`、`cc4b6a347`、`78547e2c1`)。早期四个合并（`68f791c63`、`b0d6e2c798`、`be9d68d3a`、`dfa37a829`）在 2026-08-28 历史整理时离开祖先链，对象还在对象库但 `git merge-base --is-ancestor` 对它们返回非零。历史整理的记录在 `tmp/ai-sessions/CONTEXT-20260828-01.md` 第 130 行与第 131 行（`tmp/` 非永久保留，只作线索）。

**为什么这张图必须分成两段**：2026-11-11 换历史形态后，"本线有几笔 merge"这个问题的含义变了——现行形态下每轮同步产生两笔提交，其中上游树提交本身就是一笔 merge（第二父是上游端点），所以 merge 笔数会随轮次稳定增长（第 16 轮时 1 笔、第 17 轮 2 笔、第 18 轮 3 笔、第 19 轮 4 笔、第 20 轮 5 笔）。旧版本文写"只输出五行（五个合并）"，那是 2026-11-09 的实测；旧版又说"merge 只在第一段出现"，那是第 16 轮时的实测。两个旧说法都不能再拿来判断现在有几笔。**判断本线用什么形态同步，看提交标题里的 `Merge origin/main into rz-custom(取上游树)`，不看 merge 笔数。**

### 1.2 逐次同步对照表

| 日期 | 上游区间 | 上游版本 | 合并提交 | 遇到的问题 | 怎么解决的 |
|---|---|---|---|---|---|
| 2026-08-26 02:56 | `243f34832..6595955b3` 12 笔 | 0.38.0 | `68f791c63` | 记录称无冲突（本次未验证） | 已被 08-28 历史整理消融 |
| 2026-08-26 15:32 | `6595955b3..4b044926e` 3 笔 | 0.38.0 | `b0d6e2c798` | 记录称零冲突（本次未验证） | 同上 |
| 2026-08-26 20:12 | `4b044926e..75550c568` 4 笔 | 0.38.0 | `be9d68d3a` | 记录称零冲突（本次未验证） | 同上 |
| 2026-08-27 20:34 | `75550c568..676e4d822` 17 笔 | 0.39.0 | `dfa37a829` | 记录称零无法解冲突 | 同上 |
| 2026-08-29 22:59 | `676e4d822..961927739` 15 笔 | 0.39.1 | `78547e2c1` | 1 处版本号冲突，2 处监控点命中 | 版本落定 0.39.1-custom，监控点判定无影响 |
| 2026-09-03 19:46 | `961927739..ed215c61c` 71 笔 | 0.40.1 | `cc4b6a347` | 6 处冲突；三个测试文件快照随中文工具描述失真 | 逐件处置；快照刷为运行时形态；定向 190 用例零失败，全量回归 347 文件 6222 通过 |
| 2026-09-05 03:45 | `ed215c61c..f9ca33376` 12 笔 | 0.41.0 | `d67b918bc` | 6 件冲突；压缩域 24 个用例失败；上游新增恢复指针 | 冲突处置；失败分六类处理；恢复指针另立登记摘除告知面 |
| 2026-10-14 23:08 | `f9ca33376..f28c51c01` 234 笔 | 2.1.1 | `7228a3a9c` | 17 文件冲突；17 个断言失败；构建因依赖类型冲突失败 | 逐件合成；断言重放；依赖全量重铺后构建通过 |
| 2026-10-31 01:41 | `f28c51c01..a2afdbc7d` 104 笔 | 2.4.1 | `1d8381a5b` | 35 件冲突；31 个断言失败；回归触发 oomd 击杀 | 四组方案逐件处置；断言分三批改；限并发重新执行后通过验收 |
| 2026-11-10 | `a2afdbc7d..` 若干笔 | 2.5.2 | `f52d86bb5` | 见台账 ECR-2611-003 | 换基底把定制面压成单一历史 ECR 层 |
| 2026-11-12 至 11-13 | `7490d07d3..f407c52e3` 21 笔 | 2.6.0 | `0f7f85a54`（上游树提交） | 交集 13 件、7 件有冲突；2 件上游整件删除；上游普通测试被本线常量打破 | 逐件处置，见台账 ECR-2611-004 与手册 2.5；全量回归 18 文件 133 用例失败全部归因 |
| 2026-11-13 | `f407c52e3..8d939f7dc` 16 笔 | 2.6.1 | `90e9c88e8`（上游树提交） | 交集 10 件、4 件有冲突；`args-validator` 实现移到新包 `packages/core` | 旧地址取上游版、定制移到新地址；`tool.test.ts` 回填本线形态后 `-u` 重录；全量回归 18 文件 103 用例失败全部归因 |
| 2026-11-21 | `8d939f7dc..83e4dde93` 80 笔 | 2.7.2 | `6ced27400`（上游树提交） | 交集 9 件正文 + 1 件交集删除；5 件有冲突；`args-validator.ts` 被合并进新文件 `args.ts`；上游把桌面端并入主仓（包 18→33、workflow 10→16）；本线 `coerceTypes` 打破 2 件上游测试 | 旧地址让删除生效、定制写到 `args.ts` 的 `ajvOptions` 对象（三处变一处）；`tool.test.ts` 回填 25 处 + 3 处手工 + `-u`；`fullCompaction.test.ts` 冲突段取「上游前 5 行 + 本线归一化行」；两件 `packages/core` 测试按本线形态改写 |
| 2026-11-25 | `83e4dde93..48cdb62be` 69 笔 | 2.7.3 | `35b631859`（上游树提交） | 交集 9 件正文、无 A、无 D；3 件有冲突；`packages/core/src/tool/` 目录结构本轮未变（仍 5 件扁平）；本线 `coerceTypes` 又打破 2 件上游新增用例；上游新增 `tests/e2e` 工作区成员（成员 32→33，`pnpm install` 含根打印 34）与 `e2e.yml`（workflow 16→17）；提示词面只动 4 件 md（2 件删除、2 件各 +1/−1） | 版本行取 `2.7.4-custom`（用户选定，`2.7.3-custom` 在 semver 上低于已发布的 2.7.3）；`plan.test.ts` 取上游版 + `-u` 重录 2 处；`tool.test.ts` 回填本线形态 22 处 + 手工 4 处 + `-u` 重录 3 处；两件测试适配改用 `{"nested":true}`（object 在 `coerceTypes` 下也非法）。详见台账 ECR-2611-008 |
| 2026-11-26 | `48cdb62be..90c3ca6b0` 51 笔 | 2.8.0 | `4a9a7b299`（上游树提交） | 交集 7 件正文、无 A、无 D；3 件有冲突；上游把 `src/workspace/` 整目录改名为 `src/project/`（`c6dec96ae`）；新增 Git worktree 服务与 92 个用例（`8286e8f62`）；`packages/app-client/src/stores/workspaces.ts` 加了 `listUnseenWorkspaces`（`e6b16c44d`），该实现与它的测试不同步；`%20` 风险点从 4 处增到 5 处；上游 CI 的 `ci.yml` 与 `e2e.yml` 触发面与 job 结构变了；workflow 行数 2600→2742 | 版本行取 `2.8.0-custom`（上游已 back-sync 2.8.0 到 main）；`bashTool.ts`、`fullCompaction.test.ts`、`journal.test.ts`、`mcpCore/stubs.ts` 四件自动合成且本线改动全部保留；`plan.test.ts` 取上游版 + `-u` 重录；`tool.test.ts` **先误用 `take-upstream` 丢掉 77 处 `explore` 到 `coder`**，改从合成结果只解冲突段后恢复；全量回归 21 文件 142 唯一用例失败全部归因。详见台账 ECR-2611-009 |

**规模数字单独列在下面**，因为放进同一张表会把表拉得太宽，终端里读不整齐。**注意表里混用了两种口径，分界在第 16 轮**，原因与逐值命令见表格下方说明：

| 日期 | 文件数 | 增删行数 | 口径 |
|---|---|---|---|
| 2026-08-26 02:56 | 310 | +5889 −4628 | 三点 |
| 2026-08-26 15:32 | 38 | +1544 −639 | 三点 |
| 2026-08-26 20:12 | 47 | +1525 −419 | 三点 |
| 2026-08-27 20:34 | 237 | +4218 −1636 | 三点 |
| 2026-08-29 22:59 | 227 | +5942 −1807 | 三点 |
| 2026-09-03 19:46 | 856 | +29377 −33912 | 三点 |
| 2026-09-05 03:45 | 258 | +10800 −2073 | 三点 |
| 2026-10-14 23:08 | 2577 | +136065 −256041 | 三点 |
| 2026-10-31 01:41 | 1749 | +109908 −59766 | 三点 |
| 2026-11-12 至 11-13（第 16 轮） | 778 | +49323 −53937 | 两点 `--no-renames` |
| 2026-11-13（第 17 轮） | 827 | +35971 −32693 | 两点 `--no-renames` |
| 2026-11-21（第 18 轮） | 4612 | +497349 −59705 | 两点 `--no-renames` |
| 2026-11-25（第 19 轮） | 848 | +41408 −11558 | 两点 `--no-renames` |
| 2026-11-26（第 20 轮） | 1021 | +62219 −32850 | 两点 `--no-renames` |

**这张规模表比主表少一行**：主表 15 行（15 次同步），规模表 14 行——缺的是 `2026-11-10` 那一行（2.5.2，`f52d86bb5`）。那次同步是"换基底把定制面压成单一历史 ECR 层"（ECR-2611-003），它的规模数字在台账那一条里没有单独记，本文也不编一个值。引用 2.5.2 那轮时只引用笔数与提交 hash，不引用规模。

**为什么分成两种口径，两种各自怎么复现**：

- **第 1 至 9 行（2026-08-26 至 10-31，merge 形态）用三点**：`git diff --shortstat <基点>...<上游侧父>`。这 9 个值 2026-11-25 全部重跑核对，逐一吻合。
- **第 10 至 14 行（第 16 轮起，换基底后的两笔形态）用两点加 `--no-renames`**：`git diff --no-renames --shortstat <上游端点>..<上游新版>`。这个口径与 `kimicode-sync.py plan` 打印的「上游本轮改动」完全一致（`kimicode-sync.py` 第 159 行用的就是 `git diff --no-renames --shortstat base upstream`），执行者可以直接拿 `plan` 的输出对照。
- **为什么不能统一成一种**：早期 merge 形态下，两点法的起点是本线 HEAD，会把本线定制一起算进差异；三点法用 merge-base 当基点，只算上游那一侧。换基底后上游端点恰好等于 merge-base，两点法等价于"只算上游那一侧"，且与 `plan` 同口径。所以分界点在第 16 轮，不是随意的选择。
- **两种口径的差有多大**：同一轮可以差一倍。实测第 17 轮两点 `--no-renames` 是 827 文件 / +35971 −32693，三点是 665 文件 / +17533 −14255；第 19 轮两点是 848 / +41408 −11558，三点是 847 / +41317 −11467（第 19 轮两者接近，因为本线的定制改动集中在上游已改过的同一批文件上）。**引用任何一行的数字时必须同时说出它是哪一种口径**，否则读者无法复现。

表里的每一个数字都是从当次命令输出抄来的，核对方式：

- 上游区间笔数用 `git rev-list --count <基点>..<上游侧父>`，例如 `git rev-list --count 676e4d822..961927739` 输出 `15`。
- 上游版本用 `git show <上游侧父>:apps/kimi-code/package.json` 后 `grep -n '"version"'`；`0.38.0`（三次）、`0.39.0`、`0.39.1`、`0.40.1`、`0.41.0`、`2.1.1`、`2.4.1`、`2.5.2`、`2.6.0`、`2.6.1`、`2.7.2`、`2.7.3`、`2.8.0`（第 20 轮实测 `git show origin/main:apps/kimi-code/package.json` 第 3 行输出 `2.8.0`；第 19 轮是 `2.7.3`）。2.5.2 那一行（`f52d86bb5`）的上游侧版本未单独核实，登记为待验证。
- 合并提交的两个父用 `git log -n 50 --format='%h %p %s' --merges HEAD` 取，例如 `1d8381a5b eb6e610e2 a2afdbc7d Merge origin/main (2.4.1) into rz-custom`。

### 1.3 这张图里最该注意的一件事

**现行形态下 HEAD 里有 5 笔 merge**（`0f7f85a54` 第 16 轮、`90e9c88e8` 第 17 轮、`6ced27400` 第 18 轮、`35b631859` 第 19 轮、`4a9a7b299` 第 20 轮），都是"取上游树"的上游树提交；归档分支 `archive/rz-custom-merge-20261111` 里有 7 笔，是换历史形态之前的旧 merge 形态。**1.2 表格共 15 行，就是 15 次同步记录**（每一行一次，早期 4 行都在 2026-08-28 历史整理时被消融）。其中 4 个早期合并查不到：2026-08-28 04:36 那条线做过一次仓库历史整理（`git reset --soft 676e4d822` 之后重写成 8 笔提交），把 44 笔本地提交摊平。从此这批早期合并提交离开当前分支，只有 hash 还留在对象库里。台账文件头的「本文件的历史注记」里有一段专门为此写的注记："2026-08-28 凌晨本线 git 历史经整理重写……本台账早期条目录入的 hash 均为整理前旧身份……引用即不可信"。

**为什么不能笼统说"HEAD 里只能查到 N 个合并"**：2026-11-11 换历史形态之后，每轮同步不再产生旧式 merge，改为"上游树提交 + ECR 层提交"两笔普通提交（上游树提交仍是 merge，但语义只是"树等于上游"）。所以 merge 笔数会随轮次增长，且每一笔的含义都变了。判断本线用什么形态同步，看的是提交标题里的 `Merge origin/main into rz-custom(取上游树)`，不是 merge 笔数。

这件事的结果是：早期几段的 hash 只能当历史线索，不能当"现在 HEAD 里的提交"用。本文第一部分表格里保留那四个早期 hash，纯粹是为了让旧 CONTEXT 里的记录能对上号。

---

## 第二部分：这条线由哪些改动组成

### 2.1 定制机制地图

```
[1] 压缩相关
    改了什么: fullCompaction/compaction-instruction.md (33 行)
              contextMemory/compaction-summary-prefix.md (6 行)
              contextMemory/compactionHandoff.ts   (:10-11 两个常量，省略标记文案在 buildCompactionElisionText 里)
              fullCompaction/fullCompactionService.ts
    影响什么: 摘要用什么语言和结构写、压缩后原始用户消息只剩两处残片、
              省略标记怎么写、恢复指针是否告知模型
    登记在哪: ECR-2608-001 002 003 004、ECR-2609-001、ECR-2610-001

[2] 工具描述相关
    改了什么: 工具说明整份中文化的 19 件，分布在两处：
              src/agent/tools/ 下 12 件（bash 39 行、read 20 行、edit 15 行、
              write 16 行、read-media 9 行，另有 agent、fetch-url、web-search、
              task 四件）
              src/features/ 下 7 件（cron 三件、goal 四件）
    影响什么: 模型读到的工具用法说明是中文，且夹带本机环境纪律
              （截断/筛选会被 hook 拦截、一次只调一个、单行不超过 1500 字符）
    登记在哪: ECR-2608-010 012、ECR-2610-003 005 008

[3] 工具与子代理禁用
    改了什么: /home/rz/.kimi-code/config.toml 的 [tools] disabled 数组（11 项，环境文件）
              profiles.ts:100 的 subagents 数组（['coder']，2026-11-25 实测；
              第 18 轮记的 :91 已因上游把 TowerStatus 拆成 11 个 Tower 工具而变化。
              文件全路径 packages/agent-core-v2/src/session/agentLifecycle/profile/profiles.ts）
    影响什么: Grep/Glob/TodoList/AskUserQuestion/AgentSwarm/goal 四件/
              EnterPlanMode/ExitPlanMode 不再出现在模型可见的工具清单；
              explore 与 plan 子代理类型不可派发
    登记在哪: ECR-2608-008、ECR-2610-004 006 007

[4] 校验层与版本号
    改了什么: packages/core/src/tool/args.ts (:13 的 ajvOptions 对象加 coerceTypes;
              第 17 轮随上游 aced52f21 从 packages/agent-core-v2/src/tool/args-validator.ts
              移到 packages/core/src/tool/args-validator.ts,
              第 18 轮随上游 a656ab627 并入新建的 args.ts, 由三处变一处;
              第 19 轮该目录结构未动)
              apps/kimi-code/package.json:3 的 version 字段
    影响什么: 模型把数字参数写成字符串（"212"）时在校验前归一为整数 212；
              打包产物版本号带 -custom 后缀，与官方包区分
    登记在哪: ECR-2610-002、ECR-2608-005
    第 19 轮新增的冲突点: 上游 29953c86b 新增两处用 42 当非法值的用例被本线
    coerceTypes 打破（见 [5]），同一根因第二次与第三次出现

[5] 测试适配
    改了什么: fullCompaction.test.ts、contextTranscript.test.ts、
              plan.test.ts、tool.test.ts、binding.test.ts、profiles.test.ts、
              profile-shared.test.ts、planModeInjection.test.ts、
              context.test.ts、mcpCore/stubs.ts、harness/snapshots.ts、
              journal.test.ts、toolSelect.e2e.test.ts、settle.test.ts、
              packages/core/test/tool/args.test.ts、packages/core/test/tool/validate.test.ts
    影响什么: 测试断言表达的是本线实际行为（两处残片而不是保留原话、
              token 绝对值改为任意数字、中文特征句），不是上游的默认行为
    登记在哪: ECR-2608-009 011、ECR-2610-009、ECR-2611-004、ECR-2611-007、ECR-2611-008
    第 18 轮新增两件: packages/core/test/tool/args.test.ts 与 validate.test.ts
    （本线 coerceTypes 打破上游"不隐式转换数字字符串"的断言，按本线形态改写）
    第 19 轮再新增两件: packages/agent-core-v2/test/agent/toolSelect/toolSelect.e2e.test.ts
    与 packages/core/test/llm/settle.test.ts（上游 29953c86b 新增用例用 42 当非法值，
    本线 coerceTypes 把它强转成字符串后校验通过，改用 {"nested":true} 这种
    coerceTypes 也拒绝的 object 值）

[6] 环境与仓库
    改了什么: .gitignore（tmp/历史归档/、tmp/测试环境/、tmp/ai-sessions/、tmp/、
              packages/kap-server/tmp/ 五段本线规则，加上 .d.ts 构建副作用两条
              `packages/agent-core-v2/src/**/*.d.ts` 与 `test/**/*.d.ts`；
              另有上游既有规则 .tmp-api-extractor/、.contract-types-tmp/、.tmp/ 与
              第 18 轮起保留的 desktop 段 .env/.ci-signing/mac_keys 等）、
              kimicode-backup-repo.sh、kimicode-sync.py、kimicode-ecr-check.py
    影响什么: 含真实接入凭证的测试目录不入库；破坏性操作前的整仓备份；
              一轮同步的程序；定制存在核查
    登记在哪: ECR-2608-007、ECR-2611-004、ECR-2611-007；备份脚本本身在台账第四节"暂缓登记"
```

**这张图不逐件列路径**——逐件路径在 `docs/kimi-code定制清单.md`。这里只给分组，用来快速判断"某件改动属于哪一块"。

注：`splice-replay.test.ts`、`loop.test.ts`、`read.test.ts`、`bash.test.ts` 已不再是定制件（前两件被上游删除，后两件的中文断言被 2.4.1 合并覆盖或已交回上游）。图里已删掉它们，明细见台账各条的现状行。

这张图的用法：想查某一处改动的来历时，按文件路径在图上找到它属于哪一类，再去台账对应的 ECR 条目读动机与验证证据。

### 2.2 每一类的位置核对方式

下面每个文件与行号都是**当次实测**（2026-11-25 那一批重新跑过；行号会随上游与本地改动变化，引用前重新 grep）：

| 类别 | 文件 | 当次核对的证据 |
|---|---|---|
| 压缩 | `packages/agent-core-v2/src/agent/fullCompaction/compaction-instruction.md` | `wc -l` 输出 33 行；首行是「本次对话即将被压缩」 |
| 压缩 | `packages/agent-core-v2/src/agent/contextMemory/compaction-summary-prefix.md` | `wc -l` 输出 6 行，四条使用规则 |
| 压缩 | `packages/agent-core-v2/src/agent/contextMemory/compactionHandoff.ts` | `grep -n COMPACT_USER_MESSAGE` 输出 7 行：第 10 行 `COMPACT_USER_MESSAGE_MAX_TOKENS = 2`、第 11 行 `COMPACT_USER_MESSAGE_HEAD_TOKENS = 1`，其余五行（91、92、220、242、243）是引用这两个常量的函数参数默认值 |
| 压缩 | `packages/agent-core-v2/src/agent/fullCompaction/fullCompactionService.ts` | `grep -n renderRecoveryFooter` 只有第 **909** 行一处定义，无调用点（页脚拼接已摘除，方法留作死代码）。第 20 轮记的 942 行已变化（第 23 轮上游把压缩请求构造改写、行号整体前移）。`renderContextRecoveryPointer` 的整条链是三处：`contextRecovery.ts:13` 定义、`fullCompactionService.ts:51` 导入、`:914` 调用（在 `renderRecoveryFooter` 内），因该方法无调用方而断 |
| 工具描述 | `src/agent/tools/os/bash/bash.md`、`os/read/read.md`、`edit/edit.md`、`os/write/write.md`、`read-media-file/read-media.md` | `wc -l` 依次输出 39、20、15、16、9 行（2026-11-25 当次复跑，全部吻合） |
| 禁用 | `/home/rz/.kimi-code/config.toml` | 环境文件，不在仓库里；`[tools] disabled` 为 11 项（Grep、Glob、TodoList、AskUserQuestion、AgentSwarm、CreateGoal、GetGoal、SetGoalBudget、UpdateGoal、EnterPlanMode、ExitPlanMode） |
| 禁用 | `packages/agent-core-v2/src/session/agentLifecycle/profile/profiles.ts` | `grep -n subagents` 输出第 100 行 `subagents: ['coder'],`（2026-11-25 第 19 轮实测；第 18 轮记的第 91 行已因上游把 `TowerStatus` 拆成 11 个 Tower 工具而变化） |
| 校验 | `packages/core/src/tool/args.ts` | `grep -n coerceTypes` 输出第 13 行的 `coerceTypes: true,`（在 `ajvOptions` 对象里，一处覆盖 drafts 07/2019/2020 三个 Ajv 实例）。第 18 轮位置：上游把 `args-validator.ts` 合并进 `args.ts`；第 19 轮该文件未再动 |
| 版本 | `apps/kimi-code/package.json` | `grep -n '"version"'` 输出第 3 行 `"version": "2.8.1-custom",`（2026-11-27 第 23 轮实测；第 22 轮是 `2.8.1-custom`、第 20 轮是 `2.8.0-custom`、再往前是 `2.7.4-custom`） |
| 仓库 | `.gitignore` | `grep -n "tmp/"` 命中 **8 行**：6（`.contract-types-tmp/`）、36（`.tmp/`）、56（`tmp/历史归档/`）、59（`tmp/测试环境/`）、62（`tmp/ai-sessions/`）、**64（注释行，不是规则）**、65（`tmp/`）、66（`packages/kap-server/tmp/`）。去掉注释后规则 7 行，其中 6 与 36 是上游与工具链既有规则，56、59、62、65、66 是本线规则。第 5 行 `.tmp-api-extractor/` 也是上游既有规则，但模式 `tmp/` 命中不到它（不带斜杠）。第 73 至 75 行另有本线新增的 `.d.ts` 三条，同样不在这个模式里。2026-11-25 复核实测 |

**行号引用一律标明采集日期**。每次同步后都会变化。核对手段不是背行号，而是表里那些 `grep -n` 命令——用特征串重新定位。

**这张表在 2026-11-25 复跑时的结果逐项吻合**（`wc -l` 五件工具描述 39/20/15/16/9、两份压缩模板 33/6、`grep -n COMPACT_USER_MESSAGE` 七行、`grep -n renderRecoveryFooter` 942 行定义无调用点、`renderContextRecoveryPointer` 三处、`grep -n subagents` 100 行、`grep -n coerceTypes` 13 行、`grep -n '"version"'` 第 3 行、`.gitignore` 的 tmp 规则）。复跑命令与本文末「核对清单」一致，任何人都能原样重跑。

### 2.3 台账条目的总数

台账里一共登记 **38 条**(2026-11-27 第 25 轮同步后 `grep -c '^### ECR-'` 实测;第 21 轮新增 `ECR-2611-010` 与 `ECR-2611-011`、第 23 轮新增 `ECR-2611-012`、第 24 轮新增 `ECR-2611-013` 至 `ECR-2611-015`、第 25 轮新增 `ECR-2611-016`)。按状态分:34 条 `done`、3 条 `partial-dropped`(`partial-dropped` 指部分件作废、剩余件仍生效)、1 条 `superseded`(被后续条目重做覆盖)。**与台账文件头「当前状态分布」表同值;引用前当次跑 `grep -c` 与 `python3 kimicode-ecr-check.py` 重算。**

编号不是连号的:2608 系列缺 006 不在第一段位置(它在台账第三节单独一节);2608-005 之后直接跳到 2608-007(007 是补登条目,编号是当初分配的结果,不是漏号);2609 系列只有 001 一条;2611 系列到 016。

现行的状态分布与逐条失效点不写在本图里，以台账文件头的「当前状态分布」表为准——那份表每次运行 `python3 kimicode-ecr-check.py` 后重算，本图抄一份就会变化。

另外还有一项不在正表里：仓库根目录的备份脚本 `kimicode-backup-repo.sh`。台账第四节第 1 条写明它暂不入正表，留档等待用户确定口径归属——也就是要不要登记，还没定。

### 2.4 台账与手册的一致性（2026-11-26 复核，已一致）

2026-11-09 版本的本文写「台账有 22 条、手册第 2.1 节的速览表只列到 ECR-2610-005」。**这一条已经过时**：2026-11-12 的手册整体重写把速览表整个删掉了（`grep -c "速览"` 在手册里输出 0），手册改为按章节组织程序，台账成为唯一的条目清单。所以现在不存在"手册速览表停更"这件事。

2026-11-25 复核确认两件事：一是台账 30 条与手册 2.10 的状态取值表（七种状态）口径一致，没有任何条目用了表外状态；二是**台账里没有任何一条状态是 `reverted`**。清单第 9 节原写「台账里对应的状态值是 `reverted`」已在本轮改正为「归在 ECR-2611-005，该条状态是 `done`」——清单那一句错了，台账没错（交回上游的四件确实归在 ECR-2611-005）。**2026-11-26 第 20 轮复核：条数 31，状态分布 27/3/1，仍无 `reverted`，口径仍一致。**

现在的分工：台账是唯一权威清单（条数以 `grep -c '^### ECR-' docs/kimi-code定制线ECR变更台账.md` 当次输出为准，2026-11-26 实测 31 条，每条带现状与失效点）；手册只管程序；清单只管文件路径与类别；本图只管时间线与教训。四份文件互相引用，不互相抄。

### 2.5 历史细节存档(从旧手册迁来,只作查阅)

三组历史细节此前写在维护手册里,2026-11-27 手册重写为作业程序后迁到本图:手册只留结论与指针,历史细节归时间线叙述管。

**逐点实测的定制面件数**(口径都是「对应轮次的上游端点..该提交」,2026-11-26 当次跑):

| 提交 | 时点 | 上游端点 | 件数 |
|---|---|---|---|
| `e11c81e37` | 第 21 轮 ECR 层 | `7f7171709` | 59 |
| `f62861c80` | 第 21 轮文档入库(三份查阅资料与索引册) | `7f7171709` | 63 |
| `e4a155416` | 第 21 轮快照重录(`plan.test.ts` 与 `auto-compaction.test.ts` 加入) | `7f7171709` | 65 |
| `f4f56d1b2` | 第 22 轮 ECR 层 | `132b91e41` | 65 |
| `0eb30de3` | 第 22 轮撤回 `auto-compaction.test.ts` 的声明 | `132b91e41` | 64 |

**`stubs.ts` 退出的完整链条**(解释两件事:为什么定制面少一件、为什么台账 `ECR-2608-011` 的判据要改形态):

1. 上游 `1e1ceb608`(第 21 轮 49 笔之一,`test: serve every fake MCP server from the testkit (#5477)`)删掉 `test/mcpCore/fixtures/` 下八份 `.mjs`,把假 MCP 服务端的实现迁进 `packages/testkit/src/fixtures/mcp.ts`,并整件重写 `stubs.ts`。
2. 本线在 `stubs.ts` 里那八处改造是 `new URL(...).pathname` 改成 `fileURLToPath(new URL(...))`(台账 `ECR-2608-011` 第 2.1 条),改的是八个 `export const xxxFixture = ...` 常量。
3. 上游新版 `stubs.ts` 279 行、`fileURLToPath` 与 `node:url` 零命中,那八个常量在上游版里不存在(改成 `mockStdioServer(...)` 这类工厂函数)。承载对象消失,改造无处可补。
4. 处置:`take-upstream` 整件取上游版;全仓搜索零命中,本线旧常量没有其他文件引用,不留悬挂引用。
5. 判据随之处置:`ECR-2608-011` 对 `stubs.ts` 那一行从「至少 1 处」改成「零处」,语义是「这处改造仍未恢复」;形态先例是同条 `bash.test.ts` 的「零处」与 `ECR-2610-005` 的七处「零处」。

**上游删包后本地留下的残留目录**(磁盘上有 `dist/` 与 `node_modules/`、版本库里没有该包):

2026-11-26 实测 7 个:`packages/acp-adapter`(`ae7a6dc6f`,2026-09-01)、`packages/agent-core`(`bb16383aa`,09-07)、`packages/protocol`(`9188d03c9`,09-08)、`packages/kaos`(`cbd754049`,10-12)、`packages/kosong`(`2c52fc1e2`,11-02)、`packages/transcript`(`1dd557864`,11-06)、`apps/kimi-inspect`(`1ada329b1`,10-29)。判据:`git ls-tree -r --name-only HEAD -- <路径>` 输出为空即版本库里没有(磁盘目录存在不算数);只查 `packages/` 会漏掉 `apps/` 面。处置:不处理(不进版本库、不影响构建与测试);只有 `pnpm install` 报符号链接冲突时用 `gio trash` 删那个残留目录。包内的空子目录同理(上游把子目录压平后残留);判断上游目录结构变没变只看 `git ls-tree`,不看磁盘。

**2026-12-04 第 35 轮补记**:上述「不影响构建与测试」的结论自此仅适用于上游新增 `scripts/checks/test-preset.mjs` 之前。该脚本检查每个 Vitest 项目是否加载 testkit 测试进程预设,而根 `vitest.config.ts` 以 `projects: ['packages/*']` 枚举磁盘目录,六个残留目录因此被当作无 setupFiles 的项目,`pnpm lint` 退出码 1。经使用者批准,以 `gio trash` 将 `packages/acp-adapter`、`packages/agent-core`、`packages/kaos`、`packages/kosong`、`packages/protocol`、`packages/transcript` 六个残留目录移入回收站(合计约 3.5M);复查六者不存在、`git status` 仅剩本轮测试适配一处改动、`pnpm lint` 退出码 0(`test-preset: 31 Vitest projects ... 1 listed exception(s)`)。删除前整仓备份为 `kimicode-repo-auto-20261204-021903.tar`,`verify_tar=ok`,`consistency=clean`。

---

## 第三部分：每一段在干什么

### 3.1 2026-09-03 这一段：0.40.1 同步，顺带检验手册

这一段的主任务是两件事叠在一起：把上游 0.40.1 区间的 71 笔提交收进来，同时用这次真合并去检验手册写得对不对。用户当时的要求记在 `tmp/ai-sessions/CONTEXT-20260903-01.md` 第 7 行（原话："以实战检验手册、修订手册需要修改的位置；不着急，彻底做完后再提交，提交前先出安装包，确保提交前的东西是准确的"，原文如此）。

障碍有三层。第一层是合并本身：6 处冲突，`apps/kimi-code/package.json` 的版本行、`bash.md`、`fullCompaction.test.ts`、`loop.test.ts`、`plan.test.ts`、`tool.test.ts`（冲突文件清单在合并提交 `cc4b6a347` 的信息里）。这些都在预期内——都是本线改过的文件碰到了上游改动。

第二层是测试快照。工具描述改成中文后，那三件测试里的内联快照记录的是"工具名 + 完整描述对象"，描述文字一变，快照就失真。处置是先把快照取上游自洽版，再按本线中文描述重新录一遍（合并提交信息里写"loop/plan/tool.test.ts 快照取上游版本、随 4.6 测试按本线中文工具描述刷新"）。

第三层是文档登记缺失，这也是这一段真正的收获。重读手册与台账对照实测，查出五处登记不全（`CONTEXT-20260903-01.md` 第 44-49 行，第 44 行是这一节的标题"登记缺口发现"）：手册速览表缺 ECR-2608-011 与 012 两行；台账里 ECR-2608-002 记成"5 行三条规则"，实测是 6 行四条规则；ECR-2608-005 缺 0.39.1 与 0.40.1 两次升格的追加；提交 `1bb48d37f` 挂靠在 011/012 名下，但它在压缩模板上做的改动（属于 001/002 的实施点）没有登记；手册第 5 节的验收判据还停在旧值（2026-09-03 当时那版手册的第 5 节，现行手册的对应判据在 2.7 第 8 项四条内容级判据），防不住 08-30 那次"摘要 282 字符却套旧判据全过"的事故形态。

决定：用户确认前六项可执行，第七项（夹具 SYSTEM.md 同步）最后执行。执行完的结果是手册速览表补了 011/012 两行、第 5 节判据补强为"五部分齐备、正文长度须显著大于前缀复述"、台账补五处追加（`CONTEXT-20260903-01.md` 第 50-52 行）。**注意：这里的"手册速览表"是 2026-09-03 当时那版手册的结构，2026-11-12 手册整体重写后速览表已删除，因此这一段只作历史记录。**

验证结果：定向测试 9 文件 190 用例零失败（`CONTEXT-20260903-01.md` 第 42 行，2026-09-03 20:24 当次输出）；全量回归 347 文件 6222 通过、0 失败、7 跳过（同文件第 43 行，20:25 当次输出，58 秒）。

教训：这一段证明"手册里写的判据本身也可能是错的"。验收判据写得太宽，会让真实退化照样通过；这次是靠另一起事故（08-30 的垃圾摘要）才发现判据不够。

### 3.2 2026-09-05 这一段：0.41.0 同步与恢复指针的去留

这是本线最重要的一次设计决定，值得写细一点。

主任务是收上游 0.41.0 的 12 笔提交（`ed215c61c..f9ca33376`，258 文件）。6 件冲突全部落在本线改过的文件上：`package.json`、`compaction-instruction.md`、`read.md`、`fullCompaction.test.ts`、`loop.test.ts`、`tool.test.ts`。

第一层障碍是测试。压缩域 9 文件 205 用例（上游这次新增了 15 个用例）里 24 个失败，全在 `fullCompaction.test.ts`。24 个失败按六类分开（`CONTEXT-20260905-01.md` 第 71-73 行，第 71 行是这一节的标题）：A 快照 7 处；B 结构断言 5 处（上游期望"保留完整用户消息"，本线常量 2/1 下只留两处残片）；C 角色数组 2 处（长度 3 变 4）；D token 绝对值 4 处；E 中文特征串 3 处；F 阈值与特征 3 处。处置办法是逐类对症：快照用 `-u` 重录 8 处；结构断言改成两处残片的四件形态（残片文本从当次失败输出里逐字取，不是自己编的）；token 绝对值改成 `expect.any(Number)`；英文特征串换成中文。终态是 `fullCompaction.test.ts` 88 个用例全过、压缩域两目录 9 文件 205 用例全过。

第二层障碍才是重点：上游这次带进来一个新机制，方向与本线的压缩定制相反。

上游提交 `b199e3326`（PR #3423）一次加了两个东西：一是 "contextBudget" 提醒（在用量到触发线 50% 和 75% 时提醒模型、在触发前 10% 窗口提醒"最后机会"）；二是"恢复指针"（`## Context Recovery` 页脚）——压缩时记下 wire 日志的行区间，把"日志在磁盘哪个文件、各窗口对应哪些行号、怎么读"写成英文页脚，追加到模型看得到的 contextSummary 里，同时 `read` 工具支持一次读 wire.jsonl 的一条记录。

本线的压缩定制（ECR-2608-003）动机正好相反。台账那条的动机原文是：「只要存在『原始消息仍会被保留』的事实，执行摘要写作的模型就会误以为信息还有备用承载处而不写全」（台账原文如此，属档案引文，本图不改动它的措辞）。用户当时补充的决定性论据（台账 ECR-2609-001 第 1 条记录）：摘要里的命令与输出是写摘要的模型当场核验过的证据（它能发现 grep 没命中、读错了文件），日志只是未经判断的原始堆积；省略输出等于把核验责任推给下一个会话。

于是这一段做了一份工作量和影响评估（`CONTEXT-20260905-01.md` 第 100-108 行）：
- 选项 A（摘除注入、保留落账）：源码 5 文件约 30 行净改动（第 101 行原文）；保留 wireLines 落账、read 读 wire 的能力；测试 6 个用例里删 3、改 3，另 1 个保留（第 103 行）。
- 选项 C（整体移除全部组件）：在 A 基础上再删约 130 行源码（第 105 行逐项列出：captureWireLines 约 15 行、compactionOps 的 state 约 12 行、WireLineRange 5 行、wireService 行号跟踪约 33 行、read 两处 wire 特判约 52 行、isWireJournalPath 约 11 行，另有若干字段），加约 5 文件 170 行以上测试（第 106 行）；隐藏成本是"删除上游新代码会让下次同步的冲突面扩大"（第 107 行）。
- 共同边界：两者都不含 contextBudget 提醒，那是独立功能。A 与 C 的分界就是"wireLines 落账与 read 读 wire 能力留不留"（第 108 行）。

有一处差别值得写下来：评估里方案 A 写的是"删 `renderRecoveryFooter` 方法"，实际实施时方法没有删，留作死代码（台账 ECR-2609-001 第 3 条"保留为死代码"）。2026-11-13 第 17 轮实测确认：`grep -n renderRecoveryFooter packages/agent-core-v2/src/agent/fullCompaction/fullCompactionService.ts` 只有第 940 行一处定义，没有任何调用点（2026-09-05 当时记的是 862 行，行号随上游改动变化）。**2026-11-25 复核：已漂到第 942 行**（`renderContextRecoveryPointer` 在第 947 行被调用，仍在同一个方法体内）。也就是说实际执行比评估方案更保守一级——连方法体都没删，只是不再被调用。

用户 2026-09-05 的决定（`CONTEXT-20260905-02.md` 第 33 行记录）是：最小化改动、不告知功能实现（原话："代码有只是死的"，原文如此）。四个告知面里摘除 A（页脚注入）、B（模板第 3 条预告句）、C（readTool 的 event log 引导消息），保留 D（read.md 里那条工具能力描述，因为它不建立"摘要省略之后就去日志恢复"的联系）。行为层全部保留为不再使用的死代码。这件登记为 ECR-2609-001，代码提交 `a2652c5da`（8 文件 +33/−83）。

验证：定向 204/204、`read.test.ts` 53/53、全量回归 348 文件 6265 通过 7 跳过零失败、构建冒烟通过、出包产物 `--version` 为 0.41.0-custom（台账 ECR-2609-001 第 6 条）。

这一段留下的做法是：**上游新功能与本线设计冲突时，先做两个以上的完整工作量评估再让用户选，不自己动手删**。A 与 C 的差别（30 行对 150 行以上，以及冲突面代价）是用户能判断的东西，AI 判断不了"值不值得"。

### 3.3 2026-10-14 至 10-15 这一段：2.1.1 同步，上游 234 笔

规模这一段是最大的一次：上游从 0.41.0 跳到 2.1.1，区间 `f9ca33376..f28c51c01`，234 笔、2577 文件、+136065/−256041（本次实测 `git rev-list --count` 与 `git diff --shortstat` 一致）。

做法上与前面几段不同：先做完整分析，再动手合并。分析包括：234 笔逐笔看标题，产出 12 条结构大项归类（`CONTEXT-20261014-02.md` 第 32-44 行，即 3.1 节全节），核心几条是——删掉整个 v1 引擎包（`bb16383aa`）、`485594f65` 把执行层收敛成一套（这一笔决定本线冲突面只有 17 文件）、wire 持久化重建（`7d7e8de80`，新建的 human/compaction 目录"未接入生产循环"，所以本线压缩定制位置不会落空）、删掉 contextBudget 提醒域（`55685c58b`）。

这四笔的当次 stat 实测如下（用 `git show --shortstat`）：

| 提交 | 标题 | 改动规模 |
|---|---|---|
| `bb16383aa` | refactor: remove the legacy agent-core v1 package (#3542) | 865 文件，+2803 −193135 |
| `485594f65` | refactor(agent-core-v2): absorb the human layer ... (#3580) | 479 文件，+28236 −13209 |
| `7d7e8de80` | refactor(agent-core-v2): rebuild wire persistence ... (#3737) | 79 文件，+5851 −1171 |
| `55685c58b` | feat(agent-core-v2): remove the context budget reminders (#3526) | 15 文件，+7 −739 |

其中 `bb16383aa` 有一处材料与实际不符，登记在第四部分第 4.17 条：`CONTEXT-20261014-02.md` 第 36 行写它"672 文件纯删除"，当次 stat 实测是 865 文件、且新增了 2803 行，不是纯删除。

然后做冲突面判定：用 pathspec 限定法（`git log --name-only HEAD..origin/main -- <本线文件列表>`）求出"上游碰过哪些本线文件"，结果 966 行日志全文读完，定出必冲突实施点 5 个。再用 `git merge-tree --write-tree` 做只读预演，得出 17 文件（16 内容冲突加 1 修改/删除）。实际 `git merge` 出来的正好是 16 内容冲突加 1 修改/删除，与预演完全一致（`CONTEXT-20261014-02.md` 第 102 行）。

执行阶段的三处具体障碍：

第一处，17 文件逐件合成。`package.json` 版本落定 2.1.1-custom；`compaction-summary-prefix.md` 保留本线中文版；`compaction-instruction.md` 保留本线 33 行版并补译上游的"摘要长度与任务相称"段；`fullCompactionService.ts` 保留页脚摘除态并收进上游 `throwIfAborted`；`readTool.ts` 取上游整文、保留新版 event log 单句；五件工具描述逐件把上游新增内容译进中文版；测试五件取上游自洽版后重放本线定制。`compactionHandoff.ts` 自动合并成功，常量 2/1、中文省略文案、上游新增的 continuation 消息全部在场。

第二处，快照重录后暴露 17 个显式断言失败。根因两类：一是上游断言基于它的常量环境（`COMPACT_USER_MESSAGE_MAX_TOKENS = 20_000` 时永不切分消息，所以断言"保留完整用户消息"），本线常量 2/1 下产出的是两处残片加摘要；二是 token 绝对值变化。处置是对照本线原版（用 `git show 54ea83e72:<测试文件>` 导出到 /tmp 当对照源）逐用例合成本线形态断言。复跑 9 文件 210/210 全过。

第三处，`pnpm build` 失败：node-sdk 类型构建报 undici 双版本类型冲突（anthropic SDK 的 `MergedRequestInit` 解析到 undici@8，而引擎源码用 undici@7）。排查结论是环境差异而非代码问题：上游同 lockfile、同一份 CI 成功、`.npmrc` 与 lockfile 与上游逐字一致；定位到 `node_modules/.pnpm/node_modules/undici` 这条 hoist 链接建于 9 月 3 日、指向 undici@8.10.1，普通 `pnpm install` 输出 `Already up to date` 不重建链接。处置是 `pnpm install --frozen-lockfile --force` 全量重铺（由用户代跑，因为这是重负载命令），重铺后链接改指 undici@7.27.1，构建通过。

合并之后还有九笔提交（`CONTEXT-20261014-02.md` 第 22 行逐个列出），其中与"mimo 参数缺陷"直接相关的是 `5f1cf040f`（ECR-2610-002）。缺陷本体是：mimo 模型调用 Read 时把 `line_offset` 写成字符串（`"212"`），而 `line_offset` 是全仓唯一用 `z.union` 生成的联合类型参数，Ajv 无 `coerceTypes` 时必然拒绝。2026-08-30 的探索记录已经定位到生成层（provider 与解析层都排除了），修复是给 `args-validator.ts` 的三处 Ajv 工厂各加 `coerceTypes: true`，位置在第 18、22、26 行（本次实测三处都在）。验证是 15 文件 394 用例全过。

这一段另外两件事：一是 thinking 显示问题的排查，最后用户决定结案，定性为上游网关与模型侧不稳定，不再抓报文取证（`CONTEXT-20261015-01.md` 标题与第 6 行）；二是 AskUserQuestion 死引用清理（`c052310c6`，13 个 md 共 24 处替换，ECR-2610-005）。

教训有两条。一条是"预演值得做"：`git merge-tree` 预演的 17 文件与实际合并结果完全一致，说明预演能提前把冲突清单拿出来供用户决定。另一条是"重负载命令不该自己跑"：`pnpm install --force` 首次在对话里跑时引发系统服务过载，此后这条纪律写进 `CONTEXT-20261014-02.md` 第 136 行（原文标题"重负载命令纪律"：全量重铺、全量回归、全量构建默认交用户代跑或征得同意后低峰执行）。

### 3.4 2026-10-30 至 10-31 这一段：2.4.1 同步前的上游调研

这一段起点是"暂缓合并、继续看懂上游"（`CONTEXT-20261030-01` 第 10 行）。调研出了四份档案，各自回答一个问题。

第一份（发版机制）：上游在 10 月中旬把发版方式从"在 main 上直接发布"换成"按发版日建 `release/YYYY-MM-DD` 分支发布"（提交 `d1c3b048f`，PR #4217）。三件具体事实：发版分支是接力链，从上一个发版分支续切而不是从 main 切（实测 `release/2026-10-28` 是 `release/2026-10-30` 的祖先，前者独有的 5 笔以同 hash 全部包含在后者里）；主线修复与发版分支 backport 是双 PR，两对样本用 `git patch-id --stable` 实测逐字节等价（`#4456` 与 `#4471` 的 patch-id 同为 `6f750ce832...`）；发版后用 squash 形态的 sync back 提交把内容摘回 main，因为 hash 变了、git 不认等价，`merge-base` 永远停在切出点，于是已回灌的内容仍显示为"落后几十笔"，这叫表观残影。

结论并不是"上游在表演"。发布工程类提交占 13.7%（102 笔里 14 笔），实质开发约 75%；但也如实写下了用户的批评成立之处：这套"接力续切加 squash 回灌加人肉双编号"不属于业界任何一种标准形态，记账成本（双编号、残影、286 个远端分支）高于同规模项目常见水平，且一旦有企业用户要锁版本，现有七条发版分支一条都不能复用（`CONTEXT-20261030-01` 第 73-86 行的 OpenWrt 对照节，OpenWrt 官方仓实测 10 个分支、稳定分支年级别长期收修复）。

第二份（工具描述变化的处置）：逐件读上游改动与本线中文版，8 条待确认项由用户逐条答复（`CONTEXT-20261030-02` 第 59-68 行）。关键几条的决定：`compaction-summary-prefix` 规则 2 维持本线；`edit.md` 的前置 Read 保留（删除会放松编辑纪律）；`read.md` 与 `read-media.md` 跟精简；`bash.md` 跟精简但保留 hook 拦截说明与 awk 禁用的本线独有内容；explore 子代理直接禁用（不用改它的覆盖层）；`task-output` 的 `terminal_reason` 解读段保留。

第三份（schema 精简与按需加载专题）：回答"schema 改动会不会让上下文与权限错乱"。结论是硬约束（权限强制、执行层校验）没错乱，软约束（模型自律）被削弱；风险五类逐条列出，其中"对弱模型不友好"有实证前科（mimo 同一报错重试 5 次不读语义）。用户设想的"schema 不重复加载、需要时调 skill 详解"经分析：参数 schema 不能移进 skill（模型生成参数必须依据请求里的 tools[] 定义），能移的只有用法指导；最后以静态判定收口——mimo 全系没有 `dynamically_loaded_tools` 能力，上游的按需加载机制对它无收益，方案不立项（`CONTEXT-20261030-03` 最后一段结案注记）。

第四份（压缩后复查与台账补全）：这一段里最有价值的是三起操作事故，分别写在第四部分的 4.1（脚本整行替换误删）、4.2（句号补空格拆开 163 处标识符）、4.16（注记插入位置算错）。

10-31 的合并本身：35 件冲突（预演清单写的是"32 内容加 1 修改/删除"，这个加法算出来是 33 不是 35，材料本身有这处算术不一致，本文按两份记录都出现的"35 件"写，并把不一致登记在第四部分第 4.17 条），逐件按用户批准的四组方案处置。取上游的是 plan 域七件、explore-overlay、测试六件；取本线的是两个压缩模板、八件已决定的工具描述、cron 三件、goal 四件、`agent.md`（上游新增的"未经授权不得启动子代理"段不吸收）；`enter-plan-mode.md` 跟随上游删除；`package.json` 手工落定 2.4.1-custom。

测试适配分三批：`fullCompaction.test.ts`（恢复指针组与 13 个定制用例块按 ECR-2609-001 登记形态回置，134/134 全绿）、`tool.test.ts`（三处 Agent 工具描述断言改成只验 coder，执行契约与 AgentSwarm 八用例块的 explore 改 coder，156/156 全绿）、`bashTool.ts` 变量供给修复（本线 `bash.md` 引用的四个数值变量在上游新版渲染代码里没有供给，实测描述里渲染出字面 `${DEFAULT_TIMEOUT_S}`，补四个变量后 `bash.test.ts` 56/56 通过）。

事故：全量回归默认并发运行 85 秒后，整个终端进程组被 systemd-oomd 按内存压力击杀（8.7G，用户服务内存占比 67.53% 超 50% 阈值逾 20 秒），kimi-code 宿主与全部后台任务一起丢失。处置不是查软件缺陷，而是承认执行侧没限并发：维护手册新增测试并发约束(现行手册 2.1)（多文件以上一律 `--maxWorkers=2`），分类表(现行手册 3.2)新增 oomd 击杀一行，然后以 `--maxWorkers=2` 重跑，394 文件 393 过、7786 用例 7782 通过 3 跳过、1 个失败是已登记的 locale 环境差异。（原文写的"手册 4.6"与"10.4"是 2026-11-12 手册整体重写前的旧版节号，现行对应 2.1 与 3.2。）

### 3.5 2026-11-08 至 11-09 这一段：2.5.2 待同步，停在分析与决定

这一段目前只做了分析，没有任何合并动作。工作停在哪一步、还剩什么，写在 3.5.3。

**3.5.1 做了什么**

区间定位与盘点：49 笔（`CONTEXT-20261109-01` 第 47 行记两种口径互相印证），1011 文件、+39903/−75329，按状态 M 550、A 187、D 211、R 63；本线相对基点的改动面 46 文件、+1482/−567。

监控点首轮核查全部零命中：`src/agent/fullCompaction/` 源码、`compactionHandoff.ts`、`contextOps.ts`、`src/agent/prompt/`、`src/features/reminder/`、`agentsMdReminder/`、`agentProfileCatalog/`、`permissionMode/`、`session/agentLifecycle/`。期间发现维护手册里的监控点表有两条路径写错（`agentProfileCatalog/profile-shared.ts` 实际在 `src/app/agentProfileCatalog/`，`systemFile.ts` 实际在 `src/workspace/workspaceAgentProfileLoader/internal/`），按正确路径复核同样零命中，排除了"路径写错导致假零命中"。（原文写作"手册 4.2"，那是 2026-11-12 重写前的旧版节号；监控面判据在现行手册 2.5 的「定制内容类」判据（那张监控点表随 2026-11-12 重写并入该处，2026-11-27 手册再次重写后仍在 2.5）。）

用户点名要求探究的一笔大删除 `805f4beb1`（删 `src/human` 下 31 个未接线目录、5348 行）已经查清：这批删除删的是没有生产调用方的旧副本，不是删功能。四条证据：基点 `git grep '#/human/(compaction|persist|todo|usage|timing|models-dev|kimi)/'` 结果 0 行；跨包 48 处 `agent-core-v2/human/...` 引用全部指向保留目录；每个被删模块都有在用的另一份实现（todo 在 `features/todo/todoItem.ts`、models-dev 在 `app/kosongConfig/` 9 件、usage 在 `session/usage/` 加 `features/usage/`、compaction 在 `agent/fullCompaction/` 与 `agent/contextMemory/`）；删除后上游自身 `git grep` 零断链。

三处用户决定已记录（`CONTEXT-20261109-01` 第 123-125 行）：`edit.md` 的 Edit 强制性与同文件限制、"Write 增量修改都用 Edit"的限定，保留本线现状不跟上游删除；版本号落定 `2.5.2-custom`；先不着急合并、边分析边写。

合并预演（`git merge-tree --write-tree HEAD origin/main`，exit=1）得出 10 件内容冲突：`package.json`、`edit.md`、`bash.md`、`write.md`、`retry.ts`、`fold.ts`（修改/删除：上游删、本线改）、`loop.test.ts`、`config.test.ts`、`plan.test.ts`、`tool.test.ts`；另有 4 件自动合并成功但需内容级核验：`bashTool.ts`、`message.ts`、`fullCompaction.test.ts`、`binding.test.ts`。

**3.5.2 这一段新发现的两件事**

第一件，`retry.ts` 与 `fold.ts` 两处本线改动其实是上一轮合并留下的残留，不是独立定制。`git blame` 实测：`retry.ts` 第 10 行、`fold.ts` 第 191 与 193 行都 blame 到 `1d8381a5b`（作者 rz-ai），也就是 10-31 那次合并解决冲突时写进去的。`retry.ts` 现在的形态是 `readonly number[] = new Set([...])` 加 `.has()`——类型标注与实际值不符（`Set` 被标成 `number[]`）。上游这次把整个重试判断改成"每个错误自己声明是否可重试"（`2b8afafea`），`RETRYABLE_STATUS_CODES` 常量整条删除。这引出第 10 条未决项：retryable 重构必须单独决定，不在用户"保留本线现状"那三条决定的覆盖范围内。

第二件，`fold.ts` 第 191、193 行用 `codePointAt` 做代理对判定，逻辑不成立。实测脚本（`/tmp/20261108-codepoint-check.mjs`，输入 `'A'` 加 U+1F600）：索引 1 上 `codePointAt` 返回 128512（完整码点），`charCodeAt` 返回 55357（高位代理）；索引 2 两者都返回 56832。所以 `codePointAt` 的结果永远落不进 `0xdc00..0xdfff` 这个区间，那个判定恒假。影响面已查清：`human/persist/v2/fold.ts` 在本线没有生产调用方，只经 `open.ts` 转 `migrate` 这条已废弃路径间接被一个已删除的测试使用；上游这次把它整文件删了，所以"随删除一并消失"是最省事的处置，但要不要这么定，等用户决定（第 4 条未决项）。

**3.5.3 停在哪里**

工作停在第 4.2 监控点核查的中段（`CONTEXT-20261109-01` 第 5 行"工作停在第 4.2 监控点核查的中段；尚未执行任何合并动作"）。未决清单 12 条里，第 1、2、3、5、6、7 条已收口（快照机制、模板 74 行对照源、v2 会话迁移能力、loop 域 11 件与 SYSTEM.md 携带链、wire 域、readTool event log 引导句），第 8 条（`package.json` 三处）待合并阶段处置，第 9 条（手册监控点路径更新）待用户确认，第 4 条（`fold.ts`）、第 10 条（retryable 重构）、第 11 条（合并预演之后的内容级核验）、第 12 条（`contextTranscript.test.ts` 断言与上游新增字段的关系）仍未决。

与我这次实测的一个差异要说清楚：`CONTEXT-20261109-01` 记录的上游现端是 `eb2035f3c`、49 笔、1011 文件；本次实测 `origin/main` 已经前进到 `27bd9baba`，`git log --oneline HEAD..origin/main` 输出 54 笔，`git diff --shortstat HEAD...origin/main` 输出 `1112 files changed, 44949 insertions(+), 76612 deletions(-)`。也就是说那份 CONTEXT 记录的区间之后上游又多了 5 笔（`27bd9baba`、`51b47db87`、`cd48f5e84`、`725194d7e`、`9c1a9c322`，用 `git log --oneline eb2035f3c..origin/main` 列出）。合并时要以当次 fetch 后的数字为准，不能用旧记录。核对方式：`git diff --shortstat HEAD...eb2035f3c` 输出 `1011 files changed, 39903 insertions(+), 75329 deletions(-)`，与那份 CONTEXT 第 48 行记的数字一致，说明差异确实全部来自那 5 笔新增。

---

## 第四部分：教训清单

这一部分的价值最高：每条都是本线真实出过错的地方，新会话读过就能避开。每条写四样——错在哪一步、被什么发现、怎么修的、现在防住了没有。

### 4.1 脚本整行替换，误删了第 21 行的前半段

- **错在哪一步**：2026-10-30 用批量脚本 `kc-apply-tool-md-fixes.py` 往 `compaction-instruction.md` 第 21 行末尾补一句时，脚本按"整行替换"实现，用来定位的那一行被整行覆盖，这一行前半段（"2. 推理与证据链"整句）被删掉了。
- **被什么发现**：脚本执行后按纪律读回文件核对，发现那一行缺了前半段。
- **怎么修的**：另写一个脚本 `kc-fix-compaction-instruction-line.py`，从 `git HEAD` 取该文件权威原文，把缺的前半段拼回去，再读回确认完整。
- **现在防住了没有**：防住了一半。台账 ECR-2610-008 第 4 条"过程缺陷登记"写明了教训"脚本整行替换必须校验行前缀（已入脚本模板）"。本次实测确认：现行第 21 行前半段在（当次读到该行以"2. 推理与证据链——补充：每条链写到……"开头，末尾是"该检查结果同样标为未验证."），修复结果保住了。
- 证据：`CONTEXT-20261030-02` 第 31 行（当时的过程记录与教训，原文写"整行覆盖，误删该行前半段"）、台账第 241 行（ECR-2610-008 的缺陷登记）。

**这一条的材料内部有一处不一致，已用提交 stat 判定**：台账第 241 行把这次误删记成"第 2 条前半段（21 行内容）"，`CONTEXT-20261030-04` 第 65 行记成"误删 21 行"；而最详细的一手记录（`CONTEXT-20261030-02` 第 31 行）写的是"整行覆盖，误删该行前半段"，即一行的一半。本文按一手记录写"第 21 行前半段"，并用提交 stat 判定：`git show --stat ecd9c578b` 输出里 `compaction-instruction.md | 2 +-`，意思是该文件在这笔提交里只增 1 行、删 1 行，与"一行被整行覆盖后又被拼回"完全吻合，与"误删 21 行"不符。台账那句"21 行"疑为把同笔提交里 `edit.md | 21 ++++-----` 这一行统计看串了——这是推测，未验证。

**结论**：误删范围是 1 行，台账与 `CONTEXT-20261030-04` 的"21 行"表述与实际提交不符。本文只登记这个不一致，不改那两个文件。

### 4.2 句号补空格脚本把 163 处标识符拆开

- **错在哪一步**：2026-10-30 台账标点统一之后，为了让"done.SYSTEM.md"这类连写不再误读，写了个脚本"句号后紧跟字母数字就给句号补一个空格"。这个正则无法区分"句末的句号"和"标识符内部的点"，于是 `SYSTEM.md`、`bash.test.ts`、`.gitignore`、`~/.kimi-code`、`main..rz-custom` 这些全部被从中间插入了空格，共 163 处。
- **被什么发现**：按纪律写后读样本行，当场发现。
- **怎么修的**：反向还原两轮，第一轮还原 150 处、第二轮 13 处，残余清点为零。之后用 `git diff` 全读 422 行核对，确认信息、hash、引文完整，无语义损坏。
- **现在防住了没有**：教训写进了 `CONTEXT-20261030-04` 第 59 行："正则类替换必须先在小样本验证语义区分能力，句末句号与标识符内点不可用简单正则区分"。这条教训没有写进手册，属于只留在 CONTEXT 里的知识——如果那个 CONTEXT 丢了，这条教训就丢了。
- 证据：`CONTEXT-20261030-04-压缩后复查与台账登记补全.md` 第 59 行。

### 4.3 全量回归默认并发，触发系统 oomd 把整个终端进程组杀掉

- **错在哪一步**：2026-10-31 00:53:48 跑全量回归 `pnpm exec vitest run` 没限并发。默认 worker 数与 kimi-code 宿主、桌面环境争内存，运行 85 秒后该终端进程组内存达 8.7G。
- **被什么发现**：宿主与全部后台任务同时无响应（后台任务状态变成 lost），日志停在 27 行；`journalctl -u systemd-oomd` 里有记录。
- **怎么修的**：不是查软件缺陷——这是执行侧的问题。维护手册新增测试并发约束(现行手册 2.1)（多文件以上一律 `--maxWorkers=2`，最多 3，不与其它大内存任务并行）；分类表(现行手册 3.2)新增 "systemd-oomd 击杀" 一行（判据是"日志输出中断且宿主与后台任务同无响应"）；全量回归命令(现行手册 2.8 第 6 步)改带 `--maxWorkers=2`。改完后限制并发重新执行，验收通过。（原文写"手册 4.6"与"10.4"，是 2026-11-12 重写前的旧版节号。）
- **现在防住了没有**：本次实测确认三处都在：维护手册 2.1 的并发约束段、2.8 第 6 步（全量回归命令带 `--maxWorkers=2`）、3.2 分类表末行（oomd 击杀判据）。原文按行号引用（"手册第 227 行""第 234 行""第 430 行"）已失效——手册重写后行号全部变化，按节号查。
- 证据：台账 ECR-2610-009 第 4 条（事故与教训登记）、`CONTEXT-20261031-01` 第 50 行（事故现场与证据链）。

### 4.4 测试块整体替换，连带卷入顶层 helper 区

- **错在哪一步**：2026-10-31 适配 `fullCompaction.test.ts` 时，用脚本把整个 describe 组替换成本线版。替换边界划得太宽，把 describe 组之间的顶层 function 区（`textResult`、`deferred` 这些测试基建 helper）也一起换成了本线版。
- **被什么发现**：替换后出现 5 个新失败：4 个原本通过的、属于上游版的用例变红，1 个替换块挂起不返回。根因是上游版用例断言 `requestId`，而本线的 `textResult` 用的是 `traceId` 语义，两者不兼容。
- **怎么修的**：把顶层 function 区回退成上游版（`textResult` 恢复 `requestId` 形态），恢复指针用例块保留本线版，复跑全绿。
- **现在防住了没有**：教训进了台账 ECR-2610-009 第 4 条："块替换边界必须落在 function 区之外，测试基建 helper 永远跟上游"。这条是文字纪律，没有自动机制检查。
- 证据：`CONTEXT-20261031-01` 第 46 行。

### 4.5 快照先录，之后又改渲染代码，导致二次变化

- **错在哪一步**：同一段里，先把 loop/plan/config/tool 四件测试的内联快照重录了，之后才发现 `bashTool.ts` 的变量供给缺陷并修了它。工具描述的渲染文本因此又变了一次，刚录好的快照全部失效，得重录第二遍。
- **被什么发现**：改完渲染代码再跑测试时，快照又对不上。
- **怎么修的**：第二次重录。
- **现在防住了没有**：教训进了台账 ECR-2610-009 第 4 条："渲染代码与工具描述全部定稿后再统一重录快照"。这是顺序纪律，同样没有自动检查。
- 证据：台账第 260 行。

### 4.6 没画调用链就改源码，一轮扩张出 11 处失败后回滚

- **错在哪一步**：2026-08-27 夜，为了修 `foldedLength` 的计数失步，直接改了 `contextTranscript.ts` 里的恢复公式（这个方案当时已获批准），但没有先把 `foldedLength` 的消费链画出来。
- **被什么发现**：改完跑测试，一轮下来失败扩张到 11 处，当场触发风险上报并回滚。
- **怎么修的**：回滚到零差异（`git diff` 实测干净）；把"绘制 `foldedLength` 全消费链图谱"列为下一批次的头号待办；后续会话把消费点查清（`kap-server` 的 `messageHistory.ts` 的 `mergeLiveTail` 与界面折叠计数），并重新定性：三个分支全是近似公式、与实际 shape 输出结构性不同构，彻底对齐要动上游文件，代价太大，于是决定维持现状（计数偏差只在旧式事件与缺字段边缘输入出现，无行为错误）。
- **现在防住了没有**：教训写进 `CONTEXT-20260828-01` 第 87 行（"对折叠公式打补丁之前没有绘制 foldedLength 的消费链图谱就动了 src，导致一轮扩张十一处失败、当场回滚——此为消费链勘探缺失的直接代价"）与台账 ECR-2608-009 第 6 条。这是本线代价最大的一次返工。
- 证据：`CONTEXT-20260828-01.md` 第 73-79 行（事故过程）、第 87 行（自我披露清单）、台账第 89 行（三条当前有效结论）。

### 4.7 虚标读取范围：声称"这一节只有标题没有正文"

- **错在哪一步**：2026-08-28 用 `Read` 读手册 200-405 行时，`n_lines=205` 的窗口实际只覆盖到 200-404 行，最后一行正文没读；据此在回复里说"手册第 10 章第 5 节只有标题没有正文"（旧版手册的老章老节，2026-11-12 重写后已不存在）。
- **被什么发现**：同一天重读 396-404 行时发现最后一行正文在。
- **怎么修的**：当次重读纠正，并把这件事写进 `CONTEXT-20260828-01` 第 126 行，标注为"虚标读取范围的错误模式实例"。
- **现在防住了没有**：没有自动机制。维护手册 2.1 的事实纪律段只有一句原则性要求（"引用行号、数量、hash、路径之前必须当次亲手取得"）。这条只能靠人盯着。（原文写"手册 0.2 第 4 条"，那是 2026-11-12 重写前的旧版节号；2026-11-27 再次重写后对应 2.1 的事实纪律段。）
- 证据：`CONTEXT-20260828-01.md` 第 126 行。

### 4.8 引用旧登记当现状，没做期后确认

- **错在哪一步**：2026-11-08 分析 2.5.2 时，写"现役程序仍是 0.39.1-custom"，来源是 `CONTEXT-20261031-01` 第八节第 6 条的旧登记，没有先实测。当次 `~/.kimi-code/bin/kimi --version` 实际输出是 `2.4.1-custom`。
- **被什么发现**：写完这段之后当次做了实测（同一份 CONTEXT 第 186-194 行是保留原文的订正段），发现自己引用的旧登记已过期。
- **怎么修的**：在原处保留原文再加订正段，说明三条理由：实测输出 2.4.1-custom、文件时间戳 10-31 01:59 与出包记录一致、现役程序里根本不存在 `assertWireReaderVersion` 这个新函数所以不会报 `wire.version_too_low`。结论从"合并会产生新旧版本互读风险"改成"本次合并不产生该风险，风险只在将来上游抬高最低 reader 版本时出现"。
- **现在防住了没有**：没有自动机制。这次是本线历史上"期后事项"这条纪律最典型的一次失误——旧记录本身没错（写的时候是对的），错在引用时没重验。
- 证据：`CONTEXT-20261109-01` 第 186-194 行（保留原文的订正段）。

### 4.9 查未合并的上游改动时从 HEAD 起查，导致误判数据矛盾

- **错在哪一步**：2026-10-30 查 `release.yml` 的修改史时用了 `git log origin/main -n 50 -- .github/workflows/release.yml`，一度以为要找的那笔 `d1c3b048f` 不在输出里，据此判断数据矛盾。
- **被什么发现**：自查时想到 `git log` 的默认起点是 HEAD，查未合并的上游改动必须显式指定 `origin/main`（这一条本身也写进了命令，但当时没意识到语义）。
- **怎么修的**：改成显式指定起点后重查，那笔在。
- **现在防住了没有**：教训写进 `CONTEXT-20261030-01` 第 63 行："git log 默认起点是 HEAD，查未合并上游改动必须指定 `origin/main`"。手册里没有这条。
- 证据：`CONTEXT-20261030-01-上游发版机制调研.md` 第 63 行。

### 4.10 明知 hook 会拦还是用了被拦的命令形态

- **错在哪一步**：2026-08-26 有两次用了 `git log` 的条数参数（当时已登记该形态会被拦）。同一天还有一次提交标题违反了 01-rules 5.1 的"约 50 字符单句主题"约束，并用了三个命名纪律明列的口头比喻词（原文列出的三个词本文不复述，见 `CONTEXT-20260826-02.md` 第 60 行）。
- **被什么发现**：hook 当场拦截（命令形态）；命名问题是事后对照 skill 自检时发现的。
- **怎么修的**：命令按提示改全量写法；已入库的那个标题（`ca473aca9`）不能在库外修改，格式整改体现在后续提交实践里。
- **现在防住了没有**：hook 能拦命令形态（这是本文 18 条教训里有自动机制的 2 条之一）；命名问题只能靠自觉。
- 证据：`CONTEXT-20260826-02.md` 第 60 行。

### 4.11 用错了执行器：拿 bash 检查 Python 文件

- **错在哪一步**：2026-08-26 晚，同一根源犯了两次——`bash -n` 去查一个 Python 文件、`python3` 去执行一个 `.sh` 文件。根因是"不加核对地沿用摘要里的记载，不看文件本体"。
- **被什么发现**：命令报错。
- **怎么修的**：凡执行解释器前先确认文件类型。
- **现在防住了没有**：没有自动机制。教训在 `CONTEXT-20260826-02` 第 125 行。
- 证据：同上。

### 4.12 凭记忆说"手册写错了"，实际错在自己漏了连字符

- **错在哪一步**：同一晚，断言手册里的包名写成了 `@moonshotai`（少了连字符）。实际手册六处全对，是自己敲命令时漏了连字符，导致 `pnpm --filter` 匹配不到工程。
- **被什么发现**：`grep` 手册原文核对，发现六处全对。
- **怎么修的**：通报前先 grep 原文核对。这条后来变成一句纪律："通报任何缺陷声明前先 grep 原文核对"。
- **现在防住了没有**：没有自动机制。这条纪律进了手册 5.2（"**包名必须逐字复制 `@moonshot-ai/kimi-code`**（带连字符）。漏写连字符会得到 `No projects matched`，极易误判成其他问题。"）。原记的"手册第 301 行"是 2026-11-12 重写前的行号，已失效；**2026-11-25 复核实测该句在手册第 993 行**（该行号是旧版实测值，2026-11-27 重写后已变，行号会变化，按句子搜）。
- 证据：`CONTEXT-20260826-02.md` 第 125 行。

### 4.13 用 `-p` 形态反复尝试自动压缩，失败四次后才改用文档记载的端点

- **错在哪一步**：2026-08-26 想自动化验收压缩，反复用 `-p` 参数形态触发，四次都被取消。根因是没先读官方文档——文档里写着 REST 的 `:compact` 端点才是全自动的正确做法。
- **被什么发现**：第四次取消后回头看官方文档。
- **怎么修的**：改走 REST `POST /api/v1/sessions/{id}:compact`，当天全链执行成功（摘要 1553 字符、中文占比 0.54）。这件事后来固化成机制说明（旧版手册写着"在提示词驱动的会话形态里自动压缩无法完成应用"）。
- **现在防住了没有**：**这一条现在没有机制在管，且原记录的两个引用都已失效**。2026-11-25 实测：现行手册 5.1 是「打包源契约」，与自动压缩无关；`grep -n "无法完成"` 在手册里零命中，那两句机制说明在 2026-11-12 手册整体重写时被删掉了。也就是说这条教训现在只剩本图这一处记载——`tmp/` 里的 CONTEXT 一旦被清理，它就没有别的地方了。**处置建议**：如果这条机制说明还值得保留，该写回手册（例如作为 5.4 替换现役程序终验那一步的说明，或单列一条待验证项）；本图不擅自往手册里加内容，登记在此等用户决定。
- 证据：`CONTEXT-20260826-01.md` 第 27 行（"绕开标准做法的代价"，`tmp/` 非永久保留）。

### 4.14 删目录用 `rm -rf`，被 hook 拦下后改走覆盖式解压

- **错在哪一步**：2026-08-26 出包后清理解压目录，想用 `rm -rf`。
- **被什么发现**：hook 第二层拦截。
- **怎么修的**：改用 `unzip -o` 覆盖解压，不删目录。
- **现在防住了没有**：hook 拦住了（这是有自动机制的一条）。**2026-11-25 实测：原记的"手册第 10.2 节 b 步"是旧版节号，现行手册没有 10.2；"第 401 行"的行号也已变化。**现行手册里对应的条款是 2.1 的「备份义务」段（"被 hook 拦下时按拦截文案的正向指引先备份再重试"，**2026-11-25 复核实测在手册第 447 行（旧版行号）**）与 2.1 的授权边界表（`rm -rf` 仓库内目录属破坏性操作）。**判据是那句"按拦截文案的正向指引先备份再重试"，按句子搜，不按旧节号找。**
- 证据：`CONTEXT-20260826-02.md` 第 44 行（`tmp/` 非永久保留）。

### 4.15 依赖布局陈旧导致的构建失败，靠"全量重铺"而不是改代码解决

- **错在哪一步**：2026-10-15 `pnpm build` 报 undici 双版本类型冲突，第一反应容易以为是本次合并引入的代码问题。
- **被什么发现**：排查发现上游同 lockfile、CI 成功、`.npmrc` 与 lockfile 与上游逐字一致；顺手查到 hoist 链接的时间戳是 9 月 3 日，指向旧版本。
- **怎么修的**：`pnpm install --frozen-lockfile --force` 全量重铺（用户代跑），链接改指 undici@7.27.1 后构建通过。
- **现在防住了没有**：维护手册 3.2 分类表第二行就是这一类（"构建类型检查报同名依赖双版本类型冲突…且重试 install 仍失败"，判为"依赖布局陈旧"，处置是全量重铺）。**2026-11-25 复核实测在手册第 1161 行（旧版行号）**（按"依赖布局陈旧"搜，行号会变化）。（原文写"手册 10.4"与"第 425 行"，前者是旧版节号、后者是重写前的行号，均已失效。）
- 证据：`CONTEXT-20261014-02.md` 第 108 行。

### 4.16 用"整行追加注记"的脚本时插入位置算错

- **错在哪一步**：2026-10-30 往台账多处插入注记的脚本，首版没有严格从大到小插入，ECR-2609-001 的注记被插到了第 5 条与第 6 条之间。
- **被什么发现**：读回检查时发现位置不对。
- **怎么修的**：另写脚本把它剪出来移到"7. 状态:done"行之后，读回确认。
- **现在防住了没有**：没有自动机制。教训在 `CONTEXT-20261030-04` 第 67 行。
- 证据：`CONTEXT-20261030-04-压缩后复查与台账登记补全.md` 第 67 行。

### 4.17 材料里三处与实际不符（本文核对时发现，不是历史事故）

这一条严格说不属于"历史上出过的错"，属于本文核对时发现的记录内部矛盾与记录和事实不符，放在这里是因为它同样属于"读记录要重验"这一类教训。三处：

第一处，"纯删除"说法不对。`CONTEXT-20261014-02.md` 第 36 行写 `bb16383aa`（删 v1 引擎包）是"672 文件纯删除"。当次实测：`git show --shortstat bb16383aa` 输出 `865 files changed, 2803 insertions(+), 193135 deletions(-)`；按状态分（`git show --name-status --diff-filter=<状态>` 后 `wc -l`）是删除 697、新增 17、修改 139、重命名 12，加起来 865。所以三项都不符：文件数是 865 不是 672，删除数是 697 不是 672，而且它不是纯删除——还有 17 个新增与 139 个修改。这条记录写于 2026-10-14 的合并分析期，可能是当时用了另一种口径，也可能是笔误；本文没有回查当时的命令。

第二处，"32 加 1 等于 35"算不通。`CONTEXT-20261031-01` 第 24 行写"35 件冲突已全部解决"，第 34 行写预演清单是"35 件:32 内容加 1 修改/删除"——32 加 1 是 33，不是 35。两处都写 35，但括号里的构成算不通。本文按"35 件"写，因为合并提交 `1d8381a5b` 的信息里也写"35 件冲突逐文件处置"，两处独立记录一致；括号里那个"32 加 1"的构成无法核实，本文不采信。

第三处，合并提交信息里的区间写法前后颠倒。`78547e2c1` 的信息写"上游 15 笔新提交并入（961927739 至 15f3d9361）"，但按当次实测：该合并的两个父是 `214c19be1`（本线）与 `961927739`（上游），合并基点是 `676e4d822`；`git rev-list --count 676e4d822..961927739` 输出 `15`，所以区间应是 `676e4d822..961927739`；`15f3d9361` 是 `676e4d822` 之后的第一笔（`git rev-list --count 676e4d822..15f3d9361` 输出 `1`），不是区间的起点，而且从 `15f3d9361` 到 `961927739` 只有 14 笔。也就是说那句括注把新头写在前面、把起点写错了，但笔数 15 是对的。这一处不影响事实判断，只是记账形态不严谨，登记备查。

- **教训（与 4.8 同类）**：CONTEXT 与提交信息里的数字和区间都不能直接引用，引用前要重跑一次对应命令；同一份记录内部的算术也要自己算一遍。

### 4.18 22 件中文化只回读了 1 件

- **错在哪一步**：2026-08-27 完成 22 件工具描述中文化，实际只回读了 `bash.md` 一件（而且只抽查 15 行对 43 行），其余 17 件的中文内容是否写对，只有 Edit 成功返回支撑，没有逐件回读。
- **被什么发现**：自己在诚信清单里登记的（`CONTEXT-20260828-01` 第 87 行，原文说的是"十七件的内容正确性仅有 Edit 成功返回支撑，缺少逐件回读复核"）。
- **怎么修的**：后续会话补了 cron 三件的回读；其余十五件的系统性回读至今仍记录为开放项（同文件第 99 行"其余十五件中文翻译的系统性回读仍开放"）。
- **现在防住了没有**：没有。这是目前仍开放的缺失之一，写在这里是为了让下个会话知道这批翻译没有全部复核过。
- **件数口径提醒**：本条写的「22 件」是 2026-08-27 当时的口径。**2026-11-25 现行是 19 件**（见 2.1 第 [2] 块与清单第 2 节）：22 减掉随上游删除与交回上游的件、加上新增的，净变化结果就是 19。引用本条件数时须写明是哪个时点。
- 证据：`CONTEXT-20260828-01.md` 第 87 行、第 99 行。

### 4.19 教训清单的汇总：哪些有自动机制，哪些没有

| 教训 | 现在有自动机制吗 | 机制在哪 |
|---|---|---|
| 4.1 脚本整行替换误删 | 没有 | 只有台账文字纪律 |
| 4.2 正则拆开标识符 | 没有 | 只有 CONTEXT 记录 |
| 4.3 全量回归不限并发 | 有（手册写明命令与参数） | 手册 2.1 的并发约束段与 2.8 第 6 步 |
| 4.4 测试块替换边界 | 没有 | 只有台账文字纪律 |
| 4.5 快照录太早 | 没有 | 只有台账文字纪律 |
| 4.6 没画调用链就改源码 | 没有 | 只有 CONTEXT 与台账 |
| 4.7 虚标读取范围 | 没有 | 只有手册 2.1 事实纪律段的原则性要求 |
| 4.8 旧登记当现状 | 有（核查程序部分覆盖） | `kimicode-ecr-check.py` 能查出"定制已不存在但状态仍写 done"，查不出所有旧数字 |
| 4.9 git log 默认起点 | 没有 | 只有 CONTEXT |
| 4.10 用被拦命令 | 有（hook 拦截） | 0802 仓 `.kimi-code/hooks/` |
| 4.11 用错解释器 | 没有 | 只有 CONTEXT |
| 4.12 凭记忆断言缺陷 | 没有 | 手册 4.7 第 5 条（未读原文不定性） |
| 4.13 不使用文档记载的端点，自行尝试 | 没有 | 手册 6.1 与 6.4 |
| 4.14 用 rm -rf 清目录 | 有（hook 拦截） | 0802 仓 `.kimi-code/hooks/` |
| 4.15 依赖布局陈旧 | 有（分类表给方向） | 手册 3.2 分类表第二行 |
| 4.16 插入位置算错 | 没有 | 只有 CONTEXT |
| 4.17 记录数字与提交不符 | 没有 | 只有本文这一条 |
| 4.18 翻译未逐件回读 | 部分覆盖 | `kimicode-ecr-check.py` 按"中文至少 N 字"核对 21 件中文提示词是否在位，但不核对译文质量 |

**这张表的结论**：18 条教训里 **6 条有机制或部分覆盖**（严格「有」的 4 条是 4.3 命令被写进手册、4.10 与 4.14 由 hook 硬拦截、4.15 分类表给方向；「部分覆盖」的 2 条是 4.8 与 4.18，都由 `kimicode-ecr-check.py` 覆盖一部分），**其余 12 条没有**。这就是为什么本图要把教训单列成一部分——这些教训只留在 `tmp/ai-sessions/` 的 CONTEXT 里，一旦那份文件被清理就找不回来了。

**这处数字的来历**（2026-11-26 复核）：原写「5 条有机制、13 条没有」，与表内逐行状态不符（按「有 + 部分覆盖」数是 6，按严格「有」数是 4）。已按逐行状态改成 6 / 12，并写明两种口径。判据：`grep -c "^| 4\."` 得 18 行（对应 4.1 至 4.18），逐行读「现在有自动机制吗」列。

---

## 第五部分：当前状态与下一步

### 5.0 现行状态(2026-11-27 第 25 轮同步后当次实测)

| 项目 | 状态 | 证据 |
|---|---|---|
| 分支 | `rz-custom` | `git branch --show-current` |
| HEAD | **不写成固定值**，以 `git rev-parse --short=9 HEAD` 当次输出为准（本行所在文件每次文档提交都会移动 HEAD，固定值必然过期） | `git rev-parse --short=9 HEAD` |
| 工作区 | 干净（`git status --short --untracked-files=no` 无输出） | `git status --short --untracked-files=no` |
| 本线自有提交 | **不写成固定值**，以 `git rev-list --count origin/main..HEAD` 当次输出为准（每次文档提交加 1） | `git rev-list --count origin/main..HEAD` |
| 合并提交 | 10 笔(`0f7f85a54` 第 16 轮、`90e9c88e8` 第 17 轮、`6ced27400` 第 18 轮、`35b631859` 第 19 轮、`4a9a7b299` 第 20 轮、`bc1dbb60e` 第 21 轮、`0facc3cc0` 第 22 轮、`173fbbebc` 第 23 轮、`af326c634` 第 24 轮、`49719c7b6` 第 25 轮,都是上游树提交) | `git log -n 50 --format='%h %p %s' --merges HEAD` |
| 上游头 | `cc10b4bb7`(`apps/kimi-code` 版本行 `2.8.1`,第 25 轮合入的 15 笔未改版本行) | `git rev-parse origin/main` 与 `git show origin/main:apps/kimi-code/package.json` |
| 定制面 | 65 件(2026-11-27 第 25 轮同步后实测:64 件加 `docs/备份-kimi-code定制线维护手册-v4-20261127.md`;第 22 至 24 轮为 64 件) | `git diff --no-renames --name-status 49719c7b6..HEAD` |
| 工作区项目 | **33 个成员**（`pnpm install` 的「Scope: all 34 workspace projects」把仓库根也算一个，34 = 33 成员 + 根）；`pnpm -r list --depth -1 --json` 实测 34 个 path（含根） | 逐 glob 展开 `package.json` 计数得 32 个文件（`docs/` 也是成员但包名不同）；或 `pnpm -r list --depth -1 --json` |
| 版本号 | `2.8.1-custom`（跟随上游版本行；理由见台账 ECR-2611-011 第 2.2 条与 ECR-2611-009 第 3 条） | `grep -n '"version"' apps/kimi-code/package.json` |
| 安装包 | **第 25 轮已出包(2026-11-27 17:31)**:`apps/kimi-code/dist-native/artifacts/kimi-code-linux-x64.zip`,**66307606 字节**,sha256 `7092ead6e668d2be96c4376807e92a95a35d6c2ac29665d4c47150754026df4c`,解包 `--version` 为 `2.8.1-custom`。**此前第 21 至 24 四轮未出包**;出包记录见 `tmp/ai-sessions/20261127-108-出包记录.md` | `sha256sum -c`、解包实测 |
| 现役程序 | `2.7.4-custom`(用户 2026-11-25 13:18 亲手替换)。**与新产物 `2.8.1-custom` 不一致**:新包已就绪,待用户按手册 5.4 亲手替换 | `~/.kimi-code/bin/kimi --version` |
| 自动更新阻断 | `auto_install = false`（`~/.kimi-code/tui.toml` 第 15 行）与 `KIMI_CODE_NO_AUTO_UPDATE=1` 两条都在位 | 第 23 轮开工时实测 |
| 外置盘备份 | 34 份 tar(2026-11-27 当次实测);最新一份是 `kimicode-repo-auto-20261127-171524.tar`(第 25 轮出包前置 17:15 跑)。**300 秒新鲜窗口只在刚跑完备份的那一刻成立**;替换现役程序前必须重跑 `bash kimicode-backup-repo.sh` | `ls -1 /media/rz/284A-3698/kimicode-repo-backups/*.tar \| wc -l` 输出 34(`kimicode-backup-repo.sh` 第 31 行 `KEEP_COUNT=96`) |
| 定制存在核查 | 69 条判据全过 | `python3 kimicode-ecr-check.py --quiet` |
| 台账 | 38 条(第 24 轮新增 `ECR-2611-013` 至 `ECR-2611-015`,第 25 轮新增 `ECR-2611-016`) | `grep -c '^### ECR-'` |
| 全量回归 | 第 25 轮两轮(同工作区):2 workers 1294.45 秒与 8 workers 523.86 秒同为 1635 文件 / 30430 用例,**16 文件失败、93 个唯一用例失败**;集合差 0/0/92 判据通过;93 条全部归因(73 路径空格转义、5 双常量、7 i18n 选中文、5 locale、1 中文标题、1 Electron SUID、1 I/O 慢),无一指向本线代码。逐条归类见 ECR-2611-016 第 5 条 | `env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=2`(`--maxWorkers=8` 同数),日志 `/tmp/kimi-full-108.log` 与 `/tmp/kimi-full-108b.log` |
| 定向测试 | 第 25 轮 10 文件 351 用例全绿(fullCompaction + contextMemory + toolSelect),零处置;出包轮另跑压缩域 7 文件 220 用例全过 | 详见台账 ECR-2611-016 第 5 条 |
| 出包前的两个补充包 | **第 25 轮出包轮已跑**:`packages/minidb` 45 文件 554 用例(553 passed / 1 skipped)退出码 0;`packages/pi-tui` tests 1258、pass 1256、fail 0、skipped 2 退出码 0 | `/tmp/kimi-minidb-108.log`、`/tmp/kimi-pi-tui-108.log` |

**这一节的所有数字都是 2026-11-27 第 25 轮同步与出包后的实测值,每一轮同步后重算一次。** 旧的 31 条、`2.8.0-custom`、`1610 文件 / 29803 用例`、`24 份 tar` 这一批值只作历史对照,需要查可以用 `git log` 找回。

**第 20 轮带来的结构性变化（写在这里是为了让下一轮进场时不被旧结构误导）**：

1. **上游把 `src/workspace/` 整目录改名为 `src/project/`**（`c6dec96ae`，`refactor: rename the Workspace concept to Project (#5206)`）。本线受影响的是 `systemFile.ts`（手册 8.2 引用它）与 `sessionLifecycleService.ts`（手册 2.7 的内容级判据里引用它），两件的文件内容与行号都未变，只是目录名变了。台账判据表里两条 `test/workspace/workspaceAgentProfileLoader/{agentFile,systemFile}.test.ts` 同步改到 `test/project/projectAgentProfileLoader/`。
2. **上游新增 Git worktree 服务与一批用例**（`8286e8f62`）：`test/app/worktree/worktreeService.test.ts`（92 用例）首次出现在本线回归里，其中 4 条因 git 输出本地化（断言 `'locked'`、`'submodules'`，实得中文）而红。
3. **上游 CI 的 `ci.yml` 与 `e2e.yml` 变了**：`ci.yml` 从 7 个顶格 job 变成 6 个（`release-workflow-tests` 并入 `lint`、`test-pi-tui` 与 `test-vscode-legacy` 合并成 `test-standalone-suites`），`build` job 新增两步（生成声明文件检查、构建产物上跑 reconnect 回归），`test` job 的 PR 分支改成「只跑 diff 波及的包」；`e2e.yml` 从「手动 + PR」扩成三种触发面并新增 `gate` job。17 个 workflow 行数从 2600 增到 2742。
4. **`tool.test.ts` 的处置遇到「`take-upstream` 丢本线形态」这一类错误**：先按快照类整件取上游版，把 77 处 `explore` 到 `coder` 替换一并丢掉（`explore` 从 77 涨到 102），改用「只解冲突段、保留其余」才恢复。手册 2.5 已补这条判据。
5. **`plan` 因陈旧远端子引用中止**：38 个 `refs/remotes/origin/pr-assets/<N>` 残留使 `git fetch origin` 非零退出。手册 2.2 前置检查已新增第 6 条。

### 5.1 上一轮 merge 形态的记录（2026-11-11，历史保留）

2026-11-11 更换了历史形态。要点：

| 项目 | 当时的状态 |
|---|---|
| `main` | 纯净上游，不接收本线改动（`7490d07d3`） |
| `rz-custom` | 定制线，基底 `7490d07d3`（2.5.3） |
| 本线提交 | 2 笔：`f8a7cc771`（ECR 层，58 文件）与 `1cb363133`（台账回填） |
| 合并提交 | 0 笔 |
| 定制面 | 58 件 |
| 旧历史 | `archive/main-20261031` 与 `archive/rz-custom-merge-20261111` |

**为什么改**：旧形态下每轮同步产生一笔合并提交，里面同时装着官方改动与我们的定制重算差异，导致打开任何定制文件看历史，最后一条永远是 `Merge origin/main`（实测 53 件里 38 件如此）。新形态下每轮同步产生两笔：一笔树等于纯上游的提交（只记"合入了官方哪一笔"），一笔 ECR 层提交（只含我们的改动）。

**不用 rebase 的原因**（2026-11-11 实测）：直接 rebase 37 笔旧提交会撞 19 笔冲突、142 个冲突对、涉及 54 个文件，重放后定制面只有 7 件与当前一致。原因是旧补丁改的是 0.38.0 时代的文件，那些内容在 2.5.3 里已经不存在，补丁无法应用。ECR 层方式搬的是"当前这一刻的文件内容"，不是"当年那笔补丁"。

### 5.2 在等你决定的事

**当前有三条待决定项与一条新增**(每条附证据出处;不属于"待决定"的待验证项在手册第八章,与本节无关)。**2026-11-27 第 24 轮复核:第 4 条(`default_swarm_mode`)与第 5 条(远端子引用残留)已查清并消解;原三条仍在;新增第 6 条(docs 过程记录与 git 时间线的关系)。**

1. **`context-recovery-footer.md` 要不要中文化**（`CONTEXT-20260905-02.md` 第 51-52 行记录的候选，`tmp/` 非永久保留）。这份文件是 10 行的死代码（`wc -l` 输出 10，注入已摘除、不再渲染）。2026-11-13 复核：`contextBudget` 功能域与 `context-budget.md`、`compaction-ahead.md` 两个模板在 2.1.1 合并后已不存在（`ls packages/agent-core-v2/src/features/` 无 contextBudget，`find` 零命中），所以这条候选只剩这一个对象。记录里的判断是"影响面为零，可不动"。**没有决定记录，维持待决。**

   **第 17 轮复核补充（行号已于 2026-11-25 复核实测更新）**：该模板文件仍在树上（`wc -l` 输出 10），唯一引用点是 `packages/agent-core-v2/src/agent/fullCompaction/contextRecovery.ts:4` 的 `?raw` 导入；`renderContextRecoveryPointer` 在 `fullCompactionService.ts:947` 被调用，但那处调用点所在方法 `renderRecoveryFooter`（第 942 行定义）本身**没有调用方**——本线 ECR-2609-001 摘除的就是对它的调用。所以整条渲染链是断的，中文化该模板对模型不可见。维持"影响面为零，可不动"。

   **第 23 轮复核补充（2026-11-27 复核实测）**：上游 `c9ab89472` 改压缩请求构造后该文件行号整体前移 33 行——`renderRecoveryFooter` 现在定义在 **第 909 行**、`renderContextRecoveryPointer` 的 import 在第 51 行、调用在第 914 行。整条链仍是断的（该方法仍无调用方），结论不变。

按手册 2.2 的前置检查执行;另外读 `tmp/ai-sessions/` 里最新的一份 CONTEXT(读之前先用 `ls -a` 看当次目录,不要按本文写作时的文件名找),再跑 `python3 kimicode-ecr-check.py`。

3. **仓库根备份脚本要不要入台账正表**（台账第四节第 1 条）。`kimicode-backup-repo.sh`（实施提交 `bea36cf9f`，与 `.gitignore` 凭证目录排除合为一笔；可执行位修复随 `ade1d058b`）目前不在正表，原因是登记口径没定：严格口径（只登记对官方代码的修改）则不入册、归工程基建资产清单；宽口径（参照固件仓 0601 对本地工具建条的先例）则应入册。**等用户确定口径。**

如果只是出包(本轮没有上游可合),按手册 **5.2** 走——它把前置条件五项、主程序七步与时序约束排在一张表里(出包记录的七项见手册 5.5)。

5. **远端子引用残留要不要清理**（2026-11-27 第 23 轮新增）。`git for-each-ref 'refs/remotes/origin/*/*'` 实测 **437 个多层子引用**（`feat` 133、`fix` 124、`qer` 28、`release` 22、`test` 22、`codex` 19、`refactor` 17 等），`git remote prune origin --dry-run` 列出约 200 个待删。**本轮 `plan` 与 `apply` 都成功执行**（`git fetch origin` 没因残留报错），所以残留没有阻断本次同步；但它是下一轮的风险点——上游一旦删同名分支而本地留着子引用，`fetch` 会以非零码退出、脚本 `check=True` 直接中止（手册 2.2 前置检查第 6 条记录的上次现场是 38 个 `pr-assets/<N>`，本轮 437 个远大于它）。手册 2.2 明确「不要直接跑 `git remote prune origin`」——它会删约 200 个引用，删前应留下重建命令。**已于 2026-11-27 清理完毕,处置见本节末追加的处置结果。**
【2026-11-27 处置结果: 本条已消解——导出 591 条 ref 全量清单后 `git fetch --prune origin`,残留清零(上游 388 对本地 388,缺失 0)。处置登记见台账 `ECR-2611-015` 与 `tmp/ai-sessions/20261127-105-五项决定执行草稿纸.md`。】


6. **docs 过程记录与 git 时间线的关系怎么处理**(2026-11-27 新增)。现行文档体系里过程性记录(`tmp/` 下的 CONTEXT 与草稿纸)不入 git,而台账与演进图按纪律不复制过程,结果是「一个文件点开看 git 历史」看不到过程演变——过程只存在于会被定期清理的 `tmp/` 里(2026-11-27 的分析:手册把过程推给台账、台账把过程推给 git、git 不收过程,三个环节互相推诿,过程层因此断裂)。候选方案:(a) 历史过程档案化进 `docs/` 下的历史层;(b) 过程记录入 git(推翻 2026-09-05 `tmp/` 不入库的决定);(c) 分层承载。**等用户决定。**
**已消解、不再需要决定的两条**（保留在此以便对上旧 CONTEXT）：

- **旧手册监控点表的两条路径写错**：那张表随 2026-11-12 的手册整体重写消失了（`grep -n "监控点"` 在现行手册里零命中）。问题不复存在。当时的实测结论（`profile-shared.ts` 在 `src/app/agentProfileCatalog/`、`systemFile.ts` 在 `src/workspace/workspaceAgentProfileLoader/internal/`）仍然正确，可用于核对旧记录。
- **`fold.ts` 的 `codePointAt` 用法**与 **retryable 重构跟不跟上游**：这两个文件在 `b263e80ff`（2026-11-11）整目录删除 `src/human/eventStore/` 与 loop 重构之后已不在树上。原待决对象消失。

### 5.3 明确不属于"等你决定"的事

把已经定了的写清：

- 上游发版模式**不采纳**。`CONTEXT-20261031-01` 第 80 行记录用户 2026-10-31 的决定：只做内容合并，不采用上游新发版模式（发版分支体系与 canary 通道不进入本线工作方式，出包按既有程序）。
- 同步方式**自 2026-11-11 起为"上游树提交 + ECR 层提交"两笔，不用 rebase**（见 5.1 与手册第二章）。此前的 merge 形态已作废，`archive/rz-custom-merge-20261111` 保留那一段的完整记录。
- ECR-2608-006（v2 引擎权限规则注入修复）**状态为 done，由上游实现**。上游 2.5.2 已实现规则注入，本线不需要实施修复补丁（详见台账该条的期后注记）。
- 推送**不由 AI 执行**。手册 2.1 的授权边界表把 `git push` 任何形态列在"永远不执行"一栏。用户 2026-11-13 曾授权一次，该授权只对当次有效。
- 替换现役程序**只能用户亲手做**。维护手册 5.4 开头写明"本节 AI 一律不得代为执行"。

### 5.4 下一次开工的第一步

进场序列（新版手册未把进场单列一节，相关要求分在 2.1 执行约定与 2.2 前置检查）：读手册全文、读 `tmp/ai-sessions/` 里最新的一份 CONTEXT（读之前先用 `ls -a` 看当次目录，不要按本文写作时的文件名找）、跑 2.2 的前置检查六条与 `python3 kimicode-ecr-check.py`。

如果要做合并,先 `git fetch origin` 重新取一次上游头。本文写时 `origin/main` 是 `cc10b4bb7`(2026-11-27 第 25 轮同步后的值),上游每天还在前进,明天这个数会变。

如果只是出包（本轮没有上游可合），按手册 **5.5** 走——它是出包时的唯一清单，把前置五项、七步主程序、时序约束三条与必须记录的七项排在一张表里。

---

## 附：本文的核对清单

### 一、被逐件核对过的事实（2026-11-27 第 23 轮）

本文 2026-11-27 这一轮核对过的内容与命令：

| 核对项 | 命令 | 结果(采集快照;各行的采集时点不一,要新鲜值按命令列重跑) |
|---|---|---|
| 现行形态的 merge 笔数 | `git log -n 50 --format='%h %p %s' --merges HEAD` | 10 行(`49719c7b6`、`af326c634`、`173fbbebc`、`0facc3cc0`、`bc1dbb60e`、`4a9a7b299`、`35b631859`、`6ced27400`、`90e9c88e8`、`0f7f85a54`) |
| 归档分支的 merge 笔数 | `git log -n 50 --format='%h %p %s' --merges archive/rz-custom-merge-20261111` | 7 行(旧采集,按命令列重跑可刷新) |
| 定制面件数与分布 | `git diff --no-renames --name-status <本轮上游树提交>..HEAD` | **第 25 轮 `49719c7b6..HEAD` 实测 65 件**(64 加备份件 `docs/备份-kimi-code定制线维护手册-v4-20261127.md`):agent-core-v2 46、docs 10、仓库根 4、apps/kimi-code 1、packages/core 4。历史:第 20 轮 61 件、第 21 轮 59 至 65 件、第 22 至 24 轮 64 件、第 25 轮 65 件 |
| 台账条目数 | `grep -c '^### ECR-' docs/kimi-code定制线ECR变更台账.md` | 38(第 24 轮新增 `ECR-2611-013` 至 `ECR-2611-015`,第 25 轮新增 `ECR-2611-016`) |
| 版本号 | `grep -n '"version"' apps/kimi-code/package.json` | 第 3 行 `2.8.1-custom`（2026-11-27 实测） |
| 上游版本号 | `git show origin/main:apps/kimi-code/package.json` 后 `grep -n '"version"'` | 第 3 行 `2.8.1`（2026-11-27 实测） |
| 手册是否还有速览表 | `grep -c "速览" docs/kimi-code定制线维护手册-v4.md` | 0 |
| 工具描述文件行数 | `wc -l` 逐件 | bash 39、read 20、edit 15、write 16、read-media 9（上游本轮未改这 19 件中文版，脚本 `/tmp/20261127-surface-crosscheck.py` 实测 38 件 `.md` 定制件里被上游碰过的 0 件） |
| 压缩模板行数 | `wc -l` | compaction-instruction 33、compaction-summary-prefix 6 |
| 两个常量位置 | `grep -n COMPACT_USER_MESSAGE` 于 compactionHandoff.ts | 定义 10、11 行（上游这一笔只改该文件第 1 行 import） |
| 恢复页脚方法位置 | `grep -n renderRecoveryFooter` 于 fullCompactionService.ts | 只在 **909** 行定义，无调用点（第 23 轮上游改压缩请求构造后行号前移 33 行） |
| `renderContextRecoveryPointer` 的调用链 | `grep -rn renderContextRecoveryPointer` 于 fullCompaction/ | 三处：`contextRecovery.ts:13` 定义、`fullCompactionService.ts:51` import、`:914` 调用。整条链因 `renderRecoveryFooter` 无调用方而断 |
| 子代理清单 | `grep -n subagents` 于 profiles.ts | 100 行 `subagents: ['coder'],`（第 23 轮复跑，与第 20 轮同值） |
| `coerceTypes` 位置 | `grep -n coerceTypes` 于 `packages/core/src/tool/args.ts` | 第 13 行一处（第 23 轮复跑，与第 20 轮同值） |
| .gitignore 的 tmp 规则 | `grep -n "tmp/"` | 命中 7 行规则（上游本轮未改 `.gitignore`，该件在「上游没碰过的定制件」里） |
| 提示词文件总数 | `grep -rn "?raw" --include='*.ts' packages/agent-core-v2/src apps/kimi-code/src` 逐条解析去重 | 79 件（第 19 轮实测值） |
| 定制存在核查 | `python3 kimicode-ecr-check.py` | **69 条判据全过**(第 24 轮判据表新增 ECR-2611-013 一行) |
| 工作区项目数 | `pnpm install --frozen-lockfile` | 「Scope: all 34 workspace projects」（第 23 轮实测，25 行日志）；`pnpm -r list --depth -1 --json` 实测 34 个 path（含根） |
| 有 build 脚本的成员数 | 逐 glob 展开 `package.json` 与构建日志去重 | **21 / 33**（第 20 轮两个独立来源同值） |
| workflow 数与总行数 | 逐文件读行数(脚本 `/tmp/20261127-workflow-count.py`) | 16 个文件、**2890 行**(第 24 轮实测:上游 `488dbc119` 删除 `e2e-smoke.yml` 后重新点数;此前 17 个 2800 行) |
| 外置盘备份份数 | `ls -1 /media/rz/284A-3698/kimicode-repo-backups/*.tar \| wc -l` | **34**(2026-11-27 第 25 轮实测;最新 `kimicode-repo-auto-20261127-171524.tar`) |
| 全量回归 | `env -u KIMI_CODE_NO_AUTO_UPDATE pnpm exec vitest run --maxWorkers=2` | 1635 文件 / 30430 用例,**16 文件失败、93 个唯一用例失败**(第 25 轮两轮同数);失败全部归入已登记根因 |
| 失败文件与本线定制面的重合 | `git rev-parse HEAD:<路径>` 与 `origin/main:<路径>` 逐件比 | **第 24 轮:16 件失败文件没有一件是本线改过的文件**;93 条失败逐条归因全部落在已登记根因表,无一指向本线代码 |
| `%20` 风险点 | `grep -rn "import.meta.url" --include='*.ts' packages apps` | 第 24 轮回归里 73 条失败属此类(vis-server 10 个测试文件,`build.ts` 那一处未变) |
| 上游 CI workflow 的触发面 | 逐个读 `on:` 段 | (第 24 轮上游 `488dbc119` 删除 `e2e-smoke.yml`,workflow 从 17 个变 16 个) |
| 文档站构建 | `pnpm -C docs run build` | 上一次 2026-11-26 采集:退出码 0、183 行、`build complete in 12.35s`;四份本线文档确实参与 VitePress 构建 |

### 二、明确没核上的东西

以下几条不做结论，如实标注：

1. **35 件冲突的构成**：`CONTEXT-20261031-01` 第 34 行写"35 件：32 内容加 1 修改/删除"，32 加 1 是 33。本文按"35 件"写（与合并提交信息一致），括号里的构成无法核实。
2. **`78547e2c1` 提交信息里的区间写法**：信息写"961927739 至 15f3d9361"，但按实测区间是 `676e4d822..961927739`。本文按实测写。
3. **台账里"误删 21 行"的表述**：一手记录写"误删该行前半段"，提交 stat 是 1 增 1 删。本文按一手记录写。
4. **早期四个合并当年的冲突情况**：只有 CONTEXT 的记载，本文按"记录称……本次未验证"写。
5. **`splice-replay.test.ts` 与 `loop.test.ts` 的历史归属**：本图 2.1 已删掉这两件（前者被上游删除、后者已交回上游），但它们在 2026-11-09 那一版图里确实属于测试适配。旧 CONTEXT 若引用那一版，以台账现状行为准。
6. **2.5.2 那一轮（`f52d86bb5`）的上游侧版本**：1.2 主表那一行的版本列写 `2.5.2`，来源是合并提交标题里的括注，**没有单独用 `git show <上游侧父>:apps/kimi-code/package.json` 核实上游侧父的版本行**。其余 12 行的版本值都核过。引用该行时按"记录称"对待。
7. **`packages/minidb/AGENTS.md` 第 2 批未读**：第 1 批读过（29 行），第 2 批没重读。本图没有依赖它的事实，登记备查。




