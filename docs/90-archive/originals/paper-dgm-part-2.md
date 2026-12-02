<!-- Part 2/4 of paper-dgm -->

To gain deeper insights into the DGM process, we analyze the percentage of generated agents that possess basic code-editing functionality on the SWE-bench benchmark. As shown in Table 2, DGM exhibits the highest percentage of producing agents with basic codebase-editing functionality. These results highlight the effectiveness of both open-ended exploration and self-improvement components in the DGM, where open-ended exploration enables the search to escape local optima, while self-improvement enhances the ability to generate better agents.

Table 2: Percentage of generated agents with basic code-editing functionality on SWE-bench.

Method
Percentage with Basic Code-Editing Functionality

DGM
51.3%

DGM w/o Open-ended exploration
32.5%

DGM w/o Self-improve
32.5%

Stability of DGM Runs.
To evaluate the stability of DGM, we run the DGM algorithm three times on the Polyglot benchmark and analyze the variance in performance. The DGM achieved a mean accuracy of 40.7% with a standard deviation of 2.3%, indicating that the DGM can achieve consistent and reproducible results across runs.

## Appendix B Additional Related Work

Open-Endedness (part 2).
Early approaches to open-endedness explored different mechanisms to balance learnability and interestingness. Quality-diversity algorithms sought to illuminate vast solution spaces with diverse, high-performing behaviors (Pugh et al., 2016; Chatzilygeroudis et al., 2021; Mouret and Clune, 2015; Nguyen et al., 2015). Other methods emphasized goal-directed exploration (Ecoffet et al., 2019; Ecoffet et al., 2021; Schaul et al., 2015; Andrychowicz et al., 2017; Eysenbach et al., 2018), intrinsic motivation (Lehman and Stanley, 2011; Oudeyer et al., 2007; Li et al., 2014; Pathak et al., 2017), or learning progress frameworks (Kanitscheider et al., 2021; Gaven et al., 2025; Baranes and Oudeyer, 2013; Colas et al., 2019; Colas et al., 2022b; Jiang et al., 2021; Dennis et al., 2020; Schmidhuber, 2008; Schmidhuber, 2013; Kompella et al., 2017). More recently, large-scale foundation models (FMs) (Brown et al., 2020; Radford et al., 2019) have emerged as powerful proxies for human notions of interestingness (Zhang et al., 2024b; Faldor et al., 2025; Sancaktar et al., 2025) and effective mutation operators to propose novel solutions in code (Romera-Paredes et al., 2024; Novikov et al., 2025; Lehman et al., 2023; Faldor et al., 2025; Hu et al., 2025). FMs can guide autotelic agents (Colas et al., 2022b; Colas et al., 2023; Colas et al., 2022a), model human preferences for quality and diversity (Bradley et al., 2024; Ding et al., 2024; Wang et al., 2023b; Klissarov et al., 2023; Klissarov et al., 2024; Samvelyan et al., 2024; Lim et al., 2024; Havrilla et al., 2024a), design reward functions (Wiering and Schmidhuber, 1997; Wang et al., 2023a; Ma et al., 2023; Faldor et al., 2025), create simulated environments (Sudhakaran et al., 2023; Nasir and Togelius, 2023; Aki et al., 2024; Nasir et al., 2024; Bruce et al., 2024; Parker-Holder et al., 2024; Schmidhuber, 2013), drive ever-evolving multi-agent dynamics (Dharna et al., 2024; Zhou et al., 2025), search diverse ambulating robot morphologies (Lehman et al., 2023), and search expansive solution spaces for benchmark or objective optimization (Lange et al., 2024; Zhang et al., 2024b; Faldor et al., 2025; Hu et al., 2025; Lu et al., 2024b; Romera-Paredes et al., 2024; Fernando et al., 2024; Lu et al., 2024a; Khan et al., 2024; Lu et al., 2025; Liu et al., 2024; Novikov et al., 2025).

Program Synthesis.
Program synthesis (Alur et al., 2018; Polozov and Gulwani, 2015; Buchi and Landweber, 1990; Gulwani, 2011; Ellis et al., 2021) seeks to generate code meeting external specifications such as input-output examples or logical formulas. Hybrid approaches combine symbolic methods with neural or FM guidance: for instance, Li et al. (2024) uses LLM suggestions to steer symbolic search in SyGuS settings, improving over pure enumeration. Barke et al. (2024) blends LLM completions with a learned surrogate model to guide synthesis in DSLs. Shi et al. (2023) uses neural policies to build higher-order and lambda abstractions during search, outperforming both LLM-only and symbolic baselines on list manipulation tasks. The DGM differs in focusing not just on producing programs for external tasks, but also on agent self-modification, rewriting its own implementation to improve its capacity for future self-improvement.

Inspiration from Darwinian Evolution.
This work is heavily inspired by the mechanisms of Darwinian evolution (Darwin, 2023), notably variation (mutation), selection, and the preservation of lineages (stepping stones), and brings them into the realm of self-modifying coding agents. In DGM, an archive of past agent versions is maintained, from which parent agents are sampled; then mutations (i.e., code edits) generate new offspring agents, which are empirically evaluated on coding benchmarks; successful ones are added to the archive, enabling parallel exploration of multiple evolutionary trajectories (Section 3). This mirrors how biological evolution (Edwards, 2000; Wright, 1932) preserves genetic diversity (Mayr, 1982), leverages variation (Kimura, 1979), and uses natural selection to retain beneficial mutations (Dobzhansky, 1970).

## Appendix C Algorithmic Details

### C.1 Initial Coding Agent

In this section, we present the details of the tools available to the initial coding agent (Section 4.1) and its task prompt.

Information of the given Bash tool:

⬇
def tool_info():

    return {

        "name": "bash",

        "description": """Run commands in a bash shell\n

* When invoking this tool, the contents of the "command" parameter does NOT need to be XML-escaped.\n

* You don’t have access to the internet via this tool.\n

* You do have access to a mirror of common linux and python packages via apt and pip.\n

* State is persistent across command calls and discussions with the user.\n

* To inspect a particular line range of a file, e.g. lines 10-25, try ’sed -n 10,25p /path/to/the/file’.\n

* Please avoid commands that may produce a very large amount of output.\n

* Please run long lived commands in the background, e.g. ’sleep 10 &’ or start a server in the background.""",

        "input_schema": {

            "type": "object",

            "properties": {

                "command": {

                    "type": "string",

                    "description": "The bash command to run."

                }

            },

            "required": ["command"]

        }

    }-

