<!-- Part 1/3 of paper-sweagent -->

# SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering

John Yang*

  
Carlos E. Jimenez*

  
Alexander Wettig

  
Kilian Lieret

Affiliation: 

Affiliation: Shunyu Yao

  
Karthik Narasimhan

  
Ofir Press

Affiliation: 

Affiliation: Princeton Language and Intelligence, Princeton University

Abstract

Language model (LM) agents are increasingly being used to automate complicated tasks in digital environments.
Just as humans benefit from powerful software applications, such as integrated development environments, for complex tasks like software engineering, we posit that LM agents represent a new category of end users with their own needs and abilities, and would benefit from specially-built interfaces to the software they use.
We investigate how interface design affects the performance of language model agents.
As a result of this exploration, we introduce SWE-agent: a system that facilitates LM agents to autonomously use computers to solve software engineering tasks.
SWE-agent’s custom agent-computer interface (ACI) significantly enhances an agent’s ability to create and edit code files, navigate entire repositories, and execute tests and other programs.
We evaluate SWE-agent on SWE-bench and HumanEvalFix, achieving state-of-the-art performance on both with a pass@11 rate of 12.512.5% and 87.787.7%, respectively, far exceeding the previous state-of-the-art achieved with non-interactive LMs.
Finally, we provide insight on how the design of the ACI can impact agents’ behavior and performance.

††

    ∗Equal contribution.
Correspondence to johnby@stanford.edu, carlosej@princeton.edu.
††

      Data, code, and leaderboard at swe-agent.com

## 1 Introduction

Recent work has demonstrated the efficacy of LM agents for code generation with execution feedback [39].
However, applying agents to more complex code tasks like software engineering remains unexplored.
To solve programming tasks, LM agents are typically designed to use existing applications, such as the Linux shell or Python interpreter [53, 57, 59].
However, to perform more complex programming tasks such as software engineering [20], human engineers benefit from sophisticated applications like VSCode with powerful tools and extensions.
Inspired by human-computer interaction (HCI) studies on the efficacy of user interfaces for humans [7], we investigate whether LM agents could similarly benefit from better-designed interfaces for performing software engineering tasks.

Figure 1:
SWE-agent is an LM interacting with a computer through an agent-computer interface (ACI), which includes the commands the agent uses and the format of the feedback from the computer.

Consider the simple setting of an agent interacting directly with a Linux shell [59].
In practice, we find that LM agents can struggle to reliably take actions in this environment.
For example, it fails to provide simple commands to edit a small file segment, and does not provide any feedback if the user makes an invalid edit.
These deficits substantially hamper performance, motivating the need for an agent-computer interface (ACI), i.e., an abstraction layer between the LM agent and computer, to enhance the LM agent’s abilities in computer environments (Figure 1).

From this effort, we introduce SWE-agent, an agent composed of an LM and ACI, that can interact with a computer to solve challenging real-world software engineering problems, such as those proposed in SWE-bench [20].
In contrast to the Linux Shell’s granular, highly configurable action space, SWE-agent’s ACI instead offers a small set of simple actions for viewing, searching through and editing files.
The ACI uses guardrails to prevent common mistakes, and an agent receives specific, concise feedback about a command’s effects at every turn.
We show that ACIs tailored specifically for LMs outperform existing user interfaces (UIs) designed for human users, such as the Linux shell.

Using GPT-4 Turbo as a base LM, SWE-agent solves 12.4712.47% of the 2​t​r​u​e​2942true294 SWE-bench test tasks, substantially outperforming the previous best resolve rate of 3.83.8% by a non-interactive, retrieval-augmented system [20].
We perform an ablation study on a subset of 300300 SWE-bench test instances (SWE-bench Lite) to analyze our ACI design choices.
The results show that SWE-agent solves 10.710.7 percentage points more instances than the baseline agent, which uses only the default Linux shell.
Although our ACI was developed for GPT-4 Turbo, we show that it is portable to a different LM; SWE-agent with Claude 3 Opus can solve 10.510.5% of the benchmark tasks.

Our contributions are twofold.
First, we introduce the concept of the agent-computer interface (ACI) and demonstrate how careful ACI design can substantially improve LM agent performance without modifying the underlying LM’s weights.
Second, we build, evaluate, and open-source SWE-agent, a system that provides LMs an ACI for solving real-world software engineering tasks.
Unlike prior works that independently explore the merits of tool use, prompting techniques, and code execution in interactive settings, our approach unifies these factors within the ACI framework.
We show that crafting LM-centric interactive components has meaningful effects on downstream task performance.

## 2 The Agent-Computer Interface

An LM acts as an agent when it interacts with an environment by iteratively taking actions and receiving feedback [42, 62].
Typically, the environment has hard constraints, as in robotics, where agents control actuators in the physical world.
On the other hand, digital environments can be molded by abstractions in the form of application programming interfaces and user interfaces for software and humans respectively.
Naturally, existing interfaces have been designed with one of these users in mind.
We argue that LM agents represent a new category of end user, with their own needs and abilities.
We refer to the interface LM agents use to interact with computers as the agent-computer interface (ACI).
Figure 2 illustrates how ACIs provide LM agents with important functionality to interface with computers, similar to how code editors also help humans use computers more effectively.

