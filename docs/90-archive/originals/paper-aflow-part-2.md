<!-- Part 2/2 of paper-aflow -->

In the process of optimizing the overall response generation, we implemented a concise and task-agnostic prompt: “Below are the logs of some results with the aforementioned Graph that performed well but encountered errors, which can be used as references for optimization: {log}”. This approach enabled execution feedback to assist LLM in workflow optimization. The following examples demonstrate how adjustments to the prompts enhanced the quality, consistency, and clarity of the answers, with particular emphasis on answer formatting as a key illustration.

Optimization Steps:

- •

Round 1 →\rightarrow Round 2: REFINE_ANSWER_PROMPT adds “Provide a final answer, enclosed in \boxed{} LaTeX notation”, resulting in the ability to identify patterns in the scoring feedback without knowing the specific rules of the scoring function.

- •

Round 1 →\rightarrow Round 8: While REFINE_ANSWER_PROMPT adds “Provide a clear, concise final answer” to shift focus towards presenting answers more concisely, Round 8 lacks the strict LaTeX formatting constraints present in Round 2. This leads to Round 8 scoring lower than the baseline Round 1. However, the emphasis on concise answers also appears in the high-scoring Round 19, indicating that this remains a valid optimization direction.

- •

Round 3 →\rightarrow Round 13: REFINE_ANSWER_PROMPT introduces two new requirements: “If there are multiple possible answers, list all of them separated by commas within the \boxed{}” and “Simplify expressions where possible without losing accuracy”. While the former aims to standardize the format for multiple solutions, including this as a general instruction may interfere with the solution process. Statistical analysis shows that Round 13 contains 55 instances of comma-separated answers, notably higher than better-performing rounds such as Round 5 (43 instances) and Round 9 (42 instances).

## Appendix D Pareto Front: Detailed Cost-Performance Data

Detailed cost-performance data for HumanEval. Executing AFlow (GPT-4o-mini) with deepseek achieves parity with GPT-4o IO at 4.55% of the cost. Executing AFlow (deepseek) with deepseek and AFlow(GPT-4o-mini) with GPT-4o-mini outperform GPT-4o IO at 5.92% and 8.05% of the cost, respectively.

Model
Method
Score (%)
Cost ($)

gpt-4o-mini
IO
0.8702
0.0223

gpt-4o-mini
CoT
0.8860
0.0277

gpt-4o-mini
CoT SC
0.9160
0.1794

gpt-4o-mini
MedPrompt
0.9160
0.2200

gpt-4o-mini
LLM Debate
0.8930
0.2278

gpt-4o-mini
Self Refine
0.8780
0.1232

gpt-4o-mini
AFlow (gpt-4o-mini)
0.9470
0.0513

gpt-4o-mini
AFlow (deepseek)
0.9084
0.0669

deepseek
IO
0.8860
0.0127

deepseek
CoT
0.8930
0.0180

deepseek
CoT SC
0.8860
0.1168

deepseek
MedPrompt
0.8860
0.1433

deepseek
LLM Debate
0.8930
0.1484

deepseek
Self Refine
0.9000
0.0802

deepseek
AFlow (gpt-4o-mini)
0.9390
0.0291

deepseek
AFlow (deepseek)
0.9466
0.0377

gpt-4o
IO
0.9389
0.6371

gpt-4o
CoT
0.9310
0.7772

gpt-4o
CoT SC
0.9470
5.0345

gpt-4o
MedPrompt
0.9390
6.1756

gpt-4o
LLM Debate
0.9470
6.3952

gpt-4o
Self Refine
0.9160
3.4589

gpt-4o
AFlow (gpt-4o-mini)
0.9620
1.0111

gpt-4o
AFlow (deepseek)
0.9542
1.6600

claude-3.5-sonnet
IO
0.9084
0.6987

claude-3.5-sonnet
CoT
0.9240
0.6412

claude-3.5-sonnet
CoT SC
0.9390
4.1534

claude-3.5-sonnet
MedPrompt
0.9160
5.0949

claude-3.5-sonnet
LLM Debate
0.9080
5.2761

claude-3.5-sonnet
Self Refine
0.8930
2.8536

claude-3.5-sonnet
AFlow (gpt-4o-mini)
0.9540
1.1612

claude-3.5-sonnet
AFlow (deepseek)
0.9466
1.3252

## Appendix E Discussion on Workflow, Agentic Workflow, MultiAgent Systems

In the field of LLM applications, concepts such as Workflow, Agentic Workflow, and MultiAgent Systems are frequently referenced, each with distinct emphases. The notion of Workflow in (Qiao et al., 2025) primarily focuses on the structured decomposition of real-world tasks, such as generating execution sequences for specific tasks in digital environments. (Qiao et al., 2025) work represents a significant advancement in workflow benchmarking through its comprehensive multi-faceted approach spanning function calls, problem-solving, embodied planning, and open-grounded planning scenarios.

Despite terminological differences, the multi-agent systems described in Zhang et al. (2024a); Zhang et al. (2024b); Zhuge et al. (2024) are functionally equivalent to agentic workflows. Both consist of a series of LLM-invoking nodes that lack autonomous capability and execute in a predetermined logical sequence. Though the terminology varies, these approaches essentially describe identical technical architectures.

Meanwhile, Niu et al. (2025) explores methods for dynamically adjusting workflows during task execution, enhancing the system’s ability to address complex problems by modifying workflows in real-time based on execution feedback.

AFlow proposed in this paper focuses on the automated generation and optimization of workflows, aiming to reduce dependence on manually designed initial workflows while improving the scalability and generalizability of agentic workflows. This approach complements existing research and collectively advances the field of LLM applications.

