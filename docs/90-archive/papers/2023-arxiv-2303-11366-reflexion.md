# 论文档案 · Reflexion: 基于语言反馈的口头强化学习 Agent

> 来源：[arXiv:2303.11366v4](https://arxiv.org/abs/2303.11366) ｜ 作者：Noah Shinn, Federico Cassano, Karthik Narasimhan, Shunyu Yao 等（2023）
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手论文 HTML 原文整理）

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/papers/reflexion-verbal-rl.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 核心架构：三角色闭环 + 有界情景记忆

传统强化学习依赖海量样本与权重更新，而 Reflexion 在不更新模型权重的前提下，通过**语言反馈（Verbal Reinforcement）**实现跨试错轮次的快速改进：

```text
Actor (M_a)          ── 生成动作轨迹 τ_t ──→ 外部环境
                                                ↓
Evaluator (M_e)      ←── 客观反馈/奖励 r_t ──────┘
   ↓ 失败信号（如单测不通过 / 连续 3 步重复动作）
Self-Reflection (M_sr) ── 生成具体语言反思 sr_t ──→ 情景记忆缓冲区 mem（保留最近 Ω=1~3 条）
   └─ 下一轮 Actor 将 mem 中的反思作为工作上下文重新决策
```

### 关键机制

- **Actor**：基于 CoT 或 ReAct 生成思维与环境动作。
- **Evaluator**：采用精确匹配（推理）、启发式死循环检测（连续 3 次同动作同响应或步数 >30）、或独立测试生成与编译器执行（编程）。
- **Self-Reflection**：把稀疏的二值成败信号（Pass/Fail）放大为精确归因（「我在第 i 步选了 A 导致后续全错，应改为 A'」）。
- **记忆窗口上界（$\Omega = 1 \sim 3$）**：为防上下文溢出，情景记忆仅保留最近 1~3 条反思经验。

---

## 2. 关键实验结果

- **ALFWorld（序列决策）**：相比 ReAct 基线提升 **+22%**。
- **HotpotQA（多跳推理）**：提升 **+20%**。
- **HumanEval（代码生成）**：达到 **91% pass@1**，超越当时直接生成 GPT-4 基线的 80%。
- **消融发现**：去掉 Self-Reflection 或去掉自生成单元测试后，编程准确率均显著回落——说明「客观 Evaluator + 具体归因反思」缺一不可。

---

## 3. 对 Agent-Harness 的落地启示

1. **禁止原样重试**：失败后必须先写 3 行结构化反思（失效假设、排除原因、下轮单变量修正）再重跑。
2. **启发式死循环检测**：连续同动作同报错或步数逼近预算，必须强制触发反思或人工升级（见 [03-execution-and-verification.md](../../../03-execution-and-verification.md) §2）。
