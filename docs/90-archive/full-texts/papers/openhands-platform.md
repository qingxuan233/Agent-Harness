> 原文存档：[英文原件](../../originals/paper-openhands-part-1.md) ｜ 归档性质：论文主体完整学术汉化（供人类深度学习参考）

# OpenHands (OpenDevin)：面向通用型 AI 软件开发者的开放平台（OpenHands (OpenDevin): An Open Platform for AI Software Developers as Generalist Agents）

> 注：本篇原件以正文第 1 节开篇（原件未附独立作者栏与摘要节），下文忠实完整翻译原件全部章节、架构代码、对比表与实验数据表。文中“OpenDevin”（简写 `OD`）即 OpenHands 的早期名称。

---

## 1 引言（Introduction）

在大语言模型（LLM；[40, 60, 20, 5]）的驱动下，面向用户的 AI 系统（如 ChatGPT）已日益擅长处理各类复杂任务，例如准确回应用户查询、解答数学问题以及生成代码。尤为引人注目的是，**AI 智能体（AI Agents）**——即能够感知外部环境并对其施加动作的系统——近期正受到越来越多研究者的关注。它们正逐步迈向解决软件开发 [21]、真实网页导航 [79]、家务料理 [1] 乃至科学研究 [4, 56] 等复杂任务。

随着 AI 智能体解决复杂问题的能力不断增强，其开发与评估过程也变得愈发充满挑战。近期涌现出诸多旨在简化智能体开发的开源框架 [16, 7, 67]。这些智能体框架通常包含三个核心要素：（1）智能体与世界交互的接口（如基于 JSON 的函数调用或代码执行）；（2）智能体运行的环境；（3）人机通信或智能体间通信的交互机制。这些框架从不同维度精简并降低了开发门槛（见表 1，附录 §C）。

在设计 AI 智能体时，我们也可以借鉴人类与世界交互的方式。当前人类与世界交互的最强有力媒介便是**软件**——软件驱动着人类生活的方方面面，从满足基本生存需求的物流调度，到推动科学、技术乃至人工智能自身的前沿探索。鉴于软件的强大威力，以及围绕其高效开发、使用与部署所沉淀的庞大工具生态，软件天然构成了 AI 智能体以复杂方式与世界交互的理想接口。然而，构建能够高效开发软件的智能体仍面临一系列独特挑战：
- 如何使智能体在复杂软件系统中高效创建并修改代码？
- 如何为智能体提供即时工具，以在调试问题或收集任务所需信息时按需获取信息？
- 如何确保开发过程安全可靠，避免对用户系统造成负面副作用？

为此，本文推出 **OpenDevin**——一个由社区驱动的开放平台，专为开发通过软件与世界交互的**通用型（Generalist）**与**专精型（Specialist）** AI 智能体而设计。（注 1：虽然最初灵感源于 AI 软件工程师 Devin [9]，但在广泛的社区贡献推动下，OpenDevin 已迅速演进以支持超越软件工程之外的更广泛应用场景。）平台具备以下五大核心特性：

1. **交互机制**：允许用户界面、智能体与环境通过一套强大且灵活的**事件流架构（Event Stream Architecture）**进行交互（第 2.1 节）。
2. **运行环境**：由**沙箱化操作系统（Sandboxed Operating System）**与**网页浏览器（Web Browser）**组成，供智能体在执行任务时使用（第 2.2 节）。
3. **交互接口**：使智能体能够以近似真实软件工程师的方式与环境交互（第 2.3 节），赋能智能体（a）创建复杂软件、（b）执行代码以及（c）浏览网页收集信息。
4. **多智能体委派（Multi-agent Delegation）**：支持多个专精型智能体协同作业（第 2.4 节）。
5. **评估框架（Evaluation Framework）**：支持在广泛任务基准上便捷地评估智能体（第 4 节）。

尤为重要的是，OpenDevin 并非仅停留在概念框架层面，而是包含了一套全面且立即可用的智能体、运行环境与评估基准实现。截至本文撰写之时，OpenDevin 已内置一个包含超过 10 种已实现智能体的智能体中心（Agent Hub，第 3 节），其中包括基于 **CodeAct** 架构 [63] 构建并融合网页浏览 [52] 与代码编辑 [72] 能力的强力通用型智能体。平台通过基于对话的用户界面实现人机交互，实时可视化展示智能体的当前动作并支持人类即时反馈（图 1，附录 §D）。此外，评估框架目前已集成支持 15 个基准测试，我们在第 4 节基于这些基准对智能体进行了系统评测。

OpenDevin 采用允许商业用途的宽松 MIT 许可证发布，致力于支撑学术界与工业界的多样化研究及真实世界应用。该项目已获得广泛的社区关注，在 GitHub 上斩获 28K 星标，并汇集了来自超过 160 位贡献者的 1,300 余次代码提交。我们期望 OpenDevin 成为推动未来研究创新以及由广大从业者社区驱动的丰富应用的催化剂。

> **图 1（Figure 1）说明**：OpenDevin 用户界面（UI，附录 §D）允许用户查看文件、检查已执行的 Bash 命令与 Python 代码、观察智能体的浏览器实时活动，并直接与智能体进行对话交互。

---

## 2 OpenDevin 架构（OpenDevin Architecture）

基于 OpenDevin，我们将依次阐述：（1）如何定义与实现智能体（第 2.1 节）；（2）每次动作执行如何产生环境观察（第 2.2 节）；（3）如何可靠地管理并扩展智能体常用技能（第 2.3 节）；以及（4）如何组合多个智能体协同求解任务（第 2.4 节）。图 3 给出了整体架构概览。

### 2.1 智能体定义与实现（Agent Definition and Implementation）

智能体在解决用户指定任务的过程中，能够感知环境状态（如过往动作与观察）并生成待执行动作。

> **图 2（Figure 2）**：在 OpenDevin 中实现智能体的极简代码示例。

```python
class MinimalAgent:
    def reset(self) -> None:
        self.system_message = "You are a helpful assistant …"

    def step(self, state: State):
        messages: list[dict[str, str]] = [
            {'role': 'system', 'content': self.system_message}
        ]
        for prev_action, obs in state.history:
            action_message = get_action_message(prev_action)
            messages.append(action_message)
            obs_message = get_observation_message(obs)
            messages.append(obs_message)
        # use llm to generate response (e.g., thought, action)
        response = self.llm.do_completion(messages)
        # parse and execute action in the runtime
        action = self.parse_response(response)
        if self.is_finish_command(action):
            return AgentFinishAction()
        elif self.is_bash_command(action):
            return CmdRunAction(command=action.command)
        elif self.is_python_code(action):
            return IPythonRunCellAction(code=action.code)
        elif self.is_browser_action(action):
            return BrowseInteractiveAction(code=action.code)
        else:
            return MessageAction(content=action.message)
```

