# 工程实践档案 · Martin Fowler 专栏：驾驭工程（Harness Engineering）与编码智能体上下文体系

> 来源：Birgitta Böckeler — [Harness engineering for coding agent users (2026-04-02)](https://martinfowler.com/articles/harness-engineering.html) ｜ [Context Engineering for Coding Agents (2026-02-05)](https://martinfowler.com/articles/exploring-gen-ai/context-engineering-coding-agents.html)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/engineering/martinfowler-harness-engineering.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 上下文工程的剖析与「控制幻觉」警示

### 1.1 编码 Agent 上下文四要素

- **Reusable Prompts**：分为 **Instructions**（指令做什么，如 Slash commands / Skills）与 **Guidance**（通用约束/护栏，如 `AGENTS.md` / `.claude/rules`）。
- **Context Interfaces（按需获取更多上下文的接口）**：内置 Tools、MCP Servers、Skills，以及**代码库自身的可读设计**（AI-friendly code design）。
- **加载触发权三分**：由 **LLM 自主决定**（Skills，高自治但非确定）、由 **人类显式触发**（Slash commands）、由 **Agent 软件确定性触发**（Hooks）。

### 1.2 警惕「控制幻觉（Illusion of Control）」

只要涉及 LLM，就不存在「100% 保证它遵守某段文字」。把自然语言规范称作「防止幻觉/确保执行」是危险的自我安慰——真正能保证必然发生的是**确定性计算控制**，而人机协作必须按概率思维分配人类监督级别。

---

## 2. 控制论 Harness 模型：Guides × Sensors 与三大调节域

### 2.1 双维度 × 双载体

- **前馈（Guides）**：在 Agent 动手前引导方向，提升「一次写对」概率；
- **反馈（Sensors）**：在 Agent 动手后给出偏差信号，驱动其自修正（尤其是面向 LLM 消费的报错信息——*Positive Prompt Injection*）；
- **计算型（Computational）**：CPU 执行、毫秒~秒级、确定性（类型检查、Linter、ArchUnit、结构与契约测试）；
- **推理型（Inferential）**：GPU 执行、高成本、概率性（AI Review、语义模块化审查、LLM-as-Judge）。

### 2.2 质量左移（Keep Quality Left）与三类调节目标

1. **Maintainability Harness（可维护性）**：代码质量、复杂度、重复与死代码（静态分析最有把握）。
2. **Architecture Fitness Harness（架构适应度）**：模块边界、依赖方向与可观测性契约。
3. **Behaviour Harness（行为正确性）**：最薄弱的一环——过度信任 AI 自写的单元测试与高覆盖率会陷入盲区，推荐 **Approved Fixtures（人工批准的输入输出契约样本）** 与独立验收。

### 2.3 Harnessability、Ambient Affordances 与 Ashby 定律

- **环境可供性（Ambient Affordances）**：强类型语言、清晰模块边界、标准框架（如 Spring）天然降低 Agent 出错率；绿色新项目容易设计，高技术债遗留系统最需要 Harness 却最难加装。
- **Ashby 必要多样性定律**：调节器的复杂度必须匹配被调节系统的多样性。团队把架构收敛到少数几种标准服务拓扑（Harness Templates），才能让一套 Guides + Sensors 稳定兜住 80% 的场景。
- **人的不可替代位置**：人类带着组织上下文、对 300 行大函数的审美厌恶以及对 commit 的社会声誉担责——Harness 不是把人踢出系统，而是把人类注意力精准导向机器做不了的高价值判断。
