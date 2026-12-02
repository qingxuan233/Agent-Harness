> 原文存档：[英文原件](../../originals/eng-anth-long.md) ｜ 归档性质：完整学术汉化全文（供人类深度学习参考）

# 面向长周期运行智能体的高效驾驭框架（Effective Harnesses for Long-Running Agents）

> 原题：Effective harnesses for long-running agents

随着 AI 智能体能力日益增强，开发者越来越频繁地要求它们承担耗时数小时甚至数天的复杂任务。然而，如何让智能体在跨越多个上下文窗口的运行过程中持续取得稳定推进，至今仍是一个开放性难题。

长周期运行智能体（Long-running Agents）的核心挑战在于，它们必须在离散的会话（Sessions）中工作，而每一个新会话开启时，都对先前发生过的一切毫无记忆。不妨想象一个由工程师轮班接力的软件项目：每一位新接班的工程师到岗时，都完全不记得上一班发生过什么。由于上下文窗口容量有限，且大多数复杂项目无法在单个窗口内完成，智能体亟需一种机制来跨越编码会话之间的记忆鸿沟。

我们为此开发了一套双重方案，使 Claude Agent SDK 能够跨越多个上下文窗口高效运转：在首次运行时由一个**初始化智能体（Initializer Agent）**搭建基础环境，随后由一个**编码智能体（Coding Agent）**负责在每次会话中实现增量推进，同时为下一轮会话留下清晰、结构化的工件。你可以在配套的快速入门（Quickstart）中找到相关代码示例。

---

## 长周期运行智能体的核心问题

Claude Agent SDK 是一个强大、通用的智能体驾驭框架（Agent Harness），擅长编程以及其他需要模型调用工具以采集上下文、规划并执行的任务。它内置了诸如上下文压缩（Compaction）之类的上下文管理能力，使智能体能够在不耗尽上下文窗口的情况下持续工作。从理论上讲，有了这套机制，智能体应当能够无限期地持续产出有效成果。

然而，仅有上下文压缩并不足够。即便是在 Claude Agent SDK 上以循环方式跨越多轮上下文窗口运行如 Opus 4.5 这类前沿编程模型，若只给出一个高层次提示词（例如“构建一个 claude.ai 的克隆版”），开箱即用的效果仍远不足以交付生产级 Web 应用。

Claude 的失效主要表现为两种典型模式。第一，智能体倾向于试图一次性做完所有事——本质上就是试图**一次性贪多写完（One-shot）**整个应用。这往往导致模型在实现半途耗尽上下文，给下一轮会话留下一个只实现了一半且毫无文档记录的功能。接手的智能体不得不猜测此前发生了什么，并花费大量时间试图让基础应用重新跑起来。即使启用了上下文压缩，这个问题依然会发生，因为压缩并不总能向下一任智能体传递足够清晰准确的指令。

第二种失效模式往往出现在项目的中后期：在部分功能已经建成之后，后续启动的智能体实例环顾四周，看到已经有了一定进展，便过早宣布整个任务已经大功告成。

这一现象将问题拆解为两个部分。首先，我们需要搭建一个初始环境，为给定提示词所需的全部功能奠定基础，引导智能体一步一步、逐个功能地推进开发。其次，我们应当提示每个智能体在朝目标迈出增量步伐的同时，于会话结束时将环境维持在**可合入干净态（Clean State）**。所谓“干净态”，是指达到适合合入主分支（main branch）水准的代码状态：不存在重大 Bug、代码整洁且文档完备，总体而言，任何开发者都可以直接在此基础上着手新功能开发，而无需先清理一团与当前任务无关的烂摊子。

在内部实验过程中，我们通过一套两部分组成的方案解决了上述问题：

- **初始化智能体（Initializer agent）**：首个智能体会话使用专门的提示词，要求模型搭建初始环境：包括一个 `init.sh` 脚本、一份记录智能体历史操作日志的 `claude-progress.txt` 文件，以及一个展示初始新增文件的初始 Git 提交（Git commit）。
- **编码智能体（Coding agent）**：此后每一次会话均要求模型仅做出增量推进，并在结束后留下结构化更新 [1]。

这里的洞见关键在于：找到一种方式，使智能体在以全新上下文窗口启动时能够快速理解当前工作状态——这正是通过将 `claude-progress.txt` 文件与 Git 历史记录相结合来实现的。这些实践的灵感，正来源于优秀软件工程师的日常工程习惯。