Figure 2:
Specialized applications like IDEs (e.g., VSCode, PyCharm) make scientists and software engineers more efficient and effective at computer tasks.
Similarly, ACI design aims to create a suitable interface that makes LM agents more effective at digital work such as software engineering.

Disparities in humans’ and LMs’ abilities and limitations motivates different interface design guidelines.
For instance, the current generation of LMs lack the visual understanding abilities to directly operate GUI-based applications with rich visual components and signals.
However, many of the features provided by these applications, such as syntax checking and navigation tools, could be useful to LM agents if they were presented in a suitable manner.
Additionally, humans can flexibly ignore unnecessary information, whereas all content has a fixed cost in memory and computation for LMs and distracting context can harm performance [27].
Therefore, LM agents may be more effective at interacting with computers when provided an interface that was built informed by these differences.

Ultimately, a well-designed ACI should help the LM agent understand the state of the application given previous changes, manage history to avoid unnecessary context from prior observations, and provide actions that models can use efficiently and reliably.
The ACI specifies both the commands available to the LM and how the environment state is communicated back to the LM.
It also tracks the history of all previous commands and observations and, at each step, manages how these should be formatted and combined with high-level instructions into a single input for the LM.

In this paper, we assume a fixed LM and focus on designing the ACI to improve its performance.
This means that we shape the actions, their documentation, and environment feedback to complement an LM’s limitations and abilities.
We draw inspiration from the field of HCI, where user studies elicit insights about how compatible different interfaces are with respect to human intuition and performance [7].
We use two approaches to enhance performance on a development set: (1) manually inspect agent behavior to identify difficulties and propose improvements, and (2) run a grid search to select the best ACI configuration.

Taking these two actions resulted in several insights about design principles that seem especially important for building effective ACIs:

- 1.

Actions should be simple and easy to understand for agents.
Many bash commands have documentation that includes dozens of options.
Simple commands with a few options and concise documentation are easier for agents to use, reducing the need for demonstrations or fine-tuning.
This is a defining principle for all SWE-agent commands that we describe in Section 3.

- 2.

Actions should be compact and efficient.
Important operations (e.g., file navigation, editing) should be consolidated into as few actions as possible.
Efficient actions help agents make meaningful progress towards a goal in a single step.
A poor design would therefore have many simple actions that must be composed across multiple turns for a higher order operation to take effect.
We show this idea in action in the Editing and Search interface analyses in Section 5.1.

- 3.

Environment feedback should be informative but concise.
High quality feedback should provide the agent with substantive information about the current environment state (and the effect of the agent’s recent actions) without unnecessary details.
For instance, when editing a file, updating the agent about revised content is helpful.
Figures 3(a), 3(b) and Table 3 show this.

- 4.

Guardrails mitigate error propagation and hasten recovery.
Like humans, LMs make mistakes when editing or searching and can struggle to recover from these errors.
Building in guardrails, such as a code syntax checker that automatically detects mistakes, can help agents recognize and quickly correct errors.
We show the effect of editing guardrails in Table 3.

Analysis and ablation studies in Section 5 demonstrate how alternative ACIs affect LM performance.
Our studies shows how these principles appear recurrently across actions, feedback, and workflows.

## 3 SWE-agent: Designing an ACI for Software Engineering

Here we describe how SWE-agent provides an ACI for LMs to act as software engineering agents, enabling them to effectively search, navigate, edit, and execute code commands.
The ACI comprises several principal components, including search/navigation, file viewer, file editor, and context management.
At each step, SWE-agent generates a thought and a command, then incorporates the feedback from the command’s execution in the environment (ReAct; Yao et al. [62]).
Built atop the Linux shell, SWE-agent also allows access to common Linux commands and utilities when needed.

Search and navigation.
Navigating codebases requires finding the relevant file and content.
A common strategy to do this involves looking up terms that might be useful, e.g., files, functions, or class definitions mentioned in an issue.
We introduce the special commands find_file, search_file, and search_dir, which output a summary of search results when searching for filenames and strings within files or directories.
Figure 10 shows examples of these search result formats.
The find_file command searches for filenames in the repository, while the search_file and search_dir locates strings in a file(s) of a subdirectory. Our interface encourages efficient searches by suppressing verbose results. The search commands return at most 5050 results for each search query; if a search exceeds this number, we do not report the results and instead suggest that the agent write a more specific query.

(a) Observation from the file viewer.

(b) Action using the edit interface.

Figure 3:
The file viewer and edit command are integrated.
(a) The file viewer shows the agent the open file’s content with line numbers. (b) The agent invokes the edit function to replace lines 404-407 in the open file.
After the edit, the file viewer shows the agent the now updated version of the file.

File viewer.
After finding a file they want to view, agents use the interactive file viewer by calling the command open on the relevant file path.
The file viewer presents a window of at most 100100 lines of the file at a time.
The agent can move this window with the commands scroll_down and scroll_up or access a specific line with the goto command.
To facilitate in-file navigation and code localization, we display: the full path of the open file, the total number of lines in the file, the number of lines omitted before and after the current window, and the line number (prepended to each visible line).
Figure 3(a) shows an example of this interface.

