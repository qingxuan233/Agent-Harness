# Changelog

> 本文件遵循 [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) 与窗口化归档制度（[02-context-and-repo-design.md](02-context-and-repo-design.md) §5）。
> 版本策略遵循 [语义化版本 SemVer](https://semver.org/)：`MAJOR`＝架构或红线不兼容；`MINOR`＝新增机制或工具；`PATCH`＝澄清修正。
> 窗口上限：主文件仅保留最近 **≤8 个已发布版本**（且 ≤150 行 / 16KB）；超窗后将最旧版本迁入 `changelog/` 目录。

## [Unreleased]

## [3.1.0] - 2026-12-02

### Added

- 确立「人类深度学习参考 + Agent 可执行演进」双受众架构：在 [README.md](README.md) 增设人类学习路径与 Agent 执行路径双导航。
- 充实 [01-harness-architecture.md](01-harness-architecture.md) 至 [05-agent-evolution-and-playbook.md](05-agent-evolution-and-playbook.md) 的可读性与深度（仍严格 ≤300 行），补充论文实证数据、正反代码/配置/报错对照案例及「技术前沿跟踪四步闭环」。
- 在 [90-reference-and-templates.md](90-reference-and-templates.md) 新增 `A6 前沿技术与论文评估卡` 模板，方便持续跟踪技术进步并反向迭代本框架。

- **验证**：`node scripts/spec-check.mjs`（exit 0）、`node scripts/spec-check.test.mjs`（exit 0）与 `node scripts/playbook-curate.test.mjs`（exit 0）。

## [3.0.0] - 2026-12-02

### Added & Changed

- **BREAKING**：重整为 `01~05` 五册架构，引入 Why/How 双环、Reflexion 内环、棘轮与传感器遥测、ACE/DGM 三尺度自演进及可执行策展引擎 [scripts/playbook-curate.mjs](scripts/playbook-curate.mjs)。

## [2.0.0] - 2026-12-02

### Added & Changed

- **BREAKING**：按控制论四象限与实证研究拆分 v1.x 巨石文档，收紧 `AGENTS.md` 至 ≤120 行非显性增量，引入模型×风险成本调度与独立验收。

## [1.4.0] - 2026-12-02

### Added & Changed

- 引入 `CHANGELOG.md`、根文档边界、Anti-Drift 四防线与门禁脚本 [scripts/spec-check.mjs](scripts/spec-check.mjs)。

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
| *(暂无，当前全部 8 个版本处于窗口上限内；下次发版将触发 v1.0.0 归档至 changelog/)* | — | — | — |