**状态与事件流（The State and Event Stream）。** 在 OpenDevin 中，`State` 是一个封装了智能体执行所需全部相关信息的数据结构。该状态的核心组件是**事件流（Event Stream）**——一个按时间顺序排列的过往动作与观察集合，涵盖智能体自身动作以及用户交互（如指令、反馈）。然而，`State` 不仅包含事件流，还整合了智能体运行所需的辅助信息，例如 LLM 调用的累计成本、用于追踪多智能体委派的元数据（第 2.4 节）以及其他执行相关参数。

**动作空间（Actions）。** 受 CodeAct [63] 启发，OpenDevin 通过一组核心通用动作将智能体与环境连接起来。其中，`IPythonRunCellAction` 与 `CmdRunAction` 动作使智能体能够在沙箱环境（例如安全隔离的 Linux 操作系统）内执行任意 Python 代码和 Bash 命令；`BrowseInteractiveAction` 则依托 BrowserGym [12] 引入的网页浏览领域特定语言（DSL）实现与网页浏览器的交互。这种基于**编程语言（Programming Languages, PL）**的动作空间足够强大且灵活，能够以多种形式（如 Python 函数、REST API 等）驾驭各类工具完成任意任务 [63]，同时具备高可靠性与易维护性。

此外，该设计亦完全兼容依赖预定义工具列表的现有工具调用智能体 [6]：用户可利用 OpenDevin 原语动作所支持的编程语言轻松定义工具（例如编写计算器 Python 函数），并通过 JSON 风格的函数调用接口开放给智能体使用 [49]。更进一步，本框架强大的基于编程语言的原语甚至使智能体能够在缺乏现成可用 API 时**自主创造工具**（例如动态生成 Python 函数 [75]）。关于如何将这些核心 PL 原语动作组合为多样化工具集，详见第 2.3 节。

> **图 3（Figure 3）说明**：OpenDevin 由三大核心组件构成：1）**智能体抽象层（Agent Abstraction）**，社区可据此将不同智能体实现（第 2.1 节）贡献至智能体中心（Agent Hub，第 3 节）；2）**事件流（Event Stream）**，用于完整追踪动作与观察历史；3）**智能体运行时（Agent Runtime）**，负责将所有智能体动作实际执行并转化为观察返回（第 2.2 节）。

**观察（Observations）。** 观察描述了智能体感知到的环境状态变化，其既可能由智能体的动作触发，也可能源于外部事件：具体包括（1）来自用户的自然语言消息（指示智能体执行特定任务），或（2）智能体上一动作的执行结果（如代码执行输出、无障碍树 [Accessibility Tree, 35]、网页截图等）。

**实现新智能体（Implement a New Agent）。** OpenDevin 的智能体抽象设计兼顾简洁性与表达力，使用户能够轻松创建并定制面向不同任务的智能体。该抽象的核心在于 `step` 函数——接收当前 `State` 作为输入，并依据智能体内部逻辑生成恰当的动作。图 2 展示了一段极简示例实现。通过提供这一抽象层，OpenDevin 使用户能够专注于定义期望的智能体行为与推理逻辑，而无需操心动作如何执行的底层细节（第 2.2 节）。

### 2.2 智能体运行时：动作如何执行并产生观察（Agent Runtime: How Execution of Actions Results in Observations）

智能体运行时（Agent Runtime）提供了一个通用执行环境，赋予智能体可媲美人类软件开发者的动作空间，使 OpenDevin 智能体得以应对广泛的软件开发与网页任务，包括复杂的软件工程工作流、数据分析项目、网页浏览任务等。它支持智能体访问 Bash 终端以运行代码与命令行工具、利用 Jupyter Notebook 即时编写并执行代码，以及与网页浏览器交互完成基于 Web 的信息检索等任务。

**Linux SSH 沙箱。** 针对每个任务会话，OpenDevin 都会启动一个安全隔离的 Docker 容器沙箱，智能体发出的全部 Bash 命令均在其中执行。OpenDevin 通过 SSH 协议连接至沙箱，执行任意命令并将执行结果作为观察回传给智能体。同时，系统会将包含用户待处理文件的可配置工作区目录挂载进该安全沙箱，供 OpenDevin 智能体访问。

**Jupyter IPython。** Linux 沙箱还内置运行了一个交互式 Jupyter 服务器，供智能体进行交互式 Python 代码执行 [19] 与调试。

**网页浏览器（Web Browser）。** OpenDevin 基于 Playwright [47] 实现了 Chromium 浏览器环境，并采用 BrowserGym [52, 12] 定义的一组浏览器动作原语（如导航、点击、输入、滚动等，完整动作集见附录 §I）与智能体交互。执行这些动作后，浏览器运行时会返回关于当前浏览器状态的丰富观察，包括 HTML、DOM、无障碍树 [35]、网页截图、已打开标签页等。这些观察还可通过可配置属性加以增强，帮助智能体更准确地理解网页状态，例如在截图上叠加标记集（Set-of-Marks）[71, 15]、标记可见元素、高亮焦点元素、标注可交互元素以及视口内元素过滤 [79] 等。

### 2.3 智能体技能库：可扩展的智能体-计算机接口（Agent Skills: The Extensible Agent-Computer Interface）

SWE-Agent [72] 的研究凸显了精心设计的**智能体-计算机接口（Agent-Computer Interface, ACI**，即面向特定任务的专用工具）在攻克复杂任务中的关键作用。然而，为多种不同的智能体实现（第 3 节）创建、维护并分发海量工具是一项令人生畏的工程挑战。为此，我们构建了 **AgentSkills** 工具库——一个旨在增强智能体能力的工具箱，提供基础 Bash 命令或原生 Python 代码不易直接实现的实用功能。

**易于创建与扩展工具。** AgentSkills 被设计为一个包含各类实用函数（即工具）的 Python 包，并会自动导入 Jupyter IPython 环境（第 2.2 节）。将工具定义为 Python 函数的低门槛极大降低了社区成员向技能库贡献新工具的难度；而 Python 包的通用性也使得不同智能体实现均可通过核心动作 `IPythonRunCellAction`（第 2.1 节）轻松调用这些工具。