File editor.
We provide a few commands that let LMs create and edit files.
The edit command works in conjunction with the file viewer, allowing agents to replace a specific range of lines in the open file.
This command takes 3 required arguments: the start line, end line, and replacement text.
In a single step, agents can replace all lines between the start and end lines with the replacement text, as shown in Figure 3(b).
After edits are applied, the file viewer automatically displays the updated content, helping the agent observe the effects of its edit immediately without invoking additional commands. Figure 3(b) shows an example agent response, including a file edit.

Similar to how humans can use tools like syntax highlighting to help them notice format errors when editing files in an IDE, we integrate a code linter into the edit function to alert the agent of mistakes it may have introduced when editing a file.
Select errors from the linter are shown to the agent along with a snippet of the file contents before/after the error was introduced.
Invalid edits are discarded, and the agent is asked to try editing the file again.

Context management.
The SWE-agent system uses informative prompts, error messages, and history processors to keep agent context concise and informative.
Agents receive instructions, documentation, and demonstrations on the correct use of bash and ACI commands.
At each step, the system instructs them to generate both a thought and an action [62].
Malformed generations trigger an error response, shown in Figure 32, asking the agent to try again, which is repeated until a valid generation is received.
Once received, all past error messages except the first are omitted.

The agent’s environment responses display computer output using the template shown in Figure 30; however, if no output is generated, a specific message (“Your command ran successfully and did not produce any output”) is included to enhance clarity. To further improve context relevance, observations preceding the last 55 are each collapsed into a single line, shown in Figure 31.
By removing most content from prior observations, we maintain essential information about the plan and action history while reducing unnecessary context, which allows for more interaction cycles and avoids showing outdated file information. §A provides further implementation details.

## 4 Experimental Setup

Datasets.
We primarily evaluate on the SWE-bench dataset, which includes 2​t​r​u​e​2942true294 task instances from 1212 different repositories of popular Python packages [20].
We report our main agent results on the full SWE-bench test set and ablations and analysis on the SWE-bench Lite test set, unless otherwise specified.
SWE-bench Lite is a canonical subset of 300300 instances from SWE-bench that focus on evaluating self-contained functional bug fixes.
We also test SWE-agent’s basic code editing abilities with HumanEvalFix, a short-form code debugging benchmark [32].

Models.
All results, ablations, and analyses are based on two leading LMs, GPT-4 Turbo (gpt-4-1106-preview) [34] and Claude 3 Opus (claude-3-opus-20240229) [6].
We experimented with a number of additional closed and open source models, including Llama 3††

          https://github.com/meta-llama/llama3 and DeepSeek Coder [14], but found their performance in the agent setting to be subpar.
Many LMs’ context window is too small, such as Llama 3’s context window of 88k.
GPT-4 Turbo and Claude 3 Opus have 128128k and 200200k token context windows, respectively,††

          Token counts for different models are not directly comparable since they use different tokenizers. which provides sufficient room for the LM to interact for several turns after being fed the system prompt, issue description, and optionally, a demonstration.

Baselines.
We compare SWE-agent to two baselines.
The first setting is the non-interactive, retrieval-augmented generation (RAG) baselines established in Jimenez et al. [20].
Here, a BM25 retrieval system retrieves the most relevant codebase files using the issue as the query; given these files, the model is asked to directly generate a patch file that resolves the issue.

The second setting, called Shell-only, is adapted from the interactive coding framework introduced in Yang et al. [59].
Following the InterCode environment, this baseline system asks the LM to resolve the issue by interacting with a shell process on Linux.
Like SWE-agent, model prediction is generated automatically based on the final state of the codebase after interaction.

Metrics. We report % Resolved or pass@@11 as the main metric, which is the proportion of instances for which all tests pass successfully after the model generated patch is applied to the repository [20].
We also report the $ Avg. Cost metric, the API inference cost incurred by SWE-agent averaged over all successfully resolved instances.
Due to budget constraints, we set the per-instance budget to $4;
if a run exceeded this budget, existing edits were submitted automatically.

Configuration search.
During the design process of SWE-agent, we arrived at the final ACI design through qualitative analysis of system behavior on a small set of hand-picked examples from the development split of SWE-bench.
For the remaining hyperparameter choices, we performed a sweep over the window size, history processing, and decoding temperature, shown in §B.1.

Table 1:
Main results for SWE-agent performance on the full and Lite splits of the SWE-bench test set.
We benchmark models in the SWE-agent, Basic CLI, and Retrieval Augmented Generation (RAG) settings established in SWE-bench [20].

SWE-bench
SWE-bench Lite

Model
% Resolved
$ Avg. Cost
% Resolved
$ Avg. Cost

RAG

   w/ GPT-4 Turbo
1.31
0.13
2.67
0.13

   w/ Claude 3 Opus
3.79
0.25
4.33
0.25

Shell-only agent

   w/ GPT-4 Turbo
-
-
11.00
1.46

    w/o Demonstration
-
-
7.33
0.79

SWE-agent

   w/ GPT-4 Turbo
12.47
1.59
18.00
1.67

   w/ Claude 3 Opus
10.46
2.59
13.00
2.18

Table 2: Pass@1 results on HumanEvalFix [32]. Except for SWE-agent, we use scores as reported in Yu et al. [65].

Model
Python
JS
Java

CodeLLaMa-instruct-13B
29.2
19.5
32.3

GPT-4
47.0
48.2
50.0

