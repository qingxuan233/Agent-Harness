# Changelog

> 本文件遵循 [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) 与窗口化归档制度（[02-context-and-repo-design.md](02-context-and-repo-design.md) §4）。
> 版本策略遵循 [语义化版本 SemVer](https://semver.org/)：`MAJOR`＝架构或红线不兼容；`MINOR`＝新增机制或工具；`PATCH`＝澄清修正。
> 窗口上限：主文件仅保留最近 **≤8 个已发布版本**（且 ≤150 行 / 16KB）；超窗后将最旧版本迁入 `changelog/` 目录。

## [Unreleased]

## [3.0.0] - 2026-12-02

### Added

- 在 [01-harness-architecture.md](01-harness-architecture.md) 引入「Why/How 双环控制论（Human ON the Loop）」及防反馈过载原则。
- 在 [03-execution-and-verification.md](03-execution-and-verification.md) 引入有界 **Reflexion 试验内环**（Actor/Evaluator/Self-Reflection）与增量变异测试防线。
- 在 [04-delivery-and-anti-drift.md](04-delivery-and-anti-drift.md) 引入「棘轮与可审计豁免机制」与「传感器有效性遥测」。
- 重构 [05-agent-evolution-and-playbook.md](05-agent-evolution-and-playbook.md)，建立横跨 Reflexion（微观）→ **ACE 防坍塌增量 Playbook**（中观）→ **DGM 谱系与 Agentic Flywheel**（宏观）的三尺度自演进理论体系。
- 新增可执行工具 [scripts/playbook-curate.mjs](scripts/playbook-curate.mjs) 与单测 [scripts/playbook-curate.test.mjs](scripts/playbook-curate.test.mjs)，实现确定性增量合并、去重、领域查询与自动退役。

### Changed

- **BREAKING**：将 v2.0 的 `04-delivery-and-evolution.md` 与 `05-pitfalls-and-knowledge-loop.md` 重构为职责更聚焦的 [04-delivery-and-anti-drift.md](04-delivery-and-anti-drift.md) 与 [05-agent-evolution-and-playbook.md](05-agent-evolution-and-playbook.md)，迁移映射见 [90-reference-and-templates.md](90-reference-and-templates.md) 附录 B。
- 在 [02-context-and-repo-design.md](02-context-and-repo-design.md) 补充「可查询传感器报表 CLI」ACI 规范。

### Removed

- 移除已被替代的 v2.0 文件名 `04-delivery-and-evolution.md` 与 `05-pitfalls-and-knowledge-loop.md`。

- **验证**：`node scripts/spec-check.mjs`（exit 0）、`node scripts/spec-check.test.mjs`（exit 0）与 `node scripts/playbook-curate.test.mjs`（exit 0）。

## [2.0.0] - 2026-12-02

### Added & Changed

- 基于控制论四象限与实证研究将 v1.x 巨石规范重构为 ≤300 行模块化短册；将 `AGENTS.md` 收紧为 ≤120 行非显性增量；引入模型×风险成本调度与独立验收原则。

## [1.4.0] - 2026-12-02

### Added & Changed

- 引入 `CHANGELOG.md`、根文档边界分析、防偏离四防线与门禁脚本 `scripts/spec-check.mjs`。

## [1.3.0] - 2026-11-13

### Changed

- 确立小写 ASCII kebab-case 命名规范并统一全仓命名与内部引用。

## [1.2.0] - 2026-11-13

### Added

- 补齐风险分级、DRI 矩阵、G0~G7 阶段门、用户验收、发布就绪、兼容、隐私与供应链证明体系。

## [1.1.0] - 2026-11-13

### Added

- 拆分独立执行 SOP，补齐上下文截断检测、提示词治理、Agent 回归、代码评审、分支与安全变更底线。

## [1.0.0] - 2026-11-13

### Added

- 发布《AGENT 通用项目规范》初版（调研底稿归档于 [2026-11-13-initial-research-notes.md](2026-11-13-initial-research-notes.md)）。

---

## 历史归档索引

| 归档文件 | 覆盖版本 | 时间跨度 | 状态 |
|---|---|---|---|
| *(暂无，当前全部 7 个版本均在 8 版窗口内)* | — | — | — |
