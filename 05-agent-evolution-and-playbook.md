# 05 · Agent 自我迭代理论、ACE Playbook 与技术跟踪

> 版本：v3.3 ｜ 更新：2026-12-02 ｜ 上级索引：[README.md](README.md) ｜ 架构总纲：[01-harness-architecture.md](01-harness-architecture.md)
> 阅读收益（人）：理解 AI Agent 自我改进的前沿学术范式（CoALA / Reflexion / ACE / A-Mem / AFlow / DGM），掌握防坍塌增量演进与卡片盒关联记忆实现。
> 理论基座：[ACE](docs/90-archive/papers/2026-arxiv-2510-04618-ace.md)、[A-Mem](docs/90-archive/papers/2025-arxiv-2502-12110-a-mem.md)、[Darwin Gödel Machine](docs/90-archive/papers/2026-arxiv-2505-22954-darwin-godel-machine.md)、[AFlow](docs/90-archive/papers/2025-arxiv-2410-10762-aflow.md)、[CoALA](docs/90-archive/papers/2024-arxiv-2309-02427-coala.md)、[SWE-smith](docs/90-archive/papers/2025-arxiv-2504-21798-swe-smith.md)。

---

## 1. 三尺度 Agent 自我迭代体系

优秀的 Harness 不是静态说明书，而是横跨三个时间尺度的**自演进闭环**：

| 尺度 | 理论模型 | 演进对象 | 节奏 | 核心防退化机制 |
|---|---|---|---|---|
| **微观（任务内）** | **Reflexion** | 单次失败的试错诊断 | 秒 ~ 分钟 | 3 行结构化反思 + 连续 2 次失败即停 |
| **中观（跨任务）** | **ACE Playbook** | 跨会话经验与避坑规则库 | 小时 ~ 天 | 禁止整文件重写；采用原子 Delta 合并 + `helpful/harmful` 投票 |
| **宏观（系统级）** | **DGM + Flywheel** | Harness 工具、门禁与规范自身 | 周 ~ 里程碑 | 父子谱系档案 + 沙箱基准非退化门禁 + 评分分级准入 |

---

## 2. ACE 防坍塌增量演进（彻底替代「全文重写」）

