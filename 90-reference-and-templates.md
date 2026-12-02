# 90 · 轻量模板集、演进映射与前沿文献出处

> 版本：v3.0 ｜ 更新：2026-12-02 ｜ 上级索引：[README.md](README.md) ｜ 架构总纲：[01-harness-architecture.md](01-harness-architecture.md)
> 用途：按需复制模板、查询 v1/v2→v3 结构迁移映射、追溯前沿论文与工程一手文献（非每次会话必读）。

---

## 附录 A：最小可落地模板集

### A1 `AGENTS.md` 极简增量骨架（推荐 ≤80~120 行）

```markdown
# AGENTS.md
> 规范基线：Agent-Harness v3.0 ｜ 更新：YYYY-MM-DD ｜ 门禁：`<check-cmd>`

## 1. 权威顺序与阅读预算
- 用户指令 > 本文件 > 独立契约与门禁 > docs/ > Playbook > 归档（默认不读）。
- 单任务主题文档 ≤3 份；先搜后读；改前必读原文。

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

### A4 ACE Playbook Delta 增量提案样例（配合 `scripts/playbook-curate.mjs`）

```json
{
  "votes": [{ "id": "PB-001", "verdict": "helpful" }],
  "sensor_upgrades": [{ "id": "PB-002", "sensor_path": "eslint/no-type-header" }],
  "adds": [
    {
      "domain": "api",
      "symptom": "下游超时返回 503 而非 202",
      "root_cause": "异常匹配漏掉 SocketTimeoutException",
      "fix": "将下游超时映射为 202 并返回 Location monitor 链接",
      "verify_cmd": "npm run test:contract -- timeout",
      "source": "PR-12"
    }
  ]
}
```

### A5 需求基线与 Go/No-Go 发布卡（M/H 级使用）

- **提案/需求卡**：`ID / DRI / 业务验收人 / Goals / Non-Goals / 成功与失败场景 / 独立验收判据 / 影响面(API·DB·权限·隐私·运维·文档)`。
- **Go/No-Go 卡**：`DRI与发布Owner / 源提交与制品校验值 / 迁移与回滚演练证据 / SLI告警与值班人 / 批准豁免(含到期日) / 决策(GO|NO-GO)`。

### A6 Reflexion 3 行诊断反思卡 & Flywheel 提案卡

- **任务内反思**：`失效点（假设 vs 实测）｜ 排除的根因 ｜ 下一轮单变量修正（第 N/2 次）`。
- **Flywheel 提案**：`触发来源(PIT/F-1~F-5/传感器遥测) ｜ 分流层级(传感器/减法/Skill/Playbook/AGENTS) ｜ 风险×成本×收益评分 ｜ 反例验证命令`。

---

## 附录 B：版本结构迁移映射（v1.x / v2.0 → v3.0）

| 旧文件 | v3.0 落位 | 演进摘要 |
|---|---|---|
| `01-core-spec.md`（v1） | [01-harness-architecture.md](01-harness-architecture.md) + [02-context-and-repo-design.md](02-context-and-repo-design.md) + [05-agent-evolution-and-playbook.md](05-agent-evolution-and-playbook.md) | 彻底拆解 673 行巨石文档，升级为控制论架构与可运行脚本体系 |
| `02-agent-workflow.md`（v1） | [03-execution-and-verification.md](03-execution-and-verification.md) | 融合微循环、Reflexion 自省内环、独立行为验收与安全底线 |
| `03-project-delivery.md` + `04-delivery-and-evolution.md`（v2） | [04-delivery-and-anti-drift.md](04-delivery-and-anti-drift.md) | 聚焦交付治理、棘轮与可审计豁免、传感器遥测与 GC 巡检 |
| `05-pitfalls-and-knowledge-loop.md`（v2） | [05-agent-evolution-and-playbook.md](05-agent-evolution-and-playbook.md) + [scripts/playbook-curate.mjs](scripts/playbook-curate.mjs) | 升级为三尺度自演进体系（Reflexion / ACE / DGM + 确定性 Curator） |

---

## 附录 C：已核实前沿论文、研究与工程一手文献

### 前沿学术论文（均已核实摘要与方法论）

- **ACE: Agentic Context Engineering (ICLR 2026, arXiv:2510.04618)**：https://arxiv.org/abs/2510.04618 （揭示 Brevity Bias 与 Context Collapse；提出 Generator/Reflector/Curator 结构化 Delta Playbook）
- **Darwin Gödel Machine (arXiv:2505.22954v3, 2026)**：https://arxiv.org/abs/2505.22954 （开放式 Agent 代码自修改、谱系档案 Stepping Stones 与沙箱基准验证）
- **ADAS: Automated Design of Agentic Systems (arXiv:2408.08435, 2025)**：https://arxiv.org/abs/2408.08435 （Meta Agent Search 在代码空间自动探索更优 Agent 设计）
- **Evaluating AGENTS.md (ETH Zurich / LogicStar, arXiv:2602.11988v3, 2026)**：https://arxiv.org/abs/2602.11988 （仓库概览对成功无益反增 >20% 成本；仅非显性约束有效）
- **Plan-and-Act (ICML 2025, arXiv:2503.09572)**：https://arxiv.org/abs/2503.09572 （长周期任务高层 Planner 与底层 Executor 分离）
- **SWE-agent: Agent-Computer Interfaces (arXiv:2405.15793, 2024)**：https://arxiv.org/abs/2405.15793 （ACI 设计直接决定 Agent 代码修复能力）
- **Reflexion (arXiv:2303.11366, 2023)**：https://arxiv.org/abs/2303.11366 （基于外部反馈的口头强化反思与情景记忆缓冲区）

### 一线工程团队与开源规范来源

- **Birgitta Böckeler — Harness engineering for coding agent users (2026-04)**：https://martinfowler.com/articles/harness-engineering.html
- **Birgitta Böckeler — Maintainability sensors for coding agents (2026-05)**：https://martinfowler.com/articles/sensors-for-coding-agents.html （依赖规则、AI 模块化审计、变异测试、棘轮豁免、可查询 CLI 与传感器遥测）
- **Kief Morris — Humans and Agents in Software Engineering Loops (2026-03)**：https://martinfowler.com/articles/exploring-gen-ai/humans-and-agents.html （Why/How 双环、Human ON the Loop 与 Agentic Flywheel）
- **Naresh Jain — Are Harnesses Worth the Cost? (2026-10)**：https://martinfowler.com/articles/are-harnesses-worth-the-cost.html （Frontier vs Cost-Optimized 成本模型与独立外环评估）
- **Anthropic — Effective harnesses for long-running agents**：https://www.anthropic.com/research/effective-harnesses-for-long-running-agents
- **Anthropic — Effective context engineering for AI agents**：https://www.anthropic.com/research/effective-context-engineering-for-ai-agents
- **OpenAI — Harness engineering (2026-02)**：https://openai.com/index/harness-engineering/
- **AGENTS.md (AAIF)**：https://agents.md/ ｜ **Keep a Changelog v1.1.0**：https://keepachangelog.com/en/1.1.0/ ｜ **Diátaxis**：https://diataxis.fr/ ｜ **ADR**：https://adr.github.io/
- **本地五项目初始调研底稿**：[2026-11-13-initial-research-notes.md](2026-11-13-initial-research-notes.md)（只读快照，含 `[P1-FC]`、`[P2-ERP-R]`、`[P3-haydn]`、`[P4-QX]`、`[P5-ERP-S]` 原始实证）。
