# GitHub Spec Kit：规范驱动开发与智能体工作流工具包

> 原文存档：[英文原件](../../originals/spec-speckit.md) ｜ 归档性质：完整汉化规范全文（供人类深度学习参考）

*借助规范（Spec）进行构建、修复缺陷或评估构想——与你的编程智能体协同工作。*

Spec Kit 是一个开源工具包，为 AI 编程智能体提供结构化流程、可复用模板以及文档化的交付结果。你可以从开箱即用的标准流程起步，按需定制，或引入团队自有流程。

## 选择你的工作流程

| 你的目标 | 对应流程 | 产出结果 |
|---|---|---|
| 构建新功能或完整应用 | 规范驱动开发（Spec-Driven Development，见下文） | 贯穿规划、实现与收敛全过程的完整工程规范 |
| 诊断并修复异常行为 | 缺陷修复（Bug fixing，见下文） | 经评估的根因分析、边界明确的修复方案与留档验证记录 |
| 判断某项构想是否值得投入 | 构想评估（Idea assessment，见下文） | 有据可查的「推进（go）」、「待澄清（clarify）」或「终止（stop）」决策 |
| 采纳或创建其他自定义流程 | 自建流程（见下文「核心能力」） | 基于可复用原语适配或组装而成的定制化流程 |

上述各项均为独立的入口点，而非强制串行阶段。规范驱动开发（SDD）内置于核心套件中；缺陷修复与构想评估以捆绑扩展（bundled extensions）形式提供，按需安装即可；借助下文的可组合原语，你还可以引入或构建其他工作流程。

## 核心能力

Spec Kit 将开箱即用的流程与可组合机制结合在一起：

