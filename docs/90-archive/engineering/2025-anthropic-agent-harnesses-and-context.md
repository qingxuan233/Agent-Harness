# 工程实践档案 · Anthropic 三部曲: Agent 模式、上下文工程与长周期 Harness

> 来源：[Building effective agents](https://www.anthropic.com/research/building-effective-agents) ｜ [Effective context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) ｜ [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/engineering/anthropic-building-effective-agents.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. Workflows vs Agents 与五种基础编排模式

- **Workflows**：LLM 与工具沿预定义确定性代码路径编排（高可预测性）；**Agents**：LLM 在循环中自主决定工具使用与路径（高灵活性）。**原则**：能用单次检索增强或简单 Workflow 解决时，不盲目上自主 Agent。
- **五大经典模式**：Prompt Chaining（含中间校验门）、Routing（意图分类与大小模型分流）、Parallelization（Sectioning 分片并行 + Voting 多视角投票）、Orchestrator-Workers（动态分解综合）、Evaluator-Optimizer（生成-评审迭代循环）。
- **ACI 工具设计三铁律**：像雕琢 HCI 一样打磨 ACI；优先选择自然且无转义开销的格式；通过防呆设计（Poka-yoke，如强制绝对路径替代相对路径）消除常见工具误用。

---

## 2. 上下文工程（Context Engineering）与对抗 Context Rot

- **Context Rot**：随 Token 增多，Attention 预算被 $n^2$ 成对关联稀释，关键信息召回率递减。目标永远是**「最小高信号 Token 集」**。
- **Goldilocks 海拔**：既不硬编码脆弱的 `if-else` 规则，也不给空泛口号，而是给清边界、启发式原则与少量典型示例。
- **JIT 检索 + 渐进披露**：用轻量路径/查询/符号标识符代替预加载全量文档，按目录层级与搜索按需拉取。
- **长程三技术**：① **Compaction**（保留架构决策、未决 Bug 与最近 5 个访问文件，清理深层旧工具返回）；② **结构化笔记**（`NOTES.md` / Todo 外置记忆）；③ **子 Agent 隔离**（子 Agent 消耗数万 token 搜索，仅向主 Agent 返回 1,000~2,000 token 浓缩摘要）。

---

## 3. 长周期双 Agent Harness（Initializer + Coding Agent）

解决 Agent 跨多上下文窗口的「一次贪多留烂尾」与「看到部分进展就提前宣布胜利」两大失效：

1. **Initializer Agent（首轮专用）**：搭建 `init.sh` 启动脚本、创建初始 git 提交、初始化进度日志（`claude-progress.txt`），并把需求拆解为 200+ 条初始全标 `"passes": false` 的 **JSON `feature_list`**（JSON 比 Markdown 更不容易被模型意外改坏）。
2. **Coding Agent（后续每轮固定仪式）**：
   - `pwd` → 读 `claude-progress.txt` 与 `git log --oneline -20` → 读 `feature_list.json` → 跑 `init.sh` 并做基础端到端健康检查（若环境已坏先修复，不叠加新功能）；
   - **每次只做一个特性切片**，通过真实端到端测试（如浏览器自动化）验证后才可将对应条目的 `"passes"` 改为 `true`（严禁删除或篡改测试描述）；
   - 结束前以可安全合并主干的 **Clean State** 提交 Git 并追加结构化进度摘要。
