> 原文存档：[英文原件](../../originals/paper-coala-part-1.md) ｜ 归档性质：论文主体完整学术汉化（供人类深度学习参考）

# 语言智能体的认知架构（Cognitive Architectures for Language Agents，第 1 部分：第 1 至 4 节）

**作者**：Theodore R. Sumers*、Shunyu Yao*、Karthik Narasimhan、Thomas L. Griffiths
**机构**：普林斯顿大学（Princeton University）
**联系邮箱**：`{sumers, shunyuy, karthikn, tomg}@princeton.edu`
**相关仓库**：基于 CoALA 的语言智能体近期研究整理仓库：`https://github.com/ysymyth/awesome-language-agents`
*同等贡献，作者顺序通过抛硬币决定，两位共同第一作者均保留将自己列为第一作者的权利。
**OpenReview 评审链接**：`https://openreview.net/forum?id=1i6ZCvflQJ`

---

## 摘要（Abstract）

近期研究通过为大语言模型（Large Language Models，LLMs）配备外部资源（例如互联网）或内部控制流（例如提示词链，Prompt Chaining），使其能够胜任需要环境接地（Grounding）或推理的任务，从而催生了一类新型系统——**语言智能体（Language Agents）**。尽管这些智能体已在经验上取得显著成功，但学界尚缺乏一个统一框架来系统梳理现有智能体并规划未来发展方向。

在本文中，我们借鉴认知科学（Cognitive Science）与符号人工智能（Symbolic Artificial Intelligence）的深厚历史积淀，提出**语言智能体的认知架构（Cognitive Architectures for Language Agents，CoALA）**。CoALA 通过以下三个核心要素刻画语言智能体：模块化的记忆组件（Modular Memory Components）、用于与内部记忆和外部环境交互的结构化动作空间（Structured Action Space），以及用于选择动作的广义决策过程（Generalized Decision-Making Process）。

我们借助 CoALA 对大量近期研究成果进行回顾性综述与系统归类，并前瞻性地指明通向更强大智能体的可操作研究方向。总体而言，CoALA 将当今的语言智能体置于更广阔的人工智能发展史脉络之中，并勾勒出一条通往基于语言的通用人工智能（Language-Based General Intelligence）的路径。

---

## 1 引言（Introduction）

语言智能体（Weng, 2023; Wang et al., 2023b; Xi et al., 2023; Yao and Narasimhan, 2023）是一类新兴的人工智能（AI）系统，它们以大语言模型（LLMs；Vaswani et al., 2017; Brown et al., 2020; Devlin et al., 2019; OpenAI, 2023a）为核心与世界交互，将 LLM 的最新进展应用于传统智能体设计领域（Russell and Norvig, 2013）。耐人寻味的是，这一融合为两个领域带来了双向收益。一方面，LLM 本身仅具备有限的知识与推理能力；语言智能体通过将 LLM 连接至内部记忆与外部环境，使其能够落地（Ground）于既有知识或外部观测，从而缓解了上述局限。另一方面，传统智能体通常依赖手工编写规则（Wilkins, 2014）或强化学习（Reinforcement Learning，RL；Sutton and Barto, 2018），因而在新环境中的泛化面临较大挑战（Lake et al., 2016）；语言智能体则能够利用 LLM 中蕴含的常识先验（Commonsense Priors）快速适应新任务，从而显著减少对人工标注或试错学习的依赖。

早期的语言智能体主要使用 LLM 直接选择或生成动作（Ahn et al., 2022; Huang et al., 2022b；见图 1B），而近期智能体则进一步借助 LLM 进行推理（Yao et al., 2022b）、规划（Hao et al., 2023; Yao et al., 2023）以及管理长期记忆（Park et al., 2023; Wang et al., 2023a）以改进决策。这一代最新的**认知语言智能体（Cognitive Language Agents）**内部运行着相当复杂的流程（见图 1C）。然而，目前各项研究往往采用各自自定义的术语来描述这些流程（例如“工具使用 / tool use”、“接地 / grounding”、“动作 / actions”），导致研究者难以横向比较不同智能体、追踪其演进脉络，或基于清晰一致的抽象构建新智能体。

为建立一个能够系统组织这些研究工作的概念框架，我们将其与计算科学和人工智能历史上的两个核心思想进行类比：**产生式系统（Production Systems）**与**认知架构（Cognitive Architectures）**。产生式系统通过迭代应用规则来生成一组结果（Newell and Simon, 1972）。它们最初起源于字符串操作（String Manipulation）系统——这与 LLM 所求解的问题如出一辙——随后被 AI 界采纳，用于定义能够产生复杂且具层级结构行为的系统（Newell et al., 1989）。为此，产生式系统被嵌入认知架构之中，由认知架构规定控制流（Control Flow），负责选择、应用乃至生成新的产生式规则（Laird et al., 1987; Laird, 2022; Kotseruba and Tsotsos, 2020）。我们在产生式系统与 LLM 之间提出了一个富有启发性的类比：正如产生式规则指明了修改字符串的可能方式，LLM 定义了关于文本修改或续写的概率分布。这一类比进一步提示我们，认知架构中原本用于约束产生式系统的控制机制，或许同样适用于将 LLM 转化为语言智能体。

> **图 1（Figure 1）：大语言模型（LLM）的不同使用方式。**
> - **A**：在自然语言处理（NLP）中，LLM 接收文本输入并输出文本。
> - **B**：**语言智能体**（Ahn et al., 2022; Huang et al., 2022c）将观测转化为文本并由 LLM 选择动作，从而使 LLM 处于与外部环境的直接反馈闭环之中。
> - **C**：**认知语言智能体**（Yao et al., 2022b; Shinn et al., 2023; Wang et al., 2023a）则进一步利用 LLM 通过学习与推理等过程管理智能体的内部状态。本文提出了一个用于结构化此类智能体的设计蓝图。

基于此，我们提出**语言智能体的认知架构（CoALA）**，作为刻画与设计通用语言智能体的概念框架。CoALA 沿着三个关键维度来组织智能体：
1. **信息存储（Information Storage）**：划分为工作记忆（Working Memory）与长期记忆（Long-Term Memories）；
2. **动作空间（Action Space）**：划分为内部动作（Internal Actions）与外部动作（External Actions）；
3. **决策过程（Decision-Making Procedure）**：结构化为包含规划（Planning）与执行（Execution）的交互式循环。

