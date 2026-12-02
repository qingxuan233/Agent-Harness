# 工程实践档案 · Martin Fowler 专栏：软件工程循环中的人类与智能体（环上治理与自驱飞轮）

> 来源：[Kief Morris: Humans and Agents in Software Engineering Loops (2026-03-04)](https://martinfowler.com/articles/exploring-gen-ai/humans-and-agents.html)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/engineering/martinfowler-humans-and-agents.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 核心模型：Why Loop 与 How Loop

软件开发由两层耦合循环组成：
- **Why Loop（价值环）**：人类探索用户需求、验证真实业务结果并不断演进产品构想（直到 AI 独立成为需求方之前，Why Loop 始终由人类主导）。
- **How Loop（实现环）**：内部分为多层子循环（特性级 → Story 级 → 编码与测试内环），负责把想法转译为代码、测试、ADR、文档与可运行基础设施。

---

## 2. 人类的三种站位比较

1. **Humans Outside the Loop（纯 Vibe Coding）**：人只管 Why Loop，How Loop 全扔给 Agent。短期爽快，但内部质量腐化最终仍会反噬外部质量——Agent 在意大利面条代码上修改越改越慢、越改越贵且反复螺旋。
2. **Humans In the Loop（人工逐行卡点）**：人类亲自在最内层编码循环里逐行审查每一份 diff。结果是**人类的阅读速度远慢于 AI 的生成速度**，人成为整个交付系统的瓶颈。
3. **Humans ON the Loop（Middle Loop，Harness 工程师）**：
   - 遇到不满意的代码或文档时：**In the Loop** 的做法是亲手修改这一个文件；**ON the Loop** 的做法是**去修改生产出该制品的 Harness（前馈规则、传感测试或模板）**，从根源提升后续所有输出的下限。

---

## 3. 下一阶段：Agentic Flywheel（自改进飞轮）

当 Harness 本身的测试、性能流水线与生产可观测数据形成足够丰富的反馈信号时，人类可以指挥 Agent **反过来评估并改进 Harness 自身**：

1. Agent 在工作流每一步审查测试、性能与生产日志结果，提出上游 Harness 改进建议（修改规范、补测试、加 Linter）；
2. 初期由人类交互式评审每条建议并调度执行；
3. 随着信任度提升，Agent 为建议附上 **风险、成本与收益评分（Risk / Cost / Benefit）**：低风险高确定性的改进自动进入验证与合并流，高风险结构变更保留人类终审——形成持续进化的反脆弱系统。
