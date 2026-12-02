<!-- Part 1/2 of paper-codeact -->

Executable Code Actions Elicit Better LLM Agents

Skip to main content

      Report GitHub Issue
      ×

      Title:

Content selection saved. Describe the issue below:

      Description:

    Why HTML?

      Report Issue

      Back to Abstract

      Download PDF

      Contents

      Reading mode

      Colour theme

    License: CC BY 4.0

arXiv:2402.01030v4 [cs.CL] 07 Jun 2024

#
Executable Code Actions Elicit Better LLM Agents

Xingyao Wang

Affiliation: Department of Computer Science, University of Illinois Urbana-Champaign

Correspondence to: xingyao6@illinois.edu

  
Yangyi Chen

Affiliation: Department of Computer Science, University of Illinois Urbana-Champaign

  
Lifan Yuan

Affiliation: Department of Computer Science, University of Illinois Urbana-Champaign

  
Yizhe Zhang

Affiliation: Apple

  
Yunzhu Li

Affiliation: Department of Computer Science, University of Illinois Urbana-Champaign

  
Hao Peng

Affiliation: Department of Computer Science, University of Illinois Urbana-Champaign

  
Heng Ji

Affiliation: Department of Computer Science, University of Illinois Urbana-Champaign

Correspondence to: hengji@illinois.edu

Abstract

Large Language Model (LLM) agents, capable of performing a broad range of actions, such as invoking tools and controlling robots, show great potential in tackling real-world challenges.
LLM agents are typically prompted to produce actions by generating JSON or text in a pre-defined format, which is usually limited by constrained action space (e.g., the scope of pre-defined tools) and restricted flexibility (e.g., inability to compose multiple tools).
This work proposes to use executable Python code to consolidate LLM agents’ actions into a unified action space (CodeAct).
Integrated with a Python interpreter, CodeAct can execute code actions and dynamically revise prior actions or emit new actions upon new observations through multi-turn interactions.
Our extensive analysis of 17 LLMs on API-Bank and a newly curated benchmark shows that CodeAct outperforms widely used alternatives (up to 20% higher success rate).
The encouraging performance of CodeAct motivates us to build an open-source LLM agent that interacts with environments by executing interpretable code and collaborates with users using natural language.
To this end, we collect an instruction-tuning dataset CodeActInstruct that consists of 7k multi-turn interactions using CodeAct.
We show that it can be used with existing data to improve models in agent-oriented tasks without compromising their general capability.
CodeActAgent, finetuned from Llama2 and Mistral, is integrated with Python interpreter and uniquely tailored to perform sophisticated tasks (e.g., model training) using existing libraries and autonomously self-debug11
          1

        The code, data, model, and demo are available at https://github.com/xingyaoww/code-act..

Keywords: Machine Learning, ICML

## 1 Introduction

Figure 1: Comparison between CodeAct and Text / JSON as action. (top) Illustrative example comparing different actions. (bottom) Quantitative results on M3ToolEval (§2.3).

Large Language Models (LLMs) have emerged as a pivotal breakthrough in natural language processing (NLP).
When augmented with action modules that allow access to APIs, their action space expands beyond conventional text processing, allowing LLMs to acquire capabilities such as tool invocation and memory management (Mialon et al., 2023; Schick et al., 2023) and venture into real-world tasks such as controlling robots (Ahn et al., 2022; Huang et al., 2023; Ma et al., 2023) and performing scientific experiments (Bran et al., 2023).

We inquire: how to effectively expand LLM agents’ action space for solving complex real-world problems?
Much existing research has examined using text (Yao et al., 2022b; Park et al., 2023, inter alia) or JSON (Qin et al., 2023b; Chase, 2022, inter alia) to produce actions (e.g., tool uses in Fig. 1 top left).
However, both methods typically suffer from constrained scope of action spaces (actions are usually tailored for specific tasks) and restricted flexibility (e.g., inability to compose multiple tools in a single action).
As an alternative approach, several work (Liang et al., 2022; Singh et al., 2023; Wang et al., 2023a) demonstrate the potential of using LLMs to generate code to control robots or game characters.
However, they typically rely on pre-specified control primitives and hand-engineered prompts and, more importantly, struggle to dynamically adjust or emit actions based on new environmental observation and feedback.

This work proposes CodeAct, a general-purpose framework that allows LLMs to generate executable Python code as actions (Fig. 1 top right).
CodeAct is designed to handle a variety of applications and comes with unique advantages:

- (1)

Integrated with a Python interpreter, CodeAct can execute code actions and dynamically adjust prior actions or emit new action based on observations (e.g., code execution results) it receives through multiple turns of interactions.

- (2)

Code actions allow LLM to leverage existing software packages. CodeAct can use readily available Python packages for an expanded action space instead of hand-crafted task-specific tools (Yuan et al., 2023; Shen et al., 2023). It also allows LLM to use automated feedback (e.g., error messages) implemented in most software to improve task-solving by self-debugging its generated code (Chen et al., 2023b; Wang et al., 2023d).

- (3)

Code data is widely used in pre-training today’s LLMs (Yang et al., 2024b).
These models are already familiar with structured programming languages, allowing cost-effective adoption of CodeAct.

- (4)

Compared to JSON and text with a pre-defined format, code inherently supports control and data flow, allowing for the storage of intermediate results as variables for reuse and the composition of multiple tools to perform complex logical operations (e.g., if-statements, for-loops) with one piece of code, thereby unlocking LLMs’ potential to tackle complex tasks by leveraging its pre-trained knowledge of programming.
In Fig. 1, an LLM using with CodeAct (top right) can apply the same sequence of tools (e.g., passing one tool’s output as input to another tool using the data flow feature) to all inputs through for-loops (i.e., control flow feature) with one action; while text or JSON have to take action for every input (top left).

