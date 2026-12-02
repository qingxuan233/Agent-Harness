<!-- Part 3/3 of paper-swesmith -->

PR Mirrors and LM Rewrites yield much harder tasks, confirmed not only by our bug rating model, but also the lower average resolve rate on these tasks by our expert model (SWE-agent + Claude 3.7 Sonnet).
Finally, aggregating smaller functions together is a simple but effective strategy for creating bugs that are rated as more complex.
This effect aligns with our original expectations; generally, bugs that require editing more functions and files tend to be rated as more difficult.
SWE-smith can be used to create task instances with a range of difficulties.

## Appendix F Experiments

In this section, we provide additional details about the configurations and parameters used to generate trajectories with an expert model and run inference on a fine-tuned model.
We then provide additional ablations and analyses about the SWE-smith dataset and the agents trained on SWE-smith.

### F.1 Training Details

Rejection sampling fine-tuning. Our fine-tuning setup heavily inherits from  Pan et al. (2024)’s work.
We perform full parameter fine tuning using the torchtune (PyTorch, 2024) library, with learning rate 5e-5, maximum 33 epochs, and max context length of 3276832768.
Training was carried on Modal (Modal, 2025) on 22-88 NVIDIA H100 80G GPUs.
As discussed in Section 3, the procedure for rejection sampling fine-tuning (RFT) is as follows.
We first generate expert demonstrations/trajectories using SWE-agent and a “strong” model (e.g. Claude 3.7 Sonnet, GPT 4o) on SWE-smith task instances.
Of these, we then only train a student model on the trajectories corresponding to resolved instances.

SWE-agent configuration.
We use two different configurations, one for generating trajectories with an expert model, and a separate one for running inference on the fine-tuned Qwen, student models.
The configurations are generally quite similar, with minor differences around how LMs’ responses are elicited, the parsing mechanism for an LM response, constraints around message sizes, and the system prompt.

We will first review the information common to both configurations.
The prompt template informing an agent of the task’s nature and problem statement is included in Figure F.1.
This prompt is very similar to the original SWE-agent prompt used in Yang et al. (2024a).
The prompt templates for showing environment feedback are identical as well.
If there is execution output, the text is simply preceded by OBSERVATION: [output].
If there is no output (e.g rm -r succeeds silently), then the agent is informed “Your command ran successfully and did not produce any output”.
The agent computer interface (ACI) provided is also identical; SWE-agent provides LM with access to three general tools:

- •

bash: Execute a bash command in terminal.

- •

str_replace_editor: A tool for viewing, creating, and editing files.

- •

submit: A special keyword for the LM to indicate the task is completed or if it is unable to proceed further with the task.

Figure 20:
A copy of the prompt provided to an LM via SWE-agent informing the LM of the nature of the task, the task description itself, and several tips on how to proceed.

We briefly review the distinctions.
First, tool invocation works differently for expert versus student models.
For the Claude and GPT series models that are used as experts, we use function calling for models to invoke the aforementioned tools.
On the other hand, the student model is asked to generate a response with XML tags to delineate the thought and action.
Therefore, when fine-tuning on expert trajectories, a key processing step is to convert the expert trajectories’ function calling format into the XML style response — fine-tuning directly on the expert trajectories does not work.

We note that we use these particular settings because as of the publication of this paper, this tool setting reflects the absolute state-of-the-art performance achieved with an open source agent system (SWE-agent) and any existing LM (Claude 3.7 Sonnet).
It is certainly possible to explore more tool designs and experiment with different formatting calls, as many existing prior works, notably Yang et al. (2024a), have performed.
However, given the focus of our work, we do not bother with repeating such a ”hyperparameter sweep” across configurations for the agent system, as this effort is expensive and has already been performed to suggest that the configuration we are using is ideal for expert level performance.

For generating trajectories with expert models, we run with a maximum of 7575 steps and a cost limit of $2.002.00.
A run terminates automatically when either of these limits are reached or the context window of the expert model is exceeded.
The overwhelming majority of automatic terminations are due to the 7575 maximum steps limit.

For running inference with student models, we run with a maximum of 7575 steps or a cost limit33
              3

            We include the cost limit in addition the step limit to provide realistic behavior with respect to handling long context. To calculate a cost value for our model, we use the gpt-4o cost function as of April, 2025. of $2.002.00, where the run similarly terminates when either the steps, cost or context window limit is reached.
