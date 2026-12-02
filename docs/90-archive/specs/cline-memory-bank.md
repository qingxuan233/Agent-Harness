# 开源规范档案 · Cline Memory Bank（六文件分层跨会话记忆规范）

> 来源：[Cline Docs: Memory Bank](https://docs.cline.bot/best-practices/memory-bank)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手官方文档严谨汉化）

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/specs/cline-memory-bank.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 核心理念与六文件层级结构

面向「每次会话开启时记忆完全重置」的无状态智能体，Memory Bank（记忆库）通过一组职责分明、更新频率分层的 Markdown 文件将项目上下文外置并持久化于版本库中：

```text
memory-bank/
├── projectbrief.md      # 项目简报（顶层基石）：核心需求、目标与范围的唯一事实源（极少变更）
├── productContext.md    # 产品上下文：项目存在意义、解决的痛点与预期用户体验目标
├── systemPatterns.md    # 系统架构模式：整体架构、关键技术决策、设计模式与模块关系
├── techContext.md       # 技术栈上下文：选用技术、本地搭建方式、技术约束、依赖与工具惯例
├── activeContext.md     # 当前活跃上下文：当前工作焦点、近期变更、下一步计划（最高频更新）
└── progress.md          # 进度账本：已完成事项、待构建功能、当前状态、已知问题与决策演进
```

复杂领域可在 `memory-bank/` 下挂接补充文档（API 契约、测试策略、部署手册），由六份核心文件通过指针引用。

---

## 2. 会话生命周期工作流与触发时机

- **核心仪式指令**：
  - `initialize memory bank`（初始化记忆库）：新项目启动时生成六文件骨架；
  - `follow your custom instructions`（遵循自定义指令）：新会话开启时强制先读记忆库再续接工作；
  - `update memory bank`（更新记忆库）：当上下文窗口即将写满或完成重要里程碑时，全盘刷新 `activeContext.md` 与 `progress.md`，随后配合 `/newtask` 或 `/smol` 开启干净新会话。
- **四类强制更新时机**：① 发现新的项目代码模式；② 重大架构或功能变更落地后；③ 用户显式触发 `update memory bank`；④ 上下文出现歧义需要澄清归档时。
- **工程最佳实践**：将记忆库激活规则写入 `.clinerules/memory-bank.md` 随 Git 共享，并配合条件触发机制避免无关轻量任务背负全量记忆开销。