---

## 环境管理（Environment management）

在更新版的 Claude 4 提示词指南中，我们分享了多上下文窗口工作流的部分最佳实践，其中包括“为首个上下文窗口使用不同提示词”的驾驭框架结构。这个“不同的提示词”要求初始化智能体为后续所有编码智能体配置好高效工作所需的全部上下文环境。下文将深入剖析这一环境中的几项核心组件。

### 功能清单（Feature list）

为解决智能体一次性贪多失效或过早认定项目完工的问题，我们提示初始化智能体根据用户的初始需求提示词，扩写生成一份全面详尽的功能需求清单文件。在 claude.ai 克隆版示例中，这意味着超过 200 项具体功能，例如“用户可以打开新对话、输入查询、按回车键并看到 AI 回复”。所有这些功能在初始状态下均被标记为“未通过（failing）”，从而为后续编码智能体清晰勾勒出完整功能全貌。

```json
{
    "category": "functional",
    "description": "New chat button creates a fresh conversation",
    "steps": [
      "Navigate to main interface",
      "Click the 'New Chat' button",
      "Verify a new conversation is created",
      "Check that chat area shows welcome state",
      "Verify conversation appears in sidebar"
    ],
    "passes": false
  }
```

我们明确提示编码智能体在编辑该文件时**只能修改 `passes` 字段的状态**，并使用措辞强硬的约束指令，例如“严禁删除或修改测试用例，因为这可能导致功能缺失或隐藏缺陷”。经过多轮实验后，我们最终决定采用 JSON 格式承载该清单——与 Markdown 文件相比，模型更不易误改或意外覆写 JSON 文件。

### 增量推进（Incremental progress）

有了上述初始环境脚手架后，下一轮及后续的编码智能体便会被要求**每次只专注于一个功能**。实践证明，这种增量式方法对于遏制智能体“贪多求快、试图一步到位”的倾向至关重要。

在转向增量开发的同时，确保模型在每次代码变更后将环境留在干净状态依然不可或缺。在实验中，我们发现诱导这一行为的最佳方式是：要求模型将进度提交至 Git 并附带清晰的提交信息（Commit Message），同时在进度文件中写明本次进展摘要。这使模型能够利用 Git 回滚错误的代码修改，将代码库恢复至可正常工作的状态。

这些做法还显著提升了整体效率——后继智能体再也不必去猜前面发生了什么，也不必浪费时间只为让基础应用重新恢复运行。

### 测试验证（Testing）

我们观察到的最后一种主要失效模式，是 Claude 倾向于在未经充分测试的情况下就把某项功能标记为已完成。在缺少显式提示约束时，Claude 往往只满足于修改代码，甚至只运行一下单元测试或对开发服务器发几个 `curl` 请求，却未能察觉该功能在端到端（End-to-end）层面根本无法正常工作。

在构建 Web 应用的场景下，一旦我们显式提示 Claude 使用浏览器自动化工具、像真实人类用户那样执行完整测试，它通常就能很好地完成端到端功能验证。

*[图注：Claude 在测试 claude.ai 克隆版时，通过 Puppeteer MCP 服务器截取的屏幕截图。]*

为 Claude 提供此类测试工具带来了性能上的飞跃——智能体借此发现了仅靠阅读代码本身难以察觉的真实缺陷。

当然，一些局限依然存在，例如 Claude 的视觉能力局限以及浏览器自动化工具自身的限制，使得并非所有类型的 Bug 都能被轻易发现。举例来说，Claude 无法透过 Puppeteer MCP 看到浏览器原生 `alert` 弹窗，因此依赖此类原生弹窗的功能往往更容易残留缺陷。

---

## 快速进入状态（Getting up to speed）

在上述机制就位后，每个编码智能体在启动时都会被提示按序执行一组“摸清现状”的起步动作——其中有些步骤看似基础，却极其实用：

- 运行 `pwd` 查看当前所在工作目录。你只能在该目录内编辑文件。
- 读取 Git 日志与进度文件，快速掌握近期完成了哪些工作。
- 读取功能清单文件，挑选优先级最高且尚未完成的单一功能作为本次开发目标。

这种做法在每次会话伊始都能为 Claude 节省大量 Token，使其不必反复摸索“如何测试代码”。此外，让初始化智能体编写一个能够启动开发服务器的 `init.sh` 脚本，并要求编码智能体在实现任何新功能之前先跑通一遍基础端到端测试，同样大有裨益。