**严格测试与维护。** 我们恪守软件工程最佳实践，为 AgentSkills 中的各项工具编写了详尽的单元测试，以确保其可靠性与可用性。

**收录准则与设计哲学。** 在 AgentSkills 库中，我们无意盲目封装每一个现有 Python 库并重新教导智能体如何使用（例如，LLM 本身已熟知可用 `pandas` 库读取 CSV 文件，因此无需重复封装一个教智能体读 CSV 的工具）。我们仅在满足以下条件之一时新增技能：（1）LLM 直接编写代码难以可靠实现的操作（例如精确编辑代码并替换特定行）；和/或（2）涉及调用外部模型的操作（例如调用语音转文本模型，或专用的代码编辑模型 [51]）。

**当前已支持的技能。** AgentSkills 库包含改编自 SWE-Agent [72] 的文件编辑工具，如允许从指定行开始修改现有文件的 `edit_file`，以及用于浏览文件不同区段的滚动函数 `scroll_up` 和 `scroll_down`。它还囊括了支持解析多模态文档的工具，例如调用视觉-语言模型（如 GPT-4V）提取图像信息的 `parse_image`，以及读取 PDF 文本内容的 `parse_pdf`。已支持技能的完整清单详见附录 §H。

### 2.4 智能体委派：协同多智能体交互（Agent Delegation: Cooperative Multi-agent Interaction）

OpenDevin 同样支持多个智能体之间的协同交互。为此，我们引入了一类特殊动作——`AgentDelegateAction`，使一个智能体能够将特定子任务委派给另一个智能体。例如，网页浏览支持相对有限的通用型 `CodeActAgent` 可以借助 `AgentDelegateAction`，将复杂网页浏览任务委派给专精型的 `BrowsingAgent`，从而完成诸如网页导航、按钮点击、表单提交等高阶浏览器操作。

> **表 1（Table 1）**：主流 AI 智能体框架功能特性横向对比（附录 §C）。`SWE` 指代“软件工程（Software Engineering）”。各列含义如下：**标准化工具库**指框架是否为不同智能体实现提供可复用工具（第 2.3 节）；**内置沙箱与代码执行**指是否支持沙箱化执行任意智能体生成代码；**内置浏览器**指是否为智能体提供功能完备的网页浏览器；**人机协作**指是否支持多轮人机交互（如人类可在任务执行中打断智能体并/或补充反馈与指令）；**AgentHub** 指是否托管多种智能体实现（第 3 节）；**评估框架**指是否提供在挑战性基准上系统评测已实现智能体的能力（第 4 节）；**智能体质量控制（Agent QC）**指框架是否集成测试套件（附录 §E）以保障整体软件质量。

| 框架 | 领域 | 图形界面 | 标准化工具库 | 内置沙箱与代码执行 | 内置网页浏览器 | 多智能体协作 | 人机协作 | AgentHub | 评估框架 | 智能体质量控制 |
|---|---|---|---|---|---|---|---|---|---|---|
| AutoGPT [14] | 通用 | 是 | 否 | 否 | 否 | 否 | 否 | 是 | 否 | 是 |
| LangChains [6] | 通用 | 否 | 是 | 否* | 否* | 否 | 否 | 是 | 否 | 否 |
| MetaGPT [16] | 通用 | 否 | 是 | 否 | 是 | 是 | 否 | 是 | 否 | 是 |
| AutoGen [67] | 通用 | 否 | 是 | 是 | 是 | 是 | 是 | 是 | 是 | 否 |
| AutoAgents [7] | 通用 | 否 | 否 | 否 | 否 | 是 | 否 | 否 | 否 | 否 |
| Agents [80] | 通用 | 否 | 否 | 否 | 否 | 是 | 是 | 否 | 否 | 否 |
| Xagents [61] | 通用 | 是 | 是 | 否 | 是 | 是 | 否 | 是 | 否 | 否 |
| OpenAgents [69] | 通用 | 是 | 否 | 是 | 是 | 否 | 否 | 是 | 否 | 否 |
| GPTSwarm [83] | 通用 | 否 | 是 | 否 | 否 | 是 | 是 | 否 | 否 | 否 |
| AutoCodeRover [78] | SWE | 否 | 否 | 是 | 否 | 否 | 否 | 否 | 否 | 否 |
| SWE-Agent [72] | SWE | 否 | 否 | 是 | 否 | 否 | 否 | 否 | 否 | 否 |
| **OpenDevin** | **通用** | **是** | **是** | **是** | **是** | **是** | **是** | **是** | **是** | **是** |

*(注：`*` 表示无原生支持，存在第三方商业选项。)*

---

## 3 AgentHub：社区贡献的智能体中心（AgentHub: A Hub of Community-Contributed Agents）

依托第 2.1 节所述的智能体抽象，OpenDevin 支持广泛的社区贡献智能体实现，既可供终端用户按需选用，也可作为各类智能体任务的评测基线。

**CodeAct 智能体（CodeAct Agent）。** `CodeActAgent` 是基于 CodeAct 框架 [63] 构建的默认通用型智能体。在每一步中，该智能体可以（1）以自然语言与人类对话沟通，请求澄清或确认；或者（2）通过执行代码（即 CodeAct）完成任务，包括执行 Bash 命令、Python 代码或浏览器专用编程语言（第 2.2 节）。这一通用动作空间使该智能体（v1.5 及以上版本）能够胜任编辑文件、浏览网页、运行程序等多样化任务。

**浏览智能体（Browsing Agent）。** 我们实现了一个名为 `BrowsingAgent` 的通用网页智能体，作为网页智能体任务的简洁高效基线。该智能体设计灵感源自 WebArena [79]，但改进了观察与动作表示，且仅采用零样本提示（Zero-shot Prompting）。在每一步中，智能体向 LLM 提供任务描述、浏览动作空间说明、基于无障碍树的当前浏览器观察、历史动作以及一条带思维链（Chain-of-Thought）推理的动作预测示例；LLM 预期输出包含思维链推理及预测的下一步动作（包括结束任务并向用户汇报结果的选项）。完整提示词见附录 §J。该智能体既可扩展构建更强大的网页智能体，也可由其他智能体通过委派机制（第 2.4 节）按需调用以获得网页浏览能力。

**GPTSwarm 智能体（GPTSwarm Agent）。** `GPTSwarm` [83] 开创性地利用可优化计算图（Optimizable Graphs）构建智能体系统，通过模块化统一了各类语言智能体框架。其中每个节点代表一项独立操作，而边则定义了协作与通信路径。这种设计支持对节点和边进行自动优化，推动了多智能体系统构建方法的前沿进展。

