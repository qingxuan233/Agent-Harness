# 知识档案库总索引（前沿论文 / 一线工程 / 开源规范，全汉化版）

> 归档日期：2026-12-02 ｜ 状态：只读参考档案库（默认不加载至常规编码会话上下文，按需检索查阅）
> 上级索引：[README.md](../../README.md) ｜ 术语基准：[06-glossary-and-terminology.md](../../06-glossary-and-terminology.md) ｜ 文献出处总表：[90-reference-and-templates.md](../../90-reference-and-templates.md)

本归档库实行**「摘要给智能体、全文给人类」的双层分流设计**：

| 档案层级 | 目录入口 | 体量 | 主要服务对象与定位 |
|---|---|---|---|
| **摘要与结论层** | 本页 §1~§3（`papers/`、`engineering/`、`specs/`） | 42 份（每份 2~4KB） | **面向智能体（低上下文税检索）**与快速概览：提炼核心架构、实验数据与框架启示 |
| **完整学术汉化全文层** | [full-texts/README.md](full-texts/README.md) | 48 份完整汉化正文 | **面向人类深度学习**：完整翻译全部论文主体、一线工程长文与开源规范原文（单文件 <64KB） |
| **英文一手原件层** | [originals/README.md](originals/README.md) | 64 份英文原件分片 | **学术溯源与双源核查**：保留干净的一手英文原文与原始表格/代码 |

---

## 1. 前沿学术论文档案（`papers/`，17 篇）

| 档案文件 | 年份/出处 | 核心贡献与关键实证 |
|---|---|---|
| [2026-arxiv-2510-04618-ace.md](papers/2026-arxiv-2510-04618-ace.md) | ICLR 2026 | 揭示 Brevity Bias 与 Context Collapse；提出 ACE 增量 Delta Playbook（AppWorld +17.1%、降延迟 86.9%） |
| [2026-arxiv-2602-11988-evaluating-agents-md.md](papers/2026-arxiv-2602-11988-evaluating-agents-md.md) | 2026 ETH/LogicStar | 实证自动生成 `AGENTS.md` 不提效反增 >20% 成本；仓库概览无益，仅非显性约束有效 |
| [2026-arxiv-2505-22954-darwin-godel-machine.md](papers/2026-arxiv-2505-22954-darwin-godel-machine.md) | 2026 DGM | 开放式谱系档案 + 沙箱基准实证自改进，SWE-bench 从 20% 提至 50%、Polyglot 从 14.2% 至 30.7% |
| [2025-arxiv-2504-21798-swe-smith.md](papers/2025-arxiv-2504-21798-swe-smith.md) | 2025 Princeton/Stanford | 从 128 仓逆向故障注入合成 50k SWE 任务，SWE-agent-LM-32B 达 40.2% Pass@1 |
| [2025-arxiv-2503-09572-plan-and-act.md](papers/2025-arxiv-2503-09572-plan-and-act.md) | ICML 2025 | 高层 Planner 与底层 Executor 分离，WebArena-Lite 57.58%、WebVoyager 81.36% |
| [2025-arxiv-2502-12110-a-mem.md](papers/2025-arxiv-2502-12110-a-mem.md) | 2025 A-Mem | 卡片盒原子笔记 + 动态连边与旧记忆演化，LoCoMo 多跳推理达 2×+ 且仅用 1.2k~2.5k tokens |
| [2025-arxiv-2410-10762-aflow.md](papers/2025-arxiv-2410-10762-aflow.md) | ICLR 2025 | MCTS 搜索代码化工作流与算子，均分 +5.7%，以 GPT-4o 4.55% 成本实现超越 |
| [2025-arxiv-2408-08435-adas.md](papers/2025-arxiv-2408-08435-adas.md) | ICLR 2025 | Meta Agent Search 在代码空间自动发现新 Agent，具备跨领域与跨模型泛化力 |
| [2024-arxiv-2407-16741-openhands.md](papers/2024-arxiv-2407-16741-openhands.md) | 2024 OpenHands | 不可变 Event Stream + Docker 沙箱 + 克制型 AgentSkills 准入标准 |
| [2024-arxiv-2407-01489-agentless.md](papers/2024-arxiv-2407-01489-agentless.md) | 2024 Agentless | 三级分层定位 + Search/Replace + AST 投票固定流水线，SWE-bench Lite 27.33% 均费 $0.34 |
| [2024-arxiv-2406-12045-tau-bench.md](papers/2024-arxiv-2406-12045-tau-bench.md) | 2024 τ-bench | 揭示 `pass^8` 稳定性暴跌至 <25%，剖析参数错误、规则违背与复合遗漏 |
| [2024-arxiv-2405-15793-swe-agent-aci.md](papers/2024-arxiv-2405-15793-swe-agent-aci.md) | 2024 Princeton | 定义 Agent-Computer Interface (ACI) 四准则与内置 Linter 护栏，SWE-bench 提至 12.47% |
| [2024-arxiv-2402-01030-codeact.md](papers/2024-arxiv-2402-01030-codeact.md) | ICML 2024 | 用可执行 Python 代码统一动作空间替代 JSON，复杂多工具任务成功率提升达 +20% |
| [2024-arxiv-2310-08560-memgpt.md](papers/2024-arxiv-2310-08560-memgpt.md) | 2024 MemGPT | 虚拟上下文分页（Main/Recall/Archival）+ 70% 压力预警，DMR 准确度从 32% 升至 93% |
| [2024-arxiv-2309-02427-coala.md](papers/2024-arxiv-2309-02427-coala.md) | TMLR 2024 | CoALA 认知架构：四类记忆（Working/Episodic/Semantic/Procedural）与内外动作分离 |
| [2023-arxiv-2303-11366-reflexion.md](papers/2023-arxiv-2303-11366-reflexion.md) | 2023 | Actor/Evaluator/Self-Reflection 语言强化循环（有界记忆 $\Omega \le 3$），HumanEval 达 91% |
| [2025-foundation-papers-map.md](papers/2025-foundation-papers-map.md) | 综合导图 | 六篇奠基论文全景坐标与核心抽象对照 |

