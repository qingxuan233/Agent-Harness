# 论文档案 · ADAS, Plan-and-Act, CodeAct, CoALA, SWE-agent, Reflexion 精华汇编

> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于各篇 arXiv 一手论文整理）
> 说明：为控制单档检索效率，本文件将已形成行业共识的 6 篇奠基论文分别拆档，或在此索引下分篇存档；本篇专门记录 **CoALA**、**CodeAct**、**Plan-and-Act**、**ADAS**、**SWE-agent** 与 **Reflexion** 的核心模型与实证对照，分篇深度档案见同目录各文。

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/README.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 六篇奠基论文全景坐标

| 论文 | 年份 / 会议 | 核心范式突破 | 关键定量证据 |
|---|---|---|---|
| [Reflexion](2023-arxiv-2303-11366-reflexion.md) | 2023 | 语言反馈替代权重更新（Actor/Evaluator/Self-Reflection） | ALFWorld +22%、HotpotQA +20%、HumanEval **91%**（基线 80%） |
| [CoALA](2024-arxiv-2309-02427-coala.md) | 2024 (TMLR) | 语言 Agent 认知架构：四类记忆 × 内外动作空间 | 指出改写 Procedural Memory（自身代码）远比改 Episodic 高危 |
| [CodeAct](2024-arxiv-2402-01030-codeact.md) | 2024 (ICML) | 用可执行 Python 代码统一替代 JSON/文本工具调用 | 17 个模型在复杂多轮工具组合任务上成功率高出最多 **+20%** |
| [SWE-agent](2024-arxiv-2405-15793-swe-agent-aci.md) | 2024 | 提出 Agent-Computer Interface (ACI) 工程学科 | 同等 GPT-4 下 SWE-bench 解决率从 RAG 1.31% 提至 **12.47%**（Lite 18%） |
| [ADAS](2025-arxiv-2408-08435-adas.md) | 2025 | Meta Agent Search 在代码空间自动编写新 Agent | DROP F1 达 **79.4**（手工最佳 65.8）、MGSM 数学达 **53.4%**（手工 39.0%） |
| [Plan-and-Act](2025-arxiv-2503-09572-plan-and-act.md) | 2025 (ICML) | 长程任务高层 Planner 与底层 Executor 显式解耦 | WebArena-Lite 达 **57.58%**、WebVoyager 纯文本达 **81.36%** |

---

## 2. 跨论文统一抽象：从「提示词技巧」到「系统架构」

这六篇论文共同奠定了现代 Agent Harness 的四大骨架：
1. **记忆分层（CoALA + Reflexion）**：区分工作记忆（当前上下文）、情景记忆（近期失败反思缓冲 $\Omega \le 3$）、语义记忆（长期领域知识）与程序记忆（确定性代码与工具）。
2. **动作与接口工程（CodeAct + SWE-agent ACI）**：为 Agent 打造紧凑、有行号、有语法护栏、带摘要截断的计算机接口（ACI），并用可组合代码扩展原子工具能力。
3. **规划-执行分离（Plan-and-Act）**：长程任务必须先确立可验证的高层计划，再由执行层逐步翻译为环境动作，避免目标漂移。
4. **代码空间元搜索（ADAS → AFlow → DGM）**：把 Agent 自身实现视为可进化、可基准测试的代码制品。
