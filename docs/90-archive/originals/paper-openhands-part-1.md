<!-- Part 1/2 of paper-openhands -->

# OpenHands (OpenDevin): An Open Platform for AI Software Developers as Generalist Agents

## 1 Introduction

Powered by large language models (LLMs; [40, 60, 20, 5]), user-facing AI systems (such as ChatGPT) have become increasingly capable of performing complex tasks such as accurately responding to user queries, solving math problems, and generating code.
In particular, AI agents, systems that can perceive and act upon the external environment, have recently received ever-increasing research focus.
They are moving towards performing complex tasks such as developing software [21],
navigating real-world websites [79], doing household chores [1], or even performing scientific research [4, 56].

As AI agents become capable of tackling complex problems, their development and evaluation have also become challenging.
There are numerous recent efforts in creating open-source frameworks that facilitate the development of agents [16, 7, 67].
These agent frameworks generally include: 1) interfaces through which agents interact with the world (such as JSON-based function calls or code execution), 2) environments in which agents operate, and 3) interaction mechanisms for human-agent or agent-agent communication.
These frameworks streamline and ease the development process in various ways (Tab. 1, §C).

When designing AI agents, we can also consider how human interacts with the world.
The most powerful way in which humans currently interact with the world is through software – software powers every aspect of our life, supporting everything from the logistics for basic needs to the advancement of science, technology, and AI itself.
Given the power of software, as well as the existing tooling around its efficient development, use, and deployment, it provides the ideal interface for AI agents to interact with the world in complex ways.
However, building agents that can effectively develop software comes with its own unique challenges.
How can we enable agents to effectively create and modify code in complex software systems?
How can we provide them with tools to gather information on-the-fly to debug problems or gather task-requisite information?
How can we ensure that development is safe and avoids negative side effects on the users’ systems?

In this paper, we introduce OpenDevin, a community-driven platform designed for the development of generalist and specialist AI agents that interact with the world through software.11
            1

          While initially inspired by the AI software engineer Devin [9], OpenDevin has quickly evolved to support a much wider range of applications beyond software engineering through diverse community contributions.
It features:

- (1)

An interaction mechanism which allows user interfaces, agents, and environments to interact through a event stream architecture that is powerful and flexible (§2.1).

- (2)

An environment that consists of a sandboxed operating system and a web browser that the agents can utilize for their tasks (§2.2).

- (3)

An interface allowing the agent to interact with the environment in a manner similar to actual software engineers (§2.3). We provide the capability for agents to (a) create complex software, (b) execute the code, and (c) browse websites to collect information.

- (4)

Multi-agent delegation, allowing multiple specialized agents to work together (§2.4).

- (5)

Evaluation framework, facilitating the evaluation of agents across a wide range of tasks (§4).

Importantly, OpenDevin is not just a conceptual framework, but it also includes a comprehensive and immediately usable implementation of agents, environments, and evaluations.
As of this writing, OpenDevin includes an agent hub with over 10 implemented agents (§3), including a strong generalist agent implemented based on the CodeAct architecture [63], with additions for web browsing [52] and code editing [72].
Interaction with users is implemented through a chat-based user interface that visualizes the agent’s current actions and allows for real-time feedback (Fig. 1, §D).
Furthermore, the evaluation framework currently supports 15 benchmarks, which we use to evaluate our agents (§4).

Released under a permissive MIT license allowing commercial use,
OpenDevin is poised to support a diverse array of research and real-world applications across academia and industry.
OpenDevin has gained significant traction, with 28K GitHub stars and more than 1.3K contributions from over 160 contributors.
We envision OpenDevin as a catalyst for future research innovations and diverse applications driven by a broad community of practitioners.

Figure 1:
OpenDevin User Interface (UI, §D) allows users to view files, check executed bash commands/Python code, observe the agent’s browser activity, and directly interact with the agent.

## 2 OpenDevin Architecture

We describe, using OpenDevin, (1) how to define and implement an agent (§2.1), (2) how each action execution leads to an observation (§2.2), (3) how to reliably manage and extend commonly used skills for agents (§2.3), and (4) how to compose multiple agents together for task solving (§2.4).
Fig. 3 provides an overview.

### 2.1 Agent Definition and Implementation

An agent can perceive the state of the environment (e.g., prior actions and observations) and produce an action for execution while solving a user-specified task.

Figure 2: Minimal example of implementing an agent in OpenDevin.
⬇
class MinimalAgent:

    def reset(self) -> None:

        self.system_message = "You␣are␣a␣helpful␣assistant␣…"

    def step(self, state: State):

        messages: list[dict[str, str]] = [

            {’role’: ’system’, ’content’: self.system_message}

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

The State and Event Stream. In OpenDevin, the state is a data structure that encapsulates all relevant information for the agent’s execution. A key component of this state is the event stream, which is a chronological collection of past actions and observations, including the agent’s own actions and user interactions (e.g., instructions, feedback). However, the state extends beyond just the event stream. It also incorporates auxiliary information for agent’s operation, such as the accumulative cost of LLM calls, metadata to track multi-agent delegation (§2.4), and other execution-related parameters.

Actions. Inspired by CodeAct [63], OpenDevin connects an agent with the environment through a core set of general actions.
Actions IPythonRunCellAction and CmdRunAction enable the agent to execute arbitrary Python code and bash commands inside the sandbox environment (e.g., a securely isolated Linux operating system).
BrowserInteractiveAction enables interaction with a web browser with a domain-specific language for browsing introduced by BrowserGym [12].
The action space based on programming languages (PL) is powerful and flexible enough to perform any task with tools in different forms (e.g., Python function, REST API, etc.) [63] while being reliable and easy to maintain.

This design is also compatible with existing tool-calling agents that require a list of pre-defined tools [6]. That is, users can easily define tools using PL supported in OpenDevin primitive actions (e.g., write a Python function for calculator) and make those tools available to the agent through JSON-style function-calling experiences [49].
Moreover, the framework’s powerful PL-based primitives further make it possible for the agents to create tools by themselves (e.g., by generating Python functions [75]) when directly relevant APIs to complete the task are unavailable.
Refer to §2.3 for how these core PL-based actions can be composed into a diverse set of tools.

Figure 3:
OpenDevin consists of 3 main components:
1) Agent abstraction where community can contribute different implementation of agents (§2.1) into an Agent Hub (§3);
2) Event stream for tracking history of actions and observations;
3) Agent runtime to execute all agent actions into observations (§2.2).

