<!-- Part 1/3 of paper-swesmith -->

# SWE-smith: Scaling Data for Software Engineering Agents

John Yang1

  
Kilian Lieret2

  
Carlos E. Jimenez2

  
Alexander Wettig2

  
Kabir Khandpur3

  
Yanzhe Zhang1

  
Binyuan Hui4

  
Ofir Press2

  
Ludwig Schmidt1

  
Diyi Yang1

  
1Stanford University

  
2Princeton University

  
3Indepedent

  
4Alibaba Qwen

Abstract

Despite recent progress in Language Models (LMs) for software engineering, collecting training data remains a significant pain point.
Existing datasets are small, with at most 1,0001{,}000s of training instances from 1111 or fewer GitHub repositories.
The procedures to curate such datasets are often complex, necessitating hundreds of hours of human labor; companion execution environments also take up several terabytes of storage, severely limiting their scalability and usability.
To address this pain point, we introduce SWE-smith, a novel pipeline for generating software engineering training data at scale.
Given any Python codebase, SWE-smith constructs a corresponding execution environment, then automatically synthesizes 100100s to 1,0001{,}000s of task instances that break existing test(s) in the codebase.
Using SWE-smith, we create a dataset of 5050k instances sourced from 128128 GitHub repositories, an order of magnitude larger than all previous works.
We train SWE-agent-LM-32B, achieving 40.240.2% Pass@1 resolve rate on the SWE-bench Verified benchmark, state of the art among open source models.
We open source SWE-smith (collection procedure, task instances, trajectories, models) to lower the barrier of entry for research in LM systems for automated software engineering.
All assets available at https://swesmith.com.

## 1 Introduction

Figure 1:
Scaling task instances (left) and performance (right) for SWE-agent’s with SWE-smith.
Using SWE-smith, we can create 100100s to 10001000s of instances for any Python codebase, enabling us to train SWE-agent-LM-32B which achieves 40.240.2% on SWE-bench Verified.

Language Model (LM) agents, such as SWE-agent (Yang et al., 2024a) or OpenHands (Wang et al., 2024),
have made remarkable progress towards automating software engineering (SE) tasks, as tracked by benchmarks such as SWE-bench (Jimenez et al., 2024b).
However, the most effective agents still rely on proprietary LMs, as building open source LMs for SE remains bottlenecked by the lack of large-scale, high-quality training data.
To ensure that open research remains relevant in this field, it is critical to develop infrastructure for collecting software engineering training data at scale.

The current open-source ecosystem offers two kinds of data sources to train LMs on SE tasks.
One simple approach is to crawl pull requests (PRs) and issues from GitHub repositories.
However, without execution environments or tests, these instances offer no reliable way of validating generated solutions,
and LMs are limited to learning from the surface form of code (Xie et al., 2025a) or via rewards based on superficial string similarity (Wei et al., 2025).

In contrast, SWE-bench provides reliable validation by running unit tests against proposed solutions.
Another line of work has simply extended the SWE-bench collection strategy to a new set of repositories for training purposes (Pan et al., 2024).
This produces flexible environments for training and distilling LM agents, since we can generate agent trajectories and filter them based on the unit test results.
However, the scalability of this approach is severely limited by the challenges associated with SWE-bench’s collection strategy.
SWE-bench’s filtering process leaves only a small number of PRs that not only resolve a Github issue, but also make meaningful changes to unit tests.
Also, setting up execution environments for each instance requires a substantial amount of human intervention.

In this paper, we introduce the SWE-smith toolkit, which marries the flexible execution environments of SWE-bench with scalable instance collection (Figure 1).
SWE-smith features several techniques to automatically synthesize bugs in existing GitHub repositories,
such as (1) generating errant rewrites of functions with an LM, (2) procedurally modifying the abstract syntax tree (AST) of functions, (3) undoing PRs, and (4) combining bugs.
Our key insight is that execution-based validation can not only validate proposed solutions,
but also identify bug candidates which cause substantial software regression (i.e., break tests).

Figure 2:
SWE-smith creates training data for software engineering agents by crafting bugs into real codebases.
Given a codebase, we employ several strategies to create task instances that break existing tests.
Using SWE-smith, we create 5050k+ task instances with execution environments from 128128 real world repositories.

In a nutshell, SWE-smith puts forth the following task creation workflow, as shown in Figure 2.
Given a codebase, we automatically set up a corresponding environment using SWE-agent (Yang et al., 2024a).
Within this environment, we then use the aforementioned techniques to synthesize 100100s to 1,0001,000s of task instances.
Finally, we craft realistic issue descriptions automatically with LMs.
SWE-smith’s design significantly reduces the amount of human labor and storage required for constructing execution environments.
Using SWE-smith, we create a dataset of 5050k task instances across 128128 real-world GitHub repositories.

Using the SWE-smith dataset, we achieve a new open-weight state of the art result on SWE-bench verified.
Using the SWE-smith task instances, we generate 5,0165{,}016 expert trajectories with Claude 3.7 Sonnet and fine-tune Qwen 2.5 Coder Instruct 3232B.
The resulting LM, SWE-agent-LM-32B, achieves 40.2%40.2\% (+33.433.4%) on SWE-bench Verified in a single attempt, without inference-time scaling.
This sets a new state of the art for open-weight models.

The scale and diversity of the SWE-smith dataset enables us to begin establishing truths and investigate interesting phenomena about developing SWE-agents.
Training on more instances, bug types, and repositories helps.
LM generated issue text approximates real ones effectively.
Using SWE-smith, we find that it’s possible to optimize LMs to perform well for specific repositories while only suffering minor generalization loss.

We release SWE-smith as an open-source toolkit — including instances, environments, and trajectories — to catalyze the development of stronger open-source LM agents.

## 2 SWE-smith: Software Task Generation at Scale

