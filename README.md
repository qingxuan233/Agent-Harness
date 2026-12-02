# Agent-Harness · 人类学习与 Agent 协作的自演进 Harness 体系

> 版本：v3.3 ｜ 更新：2026-12-02 ｜ Agent 协议：[AGENTS.md](AGENTS.md) ｜ 变更日志：[CHANGELOG.md](CHANGELOG.md) ｜ 知识档案库：[docs/90-archive/README.md](docs/90-archive/README.md)

一套**双受众工程体系**：既作为**人类工程师与架构师的实战参考书**（讲透原理、论文实证与正反例，跟随技术前沿持续进阶），又作为**AI Coding Agent 的可执行工作底座**（极简协议、自动化门禁与防坍塌自我迭代引擎，提升开发效率与交付可靠性）。

---

## 1. 双重视角定位与核心理论

| 面向受众 | 核心目标 | 如何在本项目中达成 |
|---|---|---|
| **人类开发者 / 学习者** | 理解底层原理、看懂正反例、跟随论文与一线团队演进提升能力 | 每册分册控制在 120~200 行可读篇幅，含第一性原理、论文实证数据、正反代码对照与 [前沿跟踪方法](05-agent-evolution-and-playbook.md) |
| **AI Coding Agent** | 极低上下文税接入、不偏离规范、可自检且能安全迭代既有框架 | L0 [AGENTS.md](AGENTS.md) 仅 54 行非显性硬约束 + [spec-check.mjs](scripts/spec-check.mjs) 门禁 + [playbook-curate.mjs](scripts/playbook-curate.mjs) 增量策展 |

**五大理论支柱**（溯源见 [90-reference-and-templates.md](90-reference-and-templates.md) 附录 C）：
1. **Human ON the Loop 双环控制论**：人类主导 Why Loop，把每次 Agent 失误转化为 Harness 的永久升级。
2. **Guides × Sensors & 模型分档成本调度**：计算型传感器优先于文本说教；Frontier 模型用终局独立门禁省去 10 倍内环开销，轻量模型靠连续内环传感达 100% 可靠。
3. **环境可驾驭性（ACI）与最小 `AGENTS.md`**：剥离目录百科（省去 >20% 推理成本税），提供自修正报错提示与可查询传感器 CLI。
4. **独立验收、棘轮与 GC 熵减**：破除覆盖率幻觉与自测幻觉，通过可审计行级豁免、传感器遥测与周期巡检防架构腐化。
5. **Reflexion / ACE / DGM 三尺度自演进**：有界内环反思 + 防 Brevity Bias 与 Context Collapse 的增量 Playbook + 非退化飞轮准入。

---

## 2. 双路线快速上手

### 路线 A：我是人类，想系统学习并引入自己项目

1. **按顺序精读 01 → 05**（每篇约 5 分钟，有原理、正反例与实证数据）：
   [01 架构原理](01-harness-architecture.md) → [02 上下文与文档治理](02-context-and-repo-design.md) → [03 执行与独立验收](03-execution-and-verification.md) → [04 交付与防偏离](04-delivery-and-anti-drift.md) → [05 Agent 自我迭代](05-agent-evolution-and-playbook.md)。
2. **取用模板与工具**：从 [90-reference-and-templates.md](90-reference-and-templates.md) 复制最小骨架，并把 `scripts/` 接入自己仓库的 CI 或 `pre-commit`。

### 路线 B：我是 Agent，接手任务或迭代规范框架

1. 首读 [AGENTS.md](AGENTS.md) 掌握权威顺序与操作边界；按需精读 `01~05` 对应章节（全仓单篇均 ≤300 行）。
2. 提交任何修改前运行全量门禁与单测：

```bash
node scripts/spec-check.mjs          # 全仓一致性门禁（0=VERIFIED / 1=FAILED / 3=SKIPPED）
node scripts/spec-check.test.mjs     # 门禁反例自测套件
node scripts/playbook-curate.test.mjs # ACE Playbook 增量策展单测
```

---

## 3. 全仓文件全景导航

| 文件 | 定位与职责 | 适用读者/场景 |
|---|---|---|
| `README.md`（本文件） | **双路线总入口**：理论总览、学习路线与全仓导航 | 初次访问、选读路线 |
| [AGENTS.md](AGENTS.md) | **Agent 运行协议**（≤120 行）：非显性约束、退出码契约与机器摘要 | Agent 每次接手任务首读 |
| [CHANGELOG.md](CHANGELOG.md) | **版本演进契约**：`[Unreleased]` 与近 8 版发布/迁移记录 | 跟踪迭代与同步升级 |
| [01-harness-architecture.md](01-harness-architecture.md) | **控制论与经济学**：Why/How 双环、2×2 矩阵、成本调度与不变量 | 理解底层原理与裁决冲突 |
| [02-context-and-repo-design.md](02-context-and-repo-design.md) | **环境与文档治理**：Goldilocks 海拔、ACI 报错与 CLI、根文档边界与归档 | 改造代码库与防文档膨胀 |
| [03-execution-and-verification.md](03-execution-and-verification.md) | **执行与独立验收**：微循环、Reflexion 自省、变异测试与安全底线 | 日常编码、多 Agent 与验收 |
| [04-delivery-and-anti-drift.md](04-delivery-and-anti-drift.md) | **交付、防偏离与遥测**：L/M/H、G0~G7、棘轮豁免、传感器遥测与 GC | 项目推进、防腐化与评审 |
| [05-agent-evolution-and-playbook.md](05-agent-evolution-and-playbook.md) | **自我迭代与前沿跟踪**：Reflexion/ACE/DGM 三尺度演进与技术雷达闭环 | 迭代框架与持续跟踪前沿 |
| [90-reference-and-templates.md](90-reference-and-templates.md) | **模板与文献库**：A1~A6 模板、版本迁移映射与一手文献索引 | 复制模板与文献溯源 |
| [docs/90-archive/README.md](docs/90-archive/README.md) | **本地知识档案库**（42 份）：17 篇论文/导图 + 14 篇一线工程 + 11 份开源规范协议 | 深度学习、离线查阅与下轮迭代 |
| [2026-11-13-initial-research-notes.md](2026-11-13-initial-research-notes.md) | **v1.0 初始调研底稿**：早期 5 项目与 12 开源调研原始记录（只读快照） | 仅历史审计溯源 |
| [scripts/spec-check.mjs](scripts/spec-check.mjs) | **全仓门禁脚本**（配 [反例测试](scripts/spec-check.test.mjs)） | 提交前与 CI 自动运行 |
| [scripts/playbook-curate.mjs](scripts/playbook-curate.mjs) | **ACE Playbook 策展引擎**（配 [单元测试](scripts/playbook-curate.test.mjs)） | 增量合并、检索与退役 |

---

## 4. 维护红线

1. 任何版本升级须同步 `README.md`、`AGENTS.md`、`01-harness-architecture.md`、`02~05`、`90` 与 `CHANGELOG.md`。
2. 严禁引入装饰性 emoji、Markdown `#anchor` 链接、本机绝对路径、未入索引的孤儿文件或超过 300 行的活跃规范文件。
3. 提交前必须通过全部三项校验脚本（均返回 exit 0）。
