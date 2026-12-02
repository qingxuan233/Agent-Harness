# 90 · 轻量模板集、演进映射与前沿文献出处

> 版本：v3.3 ｜ 更新：2026-12-02 ｜ 上级索引：[README.md](README.md) ｜ 架构总纲：[01-harness-architecture.md](01-harness-architecture.md) ｜ 本地档案库：[docs/90-archive/README.md](docs/90-archive/README.md)
> 用途：按需复制模板、查询 v1/v2→v3 结构迁移映射、追溯前沿论文与工程一手文献（本地完整归档见 [docs/90-archive/README.md](docs/90-archive/README.md)）。

---

## 附录 A：最小可落地模板集

### A1 `AGENTS.md` 极简增量骨架（推荐 ≤80~120 行）

```markdown
# AGENTS.md
> 规范基线：Agent-Harness v3.3 ｜ 更新：YYYY-MM-DD ｜ 门禁：`<check-cmd>`

## 1. 权威顺序与阅读预算
- 用户指令 > 本文件 > 独立契约与门禁 > docs/ > Playbook > 归档（默认不读）。
- 单任务主题文档 ≤3 份；先搜后读；改前必读原文。
- [压缩索引] `docs: <核心文件映射>`（优先检索本地索引而非凭预训练记忆）。

## 2. 非显性命令与三态退出码（仅写 README 查不到的定制命令）
| 命令 | 作用 | 退出码 |
|---|---|---|
| `<test-cmd>` | 全量验证 | `0`=VERIFIED，`1`=FAILED，`3`=SKIPPED |

## 3. 操作边界与特有禁区
| 可直接执行 | 须本轮授权 | 始终禁止 |
|---|---|---|
| 读、搜、跑测试/Linter | 写库/迁移/改钩子/删外部引用/push | 改校验器凑通过、泄露凭据/绝对路径、把 exit 3 当通过 |
- <本仓库特有陷阱或不可逆禁区，一行一条，可验证>

## 4. 停止条件与维护
- 权威冲突 / 须越权 / 证据不足 / 预算耗尽 / 同类连败 2 次 → 停下给出 2~3 个选项。
- 同一教训被纠正 2 次更新本文件，并同步精简等量旧行以守住 ≤120 行。
<!-- END-OF-PROTOCOL -->
```

### A2 `README.md` 与 `CHANGELOG.md` 最小骨架

- **`README.md`（≤200 行，给人类）**：一句话定位 → 理念与架构概览 → 安装与快速启动步骤 → 文档地图 → 维护入口。
- **`CHANGELOG.md`（Keep a Changelog + 窗口 ≤8 版）**：`## [Unreleased]` → `## [X.Y.Z] - YYYY-MM-DD`（仅列有内容的 `Added/Changed/Deprecated/Removed/Fixed/Security` + 验证输出）→ 底部「历史归档索引表」指向 `changelog/YYYY.md`。

### A3 不可变行为验收清单（`feature_list.json`，独立于实现）

```json
[
  {
    "id": "FEAT-001",
    "category": "contract-timeout",
    "description": "下游超时时返回 202 与可轮询 monitor 链接",
    "verification": "npm run test:contract -- --grep FEAT-001",
    "passes": false
  }
]
```

### A4 ACE × A-Mem Playbook Delta 增量提案样例（配合 `scripts/playbook-curate.mjs`）

```json
{
  "votes": [{ "id": "PB-001", "verdict": "helpful" }],
  "links": [{ "from": "PB-001", "to": "PB-002" }],
  "sensor_upgrades": [{ "id": "PB-002", "sensor_path": "eslint/no-type-header" }],
  "adds": [
    {
      "domain": "api",
      "symptom": "下游超时返回 503 而非 202",
      "root_cause": "异常匹配漏掉 SocketTimeoutException",
      "fix": "将下游超时映射为 202 并返回 Location monitor 链接",
      "verify_cmd": "npm run test:contract -- timeout",
      "tags": ["timeout", "http-202", "contract"],
      "source": "PR-12"
    }
  ]
}
```

