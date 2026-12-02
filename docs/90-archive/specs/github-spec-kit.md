# 开源规范档案 · GitHub Spec Kit (SDD 规范驱动开发工具包)

> 来源：[github/spec-kit](https://github.com/github/spec-kit)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手 GitHub README 整理）

---

## 1. 核心定位与三类独立工作流入口

GitHub Spec Kit 是一套跨 Agent 工具链（Copilot / Claude Code / Codex / Cursor 等）的开源流程框架，将软件工程拆分为三类独立可组合的入口：

1. **Spec-Driven Development（SDD，特性开发）**：
   - `/speckit-constitution`：建立项目级「宪法」（代码质量、测试、可维护性不可妥协原则，每项目一次）；
   - `/speckit-specify`：只定义 **WHAT 与 WHY**（需求与目标结果，**严禁混入技术选型 HOW**），含糊处强制标 `[NEEDS CLARIFICATION]` 禁脑补；
   - `/speckit-plan`：结合技术栈与架构约束制定实现方案；
   - `/speckit-tasks`：拆解为细粒度可执行任务清单（可并行任务标 `[P]`）；
   - `/speckit-implement` 与 `/speckit-converge`：交替执行实现与收敛检查，直至报告 `Converged`。
2. **Bug Fixing（缺陷修复扩展）**：
   - `/speckit-bug-assess` → `/speckit-bug-fix` → `/speckit-bug-test`；
   - 诊断与验证报告写入 `.specify/bugs/<slug>/`，终局裁决严格三态：`verified` / `partial` / `failed`（仅 `verified` 确认修复）。
3. **Idea Assessment（立项评估扩展）**：
   - `intake → research → define → shape → decide`，产物写入 `.specify/assessments/<slug>/`，输出 `go` / `needs-clarification` / `kill`（有证据地及时止损也是高价值成果）。

---

## 2. 扩展性与企业级机制原语

- **Presets & Overlays**：在不 fork 上游工作流的前提下，通过 Preset 强制注入组织/合规标准，或通过项目本地 Override 覆写单个模板。
- **Hooks & Runtime Events**：支持在 Spec Kit 命令执行前后挂接自定义门禁或外部工具链集成。
- **Catalogs & Air-Gapped Support**：支持团队托管经过审计的私有组件目录，避免盲目运行未审查社区脚本。