DeepseekCoder-CodeAlpaca-6.7B
49.4
51.8
45.1

WaveCoder-DS-6.7B
57.9
52.4
57.3

SWE-agent w/ GPT-4 Turbo
87.7
89.7
87.9

Figure 4:
SWE-agent w/ GPT-4 Turbo Pass@​k@k performance across 66 runs on SWE-bench Lite.

Table 3:
SWE-bench Lite performance under ablations to the SWE-agent interface, which is denoted by .
We consider different approaches to searching and editing (see Figures 6 and 6, respectively).
We also verify how varying the file viewer window size affects performance, and we ablate the effect of different context management approaches.

Editor

edit action
15.0 ↓\downarrow 3.0

    w/ linting
18.0

No edit
10.3 ↓\downarrow 7.7

Search

Summarized
18.0

Iterative
12.0 ↓\downarrow 6.0

No search
15.7 ↓\downarrow 2.3

File Viewer

30 lines
14.3 ↓\downarrow 3.7

100 lines
18.0

Full file
12.7 ↓\downarrow 5.3

Context

Last 5 Obs.
18.0

Full history
15.0 ↓\downarrow 3.0

w/o demo.
16.3 ↓\downarrow 1.7

## 5 Results

Across all systems, SWE-agent w/ GPT-4 Turbo achieves the best performance all-around, successfully solving 12.4712.47% (286286/2​t​r​u​e​2942true294) of the full SWE-bench test set and 18.0018.00% (5454/300300) of the Lite split.
As shown in Table 3, compared to RAG on Lite, SWE-agent is 88-1313x more costly but yields a 6.76.7-fold improved % Resolved rate.
An LM-friendly ACI’s value is confirmed by SWE-agent’s 6464% relative increase compared to Shell-only, both with GPT-4 Turbo.

In Table 3, SWE-agent yields strong performance on HumanEvalFix with 88.388.3% pass@1 rate.
Figure 4 reveals that average performance variance is relatively low, but per-instance resolution can change considerably.
More results are given in the appendix: §B.2 shows that the success rate is uncorrelated to the issue age (controlling for possible test pollution), B.5 presents more details on performance variance and pass@​k@k, and B.7 discusses extra evaluation details.

### 5.1 Analysis of ACI Design

We perform several ablations of the SWE-agent interface, specifically with respect to the SWE-agent w/ GPT-4 configuration, summarized in Table 3.
Our case studies shed light on interesting agent behavior along with the impact of different ACI designs.

Human user interfaces are not always suitable as agent-computer interfaces.
Current LMs are vulnerable to a number of pitfalls when searching for relevant content in a Linux shell environment.
Some exploration patterns (e.g., chains of cd, ls, cat) are extremely inefficient.
grep or find look ups can perform better but occasionally produce many lines of irrelevant results.
We hypothesize that better localization is possible with faster navigation and a more informative search interface.

Figure 5: Three different Search interfaces for task instance pvlib__pvlib-python-1224.
In Shell-only, an agent performs localization using only standard bash commands and utilities.
Compared to Iterative search, Summarized search shows an exhaustive list of search results and provides guidance on refining under-specified queries.

Figure 6: Three different Edit interfaces for task instance sympy__sympy-24102. Editing with bash commands requires several actions to successfully modify a file. The Editing component defines an edit command that leverages the File Viewer component to replace the bash style of editing workflow with a single command. Linting is beneficial for stymieing cascading errors that often start with an error-introducing edit by the agent.

Figure 6 compares the Shell-only setting to two different search interfaces.
Iterative search, directly inspired by traditional user interfaces for search, e.g., Vim or VSCode, shows results one by one via the file viewer.
Agents can look through results using next and prev actions.
Each result displays the matching line along with n surrounding lines of context.
An advantage is that an agent can begin editing directly after seeing the relevant code in its search.
However, when given a large number of search results, agents tend to look through every match exhaustively, calling next until each result has been inspected.
This inefficient behavior can exhaust an agent’s cost budget or context window, leading to even worse performance than the not having additional search tools at all (15.715.7%↓\downarrow 2.3 for No search vs. 12.012.0%↓\downarrow 6.0 with Iterative search).

Compact, efficient file editing is critical to performance.
SWE-agent’s file editor and viewer are designed to consolidate the editing process into a single command that enables easy multi-line edits with consistent feedback and automatically updates the agent’s view of the file after editing.
In the No edit setting, editing options are restrictive and prone to errors; the primary methods available are either replacing entire files through redirection and overwriting or using utilities like sed for single-line or search-and-replace edits.
Both methods have significant drawbacks.
Redirection involves copying and rewriting entire files for even minor changes, which is both inefficient and error-prone.
Although sed can facilitate specific edits, executing multi-line edits is cumbersome and can lead to unintended consequences that are challenging to detect.
Moreover, both strategies lack immediate feedback about file updates, making these silent operations potentially confusing for models to interpret and increasing the risk of errors.
Without SWE-agent’s file editor interface, performance drops to (10.310.3% ↓\downarrow 7.7).
We also find that agents are sensitive to the number of lines the file viewer displays.
Either too little content (30 lines, 14.314.3% ↓\downarrow 3.7) or too much (entire file, 12.712.7% ↓\downarrow 5.3) lowers performance.