The core principle of SWE-smith’s collection strategy is to define an execution environment first, and then synthesize task instances within the environment.
Conceptually, this is a simple inversion of SWE-bench’s approach, which instead prioritizes identifying task instances, and then attempts to build an environment for each.
In this section, we describe the procedure in detail and show how, in practice, SWE-smith scales significantly better in terms of repositories, task instances, and storage.

### 2.1 Collection

Building execution environments for repositories with passing tests.
Given a repository, we run SWE-agent (Yang et al., 2024a) on the latest commit for at most 100100 steps, instructing it to install the codebase and run the test suite.
We then manually verify the installation and testing instructions, check if more than 8080% of existing tests pass, and finally create a Docker image for the repository.
We target repositories for the 5,0005,000 most downloaded packages listed in the Python Package Index (PyPI) as of November 18, 2024, sort the PyPI packages by GitHub stars, and then remove any PyPI package with less than 1,0001,000 stars, as well as all 1212 SWE-bench test repositories from consideration.
More in §A.2.

Creating task instance candidates.
Per repository, we employ four different strategies to create candidates.
As shown in Figure 2, each strategy takes in a repository as input, then produces task instance candidates represented as .diff files.
Extensive details in §B.

- •

LM Generation: Per repository, we identify all programmatic entities (functions, classes), then take two approaches: (1) provide an LM with the function and prompt it to introduce errant modifications (henceforth referred to as “LM Modify”), and (2) given only the function header and docstring, ask the LM to rewrite it (“LM Rewrite”).
More in §B.1.

- •

Procedural Modification: Per function, we acquire an abstract syntax tree (AST) representation of the code, then randomly perform one or more transformations (e.g., remove a conditional/loop, change an operator, +1111 more. See Table 8).
More in §B.2.

- •

Combine Bugs: LM generation and Procedural Modification task instances exclusively edit one function or class.
To create more complex tasks that require editing multiple portions of the codebase, we devise a “Patch Combination” strategy that creates a task instance by aggregating candidates from the same file(s) or module(s).
More in §B.3.

- •

Invert PRs (or “PR Mirror”): Per repository, we collect all PRs that modify Python files.
Per PR, we attempt to undo its revisions in the current version of the repository.
To achieve this, we provide an LM with the PR’s code changes (a .diff plaintext) and prompt it to rewrite each affected file such that the PR edits are reverted.
Unlike SWE-bench, we do not check out the PR’s base commit, as the install specifications determined in the previous step may not be compatible with older versions of the repo.
More in §B.4.

Execution-based validation of candidates.
We apply each candidate patch to the corresponding repository, run the test suite, and only keep patches that break one or more existing, passing tests (referred to as Fail-to-Pass or F2P test(s)).
For efficiency purposes, we also limit testing runtime to two minutes; bug candidates that cause test runtimes in excess of this time limit are discarded.
Minor additional details in §A.3.

Generating problem statements.
The issue text associated with a bug can significantly alter the difficulty and feasibility of the task instance.
Detailed descriptions of “expected” vs. “observed” behavior or bug-reproduction code in issue text heavily affect an agent’s capacity to localize bugs or iterate on proposed solutions.
We explore several techniques covered fully in §D, and ultimately settle on a simple strategy.
Per task instance, we provide an LM with the .diff patch, source code of a random F2P test, and execution output from running the repository’s test suite with the bug patch applied.
We prompt the LM for GitHub issue-style text that includes reproduction code based on the F2P test.

What human labor remains?
The steps requiring manual effort are (1) parsing the correct installation setup procedures from the agent trajectory (∼7\sim 7 min per repository),
and (2) implementing the parser for test outputs (∼1\sim 1 min per repository).
Step two requires very little time because parsers can be reused for repositories with the same testing infrastructure (e.g., pytest).
SWE-smith removes the need for manual efforts to determine installation specifications for multiple versions of a codebase across time, the most costly step of SWE-bench collection.
Creating SWE-smith took one author ∼20\sim{}20h of human labor.

### 2.2 Features

We apply SWE-smith to 128128 Python repositories, generating a total of 5050k instances.
Table 1 captures the key statistics.
On average, we generate 381381 task instances per repository, with as many as 22772277 for pandas-dev/pandas.
We summarize the distribution of task instances per repository in Figure 1, where repositories are grouped into one of six general categories.
SWE-smith took $13601360 to create ($10001000 to generate bugs, $160160 for automatic repository installation with SWE-agent, $200200 to generate issues for 1010K bugs).
Generating an issue costs 2.542.54¢ on average.
More dataset analyses in §C.

Figure 3:
Distribution of instances per repo for 128128 repo’s grouped into 66 categories.

Bug Type
Yield %
# Insts
Cost
F2P
Lines

Combine
96.996.9%
10,09210,092
0.000.00¢
1515
1111

LM Modify
56.056.0%
17,88717,887
0.380.38¢
44
33

LM Rewrite
35.035.0%
4,1734,173
3.933.93¢
44
2424

PR Mirror
33.833.8%
2,3442,344
5.535.53¢
33
1414

Procedural
40.240.2%
15,64115,641
0.000.00¢
77
55

Total
50.1
50,137
2.32¢
6
5

Table 1:
Summary of SWE-smith statistics.
“Yield %” is the % of candidates generated by a strategy that break 1+1+ tests.
“Cost” is the average cost to generate one candidate.
“F2P” (Fail to Pass tests), “Lines [Edited]” are median values.

Bug generation strategies vary in cost and yield rate.
Of methods relying on LMs, PR Mirrors are more expensive because the task entails rewriting entire files, as opposed to individual functions for LM Modify and LM Rewrite.
Yield rates are limited by either lack of test coverage for the change or because the bug candidate did not actually introduce relevant issues.
For example, for LM Rewrite, the LM is asked to re-implement the function; it is not explicitly asked for bugs.
When requested outright (LM Modify), the yield is higher.

Dataset
# Tasks
# Repos
Exec?
Source
Env. Size

R2E  (Jain et al., 2024)
0.250.25k
137137

Synth
270270 GBs

R2E-gym (Subset)  (Jain et al., 2025)
4.64.6k
1010