借助这三个核心概念（记忆、动作与决策），我们展示了 CoALA 能够简洁而清晰地表达大量现有智能体，并识别出开发新型智能体时尚未充分探索的方向。需要指出的是，近期已有若干论文或提出通用智能的概念架构（LeCun, 2022; McClelland et al., 2019），或对语言模型与智能体展开经验性综述（Mialon et al., 2023; Weng, 2023; Wang et al., 2023b），而本文将两者结合起来：我们既提出理论框架，又用该框架来系统组织多样化的实证研究。这使我们的理论根植于既有实践，同时能够辨明近期与远期的未来研究方向。

全文其余部分结构如下：第 2 节介绍产生式系统与认知架构；第 3 节展示近期 LLM 与语言智能体的发展如何重现了这些历史思想；受此启发，第 4 节正式提出 CoALA 框架并运用其梳理现有语言智能体；第 5 节对若干代表性智能体进行深入案例分析；第 6 节提出构建未来语言智能体的可操作步骤；第 7 节探讨认知科学与 AI 更宏观脉络下的开放性问题；第 8 节总结全文。偏重应用型智能体设计的读者可优先阅读第 4 至 6 节。

---

## 2 背景：从字符串到符号通用人工智能（Background: From Strings to Symbolic AGI）

我们首先介绍产生式系统与认知架构，从历史视角梳理认知科学与人工智能的发展脉络：起点是逻辑与计算理论（Post, 1943），终点则是构建符号通用人工智能（Symbolic AGI）的探索（Newell et al., 1989）。随后，我们简要介绍语言模型与语言智能体。第 3 节将把这些思想串联起来，揭示产生式系统与语言模型之间的对应关系。

### 2.1 用于字符串操作的产生式系统（Production Systems for String Manipulation）

在二十世纪上半叶，一条重要的学术脉络将数学（Whitehead and Russell, 1997）与计算（Church, 1932; Turing et al., 1936）归约为符号操作（Symbolic Manipulation）。产生式系统正是其中的一种形式化体系。直观而言，产生式系统由一组规则构成，每条规则包含一个**前提条件（Precondition）**和一个**动作（Action）**；当满足前提条件时，即可执行对应动作。该思想源于刻画计算极限的努力。Post（1943）提出用这种方式思考任意逻辑系统：公式被表示为字符串，而它们所许可的推论则由产生式规则来识别（即一个字符串“产生”另一个字符串）。这一形式随后被证明等价于一种更简单的字符串重写系统（String Rewriting System）。在该系统中，我们规定如下形式的规则：

$$X\,Y\,Z \rightarrow X\,W\,Z$$

其含义是字符串 $XYZ$ 可以被重写为字符串 $XWZ$。字符串重写在形式语言理论中扮演着重要角色，例如乔姆斯基的短语结构文法（Phrase Structure Grammar；Chomsky, 1956）。

### 2.2 控制流：从字符串到算法（Control Flow: From Strings to Algorithms）

就自身而言，产生式系统仅刻画了从某个起点出发能够生成的所有字符串集合。然而，只要施加**控制流（Control Flow）**来决定应当执行哪些产生式，它们就能被用来定义算法。例如，**马尔可夫算法（Markov Algorithms）**就是带有优先级排序的产生式系统（Markov, 1954）。下面这一算法通过将由竖线符号 `||` 表示的数转换为 $Q * R$ 的形式，实现了带余除法（其中 $Q$ 为除以 5 的商，$R$ 为余数）：

$$\begin{aligned}
*||||| &\rightarrow |* \\
* &\xrightarrow{\bullet} * \\
&\rightarrow *
\end{aligned}$$

其中优先级顺序从上到下排列；按从左到右的顺序，产生式作用于首个匹配其前提条件的子串（最后一条产生式匹配空子串）；$\xrightarrow{\bullet}$ 表示算法在执行该规则后停机（Halt）。第一条规则在可行时实质上完成“减五”操作；第二条规则处理无法继续相减时的终止条件；第三条规则处理输入初始为空前缀的情况。例如，给定输入 11（十一条竖线），该算法将依次触发如下产生式序列：

$$*||||||||||| \rightarrow |*|||||| \rightarrow ||*| \xrightarrow{\bullet} ||*|$$

其结果被解释为商 2 余 1。简单的产生式就能涌现出复杂行为——事实上，可以证明马尔可夫算法具有图灵完备性（Turing Complete）。

### 2.3 认知架构：从算法到智能体（Cognitive Architectures: From Algorithms to Agents）

产生式系统由 Allen Newell 在 AI 界推广开来，他当时正致力于寻找一种能够刻画人类问题求解过程的形式化框架（Newell, 1967; Newell and Simon, 1972）。产生式由此从字符串重写推广至逻辑操作：前提条件可对照智能体的目标与世界状态进行检验，一旦满足便执行相应动作。在里程碑著作《人类问题求解》（*Human Problem Solving*；Newell and Simon, 1972）中，Allen Newell 与 Herbert Simon 给出了一个实现恒温器智能体的简单产生式系统示例：

$$\begin{aligned}
(\text{temperature} > 70^{\circ}) \wedge (\text{temperature} < 72^{\circ}) &\rightarrow \text{stop} \\
\text{temperature} < 32^{\circ} &\rightarrow \text{call for repairs; turn on electric heater} \\
(\text{temperature} < 70^{\circ}) \wedge (\text{furnace off}) &\rightarrow \text{turn on furnace} \\
(\text{temperature} > 72^{\circ}) \wedge (\text{furnace on}) &\rightarrow \text{turn off furnace}
\end{aligned}$$

