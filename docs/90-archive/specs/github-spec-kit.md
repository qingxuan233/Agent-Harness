# 开源规范档案 · GitHub Spec Kit（规范驱动开发工具包 SDD）

> 来源：[github/spec-kit](https://github.com/github/spec-kit)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手 GitHub README 严谨汉化）

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/specs/github-spec-kit.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 核心定位与三类独立工作流入口

GitHub Spec Kit 是一套跨 AI 编码工具链（Copilot / Claude Code / Codex / Cursor 等）的开源规范驱动工程工具集，将研发活动划分为三类可独立启用的标准工作流：

1. **规范驱动开发（Spec-Driven Development, SDD，用于新特性开发）**：
   - `/speckit-constitution`（项目宪法）：确立全项目在代码质量、测试与可维护性上的不可妥协原则（每个项目建立一次）；
   - `/speckit-specify`（需求规格）：仅定义 **做什么（WHAT）与为什么（WHY）**，**严禁提前混入技术选型（HOW）**；任何需求含糊处强制标 `[NEEDS CLARIFICATION（待澄清）]`，严禁模型静默猜测；
   - `/speckit-plan`（技术方案）：结合具体技术栈与架构约束制定实现蓝图；
   - `/speckit-tasks`（任务拆解）：拆分为细粒度可执行任务列表，可并行项标记 `[P]`；
   - `/speckit-implement` 与 `/speckit-converge`（实现与收敛验证）：交替执行编码实现与一致性收敛检查，直至输出 `Converged（已收敛）`。
2. **缺陷修复扩展流（Bug Fixing）**：
   - `/speckit-bug-assess`（根因评估）→ `/speckit-bug-fix`（定点修复）→ `/speckit-bug-test`（回归验证）；
   - 诊断报告落盘于 `.specify/bugs/<slug>/`，终局判定严格三态：`verified（已验证修复）`、`partial（部分通过）`、`failed（失败）`——仅 `verified` 允许结项。
3. **创意与可行性评估流（Idea Assessment）**：
   - 依次执行 `intake（需求收集）→ research（调研）→ define（定义）→ shape（方案塑形）→ decide（立项裁决）`，最终输出三态结论：`go（立项推进）`、`needs-clarification（需补充澄清）`、`kill（终止止损）`。有证据地及时止损同样被视为高价值成果。

---

## 2. 扩展性与企业级机制原语

- **预设与覆写（Presets & Overlays）**：无需分叉（Fork）上游工作流，即可通过组织级 Preset 强制注入合规门禁，或利用项目本地 Override 覆写局部模板。
- **运行时钩子（Hooks & Runtime Events）**：支持在工作流命令前后挂载自定义静态检查与外部系统联动。
- **受审私有目录与离线支持（Catalogs & Air-Gapped Support）**：企业可搭建经过安全审计的内部扩展目录，防止盲目运行未经审查的社区脚本。