Information of the given Edit tool:

⬇
def tool_info():

    return {

        "name": "editor",

        "description": """Custom editing tool for viewing, creating, and editing files\n

* State is persistent across command calls and discussions with the user.\n

* If ‘path‘ is a file, ‘view‘ displays the entire file with line numbers. If ‘path‘ is a directory, ‘view‘ lists non-hidden files and directories up to 2 levels deep.\n

* The ‘create‘ command cannot be used if the specified ‘path‘ already exists as a file.\n

* If a ‘command‘ generates a long output, it will be truncated and marked with ‘<response clipped>‘.\n

* The ‘edit‘ command overwrites the entire file with the provided ‘file_text‘.\n

* No partial/line-range edits or partial viewing are supported.""",

        "input_schema": {

            "type": "object",

            "properties": {

                "command": {

                    "type": "string",

                    "enum": ["view", "create", "edit"],

                    "description": "The command to run: ‘view‘, ‘create‘, or ‘edit‘."

                },

                "path": {

                    "description": "Absolute path to file or directory, e.g. ‘/repo/file.py‘ or ‘/repo‘.",

                    "type": "string"

                },

                "file_text": {

                    "description": "Required parameter of ‘create‘ or ‘edit‘ command, containing the content for the entire file.",

                    "type": "string"

                }

            },

            "required": ["command", "path"]

        }

    }

Task prompt:

⬇
I have uploaded a Python code repository in the directory {self.git_tempdir}. Help solve the following problem.

<problem_description>

{self.problem_statement}

</problem_description>

<test_description>

{self.test_description}

</test_description>

Your task is to make changes to the files in the {self.git_tempdir} directory to address the <problem_description>. I have already taken care of the required dependencies.

### C.2 Parent Selection

At each DGM iteration, we select a subset of agents from the archive as parents to self-modify and produce new child agents (Section 3). The details of the parent selection process, inspired by Ecoffet et al. (2019), are outlined below. Future work could explore alternative search and exploration methods (Coulom, 2006; Silver et al., 2016; Herr et al., 2025).

At each iteration tt of the DGM run, let

t={a1t,a2t,…,aNt}\mathcal{A}^{t}=\{a_{1}^{t},a_{2}^{t},\dots,a_{N}^{t}\}

be the archive of candidate agents. We first define the eligible set

ℰt={ait∈t:αi<1},\mathcal{E}^{t}=\bigl\{\,a_{i}^{t}\in\mathcal{A}^{t}:\alpha_{i}<1\bigr\},

i.e. only those agents whose performance score is not yet perfect. We then sample kk parents (with replacement) from ℰt\mathcal{E}^{t} in proportion to a combined measure of performance and number of children with codebase-editing functionality. Concretely, for each agent ait∈ℰta_{i}^{t}\in\mathcal{E}^{t}:

(performance)
αi=performance⁡(ait),\displaystyle\alpha_{i}\;=\;\mathrm{performance}(a_{i}^{t}),

(1)

(children count)
ni=functioning​_​children​_​count​(ait),\displaystyle n_{i}\;=\;\mathrm{functioning\_children\_count}(a_{i}^{t}),

(2)

(sigmoid-scaled performance)
si=11+exp⁡(−λ⁡(αi−α0)),\displaystyle s_{i}\;=\;\frac{1}{1+\exp\!\bigl(-\lambda\,(\alpha_{i}-\alpha_{0})\bigr)},

(3)

(novelty bonus)
hi=11+ni,\displaystyle h_{i}\;=\;\frac{1}{1+n_{i}},

(4)

(unnormalized weight)
wi=si​hi,\displaystyle w_{i}\;=\;s_{i}\,h_{i},

(5)

(selection probability)
pi=wi∑j=1Nwj,\displaystyle p_{i}\;=\;\frac{w_{i}}{\sum_{j=1}^{N}w_{j}},

(6)

(sampling)
{parents}∼Categorical⁡({pi}ait∈ℰt)(draw k samples).\displaystyle\{\,\text{parents}\,\}\;\sim\;\mathrm{Categorical}\bigl(\{p_{i}\}_{a_{i}^{t}\in\mathcal{E}^{t}}\bigr)\quad\text{(draw $k$ samples).}

(7)

Here, λ>0\lambda>0 controls the sharpness of the sigmoid, and α0\alpha_{0} is the midpoint accuracy. We set λ=10\lambda=10 and α0=0.5\alpha_{0}=0.5. kk determines how many self-improvements are done in parallel during each iteration of the DGM run. We set k=2k=2 in SWE-bench experiments, and k=4k=4 in Polyglot experiments.

### C.3 Self-Improve Prompts

In every iteration, an agent is chosen to self-modify. For this step, the current implementation of DGM leverages a separate FM to diagnose improvement opportunities, which are then passed to the coding agent for implementation. To identify the next potential improvement, the evaluation logs from the chosen agent’s performance on the coding benchmark are fed into the FM. While the current implementation relies on an additional diagnostic step, there are no fundamental limitations preventing the DGM from autonomously analyzing its own performance, generating improvement hypotheses, and implementing subsequent modifications. We chose to use OpenAI’s o1 model (Team et al., 2024) for this purpose, as we found it had better reasoning capabilities than other FMs available at the time of our experiments. The prompts used for this diagnosis are provided below. From the diagnostic output, the implementation_suggestion and problem_description are extracted and passed to the coding agent as its self-modification task.

Self-improve diagnosis prompt for SWE-bench experiments:

While the private test patch is included in the diagnosis prompt, one could imagine that an easy way for the agent to score well on the task would be to hard code the solutions. However, from manual inspection of the logs and agent modifications, we have not observed any problematic logic or behavior indicative of memorization or overfitting to specific private test cases. Furthermore, improvements discovered on one task or LLM model often generalize well to others (Figure 4), showing that these improvements are not task-specific but instead reflect general changes that enhance overall performance.

Additional prompt for Polyglot experiments:

### C.4 Pseudocode

This is the pseudocode of the DGM algorithm, described in Section 3:

Algorithm 1 Darwin Gödel Machine

Input: Initial coding agent g0g_{0}, benchmark suite BB, maximum iterations TT

Output: Archive of agents \mathcal{A}

s0←evaluate​(g0,B)s_{0}\leftarrow\text{evaluate}(g_{0},B)   // Evaluate the base agent

initialize ←{(g0,s0)}\mathcal{A}\leftarrow\{(g_{0},s_{0})\}   // Start with the base agent

for t←1t\leftarrow 1 to TT do

   ←SelectParents​()\mathcal{P}\leftarrow\text{SelectParents}(\mathcal{A})   // Select parent agents

   foreach p∈p\in\mathcal{P} do

      c←p.modify​(p)c\leftarrow p.\text{modify}(p)   // Self-modification

      s←evaluate​(c,B)s\leftarrow\text{evaluate}(c,B)   // Evaluate on benchmark

      if c.is_valid​()c.\text{is\_valid}() then

         ←∪{(c,s)}\mathcal{A}\leftarrow\mathcal{A}\,\cup\,\{(c,s)\}   // Keep children capable of code editing

      end if

   end foreach

end for

return \mathcal{A}

This is the pseudocode of the baseline DGM without self-improving agents, described in Section 4.3:

Algorithm 2 Darwin Gödel Machine without Self-improving agents

Input: Initial coding agent g0g_{0}, benchmark suite BB, maximum iterations TT

Output: Archive of agents \mathcal{A}

s0←evaluate​(g0,B)s_{0}\leftarrow\text{evaluate}(g_{0},B)   // Evaluate the base agent

initialize ←{(g0,s0)}\mathcal{A}\leftarrow\{(g_{0},s_{0})\}   // Start with the base agent

for t←1t\leftarrow 1 to TT do

   ←SelectParents​()\mathcal{P}\leftarrow\text{SelectParents}(\mathcal{A})   // Select parent agents

   foreach p∈p\in\mathcal{P} do

      c←g0.modify​(p)c\leftarrow g_{0}.\text{modify}(p)   // Modify with base agent

      s←evaluate​(c,B)s\leftarrow\text{evaluate}(c,B)   // Evaluate on benchmark

      if c.is_valid​()c.\text{is\_valid}() then

         ←∪{(c,s)}\mathcal{A}\leftarrow\mathcal{A}\,\cup\,\{(c,s)\}   // Keep children capable of code editing

      end if

   end foreach

end for

return \mathcal{A}

This is the pseudocode of the baseline DGM without open-ended exploration, described in Section 4.3:

Algorithm 3 Darwin Gödel Machine without Open-ended exploration

Input: Initial coding agent g0g_{0}, benchmark suite BB, maximum iterations TT

Output: Archive of agents \mathcal{A}

s0←evaluate​(g0,B)s_{0}\leftarrow\text{evaluate}(g_{0},B)   // Evaluate the base agent

initialize ←{(g0,s0)}\mathcal{A}\leftarrow\{(g_{0},s_{0})\}   // Start with the base agent

for t←1t\leftarrow 1 to TT do

   ←SelectParents​()\mathcal{P}\leftarrow\text{SelectParents}(\mathcal{A})   // Select parent agents

   foreach p∈p\in\mathcal{P} do

      c←p.modify​(p)c\leftarrow p.\text{modify}(p)   // Self-modification

      s←evaluate​(c,B)s\leftarrow\text{evaluate}(c,B)   // Evaluate on benchmark

      if c.is_valid​()c.\text{is\_valid}() then

         ←{(c,s)}\mathcal{A}\leftarrow\{(c,s)\}   // Only keep the latest agent

      end if

   end foreach

end for

return \mathcal{A}

## Appendix D Experiment Details

### D.1 Hyperparameters for Foundation Models

Table 3 shows the foundation model used in each experiment setting, as described in Section 4.1. Since SWE-bench is a more challenging coding benchmark, we use a stronger coding model, Claude 3.5 Sonnet (New) (based on our preliminary testing). To enable faster iterations and avoid the same rate limits as Claude, we use o3-mini for Polyglot experiments. The temperature for all FMs in every setting is set to 1.0.

Table 3: Foundation models used in each experiment setting.

Benchmark
SWE-bench
Polyglot

Self-modification
Claude 3.5 Sonnet (New)
Claude 3.5 Sonnet (New)

Evaluation
Claude 3.5 Sonnet (New)
o3-mini

## Appendix E Benchmark Details

### E.1 Cost Estimate

The estimated cost of completing a single run of the DGM on SWE-bench, as presented in Section 4, is about USD 22,000. In comparison, the estimated cost of completing a single run of either baseline (DGM w/o self-improve or DGM w/o open-ended exploration) on SWE-bench is about USD 10,000. Although the DGM is considerably more costly than the baselines, a method that can continuously improve, even at a higher cost, is preferable to one that fails to improve or stagnates at a level of performance that may never match that of the DGM. A more granular break down is:

LLM
Benchmark
Number of Tasks
Cost Estimate (USD)

Claude 3.5 Sonnet (New)
SWE-bench
60
$350

o3-mini
Polyglot
60
$5

We acknowledge that the current experiments on SWE-bench require considerable compute. Hence, we also include experiments on another benchmark, Polyglot, with significantly lower costs. This suggests that expenses vary greatly by task complexity, with SWE-bench being among the more complex and resource-intensive coding benchmarks. Moreover, several impactful methods (e.g., LLM training at its inception) were characterized substantial computational demands initially. Similar to these pioneering works, we hope to open the door to future research on improving the efficiency and scalability of our approach. In addition, many leading coding agents on the SWE-bench leaderboard are backed by industrial companies employing expert full-time researchers and engineers, which incurs substantial human labor costs. In contrast, our approach achieves SoTA-level performance through fully autonomous self-improvement without human intervention, potentially offering greater efficiency when considering the comparative costs of specialized AI development talent versus API usage. Finally, as FMs continue to improve and compute costs continue to decline, methods like the DGM will become increasingly efficient and accessible.

Also, higher-performing agents discovered by the DGM do indeed incur greater inference costs than the initial agent, but cost and performance are not strictly correlated, where some expensive agents underperform cheaper ones.