紧随这项工作，产生式系统被 AI 社区广泛采纳。由此构建的智能体包含庞大的产生式系统，并连接至外部传感器、执行器与知识库——这相应要求极为复杂的控制流。AI 研究者由此定义了模拟人类认知的“认知架构（Cognitive Architectures）”，显式实例化感知、记忆与规划等认知过程（Adams et al., 2012），以实现灵活、理性且实时的行为（Sun, 2004; Newell, 1980; Newell, 1992; Anderson and Lebiere, 2003）。该方向催生了从心理建模到机器人学等众多应用，诞生了数百种架构与数千篇论文（近期综述可参见 Kotseruba and Tsotsos, 2020）。

一个经典范例是 **Soar 架构**（见图 2A）。Soar 将产生式存储在长期记忆中，并根据其前提条件与工作记忆的匹配程度来执行（见图 2B）。这些产生式指定了用于修改工作记忆与长期记忆内容的动作。下面我们简要概述 Soar，更深入的介绍可参阅 Laird (2022) 与 Laird (2019)。

- **记忆（Memory）**：基于心理学理论，Soar 使用多种记忆系统追踪智能体状态（Atkinson and Shiffrin, 1968）。**工作记忆（Working Memory）**（Baddeley and Hitch, 1974）反映智能体当前所处情境：它存储最近的感知输入、目标以及内部中间推理的结果。长期记忆则划分为三种截然不同的类型：**程序记忆（Procedural Memory）**存储产生式系统本身，即能够作用于工作记忆以决定智能体行为的一组规则；**语义记忆（Semantic Memory）**存储关于世界的事实知识（Lindes and Laird, 2016）；**情景记忆（Episodic Memory）**则存储智能体过往行为的序列（Nuxoll and Laird, 2007）。

> **图 2（Figure 2）：认知架构为产生式系统增加了感知接地、长期记忆以及用于选择动作的决策过程。**
> - **A**：Soar 架构（经 Laird, 2022 授权重绘）。
> - **B**：Soar 的决策过程利用产生式来选择并实施动作。这些动作既可以是内部的（例如修改智能体的记忆），也可以是外部的（例如发出电机控制指令）。

- **接地（Grounding）**：Soar 既可部署于仿真环境（Tambe et al., 1995; Jones et al., 1999），也可用于真实世界的机器人系统（Laird et al., 2012）。在具身环境中，各类传感器将感知输入流式传入工作记忆，以供决策使用。Soar 智能体还可配备执行器，从而执行物理动作并通过语言进行交互式学习（Mohan et al., 2012; Mohan and Laird, 2014; Kirk and Laird, 2014）。
- **决策（Decision making）**：Soar 实现了一个决策循环（Decision Loop），评估各个产生式并应用匹配度最高者（图 2B）。产生式存储在长期程序记忆中。在每个决策周期内，系统将其前提条件与工作记忆进行匹配检验。在提议与评估阶段，一组产生式负责生成并排序候选动作集合[注 1]；随后选出最优动作[注 2]。紧接着，另一组产生式用于实施该动作——例如修改工作记忆内容或发出电机控制指令。

> [注 1] 更具体而言，Soar 将产生式分为两类：“算子（Operators）”（即本文所称的动作），以及用于提议、评估与执行算子的“规则（Rules）”。
> [注 2] 若没有任何有效动作，或有多个动作得分持平，则会发生**僵局（Impasse）**。Soar 会创建一个子目标来消解僵局，从而实现层级化任务分解。详细讨论请参阅 Laird (2022)。

- **学习（Learning）**：Soar 支持多种学习模式。首先，新信息可以直接存入长期记忆：事实可写入语义记忆，而经验可写入情景记忆（Derbinsky et al., 2012）；当后续决策需要时，这些信息可再检索回工作记忆。其次，行为本身也可以被修正：可利用强化学习（Sutton and Barto, 2018）提高那些带来良好结果的产生式的权重，使智能体从经验中学习（Nason and Laird, 2005）。最引人注目的是，Soar 还能向其程序记忆中写入新的产生式（Laird et al., 1986）——实际上相当于更新自身的源代码。

认知架构曾在心理学与计算机科学领域得到广泛应用，涵盖机器人学（Laird et al., 2012）、军事仿真（Jones et al., 1999; Tambe et al., 1995）以及智能导学系统（Koedinger et al., 1997）。然而近几十年来，它们在 AI 界的热度有所下降。这一衰落反映了此类系统面临的两大挑战：第一，它们受限于仅能由逻辑谓词描述的领域；第二，它们需要预先人工指定大量规则才能运转。

耐人寻味的是，LLM 似乎恰好具备克服这两大挑战的潜力。首先，LLM 在任意文本上运作，因而比基于逻辑的系统更加灵活；其次，LLM 无需用户手工编写产生式规则，而是通过在互联网语料库上的预训练直接学得了关于产生式的概率分布。认识到这一点后，研究者已开始尝试在认知架构内部引入 LLM，借助其隐含的世界知识（Wray et al., 2021）来增强传统符号方法（Kirk et al., 2023; Romero et al., 2023）。而本文则采取相反的视角：我们从认知架构中提炼核心原则，用以指导基于 LLM 的智能体设计。

### 2.4 语言模型与智能体（Language Models and Agents）

语言建模是 NLP 与 AI 领域持续数十年的研究课题，旨在开发能够根据给定上下文生成文本的系统（Jurafsky, 2000）。形式化地，语言模型学习条件分布 $P(w_i \mid w_{<i})$，其中每个 $w$ 是一个独立词元（Token / 词）。随后，模型可通过逐个词元采样来生成文本。从本质上讲，语言模型是一个概率输入输出系统，因为任何文本天然存在多种合理的续写方式（例如，“I went to the” $\rightarrow$ “market” | “beach” | ……）。尽管早期语言建模方法（如 n-gram）在泛化与规模扩展上遭遇瓶颈，但随着具备海量（数十亿级）参数、基于 Transformer 架构（Vaswani et al., 2017）的 LLM（如 GPT-4；OpenAI, 2023a）以及高效分词方案的兴起，该领域近期迎来了全面复兴。现代 LLM 在海量数据上训练而成，从中积累了无数输入输出组合蕴含的知识，并能够成功生成类人文本（Andreas, 2022）。