Guardrails can improve error recovery.
A prominent failure mode occurs when models repeatedly edit the same code snippet.
The usual suspect for this behavior is an agent introducing a syntax error (e.g., incorrect indentation, extra parenthesis) via an errant edit.
As discussed in Section 3, we add an intervention to the edit logic that lets a modification apply only if it does not produce major errors.
We compare this interface with the No edit and edit w/o linting alternatives in Figure 6.
This intervention improves performance considerably (without linting, 15.015.0% ↓\downarrow 3.0).

### 5.2 Analysis of Agent Behavior

Recurring problem-solving patterns emerge when LMs are equipped with a useful, intuitive ACI.
We describe several model behaviors and problem-solving patterns that can be discerned from model performance and each model’s corresponding trajectories.

Reproduction and/or localization is the first step.
SWE-agent usually begins with either writing reproduction code and/or localizing the issue’s cause to specific lines of code.
As shown in Figure 8, all trajectories begin with either create (reproduction) or find_file/search_dir (localization).
To reproduce, models will create a new file, add reproduction code to it with an edit, then run with python; this is the most popular triple of actions in Table 8.
Using this feedback along with file names and symbols in the issue description, an agent will start with a broad, directory-level keyword search, before then zooming into specific files and lines.
This is reflected in Figure 22, where the most likely actions following localization sequences like (python, find_file) and (search_dir, open) are search_file and goto, indicative of how an agent “zooms in" on a bug.
Extensive analysis on correlations between different groups of actions are discussed in §B.3.3

Remaining turns are mostly “edit, then execute" loops.
As exhibited in Figure 8, from turn 55 onwards, the most frequent two actions for all turns are edit and python.
Captured as high probability next actions following (edit, python) in Figure 22, additional localization operations are often interspersed across these later turns, where agents might look at more in-file code with search_file, scroll_up/down, or other files altogether with search_dir, find_file.
This behavior usually arises in response to new information from re-running the reproduction script.
Submissions are distributed normally from turn 1010 onwards, although resolved task instances correlate more with earlier submits (see §B.3.1).
A walk-through of common trajectory phases is in §B.3.2.

Editing remains challenging for agents.
A non-trivial minority of edit actions raise a linting error; out of 2​t​r​u​e​2942true294 task instances, 1​t​r​u​e​1851true185 (51.751.7%) of SWE-agent w/ GPT-4 Turbo trajectories have 11+ failed edits.
While agents generally recover more often than not from failed edits, the odds of recovery decrease as the agent accumulates more failed edits.
Recovery refers to a sequence of consecutive failed edits followed immediately by a successful edit.
Any attempt at editing has a 90.590.5% chance of eventually being successful.
This probability drops off to 57.257.2% after a single failed edit.
More editing phenomena are discussed in §B.3.3, and data about agents’ generated fixes are in §B.6.

Figure 7: The frequency with which actions are invoked at each turn by SWE-agent w/ GPT-4 for task instances that it solved on the SWE-bench full test set (286286 trajectories).

Figure 8:
Failure mode distribution for SWE-agent w/ GPT-4 Turbo trajectories of unresolved instances.
Each instance is labeled automatically using an LM with the categories from Table 9.

Agents succeed quickly and fail slowly.
We find that runs submitted relatively early are much more likely to be successful compared to those submitted after a larger number of steps or cost.
We show in Table 15 the distribution of resolved and unresolved instances, including only instances that did not exhaust their budget.
We observe that successful runs complete earlier and at a cheaper cost than unsuccessful ones.
In general, successful instances solved by SWE-agent w/ GPT 4 finish with a median cost of $1.211.21 and 1212 steps compared to a mean of $2.522.52 and 2121 steps for unsuccessful ones.
Furthermore, we find that 93.093.0% of resolved instances are submitted before exhausting their cost budget, compared to 69.069.0% of instances overall.
For these reasons, we suspect that increasing the maximum budget or token limit are unlikely to substantially increase performance.
More statistics about how trajectories typically conclude are in §B.9.

Most failures are incorrect implementations.
We use GPT-4o to automatically categorize unresolved trajectories (SWE-agent w/ GPT-4 Turbo on SWE-bench Lite, n=n=248248) into one of 99 manually defined categories described in Table 9.
On a hand-labeled validation set, the LM’s judgment agrees with the authors’ on 8787% of instances.
From Figure 8, about half (52.052.0%) of unresolved instances fall into the Incorrect Implementation or Overly Specific Implementation categories, suggesting that agents’ proposed solutions often simply fail to functionally address the issue or are insufficiently general solutions.
Cascading failed edits make up another 23.423.4% of failures.
More details in §B.4.

## 6 Related Work

### 6.1 Software Engineering Benchmarks

Code generation benchmarks, which evaluate models on the task of synthesizing code from natural language descriptions, have served as a long-standing bellwether for measuring LM performance [5, 1, 15, 30].
Subsequent works have built upon the code generation task formulation to contribute new benchmarks that translate problems to different (programming) languages [3, 49], incorporate third-party libraries [25, 29], introduce derivative code completion tasks [18, 32], increase test coverage [26], change the edit scope [8, 9, 64], and add robustness to dataset contamination [19].
Code generation problems are largely self-contained, with short problem descriptions (∼\sim100 lines) and corresponding solutions that are similarly brief, requiring nothing more complex than basic language primitives.
Tests are either handwritten or generated synthetically via fuzz testing.
In recent months, the rapid development of LMs has begun to saturate many of these benchmarks.
For instance, the top method solves 94.494.4% of HumanEval [70].