Synth
44 TBs

SWE-bench-extra  (Badertdinov et al., 2024)
6.386.38k
22k

Real
-

SWE-bench-train  (Jimenez et al., 2024b)
1919k
3737

Real
-

SWE-fixer  (Xie et al., 2025a)
115115k
856856

Real
-

SWE-gym  (Pan et al., 2024)
2.42.4k
1111

Real
66 TBs

SWE-smith
5050k
128128

Both
295295 GBs

Table 2:
Comparison of open source training datasets for software engineering tasks.
Relative to existing datasets, SWE-smith has multiple times the number of task instances, repositories, and environments at a fraction of prior storage costs.
SWE-fixer and SWE-bench-train task instances do not have execution environments, so “Env. Size” is blank.

How difficult are SWE-smith task instances?
To determine whether task instances produced by SWE-smith are realistic and challenging, we train a Qwen 2.52.5 3232B model on 1,6991{,}699 human-annotated (task, label) pairs from Chowdhury et al. (2024) to rate tasks as (easy, medium, hard) by training.
To quantify difficulty, each difficulty label corresponds to values of 11/55/99.
The model achieves 75.375.3% test accuracy.
We then rate difficulty of task instances from both SWE-smith and prior SWE-bench style datasets (Chowdhury et al., 2024; Jimenez et al., 2024b; Pan et al., 2024; Yang et al., 2024b).
SWE-smith task instances span a broad range of difficulties, similar to SWE-bench and SWE-gym.
The average difficulty score for SWE-smith (5.275.27–5.725.72 across bug generation strategies) is comparable to SWE-bench (5.015.01) and SWE-gym (5.625.62). This suggests SWE-smith enables realistic and appropriately challenging evaluation.
We discuss why bug strategies yield different levels of difficulty and visualize difficulty per dataset in §E.

Scaling execution environments.
Unlike SWE-bench which creates a Docker image per task instance, SWE-smith leverages a simpler design where tasks from the same repository share the same environment, reducing storage overhead significantly, as shown in Table 2.
This approach not only makes scaling task instances more affordable, but also renders SWE-smith more accessible and maintainable than existing datasets.
We estimate that creating a similar quantity of task instances (5050k) using SWE-bench would require 5050 to 150150 TBs of storage for environments, a 500500x difference.
Extended discussion in §C.1.

## 3 Experiments

To explore the utility of SWE-smith for training software engineering agents, we use rejection sampling fine-tuning (Yuan et al., 2023) as the primary procedure for improving a base LM with SWE-smith.
Our experiment workflow is as follows.
First, we curate a subset of SWE-smith task instances.
Next, we run an agent system with an expert model on this subset.
At this step, the trajectory corresponding to each run is recorded.
Then, we fine-tune the base (or “student”) model on the trajectories corresponding to resolved instances.
Finally, we evaluate the agent system run with the student model on a separate, test split.

Models. For expert models, we use claude-3-7-sonnet-20250219 (Anthropic, 2025).
For fair comparisons with prior works (Pan et al., 2024), we also use claude-3-5-sonnet-20240620 and gpt-4o-2024-08-06.
We use the Qwen-2.5-Coder-Instruct (Hui et al., 2024) 77B and 3232B series as the base models.
Training and hyperparameter details are in §F.1.

Agent system. We use SWE-agent (Yang et al., 2024a), an agent system for solving GitHub issues.
SWE-agent provides a base LM with an Agent Computer Interface (ACI) that enables more effective interactions with a codebase.
At each turn, SWE-agent prompts an LM to generate a ReAct (Yao et al., 2023b) style (thought, action) pair, where the action either edits a file or executes a shell command.
We choose SWE-agent because, at the time of writing, SWE-agent with Claude 3.7 Sonnet is the top open source solution on SWE-bench.
When generating trajectories with expert models, we run SWE-agent for at most 7575 steps and $2.002.00 cost limit.
For inference of student models, we impose the same 7575 step maximum and fix temperature at 0.00.0.
Full configuration details are in §F.1.

Evaluation metrics.
We evaluate on the SWE-bench Lite and Verified (Chowdhury et al., 2024) subsets.
SWE-bench evaluates AI systems on their ability to solve software issues from 1212 real world GitHub repositories.
The Lite split is a subset of 300300 instances, curated to be an easier evaluation set that’s less costly to run.
The Verified split is a human-curated subset of 500500 instances, selected for clearer problem statements and more reliable evaluation.
To assess generalization beyond Python, we also evaluate on SWE-bench Multilingual, a new dataset introduced in this paper.
SWE-Bench Multilingual consists of 300300 task instances that cover 99 additional programming languages.
See §F.2 for more details.
We report the % resolved metric, the proportion of successfully resolved instances.

## 4 Results

Table 3 compares the performance of Qwen 2.5 Coder Instruct models (7B and 32B), fine-tuned on 5,0165{,}016 SWE-smith trajectories.
We refer to them as SWE-agent-LM-7B and SWE-agent-LM-32B; the latter achieves state-of-the-art performance.

Model
System
Train Size
Lite
Verified

Closed Weight Models

GPT-4o (OpenAI, 2024a)
Agentless
-
32.032.0
38.838.8

OpenHands
-
22.022.0
-

SWE-agent
-
18.318.3
23.023.0

Claude 3.5 Sonnet (Anthropic, 2024)
Agentless
-
40.740.7
50.850.8

AutoCodeRover
-
-
46.246.2

OpenHands
-
41.741.7
53.053.0

SWE-agent
-
23.023.0
33.633.6

Claude 3.7 Sonnet (Anthropic, 2025)
SWE-agent
-
48.0
58.2

Llama3-SWE-RL-70B (Wei et al., 2025)
Agentless
11M
-
41.041.0

Open Weight Models

Lingma-SWE-GPT-72B (Ma et al., 2024)
SWE-SynInfer
-
-
28.828.8

Qwen3-235B-A22B (Qwen et al., 2025)
OpenHands
-
-
34.434.4

