# 12 要素智能体（12-Factor Agents）：构建可靠大语言模型应用的工程原则

> 原文存档：[英文原件](../../originals/spec-12f-readme.md) ｜ 归档性质：完整汉化规范全文（供人类深度学习参考）

本指南秉持 [12 Factor Apps](https://12factor.net/) 的精神编写。本项目的源码公开于 `https://github.com/humanlayer/12-factor-agents`，欢迎反馈与贡献，让我们共同探索这一工程实践！

> **延伸指引**
> - 错过 AI Engineer World's Fair 大会演讲？可[在此观看演讲视频](https://www.youtube.com/watch?v=8kMaTybvDUw)。
> - 正在寻找上下文工程（Context Engineering）实践？可[直接跳转至第 3 要素](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-03-own-your-context-window.md)。
> - 希望为 `npx/uvx create-12-factor-agent` 做贡献？请查看[讨论区议题](https://github.com/humanlayer/12-factor-agents/discussions/61)。

你好，我是 Dex。我在 [AI 智能体](https://theouterloop.substack.com)领域持续[折腾探索](https://youtu.be/8bIHcttkOTE)已有[一段时间](https://humanlayer.dev)。

**我几乎试用过市面上所有的智能体框架**——从开箱即用的 CrewAI / LangChain，到标榜「极简主义」的 smolagents，再到自称「生产级」的 LangGraph、Griptape 等。

**我也与众多顶尖创始人深入交流过**（包括 YC 体系内外），他们都在用 AI 构建令人惊叹的产品。其中绝大多数人选择自研技术栈；在面向真实客户的生产级智能体中，我很少看到主流框架的身影。

**令我惊讶的发现是**：市面上绝大多数自称「AI 智能体」的产品，其实并没有那么「智能体化（agentic）」。它们中的大部分主体仍是确定性代码，只是在恰当的节点点缀了大语言模型（LLM）调用步骤，从而创造出真正神奇的产品体验。

真正好用的智能体，并不遵循[「给你一段提示词、给你一袋子工具、不断循环直到达成目标」](https://www.anthropic.com/engineering/building-effective-agents#agents)那种粗糙模式。相反，它们本质上依然主要是由传统软件工程构成的。

因此，我试图回答这样一个核心问题：

> ### **我们应当遵循哪些工程原则，才能构建出真正足够可靠、可以交付给生产环境客户使用的 LLM 驱动软件？**

欢迎来到「12 要素智能体」。正如自 Daley 时代以来历任芝加哥市长在各大机场贴出的标语那样：我们很高兴你的到来。

*特别感谢 [@iantbutler01](https://github.com/iantbutler01)、[@tnm](https://github.com/tnm)、[@hellovai](https://www.github.com/hellovai)、[@stantonk](https://github.com/stantonk)、[@balanceiskey](https://github.com/balanceiskey)、[@AdjectiveAllison](https://github.com/AdjectiveAllison)、[@pfbyjy](https://github.com/pfbyjy)、[@a-churchill](https://github.com/a-churchill) 以及旧金山 MLOps 社区对本指南早期版本提供的宝贵反馈。*

## 速览：十二项核心要素

即便大语言模型的能力[持续呈指数级增强](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-10-small-focused-agents.md#what-if-llms-get-smarter)，依然存在一组核心工程技术，能够让 LLM 驱动的软件更可靠、更具可扩展性且更易于维护。

- [我们如何走到这一步：软件简史](https://github.com/humanlayer/12-factor-agents/blob/main/content/brief-history-of-software.md)
- [要素 1：从自然语言到工具调用（Natural Language to Tool Calls）](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-01-natural-language-to-tool-calls.md)
- [要素 2：掌控你的提示词（Own your prompts）](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-02-own-your-prompts.md)
- [要素 3：掌控你的上下文窗口（Own your context window）](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-03-own-your-context-window.md)
- [要素 4：工具本质上只是结构化输出（Tools are just structured outputs）](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-04-tools-are-structured-outputs.md)
- [要素 5：统一执行状态与业务状态（Unify execution state and business state）](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-05-unify-execution-state.md)
- [要素 6：通过简洁 API 实现启动 / 暂停 / 恢复（Launch/Pause/Resume with simple APIs）](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-06-launch-pause-resume.md)
- [要素 7：通过工具调用联系人类（Contact humans with tool calls）](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-07-contact-humans-with-tools.md)
- [要素 8：掌控你的控制流（Own your control flow）](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-08-own-your-control-flow.md)
- [要素 9：将错误信息压缩进上下文窗口（Compact Errors into Context Window）](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-09-compact-errors.md)
- [要素 10：小而聚焦的智能体（Small, Focused Agents）](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-10-small-focused-agents.md)
- [要素 11：随处触发，在用户所在之处触达用户（Trigger from anywhere, meet users where they are）](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-11-trigger-from-anywhere.md)
- [要素 12：让智能体成为无状态归约器（Make your agent a stateless reducer）](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-12-stateless-reducer.md)

### 视觉导航矩阵

| 要素 1–3 | 要素 2–3 | 要素 3 |
|---|---|---|
| [![factor 1](https://github.com/humanlayer/12-factor-agents/blob/main/img/110-natural-language-tool-calls.png)](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-01-natural-language-to-tool-calls.md) | [![factor 2](https://github.com/humanlayer/12-factor-agents/blob/main/img/120-own-your-prompts.png)](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-02-own-your-prompts.md) | [![factor 3](https://github.com/humanlayer/12-factor-agents/blob/main/img/130-own-your-context-building.png)](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-03-own-your-context-window.md) |
| [![factor 4](https://github.com/humanlayer/12-factor-agents/blob/main/img/140-tools-are-just-structured-outputs.png)](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-04-tools-are-structured-outputs.md) | [![factor 5](https://github.com/humanlayer/12-factor-agents/blob/main/img/150-unify-state.png)](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-05-unify-execution-state.md) | [![factor 6](https://github.com/humanlayer/12-factor-agents/blob/main/img/160-pause-resume-with-simple-apis.png)](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-06-launch-pause-resume.md) |
| [![factor 7](https://github.com/humanlayer/12-factor-agents/blob/main/img/170-contact-humans-with-tools.png)](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-07-contact-humans-with-tools.md) | [![factor 8](https://github.com/humanlayer/12-factor-agents/blob/main/img/180-control-flow.png)](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-08-own-your-control-flow.md) | [![factor 9](https://github.com/humanlayer/12-factor-agents/blob/main/img/190-factor-9-errors-static.png)](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-09-compact-errors.md) |
| [![factor 10](https://github.com/humanlayer/12-factor-agents/blob/main/img/1a0-small-focused-agents.png)](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-10-small-focused-agents.md) | [![factor 11](https://github.com/humanlayer/12-factor-agents/blob/main/img/1b0-trigger-from-anywhere.png)](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-11-trigger-from-anywhere.md) | [![factor 12](https://github.com/humanlayer/12-factor-agents/blob/main/img/1c0-stateless-reducer.png)](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-12-stateless-reducer.md) |

## 我们如何走到这一步

若想深入了解我在智能体领域的探索历程与演进脉络，可参阅[软件简史](https://github.com/humanlayer/12-factor-agents/blob/main/content/brief-history-of-software.md)，以下为简要概括：

### 智能体的愿景（从软件流程图谈起）

接下来我们会大量讨论有向图（Directed Graphs, DGs）及其无环近亲——有向无环图（DAGs）。首先我要指出一个基本事实：软件本身就是一张有向图。我们过去习惯用流程图来表示程序，正是出于这个原因。

![010-software-dag](https://github.com/humanlayer/12-factor-agents/blob/main/img/010-software-dag.png)

### 从代码走向 DAG 编排器

大约 20 年前，DAG 编排器（Orchestrators）开始流行起来。典型的例子包括经典的 [Airflow](https://airflow.apache.org/)、[Prefect](https://www.prefect.io/)、它们的早期前身，以及近年涌现的 [Dagster](https://dagster.io/)、[Inngest](https://www.inngest.com/)、[Windmill](https://www.windmill.dev/) 等。它们遵循相同的图模型，但额外带来了可观测性、模块化、重试机制与运维管理能力。

![015-dag-orchestrators](https://github.com/humanlayer/12-factor-agents/blob/main/img/015-dag-orchestrators.png)

### 智能体的核心承诺

我并非[第一个说出这番话的人](https://youtu.be/Dc99-zTMyMg?si=bcT0hIwWij2mR-40&t=73)，但当初我刚接触智能体时，最大的震撼在于：你可以把 DAG 扔掉了。工程师不再需要手写每一个步骤与边界分支，只需赋予智能体一个目标（Goal）和一组状态转移选项：

![025-agent-dag](https://github.com/humanlayer/12-factor-agents/blob/main/img/025-agent-dag.png)

然后让大语言模型在运行时实时决策，自行摸索出一条可行路径：

![026-agent-dag-lines](https://github.com/humanlayer/12-factor-agents/blob/main/img/026-agent-dag-lines.png)

这一愿景的诱人之处在于：你编写的代码更少——只需把图中的「边」交给 LLM，让它自行决定如何串起各个节点。系统能够从错误中自愈，代码量大幅下降，而且 LLM 有时甚至能发现解决问题的全新路径。

### 作为循环体的智能体（Agents as Loops）

正如后文将要揭示的，这种理想化的方案在实践中并不太行得通。

让我们再深入一层——一个典型智能体通常运行着包含以下 3 个核心步骤的循环：

1. LLM 决定工作流中的下一步动作，并输出结构化 JSON（即「工具调用 / Tool Calling」）；
2. 确定性代码执行该工具调用；
3. 将执行结果追加写入上下文窗口（Context Window）；
4. 不断重复，直到下一步被判定为「已完成（done）」。

```python
initial_event = {"message": "..."}
context = [initial_event]
while True:
  next_step = await llm.determine_next_step(context)
  context.append(next_step)

  if (next_step.intent === "done"):  # 判定意图为完成时退出循环并返回最终答案
    return next_step.final_answer

  result = await execute_step(next_step)
  context.append(result)
```

我们的初始上下文仅仅是触发事件（可能是一条用户消息、一个定时任务 Cron 触发，或是一个 Webhook 回调等），随后我们要求 LLM 选择下一步行动（工具），或判定任务已经结束。

下面是一个多步执行的动态示例：

[![027-agent-loop-animation](https://github.com/humanlayer/12-factor-agents/blob/main/img/027-agent-loop-animation.gif)](https://github.com/user-attachments/assets/3beb0966-fdb1-4c12-a47f-ed4e8240f8fd)

[查看 GIF 动画原图](https://github.com/humanlayer/12-factor-agents/blob/main/img/027-agent-loop-animation.gif)

## 为什么需要 12 要素智能体？

归根结底，纯粹依靠上述自由循环的模式，在现实中远不如我们预想的那样有效。

在构建 HumanLayer 的过程中，我与至少 100 位 SaaS 构建者（其中多数是技术型创始人）交谈过，他们都在尝试让现有产品变得更加「智能体化」。他们的探索轨迹几乎如出一辙：

1. 决定构建一个智能体；
2. 完成产品设计、用户体验（UX）梳理以及待解决问题的定义；
3. 为了快速推进，抓起某个 `$FRAMEWORK`（智能体框架）就开始*埋头开发*；
4. 很快达到 70%–80% 的质量基线；
5. 意识到 80% 的可用度远远达不到面向客户的生产功能标准；
6. 意识到想要突破 80% 瓶颈，就必须逆向工程拆解框架内部机制、提示词与控制流；
7. 最终推倒重来，从零自研。

> **若干免责声明（Random Disclaimers）**
>
> **免责声明 1**：我不确定在哪里说这句话最合适，但放在这里再好不过：**本文绝无贬低市面上众多优秀框架及其背后杰出开发者的意图**。它们促成了许多惊人的应用，也极大地加速了 AI 生态的繁荣。我希望本文的一个积极结果是，智能体框架的构建者们能够从我及其他开发者的亲身经历中汲取经验，把框架打磨得更加出色——尤其是服务那些既想快速迭代、又需要深度控制权的开发者。
>
> **免责声明 2**：本文不会专门展开讨论 MCP（Model Context Protocol），相信读者自然能看出它在架构中所处的位置。
>
> **免责声明 3**：我在示例中主要使用 TypeScript（出于[这些原因](https://www.linkedin.com/posts/dexterihorthy_llms-typescript-aiagents-activity-7290858296679313408-Lh9e)），但所有这些原则在 Python 或你偏好的任何其他编程语言中同样适用。

言归正传……

### 卓越 LLM 应用的设计模式

在深入研究了数百个 AI 库并与数十位创始人并肩协作后，我得出的核心直觉如下：

1. 造就出色智能体的，往往是少数几项核心工程要素；
2. 全盘押注某个重型框架并进行本质上的全新重写（greenfield rewrite），往往适得其反；
3. 确实存在若干核心原则能让智能体表现卓越，而引入框架通常也能让你获得其中的大多数甚至全部能力；
4. **但是**，我所见过的最快将高质量 AI 软件交付到客户手中的路径，是从智能体构建中提炼出小巧、模块化的工程概念，并将其融入现有产品之中；
5. 这些来自智能体工程的模块化概念，绝大多数熟练的软件工程师都能定义并落地应用——即便他们此前并无深厚的 AI 背景。

> #### 我所见过的最快将优质 AI 软件交付客户手中的路径，是从智能体构建中提炼出小巧、模块化的工程概念，并将其融入现有产品之中。

## 再次汇总：12 项要素

- [我们如何走到这一步：软件简史](https://github.com/humanlayer/12-factor-agents/blob/main/content/brief-history-of-software.md)
- [要素 1：从自然语言到工具调用](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-01-natural-language-to-tool-calls.md)
- [要素 2：掌控你的提示词](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-02-own-your-prompts.md)
- [要素 3：掌控你的上下文窗口](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-03-own-your-context-window.md)
- [要素 4：工具本质上只是结构化输出](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-04-tools-are-structured-outputs.md)
- [要素 5：统一执行状态与业务状态](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-05-unify-execution-state.md)
- [要素 6：通过简洁 API 实现启动 / 暂停 / 恢复](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-06-launch-pause-resume.md)
- [要素 7：通过工具调用联系人类](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-07-contact-humans-with-tools.md)
- [要素 8：掌控你的控制流](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-08-own-your-control-flow.md)
- [要素 9：将错误信息压缩进上下文窗口](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-09-compact-errors.md)
- [要素 10：小而聚焦的智能体](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-10-small-focused-agents.md)
- [要素 11：随处触发，在用户所在之处触达用户](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-11-trigger-from-anywhere.md)
- [要素 12：让智能体成为无状态归约器](https://github.com/humanlayer/12-factor-agents/blob/main/content/factor-12-stateless-reducer.md)

## 特别补充与延伸建议

- [要素 13（附录）：预取你可能需要的全部上下文](https://github.com/humanlayer/12-factor-agents/blob/main/content/appendix-13-pre-fetch.md)

## 相关资源

- [在此](https://github.com/humanlayer/12-factor-agents)参与本指南的贡献与共建
- 我于 2025 年 3 月在 [Tool Use 播客节目](https://youtu.be/8bIHcttkOTE)中深入讨论了上述大部分内容
- 我在 [The Outer Loop](https://theouterloop.substack.com) 专栏撰写相关技术文章
- 我与 [@hellovai](https://github.com/hellovai) 联合举办 [Maximizing LLM Performance（最大化 LLM 性能）线上研讨会](https://github.com/hellovai/ai-that-works/tree/main)
- 我们基于该方法论在 [got-agents/agents](https://github.com/got-agents/agents) 开源构建智能体
- 我们也曾「违背自己所有建议」，在 Kubernetes 上构建了一个分布式智能体运行框架 [humanlayer/kubechain](https://github.com/humanlayer/kubechain)
- 本指南引用的其他延伸链接：
  - [12 Factor Apps](https://12factor.net)
  - [Building Effective Agents (Anthropic)](https://www.anthropic.com/engineering/building-effective-agents#agents)
  - [Prompts are Functions](https://thedataexchange.media/baml-revolution-in-ai-engineering/)
  - [Library patterns: Why frameworks are evil](https://tomasp.net/blog/2015/library-frameworks/)
  - [The Wrong Abstraction](https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction)
  - [Mailcrew Agent](https://github.com/dexhorthy/mailcrew)
  - [Mailcrew Demo Video](https://www.youtube.com/watch?v=f_cKnoPC_Oo)
  - [Chainlit Demo](https://x.com/chainlit_io/status/1858613325921480922)
  - [TypeScript for LLMs](https://www.linkedin.com/posts/dexterihorthy_llms-typescript-aiagents-activity-7290858296679313408-Lh9e)
  - [Schema Aligned Parsing](https://www.boundaryml.com/blog/schema-aligned-parsing)
  - [Function Calling vs Structured Outputs vs JSON Mode](https://www.vellum.ai/blog/when-should-i-use-function-calling-structured-outputs-or-json-mode)
  - [BAML on GitHub](https://github.com/boundaryml/baml)
  - [OpenAI JSON vs Function Calling](https://docs.llamaindex.ai/en/stable/examples/llm/openai_json_vs_function_calling/)
  - [Outer Loop Agents](https://theouterloop.substack.com/p/openais-realtime-api-is-a-step-towards)
  - [Airflow](https://airflow.apache.org/)
  - [Prefect](https://www.prefect.io/)
  - [Dagster](https://dagster.io/)
  - [Inngest](https://www.inngest.com/)
  - [Windmill](https://www.windmill.dev/)
  - [The AI Agent Index (MIT)](https://aiagentindex.mit.edu/)
  - [NotebookLM on Finding Model Capability Boundaries](https://open.substack.com/pub/swyx/p/notebooklm?selection=08e1187c-cfee-4c63-93c9-71216640a5f8)

## 贡献者

感谢所有为「12 要素智能体」做出贡献的社区成员：

[dexhorthy](https://github.com/dexhorthy)、[Sypherd](https://github.com/Sypherd)、[tofaramususa](https://github.com/tofaramususa)、[a-churchill](https://github.com/a-churchill)、[Elijas](https://github.com/Elijas)、[hugolmn](https://github.com/hugolmn)、[jeremypeters](https://github.com/jeremypeters)、[kndl](https://github.com/kndl)、[maciejkos](https://github.com/maciejkos)、[pfbyjy](https://github.com/pfbyjy)、[0xRaduan](https://github.com/0xRaduan)、[zyuanlim](https://github.com/zyuanlim)、[lombardo-chcg](https://github.com/lombardo-chcg)、[sahanatvessel](https://github.com/sahanatvessel)。

## 许可证

- 所有文本内容与插图均采用 [CC BY-SA 4.0 许可协议](https://creativecommons.org/licenses/by-sa/4.0/)；
- 所有代码均采用 [Apache 2.0 许可协议](https://www.apache.org/licenses/LICENSE-2.0)。