Gauging future trends with the code generation task paradigm can be limited by the simplicity of this setting and cost of human-in-the-loop problem creation.
In response, recent efforts have demonstrated that software engineering (SE) can serve as a diverse, challenging testbed for LM evaluation [68, 20, 28].
Repository-level code editing introduces many reasoning challenges grounded in real SE subtasks, such as spotting errant code and identifying cross-file relationships and understanding codebase-specific symbols and conventions.
As a field, SE has generally studied tasks in a more isolated manner; prior benchmarks tended to frame problems in isolation from the rest of a codebase [21, 23].

We use SWE-bench because it unites many separate SE tasks, such as automated program repair [10, 40, 55], bug localization [4, 58], and testing [22, 46, 56] under a single task formulation that faithfully mirrors practical SE.
Furthermore, SWE-bench task instances are diverse, having been automatically collected from real GitHub issues across 1212 different repositories.
In addition, SWE-bench performance is based on rigorous, execution-based evaluation with human-written unit tests.

### 6.2 Language Models as Agents

The co-emergence of stronger LMs, increasingly challenging benchmarks, and practical use cases have together motivated a paradigm shift in LMs’ inference setting.
Instead of traditional zero/few-shot generation, LM agents [17, 42, 47, 54] that interact with a real/virtual world have proliferated as the default setting for web navigation [24, 33, 36, 41, 45, 61, 62, 71], computer control [35, 53, 57], and code generation tasks [16, 50, 63].

Interaction and code generation are increasingly used together, with code as the modality of choice for actions [48, 59], tool construction [13, 51, 69], and reasoning [39, 66, 67].
Coding agents have also been applied to offensive security [11, 37, 60], theorem proving [44], and clinical tasks [38, 43, 52].
To the best of our knowledge, SWE-agent is the first work to explore language agents for end-to-end software engineering (SE).

## 7 Discussion

We introduce SWE-agent, an agent composed of an LM and ACI capable of autonomously solving software engineering tasks.
Through our design methodology, results, and analysis, we demonstrate the value of ACIs tailored to leverage LMs’ strengths and mitigate their weaknesses.
Beyond empirical applications, we hope the further study of ACIs can also make principled use of and contribute to our understanding of language models and agents, analogous to the synergy between human-computer interaction (HCI) and psychology [2].
Humans and LMs have different characteristics, training objectives, specialities, and limitations [12, 31], and the interaction design processes can be seen as systematic behavioral experimentation that could reveal more insights into these differences towards establishing a comparative understanding of human and artificial intelligence.

## Acknowledgements

We thank Austin W. Hanjie, Sam Ainsworth, Xindi Wu, Yuhan Liu, Mengzhou Xia, Dan Friedman, Tianyu Gao, Adithya Bhaskar, Aatmik Gupta, Louisa Nyhus, Alisa Liu, Ori Yoran and Richard Zhu for their valuable feedback and advice.
We would also like to thank the broader Princeton Language and Intelligence community for supporting our work.
We acknowledge support from an Oracle Collaborative Research award and the National Science Foundation under Grant No. 2239363.
Any opinions, findings, conclusions, or recommendations expressed in this material are those of the author(s) and do not necessarily reflect the views of the National Science Foundation

## Appendix

In the appendix, we provide additional analyses and more extensive discussions about SWE-agent, agent-computer interface (ACI) design, and model performance on various evaluation benchmarks.
We also provide several thorough case studies of SWE-agent behavior on select task instances.
Data, code, and leaderboard at swe-agent.com.

## Appendix A SWE-agent Design

Figure 9:
An overview over the structure of a trajectory: We first present the system prompt, demonstration (optional), and issue statement.
The agent then interacts in turn with the environment. Past observations may be collapsed, i.e. we truncate any long output, as described in Section 3.

In this section, we go into greater discussion about the design methodology, appearance, and implementation of each of the SWE-agent components.
As described in Section 3, the SWE-agent interface consists of several components that enable agents to accomplish key sub-tasks that are fundamental to solving software engineering problems.
These are generally the following:

- 1.

Localization: Identify file(s)/line(s) causing the issue.

- 2.

Editing: Generate fixes addressing the given issue.

- 3.

Testing: Write new scripts or modify existing test files to reproduce the issue and/or verify if fixes are correct.

To enable LM-based agents to efficiently carry out these individual functions and progress towards the overarching goal of resolving a codebase issue, we provide a file viewer, file editor, search / navigation system, and context management system.
In Section A.1, we provide a thorough breakdown of each of these components.
In Section A.2, we discuss the technical design decisions and challenges of building SWE-agent.
In Section A.3, we discuss how SWE-agent is configured to support the final interface, along with how SWE-agent is built to enable easy extensibility and customization to alter the interface.

### A.1 ACI Design

In this section, we revisit each component discussed in Section 3.
Per section, we first briefly review the component.
We then discuss the underlying motivation for the component with respect to existing software tools.
Finally, we note any additional thoughts that influenced the design process of the component with some occasional discussion of what aspects of the component heavily influence language model behavior.