出乎意料的是，在互联网规模文本上的训练还赋予了这些模型远超纯文本生成的诸多能力，例如编写代码（Li et al., 2022b; Rozière et al., 2023; Li et al., 2023c）、蛋白质建模（Meier et al., 2021）以及在交互式环境中行动（Yao et al., 2022b; Nakano et al., 2021）。后者直接催生了“语言智能体（Language Agents）”的兴起——即以 LLM 作为核心计算单元进行推理、规划与行动的系统——其应用已覆盖机器人学（Ahn et al., 2022）、智能制造（Xia et al., 2023）、网页操作（Yao et al., 2022a; Deng et al., 2023）、谜题求解（Yao et al., 2023; Hao et al., 2023）以及交互式代码生成（Yang et al., 2023）。语言理解与决策能力的结合是一个令人振奋的新兴方向，有望推动此类智能体迈向更接近人类的智能水平。

---

## 3 语言模型与产生式系统之间的联系（Connections between Language Models and Production Systems）

基于两者在处理字符串上的共同起源，产生式系统与语言模型之间存在着天然的类比关系。本节先系统阐发这一类比，进而说明各种提示工程（Prompting）方法本质上重现了基于产生式系统的算法与智能体。产生式系统与语言模型之间的这一对应关系，构成了我们将在第 4 节引入认知架构来构建语言智能体的理论动机。

### 3.1 作为概率产生式系统的语言模型（Language Models as Probabilistic Production Systems）

在最初的形态中，产生式系统规定了从某个初始点出发能够生成的所有字符串集合，并将这一过程拆解为一系列字符串重写操作。语言模型同样定义了对给定字符串——即提供给模型的提示词（Prompt）——进行扩展或修改的可能集合[注 3]。

> [注 3] 本文聚焦于语言智能体中最常使用的自回归（Autoregressive）LLM。不过，诸如 BERT（Devlin et al., 2019）之类的双向 LLM 亦可作类似理解：它们定义了关于完形填空（In-filling）产生式的概率分布。

例如，我们可以将文本补全问题形式化为一条产生式：若 $X$ 为提示词、$Y$ 为续写内容，则可写作产生式 $X \rightarrow X\,\,Y$[注 4]。

> [注 4] 或者，我们也可以把提示词视作输入、把 LLM 的输出视作下一状态，表示为产生式 $X \rightarrow Y$——这是一种更字面意义上的字符串重写形式。

我们通常希望允许存在多种可能的续写，此时便有 $X \rightarrow X\,\,Y_i$（对应于某个集合 $\{Y_i\}$）。LLM 为每一个补全结果赋予一个概率。从这一视角来看，当面对输入 $X$ 时，LLM 定义了关于应当选择哪条产生式的概率分布，即产生在可能补全集合上的分布 $P(Y_i \mid X)$（Dohan et al., 2022）。因此，LLM 可以被视作**概率产生式系统（Probabilistic Production Systems）**：每次被调用时，系统从该分布中采样出一个可能补全，记为 $X \rightsquigarrow X\,Y$。

与传统产生式系统相比，这种概率化形式兼有优势与劣势。LLM 的主要劣势在于其固有的不透明性（Opaqueness）：传统产生式系统由离散且人类可读的规则所定义，而 LLM 则由数十亿个不可解释的参数组成。这种不透明性——再加上其概率形式带来的内生随机性——使得分析和控制 LLM 的行为颇具挑战（Romero et al., 2023; Valmeekam et al., 2022）。尽管如此，LLM 的庞大规模与预训练赋予了它们远超传统产生式系统的巨大优势：在大规模互联网数据上预训练得到的 LLM，学得了极为有效的字符串补全先验，使其能够开箱即用地解决广泛任务（Huang et al., 2022b）。

### 3.2 作为控制流的提示工程（Prompt Engineering as Control Flow）

LLM 的权重定义了以输入字符串（提示词）为条件的输出字符串（补全）优先级排序。由此得到的概率分布可以被解释为特定任务下的产生式优先级排序——换言之，一种简单的控制流。诸如问答之类的任务可以直接表达为输入字符串（问题），进而得到关于补全（可能答案）的条件概率分布。

| 提示方法（Prompting Method） | 产生式序列（Production Sequence） |
|---|---|
| 零样本（Zero-shot） | $Q \overset{\text{LLM}}{\rightsquigarrow} Q\;A$ |
| 少样本（Few-shot） | $Q \longrightarrow Q_1\;A_1\;Q_2\;A_2\;Q \overset{\text{LLM}}{\rightsquigarrow} Q_1\;A_1\;Q_2\;A_2\;Q\;A$ |
| 检索增强生成（Retrieval Augmented Generation） | $Q \xrightarrow{\text{Wiki}} Q\,O \overset{\text{LLM}}{\rightsquigarrow} Q\,O\,A$ |
| 苏格拉底模型（Socratic Models） | $Q \overset{\text{VLM}}{\rightsquigarrow} Q\,O \overset{\text{LLM}}{\rightsquigarrow} Q\,O\,A$ |
| 自我批判（Self-Critique） | $Q \overset{\text{LLM}}{\rightsquigarrow} Q\,A \overset{\text{LLM}}{\rightsquigarrow} Q\,A\,C \overset{\text{LLM}}{\rightsquigarrow} Q\,A\,C\,A$ |

> **表 1（Table 1）：概念示意图，展示各类提示方法如何在生成补全之前操纵输入字符串。** $Q$ = 问题（Question），$A$ = 答案（Answer），$O$ = 观测（Observation），$C$ = 批判意见（Critique），$\rightsquigarrow$ 表示从随机产生式中采样。这些预处理操纵——其中也可调用视觉语言模型（VLM）等其他模型，甚至调用 LLM 自身——同样可以被视作产生式。因此，提示方法实质上定义了一个产生式序列。

早期关于少样本学习（Brown et al., 2020）与提示工程（Wei et al., 2022b; Kojima et al., 2022; Xu et al., 2023c）的研究发现，通过对输入字符串进行预处理，可以进一步引导 LLM 偏向高质量的产生式输出。这些简单操作——通常表现为向输入拼接额外文本——本身就可被看作产生式，这意味着各种提示方法本质上定义了一连串产生式序列（表 1）。后续工作将这些方法拓展为动态且上下文敏感的提示词：例如，选取与当前输入相关性最高的少样本示例（Liu et al., 2021），或利用来自视频（Zeng et al., 2022）或数据库（Lewis et al., 2020）的外部观测填充提示模板。关于此类提示技术的系统综述，可参阅 Liu et al. (2023d)。