R2E-Gym-32B (Jain et al., 2025)
OpenHands
3.33.3k
-
34.434.4

SWE-fixer-72B (Xie et al., 2025a)
SWE-Fixer
110110k
24.724.7
32.832.8

SWE-gym-32B (Pan et al., 2024)
OpenHands
491491
15.315.3
20.620.6

SWE-agent-LM-7B
SWE-agent
22k
11.711.7
15.215.2

SWE-agent-LM-32B
SWE-agent
55k
30.7
40.2

Table 3:
Resolve rates for existing solutions on SWE-bench Lite and Verified, collected from  Jimenez et al. (2024a), compared to models fine-tuned on SWE-smith.
All performance numbers are pass@11.
We do not compare against systems that use verifiers or multiple attempts at test time.

The final dataset of 5,0165{,}016 training points was curated as follows.
We start by collecting a large pool of expert trajectories.
First, we carried out each of the ablations in Section 4.1, giving us an initial set of 5,1055{,}105 trajectories.
Next, based on our observation that PR Mirror and LM Rewrite task instances yield the most effective expert trajectories (discussed below), we run the expert model on all task instances of these types, bumping up the total number to 6,4576{,}457 task instances.
Ultimately, we attempt to generate expert trajectories for 8,6868{,}686 unique task instances, or 17.317.3% of the SWE-smith dataset.
Reinforcing the difficulty rating findings from Section 2.2, we observe that SWE-smith task instances are non-trivial for the top agent systems today.
The final pool of 6,4576{,}457 represents a 3636% resolve rate of all 17,90617{,}906 attempts to solve one of the 8,6868{,}686 task instances.

Next, we perform minor filtering of this collection.
As reported in Pan et al. (2024), we also observe that “easier” trajectories – task instances that are repeatedly solved across multiple runs — degrade model performance.
Therefore, we limit the number of times any SWE-smith task instance is represented in the training set to 33 trajectories.
This leads to the final 5,0165{,}016 training set.
More details in §F.3.

Performance improves with more data points.
Extending similar graphs from  Jain et al. (2025); Pan et al. (2024), Figure 1 shows increasing performance with more trajectories.

Comparison at the same training set size.
To compare with prior works (Jain et al., 2025; Pan et al., 2024), we run expert trajectory generation on 10001000 random SWE-smith task instances with SWE-agent + Claude 3.5 Sonnet (800800) or GPT-4o (200200).
We then fine-tune the 3232B model on 500500 successful trajectories, a training set size both works report on.
Our model achieves a 28.228.2% resolve rate on SWE-bench Verified, a relative difference of +8.2+8.2% with Pan et al. (2024) and +0.7+0.7% with Jain et al. (2025).

### 4.1 Ablations of SWE-smith

We perform several ablations of how SWE-smith’s bug and problem statement generation strategies impact the quality of training data.
We use Claude 3.7 Sonnet as the expert for fine-tuning Qwen 2.52.5 77B Coder Instruct, and report the performance on SWE-bench Verified.

LM Rewrite and Procedural bugs are comparable to PR mirrors.
We randomly sample 10001000 instances per bug generation strategy (LM Modify, LM Rewrite, Procedural Modifications, PR Mirrors).
Per instance, we generate issue text with an LM and run expert trajectory generation.
We then fine-tune a student model per strategy, capping training points to the minimum number of successful trajectories from any strategy (507507) for fair comparison.

Table 5 summarizes the results.
Trajectories generated from PR mirrors are empirically the most effective training data — this is expected, since they are most reflective of SWE-bench.
What’s noteworthy is that trajectories from Procedural Modification and LM Rewrite instances lead to competitive models.
There is a steep drop-off with LM Modify bugs.

LM generated issues are comparable to real issues.
We randomly sample 600600 PR Mirror task instances.
We compare LM generated issues with three alternatives — fixed issue templates, the source code + test logs of a random Fail-to-Pass test, and the original issue text associated with the PR.
We again cap training points to the minimum number of successful trajectories (259259) for fairness.

As shown in Table 5, training on task instances with LM generated issues is empirically comparable to using the original issue text.
Using fixed issue templates not only leads to the fewest successful trajectories, but also results in relatively homogeneous problem solving sequences.
The expert trajectories from fixed issue templates have 3131% fewer unique actions compared to LM generated text (379379 vs. 550550).
While providing a Fail-to-Pass test case leads to more successful expert trajectories, leaking the evaluation criteria causes the model to skip over writing a reproduction script, which accounts for the performance drop.
Of 500500 SWE-bench Verified instances, the student model trained on LM-generated issues attempts to reproduce the bug for 379379 of the runs.
The model trained on test-based issues only does so for 127127 cases, a 6666% decrease.

Strategy
# Trajs.
% Resolved

LM Modify
802802
5.75.7 (±1.5\pm 1.5)

LM Rewrite
507507
8.88.8 (±1.7\pm 1.7)

Procedural
745745
8.68.6 (±1.8\pm 1.8)

PR Mirror
557557
9.29.2 (OPEN±1.7)\pm 1.7)

Table 4:
Comparison of training on 10001000 SWE-smith instances created with different strategies.

Issue
# Trajs.
% Resolved

Fixed
259
6.46.4 (±1.5\pm 1.5)

F2P Test
390
7.37.3 (±1.9\pm 1.9)

LM
328
7.77.7 (±1.5\pm 1.5)

Original
319
7.87.8 (±1.8\pm 1.8)

Table 5:
Comparing training on 600600 PR Mirror instances with varied issue text.

Task difficulty correlates with solvability but not with effectiveness as training data.
First, we run our difficulty rating model on 1010k randomly selected SWE-smith task instances.
From this pool, we curate subsets of 10001000 instances corresponding to the three difficulty levels, then run expert trajectory generation per subset 33 times.
For the easy/medium/hard subsets, the resolve rate by the expert model are 58.658.6%, 41.041.0%, and 17.017.0% respectively.