For the student model, per LM inference call, we truncate the message history to only keep the 55 most recent tool outputs.
While we occasionally sample trajectories with the expert model set at various temperatures, for the student model, the temperature is fixed at 0.00.0.

### F.2 Evaluation Datasets

SWE-bench. SWE-bench is a widely used benchmark that evaluates AI systems on their ability to resolve GitHub issues (Jimenez et al., 2024b).
Given a codebase along with a description of a bug or feature, the AI system is asked to modify the codebase in such a way that the issue presented in the description is resolved.
SWE-bench consists of 22942294 such task instances, collected from real world pull requests (PRs) and issues in 1212 GitHub repositories that are predominantly Python.
As discussed in Section 3, the Lite and Verified subsets are curated from the main SWE-bench repository with the goal of making evaluation either more efficent or more reliable.
Since evaluation on the entirety of SWE-bench is fairly costly and does not have as many comparable references, we do not evaluate SWE-agent-LM-32B on the entire SWE-bench test set.

SWE-bench Multimodal. SWE-bench Multimodal applies SWE-bench collection strategy to 1212 additional predominantly JavaScript and TypeScript GitHub repositories, where task instances are associated with issues that have visual asset(s) in them (Yang et al., 2024b).
The evaluation dataset consists of 510510 task instances.
While the original work evaluates vision language models (VLMs) specifically, we do not evaluate SWE-agent-LM-32B which, as it is based on Qwen 2.52.5 Coder Instruct, does not have the ability to process images as inputs.

jqlang/jq
9

redis/redis
12

micropython/micropython
5

valkey-io/valkey
4

nlohmann/json
1

fmtlib/fmt
11

C/C++
42

prometheus/prometheus
8

caddyserver/caddy
14

gin-gonic/gin
8

hashicorp/terraform
5

gohugoio/hugo
7

Go
42

briannesbitt/carbon
10

laravel/framework
13

phpoffice/phpspreadsheet
10

php-cs-fixer/php-cs-fixer
10

PHP
43

apache/druid
5

reactivex/rxjava
1

apache/lucene
9

projectlombok/lombok
17

google/gson
9

javaparser/javaparser
2

Java
43

babel/babel
5

mrdoob/three.js
3

vuejs/core
5

preactjs/preact
17

axios/axios
6

immutable-js/immutable-js
2

facebook/docusaurus
5

JS/TS
43

rubocop/rubocop
16

jekyll/jekyll
5

faker-ruby/faker
2

fastlane/fastlane
7

fluent/fluentd
12

jordansissel/fpm
2

Ruby
44

tokio-rs/axum
7

nushell/nushell
5

sharkdp/bat
8

burntsushi/ripgrep
2

uutils/coreutils
5

tokio-rs/tokio
9

astral-sh/ruff
7

Rust
43

Table 15:
Number of task instances per repository and language in the SWE-bench Multilingual evaluation set.
The entire dataset includes 300300 task instances covering 99 languages.

SWE-bench Multilingual. SWE-bench Multilingual is an evaluation dataset consisting of 300 task instances that we introduce with this work.
A single author carried out SWE-bench’s collection strategy for 4242 additional GitHub repositories, covering the following 99 programming languages: JavaScript, TypeScript, C, C++, Go, Java, PHP, Ruby, and Rust. These repositories span a wide range of application domains, including web frameworks, data storage and processing tools, core utilities, and widely used libraries. A brief summary of the dataset is presented in Table 15.

Like SWE-bench Verified, we curate the dataset by excluding task instances deemed by a team of three authors to have ambiguous or underspecified issue text.
Each task instance edits (meaning additions and removals) on average 4848 lines of code.
Similar to SWE-bench and SWE-smith, the median number of Fail-to-Pass tests is one.

We introduce SWE-bench Multilingual to:

- 1.

Provide a benchmark to evaluate model and agent performance across a variety of programming languages and application domains. Existing agent systems often rely on Python-specific tooling, effectively overfitting to the original SWE-bench (Yang et al., 2024b). Although SWE-bench Multimodal addresses this to some degree, its focus on visual inputs is a confounding factor for text-only evaluation of software engineering capabilities.

- 2.

Remain fully compatible with SWE-bench, so current users can adopt it without changing infrastructure.

- 3.

Keep the dataset small enough to run quickly. While concurrent work like Zan et al. (2025) provides more task instances in multiple languages, we purposely constrain the number of task instances so that the dataset is easy to run quickly.