在 claude.ai 克隆版案例中，这意味着智能体总是先启动本地开发服务器，再借助 Puppeteer MCP 打开一个新对话、发送一条消息并确认收到回复。这确保了 Claude 能够第一时间察觉应用是否被前任留在损坏状态，并立即修复既有 Bug；倘若智能体不经检查就直接开始实现新功能，往往只会让问题雪上加霜。

综上，一个典型会话的开场通常呈现为如下助手消息序列：

```text
[Assistant] I'll start by getting my bearings and understanding the current state of the project.
[Tool Use] <bash - pwd>
[Tool Use] <read - claude-progress.txt>
[Tool Use] <read - feature_list.json>
[Assistant] Let me check the git log to see recent work.
[Tool Use] <bash - git log --oneline -20>
[Assistant] Now let me check if there's an init.sh script to restart the servers.
<Starts the development server>
[Assistant] Excellent! Now let me navigate to the application and verify that some fundamental features are still working.
<Tests basic functionality>
[Assistant] Based on my verification testing, I can see that the fundamental functionality is working well. The core chat features, theme switching, conversation loading, and error handling are all functioning correctly. Now let me review the tests.json file more comprehensively to understand what needs to be implemented next.
<Starts work on a new feature>
```

---

## 智能体失效模式与解决方案

| 问题（Problem） | 初始化智能体行为（Initializer Agent Behavior） | 编码智能体行为（Coding Agent Behavior） |
|---|---|---|
| Claude 过早宣布整个项目完成。 | 建立功能清单文件：依据输入规格说明书，生成包含端到端功能描述的结构化 JSON 文件。 | 会话开始时读取功能清单文件，仅挑选其中一项功能开始开发。 |
| Claude 将环境留在存在 Bug 或进度未文档化的状态。 | 创建初始 Git 仓库并编写初始进度笔记文件。 | 会话开始时读取进度笔记与 Git 提交日志，并在开发服务器上运行基础测试以捕获未记录的 Bug；会话结束时撰写 Git 提交并更新进度笔记。 |
| Claude 过早将单项功能标记为完成。 | 建立功能清单文件。 | 对所有功能进行自验证；仅在经过审慎测试确认后，才将功能标记为“通过（passing）”。 |
| Claude 不得不花时间摸索如何运行应用。 | 编写能够启动开发服务器的 `init.sh` 脚本。 | 会话开始时读取并执行 `init.sh`。 |

*[表注：长周期运行 AI 智能体中四种常见失效模式及其解决方案汇总。]*

---

## 未来工作（Future work）

本研究展示了一套旨在使模型跨越多个上下文窗口实现增量推进的长周期运行智能体驾驭框架方案，但仍有诸多开放问题值得探索。

最值得关注的一点是：目前尚不明确究竟是单一的通用编程智能体在跨上下文任务中表现最佳，还是通过多智能体架构能够取得更优效果。从直觉上看，在软件开发生命周期的各个子任务中引入专门化的智能体——例如专门的测试智能体、质量保证（QA）智能体或代码清理智能体——似乎有望带来更佳的局部表现。

此外，本次演示主要针对全栈 Web 应用开发进行了优化。未来的一个重要方向是将这些经验泛化至其他领域。这些做法中的部分乃至全部经验，很可能同样适用于科学研究、金融建模等需要长周期运行的智能体任务场景。

---

## 脚注

- [1] 在本文中我们将二者称为“不同的智能体”，仅是因为它们拥有不同的初始用户提示词；除此之外，它们的系统提示词、工具集以及整体智能体驾驭框架完全一致。

---

## 致谢

本文由 Justin Young 撰写。特别感谢 David Hershey、Prithvi Rajasakeran、Jeremy Hadfield、Naia Bouscal、Michael Tingley、Jesse Mu、Jake Eaton、Marius Buleandara、Maggie Vo、Pedram Navid、Nadine Yasser 与 Alex Notov 对本研究的贡献。

这项工作凝聚了 Anthropic 多个团队的集体努力，正是这些团队使 Claude 得以安全地胜任长周期自主软件工程任务，尤其是 Code RL 团队与 Claude Code 团队。欢迎有志于此的候选人前往 `anthropic.com/careers` 申请加入。