此后的研究进一步将 LLM 本身用作预处理步骤，在返回最终答案前诱发针对性推理以突出问题的关键侧面（Bai et al., 2022; Jin et al., 2022; Ganguli et al., 2023; Madaan et al., 2023; Saunders et al., 2022; Kim et al., 2023; Kirk et al., 2023），或生成中间推理步骤（Tafjord et al., 2021; Creswell et al., 2023; Yao et al., 2023）。将对 LLM 的多次调用串联起来（Wu et al., 2022a; Wu et al., 2022b; Dohan et al., 2022），便能够构建日益复杂的算法（见图 3）。

> **图 3（Figure 3）：从语言模型到语言智能体。**
> - **A**：**单次 LLM 调用的基本结构**。提示词构造模块选取模板，并用工作记忆中的变量填充模板；调用 LLM 后，将输出字符串解析至动作空间并执行。一次 LLM 调用可触发一个或多个动作——例如返回答案、调用函数或发出电机控制指令。
> - **B**：诸如自我批判（Self-Critique；Wang et al., 2022b）或选择-推理（Selection-Inference；Creswell et al., 2023）等**提示词链（Prompt Chaining）技术**，采用预定义的 LLM 调用序列来生成输出。
> - **C**：而诸如 Inner Monologue（Huang et al., 2022c）与 ReAct（Yao et al., 2022b）等**语言智能体**，则改为与外部环境构成交互式反馈闭环。视觉语言模型（VLM）可用于将感知数据翻译为文本供 LLM 处理。

### 3.3 迈向认知语言智能体（Towards Cognitive Language Agents）

语言智能体超越了预定义的静态提示词链，转而将 LLM 置于与外部环境的反馈闭环之中（图 1B）。此类方法首先将多模态输入转换为文本并传给 LLM，随后解析 LLM 的输出以确定要执行的外部动作（图 3C）。早期智能体将 LLM 直接对接外部环境，利用它根据智能体当前状态生成高层指令（Ahn et al., 2022; Huang et al., 2022c; Dasgupta et al., 2022）。随后出现的工作发展出了更复杂的语言智能体，利用 LLM 在选择动作前执行中间推理（Yao et al., 2022b）。最新的智能体则进一步整合了精巧的学习策略，例如对情景记忆进行反思以生成新的语义推论（Shinn et al., 2023），或修改自身程序代码以生成程序知识（Wang et al., 2023a），从而借助过往经验自适应调整未来行为。

这些**认知语言智能体**采用了不可小觑的、基于 LLM 的推理与学习机制（图 1C）。正如认知架构曾被用来规范产生式系统与智能体内部状态及外部环境的交互一样，我们认为认知架构同样能够指导基于 LLM 的认知智能体设计。在本文余下部分，我们将运用这一视角梳理既有方法，并指明极具前景的扩展方向。

> **图 4（Figure 4）：语言智能体的认知架构（CoALA）。**
> - **A**：CoALA 定义了一组相互交互的模块与过程。决策过程（Decision Procedure）执行智能体的源代码；该源代码由与 LLM 交互（提示词模板与解析器）、与内部记忆交互（检索与学习）以及与外部环境交互（接地）的各类过程组成。
> - **B**：在时间维度上，智能体的决策过程在与外部环境的循环中执行决策周期（Decision Cycle）。在每个周期内，智能体利用检索与推理进行规划，提议并评估候选的学习动作或接地动作；随后选择并执行最优动作；继而获得新的环境观测，并开启下一周期。

---

## 4 语言智能体的认知架构（CoALA）：概念框架（Cognitive Architectures for Language Agents (CoALA): A Conceptual Framework）

我们提出**语言智能体的认知架构（CoALA）**，作为梳理现有语言智能体与指导新智能体开发的统一框架。CoALA 将 LLM 定位为一个更宏大认知架构中的核心组件（图 4）。在 CoALA 框架下，语言智能体将信息存储在**记忆模块**中（第 4.1 节），并在划分为内部与外部两部分的**动作空间**中采取行动（图 5）：

- **外部动作（External Actions）**：通过**接地（Grounding）**与外部环境交互（例如控制机器人、与人类对话、浏览网站；第 4.2 节）。
- **内部动作（Internal Actions）**：与内部记忆交互。依据所访问记忆的类型及读写属性，内部动作可进一步细分为三类：**检索（Retrieval）**（从长期记忆读取；第 4.3 节）、**推理（Reasoning）**（利用 LLM 更新短期工作记忆；第 4.4 节）以及**学习（Learning）**（写入长期记忆；第 4.5 节）。

语言智能体通过**决策（Decision-Making）**来选择动作，该过程遵循一个重复循环（第 4.6 节、图 4B）。在每个周期中，智能体可运用推理与检索动作进行**规划（Planning）**；这一规划子过程选定一个接地动作或学习动作，交由系统**执行（Execution）**，从而作用于外部世界或智能体的长期记忆。CoALA 的决策周期类似于程序中的“main”主过程（与带返回值的函数不同，它是一个无返回值的持续运行循环），不断接收新的感知输入并据此调用各类动作过程。

CoALA（图 4）深受数十年认知架构研究的启发（第 2.3 节），沿用了记忆、接地、学习与决策等核心概念。然而，LLM 的引入催生了“推理（Reasoning）”这一新动作类型——它能灵活产出各种用途的新知识与启发式规则，从而取代传统认知架构中的手写规则。同时，LLM 也使文本成为事实上的通用内部表征，大幅简化了智能体的记忆模块设计。最后，视觉语言模型（VLMs；Alayrac et al., 2022）的最新进展能够直接将感知数据翻译为文本，从而进一步简化了接地环节（Zeng et al., 2022）。

本节余下内容将逐一详述 CoALA 的核心概念：记忆、动作（接地、推理、检索与学习）以及决策。针对每个概念，我们均以现有语言智能体（或相关 NLP / RL 方法）作为示例，并指出当前文献中值得进一步探索的空白。