---

## 2. 一线工程团队实战档案（`engineering/`，14 篇）

| 档案文件 | 团队 / 作者 | 核心工程机制与一线数据 |
|---|---|---|
| [2026-04-anthropic-scaling-managed-agents.md](engineering/2026-04-anthropic-scaling-managed-agents.md) | Anthropic Platform | 解耦 Brain/Hands/Session；容器牛群化、凭证隔离外置 Vault、TTFT 降 60%~95% |
| [2026-02-openai-harness-engineering.md](engineering/2026-02-openai-harness-engineering.md) | OpenAI Codex 团队 | 百万行 0 手写代码；目录式 `AGENTS.md`、Worktree 临时可观测栈、每日 GC 巡检 |
| [2026-02-stripe-minions.md](engineering/2026-02-stripe-minions.md) | Stripe Leverage 团队 | 每周 >1000 个无人 PR；10 秒 Devbox、确定性交错、目录条件规则与「最多 2 轮 CI」 |
| [2026-03-langchain-anatomy-of-an-agent-harness.md](engineering/2026-03-langchain-anatomy-of-an-agent-harness.md) | LangChain | `Agent = Model + Harness` 六大原语、Tool Offloading 与仅改 Harness 从 Top 30 升 Top 5 |
| [2026-01-vercel-agents-md-evals.md](engineering/2026-01-vercel-agents-md-evals.md) | Vercel Next.js 团队 | 被动 8KB 压缩索引 `AGENTS.md` 达 100% 通过率，击败 56% 未触发的 Skills（79%） |
| [2026-10-martinfowler-are-harnesses-worth-the-cost.md](engineering/2026-10-martinfowler-are-harnesses-worth-the-cost.md) | Naresh Jain | 成本实验：Frontier 降 10× 税用终局门禁；轻量模型靠内环从 3/10 升 10/10 且省 33% 成本 |
| [2026-05-martinfowler-maintainability-sensors.md](engineering/2026-05-martinfowler-maintainability-sensors.md) | Birgitta Böckeler | AI Lint、棘轮豁免、Stryker 变异测试（100% 覆盖仍漏 13 变异体）、可查询 CLI 与遥测 |
| [2026-04-martinfowler-harness-engineering.md](engineering/2026-04-martinfowler-harness-engineering.md) | Birgitta Böckeler | Guides×Sensors 四象限、三大调节域、Ambient Affordances、Ashby 定律与控制幻觉 |
| [2026-03-martinfowler-humans-and-agents.md](engineering/2026-03-martinfowler-humans-and-agents.md) | Kief Morris | Why/How 双环、Human ON the Loop 与评分准入飞轮 |
| [2025-09-martinfowler-to-vibe-or-not-to-vibe.md](engineering/2025-09-martinfowler-to-vibe-or-not-to-vibe.md) | Birgitta Böckeler | Probability × Impact × Detectability 三维动态代码审查风险矩阵 |
| [2025-09-anthropic-writing-tools-for-agents.md](engineering/2025-09-anthropic-writing-tools-for-agents.md) | Anthropic | 协同 Agent 优化工具、`response_format` 精简 2/3 Token、25k 截断引导与命名空间 |
| [2025-06-anthropic-multi-agent-research.md](engineering/2025-06-anthropic-multi-agent-research.md) | Anthropic | Lead+Subagents 提升 90.2%（Token 解释 80% 方差）、文件直出防传话、彩虹部署 |
| [2025-06-cognition-dont-build-multi-agents.md](engineering/2025-06-cognition-dont-build-multi-agents.md) | Cognition (Devin) | 共享完整轨迹与动作隐含决策冲突警示；为什么并行写协作极易碎 |
| [2025-anthropic-agent-harnesses-and-context.md](engineering/2025-anthropic-agent-harnesses-and-context.md) | Anthropic 研究团队 | 五大编排模式、Goldilocks 海拔、Context Rot 与 Initializer/Coding Agent |