[ACE (ICLR 2026, arXiv:2510.04618)](https://arxiv.org/abs/2510.04618) 揭示了一个普遍却致命的工程陷阱：当我们让 LLM 定期「总结并重写」一份不断变长的经验/规则文件时，模型会表现出两种系统性退化：
1. **简洁偏见（Brevity Bias）**：模型本能追求文字简练，把原本包含关键条件、报错关键字与修复命令的经验压缩成空洞的一句话（丢失可操作性）；
2. **上下文坍塌（Context Collapse）**：经过多轮整体重写后，旧条目在某一次重构中被静默抹除或合并失真，信息总量陡降。

### ACE × A-Mem 三角色分离 + 确定性 Curator（本仓已内置）

融合 [ACE (arXiv:2510.04618)](docs/90-archive/papers/2026-arxiv-2510-04618-ace.md) 与 [A-Mem (arXiv:2502.12110)](docs/90-archive/papers/2025-arxiv-2502-12110-a-mem.md) 卡片盒机制：

```text
Generator（真实任务运行与踩坑）
   ↓ 产生执行轨迹与成败反馈
Reflector（提炼原子经验 Delta + tags 标签 + 对既有条目投 helpful / harmful 票）
   ↓ 输出结构化 JSON 增量，禁止触碰整个 Playbook 原文
Curator（确定性脚本 scripts/playbook-curate.mjs，无 LLM 介入）
   └─ 执行 ADD（分配 PB-NNN）/ DEDUP（同症合并）/ LINK（共享标签自动双向互链）/ VOTE / RETIRE
```

**常用命令示例**（完整单测见 [scripts/playbook-curate.test.mjs](scripts/playbook-curate.test.mjs)）：

```bash
# 按领域增量合入、自动双向连边并生成可读 Markdown 视图
node scripts/playbook-curate.mjs --playbook playbook.json --delta delta.json --write --markdown docs/playbook.md

# 运行时按标签精准检索 Top-5，并展开 1-hop 关联经验（替代全量读入）
node scripts/playbook-curate.mjs --query playbook.json --tag timeout --top 5 --include-linked
```

---

## 3. DGM 演化档案与 Agentic Flywheel

[Darwin Gödel Machine (arXiv:2505.22954)](https://arxiv.org/abs/2505.22954) 证明：只保留单一最新版本的贪心改进容易陷入局部最优甚至破坏原有能力；维护带有父子谱系的 **进化档案（Stepping Stones）** 并在沙箱基准上做经验验证，才能持续解锁更高能力（SWE-bench 从 20% 提升至 50%）。

结合 [Kief Morris Agentic Flywheel](https://martinfowler.com/articles/exploring-gen-ai/humans-and-agents.html)，系统级演进遵循四条纪律：
1. **谱系可追溯**：对核心 Harness、门禁或规范架构做重大调整时，记录父子演进脉络与迁移对照（如 ADR 与 `CHANGELOG.md` 迁移表），保留可回退基线。
2. **沙箱非退化门禁**：任何由 Agent 生成的规范、提示词或脚本改动，合入前必须通过**既有回归与反例集**（证明新能力生效且原有正确能力零退化）。
3. **评分分级准入**：Agent 依据传感器遥测生成的改进提案，按 `(风险 × 成本 × 收益)` 评估：
   - **低风险确定性增量**（补一条反例测试、细化 Lint 报错提示）→ 门禁全绿即可进 PR；
   - **中/高风险结构变更**（修改权威不变量、调整架构边界、引入新工具链）→ 必须由人类 **On the Loop** 审阅批准。

---

## 4. 触发标准、免疫升级链与规则减法

### 4.1 双轨采集触发（当次任务内完成，只收实证）

- **技术/事实踩坑（T-1~T-8）**：`T-1` 返工（以为 A 实为 B）；`T-2` 回滚出错；`T-3` 文档被实测证伪；`T-4` 双源口径推翻；`T-5` 工具/沙箱副作用；`T-6` 重复排障第 2 次；`T-7` 定位超阈值耗时；`T-8` 规范外新根因。
- **规范摩擦信号（F-1~F-5）**：`F-1` 人类连续 2 次纠正同类问题；`F-2` Agent 在同处反复停下提问；`F-3` 文本规则被连续无视 >2 次；`F-4` 校验器误报过高；`F-5` 跨任务重复出现的手工步骤。

### 4.2 五级免疫升级优先顺序

1. **首选 · 计算型传感器**：能否变成会失败的 Linter、结构测试、契约检查或反例单测？能则立即工具化。
2. **次选 · 规则做减法（Pruning）**：已被工具接管、误报过高或被更强模型能力淘汰的旧条款（参见 [Claude Code 2026 可停止的 7 件旧事](docs/90-archive/specs/claude-code-best-practices.md)），标 `DEPRECATED` 一周期后移除。
3. **第三 · 按需 Skill / 模板**：把高频多步骤流程封装为按需加载 Skill，避免占用常驻上下文。
4. **第四 · ACE Playbook Delta**：以原子条目增量入库（活跃上限 **≤40 条**，超限按评分与传感器覆盖情况退役至归档区）。
5. **最后 · 升级 `AGENTS.md`**：仅高危、无法自动化且须每次会话拦截时写入一行硬约束，并同步精简等量旧行（守住 ≤120 行）。

---

## 5. 技术前沿跟踪与框架持续进化

为了让人类学习者紧跟前沿技术进步，也让 Agent 能持续迭代本框架自身，每当出现新论文或一线团队工程实践时，执行四步评估（模板见 [90-reference-and-templates.md](90-reference-and-templates.md) 附录 A6）：

1. **一手核实**：直接读取论文原文或官方工程博客（拒绝二手转述与营销号口径），记录实验边界与样本条件；
2. **冲突/缺口比对**：对照本体系现行规则——是补充空白（如 ACE 补齐了防坍塌）、推翻旧假设（如 `arXiv:2602.11988` 推翻百科式 `AGENTS.md`），还是仅适用于特定模型/规模；
3. **小范围反例验证**：先在局部规范或测试脚本中验证收益与成本，不盲目全盘照搬；
4. **升版与沉淀**：按 SemVer 升版，同步 `CHANGELOG.md` 与文献索引表，让最新实践沉淀为全团队可复用的固定资产。
