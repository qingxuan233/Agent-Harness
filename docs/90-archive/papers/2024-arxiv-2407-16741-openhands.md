# 论文档案 · OpenHands (OpenDevin): 事件流状态机与沙箱化开放编码平台

> 来源：[arXiv:2407.16741v1](https://arxiv.org/abs/2407.16741) ｜ 作者：Xingyao Wang, Boxuan Li, Yufan Song, Graham Neubig 等（2024）
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手论文 HTML 原文整理）

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/papers/openhands-platform.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 核心架构：Agent × Event Stream × Sandboxed Runtime

OpenHands（原名 OpenDevin）提供了一个独立于具体模型与单一任务形态的通用编码 Agent 架构，由三大正交抽象构成：

1. **Agent 抽象（极简 `step(state) -> Action`）**：不同研究团队可各自实现 Agent 策略（CodeAct、Planner、Browsing），统一挂载到平台。
2. **State & Event Stream（不可变事件流账本）**：按时间顺序记录全部 Action 与 Observation（含用户输入、代码执行结果、可访问性树、网页截图），同时追踪累计 API 费用与多 Agent 委派上下文。
3. **沙箱化 Runtime（隔离 Docker + SSH + IPython + Playwright）**：
   - 统一封装三大核心编程语言原语：`CmdRunAction`（Bash）、`IPythonRunCellAction`（交互式 Python）、`BrowseInteractiveAction`（基于 BrowserGym 的浏览器无障碍树与操作），以及委派动作 `AgentDelegateAction`。

---

## 2. AgentSkills 设计哲学（何时该写专用 Skill，何时不该）

论文明确提出了极具工程指导意义的 **Skill 收录准入标准**：
- **不重复包装模型已熟知的库**：LLM 本来就会用 `pandas` 读 CSV 或用常规 shell 读文件，绝不为此多造冗余工具定义来浪费上下文；
- **仅在两类场景新增 Skill**：
  1. **原生代码不易一步写稳的原子操作**（如带行号精确编辑 `edit_file`、`scroll_up/down` 分页浏览）；
  2. **需要调用外部专门模型的能力**（如多模态 `parse_image`、`parse_pdf` 或专用代码编辑模型）。
- 所有 Skill 必须视同标准软件资产，配备完整的单元测试（Agent QC）。

---

## 3. 对 Agent-Harness 的启示

1. **事件流与 Agent 循环解耦**：把交互轨迹沉淀为统一、可审计、可计费的 Event Stream，支持中断重放与事后轨迹诊断。
2. **克制工具数量**：遵照 OpenHands 准入标准，不替模型已精通的标准库制造多余封装工具，保持极简工具集。
