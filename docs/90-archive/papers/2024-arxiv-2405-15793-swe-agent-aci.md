# 论文档案 · SWE-agent: 面向软件工程的 Agent-Computer Interface (ACI)

> 来源：[arXiv:2405.15793v3](https://arxiv.org/abs/2405.15793) ｜ 作者：John Yang, Carlos E. Jimenez, Shunyu Yao, Karthik Narasimhan, Ofir Press（2024）
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手论文 HTML 原文整理）

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/papers/swe-agent-aci.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 核心概念：Agent-Computer Interface (ACI)

正如人类开发者需要 IDE（语法高亮、跳转、行号、Linter）而不是裸记事本，LM Agent 作为一类全新终端用户，其生产力高度依赖专为模型设计的交互界面——**ACI（Agent-Computer Interface）**。

### ACI 四项设计准则

1. **命令简洁易懂**：拒绝拥有几十个复杂 flag 的传统 bash 百科全书，提供参数精简、文档清晰的专用命令。
2. **动作紧凑高效**：合并多步琐碎动作（如查看 + 编辑后立即自动刷新展示局部新内容，省去额外查看轮次）。
3. **环境反馈信息量高且克制**：
   - 搜索命中 >50 条时**不返回海量刷屏列表**，而是拒绝并提示缩小查询词；
   - 命令无标准输出时明确返回 `"Your command ran successfully and did not produce any output"`（防模型误以为卡死）。
4. **内置护栏防错误传播（Guardrails）**：编辑接口自带实时语法 Linter——一旦新编辑引入语法/缩进错误，**立即拒绝写入、展示前后片段与报错行**，强制当步自修。

---

## 2. SWE-agent 的具体 ACI 设计与实验结果

- **文件查看器**：每次固定展示 100 行窗口，标注完整路径、总行数、上下省略行数及每行行号。
- **上下文历史压缩**：最近 5 轮之前的旧观测自动折叠为单行摘要，既保留轨迹骨架又防止旧文件内容干扰注意力。
- **SWE-bench 对比结果（同等 GPT-4 Turbo 模型下）**：

| 系统形态 | SWE-bench Full 解决率 | SWE-bench Lite 解决率 | 平均费用 |
|---|---|---|---|
| 非交互 RAG | 1.31% | 2.67% | $0.13 |
| Shell-only 裸终端 Agent | — | 11.00%（无示例 7.33%） | $1.46 |
| **SWE-agent（定制 ACI）** | **12.47%** | **18.00%** | $1.59 / $1.67 |

---

## 3. 对 Agent-Harness 的落地启示

1. **工具返回值也是上下文工程**：限制单次搜索上限、空输出显式确认、历史观测折叠，直接决定 Agent 续航步数。
2. **写入前内置原子校验护栏**：在编辑工具或提交前 hook 内嵌语法/格式/Schema 检查，报错带行号与上下文片段，实现毫秒级纠错。