---

## 3. 开源规范与协议标准原件（`specs/`，11 份）

| 档案文件 | 来源项目 / 标准 | 核心内容 |
|---|---|---|
| [model-context-protocol-mcp.md](specs/model-context-protocol-mcp.md) | Anthropic / MCP | Host/Client/Server、JSON-RPC 2.0、Tools/Resources/Prompts/Elicitation/Tasks 与 2026 弃用项 |
| [agent-skills-specification.md](specs/agent-skills-specification.md) | agentskills.io | `SKILL.md` Frontmatter 校验约束、`scripts/`/`references/`/`assets/` 与渐进披露 |
| [claude-code-best-practices.md](specs/claude-code-best-practices.md) | Anthropic Claude Code | 2026 最新实践：确定性 Hook/Deny 二分、Stop Hook `exit 2`、以及可停止的 7 件旧事 |
| [12-factor-agents.md](specs/12-factor-agents.md) | HumanLayer | 生产级 LLM 应用十二要素（Own prompts/context/control flow、3~10 步专注 Agent、审批断点） |
| [github-spec-kit.md](specs/github-spec-kit.md) | GitHub Spec Kit | SDD（Constitution/Specify/Plan/Tasks/Implement/Converge）、Bugfix 与 Idea Assessment |
| [agents-md-standard.md](specs/agents-md-standard.md) | AAIF / agents.md | `AGENTS.md` 开放标准、Monorepo 嵌套优先原则与各工具适配 |
| [cline-memory-bank.md](specs/cline-memory-bank.md) | Cline Docs | 六文件分级跨会话记忆体系与标准自定义指令原件 |
| [cursor-rules-and-aider-conventions.md](specs/cursor-rules-and-aider-conventions.md) | Cursor & Aider | `.mdc` 四类触发策略、Agents/Terminal 差异、反模式与 `CONVENTIONS.md` 只读注入示例 |
| [openssf-scorecard-and-kubernetes-kep.md](specs/openssf-scorecard-and-kubernetes-kep.md) | OpenSSF / K8s / SLSA | Scorecard 20 项供应链安全检查、SLSA v1.2 双轨与 KEP + PRR 提案标准骨架 |
| [conventional-commits-and-semver.md](specs/conventional-commits-and-semver.md) | 社区标准 | Conventional Commits v1.0.0 与 SemVer v2.0.0 语法及版本联动契约 |
| [keep-a-changelog-diataxis-adr.md](specs/keep-a-changelog-diataxis-adr.md) | 社区通用标准 | Keep a Changelog v1.1.0、Diátaxis 四象限与 MADR 决策记录官方模板 |

---

## 4. 归档维护规则

1. **只读属性**：本目录文件属于已核实的一手参考档案，常规编码会话不计入阅读预算；仅在学习、框架迭代或溯源审计时按需读取。
2. **新增规范**：每增加一份档案须满足小写 ASCII kebab-case、体积 `<64KB`、无本机绝对路径或 `#anchor` 链接，并在本索引对应表格登记。
3. **机检保障**：根目录 `node scripts/spec-check.mjs` 自动校验本目录所有文件已入本索引（零孤儿档案）。
