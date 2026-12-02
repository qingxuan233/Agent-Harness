# 工程实践档案 · Anthropic: 多 Agent 研究系统构建实战

> 来源：[Anthropic Engineering: How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)
> 作者：Jeremy Hadfield, Barry Zhang, Daniel Ford 等 ｜ 日期：2025-06-13 ｜ 归档日期：2026-12-02 ｜ 状态：只读参考档案

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/engineering/anthropic-multi-agent-research.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 什么时候多 Agent 真正值得用（与 Cognition 互补边界）

- **适用场景**：**广度优先的开放式调研**（子方向互相独立、信息总量远超单个上下文窗口、需调用大量复杂检索工具）。在内部调研基准中，**Claude Opus 4（Lead）+ Claude Sonnet 4（Subagents）超越单 Agent Opus 4 达 90.2%**。
- **为什么有效**：在 BrowseComp 评估中，三个变量解释了 95% 的性能方差——其中**消耗的总 Token 量单独解释了 80% 方差**。多 Agent 的本质是**通过隔离上下文窗口实现并行「搜索压缩」**。
- **高昂成本账单**：普通对话 1×，单 Agent 约 **4×** Token，**多 Agent 约 15× Token**；并且 Anthropic 明确指出：**「大多数编码任务并不具备调研那么高的天然可并行性」**。

---

## 2. 生产级架构与核心工程诀窍

1. **Orchestrator-Worker + 持久化计划**：LeadResearcher 收到复杂问题后先把研究计划写入外部 Memory（防止超过 200k tokens 截断丢失计划），再并发派出 3~5 个 Subagent（每个 Subagent 内部再并行调用 3+ 工具，总耗时最多压缩 **90%**）。
2. **文件直出机制（防「传话游戏」失真）**：不让 Subagent 把大段代码或报告全文塞回给 Lead 汇总再转存，而是由 Subagent 直接写入外部文件系统/制品库，**仅向 Lead 回传轻量指针引用**，既保真又省 Token。
3. **教 Lead 如何精确委派**：每个 Subagent 任务单必须包含四要素——**明确目标、输出格式、工具与信源指导、清晰任务边界**（否则子代理会重复搜索同一件事）。
4. **按复杂度缩放预算（Effort Scaling）**：简单事实核查（1 Agent × 3~10 次调用）、对比分析（2~4 Subagents × 10~15 次）、深度研究（10+ Subagents）。
5. **Agent 自改工具描述降耗 40%**：让专门的工具测试 Agent 反复调用带瑕疵的 MCP 工具并重写描述，使后续 Agent 平均任务完成耗时下降 **40%**。
6. **生产工程三件套**：**终局状态评估**（看最终状态而非强求固定中间路径）、**全链路决策模式可观测性**（保护对话隐私前提下记录模式）、**彩虹部署（Rainbow Deployments）**（新旧版本并行灰度切换，防止重启中断长周期运行中的有状态 Agent）。