Our extensive experiments with 17 LLMs (including both open-source and proprietary ones) confirm the above benefits (3
& 4) of CodeAct.
To demonstrate benefit (3), our first experiment (§2.2) compares CodeAct to baselines on basic tasks involving atomic tool use (i.e., only one tool is used per action), ablating the control and data flow advantage offered by CodeAct.
The results show that, for most LLMs, CodeAct achieves comparable or better performance than the baselines.
CodeAct’s performance gains are more prominent on complex tasks, as demonstrated in our second experiment (benefit 4).
We curate a new benchmark consisting of 82 human-curated tasks that typically require multiple calls to multiple tools in multi-turn interactions (M3ToolEval; §2.3).
Problems in this benchmark often require intricate coordination and composition of multiple tools.
With its strengths in control and data flow, CodeAct achieves up to a 20% absolute improvement over baselines on the success rate of solving the problems while requiring up to 30% fewer actions.
These performance gains widen as the capabilities of the LLMs increase (Fig. 1 bottom).

The promising performance of CodeAct motivates an open-source LLM agent that can effectively act through CodeAct, and collaborate with humans through natural language.
To this end, we collect an instruction-tuning dataset CodeActInstruct consisting of 7k high-quality multi-turn interaction trajectories with CodeAct (§3.1).
CodeActInstruct is motivated by a general agent framework consisting of agent, user, and environments (Fig. 2) and focuses on agent-environment interactions with the computer (information seeking, software package use, external memory) and the physical world (robot planning).
On CodeActInstruct, we perform careful data selection to promote the capability of improving from multi-turn interaction (e.g., self-debug).
We show that CodeActInstruct can be used with commonly used instruction tuning data to improve the models’ performance in agent tasks without compromising their general capabilities (e.g., knowledge-based QA, coding, instruction following, §3.2).
Our model, dubbed CodeActAgent, is finetuned from LLaMA-2 (Touvron et al., 2023) and Mistral-7B (Jiang et al., 2023) and improves on out-of-domain agent tasks with not only CodeAct, but also text action in a pre-defined format (§3.2).

CodeAct can further benefit from multi-turn interactions and existing software (benefit 1 & 2, §2.4).
As shown in Fig. 3, CodeActAgent, designed for seamless integration with Python, can carry out sophisticated tasks (e.g., model training, data visualization) using existing Python packages. Error messages from the environment further enable it to rectify errors autonomously through self-debugging in multi-turn interaction.
Thanks to LLM’s extensive programming knowledge acquired during pre-training, these are achieved without needing in-context demonstrations, reducing the human efforts for adapting CodeActAgent to different tasks.

Table 1:
The benefit of CodeAct compared to using Text/JSON for LLM action.

CodeAct for LLM action

JSON or Text for LLM action

Availability of Data

✔Large quantity of code available1 for pre-training

✗Data curation required for particular format

Complex Operation (e.g., looping, composition of multiple tools)

✔Natively supported via control and data flow

✗Requires careful engineering if feasible (e.g., define new tools to mimic if-statement)

Availability of Tools

✔Can directly use existing software packages2

✗Requires human effort to curate tools from scratch or existing software

Automated Feedback

✔Feedback mechanism3 (e.g., traceback) is already implemented as an infrastructure for most programming languages

✗Requires human effort to provide feedback or re-route feedback from the underlying programming language used to implement the tools

- 1

Including code demonstrating useful behaviors for LLM agents (e.g., task decomposition, coordination of multiple function calls to different tools).

- 2

Human-written Python packages covering a wide range of applications are available on https://pypi.org/.

- 3