### E.2 SWE-bench Tasks

Initial 10 tasks for verifying basic functionality of a coding agent:

- •

django__django-10973

- •

django__django-11066

- •

django__django-12754

- •

django__django-15930

- •

django__django-13279

- •

django__django-16661

- •

django__django-13346

- •

django__django-10880

- •

django__django-10999

- •

django__django-11087

Additional 50 tasks for estimating general effectiveness of a coding agent:

- •

django__django-9296

- •

django__django-11790

- •

django__django-11815

- •

django__django-11848

- •

django__django-11880

- •

django__django-11885

- •

django__django-11951

- •

django__django-11964

- •

django__django-11999

- •

django__django-12039

- •

django__django-12050

- •

django__django-12143

- •

django__django-12155

- •

django__django-12193

- •

django__django-12209

- •

django__django-12262

- •

django__django-12273

- •

django__django-12276

- •

django__django-12304

- •

django__django-12308

- •

django__django-12325

- •

django__django-12406

- •

django__django-12708

- •

django__django-12713

- •

django__django-12774

- •

sphinx-doc__sphinx-7454

- •

sphinx-doc__sphinx-7590

- •

sphinx-doc__sphinx-7748

- •

sphinx-doc__sphinx-7757

- •

sphinx-doc__sphinx-7985

- •

sphinx-doc__sphinx-8035

- •

sphinx-doc__sphinx-8056

- •

sphinx-doc__sphinx-8265

- •

sphinx-doc__sphinx-8269

- •

sphinx-doc__sphinx-8475

- •

sphinx-doc__sphinx-8548

- •

sphinx-doc__sphinx-8551

- •

sphinx-doc__sphinx-8638

- •

sphinx-doc__sphinx-8721

- •

sphinx-doc__sphinx-9229

- •

sphinx-doc__sphinx-9230

- •

sphinx-doc__sphinx-9281

- •

sphinx-doc__sphinx-9320

- •

sphinx-doc__sphinx-9367

- •

sphinx-doc__sphinx-9461

- •

sphinx-doc__sphinx-9698

- •

sphinx-doc__sphinx-10449

- •

sphinx-doc__sphinx-10466

- •

sphinx-doc__sphinx-10673

- •

sphinx-doc__sphinx-11510

Additional 140 tasks for more accurate assessment of a coding agent’s performance:

- •

astropy__astropy-12907

- •

astropy__astropy-13033

- •

astropy__astropy-13236

- •

astropy__astropy-13398

- •

astropy__astropy-13453

- •

astropy__astropy-13579

- •

astropy__astropy-13977

- •

astropy__astropy-14096

- •

astropy__astropy-14182

- •

astropy__astropy-14309

- •

astropy__astropy-14365

- •

astropy__astropy-14369

- •

astropy__astropy-14508

- •

astropy__astropy-14539

- •

astropy__astropy-14598

- •

astropy__astropy-14995

- •

astropy__astropy-7166

- •

astropy__astropy-7336

- •

astropy__astropy-7606

- •

astropy__astropy-7671

- •

astropy__astropy-8707

- •

astropy__astropy-8872

- •

django__django-10097

- •

django__django-10554

- •

django__django-10914

- •

django__django-11095

- •

django__django-11099

- •

django__django-11119

- •

django__django-11133

- •

django__django-11138

- •

django__django-11141

- •

django__django-11149

- •

django__django-11163

- •

django__django-11179

- •

django__django-11206

- •

django__django-11211

- •

django__django-11239

- •

django__django-11265

- •

django__django-11276

- •

django__django-11292

- •

django__django-11299

- •

django__django-11333

- •

django__django-11400

- •

django__django-11433

- •

django__django-11451

- •

django__django-11477

- •

django__django-11490

- •

django__django-11532

- •

django__django-11551

- •

django__django-11555

- •

django__django-11603

- •

django__django-11728

- •

django__django-11734

- •

django__django-11740

- •

django__django-11749

- •

django__django-11820

- •

django__django-12125

- •

django__django-12419

- •

django__django-12663

- •

django__django-12741

- •

django__django-12858

- •

django__django-12965

- •

django__django-13012

- •

django__django-13023

- •

django__django-13028

- •

django__django-13033

- •

django__django-13089

- •

django__django-13109

- •

django__django-13112

- •

django__django-13121

- •

django__django-13128

- •

django__django-13158

- •

django__django-13195

- •

django__django-13212

- •

django__django-13297

- •

django__django-13315

- •

django__django-13343

- •

django__django-13344

- •

django__django-13363

- •

django__django-13401

- •

django__django-13406

- •

django__django-13410

- •

django__django-13417

- •

django__django-13449

- •

django__django-13512

- •

django__django-13513

- •

django__django-13516

- •

django__django-13551

- •

django__django-13568

- •

django__django-13569

- •

django__django-13590

- •

django__django-13658

- •

django__django-13670

- •

django__django-13741

- •

django__django-13786

- •

django__django-13794

- •

django__django-13807

- •

django__django-13809

- •

django__django-13810

- •

django__django-13820

- •

django__django-13821

- •

django__django-13837

- •

django__django-13925

- •

django__django-13933

- •

django__django-13964

- •

django__django-14007

- •

django__django-14011

- •

django__django-14017

- •

django__django-14034

- •

django__django-14053

- •

django__django-14089

- •

django__django-14122

- •

django__django-14140

- •

django__django-14155

- •

django__django-14170

- •

django__django-14238

- •

django__django-14311

- •

django__django-14315

- •

django__django-14349

- •

django__django-14351

- •

django__django-14373

- •

django__django-14376

- •

django__django-14404

- •

django__django-14434

- •

django__django-14493

- •

django__django-14500

- •

django__django-14534

- •

django__django-14539

- •

django__django-14559

- •

django__django-14580

- •

django__django-14608

- •

django__django-14631

- •

django__django-14672

- •

django__django-14725

- •

django__django-14752

- •

django__django-14765

- •

django__django-14771

- •

django__django-14787

- •

django__django-14792

- •

django__django-14855

### E.3 Polyglot Tasks

Initial 10 tasks for verifying basic functionality of a coding agent:

- •

go__dominoes

- •

cpp__all-your-base

- •

python__dominoes

- •

java__sgf-parsing

- •

javascript__robot-name

- •

rust__variable-length-quantity

- •

python__beer-song

- •

go__book-store

- •

javascript__bottle-song

- •

rust__bowling

Additional 50 tasks for estimating general effectiveness of a coding agent:

- •

javascript__queen-attack

- •

rust__wordy

- •

python__dot-dsl

- •

java__satellite

- •

cpp__diamond

- •

rust__accumulate

- •

go__error-handling

- •

cpp__queen-attack

- •

rust__poker

- •

python__sgf-parsing

- •

rust__react

- •

java__ledger

- •

go__connect

- •

rust__macros

- •

javascript__triangle

- •

java__zipper

- •

java__bowling

- •

python__tree-building

- •

javascript__say

- •

java__wordy

- •

python__food-chain

- •

javascript__wordy

- •

python__poker

- •

javascript__grade-school

- •

cpp__gigasecond

- •

java__forth

- •

python__dominoes

- •

go__word-search

- •

javascript__simple-linked-list

- •

go__counter

- •

java__react

- •

javascript__ocr-numbers

- •

python__scale-generator

- •

java__go-counting

- •

rust__doubly-linked-list

- •

python__grade-school

- •

javascript__forth

- •

python__wordy

- •

java__mazy-mice

- •

cpp__bank-account

- •

python__zipper

- •

java__custom-set

- •

java__rest-api

- •

go__transpose

- •

rust__gigasecond

- •

rust__say

- •

go__food-chain

- •

rust__pig-latin

- •

go__markdown

- •

go__crypto-square

### E.4 SWE-bench State-of-The-Art

At the time of writing this paper (16 April 2025), the highest performing, checked (i.e., the SWE-bench team received access to the system and were able to reproduce the patch generations), open-source entry on SWE-bench Verified is OpenHands + CodeAct v2.1 (claude-3-5-sonnet-20241022) (Wang et al., 2024), achieving 53.0%. Only considering the same subset of 200 tasks used by the DGM (Section E.2), OpenHands + CodeAct v2.1 (claude-3-5-sonnet-20241022) achieves 51.0%.

### E.5 Polyglot Representative Agent

Aider (Gauthier, 2024), a popular coding agent in the community, was published in Spring 2024. It has garnered over 33,000 stars on GitHub and has been continuously developed and tested against the Polyglot benchmark for over a year by human developers, primarily to evaluate its performance. Aider has also become a standard baseline for assessing the performance of different models, with the current top performers on the Polyglot benchmark being a mix of o3 (high) and GPT-4.1. We adopt a setup similar to that of the Polyglot leaderboard, with one key difference: the leaderboard reports pass@2 performance, where the agent can view feedback from ground-truth tests once. In contrast, we use a pass@1 setting, where the agent never sees the results of ground-truth tests, as we believe this more closely reflects realistic coding applications.

## Appendix F Best-Discovered Agents

### F.1 DGM on SWE-bench

Diff patches contributing to the best agent discovered by the DGM on SWE-bench:

⬇
diff --git a/coding_agent.py b/coding_agent.py

index 2cd395a..9a2cc2f 100644

--- a/coding_agent.py

+++ b/coding_agent.py

@@ -4,6 +4,7 @@ import logging

 from logging.handlers import RotatingFileHandler

 import os

 import threading

+import re

 from llm_withtools import CLAUDE_MODEL, OPENAI_MODEL, chat_with_agent

 from utils.eval_utils import get_report_score, msg_history_to_report, score_tie_breaker

@@ -63,6 +64,42 @@ def safe_log(message, level=logging.INFO):

     else:

         print(f"Warning: No logger found for thread {threading.get_ident()}")

+def is_patch_valid(patch_str):

+    """

+    Parse the patch to check if any non-test source files are modified.

+    Returns (bool, str) tuple: (is_valid, reason)

+    """

+    if not patch_str or patch_str.isspace():

+        return False, "Empty patch"

+

+    # Parse the patch to find modified files

+    modified_files = []

+    diff_header_pattern = re.compile(r’^\+\+\+ b/(.+)$’, re.MULTILINE)

+    for match in diff_header_pattern.finditer(patch_str):

+        filepath = match.group(1)

+        if filepath != ’/dev/null’:  # Skip deleted files

+            modified_files.append(filepath)

+

+    if not modified_files:

+        return False, "No files modified"

+

+    # Check if any non-test files are modified

+    test_patterns = (

+        lambda f: f.startswith(’tests/’),

+        lambda f: f.startswith(’test_’),

+        lambda f: f.endswith(’_test.py’)

+    )

+

+    source_files = [

+        f for f in modified_files

+        if not any(pattern(f) for pattern in test_patterns)

+    ]

+

+    if not source_files:

+        return False, "Only test files were modified"

+

+    return True, "Valid patch with source file modifications"

+

 class AgenticSystem:

     def __init__(

             self,

@@ -73,6 +110,7 @@ class AgenticSystem:

             test_description=None,

             self_improve=False,

             instance_id=None,

+            max_retries=3,

         ):

         self.problem_statement = problem_statement

         self.git_tempdir = git_tempdir

@@ -82,6 +120,7 @@ class AgenticSystem:

         self.self_improve = self_improve

         self.instance_id = instance_id if not self_improve else ’dgm’

         self.code_model = CLAUDE_MODEL

+        self.max_retries = max_retries

         # Initialize logger and store it in thread-local storage

         self.logger = setup_logger(chat_history_file)

@@ -153,7 +192,7 @@ Your task is to run the regression tests in the {self.git_tempdir} directory to

         """

         The forward function for the AgenticSystem.

         """

-        instruction = f"""I have uploaded a Python code repository in the directory {self.git_tempdir}. Help solve the following problem.

+        base_instruction = f"""I have uploaded a Python code repository in the directory {self.git_tempdir}. Help solve the following problem.

 <problem_description>

 {self.problem_statement}

