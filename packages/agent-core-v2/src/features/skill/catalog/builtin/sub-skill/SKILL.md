---
name: sub-skill
description: 发现 skill 清单，并将其重组为分层的子技能包。当用户要求审查、分组或把若干 skill 合并进一个父级技能包时使用。
disable-model-invocation: true
has-sub-skill: true
---

# 子技能（sub-skill）

容器技能：分析本地 skill 清单，将其重新组织为分层的子技能包（`has-sub-skill: true` 的父级技能，子技能置于其中）。

## 何时使用

- 用户要求审查、重新组织或合并 skill。
- 存在大量关联松散的 skill，分层分组可能带来好处。
- 用户要评估一个新 skill 是否应作为既有 skill 的子技能。

## 子技能

- **`sub-skill.review`**：分析当前清单，提出可选的子技能分组方案。
- **`sub-skill.consolidate`**：按已批准的分组方案把 skill 移入父级技能包，并为每个被改动的目录创建带时间戳的备份。

通常的流程是：先运行 `sub-skill.review`（只读，产出方案），用户批准方案之后再运行 `sub-skill.consolidate`。未经用户明确同意，不得运行 consolidate。
