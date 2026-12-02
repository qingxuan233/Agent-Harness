# 开源规范档案 · Keep a Changelog v1.1.0 + Diátaxis + MADR 决策记录

> 来源：[Keep a Changelog v1.1.0](https://keepachangelog.com/en/1.1.0/) ｜ [Diátaxis](https://diataxis.fr/) ｜ [ADR & MADR Template](https://adr.github.io/)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手官网与 MADR 原件整理）

---

## 1. Keep a Changelog v1.1.0 核心规范

- **第一原则**：**Changelog 是写给人看的，不是给机器看的**——严禁直接把原始 `git log` dump 进变更日志（充斥 merge commit 与琐碎噪声）。
- **结构纪律**：
  - 顶部保留 `## [Unreleased]` 汇总待发变更；
  - 正式版本按**时间倒序**排列，日期一律使用 ISO 8601（`YYYY-MM-DD`），配语义化版本号与对比链接；
  - 内部固定使用六类分组：`Added`、`Changed`、`Deprecated`、`Removed`、`Fixed`、`Security`——**空分组一律省略**；
  - 因严重缺陷/漏洞被撤回的版本保留条目并醒目标注 `[YANKED]`；
  - 重大破坏性变更必须先经历 `Deprecated` 版本预告期，再在下一大版本进入 `Removed`。

---

## 2. Diátaxis 文档四象限模型

依据用户两个核心问题——「**在学习还是在工作？需要行动指引还是理解认知？**」，所有技术文档严格划分为互不混杂的四象限：

| 象限 | 服务场景 | 特征 | 本体系对应示例 |
|---|---|---|---|
| **Tutorials（教程）** | 学习 × 行动 | 带着新人走完一堂保证成功的第一课 | `README.md` 快速接入步骤 |
| **How-to guides（指南）** | 工作 × 行动 | 面向已入门者解决特定实际问题的步骤 | [03-execution-and-verification.md](../../../03-execution-and-verification.md) |
| **Reference（参考）** | 工作 × 认知 | 中性事实与结构镜像，准确无歧义 | [90-reference-and-templates.md](../../../90-reference-and-templates.md)、命令/退出码表 |
| **Explanation（释义）** | 学习 × 认知 | 阐明为什么这样设计、权衡与背景 | [01-harness-architecture.md](../../../01-harness-architecture.md)、ADR Context |

**坍塌定律**：相邻象限互相吸引（教程里塞参考表、指南里讲长篇背景）是文档腐化的主因——发现混类即拆分并互链。

---

## 3. MADR 架构决策记录标准结构（摘自 `adr/madr` 官方模板）

```markdown
---
status: "{proposed | rejected | accepted | deprecated | superseded by ADR-0123}"
date: YYYY-MM-DD
decision-makers: ...
---
# <解决的问题与选定方案短标题>
## Context and Problem Statement
## Decision Drivers
## Considered Options
## Decision Outcome（含 Consequences: Good / Bad 与 Confirmation 适应度验证方式）
## Pros and Cons of the Options（各备选方案正反对比）
```

> 纪律：既有 ADR 被推翻时**绝不原地篡改历史**，而是新建 ADR 并将旧篇标为 `superseded by ADR-XXXX`。