Next, from all successful trajectories, we create four fine-tuning datasets of 500500 trajectories each corresponding to difficulty scores of 22, 44, 66, and 88.
As mentioned in Section 2.2, the corresponding scores for easy/medium/hard are 11/55/99.
Therefore, the SFT dataset for score 22 is made up of trajectories corresponding to 375375 easy and 125125 medium instances, and so on.
Somewhat surprisingly, we do not observe strong correlation between increased difficulty and downstream performance.
For the student models trained on the 22/44/66/88 difficulty SFT datasets, we get pass@1 scores of 12.412.4%, 10.810.8%, 13.613.6%, and 12.212.2% on SWE-bench Verified.

Figure 4:
We fine-tune a 77B base and our 3232B models on 700700 trajectories for SymPy.
Specialization boosts performance with minor generalization loss.

Figure 5:
At 700700 training samples, we observe performance increases logarithmically with repositories.

Training on more repositories improves general performance.
We train models in four settings by sampling 700700 expert trajectories on Procedural Modification tasks from pools of 44, 2525, 5050, and 100100 repositories.
Echoing similar findings for code generation tasks (Xie et al., 2025b), we find that increasing repositories represented in the training set improves performance, as shown in Figure 5, with an approximately logarithmic relation between model performance and number of repositories.

Repository-specialized models excel on the target repository with minor generalization loss.
We experiment with training models to be specialists on one particular repository.
To assess performance, we evaluate models on a subset of SWE-bench Verified tasks that are (1) from SymPy, and (2) created after January 1st, 2022, a total of 2222 instances.
To create SymPy specific training data, we first select a base commit of SymPy just before the cutoff date.
Next, we create 12761276 Procedural Modification task instances, then generate 700700 expert trajectories.
We evaluate specialization in two settings: (1) single-repository fine-tuning, and (2) specialist stage fine-tuning, both shown in Figure 5.
For single-repository tuning, we compare a model initialized with Qwen-2.5-Coder-Instruct 7B and trained on 700700 instances sampled from 100100 repositories, to the same Qwen base model but fine-tuned on the 700700 SymPy instances only.
For specialist stage fine-tuning, we simply compare SWE-agent-LM-32B to the same model further fine-tuned on the 700700 SymPy instances.

Specialization significantly boosts performance for the target repository with only slight drops in general performance in both the single-repository fine-tuning (21.221.2% vs. 13.613.6%) and specialist stage fine-tuning (42.442.4% vs. 33.333.3%) settings.

### 4.2 Analysis of Agent Behavior

Figure 6:
SWE-agent-LM-32B takes fewer steps to submit compared to Claude 3.7 Sonnet for instances resolved by both models.

Figure 7:
For unsuccessfully resolved tasks, a frequent failure mode is that SWE-agent-LM-32B will repeat actions.

This section analyzes the behavior, failure modes, and efficiency of SWE-agent when run with SWE-agent-LM-32B or Claude 3.7 Sonnet on SWE-bench verified.

SWE-agent-LM-32B can solve tasks efficiently. SWE-agent-LM-32B resolves tasks in fewer steps on average (24.9) than Claude 3.7 Sonnet (29.1), though the difference becomes marginal when accounting for different average difficulties of the resolved tasks: On the overlap of tasks that are resolved by both LMs, SWE-agent-LM-32B uses 24.8 steps compared to 25.6 used by Claude 3.7 Sonnet (see Fig. 7).
While shorter trajectories are not always preferred (additional actions can be used for additional validation purposes, for example), this shows that SWE-agent-LM-32B solves tasks very efficiently.
At the same time SWE-agent-LM-32B also demonstrates that it can remain focused throughout long trajectories, with 31 instances being resolved after 40 steps or more.
We further highlight that the accuracy of naturally terminating
11
              1

            i.e., excluding agent runs that are terminated due to errors or cost/step count limits. Note that SWE-agent still extracts and submits any changes performed by the agent in these cases and some of them can be successful (for example if the agent is terminated due to cost while testing already performed edits).
agent submissions with SWE-agent-LM-32B achieve an accuracy nearly matching that of Claude 3.7 Sonnet (60% vs 63%), showing that SWE-agent-LM-32B is adept at determining whether an instance has been resolved.
As the overall cost and turn count averages scale strongly with the cost and turn limits, we reserve a more thorough analysis for §F.5.1.

Repetitive actions are a key problem.
We observe a tendency for SWE-agent-LM-32B to get stuck in long sequences of repetitive actions, in particular long sequences of calls that display different portions of a file instead of using search commands.
22
              2

            In fact, these str_replace_editor view commands make up 7373% of the longest repetitive sequences. For this analysis, we look at repetitions of the base command, i.e., without any arguments. See §F.5 for more.
More than 25% of SWE-agent-LM-32B trajectories have a repetitive sequence of at least length 10, compared to less than 4% for Claude 3.7 Sonnet (see Figure 7).
The occurrence of long repetitive sequences correlates strongly with the agent’s ability to solve the corresponding task instance, largely because the LM continues issuing similar commands until either the agent cost or turn limit is reached, at which point the run is terminated.
For example, repetitive sequences of length 10 correspond to an 89% failure probability.
Simple interventions from the agent scaffold can mitigate repetitive actions, but do not seem to improve resolve rates (see §F.5).

Figure 8:
More than half of the unresolved instances of SWE-agent-LM-32B correspond to runs terminated by cost/step limits, and these limits are frequently reached before source code has been modified. See §F.5 for more.

Localization is the dominant failure mode.
Guided by a short plan in the system prompt, SWE-agent typically starts by localizing (search and read actions), reproducing (test file creation and execution), before modifying source files and validating the fixes.
If the agent gets stuck at any of these stages or keeps on iterating, the agent loop is eventually interrupted by runtime limits (cost, number of LM calls, runtime).
While this rarely happens with Claude 3.7 Sonnet, 53% of SWE-agent-LM-32b’s failures are associated with such limits (Figure 8).
The agent often already gets stuck during localization or initial efforts to reproduce a bug, with endlessly repeated actions being a persistent issue.
More on failure modes in §F.5.