**微智能体（Micro Agents）。** 此外，OpenDevin 支持创建专精于特定任务的**微智能体（Micro Agent）**。微智能体复用现有通用型智能体（如 `CodeActAgent`）的绝大多数底层实现，旨在降低智能体开发门槛，让社区成员能够分享在各自特定场景下行之有效的专用提示词。无需编写任何程序代码，用户只需提供智能体名称、功能描述、输入输出模式（Schema）以及可选的专用提示词（例如展示如何完成特定任务的示范样例），即可将通用智能体定向特化为特定任务专家——例如用于生成 Git 提交信息的 `CommitWriterAgent`，以及用于修正整个代码库拼写错误的 `TypoFixerAgent`。

---

## 4 评估（Evaluation）

> **表 2（Table 2）**：OpenDevin 集成的 15 项评估基准概览。

| 类别 | 基准测试（Benchmark） | 所需核心能力 |
|---|---|---|
| 软件工程（Software） | SWE-Bench [21] | 修复真实 GitHub Issue |
| 软件工程（Software） | HumanEvalFix [37] | 修复代码缺陷（Bug） |
| 软件工程（Software） | BIRD [27] | 自然语言转 SQL（Text-to-SQL） |
| 软件工程（Software） | BioCoder [58] | 生物信息学编程 |
| 软件工程（Software） | ML-Bench [57] | 机器学习编程 |
| 软件工程（Software） | Gorilla APIBench [46] | 软件 API 调用 |
| 软件工程（Software） | ToolQA [81] | 工具使用 |
| 网页浏览（Web） | WebArena [79] | 目标规划与真实网页浏览 |
| 网页浏览（Web） | MiniWoB++ [30] | 合成网页上的短轨迹交互 |
| 综合辅助（Misc. Assistance） | GAIA [34] | 工具使用、网页浏览、多模态理解 |
| 综合辅助（Misc. Assistance） | GPQA [50] | 研究生级抗搜索引擎问答 |
| 综合辅助（Misc. Assistance） | AgentBench [31] | 操作系统交互（Bash） |
| 综合辅助（Misc. Assistance） | MINT [64] | 多轮数学与编程问题求解 |
| 综合辅助（Misc. Assistance） | Entity Deduction Arena [77] | 状态追踪与战略规划 |
| 综合辅助（Misc. Assistance） | ProofWriter [55] | 演绎逻辑推理 |

为系统追踪通用数字智能体的研发进展，我们在 OpenDevin 中集成了表 2 所列的 15 项权威基准测试，涵盖软件工程、网页浏览与综合辅助三大方向。在本节中，我们将 OpenDevin 与未针对基准内容进行人工提示词工程（Prompt Engineering）的开源可复现基线展开对比。为行文简洁，本节余下部分使用 **`OD`** 作为 OpenDevin 的简称。

### 4.1 结果概览（Result Overview）

在 OpenDevin 中，我们的目标是开发能够通过软件接口与世界交互的通用数字智能体（如第 2.1 节所述的基于代码动作的交互范式）。我们认为，一名优秀的软件智能体不仅应当擅长代码编辑，还应当在网页浏览及代码库问答、在线研究等各类辅助任务上表现出色。

表 3 展示了精选的核心评测结果汇总。尽管 OpenDevin 智能体未必在每一个单项中都拔得头筹，但其设计初衷在于**通用性（Generality）**。尤为值得瞩目的是，**完全相同的 `CodeActAgent`** 在未对其系统提示词做任何针对性修改的情况下，在软件开发、网页交互与综合任务三大类基准上均取得了极具竞争力的成绩——而与之对比的基线智能体通常都是针对单一特定任务类别专门设计与调优的。

> **表 3（Table 3）**：OpenDevin 智能体精选评估结果概览（第 4 节）。各基准完整细粒度结果见表 4（软件工程）、表 5（网页浏览）与表 6（综合辅助）。

| 智能体 | 基座模型 | SWE-Bench Lite（软件 §4.2） | WebArena（网页 §4.3） | GPQA（综合 §4.4） | GAIA（综合 §4.4） |
|---|---|---|---|---|---|
| **软件工程智能体** | | | | | |
| SWE-Agent [72] | `gpt-4-1106-preview` | 18.0 | - | - | - |
| AutoCodeRover [78] | `gpt-4-0125-preview` | 19.0 | - | - | - |
| Aider [13] | `gpt-4o & claude-3-opus` | 26.3 | - | - | - |
| Moatless Tools [85] | `claude-3.5-sonnet` | 26.7 | - | - | - |
| Agentless [68] | `gpt-4o` | 27.3 | - | - | - |
| **网页浏览智能体** | | | | | |
| Lemur [70] | `Lemur-chat-70b` | - | 5.3 | - | - |
| Patel 等 [45] | 合成数据微调 72B | - | 9.4 | - | - |
| AutoWebGLM [24] | 人机混合标注微调 7B | - | 18.2 | - | - |
| Auto Eval & Refine [42] | `GPT-4 + Reflexion w/ GPT-4V` | - | 20.2 | - | - |
| WebArena Agent [79] | `gpt-4-turbo` | - | 14.4 | - | - |
| **综合辅助智能体** | | | | | |
| AutoGPT [14] | `gpt-4-turbo` | - | - | - | 13.2 |
| Few-shot + CoT [50] | `Llama-2-70b-chat` | - | - | 28.1 | - |
| Few-shot + CoT [50] | `gpt-3.5-turbo-16k` | - | - | 29.6 | - |
| Few-shot + CoT [50] | `gpt-4` | - | - | 38.8 | - |
| **OpenDevin 智能体** | | | | | |
| CodeActAgent v1.8 | `gpt-4o-mini-2024-07-18` | 6.3 | 8.3 | - | - |
| CodeActAgent v1.8 | `gpt-4o-2024-05-13` | 22.0 | 14.5 | *53.1 | - |
| CodeActAgent v1.8 | `claude-3-5-sonnet` | 26.0 | 15.3 | 52.0 | - |
| GPTSwarm v1.0 | `gpt-4o-2024-05-13` | - | - | - | 32.1 |

*(注：`*` 标注数字系由 CodeActAgent v1.5 测得。)*

### 4.2 软件工程（Software Engineering）

下文在表 4 中详细报告软件工程各专项基准测试结果。

#### 4.2.1 SWE-Bench