In §F.4, we briefly discuss how performance by existing state of the art methods for SWE-bench is markedly worse on SWE-bench Multilingual, then offer some clear directions for potential next steps to build better agentic coding models that would involve extending SWE-smith.

### F.3 Trajectory Dataset Breakdown

Purpose
Bug Gen.
Issue Gen.
# Instances
Temp.
# Traj.

claude-3-7-sonnet-20250219

Ablation
LM (Modify)
LM
1000
0
605

(Bug Type)
LM (Rewrite)
LM
1000
0
507

Procedural
LM
1000
0
745

PR Mirrors
LM
1000
0
557

Ablation
PR Mirrors
Fixed
600
0
259

(Issue Type)
PR Mirrors
F2P Test
600
0
390

PR Mirrors
Original
600
0
328

PR Mirrors
LM
600
0
319

Ablation
Procedural
LM
1000
0
721

(Repositories)
Procedural
LM
1000
0
709

Procedural
LM
1000
0
723

Procedural
LM
1000
0
707

Final Dataset
LM (Rewrite)
LM
3574
0
1003

Curation
PR Mirrors
LM
1049
0
349

claude-3-5-sonnet-20250219

Compare with prior work
All
LM
800
0
535

gpt-4o-2024-08-06

Compare with prior work
All
LM
200
0
89

Table 16:
Breakdown of trajectories sampled from SWE-smith.
Trajectories were generated from subsets of SWE-smith that were either for the purpose of ablations or performance.
All trajectories were generated with a maximum of 7575 steps and a $22 cost limit.

Bug Type
Count

Combine (File)
123

Combine (Module)
7

LM (Modify)
11

LM (Rewrite)
1532

Procedural
1495

PR Mirror
1848

Table 17:
Bug types represented in final training dataset.

Repository
Count
Repository
Count

getmoto/moto
378378
sqlfluff/sqlfluff
122122

pandas-dev/pandas
320320
pylint-dev/astroid
110110

conan-io/conan
243243
pydicom/pydicom
103103

pydantic/pydantic
209209
tobymao/sqlglot
101101

iterative/dvc
181181
pygments/pygments
9999

dask/dask
139139
scanny/python-pptx
9898

Table 18:
Top ten repositories by number of trajectories represented in final dataset for main result.

We provide a thorough review of the dataset of SWE-agent trajectories released with this work in Table 16.
The majority are generated with claude-3-7-sonnet-20250219.
To compare with prior work, a minority were generated with claude-3-5-sonnet-20240620 and gpt-4o-2024-08-06.
As mentioned in Section 4, to guard against the easy data bias phenomenon, we impose a per-instance cap of 33, meaning for any task instance, we include at most 33 trajectories successfully resolving that task instance in our fine-tuning dataset.
From the pool of trajectories reflected in Table 16, we curate a set of 50005000 trajectories that we then use to train SWE-agent-LM-32B.

Tables 18 and 18 show what repositories and bug types are represented in the final training dataset.
In total, 123123 repositories are represented, with at least 1010 trajectories from 9191 repositories.
Trajectories are on average 5858 turns long, meaning an LM typically takes 2929 actions for a given demonstration trajectory.
We visualize this distribution in Figure 21.

Figure 21: Distribution of number of turns for trajectories represented in the final dataset.

### F.4 Training Analyses

We provide additional experiments and discussions around training SWE-agent-LM-32B.

Pass@k trend line. To calculate the Pass@1 score discussed in our main result, we ran SWE-agent with SWE-agent-LM-32B six times.
In Figure 23, we observe increasing performance at higher values of k, a phenomenon that reflects observations in prior works across LMs for software engineering, code generation, web navigation, and theorem proving.
While we do not explore work around inference time scaling and training a separate verifier model to select the best solution candidate generated by multiple roll-outs, as done in Pan et al. (2024) and  Jain et al. (2025), SWE-agent-LM-32B is fully compatible with the generate-then-select pipelines explored by such works.
Given its strong Pass@1 performance, SWE-agent-LM-32B would likely be quite competitive for Best@k results as well.
As mentioned before, all trajectories generated in the course of SWE-smith have been released publicly, which the community might find useful for training better verifiers.

Rejection sampling fine-tuning ablation. To confirm that rejection sampling fine-tuning leads to better performance on the downstream task, we compare against a setting where we randomly sample n training points with no filtering criteria, at n = [100, 200, 400, 800, 1600] and fine-tune the same student model (Qwen 2.52.5 Coder Instruct 3232B.
We then run SWE-agent with each student model on the SWE-bench Verified dataset three times, with the “% Resolved” corresponding to the Pass@1 score.
We show results in Figure 23, which confirms that fine-tuning only on trajectories corresponding to successfully resolved tasks is better than randomly sampling trajectories.

SWE-bench Multilingual performance. To assess how well SWE-agent-LM-32B and existing models generalize to non-Python coding domains, we evaluate the performance of our model, Qwen 2.52.5 Coder Instruct 32B, and Claude 3.73.7 Sonnet with SWE-agent on our new dataset, which we introduced in Section F.2.
Out of 300300 task instances, we found that Claude 3.73.7 Sonnet achieved a 4343% Pass@1 resolve rate, which is significantly better than SWE-agent-LM-32B (8.48.4%) and Qwen 2.52.5 Coder Instruct (6.56.5%).
SWE-agent-LM-32B does not demonstrate a significant improvement over the baseline model.
Through several spot checks of different trajectories, we came to a working hypothesis that while the rejection sampling fine-tuning process had improved its ability to carry out multi-turn interactions in this task setting, there were instances where code edits reflected syntax closer to Python despite code and files viewed in previous steps clearly not being written in Python.

While the result for SWE-agent-LM-32B SWE-bench Multilingual is clearly subpar, we are excited by such a finding, as it motivates future work on top of SWE-smith.
To elaborate, we expect that the path to open agent coding models capable of generalizing to many repositories and languages will be paved by more data and better training techniques, both of which SWE-smith is very capable of facilitating.
First, regarding data, although we wrote SWE-smith to be Python centric, the collection methodology and bug generation techniques (especially LM based methods) should be readily transferable to other repositories.
Second, the negative result on SWE-bench Multilingual provides a clear impetus for exploring whether better training techniques could lead to models that are trained on one code domain (e.g., Python), but can generalize to many languages and repositories.

Figure 22:
SWE-agent-LM-32B Pass@k curve on SWE-bench Verified.
We observe higher % resolved when considering
more runs.

Figure 23:
Rejection sampling fine-tuning
leads to better performance than random sampling
of trajectories for training.

### F.5 Agent Behavioral Studies

#### F.5.1 Turn counts and cost

While agents are frequently quoted with a singular cost-per-instance number, this can be very misleading in the case of SWE-agent-LM-32B.
Because most of the failed instances fail due to termination by the cost or turn count limit, the average cost and turn counts depend strongly on these limits (see Fig. 25).

We can also chart the number of resolved instances vs step limits.
To avoid reevaluating the agent with multiple step limits, we use one run with step limit 75 and then assume that a successful agent run that terminates after step nn would have failed when restricted by a limit smaller than nn.
This chart corroborates the point made in section 3: SWE-agent-LM-32B has a higher resolution rate for very low step limits.

Figure 24: The average step count depends strongly on the prescribed step limit.

Figure 25: Number of successful instances submitted before a given step limit.

#### F.5.2 Analysis of agent action space

Reduction to base commands. In addition to the dedicated tools provided to the agent as part of the agent computer interface (Section F.1), the agent can execute arbitrary bash commands.
This makes quantitative analyses of the agent action space challenging.
For example, the agent might issue commands like PYTHONPATH=/testbed/repo cd /testbed/repo && python3 reproduce.py.
We have found the following procedure to determine a base command effective to meaningfully describe the action:

- 1.

Strip any environment variable manipulation from the beginning of the command.

- 2.

When multiple commands are chained with && or semicolons, only consider the last command.

- 3.

Remove all arguments. Because some commands have subcommands (e.g., git checkout), we apply several basic heuristics to determine whether to keep the first or the first two words.

Repetitive actions.
We determine the longest repetitive sequence of actions by determining the longest sequence of identical base commands within the agent actions.
Note that this means that e.g., str_replace_editor view actions that target different files are considered to be repetitive actions as far as this analysis is concerned.

#### F.5.3 Failure mode analysis

Categorizing the failure mode proceeds as shown in Figure 26:

- 1.

Error conditions: If the agent terminates due to an error (environment errors, inability of the LM to correctly format its messages, etc.) or because it exceeded its maximum context window, we return the error or context category.

- 2.

Early termination: If the agent was terminated because of a step or cost limit, we return one of the stuck … subcategories. Note that the SWE-agent still attempts to extract a submission (list of changes/patch).
We determine the subcategory based on which part of the workflow agentic loop was terminated:

- (a)

If no source (i.e., non-test) file was modified44
                            4

                          We exclude added files because solving SWE-bench instances always requires changes to existing files. and no attempt at testing was made, we return stuck at localization. If test commands were run (i.e., python, pytest, …, or similar commands), we return stuck at reproduction.

- (b)

If source files were modified, we check whether the changes include changes to all source files that are modified in the gold patch. If not, we return incorrect localization (stuck), else incorrect edit (stuck).

- 3.

Successful submission: If the agent terminated and submitted a solution naturally, we return incorrect localization or incorrect edit, depending on whether the changes from the submitted patch included changes to all files from the SWE-bench gold patch.

Figure 26: Categorizing failure modes

#### F.5.4 Mitigating repetitive actions

As described in section 4, SWE-agent-LM-32B frequently shows highly repetitive actions for unresolved instances.
In light of this, it seems promising to investigate whether agent scaffolding interventions can be used to mitigate the problem and increase the success rates.

We make the following modification to the agent scaffold:

- •

We add warning messages to the observation (command output) if a base command is repeated four (str_replace_editor view) or six (any other base command) times. The warning message advises to try different commands, and in particular suggest to locate relevant context using find or grep.

- •

If the warning messages do not break the string of repetitive base commands and the repetition length reaches 6 (str_replace_editor view) or 8 (any other base command), every following action is resampled up to 10 times, stopping at the first base command that is distinct from the previous ones.
To further increase the likelihood of breaking the cycle, we inject assistant messages or raise the temperature if the repetition length reaches 7 or 9.

This effectively reduces the number of repetitive actions (see Fig. 27).
However, the overall number of resolved instances drops slightly to 192 (38.4%38.4\%).
Variations of the above strategies yield similar outcomes: while repetition is suppressed, success rates do not improve substantially.
This may suggest that repetitive actions are better understood as symptoms of the model’s difficulty in solving an instance (such as when the instance is out-of-distribution or particularly challenging) rather than constituting intrinsic failure modes.

Figure 27: Scaffold interventions can drastically reduce the number of repetitive actions.

## Appendix G Miscellaneous

Teaser figure description. We briefly describe how the left hand graph of Figure 1, which depicts scaling of task instance collection for the SWE-smith vs. SWE-bench, was created.
For SWE-smith, we simply collected the number of task instances for each repository.
For SWE-bench, we ran the SWE-bench task instance candidate collection script on all 128128 repositories, which first crawls all PRs from a given repository.
Then, each PR that edits at least one or more Python files and changes at least one or more testing related files is converted into a candidate task instance.
Finally, based on the average task instance yield rate reported in Jimenez et al. (2024b), we estimate the number of viable task instances to be 2020% of the candidates.
We then determine the number of task instances for n repositories at intervals of 55 repositories ranging from 55 to 250250, where the repositories are sorted by number of stars.
In other words, the first five repositories we account for in the figure are the five with the fewest number of stars out of the 128128 repositories used.

Extended related works.
We discuss additional related works briefly, primarily about similar work towards synthesizing trajectories for training LM agents, but for the domain of web tasks.
To improve the interactive capabilities of open source LMs (Chen et al., 2023), prior works have also explored trajectory generation techniques for web benchmarks and settings (Xie et al., 2024; Yao et al., 2023a; Zhou et al., 2024).
For web navigation, existing strategies rely on (1) performing random walks which are then labeled retroactively with instructions (Xiang et al., 2023; Murty et al., 2024), (2) using online web tutorials as a source of indirect supervision for generating synthetic trajectories (Ou et al., 2024), or (3) collecting human demonstrations (Shen et al., 2024; Xu et al., 2024).
These procedures do not translate well to the software engineering setting; random sequences of command line interactions usually do not achieve meaningful effects on a codebase.
Our cursory efforts around replaying trajectories synthesized from online code edit sequences (e.g. GitHub commit histories) were unsuccessful due to the limited information available, which primarily capture file-level changes without reflecting the underlying skills, decision-making, or the broader context of a software development process.

Our exploration of using SWE-agent to automatically determine installation and testing specifications for a repository is heavily influenced by two research directions - automatic execution environment construction using LMs (Bogin et al., 2024; Eliseeva et al., 2025; Vergopoulos et al., 2025), and generating unit tests using LMs (Mündler et al., 2025).
Although relatively much less than SWE-bench style collection, SWE-smith still requires minimal amounts of human labor (around 88 minutes total per repository).
As we expand SWE-smith to more repositories and languages, we are continuing to consider how to completely automate the environment construction process end to end.