### 4.1 记忆（Memory）

语言模型本身是无状态的（Stateless）：它们不会跨调用持久化信息。相比之下，语言智能体必须在内部存储并维护信息，以支持与世界的多步交互。在 CoALA 框架下，语言智能体将信息（主要为文本形式，但也允许其他模态）显式组织进多个记忆模块，每个模块承载不同形态的信息，包括短期的**工作记忆**以及多种长期记忆：**情景记忆**、**语义记忆**与**程序记忆**。

- **工作记忆（Working Memory）**：工作记忆以符号变量的形式维护当前决策周期内处于活跃状态且随时可用的信息（第 4.6 节），涵盖感知输入、活跃知识（由推理生成或从长期记忆检索所得），以及从上一决策周期结转的其他核心信息（例如智能体的当前目标）。既往方法常引导 LLM 生成中间推理过程（Wei et al., 2022b; Nye et al., 2021），实质上是把 LLM 自身的上下文当作工作记忆来使用。CoALA 对工作记忆的界定则更为通用：它是跨多次 LLM 调用持久存在的数据结构。在每次 LLM 调用时，输入由工作记忆的一个子集合成（例如提示模板与相关变量）；随后 LLM 的输出被解析回其他变量（例如动作名称与参数），存回工作记忆并用于执行对应动作（图 3A）。除 LLM 外，工作记忆还与长期记忆及接地接口相连，因此扮演着连接语言智能体各组件的中央枢纽角色。

> **图 5（Figure 5）：智能体的动作空间可划分为内部记忆访问与对外部世界的交互。** 其中，推理与检索动作用于支撑规划过程。

- **情景记忆（Episodic Memory）**：情景记忆存储来自过往决策周期的经验。其内容可包括训练输入输出对（Rubin et al., 2021）、历史事件流（Weston et al., 2014; Park et al., 2023）、过往回合（Episodes）的游戏轨迹（Yao et al., 2020; Tuyls et al., 2022），或智能体经验的其他表征形式。在决策周期的规划阶段，这些过往情景可被检索进工作记忆以辅助推理；智能体也可将工作记忆中的新经验写入情景记忆，作为一种学习形式（第 4.5 节）。

- **语义记忆（Semantic Memory）**：语义记忆存储智能体关于世界以及关于自身的知识。利用检索辅助推理或决策的传统 NLP 与 RL 方法，通常从外部数据库初始化语义记忆以提供知识支撑。例如，NLP 中的检索增强方法（Lewis et al., 2020; Borgeaud et al., 2022; Chen et al., 2017）可视为从非结构化文本（如维基百科）构成的语义记忆中进行检索；RL 中的“阅读以学习（Reading to Learn）”方法（Branavan et al., 2012; Narasimhan et al., 2018; Hanjie et al., 2021; Zhong et al., 2021）则将游戏手册与事实作为语义记忆来影响策略。上述案例本质上使用的是固定且只读的语义记忆，而语言智能体还可以将 LLM 推理得到的新知识写入语义记忆（第 4.5 节），从而在经验积累中增量式构建世界知识。

- **程序记忆（Procedural Memory）**：语言智能体包含两种形态的程序记忆：隐式存储在 LLM 权重中的知识，以及显式编写在智能体代码中的知识。智能体代码又可进一步分为两类：实现各类动作的过程（推理、检索、接地与学习过程），以及实现决策过程本身的代码（第 4.6 节）。在决策周期中，智能体可通过推理动作访问 LLM，并检索和执行各类基于代码的过程。与初始时可以为空甚至缺省的情景记忆或语义记忆不同，程序记忆必须由设计者在初始阶段配置恰当的代码，才能启动（Bootstrap）智能体运行。最后，尽管通过向程序记忆写入内容来学习新动作在原理上可行（第 4.5 节），但其风险远高于写入情景记忆或语义记忆，因为修改代码极易引入漏洞（Bugs），甚至可能使智能体违背设计者的初衷。

### 4.2 接地动作（Grounding Actions）

接地过程负责执行外部动作，并将环境反馈处理为文本存入工作记忆。这实际上把智能体与外部世界的交互简化为一种具有文本观测与文本动作的“文字游戏（Text Game）”。我们将外部环境划分为三类：

- **物理环境（Physical Environments）**：物理具身（Physical Embodiment）是 AI 智能体最早设想的形态（Nilsson, 1984）。它涉及将感知输入（视觉、听觉、触觉）处理为文本观测（例如通过预训练图像描述模型），并通过接收语言指令的机器人规划器作用于物理环境。LLM 的最新进展催生了大量机器人研究项目（Ahn et al., 2022; Liang et al., 2023a; Singh et al., 2023; Palo et al., 2023; Ren et al., 2023），将 LLM 用作机器人的“大脑”以在物理世界中生成动作或规划。针对感知输入，通常使用视觉语言模型将图像转化为文本（Alayrac et al., 2022; Sumers et al., 2023），从而为 LLM 提供额外上下文（Driess et al., 2023; Huang et al., 2023; Brohan et al., 2022; Brohan et al., 2023）。

- **与人类或其他智能体对话（Dialogue with Humans or Other Agents）**：经典的语言交互使智能体能够接受人类指令（Winograd, 1972; Tellex et al., 2011; Chen and Mooney, 2011; Bisk et al., 2016）或向人类学习（Nguyen et al., 2021; Sumers et al., 2022; Sumers et al., 2021; Wang et al., 2016）。具备语言生成能力的智能体可以主动寻求帮助（Ren et al., 2023; Nguyen et al., 2022b; Nguyen et al., 2019; Nguyen and Daumé III, 2019）或请求澄清（Biyik and Palan, 2019; Sadigh et al., 2017; Padmakumar et al., 2022; Thomason et al., 2020; Narayan-Chen et al., 2019），亦可用于娱乐或情感陪伴（Zhang et al., 2020; Zhou et al., 2018; Pataranutaporn et al., 2021; Hasan et al., 2023; Ma et al., 2023）。近期研究还探索了多语言智能体之间的交互，用于社会仿真（Park et al., 2023; Jinxin et al., 2023; Gao et al., 2023）、辩论（Chan et al., 2023; Liang et al., 2023b; Du et al., 2023）、安全性提升（Irving et al., 2018）以及协作式任务求解（Qian et al., 2023; Wu et al., 2023; Hong et al., 2023a; Dong et al., 2023）。