SWE-bench [21] 旨在评估智能体解决真实世界 GitHub Issue（如缺陷报告或功能请求）的能力。智能体与目标代码库交互，通过文件编辑与代码执行尝试修复给定的 Issue；智能体修改后的代码库随后会接受包含人类开发者针对同一 Issue 所新增测试在内的完整测试套件检验。每条测试实例附带有一段“提示文本（Hint text）”，包含解决问题的自然语言建议；本文报告的全部实验结果均**未使用**提示文本。为兼顾可及性与评测成本，我们默认在标准子集 **SWE-bench Lite** 上开展测试（注 2：按每条实例 3 美元的保守估算，运行全量 2,294 条实例需耗费约 6,900 美元）。

**结果。** 如表 4 所示，搭载 `claude-3.5-sonnet` 的最新版通用智能体 `CodeActAgent v1.8` 取得了 **26%** 的问题解决率，与其他专为软件开发打造的开源智能体相比极具竞争力。我们还测试了搭载 `gpt-4o-mini` 的 `CodeActAgent v1.8`：尽管它仅解决了 6.3%（表 4 中记为 7.0%）的问题，但其单任务成本不足其他模型的 **1%**。

> **表 4（Table 4）**：OpenDevin 软件工程基准评估详表（第 4.2 节）。

| 基准测试 / 智能体 | 基座模型 | 成功率（%） | 平均成本（美元） |
|---|---|---:|---:|
| **SWE-Bench Lite [21]（300 条实例，无提示文本）** | | | |
| SWE-Agent [72] | `gpt-4-1106-preview` | 18.0 | 1.67 |
| AutoCodeRover [78] | `gpt-4-0125-preview` | 19.0 | - |
| Aider [13] | `gpt-4o & claude-3-opus` | 26.3 | - |
| OD CodeActAgent v1.5（通用型） | `gpt-4o-2024-05-13` | 16.7 | 1.50 |
| OD CodeActAgent v1.8（通用型） | `gpt-4o-mini-2024-07-18` | 7.0 | 0.01 |
| OD CodeActAgent v1.8（通用型） | `gpt-4o-2024-05-13` | 22.0 | 1.72 |
| OD CodeActAgent v1.8（通用型） | `claude-3-5-sonnet@20240620` | 26.0 | 1.10 |
| **HumanEvalFix [37]（164 条实例）** | | | |
| 零样本提示 [37, 36, 66, 32, 11, 84] | `BLOOMZ-176B` | 16.6 | - |
| 零样本提示 | `OctoCoder-15B` | 30.4 | - |
| 零样本提示 | `DeepSeekCoder-33B-Instruct` | 47.5 | - |
| 零样本提示 | `StarCoder2-15B` | 48.6 | - |
| SWE-agent（单样本 1-shot）[72] | `gpt-4-turbo` | 87.7 | - |
| OD CodeActAgent v1.5（通用型，零样本 0-shot） | `gpt-3.5-turbo-16k-0613` | 20.1 | 0.11 |
| OD CodeActAgent v1.5（通用型，零样本 0-shot） | `gpt-4o-2024-05-13` | 79.3 | 0.14 |
| **BIRD [27]（300 条实例）** | | | |
| 零样本提示 | `CodeLlama-7B-Instruct` | 18.3 | - |
| 零样本提示 | `CodeQwen-7B-Chat` | 31.3 | - |
| OD CodeActAgent v1.5（通用型） | `gpt-4-1106-preview` | 42.7 | 0.19 |
| OD CodeActAgent v1.5（通用型） | `gpt-4o-2024-05-13` | 47.3 | 0.11 |
| **ML-Bench [57]（68 条实例）** | | | |
| 零样本提示 + BM25 | `gpt-3.5-turbo` | 11.0 | - |
| 零样本提示 + BM25 | `gpt-4-1106-preview` | 22.1 | - |
| 零样本提示 + BM25 | `gpt-4o-2024-05-13` | 26.2 | - |
| SWE-Agent [72] | `gpt-4-1106-preview` | 42.6 | 1.91 |
| Aider [13] | `gpt-4o` | 64.4 | - |
| OD CodeActAgent v1.5（通用型） | `gpt-4o-2024-05-13` | 76.5 | 0.25 |
| OD CodeActAgent v1.5（通用型） | `gpt-4-1106-preview` | 58.8 | 1.22 |
| OD CodeActAgent v1.5（通用型） | `gpt-3.5-turbo-16k-0613` | 13.2 | 0.12 |
| **BioCoder（Python）[57]（157 条实例）** | | | |
| 零样本提示 | `gpt-3.5-turbo` | 11.0 | - |
| 零样本提示 | `gpt-4-1106-preview` | 12.7 | - |
| OD CodeActAgent v1.5（通用型） | `gpt-4o-2024-05-13` | 27.5 | 0.13 |
| **BioCoder（Java）[57]（50 条实例）** | | | |
| 零样本提示 | `gpt-3.5-turbo` | 4.1 | - |
| 零样本提示 | `gpt-4-1106-preview` | 6.4 | - |
| OD CodeActAgent v1.5（通用型） | `gpt-4o-2024-05-13` | 44.0 | 0.11 |
| **Gorilla APIBench [46]（1,775 条实例）** | | | |
| 零样本提示 [62, 2, 41, 39] | `claude-v1` | 8.7 | - |
| 零样本提示 | `gpt-4-0314` | 21.2 | - |
| 零样本提示 | `gpt-3.5-turbo-0301` | 29.7 | - |
| Gorilla（API 调用专精微调，零样本）[46, 62] | `llama-7b` | 75.0 | - |
| OD CodeActAgent v1.5（通用型） | `gpt-3.5-turbo-0125` | 21.6 | 0.002 |
| OD CodeActAgent v1.5（通用型） | `gpt-4o-2024-05-13` | 36.4 | 0.04 |
| **ToolQA [81]（800 条实例）** | | | |
| 零样本提示 [39, 23, 65, 33] | `ChatGPT + CoT` | 5.1 | - |
| 零样本提示 | `ChatGPT` | 5.6 | - |
| 零样本提示 | `Chameleon` | 10.6 | - |
| ReAct（零样本）[73, 39] | `gpt-3.5-turbo` | 36.8 | - |
| ReAct（零样本） | `gpt-3` | 43.1 | - |
| OD CodeActAgent v1.5（通用型） | `gpt-3.5-turbo-0125` | 2.3 | 0.03 |
| OD CodeActAgent v1.5（通用型） | `gpt-4o-2024-05-13` | 47.2 | 0.91 |

#### 4.2.2 HumanEvalFix