### A5 需求基线、Go/No-Go 卡与 Reflexion/Flywheel 卡片

- **提案/需求卡**：`ID / DRI / 业务验收人 / Goals / Non-Goals / 成功与失败场景 / 独立验收判据 / 影响面(API·DB·权限·隐私·运维·文档)`。
- **Go/No-Go 卡**：`DRI与发布Owner / 源提交与制品校验值 / 迁移与回滚演练证据 / SLI告警与值班人 / 批准豁免(含到期日) / 决策(GO|NO-GO)`。
- **Reflexion 反思卡**：`失效点（假设 vs 实测）｜ 排除的根因 ｜ 下一轮单变量修正（第 N/2 次）`。
- **Flywheel 提案**：`触发来源(PIT/F-1~F-5/传感器遥测) ｜ 分流层级(传感器/减法/Skill/Playbook/AGENTS) ｜ 风险×成本×收益评分 ｜ 反例验证命令`。

### A6 前沿技术与论文评估卡（Tech Radar Eval）

```markdown
# 前沿技术评估：<论文/项目/文章标题>
- 一手来源与日期：<URL> ｜ 核实状态：已阅读一手原文 / 仅摘要
- 核心结论与实证边界：<实验条件、模型、样本规模与局限>
- 对本体系的影响：[ ] 推翻旧假设 [ ] 填补盲区 [ ] 仅特定场景参考 [ ] 暂不采纳
- 拟改造位置与反例验证：<对应 01~05 章节或 scripts/，改前改后可验证差异>
```

---

## 附录 B：版本结构迁移映射（v1.x / v2.0 → v3.1）

| 旧文件 | v3.1 落位 | 演进摘要 |
|---|---|---|
| `01-core-spec.md`（v1） | [01-harness-architecture.md](01-harness-architecture.md) + [02-context-and-repo-design.md](02-context-and-repo-design.md) + [05-agent-evolution-and-playbook.md](05-agent-evolution-and-playbook.md) | 拆解 673 行巨石文档，升级为控制论架构与可运行脚本体系 |
| `02-agent-workflow.md`（v1） | [03-execution-and-verification.md](03-execution-and-verification.md) | 融合微循环、Reflexion 自省内环、独立行为验收与安全底线 |
| `03-project-delivery.md` + `04-delivery-and-evolution.md`（v2） | [04-delivery-and-anti-drift.md](04-delivery-and-anti-drift.md) | 聚焦交付治理、棘轮与可审计豁免、传感器遥测与 GC 巡检 |
| `05-pitfalls-and-knowledge-loop.md`（v2） | [05-agent-evolution-and-playbook.md](05-agent-evolution-and-playbook.md) + [scripts/playbook-curate.mjs](scripts/playbook-curate.mjs) | 升级为三尺度自演进体系（Reflexion/ACE/DGM）与技术前沿评估闭环 |

---

## 附录 C：已核实前沿论文、研究与工程一手文献（本地归档入口：[docs/90-archive/README.md](docs/90-archive/README.md)）

### 前沿学术论文（均已归档至 `docs/90-archive/papers/`）