For a quick, text-free overview, comprehensive documentation for all commands, their usage, and docstrings are included in Table 4.
Figure 9 visualizes the message history for SWE-agent.
Each prompt template is discussed thoroughly in Section C.

File viewer.

As discussed in Section 3, the File Viewer is fundamental to a language agent’s ability to understand file content and understand how different programmatic entities relate to one another.
The File Viewer refers to an interface that consists of the four commands, as shown in Table 4, and a customized standard output for displaying n lines of a file at a time.
Using the file viewer, an agent can look at n lines of a file at a time and jump around the file.
The File Viewer enables agents to perform fine-grained localization steps and also understand relationships between intra-file entities.

First, we discuss why existing software systems and graphical user interfaces are sub-optimal for LM use.
In a Shell-only setting, there are several commands that can be used to inspect file content. However, out of the box command line tools are sub-optimal or limiting for language agents for several reasons.
First, commands that print files to standard output (e.g. cat, printf) can easily flood a language agent’s context window with too much file content, the majority of which is usually irrelevant to the issue.
Enabling a language agent to filter out distractions and focus on relevant code snippets is crucial to generating effective edits.
While commands like head and tail reduce length to the first/last n lines, it is not intuitive to use bash commands to perform in-file navigation.
It is either impossible or requires a long list of arguments to show specific file lines.
Furthermore, since such Bash commands are stateless, “scrolling" up/down relative to the current file position typically requires regenerating the same lengthy command with minor changes.
Interactive tools like more and less accommodate this, but (1) representing navigation actions (multiple key up/down clicks) is intuitive for humans, but is verbose and costly for language agents, and (2) even if jumping to a specific line number is allowed, it is not possible to quickly identify what classes/methods/symbols are declared in a file and then immediately go to their definitions.

Table 4:
In additional to the standard Linux Bash commands, we provide SWE-agent with specialized tools, including an interactive file viewer, search functionalities, and edit tools for the open file. Required arguments are enclosed in <> and optional arguments are in []. The last column shows the documentation presented to the LM.

Category
Command
Documentation

File viewer

open <path> [<line_number>]

Opens the file at the given path in the editor. If line_number is provided, the window will move to include that line.

goto <line_number>

Moves the window to show line_number.

scroll_down

Moves the window up 100 lines.

scroll_up

Moves the window down 100 lines.

Search tools

search_file <search_term> [<file>]

Searches for search_term in file. If file is not provided, searches in the current open file.

search_dir <search_term> [<dir>]

Searches for search_term in all files in dir. If dir is not provided, searches in the current directory.

find_file <file_name> [<dir>]

Finds all files with the given name in dir. If dir is not provided, searches in the current directory.

File editing

edit <n>:<m> <replacement_text> end_of_edit

Replaces lines n through m (inclusive) with the given text in the open file. All of the replacement_text will be entered, so make sure your indentation is formatted properly. Python files will be checked for syntax errors after the edit. If an error is found, the edit will not be executed. Reading the error message and modifying your command is recommended as issuing the same command will return the same error.

create <filename>

Creates and opens a new file with the given name.

Task

submit

Generates and submits the patch from all previous edits and closes the shell.

There are a couple features of the File Viewer interface that make it friendlier and more operable than the Shell-only setting.
First, the File Viewer standard output contextualizes code snippets with prepended line numbers and indicators of the number of lines above/below the current region.
These details give a more focused view of a file without compromising easy viewing of other parts of the codebase.
This kind of file presentation also makes precise and consistent editing commands possible, as we discuss more thoroughly in the following section.

Another advantage of the File Viewer is that the commands are designed to be complementary and grounded in the File Viewer standard output.
This saves the model from having to do repetitive or additional actions that unnecessarily increase the potential for error.
As a concrete example, if an agent used a sed command to view the first 100100 lines of a file and wants to look at the next 100100 lines, it will have to recalculate parameters such as the start line and end line and reflect these updates correctly in the subsequent generation.
As a rule of thumb, reducing the need for models to do this arithmetic by constructing actions and standard output that complement one another and build upon the effects of prior actions is highly preferable.

Figure 10: The File Viewer and Search components of the SWE-agent interface. The corresponding commands for each component are shown in blue. These examples are copied from trajectories generated by SWE-agent w/ GPT-4 Turbo on the pvlib__pvlib-python-1603 task instance.

File editor.

The File Editor, working in conjunction with the File Viewer, primarily refers to the edit command and the guardrails it enforces to protect models against self-incurred cascading edit errors.
Editing and testing are crucial to language agents’ success on programming tasks, and a well-designed interface directly influences how well an agent’s capabilities can be elicited.
In other words, a bad interface undermines model performance.

As discussed in Section 3, editing can be very difficult in a Shell-only setting.
Built in commands (e.g., sed) often require a lengthy list of arguments, and the mis-specification of an argument can easily throw a model off track as it attempts to correct self-incurred errors.
We also observe that when agents use such commands directly, they struggle with the arithmetic skills required to generate an edit.
Details such as including the correct indentation level, inserting delimiters at specific points in a line, and adhering to stylistic preferences of the codebase all require some amount of planning or calculation.
Similar to the Shell-only file viewing process, file editing may also require repeating many commands.
For instance, performing a multi-line edit can only be represented as multiple sed calls with requisite, delicate tweaks to the arguments for every turn.
Furthermore, as referenced in Section 5.1, editing in Shell-only is usually a “silent" procedure.
Confirming whether an edit succeeded and viewing its effects requires additional steps that can bloat the editing process with extra, needless commands.