Observations. Observations describe environmental changes that the agent observes. It may or may not be caused by the agent’s action:
It can be either 1) natural language messages from the user instructing agents to perform certain tasks, 2) the execution outcome of the agent’s previous action (e.g., code execution result, an accessibility tree [35], a screenshot of the web page, etc.).

Implement a New Agent.
The agent abstraction is designed to be simple yet powerful, allowing users to create and customize agents for various tasks easily.
The core of the agent abstraction lies in the step function, which takes the current state as input and generates an appropriate action based on the agent’s logic. Simplified example code for the agent abstraction is illustrated in Fig. 2.
By providing this abstraction, OpenDevin allows the users to focus on defining desired agent behavior and logic without worrying about the low-level details of how actions are executed (§2.2).

### 2.2 Agent Runtime: How Execution of Actions Results in Observations

Agent Runtime provides a general environment that equips the agent with an action space comparable to that of human software developers, enabling OpenDevin agents to tackle a wide range of software development and web-based tasks, including complex software development workflows, data analysis projects, web browsing tasks, and more.
It allows the agent to access a bash terminal to run code and command line tools, utilize a Jupyter notebook for writing and executing code on-the-fly, and interact with a web browser for web-based tasks (e.g., information seeking).

Linux SSH Sandbox. For each task session, OpenDevin spins up a securely isolated docker container sandbox, where all the bash commands from the agent are executed.
OpenDevin connects to the sandbox through SSH protocol, executes arbitrary commands from the agent, and returns the execution results as observations to the agent.
A configurable workspace directory containing files the user wants the agent to work on is mounted into that secure sandbox for OpenDevin agents to access.

Jupyter IPython. The Linux sandbox also supports running an interactive Jupyter server, which can be used by the agent for interactive python code execution [19] and debugging.

Web Browser. OpenDevin implements a Chromium browser based on Playwright [47].
It interfaces with agents using a set of browser action primitives defined by BrowserGym [52, 12], such as navigation, clicking, typing, scrolling.
The full set of actions is detailed in §I.
After executing these actions, the browser runtime provides a rich set of observations about the current state of the browser, including HTML, DOM, accessibility tree [35], screenshot, opened tabs, etc.
These observations can be also augmented with configurable attributes that could allow agents to better understand web page observations, such as using a set-of-marks on screenshot [71, 15], visible element marking, focused element, interactable element marking, in-viewport element filtering [79], etc.

### 2.3 Agent Skills: The Extensible Agent-Computer Interface

SWE-Agent [72] highlights the importance of a carefully crafted Agent-Computer Interface (ACI, i.e., specialized tools for particular tasks) in successfully solving complex tasks.
However, creating, maintaining, and distributing a wide array of tools can be a daunting engineering challenge, especially when we want to make these tools available to different implementations of agents (§3).
To tackle these, we build an AgentSkills library, a toolbox designed to enhance the capabilities of agents, offering utilities not readily available through basic bash commands or python code.

Easy to create and extend tools. AgentSkills is designed as a Python package consisting of different utility functions (i.e., tools) that are automatically imported into the Jupyter IPython environment (§2.2).
The ease of defining a Python function as a tool lowers the barrier for community members to contribute new tools to the skill library.
The generality of Python packages also allows different agent implementations to easily leverage these tools through one of our core action IPythonRunCellAction (§2.1).

Rigorously tested and maintained.
We follow best practices in software engineering and write extensive unit tests for tools in AgentSkills to ensure their reliability and usability.

Inclusion criteria and philosophy.
In the AgentSkills library, we do not aim to wrap every possible Python package and re-teach agents their usage (e.g., LLM already knows pandas library that can read CSV file, so we don’t need to re-create a tool that teaches the agent to read the same file format).
We only add a new skill when: (1) it is not readily achievable for LLM to write code directly (e.g., edit code and replace certain lines), and/or (2) it involves calling an external model (e.g., calling a speech-to-text model, or model for code editing [51]).

Currently supported skills.
AgentSkills library includes file editing utilities adapted from SWE-Agent [72] like edit_file, which allows modifying an existing file from a specified line; scrolling functions scroll_up and scroll_down for viewing a different part of files.
It also contains tools that support reading multi-modal documents, like parse_image and parse_pdf for extracting information from images using vision-language models (e.g., GPT-4V) and reading text from PDFs, respectively.
A complete list of supported skills can be found in §H.

### 2.4 Agent Delegation: Cooperative Multi-agent Interaction

OpenDevin allows interactions between multiple agents as well. To this end, we use a special action type AgentDelegateAction, which enables an agent to delegate a specific subtask to another agent.
For example, the generalist CodeActAgent, with limited support for web-browsing, can use AgentDelegateAction to delegate web browsing tasks to the specialized BrowsingAgent to perform more complex browsing activity (e.g., navigate the web, click buttons, submit forms, etc.).

Table 1:
Comparison of different AI agent frameworks (§C).
Swe refers to ‘software engineering’.
Standardized tool library: if framework contains reusable tools for different agent implementations (§2.3);
Built-in sandbox & code execution: if it supports sandboxed execution of arbitrary agent-generated code;
Built-in web browser: if it provides agents access to a fully functioning web browser;
Human-AI collaboration: if it enables multi-turn human-AI collaboration (e.g., human can interrupt the agent during task execution and/or provide additional feedback and instructions);
AgentHub: if it hosts implementations of various agents (§3);
Evaluation Framework: if it offers systematic evaluation of implemented agents on challenging benchmarks (§4);
Agent QC (Quality Control): if the framework integrates tests (§E) to ensure overall framework software quality.