## Appendix F Discussion On Open-ended Tasks

### F.1 Adapting AFlow for Open-ended Tasks

While we emphasized AFlow’s powerful capabilities in solving reasoning tasks with numerical feedback in the main body, there are many tasks in the real world without numerical feedback and non-reasoning requirements (Dai et al., 2024). These scenarios lack numerical feedback because for open-ended tasks, performance is typically evaluated by humans who propose the tasks, making it difficult to evaluate using fixed and quantitative criteria. By introducing LLM as a judge  (Zheng et al., 2023), this challenge can be addressed to some extent, as the LLM-as-judge evaluation prompt can effectively incorporate human preferences to adaptively evaluate open-ended tasks. In this section, we discuss how to leverage LLM as a judge while maintaining AFlow’s core architecture to search for agentic workflows for these types of tasks.

To extend AFlow’s capabilities to open-ended tasks, we modified the original workflow optimize prompt by removing reasoning-specific instructions. The new prompt is as follows:

For tasks without numerical feedback, we propose a evaluation prompt based on LLM as a Judge. We utilize GPT-4o as our evaluation model, implementing the following prompt for scoring open-ended tasks:

This evaluation framework replaces the original evaluation function in AFlow’s executing evaluation stage, enabling assessment of open-ended tasks while maintaining consistent evaluation standards.

### F.2 Case Study

We demonstrate the effectiveness of our adapted AFlow through two open-ended task scenarios: long-form novel generation and academic idea generation. Both cases lack numerical feedback and utilize our adapted methodology. To evaluate AFlow’s performance on these tasks, we first hired three human annotators at $10/hour to score and rank the results generated during AFlow’s iteration process. Additionally, we compared results generated directly by LLM with those generated by AFlow to observe the differences.
Due to space limitations, we provide the complete results of the two task generations in the supplementary materials.

#### F.2.1 Long-form Novel Generation

In this case study, we employed Claude-3.5-sonnet as the execution and optimization model and GPT-4o as the evaluation model due to its strong language capabilities. The system was tested with a single question without reference answers:

The optimized workflow obtained after eight iterations of AFlow was:

For comparison, below is the baseline response generated using only the Claude-3.5-sonnet, without any AFlow optimization:

Here is the simplified response generated using the AFlow-optimized workflow:

The optimized workflow (obtained after eight iterations) produced a 27,000-word novel, demonstrating significant improvements in both quality and efficiency compared to baseline responses. The cost and performance metrics across iterations show that AFlow can achieve high-quality long-form content generation with minimal resource expenditure.

Round
Avg LLM Score
Avg Human Score
LLM Score Rank
Human Score Rank
Cost ($)

1
12
2
8
8
0.005

2
16
10.3
6
7
0.291

3
18
15
2
2
0.323

4
17
13
3
4
0.360

5
16
12.3
6
5
0.370

6
17
12.3
3
5
0.365

7
17
15
3
2
0.336

8
20
19.3
1
1
0.863

Table A1: Novel generation Workflow Performance Comparison between LLM and Human Scores Across Different Rounds, with Rankings and Total Costs per Iteration

#### F.2.2 Academic Idea Generation

For this case study, we specifically chose GPT-4o-mini as the execution model and Claude-3.5-sonnet as the optimization model and GPT-4o as the evaluation model to better demonstrate AFlow’s optimization capabilities. While the system was tested with 10 different questions, we present one representative example here:

The optimized workflow obtained after six iterations of AFlow was:

Due to space constraints, we provide the original LLM and AFlow-generated ideas in the supplementary materials. The results below demonstrate substantial improvements in idea generation quality and specificity compared to baseline responses, with consistent performance gains achieved after just six iterations.

Round
Avg LLM Score
Avg Human Score
LLM Score Rank
Human Score Rank
Cost ($)

1
18.4
15.6
6
7
0.004

2
18.1
15.7
7
6
0.220

3
19.2
17.3
2
4
0.234

4
17.6
9.7
8
8
0.223

5
19.2
17.7
2
2
0.234

6
19.7
19.1
1
1
0.235

7
19.0
17.6
4
3
0.248

8
18.8
16.5
5
5
0.253

Table A2: Idea generation Workflow Performance Comparison between LLM and Human Scores Across Different Rounds, with Rankings and Total Costs per Iteration

## Appendix G Discussion on Theoretical Properties of AFlow

### G.1 Search Space Completeness

AFlow’s search space completeness relies on two key properties:

- •

Code-represented edge structure can express all valid node relationships

- •

LLM expansion generates valid workflow modifications with non-zero probability

These properties ensure AFlow can traverse from any initial workflow to any point in the search space, avoiding local optima.

### G.2 Convergence Properties

AFlow achieves optimal performance within finite iterations under three conditions:

- •

Bounded evaluation function G⁡(W,T)G(W,T)

- •

Valid workflows maintained by code-represented edge structure

- •

Non-zero probability of LLM generating improvements

While the convergence sequence may not be strictly monotonic, MCTS properties and soft mixed probability selection balance exploration and exploitation to achieve convergence.

### G.3 Search Efficiency

AFlow enhances search efficiency through three key mechanisms. First, Operators increase the probability of generating improvements in each iteration by providing predefined node combinations that encode successful patterns. Second, Tree-Structured Experience enables efficient reuse of successful modifications while avoiding repeated failures through systematic path tracking. Finally, Execution Feedback provides direct performance measurements that guide the optimization process, helping AFlow identify and prioritize promising directions in the search space.
