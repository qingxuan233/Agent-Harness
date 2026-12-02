# Changelog

> 本文件遵循 [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) 与窗口化归档制度（[02-context-and-repo-design.md](02-context-and-repo-design.md) §5）。
> 版本策略遵循 [语义化版本 SemVer](https://semver.org/)：`MAJOR`＝架构或红线不兼容；`MINOR`＝新增机制或工具；`PATCH`＝澄清修正。
> 窗口上限：主文件仅保留最近 **≤8 个已发布版本**（且 ≤150 行 / 16KB）；超窗后将最旧版本迁入 `changelog/` 目录。

## [Unreleased]

## [3.5.0] - 2026-12-02

### Added

- 建立「摘要给智能体、全文给人类」的双层知识档案架构：
  - 新增 [docs/90-archive/full-texts/README.md](docs/90-archive/full-texts/README.md)，完整归档 **48 份学术级中文全文译本**（覆盖 16 篇前沿论文主体与实验表格、16 篇一线工程团队实战长文及 15 份开源规范与协议标准全文），所有文件严格控制在 `<64KB`；
  - 新增 [docs/90-archive/originals/README.md](docs/90-archive/originals/README.md)，留存 **64 份干净英文一手原件文本分片** 供学术溯源核查。
- 为 `docs/90-archive/{papers,engineering,specs}/` 全部 42 份摘要与结论文件补全指向对应完整汉化全文的直达链接。

### Changed

- 升级 [AGENTS.md](AGENTS.md) 阅读预算条款：明确智能体迭代检索优先读取 `docs/90-archive/` 摘要层（2~4KB），默认不将 `full-texts/` 与 `originals/` 载入上下文。
- 升级 [scripts/spec-check.mjs](scripts/spec-check.mjs)，支持对 `full-texts/` 与 `originals/` 子索引的分层零孤儿覆盖校验。

- **验证**：`node scripts/spec-check.mjs`（exit 0，168 个文件、434 条相对链接全过）、`node scripts/spec-check.test.mjs`（11/11, exit 0）与 `node scripts/playbook-curate.test.mjs`（6/6, exit 0）。

## [3.4.0] - 2026-12-02

### Added

- 新增 [06-glossary-and-terminology.md](06-glossary-and-terminology.md)《中英核心术语表与学术译名规范》，系统规范 40+ 个控制论、上下文工程、稳定性度量与自演进术语的严谨中文译名与学术定义。

### Changed

- 全面推进全仓严谨学术级汉化：升级 [README.md](README.md)、[AGENTS.md](AGENTS.md)、[01~05 规范分册](01-harness-architecture.md)、[90-reference-and-templates.md](90-reference-and-templates.md) 及 [docs/90-archive/README.md](docs/90-archive/README.md) 下全部档案的中文译文、模板占位符与学术表达，保留英文原词括注以利溯源。

- **验证**：`node scripts/spec-check.mjs`（exit 0）、`node scripts/spec-check.test.mjs`（11/11, exit 0）与 `node scripts/playbook-curate.test.mjs`（6/6, exit 0）。

## [3.3.1] - 2026-12-02

### Removed

- 移除已被 [docs/90-archive/README.md](docs/90-archive/README.md) 42 份一手文献库全面替代的早期调研底稿 `2026-11-13-initial-research-notes.md`，同步清理全部引用并加入 [scripts/spec-check.mjs](scripts/spec-check.mjs) 退役文件名拦截表。

- **验证**：`node scripts/spec-check.mjs`（exit 0）、`node scripts/spec-check.test.mjs`（11/11, exit 0）与 `node scripts/playbook-curate.test.mjs`（6/6, exit 0）。

## [3.3.0] - 2026-12-02

### Added

- 基于 [docs/90-archive/README.md](docs/90-archive/README.md) 42 份一手档案完成系统迭代：
  - 在 [01-harness-architecture.md](01-harness-architecture.md) 新增「`AGENTS.md` 被动压缩索引 vs 按需 Skills 分工」及「固定分层流水线（Agentless）vs 自主循环」调度表；
  - 在 [02-context-and-repo-design.md](02-context-and-repo-design.md) 融入 **Brain / Hands / Session 三层解耦**、**凭证绝不进 Sandbox**、**MemGPT 70% 记忆压力预警** 及工具返回值 `concise/detailed` 裁剪准则；
  - 在 [03-execution-and-verification.md](03-execution-and-verification.md) 引入 Cognition「单线程写克制」+ Anthropic「文件直出防传话」多 Agent 准则，以及 τ-bench **`pass^k` 稳定性度量**；
  - 在 [04-delivery-and-anti-drift.md](04-delivery-and-anti-drift.md) 将 L/M/H 风险分级与 `Probability × Impact × Detectability` 动态审查矩阵联动。
- 升级 [scripts/playbook-curate.mjs](scripts/playbook-curate.mjs) 至 v1.1（ACE × A-Mem）：支持 `tags`、共享标签自动双向连边、显式 `links` 与 `--include-linked` 多跳检索。
- 升级 [scripts/spec-check.mjs](scripts/spec-check.mjs)：新增对 `SKILL.md` 开放规范 Frontmatter 的自动校验。

- **验证**：`node scripts/spec-check.mjs`（exit 0）、`node scripts/spec-check.test.mjs`（11/11, exit 0）与 `node scripts/playbook-curate.test.mjs`（6/6, exit 0）。

## [3.2.0] - 2026-12-02

### Added

- 在 [docs/90-archive/README.md](docs/90-archive/README.md) 建立完整的本地知识归档库（不再只挂外链），完整收录共 42 份深度档案：
  - **前沿学术论文档案**（`docs/90-archive/papers/`，16 篇 + 导图）：ACE (ICLR 2026)、Evaluating AGENTS.md、Darwin Gödel Machine、SWE-smith、Plan-and-Act (ICML 2025)、A-Mem、AFlow (ICLR 2025)、ADAS (ICLR 2025)、OpenHands、Agentless、τ-bench、SWE-agent ACI、CodeAct (ICML 2024)、MemGPT、CoALA (TMLR 2024) 与 Reflexion；
  - **一线工程团队实战档案**（`docs/90-archive/engineering/`，14 篇）：Anthropic（Scaling Managed Agents / Multi-Agent Research / Writing Tools / 三部曲）、OpenAI Codex Harness、Stripe Minions、LangChain Anatomy、Vercel AGENTS.md vs Skills Evals、Martin Fowler 专栏 5 篇及 Cognition（Don't Build Multi-Agents）；
  - **开源规范与协议标准原件**（`docs/90-archive/specs/`，11 份）：MCP 架构协议、Agent Skills 规范、Claude Code 2026 最佳实践、12-Factor Agents、GitHub Spec Kit、AGENTS.md 标准、Cline Memory Bank、Cursor Rules & Aider、OpenSSF Scorecard & KEP/SLSA v1.2、Conventional Commits/SemVer 与 Keep a Changelog/Diátaxis/MADR。
- 吸收 Stripe Minions「最多 2 轮 CI 上限」与 Claude Code 2026「可停止的 7 件旧事」实践，更新至 [03-execution-and-verification.md](03-execution-and-verification.md) 与 [05-agent-evolution-and-playbook.md](05-agent-evolution-and-playbook.md)。
- 升级 [scripts/spec-check.mjs](scripts/spec-check.mjs) 与 [scripts/spec-check.test.mjs](scripts/spec-check.test.mjs)，新增对 `docs/90-archive/` 的零孤儿索引覆盖检查。

### Changed

- 触发首次窗口滚动归档：将 2026-11 的 4 个早期版本（`v1.0.0 ~ v1.3.0`）迁出至 [changelog/2026-11.md](changelog/2026-11.md)，保持主文件仅含近 5 个发布版本。

- **验证**：`node scripts/spec-check.mjs`（exit 0）、`node scripts/spec-check.test.mjs`（exit 0）与 `node scripts/playbook-curate.test.mjs`（exit 0）。

## [3.1.0] - 2026-12-02

### Added

- 确立「人类深度学习参考 + Agent 可执行演进」双受众架构，补充正反例、实证数据与 `A6 前沿技术评估卡`。

## [3.0.0] - 2026-12-02

### Added & Changed

- **BREAKING**：重整为 `01~05` 五册架构，引入 Why/How 双环、Reflexion 内环、棘轮与传感器遥测、ACE/DGM 三尺度自演进及可执行策展引擎 [scripts/playbook-curate.mjs](scripts/playbook-curate.mjs)。

---

## 历史归档索引

| 归档文件 | 覆盖版本 | 时间跨度 | 状态 |
|---|---|---|---|
| [changelog/2026-12-foundation.md](changelog/2026-12-foundation.md) | `v1.4.0 ~ v2.0.0` | 2026-12-02 | 只读历史归档 |
| [changelog/2026-11.md](changelog/2026-11.md) | `v1.0.0 ~ v1.3.0` | 2026-11-13 | 只读历史归档 |