| 能力项 | Spec Kit 实现机制 |
|---|---|
| 连接或切换不同编程智能体 | [Integration（智能体集成）](https://github.github.io/spec-kit/integrations/index.html) |
| 新增命令、质量门禁或完整流程 | [Extension（扩展）](https://github.github.io/spec-kit/extensions/overview.html) |
| 将流程对接至外部工具或服务 | [Extension（扩展）](https://github.github.io/spec-kit/extensions/overview.html) |
| 响应编程智能体的生命周期事件 | [Extension runtime event（扩展运行时事件）](https://github.github.io/spec-kit/extensions/api.html#extension-runtime-events) |
| 在 Spec Kit 命令执行前后运行扩展命令 | [Extension hook（扩展钩子）](https://github.github.io/spec-kit/extensions/api.html#hook-configuration) |
| 适配模板、命令、术语体系或方法论 | [Preset（预设）](https://github.github.io/spec-kit/presets/overview.html) |
| 强制执行组织级或合规监管标准 | [Preset（预设）](https://github.github.io/spec-kit/presets/overview.html) |
| 为单个项目覆盖定制模板 | [Project-local override（项目级本地覆盖）](https://github.github.io/spec-kit/how-to/customization.html#project-local-overrides-and-resolution) |
| 自动化编排提示词、命令、门禁与 Shell 任务 | [Workflow（工作流）](https://github.github.io/spec-kit/workflows/overview.html) |
| 在不 Fork 的前提下修改已安装的工作流 | [Workflow overlay（工作流叠加层）](https://github.github.io/spec-kit/workflows/overlays.html) |
| 为工作流添加可复用的可执行行为 | [Workflow step（工作流步骤）](https://github.github.io/spec-kit/workflow-steps/developing.html#custom-step-packages) |
| 为特定角色或团队安装策展后的完整配置 | [Bundle（配置包）](https://github.github.io/spec-kit/bundles/overview.html) |
| 发现社区组件 | [Catalog（组件目录）](https://github.github.io/spec-kit/overview/catalogs.html) |
| 托管经审批组件的私有目录 | [Catalog（组件目录）](https://github.github.io/spec-kit/overview/catalogs.html) |
| 访问私有目录并下载组件 | [Authentication（认证鉴权）](https://github.github.io/spec-kit/reference/authentication.html) |
| 在离线或防火墙隔离环境中运行 | [Local sources and self-hosted catalogs（本地源与自托管目录）](https://github.github.io/spec-kit/install/air-gapped.html) |
| 检查命令、模板或脚本由哪一层配置提供 | [Artifact inventory（产物清单）](https://github.github.io/spec-kit/overview/artifacts.html) |

可通过诸如 `specify extension search`、`specify preset search`、`specify workflow search` 与 `specify bundle search` 等命令检索当前激活的目录。Spec Kit 内置社区目录，组织亦可添加自有策展来源。目录列表本身不构成安全审计或官方背书，安装或运行社区源码前请务必自行审查代码。

## 快速上手

在 Linux、macOS 或 Windows 上运行需要 Python 3.11+、[uv](https://github.github.io/spec-kit/install/uv.html) 以及受支持的 AI 编程智能体。

在终端中运行以下命令安装 Spec Kit 并初始化项目（本例以 GitHub Copilot 为例）：

```bash
uv tool install specify-cli
specify init my-project --integration copilot
cd my-project
```

完成 Specify CLI 安装与项目创建后，在项目目录中启动你的编程智能体，随后从下文选择相应流程。

其他环境配置指引：

- [Installation（安装指南）](https://github.github.io/spec-kit/installation.html)：固定版本安装、其他安装器、CI 集成与故障排查。
- [Existing projects（既有项目接入）](https://github.github.io/spec-kit/how-to/existing-projects.html)：在已有代码库上启用 Spec Kit。
- [Other agents（其他智能体）](https://github.github.io/spec-kit/integrations/index.html)：查看各智能体的集成键名与[调用语法](https://github.github.io/spec-kit/integrations/cli.html#command-invocation)。
- [Upgrade（升级指南）](https://github.github.io/spec-kit/upgrade.html)：更新现有安装版本。

## 规范驱动开发（Spec-Driven Development, SDD）

先明确「构建什么」与「为何构建」，再将规范逐步转化为技术方案、任务清单与可运行代码。

最小化标准流如下所示。每个项目只需创建一次项目宪章（Constitution），随后为每个新特性重复执行其余步骤。请在智能体的对话窗口（而非系统终端）中依次运行这些技能，并在继续下一步前人工审阅每步产出。

以下示例使用 GitHub Copilot 的默认技能语法；如使用其他智能体，请采用其[对应的调用语法](https://github.github.io/spec-kit/integrations/cli.html#command-invocation)：

```text
/speckit-constitution Create principles focused on code quality, testing, and maintainability.
/speckit-specify Build a photo organizer with albums grouped by date and a tile preview of each album.
/speckit-plan Use Vite with vanilla JavaScript. Keep images local and store metadata in SQLite.
/speckit-tasks
/speckit-implement
/speckit-converge
```

循环执行 `implement` 与 `converge`，直至收敛检查报告 `Converged`（已收敛）。关于需求澄清、检查清单（Checklists）与一致性分析，请参阅 SDD 实战演练文档。

[SDD 实战演练](https://github.github.io/spec-kit/quickstart.html) · [命令参考手册](https://github.github.io/spec-kit/reference/agentic-sdd.html)

## 缺陷修复（Bug fixing）

评估故障成因、实施缺陷修复，并验证原始症状已彻底消除。该流程无需预先运行 SDD 特性工作流。

在项目目录的终端中安装缺陷修复扩展：

```bash
specify extension add bug
```

随后在智能体对话窗口（而非终端）中逐条运行以下技能，每次执行后审阅产出再进入下一步（示例采用 GitHub Copilot 默认语法，其他智能体请参考其[对应调用语法](https://github.github.io/spec-kit/integrations/cli.html#command-invocation)）：

```text
/speckit-bug-assess "Submitting an empty password crashes the login form." slug=login-crash
/speckit-bug-fix slug=login-crash
/speckit-bug-test slug=login-crash
```

审阅 `.specify/bugs/login-crash/` 目录下的报告。最终判定结论（verdict）为 `verified`（已验证通过）、`partial`（部分解决）或 `failed`（失败）；唯有 `verified` 才代表修复成功得到确认。

[缺陷修复实战演练](https://github.github.io/spec-kit/guides/bugfix.html) · [命令参考手册](https://github.github.io/spec-kit/reference/agentic-bugfix.html)

## 构想评估（Idea assessment）

收集证据以判断某项构想是否值得投入资源推进。该流程无需源码，也无需预先启动 SDD 特性工作流。

在项目目录的终端中安装构想评估扩展：

```bash
specify extension add assess
```

随后在智能体对话窗口（而非终端）中逐条运行以下技能，每步审阅产出后再继续（示例采用 GitHub Copilot 默认语法，其他智能体请参考其[对应调用语法](https://github.github.io/spec-kit/integrations/cli.html#command-invocation)）：

```text
/speckit-assess-intake "Let users work offline and sync when they reconnect." slug=offline-mode
/speckit-assess-research slug=offline-mode
/speckit-assess-define slug=offline-mode
/speckit-assess-shape slug=offline-mode
/speckit-assess-decide slug=offline-mode
```

审阅 `.specify/assessments/offline-mode/` 目录下的产物以及最终决策结论：`go`（立项推进）、`needs-clarification`（需进一步澄清）或 `kill`（终止放弃）。若存在待定未知项，应直接或借助智能体编辑现有 Markdown 产物来消解，而非整阶段重跑。如果你决定推进一个获得 `go` 结论的软件构想，请先在必要时建立项目宪章，再将 `decision.md` 中的交接摘要传递给 `/speckit-specify`。附带充分书面理由而终止构想，同样是一项有价值的评估产出。

[构想评估实战演练](https://github.github.io/spec-kit/guides/assessment.html) · [命令参考手册](https://github.github.io/spec-kit/reference/agentic-assessment.html)

## 定制或引入自有流程

你可以定制规范驱动开发、缺陷修复或构想评估流程，以契合团队规范；也可以完全不采用上述预设，直接引入自己的流程。按目标自由组合上文「核心能力」中列出的机制：

- 通过**预设（Preset）**适配现有流程，例如要求技术方案中必须包含合规可追溯性矩阵；若仅需一次性局部模板调整，可使用项目级本地覆盖（Project-local override）。
- 通过**扩展（Extension）**新增流程命令，并通过**集成（Integration）**将其暴露给你的编程智能体，从而引入团队自有流程。
- 在**工作流（Workflow）**中自动化串接命令与检查门禁。使用工作流叠加层（Overlays）在不 Fork 的情况下改造已安装工作流；当内置步骤类型不足时，可添加自定义工作流步骤。
- 将扩展、预设、工作流与自定义步骤打包为**配置包（Bundle）**，在团队间共享可复用的工程配置。

请从能满足需求的最小改动起步，你无需推翻并替换整套流程。

[定制化指南](https://github.github.io/spec-kit/how-to/customization.html) · [社区组件与演练](https://github.github.io/spec-kit/community/overview.html)

## 参考文档

- [CLI 参考](https://github.github.io/spec-kit/index.html#specify-cli)与[流程命令总览](https://github.github.io/spec-kit/reference/agentic-sdd.html#command-overview)
- [操作指南（How-to guides）](https://github.github.io/spec-kit/how-to/index.html)：将 Spec Kit 应用于日常项目开发
- [SDD 设计哲学](https://github.github.io/spec-kit/how-to/sdd.html)、[完整方法论](https://github.com/github/spec-kit/blob/main/spec-driven.md)与[演进既有规范](https://github.github.io/spec-kit/how-to/evolving-specs.html)
- [项目演进历史](https://github.github.io/spec-kit/overview/history.html)
- [Spec Kit 自身如何实践 Spec Kit](https://github.com/github/spec-kit/blob/main/CONTRIBUTING.md)

## 动态与资讯

- [Open Source Friday: Spec Kit Part 2](https://www.youtube.com/watch?v=8hHCpNVLhmI)（2026 年 10 月 16 日）—— Manfred Riem 与 Nicole Haugen 探讨 Spec Kit 1.0 及扩展后的工具包体系。
- [Living Specs in SpecKit](https://www.alfredo-perez.dev/blog/2026-10-15-living-specs)（2026 年 10 月 15 日）—— Alfredo Perez 探讨如何在项目演进过程中持续维护能力级（capability-level）规范文档。
- [Spec Kit Customization Series](https://jesseliberty.com/2026/10/08/4-solutions-to-spec-kit-issues/)（2026 年 10 月 8–10 日）—— Jesse Liberty 系统演示预设与扩展编写全过程，涵盖测试与发布。
- [From Spec-First to Enterprise-Ready: Extending GitHub Spec Kit](https://developer.microsoft.com/blog/from-spec-first-to-enterprise-ready-extending-github-spec-kit/)（2026 年 10 月 7 日）—— Apoorv Gupta 阐释如何借助预设、扩展、配置包、工作流与受控目录实现企业级定制。
- [Open Source Friday with Spec Kit](https://www.youtube.com/watch?v=2IArMAhkJcE)（2026 年 5 月 8 日）—— Manfred Riem 带来的导览介绍与 SDD 现场演示。

## 支持与贡献

[提交缺陷报告或功能建议](https://github.com/github/spec-kit/issues/new) · [贡献指南（CONTRIBUTING.md）](https://github.com/github/spec-kit/blob/main/CONTRIBUTING.md) · [行为准则（CODE_OF_CONDUCT.md）](https://github.com/github/spec-kit/blob/main/CODE_OF_CONDUCT.md)

Spec Kit 基于 [MIT 许可证](https://github.com/github/spec-kit/blob/main/LICENSE)开源。