- **数字环境（Digital Environments）**：包括与电子游戏（Hausknecht et al., 2020; Côté et al., 2019; Shridhar et al., 2020; Wang et al., 2022a; Liu et al., 2023e）、API（Schick et al., 2023; Yao et al., 2022b; Parisi et al., 2022; Tang et al., 2023b）、网站（Shi et al., 2017; Nakano et al., 2021; Yao et al., 2022a; Zhou et al., 2023b; Gur et al., 2023; Deng et al., 2023）以及通用代码执行环境（Yang et al., 2023; Le et al., 2022; Ni et al., 2023）的交互。此类数字接地方式比物理交互或人类交互成本更低、速度更快，因而成为语言智能体极为便利的试验场，近年来备受密集研究。特别地，对于需要外部知识或计算增强的 NLP 任务，无状态的数字 API（如搜索引擎、计算器、翻译器）常被封装为“工具（Tools）”（Parisi et al., 2022; Schick et al., 2023; Xu et al., 2023a; Tang et al., 2023b; Qin et al., 2023），它们可被视作特殊的“单次使用（Single-Use）”数字环境。

### 4.3 检索动作（Retrieval Actions）

在 CoALA 中，检索过程（Li et al., 2022a; Gu et al., 2018）负责将信息从长期记忆读取至工作记忆。根据信息形态与记忆类型的不同，检索可通过基于规则的检索、稀疏检索或稠密检索等多样化方式实现。例如，Voyager（Wang et al., 2023a）通过稠密检索从技能库加载基于代码的技能以与《我的世界》（Minecraft）世界交互——实质上是从程序记忆中检索接地过程。Generative Agents（Park et al., 2023）结合近期度（基于规则）、重要性（基于推理）与相关性（基于向量嵌入）评分，从情景记忆中检索相关事件。DocPrompting（Zhou et al., 2022a）提出利用函数库文档辅助代码生成，这可视为从语义记忆中检索知识。尽管检索在人类决策中起着关键作用（Zhou et al., 2023a; Zhao et al., 2022），但自适应、上下文敏感的记忆召回在语言智能体中仍缺乏充分研究。我们将在第 6 节提出，将决策与检索进行原则性融合是未来的重要研究方向。

### 4.4 推理动作（Reasoning Actions）

推理使语言智能体能够加工工作记忆中的内容以生成新信息。与检索（从长期记忆读取至工作记忆）不同，推理直接从工作记忆读取并写回工作记忆。这使得智能体能够对最新观测（Yao et al., 2022b; Peng et al., 2023）、最近轨迹（Shinn et al., 2023）或从长期记忆检索出的信息（Park et al., 2023）进行总结并提炼洞见。推理既可用于支撑学习（将结果写入长期记忆），也可用于支撑决策（将结果作为额外上下文供后续 LLM 调用使用）。

### 4.5 学习动作（Learning Actions）

学习通过向长期记忆写入信息而发生，其涵盖了一系列多样化的过程。

- **用经验更新情景记忆（Updating Episodic Memory with Experience）**：RL 智能体常存储回合轨迹以更新参数化策略（Blundell et al., 2016; Pritzel et al., 2017）或构建非参数化策略（Ecoffet et al., 2019; Tuyls et al., 2022）。对语言智能体而言，写入情景记忆的新增经验可在后续被检索出来，作为推理或决策的参考示例与依据（Weston et al., 2014; Rubin et al., 2021; Park et al., 2023）。

- **用知识更新语义记忆（Updating Semantic Memory with Knowledge）**：近期研究（Shinn et al., 2023; Park et al., 2023）应用 LLM 对原始经验展开推理，并将所得推论存入语义记忆。例如，Reflexion（Shinn et al., 2023）利用 LLM 对失败回合进行反思，并将结果（如“厨房里没有洗碗机”）作为语义知识保存下来，附加到后续回合的 LLM 上下文中以求解任务。此外，机器人领域的研究（Chen et al., 2023a）利用视觉语言模型构建环境的语义地图，以便后续查询并执行指令。

- **更新 LLM 参数（程序记忆）（Updating LLM Parameters — Procedural Memory）**：LLM 的权重表征着隐式程序知识，可通过在智能体生命周期内进行微调（Fine-Tuning）来适配特定领域。此类微调可通过监督学习（Liu et al., 2023c; Zhang et al., 2023b）、模仿学习（Hussein et al., 2017）、基于环境反馈的强化学习（Sutton and Barto, 2018）、人类反馈强化学习（RLHF；Christiano et al., 2017; Ouyang et al., 2022; Nakano et al., 2021）或 AI 反馈强化学习（Bai et al., 2022; Liu et al., 2023f）来实现。经典的 LLM 自改进方法（Huang et al., 2022a; Zelikman et al., 2022）采用一致性等外部指标（Wang et al., 2022b）筛选用于微调的生成样本。在强化学习设定下，该方法可扩展为直接利用环境反馈：例如，XTX（Tuyls et al., 2022）定期在情景记忆中存储的高分轨迹上微调一个小语言模型，将其作为稳健的“利用（Exploitation）”策略，以便在随机环境中稳定抵达探索前沿。微调智能体的 LLM 是一种高成本的学习形式，因此目前的研究通常采用人工设定的固定学习周期（Schedules）；但随着训练效率提升——或者当智能体采用规模更小的子任务专用 LLM 时——未来或许可以让语言智能体自主决定何时以及如何微调其 LLM。

