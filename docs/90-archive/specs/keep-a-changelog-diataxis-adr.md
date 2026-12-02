# 开源规范档案 · 变更日志（Keep a Changelog v1.1.0）+ 文档四象限（Diátaxis）+ 架构决策记录（MADR）

> 来源：[Keep a Changelog v1.1.0](https://keepachangelog.com/en/1.1.0/) ｜ [Diátaxis](https://diataxis.fr/) ｜ [ADR & MADR Template](https://adr.github.io/)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手官网与 MADR 原件严谨汉化）

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/specs/keep-a-changelog-v1-1-0.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. Keep a Changelog v1.1.0（变更日志撰写规范）

- **第一原则**：**变更日志是写给人类协作者看的，不是给机器解析的**——严禁直接把原始 `git log` 导出塞进变更日志（其中充斥合并提交与琐碎噪声）。
- **结构纪律**：
  - 顶部保留 `## [Unreleased]（待发布变更）` 汇总尚未发版的修改；
  - 正式版本按**时间倒序**排列，日期统一使用 ISO 8601 标准格式（`YYYY-MM-DD`），配合语义化版本号与版本对比链接；
  - 版本内部固定采用六类标准化分组（**无内容分组一律省略**）：
    - `Added（新增）`：新增功能或能力；
    - `Changed（变更）`：现有功能或行为的调整；
    - `Deprecated（已弃用）`：即将移除的功能预告；
    - `Removed（已移除）`：本版正式删除的功能；
    - `Fixed（修复）`：各类缺陷修正；
    - `Security（安全）`：安全漏洞修复与安全加固；
  - 因严重缺陷或安全事故撤回的发行版必须保留标题并醒目标注 `[YANKED]（已撤回）`；
  - 重大破坏性移除前必须经过至少一个 `Deprecated` 预告版本，不可骤然删除。

---

## 2. Diátaxis 技术文档四象限模型

依据读者当前面临的两个核心坐标——「**处于学习态还是工作态？需要行动指引还是理论认知？**」，所有技术文档严格划分为互不混杂的四象限：

| 象限名称 | 服务场景 | 文体特征 | 本体系对应示例 |
|---|---|---|---|
| **教程（Tutorials）** | 学习 × 行动 | 手把手带领新手走完一堂保证成功的第一课 | [README.md](../../../README.md) 快速接入指南 |
| **操作指南（How-to Guides）** | 工作 × 行动 | 面向已入门者解决具体工程问题的步骤化方案 | [03-execution-and-verification.md](../../../03-execution-and-verification.md) |
| **技术参考（Reference）** | 工作 × 认知 | 中性、无歧义、与被描述系统结构镜像对齐的事实条目 | [90-reference-and-templates.md](../../../90-reference-and-templates.md)、命令与退出码表 |
| **原理释义（Explanation）** | 学习 × 认知 | 从更高视角阐明设计动机、权衡利弊与学术背景 | [01-harness-architecture.md](../../../01-harness-architecture.md)、ADR 背景段 |

**象限坍塌定律**：相邻象限会互相吸引（例如教程里塞满参考参数表、操作指南里夹杂长篇历史背景），这是文档腐化的首要根源——一旦发现混类，必须立即拆分并改为相对路径互链。

---

## 3. MADR（Markdown 架构决策记录）标准中文对照结构

以下结构译自 `adr/madr` 官方标准模板，兼顾学术严谨性与工程可审计性：

```markdown
---
status（状态）: "{proposed（提议中） | rejected（已否决） | accepted（已采纳） | deprecated（已弃用） | superseded by ADR-0123（已被 ADR-0123 取代）}"
date（日期）: YYYY-MM-DD
decision-makers（决策者）: <核心拍板人名单>
---
# <以简短标题概括待解决的问题与选定方案>

## 背景与问题陈述（Context and Problem Statement）
<用两三句话或典型场景界定当前面临的技术问题及架构影响范围>

## 决策驱动因素（Decision Drivers）
* <驱动力 1：例如期望的质量属性、性能指标、合规约束或成本上限>
* <驱动力 2>

## 备选方案（Considered Options）
* <方案一名称>
* <方案二名称>
* <方案三名称>

## 决策结论（Decision Outcome）
选定方案：「<方案一名称>」，理由：<说明该方案如何满足决定性约束或综合权衡最优>。

### 演进后果（Consequences）
* 正向收益（Good）：因为……
* 负面代价（Bad）：因为……

### 落地确认（Confirmation）
<说明如何验证本决策已被正确执行——例如依赖哪项架构适应度测试、静态检查或代码评审条款>

## 各备选方案利弊对比（Pros and Cons of the Options）
### <方案一名称>
* 优势（Good）：……
* 中性影响（Neutral）：……
* 劣势（Bad）：……
```

> 不可变纪律：既有的架构决策被推翻时**绝不允许原地篡改历史正文**，必须新建编号递增的 ADR 并回链将旧篇状态更新为 `superseded by ADR-XXXX（已被 ADR-XXXX 取代）`。