## 5 Related Work

LMs for Software Engineering. As contemporary LMs have saturated traditional code generation tasks (Austin et al., 2021; Chen et al., 2021), software engineering benchmarks (Jain et al., 2024; Jimenez et al., 2024b; Yang et al., 2024b; Zhao et al., 2024; Zan et al., 2025), notably SWE-bench, have become a new de facto evaluation setting due to their diverse, complex, real-world programming challenges.
The most significant source of open source progress on SWE-bench has been the development of LM-based workflows (Orwall, 2024; Xia et al., 2024; Zhang et al., 2024b) and agents (Antoniades et al., 2024; Wang et al., 2024; Yang et al., 2024a; Zhang et al., 2024a).
Workflow-based systems are typically human-engineered decompositions of a task into a sequence of sub-goals.
Yang et al. (2024b) suggests such pipelines may not generalize effectively to non-Python repositories, requiring additional human intervention to re-adapt.
We therefore elect to focus on generating trajectories with and for LM agent systems (Sumers et al., 2024; Yang et al., 2023; Yao et al., 2023b).
Because no workflow is imposed, agent systems inherently rely more on the LM to plan and refine its actions, putting more focus on an LM’s capabilities, not inference scaffolds.

Training Datasets for Coding.
Prior work around training data has focused on instruction following  (Luo et al., 2023; Muennighoff et al., 2024; Shypula et al., 2024; Wei et al., 2024a; Wei et al., 2024b; Yu et al., 2024) and preference learning (Liu et al., 2024a; Liu et al., 2024b) for code completion tasks.
Several recent works introduce training sets for retrieval augmented generation (Jimenez et al., 2024b; Xie et al., 2025a), workflows (Wei et al., 2025), and agent (Badertdinov et al., 2024; Ma et al., 2024; Pan et al., 2024; Jain et al., 2025) approaches to SWE-bench.
Our work applies Haluptzok et al. (2023) at a repository level: by having an LM break a codebase, we drastically reduce the human effort needed to define a task and build its environment.
Concurrent to our work, Xie et al. (2025b) (RePOST) also constructs execution environments for repository functions, but differs significantly in methodology and evaluation.
RePOST sandboxes a function and its dependencies to a separate script, then generates tests with an LM, removing the original codebase as context.
The tasks’ source is repository-level; the environments and tasks are not.
RePOST evaluates solely on code generation (e.g., HumanEval (Chen et al., 2021)).
Jain et al. (2025) (R2E-Gym) improves open source LMs’ performance on SWE-bench with inference time scaling and verifiers.
R2E-gym’s 5151% resolve rate is not comparable to Table 3 results, as each instance is attempted 2626 times.
R2E-gym’s 4.64.6k training instances are collected using SWE-bench’s pipeline, with some augmentations around using LMs to synthesize issue text and tests.
To our knowledge, we are the first to address the limited scalability
of previous approaches.

## 6 Discussion

Limitations and future directions.
First, SWE-smith’s collection pipeline is Python-centric.
The mechanisms to identify programmatic objects (e.g. functions, classes) and perform transformations rely heavily on the Python specific ast library.
That said, SWE-smith’s collection strategy is transferable to other languages.
Second, due to both compute/budget constraints and our work’s primary stance as a dataset contribution, we only include fine-tuning as a demonstration of SWE-smith’s effectiveness.
We do not explore other training techniques such as reasoning capabilities elicited via reinforcement learning.

Conclusion.
We introduce SWE-smith, a dataset of 5050k software engineering task instances from across 128128 real world GitHub repositories.
SWE-smith collection pipeline allows us to scale up task instances, environments, and trajectories at a fraction of prior costs without sacrificing faithfulness to open source software development practices.
Using SWE-smith, we train SWE-agent-LM-32B, achieving a state-of-the-art 40.240.2% on SWE-bench Verified.
Our experiments show how SWE-smith can be used to identify fundamental trends about developing SWE-agents.
We believe SWE-smith provides the foundational data and infrastructure needed to train software engineering agents in a truly scalable manner.

## Acknowledgments