HumanEvalFix [37] 要求智能体借助提供的测试用例修复给定函数中的缺陷，所有缺陷均被构造为至少导致一个测试用例失败。我们聚焦该基准的 Python 子集，允许模型结合测试执行反馈经过多轮自调试（Self-debug）解决问题。遵循 Muennighoff 等 [37] 的设定，采用 `pass@k` [8] 指标进行评估。

**结果。** 如表 4 所示，OpenDevin `CodeActAgent` 成功修复了 Python 子集中 **79.3%** 的缺陷，大幅领先于所有非智能体（Non-agentic）方法，接近 `StarCoder2-15B` [32, 28] 表现的两倍。虽然 SWE-Agent 达到了 87.7%，但 Yang 等 [72] 在测试中向模型提供了一条从测试集成功修复缺陷的完整示范轨迹（即“1-shot”），而我们对 OpenDevin 的评测采用完全**零样本（0-shot）**设定。鉴于 HumanEvalFix 由人工编写且所有缺陷均经过严格验证，在此基准上冲击 100% 修复率完全可行，我们将在 OpenDevin 的后续迭代中持续推进。

#### 4.2.3 ML-Bench

ML-Bench [57] 评估智能体在 18 个真实 GitHub 代码库上解决机器学习任务的能力。该基准涵盖 169 项多样化机器学习问题共 9,641 条任务，要求智能体依据用户指令生成 Bash 脚本或 Python 代码。在沙箱环境中，智能体可迭代执行命令并接收反馈，逐步理解代码库上下文并满足用户需求。遵循原论文设定，我们在 ML-Bench 的四分之一子集（Quarter Subset）上执行评测。

**结果。** 如表 4 所示，搭载 `GPT-4o` 的 OpenDevin 智能体在 ML-Bench 上取得了 **76.47%** 的最高成功率，显著超越 SWE-Agent（42.64%）。更换较弱模型时性能相应下滑。这些结果表明 OpenDevin 智能体在复杂机器学习工程任务中具有优异效能；同时我们观察到，相较于 ML-LLM-Bench 设定下的非智能体方法 [57]，智能体在减少幻觉与语法错误方面展现出显著优势。

#### 4.2.4 Gorilla APIBench

Gorilla APIBench [46] 评估智能体的 API 使用能力，涵盖 TorchHub、TensorHub 与 HuggingFace 三大生态任务。评测时，系统向模型提出与 API 用法相关的问题（例如“找出一个能够将录音中的口语转换为文本的 API”），并依据模型给出的 API 调用是否属于正确领域判定正误。

**结果。** 如表 4 所示，搭载 `GPT-4o` 的 OpenDevin 取得 **36.4%** 的成功率，优于所有未针对 API 调用做专门微调的基线。尽管 Gorilla 在 APIBench 上取得更高分数，但 Patil 等 [46] 是针对 API 调用对该模型开展了专项微调。

#### 4.2.5 ToolQA

ToolQA [81] 评估智能体调用外部工具的能力，涵盖航班状态、咖啡价格、Yelp 数据与 Airbnb 数据等主题，要求协调使用文本工具、数据库工具、数学工具、图工具、代码工具与系统工具等。该基准分为“简单（Easy）”与“困难（Hard）”两个级别：简单题侧重单工具使用，困难题强调复杂推理。本次评估采用简单子集以检验基础工具调用能力。

**结果。** 与全部基线相比，搭载 `GPT-4o` 的 OpenDevin 取得最高表现。我们注意到智能体在 CSV 与数据库工具使用相关任务上表现更佳，而在数学与计算器工具使用方面仍有待改进。

#### 4.2.6 BioCoder

BioCoder [58] 是一个仓库级（Repository-level）代码生成基准，评估智能体在生物信息学相关任务上的表现，重点考察其检索并准确利用跨文件上下文的能力。原始提示词中附带有相关代码上下文；但在本研究中，我们刻意移除了这些预置上下文，以专门检验 OpenDevin 在多轮交互中自主完成上下文检索、自调试与推理的能力。BioCoder 包含 157 个 Python 函数与 50 个 Java 函数，分别面向蛋白质组学、基因组学等生物信息细分领域，任务形式是在目标代码片段被遮蔽（Masked）的真实代码库中补全实现。

**结果。** 表 4 显示，搭载 `GPT-4o` 的 OpenDevin 在 Java 子集上取得 **44.0%** 的成功率，全面超越所有基于提示词的非智能体基线（单独使用 GPT-4 仅达到 6.4%）。对于未集成仓库级检索手段的非智能体方法而言，BioCoder 极具挑战性——它们无法获取全局变量与函数声明等关键的仓库级信息。

#### 4.2.7 BIRD

BIRD [27] 是一个面向大规模真实数据库环境的文本转 SQL（Text-to-SQL，即把自然语言翻译为可执行 SQL）基准。我们从开发集中抽取 300 条样本集成至 OpenDevin，并以执行准确率（Execution Accuracy）进行评测。此外，我们将设定拓展为允许智能体通过多轮交互逐步收敛至最终 SQL 查询，使其能够通过观察 SQL 执行结果来修正历史查询错误。

**结果。** 如表 4 所示，搭载 `GPT-4o` 的 OpenDevin 在 BIRD 子集上取得了 **47.3%** 的执行准确率，充分展现了 OpenDevin 作为 SQL 智能体的潜力。该结果优于直接提示代码大模型的方法，如 `CodeLlama-7B-Instruct`（18.3%）与 `CodeQwen-7B-Chat` [3]（31.3%）。

### 4.3 网页浏览（Web Browsing）

> **表 5（Table 5）**：OpenDevin 网页浏览基准评估详表（第 4.3 节）。