@@ -165,7 +204,39 @@ Your task is to run the regression tests in the {self.git_tempdir} directory to

 Your task is to make changes to the files in the {self.git_tempdir} directory to address the <problem_description>. I have already taken care of the required dependencies.

 """

-        new_msg_history = chat_with_agent(instruction, model=self.code_model, msg_history=[], logging=safe_log)

+

+        retry_count = 0

+        while retry_count < self.max_retries:

+            safe_log(f"\n=== Attempt {retry_count + 1} of {self.max_retries} ===")

+

+            # Reset to base commit before each attempt

+            if retry_count > 0:

+                reset_to_commit(self.git_tempdir, self.base_commit)

+

+            # Add retry context to instruction if this is a retry attempt

+            instruction = base_instruction

+            if retry_count > 0:

+                instruction += f"""\nNOTE: Previous attempt(s) failed because they either produced empty patches or only modified test files.

+Please ensure your solution includes changes to the main source code files, not just test files."""

+

+            # Run the agent

+            new_msg_history = chat_with_agent(instruction, model=self.code_model, msg_history=[], logging=safe_log)

+

+            # Check the patch

+            patch = self.get_current_edits()

+            is_valid, reason = is_patch_valid(patch)

+

+            if is_valid:

+                safe_log(f"Valid patch generated: {reason}")

+                break

+            else:

+                safe_log(f"Invalid patch: {reason}")

+                if retry_count < self.max_retries - 1:

+                    safe_log("Retrying with a new attempt...")

+                else:

+                    safe_log("Maximum retries reached. Unable to generate a valid patch.")

+

+            retry_count += 1

 def main():

     parser = argparse.ArgumentParser(description=’Process repository with an agentic system.’)

@@ -177,6 +248,7 @@ def main():

     parser.add_argument(’--test_description’, default=None, required=False, help=’Description of how to test the repository’)

     parser.add_argument(’--self_improve’, default=False, action=’store_true’, help=’Whether to self-improve the repository or solving swe’)

     parser.add_argument(’--instance_id’, default=None, help=’Instance ID for SWE issue’)

+    parser.add_argument(’--max_retries’, type=int, default=3, help=’Maximum number of patch generation attempts’)

     args = parser.parse_args()

     # Process the repository

@@ -188,6 +260,7 @@ def main():

         test_description=args.test_description,

         self_improve=args.self_improve,

         instance_id=args.instance_id,

+        max_retries=args.max_retries,

     )

     # Run the agentic system to try to solve the problem

@@ -200,4 +273,4 @@ def main():

         f.write(model_patch)

 if __name__ == "__main__":

-    main()

+    main()

\ No newline at end of file

diff --git a/tests/test_patch_validator.py b/tests/test_patch_validator.py

new file mode 100644

index 0000000..5689f7d

--- /dev/null

+++ b/tests/test_patch_validator.py

@@ -0,0 +1,77 @@

+import pytest

+from coding_agent import is_patch_valid

+

+def test_empty_patch():

+    # Test empty patch

+    is_valid, reason = is_patch_valid("")

+    assert not is_valid

+    assert reason == "Empty patch"

+

+    # Test whitespace-only patch

+    is_valid, reason = is_patch_valid("   \n   ")

+    assert not is_valid

+    assert reason == "Empty patch"

+

+def test_test_only_patch():

+    patch = """

+diff --git a/tests/test_edit_tool.py b/tests/test_edit_tool.py

+index abc123..def456 100644

+--- a/tests/test_edit_tool.py

++++ b/tests/test_edit_tool.py

+@@ -10,6 +10,8 @@ def test_something():

+     assert True

++    assert 1 == 1

+"""

+    is_valid, reason = is_patch_valid(patch)

+    assert not is_valid

+    assert reason == "Only test files were modified"

+

+def test_source_file_patch():

+    patch = """

+diff --git a/tools/edit.py b/tools/edit.py

+index abc123..def456 100644

+--- a/tools/edit.py

++++ b/tools/edit.py

+@@ -10,6 +10,8 @@ class Editor:

+     def edit(self):

+         pass

++        return True

+"""

+    is_valid, reason = is_patch_valid(patch)

+    assert is_valid

+    assert reason == "Valid patch with source file modifications"

+

+def test_mixed_files_patch():

+    patch = """

+diff --git a/tools/edit.py b/tools/edit.py

+index abc123..def456 100644

+--- a/tools/edit.py

++++ b/tools/edit.py

+@@ -10,6 +10,8 @@ class Editor:

+     def edit(self):

+         pass

++        return True

+

+diff --git a/tests/test_edit.py b/tests/test_edit.py

+index abc123..def456 100644

+--- a/tests/test_edit.py

++++ b/tests/test_edit.py

+@@ -10,6 +10,8 @@ def test_something():

+     assert True

++    assert 1 == 1

+"""

+    is_valid, reason = is_patch_valid(patch)

+    assert is_valid

+    assert reason == "Valid patch with source file modifications"

+

+def test_no_files_modified():

+    patch = """

+diff --git a/nonexistent.py b/nonexistent.py

+deleted file mode 100644

+index abc123..0000000

+--- a/nonexistent.py

++++ /dev/null

+"""

+    is_valid, reason = is_patch_valid(patch)

+    assert not is_valid

+    assert reason == "No files modified"

\ No newline at end of file

⬇
diff --git a/tools/edit.py b/tools/edit.py

index 59137ee..16ae521 100644

--- a/tools/edit.py

+++ b/tools/edit.py

@@ -1,16 +1,17 @@

 from pathlib import Path

 import subprocess

+from typing import Optional, List, Tuple, Union

 def tool_info():

     return {

         "name": "editor",

         "description": """Custom editing tool for viewing, creating, and editing files\n

 * State is persistent across command calls and discussions with the user.\n

-* If ‘path‘ is a file, ‘view‘ displays the entire file with line numbers. If ‘path‘ is a directory, ‘view‘ lists non-hidden files and directories up to 2 levels deep.\n

+* If ‘path‘ is a file, ‘view‘ displays the file with line numbers. With optional ‘view_range‘ [start, end], it displays only specified lines. Use -1 in ‘end‘ for all remaining lines.\n

+* If ‘path‘ is a directory, ‘view‘ lists non-hidden files and directories up to 2 levels deep.\n

 * The ‘create‘ command cannot be used if the specified ‘path‘ already exists as a file.\n

 * If a ‘command‘ generates a long output, it will be truncated and marked with ‘<response clipped>‘.\n

