# 开源规范档案 · Cline Memory Bank (六文件分层跨会话记忆规范)

> 来源：[Cline Docs: Memory Bank](https://docs.cline.bot/best-practices/memory-bank)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手官方文档整理）

---

## 1. 核心理念与六文件层级结构

面向「每次会话记忆完全重置」的无状态 Agent，Memory Bank 通过一组职责分明、更新频率分层的 Markdown 文件把项目上下文外置到仓库中：

```text
memory-bank/
├── projectbrief.md      # 顶层基石：核心需求、目标与范围唯一事实源（极少变化）
├── productContext.md    # 为什么存在、解决什么痛点、预期体验目标
├── systemPatterns.md    # 系统架构、关键技术决策、设计模式与模块关系
├── techContext.md       # 技术栈、本地搭建、技术约束、依赖与工具链习惯
├── activeContext.md     # 当前工作焦点、近期变更、下一步与活跃考虑（最高频更新）
└── progress.md          # 已完成、待开发、当前状态、已知问题与决策演进
```

复杂项目可在 `memory-bank/` 下挂接补充文档（API 契约、测试策略、部署流程），由核心文件指针引用。

---

## 2. 会话生命周期工作流与触发时机

- **核心仪式指令**：
  - `initialize memory bank`：新项目初始化六文件骨架；
  - `follow your custom instructions`：新会话启动时先读 Memory Bank 再续接；
  - `update memory bank`：上下文窗口即将写满或里程碑收尾时，先全盘刷新 `activeContext.md` 与 `progress.md`，再开新会话（搭配 `/newtask` 或 `/smol`）。
- **四类强制更新时机**：① 发现新项目模式；② 重大变更落地后；③ 用户显式要求 `update memory bank`；④ 上下文出现歧义需澄清时。
- **最佳实践**：将激活指令写入 `.clinerules/memory-bank.md` 随 Git 共享；仅在工作区涉及其目录时按条件加载，避免无关任务背负全量记忆开销。
