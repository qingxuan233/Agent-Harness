<!-- Part 2/3 of paper-sweagent -->

Because of this, SWE-agent’s infrastructure makes it easy for a user to swap out the Dockerfile (a domain specific language for defining a container) to support other codebases and programming languages beyond the scope of SWE-bench task instances.
One difference is that SWE-agent makes minor adjustments to the underlying communication logic that transfers actions and observations between the Docker container and agent entity.

Agent.
Beyond serving as an agentic wrapper for facilitating multi-turn queries from an LM, the agent module defines the functions that render the ACI (e.g., context management, commands, interface logic, input/output format) and supports inference for closed/open, API-based/local language models.
The main workflow is to define an interface as a class and/or set of commands, which can then be specified via a configuration file, discussed more thoroughly in Section A.3.
The commands for the top performing SWE-agent with GPT 4 configuration are shown in Table 4.

Logging.
For each task episode, the main artifacts produced are the trajectory, which contains a history of the interactions between the agent and environment, and the final patch generation, which can represents a summary of the changes proposed by the agent during the interaction.
The patch generation can be used directly for SWE-bench [20] evaluation.

### A.3 Configuration

The SWE-agent system is instantiated by three components: an LM, a SWE-bench style dataset or GitHub issue, and a configuration file.
The configuration file serves to specify the design of the ACI.
Iteratively refining the configuration file is the main way we achieved better agent performance and carried out different analyses for the main paper.
In this section, we will present a thorough review of what a SWE-agent configuration file looks like.

An agent-computer interface is generally made up of four categories of configurable components:

- 1.

Prompt templates: These prompt templates are used to inform the language model of the task setting, show the list of available commands, augment environment responses with the values of state variables, and provide the initial task setting.

- 2.

Command files: These files contain the source code of bash or Python functions and scripts. Commands are easily modified, added, and removed through manipulating these files’ code contents directly. Documentation added in these files can also be injected into prompts to inform the model of the available commands.

- 3.

Control flow: Methods for parsing model responses and processing history can be specified through these configuration arguments.

- 4.

Environment variables: Initial values of variables that may interact with commands and the shell can also be specified in the configuration.

In the following Figure 12, we include an annotated example of the contents of a configuration file.

Figure 12:
An example of the configuration file that defines the SWE-agent ACI.
A configuration is represented as a single .yaml file, allowing you to
define the commands that agents may use,
write prompts shown to the agent over the course of a single trajectory,
and control the input/output interface that sits between the agent and environment.

The prompt templates are explained in detail in Section C.
The environment variables and command files work in tandem; environment variables make the interfaces stateful, and when commands are invoked, the corresponding states are updated to reflect the changes to the environment and interface.
The parse_command, parse_function, and history_processor all reference implementations declared within the agent module.
The parse_command file describes how command documentation should be presented to the agent.
The parse_function is what enforces the input/output formats for the agent.
The history_processor points to the logic for controlling and modifying the message history enforced at each turn throughout a single task episode.

The configuration-based workflow of SWE-agent makes it easy to test new ACIs by incorporating novel commands, input/output formats, context managers, and more into the existing codebase.
In the following subsections, we showcase existing implementations of several of these components and discuss how they can be extended.

Commands.
We describe how to implement your own commands for the SWE-agent ACI.
As shown in the above Figure 12, commands are declared as a list of one or more file paths in the command_files argument.
Individual commands must be declared as separate functions in .py or .sh files.
Every command subscribes to the following skeleton code in Figure 13.

Figure 13:
The skeleton code for defining a command that can be accessed in the SWE-agent ACI.
The function definition includes both the underlying implementation along with several arguments that describe how to use the command, which is compiled into the System template’s command documentation at run time.

The choice of Python or Bash based implementations of commands means they can be written to do a wide variety of actions, and the use of Docker means that the commands and system can be co-designed.
Here is a list of guidelines around how to implement commands correctly.

- •

Command arguments can be referenced via positional parameters notation (i.e. $1).

- •

If there are no arguments, omit the arguments section.

- •

The implementation for your command is unconstrained. There are no limitations on the form of the underlying command code.

- •

The minimal documentation requirements are signature and docstring.

- •

Global variables can be used to make stateful changes to the environment. For instance, for the commands associated with the File Viewer, you’ll see we define the CURRENT_LINE variable for the file viewer. This variable is modified across multiple commands, including open, goto, scroll_up, scroll_down, and edit.

- •

Third party libraries can be freely imported and used by commands (e.g., flake8).

- •

To show effects of a command, print to standard output (e.g., with echo). The command parsing logic is implemented such that it does not look for a return value.

Once the file path containing the command is added to command_docs as an argument, the command is immediately available for use in subsequent task episodes.
Including a demonstration that uses more complicated commands can be helpful to showcase proper use and may increase the frequency with which the agent uses the command.

Input/output format.
The input/output format defines what a correctly formatted response for an agent should look like.
Selecting a suitable format greatly affects how well agents can interact with the environment.
The methods for communicating and enforcing the input/output format are separated across several arguments.
In Figure 12, the value of parse_function should point to a class definition that enforces the format and actually parses the agent’s responses.
Informing the agent of the expectations around the input/output format should take place in system_template, and the agent can be reminded of these standards via the format_error_template.
New input/output formats can be easily devised and enforced by updating these arguments to point to a new class or display different natural language instructions.

Context management.
Context management is implemented as a class within the agent module.
The history_processor argument allows one to specify which context manager to use via the configuration file.
Underneath the hood, the context manager is invoked per turn of the interactive loop.
From the entire recorded history of the agent’s interactions so far, the context manager constructs the literal history to be fed to the agent to invoke the next response.
The general design of history_processors allows for easy experimentation towards more sophisticated strategies for managing history.

## Appendix B Extended Results

In this section, we provide additional results, including performance marginalized against different dimensions, patch generation statistics, and problem solving patterns reflected by SWE-agent trajectories.
Per analysis, we provide numerical or qualitative evidence that supports our findings, describe our takeaways from each finding, and discuss both the strengths of SWE-agent relative to prior baselines along with future directions based on improving common failure modes.

### B.1 Hyperparameter Sweep

We performed a hyperparameter sweep using a subset of 37 instances sampled randomly from the dev split of SWE-bench.
We present the results in Table 5, where we perform the sweeps for both the GPT-4 Turbo and Claude 3 Opus models.
For GPT-4 Turbo the best configuration has a % Resolved rate of 15.115.1%, with a temperature of 0.00.0, window length of 100100 and history set to last five observations (described in §3).
There is a three way tie for Claude 3 Opus between the aforementioned configuration along with two additional settings (Temperature/Window/History of 0.20.2/100100/Last-5 and 0.20.2/200200/Full).
We elect to run inference of both models on the SWE-bench test sets (both full and Lite splits) using the 0.00.0/100100/Last-5 configuration.

Table 5:
Hyper parameter sweep results on a subset of the SWE-bench dev split.
% Resolved shows the mean score across 5 samples.

Model
Temperature
Window
History
% Resolved

GPT-4 Turbo
0.0
100
Full
14.1

GPT-4 Turbo
0.0
100
Last 5 Obs.
15.1

GPT-4 Turbo
0.0
200
Full
  9.2

GPT-4 Turbo
0.0
200
Last 5 Obs.
10.8

GPT-4 Turbo
0.2
100
Full
10.8

GPT-4 Turbo
0.2
100
Last 5 Obs.
12.4

GPT-4 Turbo
0.2
200
Full
  8.7

GPT-4 Turbo
0.2
200
Last 5 Obs.
10.8

Claude 3 Opus
0.0
100
Full
  5.4

Claude 3 Opus
0.0
100
Last 5 Obs.
  8.1

Claude 3 Opus
0.0
200
Full
  7.0

Claude 3 Opus
0.0
200
Last 5 Obs.
  7.1

Claude 3 Opus
0.2
100
Full
  7.4

Claude 3 Opus
0.2
100
Last 5 Obs.
  8.1

Claude 3 Opus
0.2
200
Full
  8.1

Claude 3 Opus
0.2
200
Last 5 Obs.
  6.8

### B.2 Model Performance

We present analyses of model performance marginalized across different dimensions and categories.

Table 6:
% Resolved performance across repositories represented in the SWE-bench Lite dataset.
Each row corresponds to a repository while each column is the model’s performance for that repository.
The numbers in parentheses in the “Repo" column is the number of task instances in SWE-bench Lite that are from the corresponding repository.

SWE-agent
RAG

Repo
GPT 4
Claude 3 Opus
GPT 4
Claude 3 Opus
Claude 2

astropy/astropy (6)
16.67%
33.33%
00.00%
00.00%
0.00%

django/django (114)
26.32%
16.67%
04.39%
06.14%
5.26%

matplotlib/matplotlib (23)
13.04%
13.04%
00.00%
00.00%
0.00%

mwaskom/seaborn (4)
25.00%
00.00%
25.00%
25.00%
0.00%

pallets/flask (3)
00.00%
00.00%
00.00%
00.00%
0.00%

psf/requests (6)
33.33%
16.67%
00.00%
00.00%
0.00%

pydata/xarray (5)
00.00%
00.00%
20.00%
20.00%
0.00%

pylint-dev/pylint (6)
16.67%
00.00%
00.00%
00.00%
0.00%

pytest-dev/pytest (17)
17.65%
05.88%
00.00%
05.88%
5.88%

scikit-learn/scikit-learn (23)
17.39%
17.39%
00.00%
04.35%
8.70%

sphinx-doc/sphinx (16)
06.25%
06.25%
00.00%
00.00%
0.00%

sympy/sympy (77)
10.39%
05.19%
01.30%
02.60%
0.00%

Performance by Repository.

We include a breakdown of model performance by repository on the SWE-bench Lite dataset in Table 6.
We also include and adjust the performance of Claude 2 on SWE-bench, inherited from the baseline performances established in the original work.
As presented above, SWE-agent performance is superior to prior approaches, solving not only a higher percentage of problems across repositories, but also resolving problems in repositories that were previously nearly or completely unsolved by prior retrieval augmented generation baselines used in the original SWE-bench work (e.g. matplotlib††

              https://github.com/matplotlib/matplotlib/, sympy/sympy††

              https://github.com/sympy/sympy).

Table 7:
% Resolved performance for task instances from different years represented in the SWE-bench Lite dataset.
Each row corresponds to a year while each column is the model’s performance for task instances with a created_at timestamp from that year.
The numbers in parentheses in the Year column is the number of task instances in SWE-bench Lite from that corresponding year.

SWE-agent
RAG

Year
GPT 4
Claude 3 Opus
GPT 4
Claude 3 Opus
Claude 2

2023 (30)
23.33%
13.33%
3.33%
3.33%
0.0%

2022 (57)
21.05%
17.54%
5.26%
7.02%
1.75%

2021 (42)
23.81%
11.90%
2.38%
4.76%
2.38%

2020 (66)
10.61%
07.58%
3.03%
1.52%
1.52%

Before 2020 (105)
17.14%
10.48%
0.95%
4.76%
5.71%

Temporal Analysis.

In Table 7, we provide a temporal breakdown that shows the % Resolved statistics for task instances from different years.
There is no clear correlation between a task instance’s creation year and its resolution rate across either models or setting.
For instance, while the SWE-agent w/ GPT-4 approach solves the highest percentage of problems from 2021, while the RAG w/ GPT-4 and SWE-agent w/ Claude 3 Opus approaches perform better on task instances from 2022.

### B.3 Trajectory Analysis

We present additional characterizations of trajectories corresponding to task instances that were successfully resolved by SWE-agent w/ GPT-4 Turbo (unless otherwise specified).

Figure 14:
Distribution of the number of turns for interactive trajectories corresponding to solved task instances on SWE-bench.
The left histogram shows this distribution for SWE-agent w/ GPT 4 on the full SWE-bench test set (286 trajectories).
The right histogram is the performance of SWE-agent w/ Claude 3 Opus on the Lite split of the SWE-bench test set (35 trajectories).

Figure 15:
The distribution of agent trajectories by total steps (left) and cost (right) for SWE-agent with GPT-4 Turbo on SWE-bench.
The distributions of resolved instances are shown in orange and unresolved are shown in blue.
Resolved instances clearly display an earlier mean and fewer proportion of trajectories with many steps or that cost near the maximum budget of $4.004.00.

#### B.3.1 Turns to Resolution

Figure 14 visualizes the distribution of the number of turns SWE-agent needed to complete task instances that were successfully resolved.
On the full SWE-bench test set, SWE-agent w/ GPT-4 takes an average of 14.71 turns to finish a trajectory, with a median of 12 turns and 75% of trajectories being completed within 18 turns.
On the Lite split of the SWE-bench test set, SWE-agent w/ Claude 3 Opus takes an average of 12.71 turns to finish a trajectory, with a median of 13 turns and 75% of trajectories being completed within 15 turns.
From the distribution, it is evident that across models and SWE-bench splits, the majority of task instances are typically solved and completed comfortably within the allotted budget.

This also points to a general area of improvement for language agent systems — if a language agent’s initial problem solving approach, typically reflected in the first 10 to 20 turns, does not yield a good solution, it struggles to make use of later turns that build upon past mistakes.
To remedy this issue and induce stronger error recovery capabilities in language agents, future directions could consider improving either the model, the ACI, or both.

Table 8:
We present a table of the most frequently occurring action patterns at each turn (“frequently" means ≥\geq 4 times) in trajectories of task instances resolved by SWE-agent w/ GPT-4.
For instance, the pattern create,edit,python appears 156 times at the first to third turns.
In addition, we also manually assign each entry a category (Reproduction, Localization (File), Localization (Line), Editing, Submission) that generally captures the underlying purpose of such a pattern.
“Reproduction" refers to the sub-task of recreating the error or request described by the issue.
“Localization" refers to the sub-task of identifying the code that is the cause of the issue.

Turns
Pattern
Count
Category

1-3
create, edit, python
156
Reproduction

1-3
search_dir, open, search_file
21
Localization (File)

1-3
search_dir, open, scroll_down
12
Localization (Line)

1-3
create, edit, edit
11
Reproduction

1-3
search_dir, open, edit
10
Localization (Line)

2-4
edit, python, find_file
71
Localization (File)

2-4
edit, python, edit
37
Reproduction

2-4
edit, python, search_dir
26
Localization (File)

2-4
edit, python, open
15
Localization (File)

2-4
open, edit, edit
13
Editing

2-4
open, edit, create
13
Editing

2-4
open, scroll_down, scroll_down
9
Localization (Line)

2-4
open, scroll_down, edit
5
Editing

2-4
open, edit, submit
5
Submission

3-5
python, find_file, open
61
Localization (File)

3-5
python, edit, python
25
Editing

3-5
search_file, goto, edit
24
Localization (Line)

3-5
python, search_dir, open
23
Localization (File)

3-5
edit, create, edit
13
Editing

3-5
python, edit, edit
11
Editing

3-5
python, open, edit
7
Editing

3-5
python, find_file, find_file
7
Localization (File)

3-5
edit, edit, submit
4
Submission

3-5
edit, edit, create
4
Editing

4-6
find_file, open, edit
28
Editing

4-6
find_file, open, search_file
19
Localization (Line)

4-6
edit, edit, python
11
Reproduction

4-6
goto, edit, edit
8
Editing

4-6
find_file, open, goto
8
Localization (Line)

4-6
goto, edit, submit
7
Submission

4-6
goto, edit, create
7
Editing

4-6
find_file, open, scroll_down
6
Localization (Line)

4-6
scroll_down, scroll_down, edit
5
Localization (Line)

4-6
find_file, find_file, open
5
Localization (File)

5-7
open, search_file, goto
29
Localization (Line)

5-7
open, edit, python
20
Editing

5-7
open, goto, edit
7
Editing

5-7
scroll_down, edit, submit
4
Submission

6-8
scroll_down (x3)
6
Localization (Line)

6-8
search_file, goto, scroll_down
4
Localization (Line)

7-9
edit, python, rm
20
Editing

7-9
goto, edit, python
12
Editing

8-10
python, rm, submit
19
Submission

8-10
search_file, goto, search_file
4
Localization (File)

9-11
edit (x3)
18
Editing

9-11
edit, open, edit
6
Editing

9-11
goto, search_file, goto
4
Localization (Line)

#### B.3.2 Walkthrough of Trajectory Phases

We describe what happens in different phases of an agent’s problem solving trajectory.
To support our observations, we present several tables and distributions that help highlight consistent trends.

Figure 16: We assign each pattern to one of five categories (as presented in Table 8) and present a histogram of the turns at which patterns from specific categories show up frequently.

Initial reproduction, localization steps. First, the initial steps that SWE-agent usually takes is heavily dominated by Localization and Reproduction operations.
The most commonly occurring pattern in general is the create, edit, python triplet.
Across these commands, an agent creates an empty python file, adds an executable code snippet via edit, and then attempts to run it.
As an alternative, the agent also sometimes decides to start off instead with Localization, or identifying the files/lines causing the issue.
Depending on how informative the issue description and results for initial search queries are, agents will run additional search queries with finer grained search tools to zoom in on the target problematic code area (e.g., search_dir, open, search_file/scroll_down).

These trends are also reflected in Figure 16, which shows a distribution of patterns across turns according to the categories defined in Table 8.
The three leftmost bars reflect that Reproduction followed by Localization constitutes the lion’s share of operations that occur in the early phases of a trajectory.
For a more thorough breakdown, we also include Figure 17, which shows an estimated distribution of each action with respect to different turns, normalized across the total number of times the command occurs across all turns.
From these graphs, we can see that create is invoked much more frequently in the very first turn than in any other turn.
The search_dir and search_file distributions are roughly bi-modal, with a peak of occurrences for both actions showing up in Turn 1 (if the agent decides to do Localization immediately) and the Turn 4 (if the agent decides to do Localization after Reproduction).
We also present Figure 18, which communicates similar information as Figure 17, but presented instead as a stacked bar chart with more commands.
The chart is created directly from Figure 8, with the frequency of actions at each turn n normalized across the total number of trajectories with a length greater than or equal to n turns.

Figure 17: This density plot shows a normalized distribution of actions across different turns of a trajectory. exit_cost refers to when the token budget cost was exhausted and the episode’s changes are automatically submitted (contrary to an intentional submit invoked by the agent).

Cycle of edit, then evaluate. From the fifth turn onwards, the distribution of actions per turn can be generally described as alternating edit and python/pytest actions.
After reproducing the issue and localizing the file(s) responsible for the problem, agents will typically make edits to the file, then run the reproduction script or existing tests to check whether the proposed edits resolve the original issue and maintain existing desirable behavior.
This pair of actions will often repeat for several turns, as an initial edit usually does not successfully resolve the given issue.
Multiple rounds of editing that are supplemented by execution feedback from prior turns are conducive to more well-formed, successful subsequent edits.
As reflected in Table 8, for turn 4 onwards, the most popular pattern that begins at each turn usually falls under the Editing category.
This is also made obvious by Figure 18, where the edit command is the most popular command for Turns 55 to 3131, with only one exception (Turn 3030).
From Figure 17, it is also notably that the distributions of the edit and python commands are quite similar, as they typically follow one another.

Figure 18:
A normalized view of Figure 8.
The distributions for turn n are normalized across the number of trajectories that have a length of at least n or more turns.

Interspersed across these later turns are additional Localization operations for inspecting other parts of the current file (e.g., scroll_down, scroll_up) or opening other files (e.g., open, search_dir/file, find_file).
These minor trend lines reflect the tasks that involve multi-line or multi-file edits.
Figure 18 displays a steady presence of such actions from Turn 66 onwards.
Agents will invoke such actions to read different parts (e.g., documentation, implementation) of a long function, especially when it does not fit entirely within the file viewer’s number of lines.
After editing one function A, running the reproduction script will occasionally propagate an error in a different function B, where function B invokes A.
This is a common reason for the additional directory and file level navigation that occurs in the later stages of a trajectory.

Concluding submission turns.
There is a consistent proportion of submit actions per turn, with a relative peak around Turn 1010, as shown in Figure 17.
As mentioned in Section 5.2 and above, the majority of resolved task instances end with an intentional submit command.
As suggested by both Figure 15 and Figure 18, submissions are concentrated between Turns 1010 and 2020, becoming less frequent for each turn beyond this range.
This trend reflects how agents struggle to use later turns to their advantage, particularly when the original problem solving approach fails, which is fairly evident by Turn 2020.
Effectively utilizing later turns to either remedy multiple prior errors or pivot to a different problem solving approach are all viable strategies given the 2020+ turns that remain.
However, due to overwhelming context or greedy tendencies, agents do not reflect such dynamic behavior, instead opting to focus on continued local editing rather than additional exploration.

Finally, there is a sharp cut off of exit_cost actions scattered throughout Turns 3030 to 4040; this reflects that the $44 cost limit we impose on runs roughly corresponds to this number of turns.
The discrepancies mainly comes from variations in the size of observations, with trajectories containing multiple observations that have a high number of tokens corresponding to ones that terminate relatively earlier.
Increasing the cost allowance per task episode would directly increase the maximum number of the turns per episode.

#### B.3.3 Breakdowns of Action Sequences

In this part, we include more granular examinations of patterns of actions that emerge frequently in trajectories.
We also identify consistent associations between groups of actions and how their effects build off one another across several turns.

Editing Trends.
Editing is a core facet of agents’ ability to reproduce issues and propose fixes effectively.
It is also the action that models typically struggle with the most.
Here, we list several trends we were able to discern about how agents edit.

First, across the full SWE-bench test set, a non-trivial minority of edit actions are unsuccessful, meaning the edit invocation raises a linting error.
Going forwards, we refer to such an occurrence as a failed edit.
Out of 2​t​r​u​e​2942true294 task instances, 1​t​r​u​e​1851true185 (51.751.7%) have at least one turn with an failed edit.
Of these trajectories, there is a median of 33 failed edits per trajectory, with a max of 3333.
The rate of failed edits is smaller for resolved task instances.
Out of 286286 resolved instances, 113113 (31.531.5%) have at least one turn with an failed edit, with a median/mean/max of 22 failed edits per trajectory, with a max of 2626.
Figure 19 shows corresponding distributions.

Figure 19:
Distribution of the number of failed edit actions per trajectory across all (left) and resolved (right) task instances by SWE-agent with GPT-4 Turbo.
A “failed" edit refers to an edit action that raised a linting error.
The left-most bar for both graphs corresponds to the number of trajectories with no failed edits.

Second, with linting enabled editing, agents “recover" more often than not from failed edits.
To understand whether and how effectively agents use linting error feedback to construct a subsequent, well-formed edit action, we define two terms.
Recovery refers to a sequence of failed edits followed immediately by a successful edit, suggesting the agent used linting feedback to make a well-formatted edit.
An unsuccessful recovery is consecutive failed edits followed immediately by a non-edit action.

Figure 20:
Probability of successful edit after n failed edits.
The likelihood of recovery decreases as n increases.

Across trajectories corresponding to resolved task instances, there are 135135 occurrences of 11+ failed edit attempts.
Out of these, the agent recovers successfully 104104 times.
The number of consecutive failed edit attempts before a successful versus failed recovery is also vastly different.
Successful recoveries are usually preceded by 2.032.03 edit attempts, less than the average 4.224.22 failed edit attempts of unsuccessful recoveries.
Across all task instances, the relative rate of unsuccessful recoveries increases, with 810810 successful recoveries versus 555555 unsuccessful ones.
While the number of consecutive failed edit attempts resulting in a recovery remains steady (2.22.2), it increases significantly for unsuccessful recoveries (5.595.59).

Third, the odds of recovery decreases as the agent accumulates more failed edit attempts.
Figure 20 displays a line plot of the probability of a successful edit given n failed edit attempts in a row.
The leftmost data point of n == 00 means that any attempt at editing has a 90.590.5% chance of eventually being successful.
This value drops off once the agent incurs a single failed edit; there is only a 57.257.2% chance the edit is ultimately successful.
In other words, there is a 42.842.8% chance the agent never recovers upon encountering 11 edit error.

Action sequence analysis.
We calculate the transition probabilities showing the likelihood of the next action given the previous n actions.
To perform this analysis, we first determine the 1515 most commonly occurring sequences of n actions, for n ∈{1,2,3,4}\in\{1,2,3,4\}.
We then count how frequently each command appears after this sequence and finally normalize the counts across the total number of occurrences of the sequence to get a likelihood of the “Next Action" with respect to the preceding n sequence of actions.

We show these transition probability heatmaps, with n =1=1 in Figure 22, n =2=2 in Figure 22, n =3=3 in Figure 24, and n =4=4 in Figure 24.
From these graphs, it is immediately obvious that several action sequences emerge consistently across many task instances.
The high likelihood cells in these heatmaps suggest that SWE-agent uses common problem solving patterns which correspond to higher order operations such as reproducing an issue, localizing buggy code, and proposing/verifying edits.

In Figure 22, we see direct associations between pairs of actions.
There are several obvious trends.
All trajectories begin with create, find_file, search_dir, and end on either a submit or exit_cost.
The most popular next action is edit; it is the most likely action to follow create, edit, goto, pytest, and python.
Scroll (e.g., scroll_down/up) and search (e.g. find_file, search_dir) actions tend to be repeated.

Figure 21:
Heatmap displaying the relative frequency of different actions being invoked after the most popular actions in SWE-agent w/ GPT-4 Turbo trajectories across all task instances.

Figure 22:
Heatmap displaying the relative frequency of different actions being invoked after the most popular pairs of actions in SWE-agent w/ GPT-4 Turbo trajectories across all task instances.

Figure 23:
Heatmap displaying the relative frequency of different actions being invoked after the most popular triplets of actions in SWE-agent w/ GPT-4 Turbo trajectories across all task instances.

Figure 24:
Heatmap displaying the relative frequency of different actions being invoked after the most popular quadruplets of actions in SWE-agent w/ GPT-4 Turbo trajectories across all task instances.

Other interesting correlations are also present.
The edit/evaluate pattern is reflected in the correlation between the edit and python pair.
A variety of localization patterns are also conspicuous.
Sometimes, searching for a file turns out to be less fruitful than searching for a keyword, and visa versa.
This is reflected in the find_file and search_dir pair.
The invocation of open is representative of an agent honing in on a specific file to then continue localizing (search_file 0.350.35, scroll_down 0.180.18, goto 0.090.09) or begin editing (edit 0.250.25).

As the number of prior actions considered increases, more complex operations carried across multiple commands become apparent, echoing the observations from Table 8.
In Figure 24, reproduction (e.g. [create, edit, python]) is typically followed by adjustments to the script (edit 0.390.39) or localization (find_file 0.310.31, search_dir 0.220.22).
Fruitful localization patterns are once again reflected by [find_file / search_dir, open, search_file] are followed by goto.
In Figure 24, the most popular 44-grams are related to reproduction or editing.
The [edit, python, rm, submit] pattern is a popular way for trajectories to finish.
Common failure modes are also apparent; repeated actions like edit (44x) and scroll_down (44x) typically continues cascading.

### B.4 Failure Modes

In this section, we provide insight on categorizing common agent failure modes.
We perform an automated analysis of the unresolved trajectories (n=248n=248) from the SWE-bench Lite split with our default configuration.
We first create a list of possible failure categories based on model behavior analyzed in Sections B.3.2, which are described in full detail in Table 9.
A validation set of 1515 instances are then sampled from the 248248 instances left marked unresolved by SWE-agent and the authors hand-label them according to these categories.
Finally, we combine the agent’s trajectory with the patch generated by its changes and the gold patch for reference and use an LM††

            We use gpt-4o-2024-05-13 from OpenAI. to categorize each trajectory.
In Figure 8, we show the results of this automated categorization.
Evaluated on our validation set, the LM generated labels agree with the authors’ labels on 8787% of instances.

We find that about half (52.052.0%) of the unresolved instances fall into the Incorrect Implementation or Overly Specific Implementation categories, suggesting that agents’ proposed solutions often simply fail to functionally address the issue or are insufficiently general solutions.
Another significant category is the Failed Edit Recovery category, making up 23.423.4% of instances, which happens when models fail to generate well-formed edits to files, which can seriously inhibit their performance.
The remaining failure modes make up less than 2525% of instances, but highlight different aspects of the challenges faced by the agent in the problem-solving process.

Table 9: Descriptions of failure mode categories.

Category

Description

Failed to Reproduce

The agent tried but was not able to successfully reproduce the problem in the issue.

Failed to Find Relevant File

The agent never opened or saw the correct file.

Failed to Find Edit Location

The agent opened and viewed the correct file but didn’t find or edit a relevant location.

Overly Specific Implementation

The agent made a relevant change but its solution was not sufficiently general; in this case it might solve the very specific issue suggested but it does so in a way that might change the behavior of the code in other, more general, cases.

Incorrect Implementation

The agent made a change to a reasonable area but their solution didn’t correctly address the issue.

Ran Out of Budget

The agent seemed to be on the right track to a solution, but the episode ended before they could complete their changes.

Failed Edit Recovery

The agent went into an edit loop, making recurrent failing edits without recovering.

Gave Up Prematurely

The agent decides to stop solving the problem after encountering some difficulty.

Other

There was some other problem that prevented the agent from resolving this issue.

### B.5 Performance Variance and Pass@k Rate

Since running SWE-agent on SWE-bench can be rather expensive, we perform, all results, unless otherwise stated, are reported using a pass@11 metric (% Resolved).
However, we also test our main SWE-agent configuration for a higher number of runs to test the variance and pass@​k@k performance for k∈{3,6}k\in\{3,6\}.
These results are shown in Table 10, suggesting that average performance variance is relatively low, though per-instance resolution can change considerably.

Table 10:
Performance for 6 separate runs of SWE-agent with GPT-4 on SWE-bench Lite.
The % Resolved rate for each individual run is shown in the first table, and the pass@@k rate in the second.

SWE-bench Lite

Run 1
Run 2
Run 3
Run 4
Run 5
Run 6
Avg.

Resolve %
17.33
18.00
18.00
18.67
17.33
18.33
17.940.49

Pass@1
Pass@2
Pass@3
Pass@4
Pass@5
Pass@6

Pass@@k
17.94
23.89
27.35
29.67
31.33
32.67

### B.6 Patch Generations

In this section, we present some statistics and analysis around the edits generated by SWE-agent.
At the end of a task episode, the edits made by SWE-agent are aggregated and saved as a single .patch file, the canonical representation for code changes of a pull request on GitHub.
From these patch representations, we can quantitatively characterize an agent’s generations and see how they compare to the original solutions written by human codebase maintainers.

Table 11 presents a summary of four basic statistics about the model generations.
Lines added and lines removed refer to the total number of lines that were added or deleted in the patch, an indicator of the size of the modification.
The number of hunks and files is more indicative of how many “regions" of the codebase were modified.
A higher number of hunks and files suggests that there are more distinct, separate places in the codebase where the patch made changes.
For both “Resolved" and “All" categories of task instances, models tend to generate “larger" edits (e.g., more lines added, hunks, and files) than the corresponding gold solution.
Prior RAG baselines in  Jimenez et al. [20] typically produce smaller edits on average.
The source of this increase for agent-generated solutions can largely be attributed to additional reproduction code.

Table 11:
We show the (median) / (mean) value for several statistics characterizing patch generations.
We calculate these statistics across two dimensions.
First, the “Resolved" / “All" labels denote whether the patch resolved the issue.
Second, for the task instances specific to each model, we calculate the same statistics across the gold patches.
To diminish the effect of outliers, we calculate these statistics based on values falling within within the 9090th percentile of the distribution.

Model
Outcome
Lines +
Lines -
Hunks
Files

SWE-agent
Resolved
3.0 / 5.7
1.0 / 1.32
1.0 / 1.52
1.0 / 1.22

   w/ GPT-4 Turbo
Any
12.0 / 16.58
1.0 / 1.35
2.0 / 1.83
1.0 / 1.53

Gold
Resolved
2.0 / 3.58
1.0 / 1.98
1.0 / 1.3
1.0 / 1.0

Any
7.0 / 11.67
2.0 / 4.05
2.0 / 2.45
1.0 / 1.24

SWE-agent
Resolved
3.0 / 5.09
1.0 / 1.59
1.0 / 1.56
1.0 / 1.26

   w/ Claude 3 Opus
Any
11.0 / 15.25
1.0 / 1.79
2.0 / 2.14
2.0 / 1.87

Gold
Resolved
3.0 / 3.91
1.0 / 1.94
1.0 / 1.4
1.0 / 1.0

Any
6.0 / 10.68
2.0 / 3.61
2.0 / 2.22
1.0 / 1.13

When comparing the “Resolved" and “All" categories, we see that successfully resolved edits are relatively smaller than the original distribution.
This trend is consistent with the RAG based solutions; issues that require multiple edits across a codebase remains challenging for agents.

### B.7 HumanEvalFix Evaluation

In this section, we include further discussion about our evaluation of SWE-agent on HumanEvalFix.
We choose to evaluate on the HumanEvalFix task because it focuses on code editing and debugging, which was empirically demonstrated in Muennighoff et al. [32] to be a more difficult task for LMs (as reported in their work, GPT 4 scores 78.378.3% on HumanEval, compared to 47.847.8% on HumanEvalFix).
The code editing task can also be thought of as a “subtask" in SWE-bench; being able to identify and fix bugs is a major part of software engineering.

We adopt the HumanEvalFix dataset (164164 problems per language) to be compatible with the SWE-agent setting.
Following the documentation in Muennighoff et al. [32], SWE-agent is initialized in a directory with a single file containing a buggy code snippet and example test(s) if available.
It is then asked to edit the code and verify its fixes.
The configuration file is identical to the one used for SWE-bench, with the exception of a language-specific demonstration.
For this task, localization and navigating a large codebase are not necessary; the main focus is on generating the correct edit.
SWE-agent achieves the best performance on the HumanEvalFix benchmark for three of the languages we evaluate on, as shown in Table 3.
Figure 25 also suggests that the large majority of task instances are solved within the first 1010 turns.

Figure 25: Similar to Figure 14, we show the distribution of the number of turns for trajectories corersponding to solved task instances from the HumanEvalFix dataset.

### B.8 Dataset Information

In the following Table 12, we provide descriptions of the two datasets that we use for evaluation: SWE-bench [20] and HumanEvalFix [32].
Both datasets have been released under permissive software licenses that allow for evaluation use, and can be used in proprietary systems.

Table 12: Information about each of the datasets that we evaluate SWE-agent on.

Dataset
Released
License
Splits
Count
Languages
GitHub Repo

SWE-bench
10/10/2023
MIT
Test
2294
Python
princeton-nlp/

Lite
300

SWE-bench

Dev
225

HumanEvalFix
07/23/2023
MIT
Test
164
Python, JS, Go
bigcode-project/

Java, C++, Rust
octopack

### B.9 Miscellaneous

In this section, we include additional minor analyses around agent behavior and their generations.

Agents are better at localizing files than BM25.
The interactive setting also enables agents to identify the correct file(s) to edit more often compared to the RAG baselines in Jimenez et al. [20].
To measure this, we calculate the F1 score between the set of [edited, removed] files by the agent’s prediction versus the gold patch.
SWE-agent w/ GPT-4 Turbo achieves an F1 score of 59.0559.05%, while BM25 w/ Claude 3 Opus produces an F1 score of just 45.4745.47%.

Most resolved task instances are intentionally submitted. There are four ways a task episode ends.

- •

“Submit" refers to a task episode that ends when the agent generates the submit command.

- •

“Exit Cost (Submit)" refers to the scenario where the episode ends because the cost limit was hit, and the changes so far are gathered and submitted as an edit.

- •

“Exit Cost (No Submit)" refers to when the cost limit was hit and no edit’s were made, so there was nothing to submit. In this scenario, the instance is guaranteed to be unresolved.

- •

“Early Exit" refers to when the task episode terminates because an agent issued too many malformed responses in a row. Any changes are submitted as an edit.

Table 13 shows the counts for the number of trajectories that ended on these four different outcomes, categorized across the agent, SWE-bench split, and whether or not that task instance was resolved.
For SWE-agent with GPT-4 Turbo, the majority of “All" task instances are submit.
For the trajectories corresponding to“All" task instances by SWE-agent with Claude 3 Opus, slightly less than 5050% of task instances are submitted, while the slight majority are auto-submitted when the cost limit is hit.

Table 13:
This table showcases the counts for the four ways (“Submit", “Exit Cost (Submit)", “Exit Cost (No Submit)", “Early Exit") a task episode could conclude.

Submit
Exit Cost
Exit Cost
Early Exit

Model
Split
Outcome

(Submit)
(No Submit)

SWE-agent
Full
Resolved
266
20
0
0

   w/ GPT-4 Turbo

All
1589
630
48
1

Lite
Resolved
50
4
0
0

All
203
95
2
0

SWE-agent
Full
Resolved
206
35
0
0

   w/ Claude 3 Opus

All
882
1048
73
1

Lite
Resolved
32
3
0
0

All
133
156
11
0

However, these trends do not hold for “Resolved" task instances.
For SWE-agent with both models, the large majority of these task instances are submit.
Reiterating the conclusion in Section 5.2 and prior visualizations in Section B.3, we see here again that resolved task instances often imply that the agent is able to produce and verify an edit within the allotted number of turns.
The SWE-agent ACI is also effective at eliciting well-formed thoughts and actions from agents.
Across all runs, there are only two “Early Exit" occurrences, where the episode terminated because the agent generated too many malformed responses in a row.

Finally, Table 13 also upholds an expected trend.
Task instances that finish with a submit action are more likely to be resolved than those that are cutoff by cost.
For instance, for SWE-agent with GPT-4 Turbo on full SWE-bench, 14.314.3% of task instances that end with a submit are resolved, which is much higher than 3.13.1% for those finishing on exit_cost.

## Appendix C Prompts

In this section, we go through the prompt templates that make up the agent’s history, discussing them in the order of presentation to SWE-agent.
Per template, we describe its purpose, walk through its content, and note any additional motivations that influenced how we wrote the template.
The companion figures of template content are all drawn from our default configuration, using SWE-agent w/ GPT-4.

The template content can and should be adapted slightly to fit the agent’s intended use case.
The purpose of this section is to describe our thought process for how we designed each template for these tasks to serve as reference for future work.
Across templates, we find that providing tips which tell agents to not make specific mistakes, avoid common pitfalls, and use helpful execution signals are effective for eliciting more successful problem solving.

Prompt Workflow.
We present Figure 26 which shows the order in which different prompt templates are invoked.
This flow of prompts reflects the logic that generates trajectories similar to the one that is visualized in Figure 9.

Figure 26: The flow of prompt templates throughout a single SWE-agent task instance episode. The system, demonstration, and issue templates are shown all together at the beginning of the task episode, followed by turn-specific prompts that are shown depending on whether the agent response is well-formatted and whether the action has standard output.

System Template.
The system template describes the interactive task setting, the commands at the agent’s disposal, and the expected response format.
It is the first message for any episode, does not change in content across task instances, and is not removed or collapsed at any point from the message history.
The agent is told of the general task setting, which is a command line that comes with a special file viewer interface.
After this, the agent is presented the command documentation, which shows a usage example and docstring for every custom command, mirroring the content of Figure 27.
As discussed before, from manual observation, we find that agents need a lot of support to make effective use of the edit command.

Figure 27: The system prompt for SWE-agent describes the environment. The documentation field is populated with brief description of all enabled commands, similar to Table 4.

An agent will occasionally generate an edit with either the wrong level of indentation or incorrectly specified line numbers.
Because of this, we include a note telling the agent to pay attention to proper indentation.
Finally, the system prompt describes what the agent’s response should look like, communicated with an example (e.g. JSON format, XML delimiters) followed by a paragraph reinforcing the importance of issuing a single thought/action pair per turn.
Because of the constraints imposed by Docker containers, we include one last point about the command line environment not supporting any interactive session commands, such as vi or python.
The system template does not introduce any task instance specific information.

Demonstration Template.
If provided, the demonstration template immediately follows the system template as the second message showing the agent a trajectory which resulted in the successful resolution of a task instance from the development set.
As confirmed by the ablation in Table 3, including a demonstration slightly helps agents with understanding proper command usage and reduces the rate of errant responses.
Rather than being written out entirely like the system template, the demonstration template is put together based on two fields as shown in the configuration file discussed in Section A.3.
First, the demonstrations argument points at 1+ .traj file(s), each containing a multi-turn, SWE-agent style history of interactions.

Second, the demonstration_template and put_demos_in_history arguments control how the demonstration is represented in the message history.
If the put_demos_in_history argument is set True, every turn of the demonstration trajectory is used as a separate message in the history.
The alternative is to write out the entire demonstration as a single message, wrapped in a natural language instruction indicating it is a demonstration (this is the method that is displayed in Figure 28).
The effectiveness of each method varies by model.
The first method of adding a demonstration as separate messages can be preferable because it gives an agent the impression that it has already solved a task instance and is working on the next one.
However, for a different model, it can be confusing to have the contexts from two tasks in a single trajectory, which is why the second method of explicitly telling the model that it’s being given a demonstration can be better.

Figure 28:
A simplified demonstration template showing how demonstrations are provided to the model as a single message.
Here we show only the final 33 turns in the demonstration for brevity.

We are unsure if demonstrations actually help agents understand the nuances of domain specific problem solving.
Because of the diversity of software engineering issues, we think the role the demonstration plays is primarily to help the agent learn to issue properly formatted commands.
Prior work has demonstrated that fine tuning may have the potential to imbue agents with a certain degree of expertise around how to adaptively solve task instances that may vary in terms of what strategy is most successful.

Instance Template.
The instance template introduces the agent to the task instance.
The problem statement is shown, followed by a brief set of instructions that reiterate important points from the system template.
These points are the one thought/action per-turn requirement, mentioning the lack of support for interactive shell commands, and a reminder of the importance of editing indentation.
Finally, a notably effective part of the instance template is the inclusion of tips which serve as an additional guidelines for how to operate successfully in the bash environment, shown in Figure 29.
These tips were developed manually and iteratively; after running SWE-agent with a particular configuration on the development set, we manually looked at the trajectories for failure modes.
The tips were born out of these failures, and through repeated inspection, we found that such tips did reduce the frequency of errant problem solving strategies that they are meant to address.
While our manual approach to writing tips certainly does not scale, representing feedback for common mistakes as tips is surprisingly effective.
Developing better methods for this process of identifying failure modes and writing natural language instructions that describe the correct alternative behavior could be an avenue to better performance for future SWE-agent based systems.
Finally, at the end of the message, the agent is presented with a command line prompt indicating that the task has begun and that the agent should issue its first command.

Figure 29:
The instance template. This message shows the task instance’s problem statement (referenced by the {issue} field), shows additional task instance-specific information, and provides a set of tips suggesting recommended problem solving approaches and pitfalls to look out for.

Next Step Template.
Assuming an agent’s response is well formed and contains an action, there are two simple templates used to present the corresponding output of the agent’s action, as shown in Figure 30.
If an agent’s action produces some standard output, the agent is simply shown this output with a command line prompt to indicate that the agent should respond with the next action.

Figure 30:
The environment’s “next step" template.
This is emitted after each observation to inform the model of the current state of the shell and programs.