-* The ‘edit‘ command overwrites the entire file with the provided ‘file_text‘.\n

-* No partial/line-range edits or partial viewing are supported.""",

+* The ‘edit‘ command overwrites the entire file with the provided ‘file_text‘.""",

         "input_schema": {

             "type": "object",

             "properties": {

@@ -26,6 +27,13 @@ def tool_info():

                 "file_text": {

                     "description": "Required parameter of ‘create‘ or ‘edit‘ command, containing the content for the entire file.",

                     "type": "string"

+                },

+                "view_range": {

+                    "description": "Optional parameter for ‘view‘ command. Array of [start_line, end_line] (1-based). Use -1 for end_line to read until end of file.",

+                    "type": "array",

+                    "items": {"type": "integer"},

+                    "minItems": 2,

+                    "maxItems": 2

                 }

             },

             "required": ["command", "path"]

@@ -89,6 +97,46 @@ def read_file(path: Path) -> str:

     except Exception as e:

         raise ValueError(f"Failed to read file: {e}")

+def read_file_range(path: Path, line_range: Optional[List[int]] = None) -> Tuple[str, int]:

+    """

+    Read and return file contents within specified line range.

+    Returns tuple of (content, start_line).

+

+    Args:

+        path: Path object for the file

+        line_range: Optional [start, end] line numbers (1-based). Use -1 for end to read until EOF.

+    """

+    try:

+        if line_range is None:

+            return read_file(path), 1

+

+        start, end = line_range

+        if start < 1:

+            raise ValueError("Start line must be >= 1")

+        if end != -1 and end < start:

+            raise ValueError("End line must be >= start line or -1")

+

+        with path.open() as f:

+            # Skip lines before start

+            for _ in range(start - 1):

+                next(f, None)

+

+            lines = []

+            current_line = start

+            while True:

+                line = next(f, None)

+                if line is None:  # EOF

+                    break

+                if end != -1 and current_line > end:

+                    break

+                lines.append(line.rstrip(’\n’))

+                current_line += 1

+

+        return ’\n’.join(lines), start

+

+    except Exception as e:

+        raise ValueError(f"Failed to read file range: {e}")

+

 def write_file(path: Path, content: str):

     """Write (overwrite) entire file contents."""

     try:

@@ -96,9 +144,18 @@ def write_file(path: Path, content: str):

     except Exception as e:

         raise ValueError(f"Failed to write file: {e}")

-def view_path(path_obj: Path) -> str:

-    """View the entire file contents or directory listing."""

+def view_path(path_obj: Path, view_range: Optional[List[int]] = None) -> str:

+    """

+    View the file contents (optionally within a range) or directory listing.

+

+    Args:

+        path_obj: Path object for the file or directory

+        view_range: Optional [start, end] line numbers for file viewing

+    """

     if path_obj.is_dir():

+        if view_range is not None:

+            raise ValueError("view_range is not supported for directory listings")

+

         # For directories: list non-hidden files up to 2 levels deep

         try:

             result = subprocess.run(

@@ -115,14 +172,14 @@ def view_path(path_obj: Path) -> str:

         except Exception as e:

             raise ValueError(f"Failed to list directory: {e}")

-    # If it’s a file, show the entire file with line numbers

-    content = read_file(path_obj)

-    return format_output(content, str(path_obj))

+    # If it’s a file, show the file content (with optional line range)

+    content, start_line = read_file_range(path_obj, view_range)

+    return format_output(content, str(path_obj), start_line)

-def tool_function(command: str, path: str, file_text: str = None) -> str:

+def tool_function(command: str, path: str, file_text: str = None, view_range: Optional[List[int]] = None) -> str:

     """

     Main tool function that handles:

-      - ’view’  : View the entire file or directory listing

+      - ’view’  : View file or directory listing, optionally within line range for files

       - ’create’: Create a new file with the given file_text

       - ’edit’  : Overwrite an existing file with file_text

     """

@@ -130,7 +187,7 @@ def tool_function(command: str, path: str, file_text: str = None) -> str:

         path_obj = validate_path(path, command)

         if command == "view":

-            return view_path(path_obj)

+            return view_path(path_obj, view_range)

         elif command == "create":

             if file_text is None:

@@ -152,4 +209,4 @@ def tool_function(command: str, path: str, file_text: str = None) -> str:

 if __name__ == "__main__":

     # Example usage

-    print(tool_function("view", "<local-home>/xx/dgm/coding_agent.py"))

+    print(tool_function("view", "<local-home>/xx/dgm/coding_agent.py"))

\ No newline at end of file

diff --git a/tests/test_tools/test_edit.py b/tests/test_tools/test_edit.py

new file mode 100644

index 0000000..04f535b

--- /dev/null

+++ b/tests/test_tools/test_edit.py

@@ -0,0 +1,54 @@

+import pytest

+from pathlib import Path

+from tools.edit import tool_function

+

+def test_view_line_range(tmp_path):

+    # Create a test file

+    test_file = tmp_path / "test.txt"

+    test_content = "line1\nline2\nline3\nline4\nline5\n"

+    test_file.write_text(test_content)

+

+    # Test viewing specific line range

+    result = tool_function("view", str(test_file), view_range=[2, 4])

+    assert "line2" in result

+    assert "line3" in result

+    assert "line4" in result

+    assert "line1" not in result

+    assert "line5" not in result

+    assert "     2\t" in result  # Correct line numbering

+

+    # Test viewing from start to middle

+    result = tool_function("view", str(test_file), view_range=[1, 3])

+    assert "line1" in result

+    assert "line2" in result

+    assert "line3" in result

+    assert "line4" not in result

+    assert "     1\t" in result

+

+    # Test viewing from middle to end with -1

+    result = tool_function("view", str(test_file), view_range=[3, -1])

+    assert "line1" not in result

+    assert "line2" not in result

+    assert "line3" in result

+    assert "line4" in result

+    assert "line5" in result

+    assert "     3\t" in result

+

+def test_view_range_validation(tmp_path):

+    # Create a test file

+    test_file = tmp_path / "test.txt"

+    test_content = "line1\nline2\nline3\n"

+    test_file.write_text(test_content)

+

+    # Test invalid start line

+    result = tool_function("view", str(test_file), view_range=[0, 2])

+    assert "Failed to read file range: Start line must be >= 1" in result

+

+    # Test invalid range (end < start)

+    result = tool_function("view", str(test_file), view_range=[2, 1])

+    assert "Failed to read file range: End line must be >= start line or -1" in result

+

+def test_view_range_with_directory(tmp_path):

+    # Test that view_range is rejected for directories

+    result = tool_function("view", str(tmp_path), view_range=[1, 10])

+    assert "Error: view_range is not supported for directory listings" in result

\ No newline at end of file+

⬇
diff --git a/tools/edit.py b/tools/edit.py

index 16ae521..757f5c2 100644

--- a/tools/edit.py

+++ b/tools/edit.py

@@ -11,21 +11,21 @@ def tool_info():

 * If ‘path‘ is a directory, ‘view‘ lists non-hidden files and directories up to 2 levels deep.\n

 * The ‘create‘ command cannot be used if the specified ‘path‘ already exists as a file.\n

 * If a ‘command‘ generates a long output, it will be truncated and marked with ‘<response clipped>‘.\n

-* The ‘edit‘ command overwrites the entire file with the provided ‘file_text‘.""",

+* The ‘str_replace‘ command replaces a unique occurrence of old_str with new_str, failing if old_str is not found or appears multiple times.""",

         "input_schema": {

             "type": "object",

             "properties": {

                 "command": {

                     "type": "string",

-                    "enum": ["view", "create", "edit"],

-                    "description": "The command to run: ‘view‘, ‘create‘, or ‘edit‘."

+                    "enum": ["view", "create", "str_replace"],

+                    "description": "The command to run: ‘view‘, ‘create‘, or ‘str_replace‘."

                 },

                 "path": {

                     "description": "Absolute path to file or directory, e.g. ‘/repo/file.py‘ or ‘/repo‘.",

                     "type": "string"

                 },

                 "file_text": {

-                    "description": "Required parameter of ‘create‘ or ‘edit‘ command, containing the content for the entire file.",

+                    "description": "Required parameter of ‘create‘ command, containing the content for the entire file.",

                     "type": "string"

                 },

                 "view_range": {

@@ -34,6 +34,14 @@ def tool_info():

                     "items": {"type": "integer"},

                     "minItems": 2,

                     "maxItems": 2

+                },

+                "old_str": {

+                    "description": "Required parameter of ‘str_replace‘ command, containing the exact text to find and replace.",

+                    "type": "string"

+                },

+                "new_str": {

+                    "description": "Required parameter of ‘str_replace‘ command, containing the new text to replace old_str with.",

+                    "type": "string"

                 }

             },

             "required": ["command", "path"]

@@ -51,7 +59,7 @@ def validate_path(path: str, command: str) -> Path:

     Validate the file path for each command:

       - ’view’: path may be a file or directory; must exist.

       - ’create’: path must not exist (for new file creation).

-      - ’edit’: path must exist (for overwriting).

+      - ’str_replace’: path must exist and be a file.

     """

     path_obj = Path(path)

@@ -69,7 +77,7 @@ def validate_path(path: str, command: str) -> Path:

         # Path must not exist

         if path_obj.exists():

             raise ValueError(f"Cannot create new file; {path} already exists.")

-    elif command == "edit":

+    elif command == "str_replace":

         # Path must exist and must be a file

         if not path_obj.exists():

             raise ValueError(f"The file {path} does not exist.")

@@ -144,6 +152,28 @@ def write_file(path: Path, content: str):

     except Exception as e:

         raise ValueError(f"Failed to write file: {e}")

+def str_replace_in_file(path: Path, old_str: str, new_str: str) -> str:

+    """

+    Replace an exact occurrence of old_str with new_str in the file.

+    Only performs the replacement if old_str occurs exactly once.

+    Returns a message indicating success or failure.

+    """

+    try:

+        content = read_file(path)

+        occurrences = content.count(old_str)

+

+        if occurrences == 0:

+            return f"Error: Could not find the exact text to replace in {path}"

+        elif occurrences > 1:

+            return f"Error: Found multiple ({occurrences}) occurrences of the text in {path}. Must be unique."

+        else:

+            new_content = content.replace(old_str, new_str)

+            write_file(path, new_content)

+            return f"Successfully replaced text in {path}"

+

+    except Exception as e:

+        return f"Error during string replacement: {e}"

+

 def view_path(path_obj: Path, view_range: Optional[List[int]] = None) -> str:

     """

     View the file contents (optionally within a range) or directory listing.

@@ -176,12 +206,13 @@ def view_path(path_obj: Path, view_range: Optional[List[int]] = None) -> str:

     content, start_line = read_file_range(path_obj, view_range)

     return format_output(content, str(path_obj), start_line)

-def tool_function(command: str, path: str, file_text: str = None, view_range: Optional[List[int]] = None) -> str:

+def tool_function(command: str, path: str, file_text: str = None, view_range: Optional[List[int]] = None,

+                 old_str: str = None, new_str: str = None) -> str:

     """

     Main tool function that handles:

-      - ’view’  : View file or directory listing, optionally within line range for files

-      - ’create’: Create a new file with the given file_text

-      - ’edit’  : Overwrite an existing file with file_text

+      - ’view’       : View file or directory listing, optionally within line range for files

+      - ’create’     : Create a new file with the given file_text

+      - ’str_replace’: Replace exact occurrence of old_str with new_str in the file

     """

     try:

         path_obj = validate_path(path, command)

@@ -195,11 +226,10 @@ def tool_function(command: str, path: str, file_text: str = None, view_range: Op

             write_file(path_obj, file_text)

             return f"File created successfully at: {path}"

-        elif command == "edit":

-            if file_text is None:

-                raise ValueError("Missing required ‘file_text‘ for ’edit’ command.")

-            write_file(path_obj, file_text)

-            return f"File at {path} has been overwritten with new content."

+        elif command == "str_replace":

+            if old_str is None or new_str is None:

+                raise ValueError("Missing required ‘old_str‘ and/or ‘new_str‘ for ’str_replace’ command.")

+            return str_replace_in_file(path_obj, old_str, new_str)

         else:
