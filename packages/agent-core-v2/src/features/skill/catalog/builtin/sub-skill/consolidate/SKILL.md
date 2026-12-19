---
name: consolidate
description: 按已批准的子技能分组方案，把用户指定的 skill 移入父级技能包，并为每个被改动的目录创建带时间戳的备份。
disable-model-invocation: true
---

# 合并子技能（`sub-skill.consolidate`）

执行重组操作：把用户指定的 skill 移入父级技能包，形成子技能层级。

## 何时使用

- 用户已批准一份分组方案（通常来自 `sub-skill.review`），并要求实施。
- 需要把独立存在的 skill 迁入新建或既有的父级技能包。

## 流程

1. **确认方案。** 复述哪些 skill 将被移动、移动到何处，并请用户在做出任何文件改动**之前**确认。
2. **备份每一个原始 skill 目录。** 移动任何内容之前，为每个将被改动的 skill 目录创建带时间戳的备份。
   - 对于位于 `<root>/<skill-name>/SKILL.md` 的 skill，备份整个 `<skill-name>` 目录：先单独执行 `date +%Y%m%d-%H%M%S` 取得时间戳，再把时间戳值代入 `<时间戳>` 执行：
     ```bash
     cp -r <skill-name> "<skill-name>.<时间戳>.bak"
     ```
   - 保留全部备份，不得覆盖已有的备份文件。
3. **创建或更新父级技能包。**
   - 父级技能包不存在时，创建 `<parent-name>/SKILL.md`，并在 frontmatter 中写 `has-sub-skill: true`。
   - 父级技能包已存在时，确认其 frontmatter 含 `has-sub-skill: true`。
4. **把子技能移入父级技能包。** 把每个子技能的整个目录移动到父级技能包之下。
   - 使用 `mv -n <root>/<child> <root>/<parent>/<child>` 移动；目标已存在时 `mv -n` 不会覆盖，先停止并向用户确认。
   - 示例：`web-search/` → `web-research/web-search/`
5. **保持文档目录与技能目录对齐。** 移动文档、参考资料、示例、资源或其他附属目录时，使其与新技能目录布局保持对齐。
   - 保留 `SKILL.md` 指向 `references/`、`assets/`、`examples/` 或模板文件的相对链接。
   - 子技能从 `<root>/<child>/` 移动到 `<root>/<parent>/<child>/` 时，其文档附属内容随之移动，除非已批准的方案另有说明。
   - 不得把文档留在原位置，也不得把互不相关的文档目录合并到一起。
6. **核对结果。** 列出新的目录结构，确认每个已移动的 skill 仍有有效的 `SKILL.md`，且 frontmatter 含必需的 `name` 与 `description`。移动完成后核对文档目录对齐情况与相对链接。
7. **报告改动。** 汇总移动了哪些内容、新的结构、哪些文档目录随之移动，以及备份所在位置。

## 禁止事项

- **未经备份不得移动任何 skill。**
- **不得覆盖已有备份**，一律使用新的时间戳后缀。
- **移动过程中不得丢失 frontmatter 或附属文件**，整个目录必须完整保留。
- **不得破坏文档目录对齐**，参考资料、资源、示例与模板必须与使用它们的技能目录保持对齐。
- **不得建立过深的层级**（三层及以上），除非用户明确要求。