- **更新智能体代码（程序记忆）（Updating Agent Code — Procedural Memory）**：CoALA 允许智能体更新自身源代码，从而改变各模块过程的实现方式，具体可分为以下四类：
  - **更新推理过程**（如提示词模板；Gao et al., 2020; Zhou et al., 2022b）：例如，APE（Zhou et al., 2022b）从输入输出示例中推断出提示指令，并将其作为 LLM 提示词的一部分辅助任务求解。此类提示词更新可视为一种“学习如何推理（Learning to Reason）”。
  - **更新接地过程**（如基于代码的技能；Liang et al., 2023a; Ellis et al., 2021; Wang et al., 2023a）：例如，Voyager（Wang et al., 2023a）维护着一个课程技能库。值得注意的是，目前的方法主要局限于创建用于与外部环境交互的新代码技能。
  - **更新检索过程**：据我们所知，此类学习方式在近期语言智能体中尚未得到研究。检索通常被视为采用固定实现（如 BM25 或稠密检索）的基础动作，但查询/文档扩展（Nogueira et al., 2019; Wang et al., 2023c; Tang et al., 2023a）或检索蒸馏（Izacard et al., 2021）等研究或许能帮助语言智能体习得更优的检索过程。
  - **更新学习或决策过程**：最后，CoALA 智能体在理论上还可以学习新的学习过程或决策过程，从而获得极高的适应能力。然而一般而言，修改这些过程对于智能体的功能稳定性与价值对齐（Alignment）均存在较高风险。据我们所知，目前尚无任何语言智能体实现此类学习；我们将在第 6 节进一步讨论这一可能性。

与通常只固定单一学习方式（如 Q-learning、PPO 或 A3C）并通过更新模型参数来学习的传统 RL 智能体不同，语言智能体能够从多样化的学习过程中按需选择。这使其既能通过存储任务相关语言实现快速学习（比更新参数更廉价、更迅速），又能协同运用多种学习方式产生复合式的自改进效果（例如第 5 节将讨论的 Generative Agents）。

最后需要指出，尽管上文讨论主要聚焦于向记忆中“添加”内容，但对记忆进行“修改”与“删除”（即“遗忘 / Unlearning”的情形）在近期语言智能体中仍缺乏研究。我们将在第 6 节进一步探讨这些方向。

### 4.6 决策（Decision Making）

既然动作空间中囊括了多种动作（接地、学习、推理、检索），语言智能体究竟应当如何选择应用哪一个动作？这一职责由**决策过程（Decision-Making Procedure）**承担，它实质上就是智能体的顶层程序或“main”主程序。CoALA 将这一顶层程序组织为一系列**决策周期（Decision Cycles）**（图 4B），每个周期最终输出一个外部接地动作（第 4.2 节）或内部学习动作（第 4.5 节）。在每个周期中，程序代码定义了一组推理与检索动作序列，用于提议并评估备选方案（**规划阶段，Planning Stage**），随后执行所选动作（**执行阶段，Execution Stage**）——继而进入下一周期循环。

- **规划阶段（Planning Stage）**：在规划阶段，推理与检索可被灵活调用以提议、评估并选择动作；这些子阶段还可以相互交织或迭代进行，从而在采取外部动作之前先构建多步模拟推演（Tamari et al., 2020; Yao et al., 2023; Hao et al., 2023）。这一机制也使智能体能够迭代优化候选方案——例如利用 LLM 对其进行仿真推演、识别缺陷并提出针对性修正（Kirk et al., 2023; Shinn et al., 2023）。
  - **提议（Proposal）**：提议子阶段生成一个或多个候选动作。常见做法是利用推理（以及可选的检索）从 LLM 中采样一个（Huang et al., 2022c）或多个（Chen et al., 2021; Wang et al., 2022b）外部接地动作。对于动作集合有限的简单领域，提议阶段可能直接枚举全部动作（例如第 5 节中的 SayCan）。更复杂的智能体会采用 `if-else` 或 `while-if` 代码结构（Wang et al., 2023a; Park et al., 2023）；而在定义严密的领域中部署的智能体，则可借助结构化仿真器（Haslum et al., 2019）生成合理的模拟推演（Rollouts；Liu et al., 2023a; Dagan et al., 2023）。
  - **评估（Evaluation）**：当提议出多个动作时，评估子阶段为每个候选动作赋予一个价值评分。评分方式可采用启发式规则、LLM 对数概率 / 困惑度（Perplexity）值（Ahn et al., 2022）、学得的价值函数（Yao et al., 2020）、LLM 推理评分（Yao et al., 2023; Hao et al., 2023），或上述方法的组合。尤其值得一提的是，LLM 推理可以通过在内部模拟外部世界的接地反馈来辅助评估动作（Hao et al., 2023; Yang et al., 2023）。
  - **选择（Selection）**：给定候选动作集及其评分后，选择步骤要么从中选定一个动作予以执行，要么全部拒绝并回环至提议步骤。依据动作评分的形式不同，选择可通过 `argmax`、`softmax` 或多数投票（Majority Vote；Wang et al., 2022b）等方式完成。
- **执行（Execution）**：选定动作后，系统调用智能体源代码中对应的过程加以执行。依具体实现而定，这可能是一个外部接地动作（例如 API 调用；第 4.2 节），也可能是一个内部学习动作（例如写入情景记忆；第 4.5 节）。执行后，智能体可从环境中获得观测作为动作反馈，随后重新开始下一个决策周期。

从实证演进来看，许多早期语言智能体仅仅直接使用 LLM 提议单个动作（Schick et al., 2023）、提议一串动作序列（Huang et al., 2022b），或在不经过中间推理与检索的情况下评估固定动作集（Ahn et al., 2022）。后续研究（Yao et al., 2022b; Shinn et al., 2023; Xu et al., 2023b; Lin et al., 2023; Wang et al., 2023a; Park et al., 2023）则利用中间推理与检索来分析局势、制定并维护行动计划、依据环境反馈修正前一动作，并采用更复杂的流程来提议单个动作。最近，研究界已开始探索更为复杂的决策机制——通过迭代式提议与评估同时考量多个候选动作。这类过程多效仿经典规划算法：例如，Tree of Thoughts（Yao et al., 2023）与 RAP（Hao et al., 2023）分别使用 LLM 实现了广度优先/深度优先搜索（BFS/DFS）以及蒙特卡洛树搜索（Monte Carlo Tree Search，MCTS；Browne et al., 2012）。其中，LLM 既用于生成提议（即以某动作为条件进行模拟推演），也用于评估提议（即对所提动作的预期结果进行估值）。
