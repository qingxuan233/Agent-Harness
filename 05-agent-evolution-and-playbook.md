# 05 · Agent 自我迭代理论、ACE 策略库与技术跟踪

> 版本：v3.4 ｜ 更新：2026-12-02 ｜ 上级索引：[README.md](README.md) ｜ 术语基准：[06-glossary-and-terminology.md](06-glossary-and-terminology.md)
> 阅读收益（人）：理解 AI Agent 自我改进的前沿学术范式（CoALA / Reflexion / ACE / A-Mem / AFlow / DGM），掌握防经验库坍塌的工程实现，并建立持续跟踪技术前沿的方法。

---

## 1. 三尺度 Agent 自我迭代体系

优秀的 Harness 不是静态说明书，而是横跨三个时间尺度的**自演进闭环**：

| 时间尺度 | 理论模型 | 演进对象 | 节奏 | 核心防退化机制 |
|---|---|---|---|---|
| **微观（任务内）** | **Reflexion**（语言反思） | 单次失败的试错诊断 | 秒 ~ 分钟 | 3 行结构化反思 + 连续 2 次失败即停 |
| **中观（跨任务）** | **ACE × A-Mem**（增量卡片策略库） | 跨会话经验与避坑规则库 | 小时 ~ 天 | 禁止整文件重写；原子增量合并 + `helpful/harmful` 投票 + 双向互链 |
| **宏观（系统级）** | **DGM × Flywheel**（演化档案飞轮） | Harness 工具、门禁与规范自身 | 周 ~ 里程碑 | 父子谱系档案 + 沙箱基准非退化门禁 + 评分分级准入 |

---

## 2. ACE × A-Mem 防坍塌增量演进（彻底替代「全文重写」）

[ACE 论文 (ICLR 2026)](docs/90-archive/papers/2026-arxiv-2510-04618-ace.md) 揭示了一个隐蔽而致命的陷阱：当我们让 LLM 定期「总结并重写」一份不断变长的经验文件时，模型会表现出两种系统性退化：
1. **简洁性偏见（Brevity Bias）**：模型本能追求概括精简，把包含关键边界条件、报错关键字与修复命令的经验压缩成空洞口号（丧失可操作性）；
2. **上下文坍塌（Context Collapse）**：某一次整篇重写后，积累的大量细节会在一轮内骤然蒸发（实证曾从 18,282 tokens 骤降至 122 tokens，准确率跌破无记忆基线）。

### 三角色分离 + 卡片盒双向关联 + 确定性策展（本仓已内置工具）

融合 [ACE 增量策展](docs/90-archive/papers/2026-arxiv-2510-04618-ace.md) 与 [A-Mem 卡片盒笔记网络](docs/90-archive/papers/2025-arxiv-2502-12110-a-mem.md)：

```text
执行者（Generator）：在真实任务中运用策略库，产生轨迹与成败反馈
   ↓
反思者（Reflector）：提炼原子经验增量（Delta）+ 标签（tags）+ 对既有条目投「有用/有害」票
   ↓ 输出结构化 JSON 增量，禁止触碰整个策略库原文
策展脚本（Curator：scripts/playbook-curate.mjs，确定性程序，零 LLM 介入）
   └─ 执行 新增(分配递增 PB-NNN) / 去重合并 / 共享标签自动双向互链 / 投票计数 / 负分与超限自动退役
```

**常用命令示例**（完整单测见 [scripts/playbook-curate.test.mjs](scripts/playbook-curate.test.mjs)）：

```bash
# 按领域增量合入、自动双向连边并生成可读 Markdown 视图
node scripts/playbook-curate.mjs --playbook playbook.json --delta delta.json --write --markdown docs/playbook.md

# 运行时按标签精准检索前 5 条高分经验，并展开 1 跳关联经验（替代全量读入）
node scripts/playbook-curate.mjs --query playbook.json --tag timeout --top 5 --include-linked
```

---

## 3. DGM 演化档案与自驱飞轮（Agentic Flywheel）

