# 05 · Agent 自我迭代理论、ACE Playbook 与飞轮演进

> 版本：v3.0 ｜ 更新：2026-12-02 ｜ 上级索引：[README.md](README.md) ｜ 架构总纲：[01-harness-architecture.md](01-harness-architecture.md)
> 理论基座：[ACE: Agentic Context Engineering (ICLR 2026, arXiv:2510.04618)](https://arxiv.org/abs/2510.04618)、[Darwin Gödel Machine (arXiv:2505.22954)](https://arxiv.org/abs/2505.22954)、[ADAS (arXiv:2408.08435)](https://arxiv.org/abs/2408.08435)、[Reflexion (arXiv:2303.11366)](https://arxiv.org/abs/2303.11366)、[Agentic Flywheel](https://martinfowler.com/articles/exploring-gen-ai/humans-and-agents.html)。

---

## 1. 三尺度 Agent 迭代体系总览

优秀的 Harness 不是静态说明书，而是横跨三个时间尺度的**自演进闭环**：

| 尺度 | 理论模型 | 作用对象 | 演进节奏 | 核心防退化机制 |
|---|---|---|---|---|
| **微观（任务内）** | **Reflexion** | 单次失败的试错诊断 | 秒 ~ 分钟 | 3 行结构化反思 + 连续 2 次失败即停 |
| **中观（跨任务）** | **ACE Playbook** | 跨会话策略与踩坑规则库 | 小时 ~ 天 | 禁止整文件重写；采用原子 Delta 合并 + `helpful/harmful` 计数 |
| **宏观（系统级）** | **DGM + Flywheel** | Harness 工具、门禁与规范自身 | 周 ~ 里程碑 | 父子谱系档案 + 沙箱基准非退化门禁 + 评分分级准入 |

---

## 2. ACE 防坍塌增量演进（彻底替代「全文重写」）

依据 [ACE (arXiv:2510.04618)](https://arxiv.org/abs/2510.04618) 的关键实证：让 LLM 反复「重新总结/整体重写」规则或记忆文件，会引发两大退化——**简洁偏见（Brevity Bias，丢失关键边界细节）**与**上下文坍塌（Context Collapse，细节随轮次骤然蒸发）**。

本体系采用 ACE 三角色分离 + 确定性合并（本仓原型见 [scripts/playbook-curate.mjs](scripts/playbook-curate.mjs)）：

1. **Generator（执行者）**：在真实任务中运用 Playbook，产生执行轨迹与自然反馈（测试通过/报错/人工纠正）。
2. **Reflector（反思者）**：从成功与失败轨迹中提炼**原子级经验 Delta**（一条只解决一个具体场景），并标记既有条目本次是 `helpful` 还是 `harmful`。
3. **Curator（策展者，确定性程序执行）**：
   - **禁止 LLM 全文覆盖重写 Playbook**；
   - 仅执行结构化 **ADD / VOTE / DEDUP / RETIRE** 增量操作：新条目分配唯一递增 ID（`PB-NNN`），同主题自动合并去重并累加投票；
   - **淘汰依据**：当某条目长期 `harmful > helpful` 或已被计算型传感器接管时，迁移至只读归档而非直接蒸发抹除。

---

## 3. DGM 演化档案与 Agentic Flywheel

借鉴 [Darwin Gödel Machine (arXiv:2505.22954)](https://arxiv.org/abs/2505.22954) 与 [Kief Morris Agentic Flywheel](https://martinfowler.com/articles/exploring-gen-ai/humans-and-agents.html)：

1. **谱系档案与踏脚石（Stepping Stones）**：对 Harness 自身（脚本、提示词、模板、规则）的每次重大迭代保留父子版本与实验记录（ADR 或档案分支），避免单线贪心覆盖导致局部最优或能力退化。
2. **沙箱非退化门禁（Non-Regression Gate）**：任何由 Agent 生成的 Harness 改进，必须先在隔离环境通过历史回归与反例集（证明「修好了目标缺陷，且既有正确能力零退化」），才允许合并进主干。
3. **Flywheel 评分分级准入**：Agent 基于传感器历史遥测自动生成改进提案后，按 `(风险 × 成本 × 收益)` 评估：
   - **低风险确定性增量**（补反例测试、精确化某条 Lint 报错提示）→ 跑通门禁即可进 PR；
   - **中/高风险结构变更**（修改权威红线、调整架构边界、引入新工具依赖）→ 必须由人类 **On the Loop** 审阅签核。

---

## 4. 触发标准与免疫升级链（T-1~T-8 & F-1~F-5）

### 4.1 双轨采集触发（当次任务内完成，只收实证）

- **技术/事实踩坑（T-1~T-8）**：`T-1` 返工（以为 A 实为 B）；`T-2` 回滚出错；`T-3` 文档被实测证伪；`T-4` 双源口径推翻；`T-5` 工具/沙箱副作用；`T-6` 重复排障第 2 次；`T-7` 定位超阈值耗时；`T-8` 规范外新根因。
- **规范摩擦信号（F-1~F-5）**：`F-1` 人类连续 2 次纠正同类问题；`F-2` Agent 在同处反复停下提问；`F-3` 文本规则被连续无视 >2 次；`F-4` 校验器误报过高；`F-5` 跨任务重复出现的手工步骤。

### 4.2 免疫升级优先顺序（从高杠杆到低杠杆）

命中触发后，按以下优先级分流（禁止把所有教训全塞进 `AGENTS.md`）：

1. **首选 · 计算型传感器**：能否变成会失败的 Linter、结构测试、契约检查或反例单测？能则立即工具化并接入门禁。
2. **次选 · 规则做减法（Pruning）**：若旧条款已被工具接管、误报频繁或经评估无益，标 `DEPRECATED` 一周期后移除。
3. **第三 · 按需 Skill / 模板**：把高频多步骤流程封装为按需加载 Skill，避免污染常驻上下文。
4. **第四 · ACE Playbook Delta**：以原子条目（现象/根因/最小修正/验证命令/自动兜底状态/`helpful` 计数）增量入库；活跃上限 **≤40 条**，超限按评分与传感器覆盖情况退役至 `docs/90-archive/`。
5. **最后 · 升级 `AGENTS.md`**：仅当高危、无法自动化且须每次会话拦截时，写入一行硬约束，并**同步精简等量低价值旧行**（守住 ≤120 行）。