| 基准测试 / 智能体 | 基座模型 | 成功率（%） | 平均成本（美元） |
|---|---|---:|---:|
| **WebArena [79]（812 条实例）** | | | |
| Lemur [70] | `Lemur-chat-70b` | 5.3 | - |
| Patel 等 [45] | 基于自改进合成数据训练的 72B 模型 | 9.4 | - |
| AutoWebGLM [24] | 基于人机混合标注训练的 7B 模型 | 18.2 | - |
| Auto Eval & Refine [42] | `GPT-4 + Reflexion w/ GPT-4V` 奖励模型 | 20.2 | - |
| WebArena Agent [79] | `Llama3-chat-8b` | 3.3 | - |
| WebArena Agent [79] | `Llama3-chat-70b` | 7.0 | - |
| WebArena Agent [79] | `gpt-3.5-turbo` | 6.2 | - |
| WebArena Agent [79] | `gpt-4-turbo` | 14.4 | - |
| OD BrowsingAgent v1.0 | `gpt-3.5-turbo-0125` | 5.2 | 0.02 |
| OD BrowsingAgent v1.0 | `gpt-4o-mini-2024-07-18` | 8.5 | 0.01 |
| OD BrowsingAgent v1.0 | `gpt-4o-2024-05-13` | 14.8 | 0.15 |
| OD BrowsingAgent v1.0 | `claude-3-5-sonnet-20240620` | 15.5 | 0.10 |
| OD CodeActAgent v1.8（通用型，委派给 BrowsingAgent v1.0） | `gpt-4o-mini-2024-07-18` | 8.3 | - |
| OD CodeActAgent v1.8（通用型，委派给 BrowsingAgent v1.0） | `gpt-4o-2024-05-13` | 14.5 | - |
| OD CodeActAgent v1.8（通用型，委派给 BrowsingAgent v1.0） | `claude-3-5-sonnet-20240620` | 15.3 | - |
| **MiniWoB++ [30]（125 个环境）** | | | |
| Workflow Guided Exploration [30] | 基于环境探索训练的专精模型 | 34.6 | - |
| CC-NET [18] | 基于强化学习与人类行为克隆训练的专精模型 | 91.1 | - |
| OD BrowsingAgent v1.0 | `gpt-3.5-turbo-0125` | 27.2 | 0.01 |
| OD BrowsingAgent v1.0 | `gpt-4o-2024-05-13` | 40.8 | 0.05 |
| OD CodeActAgent v1.8（通用型，委派给 BrowsingAgent v1.0） | `gpt-4o-2024-05-13` | 39.8 | - |

我们在表 5 中报告网页浏览基准测试的详细评估结果。

#### 4.3.1 WebArena

WebArena [79] 是一个可自托管的、基于执行的网页智能体基准，允许智能体自由选择路径完成给定任务。WebArena 包含 812 条人工策展的任务指令，横跨电商购物、论坛、开发者平台与内容管理系统等真实领域。每项任务均配有手写测试用例，通过比对网页元素状态与参考状态或核查智能体返回的文本答案来验证成功与否。

**结果。** 从表 5 可见，我们的 `BrowsingAgent` 在采用领域通用提示技术的 LLM 智能体中取得了极具竞争力的表现。部分基准领先方案（如 AutoWebGLM）需要针对 WebArena 任务域进行大量人工定制调优。这鲜明体现了通用型智能体与领域定制专精型网页智能体之间的性能权衡，而我们选择在 OpenDevin 中打造更加通用的浏览智能体作为基础积木。

#### 4.3.2 MiniWoB

MiniWoB++ [30] 是一个内置奖励函数的交互式网页基准，任务合成初始化于 125 个极简网页界面之上。与 WebArena 不同，其任务更简单、页面无需跳转、所需步数更少，且提供底层的分步任务指引。需注意的是，其中部分环境依赖视觉理解能力方能顺利解决，既往许多研究仅选取其中子集进行评测 [22, 29, 53]；而我们在**全量 125 个环境**上报告性能，且仅对比同样在全量集合上评测的基线。

**结果。** 从表 5 可见，通用型的 `BrowsingAgent` 无需针对该环境做任何适配微调，即可完成近半数任务。然而，鉴于 MiniWoB++ 具有高度合成化的特性，专门针对这些环境通过强化学习和/或人类行为克隆（Behavior Cloning）训练的专精智能体已几乎将性能刷至饱和。这一对比凸显出通用智能体与专精智能体之间比在更通用的 WebArena 基准上更为显著的权衡关系。

### 4.4 综合辅助任务（Miscellaneous Assistance）

综合辅助类基准的结果汇总于表 6，具体分项如下：

#### 4.4.1 GAIA

GAIA [34] 评估智能体的通用问题求解技能，涵盖多种真实世界场景，综合考察推理、多模态理解、网页浏览与编程等能力。GAIA 由跨越三个难度等级的 466 项精选任务组成。传统上搭建 GAIA 评测环境颇为棘手，因为需要把各种异构工具复杂地整合进智能体；而 OpenDevin 的基础设施（如第 2.2 节运行时、第 2.3 节工具库）极大简化了集成流程。

**结果。** 在实验中，我们在 GAIA（Level-1 验证集）上取得了 **32.1%** 的得分，较原始 AutoGPT [14] 实现大幅跃升。GAIA 对多模态输入与网页导航技能尤为敏感，随着 OpenDevin 基础设施的持续完善，预期得分还将进一步攀升。

#### 4.4.2 GPQA

GPQA [50] 评估智能体在攻克高难度研究生水平科学问题时协调使用工具的能力，包含 448 道生物学、物理学与化学领域的精选高难度单项选择题。由于大语言模型往往难以完成精确数值计算，且许多问题涉及模型参数化知识库之外的信息，调用工具（如 Python）与网页搜索往往能有效辅助作答。

**结果。** 详细结果见表 6（及其他子集的附录 §F 表 7）。我们观察到，OpenDevin 对多样化工具（如用于精密计算的 Python）与网页搜索（用于检索相关事实）的无缝集成使智能体能够更有效地解决复杂多步难题，在 GPQA 的 Main 与 Diamond 子集上分别超越此前最先进水平 **9.6%** 与 **12.3%** [50]。

> **表 6（Table 6）**：OpenDevin 综合辅助任务基准评估详表（第 4.4 节）。