For example, in Python, errors and exceptions (https://docs.python.org/3/tutorial/errors.html) are available. Most software provides error messages in natural language to help human programmers debug their code. CodeAct enables LLM to use them directly.

## 2 CodeAct Makes LLMs Better Agents

In this section, we first describe CodeAct framework (§2.1) and provide empirical evidence that supports the choice of CodeAct.
We focus on Python as the programming language for CodeAct due to its popularity (ranked top-1 at (TIOBE Index, 2024)) and numerous open-source packages.
We aim to answer several research questions (RQs) using 17 off-the-shelf LLMs. In §2.2, we examine RQ1: Does LLMs’ familiarity with code due to a large amount of code pre-training data bring CodeAct advantages over text and JSON?
We discuss RQ2 in §2.3: Does CodeAct benefit from Python’s innate control and data flow feature in complex problems?
Finally, as an additional benefit, we discuss how using CodeAct further enhances LLM agents by enabling multi-turn interactions and allowing them to access existing software in §2.4 and Fig. 3.

Figure 2: General agent multi-turn interaction framework that describes the role of CodeAct and motivates the construction of our data mixture. CodeActInstruct focuses on the agent-environment interactions and specifically filters for the self-improved planning behavior, while general conversation data we include focuses on agent-user interaction (§3.1).

### 2.1 What is CodeAct?

In Fig. 2, we first introduce a general multi-turn interaction framework for LLM agents’ real-world usage that considers three roles (Yang et al., 2024c): agent, user, and environment.
We define interaction as the information exchange between the agent and an external entity (user or environment).
For each turn of interaction, the agent receives an observation (input) either from the user (e.g., natural language instruction) or the environment (e.g., code execution result), optionally planning for its action through chain-of-thought (Wei et al., 2022), and emits an action (output) to either user in natural language or the environment.
CodeAct employs Python code to consolidate all actions for agent-environment interaction. In CodeAct, each emitted action to the environment is a piece of Python code, and the agent will receive outputs of code execution (e.g., results, errors) as observation.
We include an example prompt of CodeAct in §E.

### 2.2 CodeAct Shows the Promise as a Strong Tool Use Framework

In this section, we perform a controlled experiment to understand which format (text, JSON, CodeAct) is more likely to lead an LLM to generate correct atomic tool calls.
The performance in this experiment reflects LLM’s familiarity with the corresponding format.
We hypothesize that using CodeAct to call tools is a more natural way to use tools for the models, which typically have extensive exposure to code data during their training.

Setup.
We re-purpose API-Bank (Li et al., 2023) and test LLMs’ API-calling performance, comparing CodeAct, JSON, and text actions.
For each evaluation instance, we instruct LLM to generate one atomic tool call in the format of a Python function call, JSON object, or text expression in a pre-defined format. A concrete example is shown in Tab. A.6.
We use API-Bank’s level-1 instructions and the provided toolset. To evaluate API-calling, we follow their correctness metric, matching the ground-truth API outputs with the actual model-generated API’s execution outputs.

Results.
We present results in Tab. 3.
For most LLMs, CodeAct achieves comparable or better performance even in atomic actions (the simplistic tool use scenario) where its control and data flow strengths are ablated.
Compared to closed-source LLMs, CodeAct’s improvements are more prominent in open-source models. Furthermore, code data is usually more accessible for fine-tuning open-source LLMs than the specialized JSON or text tool-calling format.
Although JSON is consistently weaker than other approaches for open-source models, it achieves decent performance with closed-source LLMs, indicating that these closed-source models may have gone through targeted fine-tuning toward their JSON capabilities.
These results suggest optimizing for CodeAct is a better route for open-source LLMs than alternatives to improve their tool-use capabilities, as they already show good initial CodeAct capability due to extensive exposure to code data during pre-training.

Table 2:
Atomic API call correctness on API-Bank.
The best performance is bolded, and the second-best is underlined.

Correctness (%, ↑\uparrow)

Format of Action
CodeAct
JSON
Text

Open-source LLMs

CodeLlama-7b-Instruct-hf
12.512.5
12.012.0
17.0\mathbf{17.0}

CodeLlama-13b-Instruct-hf
11.811.8
7.87.8
14.0\mathbf{14.0}

CodeLlama-34b-Instruct-hf
17.3\mathbf{17.3}
12.012.0
16.816.8

Llama-2-7b-chat-hf
28.8\mathbf{28.8}
11.311.3
25.825.8

Llama-2-13b-chat-hf
38.1\mathbf{38.1}
8.58.5
37.337.3

Llama-2-70b-chat-hf
35.635.6
14.314.3
37.6\mathbf{37.6}

Mistral-7B-Instruct-v0.1
2.52.5
2.32.3
3.0\mathbf{3.0}

lemur-70b-chat-v1
58.6\mathbf{58.6}
46.646.6
56.156.1

Closed-source LLMs

claude-2
76.7\mathbf{76.7}
59.459.4
73.773.7

claude-instant-1
75.2\mathbf{75.2}
64.964.9
73.273.2

gemini-pro
70.470.4
73.2\mathbf{73.2}
71.271.2

gpt-3.5-turbo-0613
74.4\mathbf{74.4}
73.973.9
73.473.4

gpt-3.5-turbo-1106
75.475.4
78.4\mathbf{78.4}
73.473.4

gpt-4-0613
75.475.4
82.0\mathbf{82.0}
74.474.4

gpt-4-1106-preview
76.776.7
82.7\mathbf{82.7}
73.473.4

text-davinci-002
69.2\mathbf{69.2}
59.659.6
57.457.4

text-davinci-003
75.475.4
76.9\mathbf{76.9}
69.769.7

Frequency of Best-Performing Format ↑\uparrow

Open-source
\mathbf{4}
00
44

Closed-source
44
\mathbf{5}
00

Overall
\mathbf{8}
5¯\underline{5}
44

Table 3: Success rates (higher the better) and average turns required per instance (lower the better) on M3ToolEval. The best results for each model are bolded, and the second-best ones are underlined.

Success Rate (%, ↑\uparrow)

Avg. Turns (↓\downarrow)

Format of Action
CodeAct
JSON
Text

CodeAct
JSON
Text

Open-source LLMs

CodeLlama-7b-Instruct-hf
4.9\mathbf{4.9}
2.42.4
2.42.4

9.7\mathbf{9.7}
9.99.9
9.99.9

CodeLlama-13b-Instruct-hf
4.9\mathbf{4.9}
4.9\mathbf{4.9}
4.9\mathbf{4.9}

9.89.8
9.89.8
9.7\mathbf{9.7}

CodeLlama-34b-Instruct-hf
2.4\mathbf{2.4}
0.00.0
0.00.0

9.9\mathbf{9.9}
10.010.0
10.010.0

Llama-2-7b-chat-hf
0.00.0
1.21.2
2.4\mathbf{2.4}

8.9\mathbf{8.9}
9.59.5
9.69.6

Llama-2-13b-chat-hf
0.0\mathbf{0.0}
0.0\mathbf{0.0}
0.0\mathbf{0.0}

9.7\mathbf{9.7}
10.010.0
10.010.0

Llama-2-70b-chat-hf
11.0\mathbf{11.0}
3.73.7
3.73.7

9.1\mathbf{9.1}
9.89.8
9.89.8

Mistral-7B-Instruct-v0.1
0.00.0
3.7\mathbf{3.7}
1.21.2

10.010.0
9.8\mathbf{9.8}
9.99.9

lemur-70b-chat-v1
13.413.4
15.9\mathbf{15.9}
12.212.2

9.1\mathbf{9.1}
9.39.3
9.49.4

Closed-source LLMs

claude-2
54.9\mathbf{54.9}
39.039.0
29.329.3

7.2\mathbf{7.2}
8.38.3
8.58.5

claude-instant-1
20.720.7
31.7\mathbf{31.7}
24.424.4

8.88.8
8.6\mathbf{8.6}
8.98.9

gemini-pro
22.0\mathbf{22.0}
19.519.5
11.011.0

8.8\mathbf{8.8}
9.19.1
9.59.5

gpt-3.5-turbo-0613
51.2\mathbf{51.2}
26.826.8
20.720.7

7.0\mathbf{7.0}
8.88.8
9.29.2

gpt-3.5-turbo-1106
29.3\mathbf{29.3}
15.915.9
14.614.6

8.4\mathbf{8.4}
9.09.0
9.09.0

gpt-4-0613
67.1\mathbf{67.1}
56.156.1
45.145.1

6.6\mathbf{6.6}
7.67.6
8.08.0

gpt-4-1106-preview
74.4\mathbf{74.4}
52.452.4
53.753.7

5.5\mathbf{5.5}
7.67.6
7.77.7

text-davinci-002
4.94.9
4.94.9
8.5\mathbf{8.5}

9.79.7
9.89.8
9.6\mathbf{9.6}

text-davinci-003
20.7\mathbf{20.7}
18.318.3
7.37.3

9.29.2
9.0\mathbf{9.0}
9.69.6

Frequency of Best-performing Format ↑\uparrow

Open-source
\mathbf{5}
44
33

\mathbf{6}
11
11

Closed-source
\mathbf{7}
11
11

\mathbf{6}
22
11

Overall
\mathbf{12}
5
44

\mathbf{12}
33
22

### 2.3 CodeAct Gets More Done with Fewer Interactions

In this section, we investigate whether LLM agents can benefit from the control and data flow of code on problems that require complex patterns of tool use.

M3ToolEval.
As shown in Tab. A.7, to the best of our knowledge, no existing tool-use benchmarks contain complex tasks requiring the composition of multiple tools while supporting evaluating different action formats. Hence, we curate a benchmark M3ToolEval to fill this gap, which evaluates LLMs’ capabilities in solving complex tasks that typically require multiple calls to multiple tools in multi-turn interactions.
It contains 82 human-curated instances, spanning tasks including web browsing, finance, travel itinerary planning, science, and information processing.
Each domain is accompanied by a unique set of manually crafted tools.
We intentionally keep the prompt simple (examples in §F) and avoid providing any demonstration to test the LLM’s zero-shot ability to use tools, similar to how a novice user without knowledge of few-shot prompting would use the model.

Setup.
We allow the model to generate fully functional Python code that enables control and data flow (e.g., if-statement, for-loop). We follow the action format for JSON and text described in Tab. A.6.
Within each turn, the model can either emit an action or propose an answer to be verified by an exact match with the ground-truth solution.
The interaction will terminate when a maximum of 10 interaction turns are reached or a correct solution has been submitted, similar to (Wang et al., 2023e).

Metric. We measure the success rate by calculating the percentage of the model proposed answers that match the ground-truth solutions. We also include the avg. turns metric: the average number of turns on all evaluated instances.

Quantitative Results on M3ToolEval.
We include full results in Tab. 3 and a subset of results for visualization in Fig. 1.
CodeAct generally has a higher task success rate (12 out of 17 evaluated LLMs), similar to the trend in §2.2. Moreover, using CodeAct requires a lower average number of turns (12 out of 17 evaluated LLMs).
For example, the best model gpt-4-1106-preview achieves a 20.720.7% absolute improvement compared to the next best action format (text) while requiring 2.12.1 fewer interaction turns on average.
However, there is still a significant gap in terms of absolute CodeAct performance between open- and closed-source LLMs as the best open-source model achieving 13.4% while the best closed-source model gpt-4-1106-preview 74.4%. This is potentially due to open-source models’ weak task-solving capability and inability to follow complex instructions without demonstration, suggesting an urgent need to improve open-source LLMs for practical, real-world tasks under the zero-shot setting.

Figure 3: Example multi-turn interaction with Python packages using CodeActAgent (Mistral-7b). No in-context demonstrations are provided to the model. Some messages are omitted for space.
See https://chat.xwang.dev/r/Vqn108G for complete interaction.

### 2.4 CodeAct Benefits from Multi-turn Interactions and Existing Software Packages

In Fig. 3, we show how an LLM agent can integrate with Python (i.e., CodeActAgent we trained in §3.2) and use existing software to perform complex tasks in multi-turn interactions.
Thanks to its extensive knowledge of Python learned during pre-training, the LLM agent can automatically import the correct Python libraries to solve tasks without requiring user-provided tools or demonstrations.
As illustrated in Fig. 3, CodeActAgent can use Pandas to download and process tabular data, use Scikit-Learn for machine learning train-test data split and regression model training, and use Matplotlib for data visualization.
Furthermore, using the interactive Python interpreter for code execution allows automated error messages that help the LLM agent ‘self-debug’ their actions in a multi-turn interaction and eventually complete the human user’s request correctly.

## 3 Empowering Open-source LLM Agent to be Better at CodeAct

The promising results achieved by CodeAct motivate us to build an open-source LLM agent that can both interact with environments through CodeAct and communicate with humans using language.
To improve open-source LLMs’ CodeAct capability, in §3.1, we introduce CodeActInstruct, an instruction finetuning dataset that contains agent-environment interaction trajectories.
We discuss data selection procedures in §3.1 to promote improvement from interaction behavior.
Additionally, we show that CodeAct can be used together with existing agent-user conversation data (§3.1) to balance the dialog capability of the resulting LLM.
Our model CodeActAgent, finetuned from LLaMA-2 (Touvron et al., 2023) and Mistral-7B (Jiang et al., 2023) on a mixture of CodeActInstruct and general conversations, improves CodeAct performances without hurting LLM’s general performance on a diverse suite of tasks (§3.2).

### 3.1 CodeActInstruct: Agent-Environment Interactions

We consider four main use cases in agent-environment interaction and repurpose five existing datasets across different domains to generate trajectories:

- •

Information Seeking: We use a training subset of HotpotQA (Yang et al., 2018) to generate information-seeking trajectories, where LLMs use the wikipedia_search API (provided as a Python function) to search for information to answer questions.

- •

Software Package (Tool) Usage: We use the training set of code generation problems in APPS (Hendrycks et al., 2021a) and math problems in MATH (Hendrycks et al., 2021b). The code generation tasks already involve importing packages and/or creating new tools by defining a new Python function. For MATH, we provide an in-context demonstration of importing Python packages (e.g., sympy for symbolic math) for problem-solving.

- •

External Memory: We repurpose the training subset of WikiTableQuestion (Pasupat & Liang, 2015) and tweak it into two variants of tabular reasoning tasks that require accessing external memory: (1) SQL-based, requiring the LLM to interact with an SQL database through sqlite3 package to answer the question via SQL execution; (2) Pandas-based, requiring the model to interact with pandas tables to perform data operations (e.g., select, filter). Examples of instructions can be found in §G.3.1.

- •

Robot Planning: We use ALFWorld (Shridhar et al., 2020), a text-only embodied environment simulator, to generate trajectories that use robot-control APIs (repurposed as Python function) to complete household tasks. Following MINT (Wang et al., 2023e), we provide an in-context demonstration to encourage the use of for-loop and if-statement code blocks to automate repetitive operations (e.g., searching for items by visiting different locations).

Data Down-sampling.
We down-sample each dataset by keeping only the most challenging instances, aiming to make trajectory generation more efficient and cost-effective. Furthermore, it also helps remove simple instances that existing LLMs can already solve.
The statistics of the filtered dataset can be found in Tab. A.9. Please refer to §G.1 for details about the down-sample process.

Repurpose Data for Multi-turn Interaction.
Some datasets (APPS, MATH, WikiTableQuestions) are initially single-turn problems that expect one solution per instruction, whereas, in a realistic agent use case, we often require multi-turn interaction to complete each task (Fig. 1 top).
Following MINT (Wang et al., 2023e), we repurpose single-turn problems into multi-turn ones by allowing LLM to interact with the environment for multiple turns before it decides to submit one solution for evaluation.
Specifically for code generation problems, we provide an in-context example to guide LLMs to test their solution on provided test cases before they submit the solution.
Metrics from the original data will evaluate the submitted solution to determine its correctness. We include examples in §G.3.

Trajectory Generation.
We use MINT’s evaluation framework (Wang et al., 2023e) to generate interaction trajectories for the aforementioned datasets and determine the correctness of each trajectory.
We run gpt-3.5-turbo-0613 from OpenAI, claude-1-instant and claude-2 from Anthropic on down-sampled data, except code generation, which we use a longer-context version of GPT-3.5 (gpt-3.5-turbo-0613-16k) due to the long-context requirement of the self-debugging process.
On a subset of problems that none of these models can solve, we use gpt-4-0613 to generate trajectories.

Enhancing Agent’s Capabilities of Improving from Interaction.

We select a high-quality subset of all the generated trajectories from CodeActInstruct to promote the agent’s ability to improve the next action based on prior observations (e.g., self-debugging from code execution error message, a planning capability in Fig. 2).
To achieve this, we selectively preserve those trajectories wherein the model initially encounters errors but rectifies these inaccuracies in later interactions.
For these instances, the LLM typically engages in self-reflection following the initial error, thereby proactively enhancing its future actions.
Other filtering details are discussed in §G.2.
On all trajectories generated, we keep 411 trajectories from gpt-4-0613 and 6728 trajectories from gpt-3.5 and claude.
The statistics of the resulting dataset CodeActInstruct are shown in Tab. 4.

Table 4: Statistics of our training mixture and comparison with prior work. Please refer to §3.1 for details about CodeActInstruct and general conversation data. Token statistics are computed using Llama-2 tokenizer.

Data Mixture
Data Type
Data Name
# of Data Instances
# of Total Tokens
Avg. Tokens Per Instance

Prior Work
-
FireAct (Chen et al., 2023a)
2,0632,063
542,176542,176
262.81262.81

-
AgentInstruct (Zeng et al., 2023)
1,8661,866
2,517,7852,517,785
1349.301349.30

CodeActInstruct (Ours)
Information Seeking
HotpotQA (Yang et al., 2018)
1,6641,664
2,472,2272,472,227
1485.711485.71

Software Packages (Tool)
MATH (Math, (Hendrycks et al., 2021b))
1,7321,732
1,719,4671,719,467
992.76992.76

Software Packages (Tool)
APPS (Code, (Hendrycks et al., 2021a))
647647
1,235,4721,235,472
1909.541909.54

External Memory
WikiTableQuestion (Pasupat & Liang, 2015)
1,0651,065
1,316,2461,316,246
1235.911235.91

Robot Planning
ALFWorld (Shridhar et al., 2020)
2,0312,031
3,838,2693,838,269
1889.841889.84

Total
7,139\mathbf{7,139}
10,581,681\mathbf{10,581,681}
1482.24\mathbf{1482.24}

General Conversation
Single-Turn Reasoning
OpenOrca (Sub-sampled, (Lian et al., 2023))
50,00050,000
14,034,15214,034,152
280.68280.68

Multi-Turn Conversations
ShareGPT (Sub-sampled, (Anonymous, 2023))
10,00010,000
17,933,86117,933,861
1793.391793.39

Multi-Turn Conversations
ShareGPT (GPT-4, (OpenChat, 2023))
4,5834,583
18,195,87818,195,878
3970.303970.30

Multi-turn Reasoning
CapyBara (LDJnr, 2023)
4,6474,647
4,982,4354,982,435
1072.181072.18

Total
69,230\mathbf{69,230}
55,146,326\mathbf{55,146,326}
796.57\mathbf{796.57}

Comparing CodeActInstruct with Prior Work.
Compared with prior work AgentInstruct (Zeng et al., 2023) and FireAct (Chen et al., 2023a) that mainly focus using text as action, CodeActInstruct results in models that are more practical in real-world implementation, as such models using CodeAct can directly interact with Python interpreters and open-source toolkits (Fig. 3), reducing the development effort for action parsing and tool creations.
CodeActInstruct is systematically constructed following the general agent framework (Fig. 2).
It covers diverse domains (e.g., compared to FireAct that only considers QA-task and search API), contains quality data (e.g., promotes agent’s capability of self-debug) and of larger size (3.8x / 3.5x more data trajectories and 5x / 19x more tokens compared to AgentInstruct / FireAct respectively in Tab. 4).
As we empirically show in Tab. 5, the resulting model (same backbone) of CodeActInstruct achieves 24% and 119% relative improvement compared to AgentInstruct and FireAct.

CodeActInstruct Can Be Used With Existing Agent-User Conversation Data.

We use a sub-sampled set of OpenOrca (Lian et al., 2023) that focuses on single-turn chain-of-thought (CoT) reasoning, ShareGPT (Anonymous, 2023; OpenChat, 2023) from two sources that contain multi-turn conversations between human and LLM, and CapyBara (LDJnr, 2023) that focuses on reasoning in multi-turn conversations.
Statistics and down-sampling details can be found in Tab. 4 and §C.

Table 5:
Evaluation results for CodeActAgent. The best results among all open-source LLMs are bolded, and the second-best results are underlined.
ID and OD stand for in-domain and out-of-domain evaluation correspondingly.
Overall averaged performance normalizes the MT-Bench score to be consistent with other tasks and excludes in-domain tasks for fair comparison.

Agent Tasks

Generic Tasks

Overall

Code as Action

Text as Action (OD)

(OD)

Average

Model
Size
MINT (ID)
MINT (OD)
M3ToolEval (OD)

Miniwob++
SciWorld

MMLU
HumanEval
GSM8K
MTBench

Open-source LLMs (LLaMA-2-based)

Llama2 Base
7B
-∗
-∗
-∗

-∗
-∗

45.345.3
12.812.8
14.614.6
-∗

-∗

Llama2 Chat
7B
3.23.2
11.011.0
0.00.0

0.00.0
5.95.9

48.048.0
13.913.9
27.727.7
6.36.3

21.121.1

FireAct (Chen et al., 2023a)
7B
0.00.0
0.30.3
0.00.0

0.00.0
6.86.8

44.144.1
3.53.5
12.412.4
4.54.5

14.014.0

AgentLM (Zeng et al., 2023)
7B
8.78.7
6.16.1
0.00.0

28.928.9
13.713.7

48.748.7
15.415.4
24.624.6
6.16.1

24.824.8

CodeActAgent (LLaMA-2)
7B
51.351.3
20.420.4
0.00.0

25.525.5
17.6\mathbf{17.6}

50.650.6
18.118.1
38.338.3
7.57.5

30.730.7

Open-source LLMs (Mistral-based)

Mistral Base
7B
-∗
-∗
-∗

-∗
-∗

60.1\mathbf{60.1}
30.530.5
52.152.1
-∗

-∗

Mistral Instruct
7B
18.818.8
9.79.7
0.00.0

0.50.5
4.04.0

53.853.8
29.329.3
43.343.3
6.46.4

25.625.6

CodeActAgent (Mistral)
7B
57.4\mathbf{57.4}
32.4\mathbf{32.4}
12.2\mathbf{12.2}

46.2\mathbf{46.2}
15.915.9

59.159.1
34.7\mathbf{34.7}
58.0\mathbf{58.0}
8.2\mathbf{8.2}

42.5\mathbf{42.5}

Closed-source LLMs

gpt-3.5-turbo-0613
-
33.933.9
38.238.2
51.251.2

66.766.7
21.221.2

70.070.0
48.148.1
57.157.1
7.97.9

54.054.0

gpt-4-0613
-
68.668.6
70.270.2
67.167.1

69.469.4
36.436.4

86.486.4
67.067.0
87.187.1
9.09.0

71.771.7

- *

Some results are only available with instruction-tuned models.

### 3.2 CodeActAgent

We fine-tune Llama-2 7B (Touvron et al., 2023) and Mistral 7B (Jiang et al., 2023) on a mixture of CodeActInstruct and general conversations (Tab. 4) to obtain CodeActAgent.

Training Setup. We perform full-parameter supervised fine-tuning with a sequence length of 4,096 tokens for Llama-2 and 16,384 for Mistral. Please refer to §D for more details.

Evaluation Setup.
We use MINT (Wang et al., 2023e) to evaluate LLMs with CodeAct on a diverse range of agent tasks.
CodeActAgent has some training domains overlapping with MINT’s evaluation (i.e., MINT includes ALFWorld and MATH), hence we report separate numbers for MINT’s in- and out-of-domain performance.
Unless otherwise specified, we measure MINT tasks’ success rates with interaction turn k=5k=5.
We also evaluate out-of-domain agent tasks using text actions from MiniWob++ (computer tasks, (Kim et al., 2023)) and ScienceWorld (text-based simulator for elementary science curriculum, (Wang et al., 2022a)) to test whether CodeActAgent can generalize to different action formats.
Finally, we include a suite of general LLM evaluation tasks to assess general capability: MMLU (Hendrycks et al., 2020) for knowledge-based QA, HumanEval (Chen et al., 2021) for single-turn code-generation, GSM8K (Cobbe et al., 2021) for single-turn tool-free math reasoning, and MTBench (Zheng et al., 2023) for instruction-following.

CodeActAgent Excels in CodeAct Task.
As shown in Tab. 5, CodeActAgent (both variants) perform better than all evaluated open-source LLMs on both the in- and out-of-domain subsets of MINT.
On M3ToolEval, we find CodeActAgent (Mistral) outperforms open-source LLMs of similar size (7B and 13B) and even reaches similar performance to those 70B models (Tab. 3).
Surprisingly, no improvement is observed for the Llama-2 variant. We discuss potential reasons in §H.

CodeActAgent Generalizes to Text Action.
When evaluated on out-of-domain text actions, CodeActAgent (LLaMA2, 7B), which has never been optimized for text action, achieves comparable performance to AgentLM-7B (Zeng et al., 2023) which has explicit tuning for text actions.

CodeActAgent Maintains or Improves the Performance on General LLM Tasks.
In Tab. 5, we find that CodeActAgent (both variants) performs better on generic LLM tasks we tested, except for a slight degradation on MMLU for CodeActAgent (Mistral, 7B).

Ablation Study.
Tab. A.8 presents ablation experiments to determine the importance of CodeActInstruct and general conversations.
Both CodeActInstruct and general conversations contribute to agent tasks, while general conversations are essential to maintain performance on general tasks.

## 4 Related Work

### 4.1 Action Module in LLM Agents

As detailed in (Wang et al., 2023b), LLM-based autonomous agents are typically structured around four components: customized profiles (Park et al., 2023; Qian et al., 2023), long-term memory capabilities (Zhu et al., 2023; Fischer, 2023), reasoning and planning algorithms (Wei et al., 2022; Chen et al., 2023d), and, most crucially, action modules.
The action modules are key to facilitating LLM agents to effectively interact with external entities, including humans (Lee et al., 2022) and tools (Qin et al., 2023a) in the environment (Wang et al., 2023e; Yang et al., 2024a).
In this study, we address the critical problem of standardizing the action space for LLM agents.
We further discuss the difference between CodeAct and the line of work that uses code generation for problem-solving in §A.
We notice a concurrent study TaskWeaver (Qiao et al., 2023) similarly endorses the use of code. We discuss the principal distinctions in §B.

### 4.2 Improving LLM Agents

Two primary methods for enhancing LLM agents are prompt engineering and instruction tuning, as surveyed by (Wang et al., 2023b).
For prompt engineering (Liu et al., 2023a), numerous strategies have been introduced to improve the chain-of-thought reasoning (Wei et al., 2022), including self-consistency-based reasoning (Wang et al., 2022b; Chen et al., 2023d) and tree-based approaches (Yao et al., 2023a).
Moreover, LLMs can be strategically prompted to reflect on previous plans (Yao et al., 2023b; Wang et al., 2023f; Zhang et al., 2023), enabling them to refine initial actions through trial and error.
Contrast to prompt engineering, instruction tuning intrinsically enhances LLMs (Chung et al., 2022), particularly in their agent capabilities (Zeng et al., 2023; Chen et al., 2023a).
For effective training, human annotators can curate expert demonstrations for specific agent tasks, such as web browsing (Yao et al., 2022a; Nakano et al., 2021).
To minimize human annotation efforts, prior work creates synthetic datasets using stronger LLMs to distill agent capabilities into local models, focusing on tool usage (Qin et al., 2023b), interaction (Chen et al., 2023c), and social skills (Liu et al., 2023b).
CodeActInstruct aligns with the latter approach and creates datasets using stronger LLMs.

## 5 Conclusions

This work introduces CodeAct that employs executable Python code for the LLM agent’s action, which is advantageous over using text or JSON action, especially in complex scenarios.
We collect CodeAct-focused multi-turn interaction trajectories CodeActInstruct for instruction tuning, and train CodeActAgent that is specially designed for seamless integration with Python and can execute sophisticated tasks (e.g., model training) leveraging existing Python packages and autonomously rectifying errors through self-debugging.

## Acknowledgement

We thank the anonymous reviewers for their suggestions and comments.
This research is based upon work supported by U.S. DARPA ECOLE Program No. HR00112390060 and U.S. DARPA ITM Program No. FA8650-23-C-7316 and KAIROS Program No. FA8750-19-2-1004. The views and conclusions contained herein are those of the authors and should not be interpreted as necessarily representing the official policies, either expressed or implied, of DARPA, or the U.S. Government. The U.S. Government is authorized to reproduce and distribute reprints for governmental purposes notwithstanding any copyright annotation therein.
This work used the Delta system at the National Center for Supercomputing Applications through allocation CIS230256 from the Advanced Cyberinfrastructure Coordination Ecosystem: Services & Support (ACCESS, Boerner et al. 2023) program, which is supported by National Science Foundation grants #2138259, #2138286, #2138307, #2137603, and #2138296.

## Impact Statement

This paper presents work whose goal is to advance LLM-based autonomous agents that can communicate with humans through natural language and assist human users by performing tasks in environments on behalf of humans.
In this section, we discuss potential societal consequences, limitations, and future work related to our work and its goal.

CodeActAgent is an initial prototype of an autonomous agent and still has several practical limitations. For example, it may suffer from hallucination commonly seen in LLMs (e.g., imagine the content of a variable without actually printing it out), suggesting the need for subsequent alignment (Ouyang et al., 2022) for further improvements.

Despite being a prototype, CodeActAgent has already demonstrated limited self-improving capability (e.g., self-debug error messages to improve its action) and the ability to interact with environments.
Future work may build upon CodeActAgent to develop better agents by having them perform extensive interactions within a given environment and iteratively bootstrap their self-improving capability to learn to improve from past mistakes.
More powerful agents, as results of such algorithms, are potentially beneficial for solving a wide range of real-world problems (e.g., theorem proving, drug discovery).
As extensively discussed in (Eloundou et al., 2023), a fully autonomous agent may transform the current landscape of the labor market and impact the jobs of existing workers.

Furthermore, since CodeAct directly grants access for the agent to freely execute code in a sandbox environment, in the worst scenario (e.g., in Sci-Fi movies), such an agent may potentially break free of the sandbox restriction and cause harm to the world through cyber-attack, highlighting the need for future work to design better safety mechanism to safeguard autonomous agents (Tang et al., 2024).

## Appendix A Comparison with Work that Uses Code Generation for Problem-solving

In this section, we discuss the fundamental differences between CodeAct and prior work that prompt LLM to generate code for problem-solving.
Existing work have explored using code generation for task-solving in different domains, for example, Code4Struct (Wang et al., 2023c) for structured prediction, PaL (Gao et al., 2023) for math reasoning, Meta-GPT (Hong et al., 2023) for multi-agent collaboration, code-as-policy (Liang et al., 2022) for robot control, ViperGPT (Surís et al., 2023) for visual question answering, Voyager (Wang et al., 2023a) for playing games, Data Interpreter (Hong et al., 2024) for data science tasks, etc.

Most prior work generates code (i.e., a static sequence of actions) in a single-turn setting and cannot dynamically readjust action on new observation: It is considered a failure when the model-generated code fails to solve a task on the first attempt.
This setting overlooks the potential of environmental observation (e.g., code execution results) that might benefit future action and overall decision (e.g., dynamically adjusting subsequent code after observing intermediate code execution results, fixing erroneous code after seeing an error message).
That is, the generated code is a static sequence of actions that cannot be dynamically re-adjusted on the fly by incorporating new observations.
Such a single-turn setting makes it challenging to scale to more challenging problems since even expert human programmers usually cannot write functionally correct code in the first pass.
On the other hand, CodeAct is a multi-turn interaction agent framework that allows dynamic adjustment of prior actions or emitting new actions by design (§2.1, Fig. 2) and is compatible with any form of textual observation (e.g., tool execution output, automated feedback) from the environment.
Beyond being compatible with environmental observation, our instruction tuning dataset CodeActInstruct specifically collects data for multi-turn self-improving, offering a practical solution to enhance LLM’s multi-turn self-improving process.

In addition, previous approaches require heavy prompt engineering and crafting of few-shot demonstrations to tailor LLMs to a particular domain or task (e.g., robot control (Liang et al., 2022)) since the backbone LLMs are not specially optimized for dynamic planning and decision making.
In contrast, in this work, we propose the CodeAct framework that uses executable Python code to consolidate LLM agents’ actions into unified action space and collect CodeActInstruct on a diverse array of tasks (e.g., information seeking, tabular reasoning, robot planning, etc) to make the trained model, CodeActAgent, easily scale to diverse tasks and domains with minimal human efforts as shown in §3.2.

One notable exception among prior work is Voyager (Wang et al., 2023a), which performs iterative prompting in a constrained action space of function definitions to fix code errors.
Different from CodeAct, such setting disallows dynamic re-adjustment of atomic actions on the fly: In CodeAct, for a particular task (e.g., craft stone sword in Minecraft), the agent can first execute one line of code (any atomic action or composed functions, e.g., move forward, locate stone), and dynamically produce different actions based on the observation of the first action.
This is challenging for Voyager to achieve: Similar to code-as-policy (Liang et al., 2022), they generate action (a skill, e.g., craft stone sword) as a Python function definition that outlines the entire plan for a task (e.g., multi-step code outlining how you should craft a stone sword and handles for different potential cases, which requires strong domain knowledge).
This imposes significant constraints on the agent’s action space and disallows dynamic re-adjustment of atomic actions on the fly: That is, the agent can only generate one complete function first (e.g., by imaging all possible cases that might happen when you try to locate stones), execute the entire function, observe the feedback, and update the entire function as action in the subsequent move.
Besides the constrained ability to re-adjust action from environmental observation, they also rely on heavy prompting engineering (a typical drawback discussed above) to provide relevant information (e.g., current state, additional self-critics via prompting) to generate revised code, whereas CodeAct is situated in a setting that requires no prompt engineering efforts: the context window of LLM only contains its past actions and observations and does not require human efforts to filter for relevant information.

Similar to CodeAct, concurrent work OpenCodeInterpreter (Zheng et al., 2024), with a specific focus on competitive code generation questions, collects code-debugging trajectories to improve an LLM’s iterative code debugging performance. However, its applicability to general LLM agent tasks remains unknown.

## Appendix B Comparison with TaskWeaver

In the landscape of unifying the action space of LLM agents, our work represents a leap over the previous initiative, TaskWeaver (Qiao et al., 2023).
While TaskWeaver deserves acknowledgment for initially integrating code into the action space of LLM agents, its exploration remains limited.
This work, primarily characterized by its reliance on a limited set of qualitative examples with close-sourced models as the backbones, fails to harness the full potential of this integration, remaining merely conceptual demonstrations.
Our work transcends mere conceptualization by conducting an extensive and rigorous analysis, clearly quantifying the benefits of code action within LLM agents.
Beyond this, we introduce a unique instruction-tuning dataset CodeActInstruct specifically designed to amplify the agent’s capabilities in executing code-based actions and an open-source LLM agent CodeActAgent.
These contributions not only extend the work of TaskWeaver but also pave the way for future explorations, offering valuable resources to the open-source community and redefining the potential of LLM agents in practical applications.

## Appendix C General Data Down-sample

- •

ShareGPT (Anonymous, 2023): We remove all single-turn conversations, then perform random sub-sample to a desired final number.

- •

ShareGPT (GPT-4) (OpenChat, 2023): We do not perform sub-sampling on this dataset.

- •

OpenOrca (Lian et al., 2023): We select the CoT subset of OpenOrca, then perform a random sub-sample to a desired final number.

- •

CapyBara (LDJnr, 2023): We do not perform sub-sampling on this dataset.

## Appendix D CodeActAgent Training Details

All SFT experiments are performed on one 4xA100 40GB SXM node using a fork of Megatron-LLM (Cano et al., 2023) with a training throughput of around 9k tokens per second. We use chatML format22
            2

          https://github.com/openai/openai-python/blob/release-v0.28.0/chatml.md for all multi-turn data, and we only calculate and optimize for loss on the assistant response. We pack short instances into longer ones and apply flash attention for training efficiency.

We train both LLaMA-2 and Mistral LLMs with Tensor Parallel of 4, the learning rate of 1e-5 with 50 warmup steps and cosine decay (end learning rate of 1e-6). We train for five epochs with a batch size of 32. We use the 3rd epoch checkpoint for all our experiments.

## Appendix E Example Prompt for CodeAct

This is an example (zero-shot) system prompt used in a deploy instance of CodeAct where we used chatML format.

The users may optionally include tools descriptions similar to §F or including extra in-context examples similar to §G.3.

⬇
<|im_start|>system

A chat between a curious user and an artificial intelligence assistant. The assistant gives helpful, detailed, and polite answers to the user’s questions.

The assistant can interact with an interactive Python (Jupyter Notebook) environment and receive the corresponding output when needed. The code should be enclosed using "<execute>" tag, for example: <execute> print("Hello World!") </execute>.

The assistant should attempt fewer things at a time instead of putting too much code in one <execute> block. The assistant can install packages through PIP by <execute> !pip install [package needed] </execute> and should always import packages and define variables before starting to use them.

The assistant should stop <execute> and provide an answer when they have already obtained the answer from the execution result. Whenever possible, execute the code for the user using <execute> instead of providing it.

The assistant’s response should be concise, but do express their thoughts.

<|im_end|>

## Appendix F M3ToolEval Prompt

⬇
You have access to the following tools:

{{Tool Definition}}

{{Formatting Instruction}}

Now, let’s get started!

Instruction: {{Example: Find the current price of Legendary Wand.}}

Answer in the format of ’xx.xx’ (e.g., 12.34).

You can optionally express your thoughts using natural language before your action. For example, ’Thought: I want to use tool_name to do something. Action: <your action to call tool_name> End Action’.

Note that your output should always contain either ’Action:’ or ’Answer:’, but not both.

When you are done, output the result using ’Answer: your answer’

Please ONLY output the answer (e.g., single number), without any other text.

Each {{...}} component above will be substituted with corresponding information.

### F.1 Example of {{Tool Definition}}

The following is an example tool definition for web-browsing.

⬇
[1] click_url: Clicks on a URL. A clickable URL looks like [Clickable ’<url_argument>’] in the webpage.

Arguments: url (str).

Returns the rendered content of the webpage after clicking the URL showing on the current rendered page.

    Signature: click_url(url: str) -> str

[2] go_to_previous_page: Goes back to the previous page. It has no arguments.

After going back to the previous page, return the rendered content of the webpage.

    Signature: go_to_previous_page() -> str

[3] scroll_down: Scrolls down the view. It has no arguments.

Returns the rendered content of the webpage after scrolling down.

    Signature: scroll_down() -> str

[4] scroll_up: Scrolls up the view. It has no arguments.
