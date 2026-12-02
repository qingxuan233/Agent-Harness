# 开源规范档案 · AGENTS.md 标准 (AAIF 开放规范)

> 来源：[agents.md](https://agents.md/) ｜ [agentsmd/agents.md](https://github.com/agentsmd/agents.md)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手官网与仓库 README 整理）

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/specs/agents-md-standard.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 标准定位与行业治理

- **定位**：**「给 Coding Agent 看的 README」**——纯标准 Markdown，不强制固定 Schema，现由 Linux 基金会旗下 **Agentic AI Foundation (AAIF)** 托管，已被超 6 万开源仓库及 Codex、Jules、Cursor、Aider、Goose、Zed、Warp、RooCode、Gemini CLI、GitHub Copilot、VS Code 等广泛原生支持。
- **职责分离**：`README.md` 面向人类（快速上手、项目介绍、贡献指南）；`AGENTS.md` 面向 Agent（环境搭建、测试命令、代码风格、PR 约定、安全注意事项），避免详细机器指令污染人类阅读体验。

---

## 2. 四项核心使用规范

1. **放置在仓库根目录**：大多数编码 Agent 会自动扫描读取。
2. **只覆盖关键工程指令**：
   - 环境构建与精确测试命令（如单测过滤命令 `pnpm vitest run -t "..."`）；
   - 非显性代码风格与架构约定；
   - PR 标题格式、Commit 要求与安全边界。
3. **Monorepo 分层嵌套优先**：大型多包仓库可在子包内放置局部 `AGENTS.md`（例如 `openai/codex` 仓库本身含 88 个嵌套 `AGENTS.md`）。**优先级规则**：离当前被编辑文件目录最近的 `AGENTS.md` 优先，而**用户在对话中的显式指令覆盖一切文件**。
4. **作为活文档持续迭代**：Agent 会自动尝试运行其中列出的测试与校验命令；同步更新规则使其保持精炼。

---

## 3. 多工具兼容配置摘要

- **Aider**：在 `.aider.conf.yml` 中配置 `read: AGENTS.md`；
- **Gemini CLI**：在 `.gemini/settings.json` 中配置 `{"context": {"fileName": "AGENTS.md"}}`；
- **旧规范迁移**：若已有 `AGENT.md`，可采用符号链接 `mv AGENT.md AGENTS.md && ln -s AGENTS.md AGENT.md` 平滑兼容。