[Darwin Gödel Machine (DGM)](docs/90-archive/papers/2026-arxiv-2505-22954-darwin-godel-machine.md) 证明：只保留最新一版的单线贪心改进极易陷入局部最优；保留父子谱系的 **演化踏脚石（Stepping Stones）** 并在沙箱基准上验证非退化性，才能持续解锁更高能力（SWE-bench 从 20% 提至 50%）。

结合 [智能体飞轮模式](docs/90-archive/engineering/2026-03-martinfowler-humans-and-agents.md)，系统级演进遵循三条纪律：
1. **谱系可追溯**：对核心 Harness、门禁或规范架构做重大调整时，记录父子演进脉络与迁移对照（ADR 与 `CHANGELOG.md`），保留可回退基线。
2. **沙箱非退化门禁**：任何由 Agent 生成的规范、提示词或脚本改动，合入前必须通过**既有回归与反例集**（参照 [SWE-smith](docs/90-archive/papers/2025-arxiv-2504-21798-swe-smith.md) 自动化故障注入验证灵敏度），证明原有正确能力零退化。
3. **评分分级准入**：Agent 依据传感器遥测生成的改进提案，按 `(风险 × 成本 × 收益)` 评估：低风险确定性增量（补一条反例测试、细化报错引导）门禁全绿即可进评审；中/高风险结构变更必须由人类 **环上治理（On the Loop）** 审阅批准。

---

## 4. 触发标准、免疫升级链与规则减法

### 4.1 双轨采集触发（当次任务内完成，只收实证）

- **技术/事实踩坑（T-1~T-8）**：`T-1` 返工（原以为 A 实测为 B）；`T-2` 回滚出错；`T-3` 文档被实测证伪；`T-4` 双源口径推翻；`T-5` 工具/沙箱副作用；`T-6` 重复排障第 2 次；`T-7` 定位超阈值耗时；`T-8` 规范外新根因。
- **规范摩擦信号（F-1~F-5）**：`F-1` 人类连续 2 次纠正同类问题；`F-2` Agent 在同处反复停下提问；`F-3` 文本规则被连续无视 >2 次；`F-4` 校验器误报过高；`F-5` 跨任务重复出现的手工步骤。

### 4.2 五级免疫升级优先顺序

1. **首选 · 计算型传感器**：能否变成会失败的静态检查、结构测试、契约检查或反例单测？能则立即工具化。
2. **次选 · 规则做减法（Pruning）**：已被工具接管、误报过高或被更强模型能力淘汰的旧条款（参见 [Claude Code 2026 可停止的 7 件旧事](docs/90-archive/specs/claude-code-best-practices.md)），标 `已弃用 (DEPRECATED)` 一周期后移除。
3. **第三 · 按需技能 / 模板**：把高频多步骤流程封装为按需加载技能，避免占用常驻上下文。
4. **第四 · 增量策略库（Playbook Delta）**：以原子条目增量入库（活跃上限 **≤40 条**，超限按评分与传感器覆盖情况退役至归档区）。
5. **最后 · 升级 `AGENTS.md`**：仅高危、无法自动化且须每次会话拦截时写入一行硬约束，并同步精简等量旧行（守住 ≤120 行）。

---

## 5. 技术前沿跟踪与框架持续进化

为让人类学习者紧跟前沿技术进步，也让 Agent 能持续迭代本框架自身，每当出现新论文或一线团队实践时，执行四步评估（评估卡模板见 [90-reference-and-templates.md](90-reference-and-templates.md) 附录 A6）：

1. **一手核实**：直接读取论文原文或官方工程博客（拒绝二手转述），并完整归档至 [docs/90-archive/README.md](docs/90-archive/README.md)，标注实验边界与样本条件；
2. **冲突/缺口比对**：对照本体系现行规则——是填补空白（如 ACE 防坍塌）、推翻旧假设（如 `arXiv:2602.11988` 推翻百科式 `AGENTS.md`），还是仅适用特定规模；
3. **小范围反例验证**：先在局部规范或测试脚本中验证收益与成本，不盲目全盘照搬；
4. **升版与沉淀**：按语义化版本升版，同步 `CHANGELOG.md` 与中文术语表，让最新实践沉淀为全团队可复用的固定资产。