We thank Princeton Language & Intelligence (PLI) for providing credits for running closed-source API models.
Thanks to Samuel Ainsworth for his constant support of bitbop.io (https://bitbop.io/), the compute service for which the majority of the project was carried out with.
We’d also like to thank Akshat Bubna, Howard Halim, Andrew Liu, Peyton Walters, and the great team at Modal (https://modal.com/) for providing credits that made fine-tuning and model serving efforts extremely easy for this project.
This work is partially supported by ONR grant N000142412532 and NSF grant IIS-2247357.
We also thank Open Philanthropy and Andreessen Horowitz for providing funding for this work.
Finally, thanks to Tianyu Gao, William Held, Niklas Muennighoff, Rafael Rafailov, Yijia Shao, Chenglei Si, Anikait Singh, Tianyi Zhang, Kexin Pei, and Karthik Narasimhan for constructive discussions and support throughout this project.

## Appendix

The appendix is generally structured as follows.
In Sections A to D, we review details about SWE-smith’s infrastructure and collection strategies for curating the SWE-smith task instances and execution environments, providing comparisons to existing datasets such as SWE-bench and SWE-gym along the way.
In Sections E and onward, we discuss more about how we created the trajectories dataset, then provide additional ablations and results showcasing the effectiveness of SWE-smith as a dataset.

Figure 9:
An overview of pipelines in SWE-smith.
Scripts/functions and manual steps are highlighted in blue.
Artifacts that are also the inputs and outputs of these scripts are in orange.
SWE-smith fits in seamlessly with the SWE-bench and SWE-agent ecosystem.
Use SWE-smith to construct execution environments and generate task instances.
Use SWE-agent to generate expert trajectories on SWE-smith task instances and run inference with models trained on these trajectories.
Use SWE-bench to evaluate how good your models are at resolving GitHub issues and performing software engineering tasks.

## Appendix A Infrastructure

We cover additional details about how SWE-smith works, specifically

- •

The form factor of a SWE-smith task instance.

- •

How we identify repositories and the SWE-agent configuration we use to automatically install them.

- •

How the task validation and evaluation harnesses work.

### A.1 SWE-smith Task Instance

We briefly review the format of a SWE-smith task instance, highlight how it is different from a SWE-bench task instance, and discuss why SWE-smith’s relatively simple infrastructure compared to SWE-bench allows us scale task collection much more efficiently.

A SWE-smith task instance is very similar to the form factor of a SWE-bench task instance, with several minor differences.
A SWE-smith task instance includes the following fields:

- •

repo: The repository the task instance is from.

- •

instance_id: A unique identifier (usually (repo).(bug_type).(hash))

- •

base_commit: Hash of the GitHub branch that points to the repository with the bug patch applied.

- •

patch: The diff that causes the bug. It is applied to the original codebase to create the bug. Reverting this patch is effectively the solution.

- •

problem_statement: The generated issue text that conveys the bug.
It is provided to a model or system before it begins attempting a fix.

- •

created_at: A timestamp matching when the bug was successfully validated and pushed to the mirror repository as a branch.

- •

FAIL_TO_PASS: The unit tests that break when the test suite is run with the bug patch applied.

- •

PASS_TO_PASS: The unit tests that do not break.
These correspond to the set of all tests minus the FAIL_TO_PASS tests.

We summarize the key distinctions between a SWE-smith and SWE-bench task instance:

- •

SWE-smith task instances do not include the version or environment_setup_commit fields, which SWE-bench requires as additional identifiers for specifying repository-specific installation instructions across time.
In SWE-smith, unique installation instructions are specified for each (repository, commit).

- •

The hints_text field is not included. In SWE-bench, this refers to the issue and PR thread comments written after the first commit of the corresponding PR.

- •

The created_at field is assigned the timestamp reflecting when the bug was successfully validated.
Originally, created_at refers to when a PR was created.

- •

There is no test_patch field, as the SWE-smith collection pipeline does not create or synthesize any hidden tests.
All FAIL_TO_PASS bugs are visible and runnable in the repository at inference time.

### A.2 Repository Selection

In addition to the criteria discussed in Section 2.1, we also ensure that a repository has a license that allows non-proprietary use.
The majority of software licenses are permissive (BSD, MIT, Apache), while the remainder are largely protective licenses (GPL) that still allow for non-commercial use.
We inspected the repositories with custom licenses and confirmed they allowed for the use cases exercised in our work.
The licenses for each repository are fully listed in Table 6.

Apache License 2.0

Project-MONAI/MONAI; alanjds/drf-nested-routers; arrow-py/arrow; buriy/python-readability; facebookresearch/fvcore; getmoto/moto; google/textfsm; iterative/dvc; jax-ml/jax; jd/tenacity; kayak/pypika; modin-project/modin; pyca/pyopenssl; spulec/freezegun; tkrajina/gpxpy; tornadoweb/tornado; weaveworks/grafanalib

BSD 2-Clause ”Simplified” License

madzak/python-json-logger; pyasn1/pyasn1; pygments/pygments; sunpy/sunpy

BSD 3-Clause ”New” or ”Revised” License

Suor/funcy; alecthomas/voluptuous; andialbrecht/sqlparse; cookiecutter/cookiecutter; dask/dask; django/channels; django/daphne; encode/starlette; gawel/pyquery; gweis/isodate; john-kurkowski/tldextract; lepture/mistune; oauthlib/oauthlib; pallets/click; pallets/flask; pallets/jinja; pallets/markupsafe; pandas-dev/pandas; scrapy/scrapy; theskumar/python-dotenv

GNU General Public License v3.0

Cog-Creators/Red-DiscordBot; adrienverge/yamllint

GNU Lesser General Public License v2.1

chardet/chardet; paramiko/paramiko; pylint-dev/astroid

GNU Lesser General Public License v3.0

Knio/dominate

ISC License

kennethreitz/records

MIT License

amueller/word_cloud; borntyping/python-colorlog; bottlepy/bottle; cantools/cantools; cdgriffith/Box; cknd/stackprinter; conan-io/conan; cool-RR/PySnooper; datamade/usaddress; dbader/schedule; erikrose/parsimonious; facebookresearch/hydra; facelessuser/soupsieve; getnikola/nikola; graphql-python/graphene; hukkin/tomli; jaraco/inflect; jawah/charset_normalizer; joke2k/faker; keleshev/schema; life4/textdistance; luozhouyang/python-string-similarity; marshmallow-code/apispec; marshmallow-code/marshmallow; marshmallow-code/webargs; martinblech/xmltodict; matthewwithanm/python-markdownify; mewwts/addict; mido/mido; mozillazg/python-pinyin; msiemens/tinydb; pdfminer/pdfminer; pndurette/gTTS; pudo/dataset; pydantic/pydantic; pyparsing/pyparsing; pytest-dev/iniconfig; python-hyper/h11; python-jsonschema/jsonschema; python-openxml/python-docx; pyupio/safety; pyvista/pyvista; r1chardj0n3s/parse; rsalmei/alive-progress; rubik/radon; rustedpy/result; scanny/python-pptx; seatgeek/thefuzz; sloria/environs; sqlfluff/sqlfluff; termcolor/termcolor; tobymao/sqlglot; tox-dev/pipdeptree; tweepy/tweepy; un33k/python-slugify; vi3k6i5/flashtext

Other

Mimino666/langdetect; PyCQA/flake8; agronholm/exceptiongroup; agronholm/typeguard; aio-libs/async-timeout; benoitc/gunicorn; cloudpipe/cloudpickle; davidhalter/parso; django-money/django-money; gruns/furl; kurtmckee/feedparser; lincolnloop/python-qrcode; mahmoud/boltons; mahmoud/glom; mozilla/bleach; pexpect/ptyprocess; prettytable/prettytable; pwaller/pyfiglet; pydata/patsy; pydicom/pydicom; python-trio/trio; python/mypy; pyutils/line_profiler; seperman/deepdiff

Table 6: License associated with each repository as of April 8, 2025. All licenses are permissive and allow for public, nonprofit use.

We deliberately limit the search scope for repositories to those predominantly written in Python.
Following precedents, focusing on Python repositories allowed us to form assumptions about installation and testing procedures (e.g. repository is organized as a PyPI package, pytest is the testing framework) that made scaling up automatic repository setup with SWE-agent more tractable.
A worthwhile direction to consider for future work is expanding the coverage of repositories to be more comprehensive of codebases written in different programming languages, as  Yang et al. (2024b) does, extending SWE-bench style evaluation to JavaScript repositories with multimodal inputs.

Automated repository installation.
The goal of this step is to first, get the installation and testing instructions for a repository, and second, create a Docker image containing the repository with the development environment set up.

We provide the system prompt given to SWE-agent that asks it to install a repository in Figure A.2.
Each repository installation task is initialized with a clone of the original repository.
No additional steps (e.g. pypi package downloads, conda environment setup) are performed.

We run SWE-agent with claude-3-5-sonnet-20241022 with a maximum cost limit of $22 and a maximum call limit of 150150.
The installation run terminates whenever one of these conditions is met.
For every run, we record the interactions.
We then manually review the trajectory, identifying the appropriate installation and testing specifications.

Each run incurs an average cost of $0.720.72 and an average of 1717 steps before SWE-agent issues the submit command.
The runs typically finish within two minutes.
The majority of Python repositories require fewer steps — typically, SWE-agent will view the CONTRIBUTING.md, run the installation command provided verbatim in the text, and then runs pytest, showing all tests passing.
A minority of repositories will require several steps because additional dependencies must be installed with apt-get.
The manual review process following this requires 33 to 2020 minutes.
One author carried out this effort for 128128 repositories, taking an estimated 1818 human hours to accomplish.
In the process of reaching 128128 repositories, the author gave up on 1717 repositories at the manual review stage.

Figure 10:
Prompt provided to SWE-agent + an LM asking it to install a repository.

### A.3 Validation, Evaluation Harnesses

We adapt SWE-bench’s validation script to convert each bug patch into a SWE-bench style task instance.
This step ensures SWE-smith can be run by existing SWE-bench solutions.
The conversion involves two steps.
First, the bug patch is applied and pushed as a branch to a mirror clone of the repository.
Second, we create a SWE-bench style task instance from the bug patch, populating important fields such as Fail-to-Pass and Pass-to-Pass tests with information from the validation logs.

## Appendix B Bug Generation Strategies

In this section, we review each of the bug generation strategies we employ in depth.
While we experimented with several bug generation strategies, the ones we elect to include are those we found to satisfy several desirable properties.

- 1.

The approach works in a codebase-agnostic manner.

- 2.

The approach reliably yields usable task instances (meaning 1+1+ passing tests break).

- 3.

The approach is controllable; via each strategy’s parameters, we can affect the quantity and quality of the generated bugs.

Figure 11:
System prompt provided to an LM to generate bugs by modifying an existing, working function.
Text in red are not included at the actual prompt.

### B.1 Generating with an LM

We describe our workflows for generating bugs with an LM.
For each function or class in a codebase, we prompt an LM to generate either a rewrite that introduces bugs or a complete re-implementation from scratch.
This strategy is illustrated in Figure 12.

Figure 12:
Workflow to generate bugs for a function or class with an LM.
We first extract all functions or classes from a codebase, then enumerate across all candidates and prompt the LM to generate either a bug-laced rewrite or a re-implementation.

Modify existing functions. Given a Python codebase, we use the ast library to identify all unique functions, excluding any functions found under a testing related directory (e.g. tests, testing).
Next, given a function, the LM is asked to write a new version that introduces logical, runtime bugs.
Within the prompt, shown in Figure B, several suggestions of types of bugs along with a demonstration of a rewrite are provided.

Figure 13:
System prompt provided to an LM to generate bugs by re-implementing an existing target function.
file_src_code refers to the original source file minus the target function’s original implementation.
func_to_write refers to the signature and docstring of the target function.

In our experiments, we use OpenAI’s o3 mini model (OpenAI, 2024b) (o3-mini-2025-01-31) as the main base model for bug generation.
Based on our empirical observations of an LM’s tendencies, we include several explicit guidelines in the prompt about what the rewrite should not do.
Notably, it is important to ask the LM to not generate any inline comments denoting the location of a bug; we observe that without explicitly specifying this, model generation outputs tend to have inline comments pointing out the bug.
We also want to avoid the complexities of identifying and removing such comments from a file diff representation.
Second, we state that rewrites causing compilation or syntax errors (e.g. undeclared variables, function definition modifications) should be avoided because such bugs are relatively trivial to solve.
We do not experiment extensively with different prompts or generating multiple buggy rewrites per function.

Modify existing classes.
This method involves a simple amendment to the function rewriting approach.
Instead of identifying unique functions (ast.FunctionDef), the codebase traversal logic instead looks for classes (ast.ClassDef).
Otherwise, all other aspects of the implementation are near identical to function rewriting, with minor changes to the prompt to make bug suggestions and the demonstration more class oriented.

Rewrite existing functions.
Instead of providing an LM with the original function, we explore an alternative strategy of asking an LM to re-implement a function from scratch.
Similar to above, we again use the ast library to identify all unique functions.
However, instead of directly asking for a bug, we remove the function’s implementation, then prompt the LM with the entire file containing the function (minus the original implementation).
In the task description, we then explicitly ask for the LM to implement the function without changing the function signature.

### B.2 Procedural Modification

We explore a zero-cost approach to create bugs by performing random modifications to the ast representation of a function or class.
A “procedural modification” refers to a function that takes in an ast and applies a fixed transformation to it, such as removing a loop or swapping the blocks of an if/else clause.
