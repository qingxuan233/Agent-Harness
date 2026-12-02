# 论文档案 · Evaluating AGENTS.md: 仓库级上下文文件实证研究

> 来源：[arXiv:2602.11988v3](https://arxiv.org/abs/2602.11988) ｜ 作者：Thibaud Gloaguen, Niels Mündler-Sasahara, Mark Niklas Müller, Veselin Raychev, Martin Vechev（ETH Zurich & LogicStar.ai, 2026）
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手论文 HTML 原文整理）

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/papers/evaluating-agents-md.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 研究背景与基准构建（SWE-bench Lite + CTXbench）

业界普遍鼓励在仓库根目录放 `AGENTS.md` 或 `CLAUDE.md`（超 6 万开源仓库采用），但此前缺乏大规模因果实证。作者构建了互补双基准：

- **SWE-bench Lite**：300 个热门 Python 仓库 Issue 任务（原仓无上下文文件，测试 LLM 自动生成 `/init` 效果）。
- **CTXbench**：从 12 个带有**开发者手写提交 `AGENTS.md`/`CLAUDE.md`** 的开源仓库中筛选出的 138 个真实 PR 任务（平均上下文文件 641 词、9.7 节，单测平均覆盖率 75%）。
- **测试模型与 Agent**：Claude Code (Sonnet-4.5)、Codex (GPT-5.2, GPT-5.1 mini)、Qwen Code (Qwen3-30b-coder)。

---

## 2. 核心实证结果（对比 None / LLM 生成 / Dev 手写）

### 推理步数与成本变化（Table 2 & Table 3 摘要）

| 基准 | 对比设置 | 成功率变化 | 步数与成本变化 | 统计显著性 |
|---|---|---|---|---|
| **SWE-bench Lite** | None vs LLM 自动生成 | 平均下降 **-0.5%**（8 组中 5 组下降） | 步数平均 **+2.45 步**，成本上升 **+20%** | 成功率差异不显著（p=0.87）；成本增加极显著（p<0.001%） |
| **CTXbench** | None vs LLM 自动生成 | 平均下降 **-2.0%** | 步数平均 **+3.92 步**，成本上升 **+23%** | 成功率差异不显著（p=0.37） |
| **CTXbench** | None vs Dev 开发者手写 | 平均提升 **+2.4%**（除 Claude Code 外均略升） | 步数平均 **+3.34 步**，成本最多增 **+19%** | 显著优于 LLM 自动生成（p=0.038） |

---

## 3. 行为轨迹分析：为什么「仓库概览」没用却变贵

1. **指令确实被严格遵守**：轨迹分析显示，只要 `AGENTS.md` 里写了测试命令、专用工具（如 `uv`）或探索要求，Agent 就会明显增加测试次数、`grep`/读文件频次并改用指定工具——这直接解释了 **+20% 推理成本与思考时间** 的来源。
2. **仓库概览（Codebase Overview）对定位文件无效**：开发者手写文件中有 8/12 包含仓库目录概览，LLM 生成文件中高达 95%~100% 包含概览。但作者统计「Agent 首次接触到目标 PR 修改文件前的步数」发现：**提供仓库概览并未加速定位**，对 GPT-5.1 mini 甚至因反复检索重读上下文文件而显著拖慢步数。
3. **冗余信息是负资产**：附录消融指出，大多数由 `/init` 生成的目录导览和编码风格常识与 `README.md` 及代码树高度冗余。

---

## 4. 对 Agent-Harness 的落地启示

1. **禁用 `/init` 自动生成百科式 `AGENTS.md`**：禁止往 `AGENTS.md` 写入目录结构导览与通用编程常识。
2. **严守「非显性增量原则」**：`AGENTS.md` 只写代码树与 `README.md` 中无法自发现的非标准命令、退出码契约与隐藏陷阱。
3. **上线前先评估**：任何新增常驻规则都带有上下文成本税，必须经过实证评估或由轻量门禁接管。