- **ACE: Agentic Context Engineering (ICLR 2026, arXiv:2510.04618)**：[本地档案](docs/90-archive/papers/2026-arxiv-2510-04618-ace.md) ｜ https://arxiv.org/abs/2510.04618
- **Darwin Gödel Machine (arXiv:2505.22954v3, 2026)**：[本地档案](docs/90-archive/papers/2026-arxiv-2505-22954-darwin-godel-machine.md) ｜ https://arxiv.org/abs/2505.22954
- **Evaluating AGENTS.md (ETH Zurich / LogicStar, arXiv:2602.11988v3, 2026)**：[本地档案](docs/90-archive/papers/2026-arxiv-2602-11988-evaluating-agents-md.md) ｜ https://arxiv.org/abs/2602.11988
- **AFlow: Automating Agentic Workflow Generation (ICLR 2025, arXiv:2410.10762)**：[本地档案](docs/90-archive/papers/2025-arxiv-2410-10762-aflow.md) ｜ https://arxiv.org/abs/2410.10762
- **Plan-and-Act (ICML 2025, arXiv:2503.09572)**：[本地档案](docs/90-archive/papers/2025-arxiv-2503-09572-plan-and-act.md) ｜ https://arxiv.org/abs/2503.09572
- **ADAS: Automated Design of Agentic Systems (ICLR 2025, arXiv:2408.08435)**：[本地档案](docs/90-archive/papers/2025-arxiv-2408-08435-adas.md) ｜ https://arxiv.org/abs/2408.08435
- **SWE-agent: Agent-Computer Interfaces (arXiv:2405.15793, 2024)**：[本地档案](docs/90-archive/papers/2024-arxiv-2405-15793-swe-agent-aci.md) ｜ https://arxiv.org/abs/2405.15793
- **CodeAct (ICML 2024, arXiv:2402.01030)**：[本地档案](docs/90-archive/papers/2024-arxiv-2402-01030-codeact.md) ｜ https://arxiv.org/abs/2402.01030
- **CoALA (TMLR 2024, arXiv:2309.02427)**：[本地档案](docs/90-archive/papers/2024-arxiv-2309-02427-coala.md) ｜ https://arxiv.org/abs/2309.02427
- **Reflexion (arXiv:2303.11366, 2023)**：[本地档案](docs/90-archive/papers/2023-arxiv-2303-11366-reflexion.md) ｜ https://arxiv.org/abs/2303.11366

### 一线工程团队与开源规范来源（均已归档至 `docs/90-archive/engineering/` 与 `specs/`）

- **OpenAI Codex Harness (2026-02)**：[本地档案](docs/90-archive/engineering/2026-02-openai-harness-engineering.md) ｜ https://openai.com/index/harness-engineering/
- **Stripe Minions (2026-02)**：[本地档案](docs/90-archive/engineering/2026-02-stripe-minions.md) ｜ https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents
- **LangChain: The Anatomy of an Agent Harness (2026-03)**：[本地档案](docs/90-archive/engineering/2026-03-langchain-anatomy-of-an-agent-harness.md) ｜ https://blog.langchain.com/the-anatomy-of-an-agent-harness/
- **Birgitta Böckeler — Harness Engineering & Sensors (2026-04/05)**：[Harness](docs/90-archive/engineering/2026-04-martinfowler-harness-engineering.md) ｜ [Sensors](docs/90-archive/engineering/2026-05-martinfowler-maintainability-sensors.md)
- **Kief Morris — Humans ON the Loop (2026-03)**：[本地档案](docs/90-archive/engineering/2026-03-martinfowler-humans-and-agents.md) ｜ **Naresh Jain — Cost Economics (2026-10)**：[本地档案](docs/90-archive/engineering/2026-10-martinfowler-are-harnesses-worth-the-cost.md)
- **Anthropic 三部曲**：[本地合辑](docs/90-archive/engineering/2025-anthropic-agent-harnesses-and-context.md) ｜ **Claude Code 2026 最佳实践**：[本地档案](docs/90-archive/specs/claude-code-best-practices.md)
- **12-Factor Agents / Spec Kit / AGENTS.md / Cline / Cursor / Keep a Changelog / Diátaxis / ADR**：见 [docs/90-archive/README.md](docs/90-archive/README.md) 第 3 节全部原件档案。
- **早期本地项目经验溯源**：`[P1-FC]`、`[P2-ERP-R]`、`[P3-haydn]`、`[P4-QX]`、`[P5-ERP-S]` 初始调研底稿已随 v3.3.1 退役移除（核心机制已全数升级并沉淀至正文与 [docs/90-archive/README.md](docs/90-archive/README.md)）。