The edit command, documented in Table 4, addresses the Shell-only failure modes by being grounded in the File Viewer standard output.
The line numbers argument eliminates the need for any additional arithmetic, and the find-and-replace edit mechanism is a format that existing models are more used to.
With this functionality, agents can also perform multi-line edits in a single action.

Finally, as mentioned in Section 5.2, an important feature of the edit command is that it does not apply changes which incur a linting error.
A fair and verified assumption we make when considering this feature is that the original codebase associated with each task instance is well-formed.
In other words, we assume that codebase maintainers will only push syntactically sound code that can be compiled successfully.
When an agent issues an edit, it is applied to the codebase.
Then, we run the following linting command (CURRENT_FILE refers to the file that is currently open):

flake8 ---isolated ---select=F821,F822,F831,E111,E112,E113,E999,E902 "$CURRENT_FILE" 2>&1

The arguments for select are error codes that refer to syntax issues such as indentation.
F821821 and F822822 indicate undefined names/symbols.
F831831 indicates a duplicate argument in a function definition.
E111111, E112112, E113113 are indentation errors.
E999999 denotes a syntax error and an E902902 occurs if flake88 cannot read the source file.

If the edit does not introduce any of these errors, this command will produce no output.
The edit is kept and the updated file content is shown using the File Viewer centered around the lines the edit occurred.
If however the linting command produces output, which indicates the edit introduces a syntax error, the edit is reverted.
In place of the file viewer, a message shown in Figure 11 is displayed to the agent which shows the error that was caused, what the edit would have looked like, and the original file content.
During the development process, we experimented with variations to this message, including the omission of one or more parts.
Our takeaway was that having all three messages is helpful.
Without the error type, the agent might misdiagnose what the mistake was.
Without a snippet of the changed file content, the agent will re-issue the same command more frequently.
Without a snippet of the original file content, the agent has to attend to the same content from several turns ago; agents also sometimes generate edit’s with respect to wrong, errant file content because it is from a more recent turn.

Figure 11:
A linting error message.
This is emitted if a model generates an edit command that introduces a syntax error into the codebase.
The error message shows the before and after of the proposed edit along with what error messages were thrown.
The problem with this edit is that it omits the orientation_strategy field in its edit of the basic_chain method definition.

The editing guardrail has a drawback.
To a certain degree, it forces some edits to be done in a particular order.
For instance, in Figure 11, if the model’s intention was in fact to remove the orientation_strategy argument, due to the SWE-agent editing guardrails, it would have to remove all references from the function implementation either at the same time in a single action, or before removing it from the method header if split into two separate actions.
For this particular scenario, the latter is necessary because the file snippet is not large enough to show the entirety of the basic_chain implementation.
This example highlights the trade-offs between the flexibility and guardrails of a command.
Deciding whether to introduce a guardrail depends on how well it reduces common model errors compared to whether such restrictions hamper models’ preferred workflows.

Search & navigation.

The File Viewer and File Editor together allow agents to make edits, write tests, and perform localization at a file level.
The Search & navigation module complements these capabilities by giving agents the tools to perform keyword-driven localization at both a directory level and file level.

As discussed, the main struggles with using built in Shell-only search commands such as grep and find are (1) given a general enough term, they are prone to producing too many search results that can consume an inordinate amount of space in the context window, and (2) they are highly configurable, making search result outcomes potentially inconsistent in appearance.
The alternative to these search utilities is to navigate the file system directly with cd and look at what’s in each folder with variations of ls and cat; this kind of approach can take a large number of turns without yielding any particularly useful information.

Figure 10 visualizes the standard output for the three different search commands.
The search_dir and find_file helps agents perform directory level searches.
The reason we provide two commands is due to the kinds of keywords that are present in an issue description (e.g., class references, file names).
The search_file command allows agents to search for terms at a file-level, which is helpful for efficient fine-grained localization.
Taking a step back, the goal of these search commands is to make it easy for the agent to utilize any signal (e.g., line number, stack trace, natural language) about the root cause of an issue that may be present in the issue description or codebase.
Once again, simpler command usage patterns with consistent output formats are easier for agents to use and reduces the chance for mistakes or irrelevant outputs.

The main guardrail in place for all three search commands is curbing the number of search results to 5050 or fewer.
The downside is that reporting an error forces the model to generate another search query which can be an expensive operation.
This reflects a trade-off between keeping observations concise and making additional calls to the base LM.

### A.2 Implementation

The SWE-agent codebase is generally composed of three modules: the environment, the agent, and the logging mechanism for saving task episodes into trajectories and patch generations.

Environment.
The SWE-agent environment is heavily influenced by the InterCode library [59].
For the general pipeline of agent interactions with the environment, our work directly adopts InterCode’s interactive coding task formulation.
The environment integrates large parts of the interaction handling logic from the InterCode-Bash environment, which is essentially the Shell-only setting referenced in the paper.
As a part of this adoption, SWE-agent also uses Docker containers to ensure reproducible and safe execution.