| 基准测试 / 智能体 | 基座模型 | 成功率（%） | 平均成本（美元） |
|---|---|---:|---:|
| **GAIA [34]（L1 验证集，53 条实例）** | | | |
| AutoGPT [14] | `gpt-4-turbo` | 13.2 | - |
| OD GPTSwarm v1.0 | `gpt-4-0125-preview` | 30.2 | 0.110 |
| OD GPTSwarm v1.0 | `gpt-4o-2024-05-13` | 32.1 | 0.050 |
| **GPQA [50]（Diamond 子集，198 条实例；其他子集参见 §F 表 7）** | | | |
| 人类 [50] | 领域专家 | 81.3 | - |
| 人类 [50] | 非专家 | 21.9 | - |
| Few-shot + CoT [50] | `Llama-2-70b-chat` | 28.1 | - |
| Few-shot + CoT [50] | `gpt-3.5-turbo-16k` | 29.6 | - |
| Few-shot + CoT [50] | `gpt-4` | 38.8 | - |
| OD CodeActAgent v1.5 | `gpt-3.5-turbo-16k` | 27.9 | 0.012 |
| OD CodeActAgent v1.5 | `gpt-4 (azure:2024-02-15-preview)` | 51.8 | 0.501 |
| OD CodeActAgent v1.5 | `gpt-4o-2024-05-13` | 53.1 | 0.054 |
| OD CodeActAgent v1.8 | `claude-3-5-sonnet-20240620` | 52.0 | 0.065 |
| **AgentBench [31]（操作系统 Bash 子集，144 条实例）** | | | |
| AgentBench 基线智能体 [31] | `gpt-4` | 42.4 | - |
| AgentBench 基线智能体 [31] | `gpt-3.5-turbo` | 32.6 | - |
| OD CodeActAgent v1.5（通用型） | `gpt-4o-2024-05-13` | 57.6 | 0.085 |
| OD CodeActAgent v1.5（通用型） | `gpt-3.5-turbo-0125` | 11.8 | 0.006 |
| **MINT [64]：数学子集（225 条实例）** | | | |
| MINT 基线智能体 | `gpt-4-0613` | 65.8 | - |
| OD CodeActAgent v1.5（通用型） | `gpt-4o-2024-05-13` | 77.3 | 0.070 |
| OD CodeActAgent v1.5（通用型） | `gpt-3.5-turbo-16k-0613` | 33.8 | 0.048 |
| **MINT [64]：编程子集（136 条实例）** | | | |
| MINT 基线智能体 | `gpt-4-0613` | 59.6 | - |
| OD CodeActAgent v1.5（通用型） | `gpt-4o-2024-05-13` | 50.0 | 0.087 |
| OD CodeActAgent v1.5（通用型） | `gpt-3.5-turbo-16k-0613` | 5.2 | 0.030 |
| **ProofWriter [55]（600 条实例）** | | | |
| Few-shot + CoT [43] | `gpt4` | 68.1 | - |
| Logic-LM [43] | `gpt4 + 符号求解器` | 79.6 | - |
| OD CodeActAgent v1.5（通用型） | `gpt-4o-2024-05-13` | 78.8 | - |
| **Entity Deduction Arena [77]（200 条实例）** | | | |
| 人类 | - | 21.0 | - |
| 零样本提示 [77] | `gpt-4-0314` | 40.0 | - |
| 零样本提示 [77] | `gpt-3.5-turbo-0613` | 27.0 | - |
| OD CodeActAgent v1.5（通用型） | `gpt-4o-2024-05-13` | 38.0 | - |
| OD CodeActAgent v1.5（通用型） | `gpt-3.5-turbo-16k-0613` | 24.0 | - |

#### 4.4.3 AgentBench

AgentBench [31] 在多轮开放式生成设定下评估智能体的推理与决策能力。我们选取了与代码操作紧密相关的操作系统（OS）子集（共 144 项任务）。OpenDevin 智能体通过 Bash 命令在多轮交互中直接操作特定任务对应的操作系统，将环境交互与推理相结合以自动化完成任务。

**结果。** 在实验中（表 6），搭载 `gpt-4o` 的 OpenDevin `CodeActAgent v1.5` 在 AgentBench 上取得 **57.6%** 的成绩，超越了原论文中基于 `gpt-4` 的基线得分（42.4%）。耐人寻味的是，当换用 `gpt-3.5-turbo` 等较弱模型时，OpenDevin 智能体的表现普遍低于原始基线智能体。这一发现表明，像 OpenDevin 中实现的这类通用型智能体，需要基座模型具备一定的最低能力门槛——尤其是指令遵循能力——方能有效运转。

#### 4.4.4 MINT

MINT [64] 是一个旨在评估智能体通过多轮交互使用工具并吸收由 GPT-4 模拟的自然语言反馈以攻克高难度任务的基准。我们沿用 Eurus [76] 所用的编程与数学子集进行评估，遵循原论文设定，允许智能体至多交互 5 轮并拥有 2 次提交解答的机会。

**结果。** 如表 6 所示，OpenDevin 智能体取得了与原基准默认智能体相当的水平，并在数学子集上实现了显著提升（77.3% vs. 65.8%）。

#### 4.4.5 ProofWriter

ProofWriter [55] 是一个用于评估 LLM 演绎逻辑推理能力的合成数据集。与 Logic-LM [43] 保持一致，我们聚焦最具挑战性的子集——包含 600 条需要 5 跳（5-hop）推理的实例。为将语义解析潜在误差的影响降至最低，我们直接采用了 Logic-LM 提供的逻辑形式。

**结果。** 如表 6 所示，OpenDevin 智能体调用符号求解器求解任务，取得了与最先进神经符号（Neuro-symbolic）模型（即 Logic-LM）[43] 旗鼓相当的成绩（78.8% vs. 79.6%）。

#### 4.4.6 Entity Deduction Arena

Entity Deduction Arena（EDA）[77] 评估智能体通过策略性提问推断未知实体的能力，机制类似于“20 个问题”猜物游戏。该基准检验智能体在多轮对话中的状态追踪、战略规划与归纳推理能力。我们在“事物（Things）”与“名人（Celebrities）”两个子数据集（各含 100 条实例）上开展评估，并报告两者的平均成功率。

**结果。** 表 6 显示，`CodeActAgent` 取得了与原论文报告结果相近的性能表现 [77]。

---

## 5 结论（Conclusion）

本文推出了 **OpenDevin**，一个由社区驱动的开放平台，使开发者能够构建通过软件接口与世界交互的 AI 智能体。通过提供强大的事件流交互机制、安全沙箱化的运行环境、不可或缺的智能体技能库、多智能体协作委派能力以及覆盖广泛的评估框架，OpenDevin 显著加速了能动式 AI 系统（Agentic AI Systems）的研究创新与真实世界应用落地。尽管在构建安全可靠的智能体方面仍存在诸多挑战（附录 §A），但我们对充满活力的开源社区深感振奋，并热切期待 OpenDevin 的持续演进。

---

## 致谢（Acknowledgments）

我们衷心感谢所有促成 OpenDevin 诞生的社区贡献者。已有超过 160 位贡献者完成了逾 1,300 次提交（注 3：完整贡献者名录见 `https://github.com/OpenDevin/OpenDevin/graphs/contributors`），充分彰显了协同开源开发的强大力量。同时，我们由衷感谢所有在讨论中建言献策、提出 Issue、建议改进方案以及贡献代码或文档的每一位社区成员（注 4：包括在 `https://github.com/OpenDevin/OpenDevin/stargazers` 支持我们的众多星标关注者）。