Framework
Domain

Graphic

User Interface

Standardized

Tool Library

Built-in Sandbox

& Code Execution

Built-in Web

Browser

Multi-agent

Collaboration

Human-AI

Collaboration

AgentHub

Evaluation

Framework

Agent

QC

AutoGPT [14]
General
✔
✗
✗
✗
✗
✗
✔
✗
✔

LangChains [6]
General
✗
✔
✗∗
✗∗
✗
✗
✔
✗
✗

MetaGPT [16]
General
✗
✔
✗
✔
✔
✗
✔
✗
✔

AutoGen [67]
General
✗
✔
✔
✔
✔
✔
✔
✔
✗

AutoAgents [7]
General
✗
✗
✗
✗
✔
✗
✗
✗
✗

Agents [80]
General
✗
✗
✗
✗
✔
✔
✗
✗
✗

Xagents [61]
General
✔
✔
✗
✔
✔
✗
✔
✗
✗

OpenAgents [69]
General
✔
✗
✔
✔
✗
✗
✔
✗
✗

GPTSwarm [83]
General
✗
✔
✗
✗
✔
✔
✗
✗
✗

AutoCodeRover [78]
SWE
✗
✗
✔
✗
✗
✗
✗
✗
✗

SWE-Agent [72]
SWE
✗
✗
✔
✗
✗
✗
✗
✗
✗

OpenDevin
General
✔
✔
✔
✔
✔
✔
✔
✔
✔

- *

No native support. Third-party commercial options are available.

## 3 AgentHub: A Hub of Community-Contributed Agents

Based on our agent abstraction (§2.1), OpenDevin supports a wide range of community-contributed agent implementations for end users to choose from and act as baselines for different agent tasks.

CodeAct Agent. CodeActAgent is the default generalist agent based on the CodeAct framework [63]. At each step, the agent can (1) converse to communicate with humans in natural language to ask for clarification, confirmation, etc., or (2) to perform the task by executing code (a.k.a., CodeAct), including executing bash commands, Python code, or browser-specific programming language (§2.2). This general action space allows the agent (v1.5 and above) to perform various tasks, including editing files, browsing the web, running programs, etc.

Browsing Agent.
We implemented a generalist web agent called Browsing Agent, to serve as a simple yet effective baseline for web agent tasks.
The agent is similar to that in WebArena [79], but with improved observations and actions, with only zero-shot prompting.
At each step, the agent prompts the LLM with the task description, browsing action space description, current observation of the browser using accessibility tree, previous actions, and an action prediction example with chain-of-thought reasoning.
The expected response from the LLM will contain chain-of-thought reasoning plus the predicted next actions, including the option to finish the task and convey the result to the user.
Full prompts are in §J.
It can be extended to create more capable web agents, or called by other agents through delegation (§2.4) to enable browsing capability.

GPTSwarm Agent.
GPTSwarm [83] pioneers the use of optimizable graphs to construct agent systems, unifying language agent frameworks through modularity. Each node represents a distinct operation, while edges define collaboration and communication pathways. This design allows automatic optimization of nodes and edges, driving advancements in creating multi-agent systems.

Micro Agent(s).
In addition, OpenDevin enables the creation of micro agent, an agent specialized towards a particular task.
A micro agent re-uses most implementations from an existing generalist agent (e.g., CodeAct Agent).
It is designed to lower the barrier to agent development, where community members can share specialized prompts that work well for their particular use cases.
Without programming, a user can create a micro agent by providing the agent’s name, description, the schema for its inputs and outputs, and optionally a specialized prompt (e.g., example demonstrations showing how to perform a particular task) that gear the generalist agent toward specific tasks, for example, the CommitWriterAgent for generating git commit messages, and the TypoFixerAgent for correcting typos across the entire code repository.

## 4 Evaluation

Table 2: Evaluation benchmarks in OpenDevin.

Category
Benchmark
Required Capability

Software
SWE-Bench [21]
Fixing Github issues

HumanEvalFix [37]
Fixing Bugs

BIRD [27]
Text-to-SQL

BioCoder [58]
Bioinformatics coding

ML-Bench [57]
Machine learning coding

Gorilla APIBench [46]
Software API calling

ToolQA [81]
Tool use

Web
WebArena [79]
Goal planning & realistic browsing

MiniWoB++ [30]
Short trajectory on synthetic web

Misc. Assistance
GAIA [34]
Tool-use, browsing, multi-modality

GPQA [50]
Graduate-level Google-proof Q&A

AgentBench [31]
Operating system interaction (bash)

MINT [64]
Multi-turn math and code problems

Entity Deduction Arena [77]
State tracking & strategic planning

ProofWriter [55]
Deductive Logic Reasoning

To systematically track progress in building generalist digital agents, as listed in Tab. 2, we integrate 15 established benchmarks into OpenDevin. These benchmarks cover software engineering, web browsing, and miscellaneous assistance.
In this section, we compare OpenDevin to open-source reproducible baselines that do not perform manual prompt engineering specifically based on the benchmark content.
Please note that we use ‘OD’ as shorthand for OpenDevin for the rest of this section for brevity reasons.

### 4.1 Result Overview

In OpenDevin, our goal is to develop general digital agents capable of interacting with the world through software interfaces (as exemplified by the code actions described in §2.1). We recognize that a software agent should excel not only in code editing but also in web browsing and various auxiliary tasks, such as answering questions about code repositories or conducting online research.

Tab. 3 showcases a curated set of evaluation results. While OpenDevin agents may not achieve top performance in every category, they are designed with generality in mind. Notably, the same CodeAct agent, without any modifications to its system prompt, demonstrates competitive performance across three major task categories: software development, web interaction, and miscellaneous tasks. This is particularly significant when compared to the baseline agents, which are typically designed and optimized for specific task categories.

Table 3: Selected evaluation results for OpenDevin agents (§4).
See Tab. 4 (software), Tab. 5 (web), Tab. 6 (miscellaneous assistance) for full results across benchmarks.

Software (§4.2)

Web (§4.3)

Misc. (§4.4)

Agent
Model
SWE-Bench Lite
WebArena
GPQA
GAIA

Software Engineering Agents

SWE-Agent [72]
gpt-4-1106-preview
18.018.0
−-
−-
−-

AutoCodeRover [78]
gpt-4-0125-preview
19.019.0
−-
−-
−-

Aider [13]
gpt-4o & claude-3-opus
26.326.3
−-
−-
−-

Moatless Tools [85]
claude-3.5-sonnet
26.726.7
−-
−-
−-

Agentless [68]
gpt-4o
27.327.3
−-
−-
−-

Web Browsing Agents

Lemur [70]
Lemur-chat-70b
−-
5.35.3
−-
−-

Patel et al. [45]
Trained 72B w/ synthetic data
−-
9.49.4
−-
−-

AutoWebGLM [24]
Trained 7B w/ human/agent annotation
−-
18.218.2
−-
−-

Auto Eval & Refine [42]
GPT-4 + Reflexion w/ GPT-4V
−-
20.220.2
−-
−-

WebArena Agent [79]
gpt-4-turbo
−-
14.414.4
−-
−-

Misc. Assistance Agents

AutoGPT [14]
gpt-4-turbo
−-
−-
−-
13.213.2

Few-shot Prompting +

Chain-of-Thought [50]

Llama-2-70b-chat
−-
−-
28.128.1
−-

gpt-3.5-turbo-16k
−-
−-
29.629.6
−-

gpt-4

−-
38.838.8
−-

OpenDevin Agents

CodeActAgent v1.8
gpt-4o-mini-2024-07-18
6.36.3
8.38.3
−-
−-

gpt-4o-2024-05-13
22.022.0
14.514.5
∗53.1{}^{*}53.1
−-

claude-3-5-sonnet
26.026.0
15.315.3
52.052.0
−-

GPTSwarm v1.0
gpt-4o-2024-05-13
−-
−-
−-
32.132.1

*

Numbers are reported from CodeActAgent v1.5.

### 4.2 Software Engineering

Next, we report results specifically for software engineering benchmarks in Tab. 4.

#### 4.2.1 SWE-Bench

SWE-bench [21] is designed to assess agents’ abilities in solving real-world GitHub issues, such as bug reports or feature requests.
The agent interacts with the repository and attempts to fix the issue provided through file editing and code execution.
The agent-modified code repository is tested against a test suite incorporating new tests added from human developers’ fixes for the same issue.
Each test instance accompanies a piece of “hint text” that consists of natural language suggestions for how to solve the problem. Throughout this paper, we report all results without using hint text.
A canonical subset, SWE-bench Lite, is created to facilitate accessible and efficient testing. We default to use this subset for testing for cost-saving consideration.22
                2

              Running the complete set of 2294 instances costs $6.9k, using a conservative estimate of $3 per instance.

Result. As shown in Tab. 4, our most recent version of CodeActAgent v1.8 generalist, using claude-3.5-sonnet, achieves a competitive resolve rate of 26%26\% compared to other open-source agents specialized for software development.
We also evaluated CodeActAgent v1.8 using gpt-4o-mini. While it only solves 6.3%6.3\% of the problems, it does so at less than 1%1\% of the cost compared to other models.

Table 4: OpenDevin Software Engineering evaluation results (§4.2).

Agent
Model
Success Rate (%)
$ Avg. Cost

SWE-Bench Lite [21], 300 instances, w/o Hint

SWE-Agent [72]
gpt-4-1106-preview
18.018.0
1.671.67

AutoCodeRover [78]
gpt-4-0125-preview
19.019.0
−-

Aider [13]
gpt-4o & claude-3-opus
26.326.3
−-

OD CodeActAgent v1.5, Generalist.
gpt-4o-2024-05-13
16.716.7
1.501.50

OD CodeActAgent v1.8, Generalist.
gpt-4o-mini-2024-07-18
7.07.0
0.010.01

gpt-4o-2024-05-13
22.022.0
1.721.72

claude-3-5-sonnet@20240620
26.026.0
1.101.10

HumanEvalFix [37], 164 instances

Prompting, 0-shot [37, 36, 66, 32, 11, 84]
BLOOMZ-176B
16.616.6
−-

OctoCoder-15B
30.430.4
−-

DeepSeekCoder-33B-Instruct
47.547.5
−-

StarCoder2-15B
48.648.6
−-

SWE-agent, 1-shot [72]
gpt-4-turbo
87.787.7
−-

OD CodeActAgent v1.5, Generalist, 0-shot.
gpt-3.5-turbo-16k-0613
20.120.1
0.110.11

gpt-4o-2024-05-13
79.379.3
0.140.14

BIRD [27], 300 instances

Prompting, 0-shot
CodeLlama-7B-Instruct
18.318.3
-

CodeQwen-7B-Chat
31.331.3
-

OD CodeActAgent v1.5, Generalist.
gpt-4-1106-preview
42.742.7
0.190.19

gpt-4o-2024-05-13
47.347.3
0.110.11

ML-Bench [57], 68 instances

prompting + BM25, 0-shot
gpt-3.5-turbo
11.011.0
-

gpt-4-1106-preview
22.122.1
-

gpt-4o-2024-05-13
26.226.2
-

SWE-Agent [72]
gpt-4-1106-preview
42.642.6
1.911.91

Aider [13]
gpt-4o
64.464.4
-

OD CodeActAgent v1.5, Generalist.
gpt-4o-2024-05-13
76.576.5
0.250.25

gpt-4-1106-preview
58.858.8
1.221.22

gpt-3.5-turbo-16k-0613
13.213.2
0.120.12

BioCoder (Python) [57], 157 instances

prompting, 0-shot
gpt-3.5-turbo
11.011.0
-

gpt-4-1106-preview
12.712.7
-

OD CodeActAgent v1.5, Generalist.
gpt-4o-2024-05-13
27.527.5
0.130.13

BioCoder (Java) [57], 50 instances

prompting, 0-shot
gpt-3.5-turbo
4.14.1
-

gpt-4-1106-preview
6.46.4
-

OD CodeActAgent v1.5, Generalist.
gpt-4o-2024-05-13
44.044.0
0.110.11

Gorilla APIBench [46], 1775 instances

Prompting, 0-shot [62, 2, 41, 39]
claude-v1
8.78.7
-

gpt-4-0314
21.221.2
-

gpt-3.5-turbo-0301
29.729.7
-

Gorilla, finetuned for API calls, 0-shot [46, 62]
llama-7b
75.0
-

OD CodeActAgent v1.5, Generalist.
gpt-3.5-turbo-0125
21.621.6
0.0020.002

gpt-4o-2024-05-13
36.436.4
0.040.04

ToolQA [81], 800 instances

Prompting, 0-shot [39, 23, 65, 33]
ChatGPT + CoT
5.15.1
-

ChatGPT
5.65.6
-

Chameleon
10.610.6
-

ReAct, 0-shot [73, 39]
gpt-3.5-turbo
36.836.8
-

gpt-3
43.143.1
-

OD CodeActAgent v1.5, Generalist.
gpt-3.5-turbo-0125
2.32.3
0.030.03

gpt-4o-2024-05-13
47.247.2
0.910.91

#### 4.2.2 HumanEvalFix

HumanEvalFix [37] tasks agents to fix a bug in a provided function with the help of provided test cases. The bugs are created to ensure one or more test cases fail. We focus on the Python subset of the benchmark and allow models to solve the bugs by self-debug over multiple turns, incorporating feedback from test execution. We follow the setup from Muennighoff et al. [37] using pass@k [8].

Results. In Tab. 4, OpenDevin CodeActAgent successfully fixes 79.3%79.3\% of bugs in the Python split. This is significantly better than all non-agentic approaches, almost doubling the performance of StarCoder2-15B [32, 28].
While SWE-Agent achieves 87.7%87.7\%, Yang et al. [72] provides the model a full demonstration of a successful sample trajectory fixing one of the bugs in the test dataset (“1-shot”), whereas our evaluation of OpenDevin is 0-shot.
As HumanEvalFix has been created by humans and all bugs carefully validated, achieving 100%100\% on this benchmark is entirely feasible, which we seek to do in future iterations of OpenDevin.

#### 4.2.3 ML-Bench

ML-Bench [57]
evaluates agents’ ability to solve machine learning tasks across 18 GitHub repositories.
The benchmark comprises 9,641 tasks spanning 169 diverse ML problems, requiring agents to generate bash scripts or Python code in response to user instructions.
In the sandbox environment, agents can iteratively execute commands and receive feedback, allowing them to understand the repository context and fulfill user requirements progressively.
Following the setup from the original paper, we perform agent evaluation on the quarter subset of ML-Bench.

Results. As shown in Table 4, OpenDevin agents with GPT-4o achieve the highest success rate of 76.47%76.47\% on ML-Bench, outperforming SWE-Agent (42.64%42.64\%). Performance drops with less capable models. These results demonstrate the effectiveness of OpenDevin agent in complex ML tasks. We notice that agents show potential in reducing hallucination and syntax errors compared to non-agent approaches in the ML-LLM-Bench settings [57].

#### 4.2.4 Gorilla APIBench

Gorilla APIBench [46] evaluates agents’ abilities to use APIs. it incorporates tasks on TorchHub, TensorHub, and HuggingFace. During the evaluation, models are given a question related to API usage, such as "identify an API capable of converting spoken language in a recording to text." Correctness is evaluated based on whether the model’s API call is in the correct domain.

Results. As shown in Table 4, OpenDevin using GPT-4o, with a success rate of 36.4%36.4\%, outperforms baselines not specifically finetuned for API calling. While Gorilla shows higher performance on APIBench, Patil et al. [46] finetune this model for API calling in particular.

#### 4.2.5 ToolQA

ToolQA [81] evaluates agents’ abilities to use external tools. This benchmark includes tasks on various topics like flight status, coffee price, Yelp data, and Airbnb data, requiring the use of various tools such as text tools, database tools, math tools, graph tools, code tools, and system tools.
It features two levels: easy and hard. Easy questions focus more on single tool usage, while hard questions emphasize reasoning. For evaluation, the easy subset is used to assess tool use capabilities.

Results. Compared to all baselines, OpenDevin with GPT-4o shows the highest performance. We notice that agents perform better on tasks related to CSV and database tool usage but requires improvements on math and calculator tool usage.

#### 4.2.6 BioCoder

BioCoder [58] is a repository-level code generation benchmark that evaluates agents’ performance on bioinformatics-related tasks, specifically the ability to retrieve and accurately utilize context. The original prompts contain the relevant context of the code; however, in this study, we have removed them to demonstrate the capability of OpenDevin to perform context retrieval, self-debugging, and reasoning in multi-turn interactions. BioCoder consists of 157 Python and 50 Java functions, each targeting a specific area in bioinformatics, such as proteomics, genomics, and other specialized domains. The benchmark targets real-world code by generating code in existing repositories where the relevant code has been masked out.

Results. Table 4 shows that OpenDevin, using GPT-4o, achieves a success rate of 44.0%44.0\%. This outperforms all prompting-based non-agent baselines, with GPT-4 alone only achieving 6.4%6.4\%.
BioCoder proves to be a particularly challenging benchmark for non-agent methods, as they did not incorporate any repository-level retrieval methods, making these models lack access to crucial repo-level information such as global variables and function declarations.

#### 4.2.7 BIRD

BIRD [27] is a benchmark for text-to-SQL tasks (i.e., translate natural language into executable SQL) aimed at realistic and large-scale database environments.
We select 300 samples from the dev set to integrate into OpenDevin and evaluate on execution accuracy.
Additionally, we extend the setting by allowing the agent to engage in multi-turn interactions to arrive at the final SQL query, enabling it to correct historical results by observing the results of SQL execution.

Results. As shown in Table 4, OpenDevin with GPT-4o achieves an execution accuracy of 47.3%47.3\% on a subset of BIRD, showcasing the potential of OpenDevin as a SQL agent.
The result outperforms approaches utilizing prompting with code LLMs, such as CodeLlama-7B-Instruct (18.3%18.3\%) and CodeQwen-7B-Chat [3] (31.3%31.3\%).

### 4.3 Web Browsing

Table 5: OpenDevin Web Browsing Evaluation Results (§4.3).

Agent
Model
Success Rate (%)
$ Avg. Cost

WebArena [79], 812 instances

Lemur [70]
Lemur-chat-70b
5.35.3
−-

Patel et al. [45]
Trained 72B with self-improvement synthetic data
9.49.4
−-

AutoWebGLM [24]
Trained 7B with human/agent hybrid annotation
18.218.2
−-

Auto Eval & Refine [42]
GPT-4 + Reflexion w/ GPT-4V reward model
20.220.2
−-

WebArena Agent [79]
Llama3-chat-8b
3.33.3
−-

Llama3-chat-70b
7.07.0
−-

gpt-3.5-turbo
6.26.2
−-

gpt-4-turbo
14.414.4
−-

OD BrowsingAgent v1.0
gpt-3.5-turbo-0125
5.25.2
0.020.02

gpt-4o-mini-2024-07-18
8.58.5
0.010.01

gpt-4o-2024-05-13
14.814.8
0.150.15

claude-3-5-sonnet-20240620
15.515.5
0.100.10

OD CodeActAgent v1.8, Generalist.

via delegation to BrowsingAgent v1.0

gpt-4o-mini-2024-07-18
8.38.3
−-

gpt-4o-2024-05-13
14.514.5
−-

claude-3-5-sonnet-20240620
15.315.3
−-

MiniWoB++ [30], 125 environments

Workflow Guided Exploration [30]
Trained specialist model with environment exploration
34.634.6
−-

CC-NET [18]
Trained specialist model with RL and human annotated BC
91.191.1
−-

OD BrowsingAgent v1.0
gpt-3.5-turbo-0125
27.227.2
0.010.01

gpt-4o-2024-05-13
40.840.8
0.050.05

OD CodeActAgent v1.8, Generalist.

via delegation to BrowsingAgent v1.0

gpt-4o-2024-05-13
39.839.8
−-

We report evaluation results for web browsing benchmarks in Tab. 5.

#### 4.3.1 WebArena

WebArena [79] is a self-hostable, execution-based web agent benchmark that allows agents to freely choose which path to take in completing their given tasks.
WebArena comprises 812 human-curated task instructions across various domains, including shopping, forums, developer platforms, and content management systems.
Each task is paired with a handwritten test case that verifies agent success, e.g., by checking the status of a web page element against a reference or the textual answer returned by the agent.

Results. From Tab. 5, we can see that our BrowsingAgent achieves competitive performance among agents that use LLMs with domain-general prompting techniques.
Some agents (e.g., AutoWebGLM) require manual effort tailored to the WebArena task domain.
This showcases the performance trade-off between a generalist vs. a domain-tailored specialist web agent, and we opt for a more general browsing agent as a building block in OpenDevin.

#### 4.3.2 MiniWoB

MiniWoB++ [30] is an interactive web benchmark, with built-in reward functions.
The tasks are synthetically initialized on 125 different minimalist web interfaces.
Unlike WebArena, tasks are easier without page changes, require fewer steps, and provide low-level step-by-step task directions.
Note that it contains a portion of environments that require vision capability to tackle successfully, and many existing work choose to focus only on a subset of the tasks [22, 29, 53]. Still, we report the performance on the full set and only include baselines that are evaluated on the full set.

Results. From Tab. 5 we see that our generalist BrowsingAgent finishes nearly half of the tasks without any adaptation on the environment.
However, due to the synthetic nature of MiniWoB++, the state-of-the-art agents explicitly trained for the environments with reinforcement learning and/or human behavior cloning have almost saturated the performance.
This shows an even bigger trade-off between generalist and specialist agents than on the more general WebArena benchmark.

### 4.4 Miscellaneous Assistance

Results for miscellaneous assistance benchmarks are reported in Tab. 6. In particular, we report results for:

#### 4.4.1 GAIA

GAIA [34] evaluates agents’ general task-solving skills, covering different real-world scenarios.
It requires various agent capabilities, including reasoning, multi-modal understanding, web browsing, and coding.
GAIA consists of 466 curated tasks across three levels.
Setting up GAIA is traditionally challenging due to the complexity of integrating various tools with the agent, but
OpenDevin’s infrastructure (e.g., runtime §2.2, tool library §2.3) simplifies the integration significantly.

Results. In our experiments, we achieved a score of 32.132.1 on the GAIA (level-1 val), significantly improving over the original AutoGPT [14]. GAIA is sensitive to the support of multimodal input and web navigation skills, suggesting further score improvements as OpenDevin’s infrastructure improves.

#### 4.4.2 GPQA

GPQA [50] evaluates agents’ ability for coordinated tool use when solving challenging graduate-level problems.
It consists of 448 curated and difficult multiple-choice questions in biology, physics, and chemistry.
Tool use (e.g., python) and web search are often useful to assist agents in answering these questions since they provide accurate calculations that LLMs are often incapable of and access to information outside of the LLM’s parametric knowledge base.

Results. Results are shown in Tab. 6 and 7. We observe that OpenDevin’s integrated for supporting diverse tool use (e.g., python for calculations) as well as web-search (for searching relevant facts) allows the resulting agent to better solve complex multi-step problems, surpassing the prior state-of-the-art by 9.6% and 12.3% on the main and diamond subsets respectively on GPQA [50].

Table 6: OpenDevin miscellaneous assistance evaluation results (§4.4).

Agent
Model
Success Rate (%)
$ Avg. Cost

GAIA [34], L1 validation set, 53 instances

AutoGPT [14]
gpt-4-turbo
13.213.2
−-

OD GPTSwarm v1.0
gpt-4-0125-preview
30.230.2
0.1100.110

gpt-4o-2024-05-13
32.132.1
0.0500.050

GPQA
[50], diamond set, 198 instances (refer to §F, Tab. 7 for other subsets)

Human [50]
Expert human
81.381.3
−-

Non-expert human
21.921.9
−-

Few-shot Prompting + Chain-of-Thought [50]
Llama-2-70b-chat
28.128.1
−-

gpt-3.5-turbo-16k
29.629.6
−-

gpt-4
38.838.8
−-

OD CodeActAgent v1.5
gpt-3.5-turbo-16k
27.927.9
0.0120.012

gpt-4 (azure:2024-02-15-preview)
51.851.8
0.5010.501

gpt-4o-2024-05-13
53.153.1
0.0540.054

OD CodeActAgent v1.8
claude-3-5-sonnet-20240620
52.052.0
0.0650.065

AgentBench [31], OS (bash) subset, 144 instances

AgentBench Baseline Agent [31]
gpt-4
42.442.4
−-

gpt-3.5-turbo
32.632.6
−-

OD CodeActAgent v1.5, Generalist.
gpt-4o-2024-05-13
57.657.6
0.0850.085

gpt-3.5-turbo-0125
11.811.8
0.0060.006

MINT [64]: math subset, 225 instances

MINT Baseline Agent
gpt-4-0613
65.865.8
−-

OD CodeActAgent v1.5, Generalist.
gpt-4o-2024-05-13
77.377.3
0.0700.070

gpt-3.5-turbo-16k-0613
33.833.8
0.0480.048

MINT [64]: code subset, 136 instances

MINT Baseline Agent
gpt-4-0613
59.659.6
−-

OD CodeActAgent v1.5, Generalist.
gpt-4o-2024-05-13
50.050.0
0.0870.087

gpt-3.5-turbo-16k-0613
5.25.2
0.0300.030

ProofWriter [55], 600 instances

Few-shot Prompting + Chain-of-Thought [43]
gpt4
68.168.1
−-

Logic-LM [43]
gpt4 + symbolic solver
79.679.6
−-

OD CodeActAgent v1.5, Generalist.
gpt-4o-2024-05-13
78.878.8
−-

Entity Deduction Arena [77], 200 instances

Human
-
21.021.0
−-

Zero-shot Prompting [77]
gpt-4-0314
40.040.0
−-

gpt-3.5-turbo-0613
27.027.0
−-

OD CodeActAgent v1.5, Generalist.
gpt-4o-2024-05-13
38.038.0
−-

gpt-3.5-turbo-16k-0613
24.024.0
−-

#### 4.4.3 AgentBench

AgentBench [31] evaluates agents’ reasoning and decision-making abilities in a multi-turn, open-ended generation setting.
We selected the code-grounded operating system (OS) subset with 144 tasks.
Agents from OpenDevin interact directly with the task-specific OS using bash commands in a multi-turn manner, combining interaction and reasoning to automate task completion.

Results.
In our experiments (Tab. 6), OpenDevin CodeActAgent v1.5 achieves a score of 57.6%57.6\% on the AgentBench using gpt-4o, outperforming the 42.4%42.4\% baseline using gpt-4 from the original paper.
Interestingly, when employing weaker models such as gpt-3.5-turbo, OpenDevin agents generally underperform compared to the original baseline agents. This finding suggests that generalist agents, like those implemented in OpenDevin, require a certain threshold of foundation model capability - particularly instruction following - to function effectively.

#### 4.4.4 MINT

MINT [64] is a benchmark designed to evaluate agents’ ability to solve challenging tasks through multi-turn interactions using tools and natural language feedback simulated by GPT-4.
We use coding and math subsets used in Eurus [76] for evaluation.
We follow the same setting as the original paper and allows the agent to interact up-to five iterations with two chances to propose solutions.

Results. As shown in Tab. 6), OpenDevin agents achieve comparable performance to the default agent in the original benchmark, with a performance improvement in the math subset.

#### 4.4.5 ProofWriter

ProofWriter [55] is a synthetic dataset created to assess deductive reasoning abilities of LLMs.
Same as Logic-LM [43], we focus on the most challenging subset, which contains 600 instances requiring 5-hop reasoning. To minimize the impact of potential errors in semantic parsing, we use the logical forms provided by Logic-LM.

Results. In Tab. 6, OpenDevin agent employs a symbolic solver to solve the task, achieving performance comparable to the state-of-the-art neuro-symbolic model (i.e., Logic-LM) [43].

#### 4.4.6 Entity Deduction Arena

Entity Deduction Arena (EDA) [77] evaluates agents’ ability to deduce unknown entities through strategic questioning, akin to the 20 Questions game.
This benchmark tests the agent’s state tracking, strategic planning, and inductive reasoning capabilities over multi-turn conversations. We evaluate two datasets “Things” and “Celebrities”, each comprising 100 instances, and report the average success rate over these two datasets.

Results. Tab. 6 shows that CodeActAgent yields comparable performance comparing with the results reported in the original paper [77].

## 5 Conclusion

We introduce OpenDevin, a community-driven platform that enables the development of agents that interact with the world through software interfaces.
By providing a powerful interaction mechanism, a safe sandboxed environment, essential agent skills, multi-agent collaboration capabilities, and a comprehensive evaluation framework, OpenDevin accelerates research innovations and real-world applications of agentic AI systems.
Despite challenges in developing safe and reliable agents (§A), we are excited about our vibrant community and look forward to OpenDevin’s continued evolution.

## Acknowledgments

We extend our heartfelt gratitude to all contributors who have made OpenDevin possible. Over 160 individuals have made more than 1,300 contributions33
            3

          A full list of contributors can be found at https://github.com/OpenDevin/OpenDevin/graphs/contributors., demonstrating the power of collaborative development.
We are deeply appreciative of everyone44
            4

          Including our stargazers at https://github.com/OpenDevin/OpenDevin/stargazers who has participated in discussions, raised issues, suggested improvements, and contributed code or documentation.

## Appendix A Limitations and Future Work

We are excited about the foundations our vibrant community has laid in OpenDevin and look forward to its continued evolution.
We identify several directions for future work:

Enhanced multi-modality support. While our current implementation already supports a wide range of file formats through predefined agent skills, we are interested in enabling multi-modality in a principled way through standard IPython and browser integration, such as viewing images and videos using vision-language model through a browser or processing XLSX files with code.

Stronger agents. Current agents still struggle with complex tasks, and we are interested in building better agents through both training and inference time techniques.

Web browsing improvements. Due to the extensible nature of OpenDevin, orthogonal components that could improve agents can be integrated easily. For example, thanks to OpenDevin’s extensible architecture, Auto Eval & Refine [42], an agent retry-on-error strategy with Reflexion [54] prompts and task completion reward models, will be integrated as an optional component attached to our browsing agent.

Stable Runtime. Currently, OpenDevin’s default sandbox environment, SSH sandbox, relies on pexpect library66
            6

          https://pexpect.readthedocs.io/en/stable/ to pass commands and messages between the sandbox and agent controller. It doesn’t suit other types of sandboxes (e.g. commercial cloud sandboxes) and is not stable enough. In the future, we plan to use EventStream as the bridge for the agent controller and the sandbox to communicate, which will be more stable, sandbox-agnostic, and enables better observability.

Automatic workflow generation. Currently, OpenDevin’s workflow still requires a substantial handcrafted workload. We believe that graph-based frameworks such as GPTSwarm [83] and LangGraph [6] could serve as alternative solutions for building agents. Particularly in GPTSwarm, when agents are constructed using graphs, it becomes easier to incorporate various optimization methods (e.g., reinforcement learning, meta-prompting). OpenDevin considers these methods to lay the groundwork for promising solutions in automatic workflow generation in future versions.

## Appendix B Ethics Statement

Most AI agents today are still research artifacts and lack the ability to perform complex, long-horizon tasks in the real world reliably. However, as their performance continues to improve and they are increasingly deployed in real world, they have the potential to boost productivity while also posing security risks to society significantly.
OpenDevin helps mitigate risks by:

- (1)

Enabling systematic evaluation of these agents, which can identify and address risks before they are widely deployed.

- (2)

Facilitating human-agent interaction rather than allowing agents to operate autonomously without oversight.

- (3)

More importantly, we hope OpenDevin allows researchers worldwide to access the best suites of agents to conduct frontier safety research towards building safe and helpful agents.

## Appendix C Related Work

The breakthroughs in large language models (LLMs) like ChatGPT [39] and GPT-4 [41] have significantly enhanced the capabilities of autonomous agents across various domains [74, 59, 44, 10]. These advances have spurred a multitude of generalist agent proposals [14, 38, 67] aimed at performing diverse user tasks and have gained attention from both developers and broader audiences. Notable works such as Auto-GPT [14] harness LLMs for task completion by decomposing user goals into executable steps. Multi-agent collaboration systems leverage LLMs for elements like role-playing and task-solving capabilities [82, 26, 80, 61], with MetaGPT [16] emphasizing standardized operating procedures, and AutoGen [67] providing a conversation framework for interactive systems. AGENTS [80] and AutoAgents [7] offer new paradigms for customizable agent architecture, while XAgent [61] and GPTSwarm [83] introduce complex management systems and optimizable graphs, respectively, for enhanced agent operations.

Software development, a front-runner in applying LLM-based agents, has seen advancements in frameworks for facilitating the development processes [16, 48]. Innovations such as ChatDev [48] automate the software development lifecycle akin to the waterfall model, and AutoCodeRover [78] addresses GitHub issues via code search and abstract syntax tree manipulation. AgentCoder [17] iteratively refines code generation with integrated testing and feedback, while SWE-Agent [72] integrates LLMs for automated Github issue fixing, streamlining software engineering.

## Appendix D Graphical User Interface

Besides running from the command line, OpenDevin features a rich graphical user interface that visualizes the agent’s current actions (e.g., browsing the web, executing base commands or Python code, etc.) and allows for real-time feedback from the user.
Screenshots of the UI are shown in Fig. 1.
The user may interrupt the agent at any moment to provide additional feedback, comments, or instruction while the agent is working.
This user interface directly connects with the event streams (§2.1) to control and visualize the agents and runtime, making it agent and runtime agnostic.

## Appendix E Quality Control: Integration Tests for Agents

Integration tests [25] have long been used by software developers to ensure software quality. Unlike large language models with simple input-output schema, agents are typically complex pieces of software where minor errors can be easily introduced during the development process and hurt final task performance.
While running a full suite evaluation (§4) is the ultimate measure of performance degradation, running them for every code changes can be prohibitively slow and expensive.
77
            7

          Running a SWE-Bench Lite [21] evaluation with gpt-4o costs around 600 USD..
In OpenDevin, we pioneer an end-to-end agent test framework that tests prompt regression, actions, and sandbox environments.
It combines integration testing from software engineering and foundation model mocking for deterministic behavior to prevent the accidental introduction of bugs during agent development.

Defining an integration test.
The integration test framework for OpenDevin is structured to validate end-to-end functionality by automating task execution and result verification. Developers define tasks and expected results; for instance, a task might involve correcting typos in a document named "bad.txt". Upon task execution through OpenDevin, outputs are compared against a predefined "gold file" to ensure accuracy.

Mocking LLM for deterministic behavior.
Addressing the challenge of non-determinism in large language models (LLMs) and the associated high costs, the framework intercepts all LLM calls and supplies predefined responses based on exact prompt matches. This method not only ensures consistency in test outcomes but also reduces operational costs by minimizing the reliance on real LLMs.

Regenerate LLM responses on breaking changes.
Prompt-response pairs are managed through a script that generates and stores these pairs when new tests are introduced or existing prompts are modified. For routine tests, the framework attempts to reuse existing LLM responses by slightly adjusting the prompts. Substantial changes that affect task handling require regeneration of these pairs using real LLMs.

Benefits of integration tests.
