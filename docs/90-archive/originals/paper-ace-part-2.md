<!-- Part 2/2 of paper-ace -->

Offline Adaptation

GEPA
✓
59.41−3.0959.41_{{\color[rgb]{1,0,0}-3.09}}

ACE
✓
64.9+2.4{\color[rgb]{0,0,0}\mathbf{64.9}}_{{\color[rgb]{0.1328,0.5469,0.1328}\mathbf{+2.4}}}

ACE
✗
64.2+1.764.2_{{\color[rgb]{0.1328,0.5469,0.1328}+1.7}}

Online Adaptation

DC
✗
59.0−3.559.0_{{\color[rgb]{1,0,0}-3.5}}

ACE
✗
63.6+1.1\mathbf{63.6}_{{\color[rgb]{0.1328,0.5469,0.1328}\mathbf{+1.1}}}

Table 9: Results on Financial Analysis Benchmark (Llama-3.3-70B-Instruct as the Base LLM). “GT labels” indicates whether ground-truth labels are available to the Reflector during adaptation.

### A.2 Beyond Finance: Additional Domain Tasks

We evaluate ACE on two additional domain tasks from StreamBench (Wu et al., 2024) under the non-streaming setting (i.e., offline adaptation): DDXPlus (Fansi Tchango et al., 2022) for medical reasoning (Table 10) and BIRD-SQL (Li et al., 2023) for Text-to-SQL generation (Table 11).
For ACE, we perform offline adaptation using 1000 randomly sampled training examples.
For GEPA, we use the same 1000 examples for training, and reserve a separate validation set of 500 examples for BIRD-SQL or 372 examples for DDXPlus (StreamBench provides 1372 train/val examples for DDXPlus in total).
All other settings follow the main-text configuration unless stated otherwise.

#### Analysis

On DDXPlus, ACE substantially improves over the base LLM, rising from 75.2 to 90.2 accuracy (+15.0).
In contrast, GEPA yields a much smaller gain (76.4, +1.2).
This suggests that ACE’s test-time evolving context transfers well to multi-step, domain-heavy diagnostic reasoning.
On BIRD-SQL, ACE also improves consistently over the base model on all splits, achieving better overall average (52.9, +5.1).
The gains are driven mainly by the Simple subset (53.5, +7.1).
While GEPA yields larger gains on Moderate and Challenging, ACE still improves over the base model on both splits.
Overall, these results indicate that ACE generalizes beyond finance to both knowledge-intensive reasoning and structured code generation tasks.

Method
Accuracy (↑\uparrow)

DeepSeek-V3.1 as Base LLM

Base LLM
75.2

Offline Adaptation

GEPA
76.4+1.276.4_{{\color[rgb]{0.1328,0.5469,0.1328}+1.2}}

ACE
90.2+15.0{\color[rgb]{0,0,0}\mathbf{90.2}}_{{\color[rgb]{0.1328,0.5469,0.1328}\mathbf{+15.0}}}

Table 10: Results on Medical Reasoning Benchmark (DeepSeek-V3.1-671B as the Base LLM). We use DDXPlus from StreamBench.

Method
Simple (↑\uparrow)
Moderate (↑\uparrow)
Challenging (↑\uparrow)
Average

DeepSeek-V3.1 as Base LLM

Base LLM
46.4
48.2
55.1
47.8

Offline Adaptation

GEPA
51.6+5.251.6_{{\color[rgb]{0.1328,0.5469,0.1328}+5.2}}
51.9+3.7\mathbf{51.9}_{{\color[rgb]{0.1328,0.5469,0.1328}\mathbf{+3.7}}}
57.2+2.1\mathbf{57.2}_{{\color[rgb]{0.1328,0.5469,0.1328}\mathbf{+2.1}}}
52.2+4.452.2_{{\color[rgb]{0.1328,0.5469,0.1328}+4.4}}

ACE
53.5+7.1\mathbf{53.5}_{{\color[rgb]{0.1328,0.5469,0.1328}\mathbf{+7.1}}}
50.7+2.550.7_{{\color[rgb]{0.1328,0.5469,0.1328}+2.5}}
56.6+1.556.6_{{\color[rgb]{0.1328,0.5469,0.1328}+1.5}}
52.9+5.1\mathbf{52.9}_{{\color[rgb]{0.1328,0.5469,0.1328}\mathbf{+5.1}}}

Table 11: Results on Text-to-SQL Benchmark (DeepSeek-V3.1-671B as the Base LLM). We use BIRD-SQL from StreamBench.

### A.3 Fine-Grained Cost Analysis

We perform a fine-grained cost analysis of ACE and GEPA for both the adaptation and evaluation stages (offline adaptation setting), using AppWorld as a representative application.
For ACE, we run offline adaptation with 1 epoch and 1 reflector refinement round.
While increasing the number of epochs or refinement rounds will increase cost, the qualitative trends below should remain: ACE avoids expensive validation-time re-evaluation and performs localized updates rather than repeated full rewrites.
For GEPA, we use the official DSPy implementation (DSPy, ) with auto="heavy" to maximize optimization strength.

#### Adaptation Stage

Across adaptation (Table 12 and Table 13), ACE reduces input-token usage by 80.8% relative to GEPA (204.1M →\rightarrow 39.3M) and output-token usage by 83.6% (1.87M →\rightarrow 0.31M).
This gap is primarily driven by (1) GEPA’s prompt-validation loop, which repeatedly evaluates candidate prompts on a held-out validation set (57 queries), incurring substantial additional LLM calls and validation tokens, and (2) ACE’s incremental context updates, which replace full prompt rewrites with localized Generator-Reflector-Curator updates.

#### Evaluation Stage

At evaluation time (Table 14 and Table 15), ACE uses more raw input tokens per query than GEPA due to its richer, more actionable playbook.
However, output-token usage is similar (115.0 vs. 101.8), and the number of rollouts is comparable across methods.
Moreover, under modern prompt/KV-caching infrastructures, the additional input tokens can be largely amortized: using OpenAI’s default prompt caching, 91.8% of ACE’s input tokens are served from cache, resulting in an 82.6% reduction in billed input-token cost (see §4.7).

Method
Total # input tokens
Total # output tokens
Total # rollouts
Total # queries

GEPA (prompt generation)
65,005,192
1,266,090
429
90

GEPA (prompt validation)
139,070,904
604,098
1,026
57

GEPA (total)
204,076,096
1,870,188
1,455
147

ACE (Generator)
31,012,122
198,847
1,790
90

ACE (Reflector)
4,685,840
70,487
161
90

ACE (Curator)
3,552,963
37,794
124
90

ACE (total)
39,250,925 (-80.8%)
307,128 (-83.6%)
2,075 (+42.6%)
90 (-38.8%)

Table 12: Adaptation-Stage Aggregate Cost Statistics on AppWorld. The percentages compare ACE (total) against GEPA (total).

Method
Avg # input / rollout
Avg # output / rollout
Avg # input / query
Avg # output / query
Total # rollouts
Total # queries

GEPA (prompt generation)
151,600.4
2,951.4
722,279.9
14,067.7
429
90

GEPA (prompt validation)
135,550.8
589.2
2,439,840.4
10,600.0
1,026
57

GEPA (total)
140,291.8
1,285.4
1,387,538.4
12,721.7
1,455
147

ACE (Generator)
17,326.6
111.1
344,579.1
2,209.4
1,790
90

ACE (Reflector)
29,112.4
437.3
52,064.9
783.2
161
90

ACE (Curator)
28,667.4
304.8
39,477.4
420.0
124
90

ACE (total)
18,914.9 (-86.5%)
148.0 (-88.5%)
436,121.4 (-68.6%)
3,412.5 (-73.2%)
2,075 (+42.6%)
90 (-38.8%)

Table 13: Adaptation-Stage Average Cost Statistics on AppWorld. The percentages compare ACE (total) against GEPA (total).

Method
Total # input tokens
Total # output tokens
Total # rollouts
Total # eval queries

Base ReAct
27,460,411
289,802
2,430
160

GEPA
26,960,675
251,442
2,470
160

ACE
58,623,267 (+117.4%)
270,652 (+7.6%)
2,354 (-4.7%)
160 (+0.0%)

Table 14: Evaluation-Stage Aggregate Cost Statistics on AppWorld. The percentages compare ACE against GEPA.

Method
Avg # input / rollout
Avg # output / rollout
Avg # input / query
Avg # output / query
Total # rollouts
Total # eval queries

Base ReAct
11,298.5
119.3
171,627.6
1,811.3
2,430
160

GEPA
10,918.5
101.8
168,504.2
1,571.5
2,470
160

ACE
24,912.4 (+128.2%)
115.0 (+13.0%)
366,395.4 (+117.4%)
1,691.6 (+7.6%)
2,354 (-4.7%)
160 (+0.0%)

Table 15: Evaluation-Stage Average Cost Statistics on AppWorld. The percentages compare ACE against GEPA.

### A.4 Robustness to Reflection Quality

We conduct two analyses to evaluate ACE’s sensitivity to reflection quality. Unless otherwise noted, experiments are run on FiNER with ACE offline adaptation.

#### Using Weaker Reflector Models

To test whether ACE requires a strong reflector, we vary the Reflector across three models with substantially different capability: GPT-OSS-120B, DeepSeek-V3.1-671B, and GPT-5.1 (Table 16).
Across all choices, ACE consistently improves over the base LLM, including when the Reflector is much weaker.
While stronger reflectors yield larger gains, the method remains effective across a wide range of reflector strengths.

#### Robustness to Noisy or Harmful Reflector Feedback

We further stress-test ACE with actively harmful reflector outputs by injecting adversarial or conflicting bullets: we invoke a “harmful” reflector that is explicitly instructed to inject harmful reflection once every XX adaptation steps, where larger XX means less frequent corruption (Table 17).
ACE is robust to moderate noise levels: performance degrades gradually as corruption becomes more frequent and stays above the base LLM except in the extreme case of injecting harmful updates every iteration.
This suggests that ACE’s update mechanism tolerates substantial noise in the reflection stream, with failures emerging only under intentionally adversarial conditions.

#### Takeaway and Mitigation

ACE is not highly sensitive to reflector quality: (1) weaker reflectors still provide substantial gains, (2) moderate noise or conflicting updates are largely tolerated, and (3) performance drops below the base model only under sustained adversarial corruption.
In practice, ACE’s bullet-point analyzer (“grow-and-refine”; §3.2), which merges and deduplicates semantically similar bullets and can filter entries flagged as potentially harmful via metadata, serves as a first line of defense against context noise.
Additional safeguards (e.g., contradiction detection, prompting the Curator to prioritize high-confidence updates, or periodic pruning of outdated entries) are compatible extensions that could further improve playbook compactness and consistency (Zhou et al., 2024).

Method
Generator LLM
Reflector LLM
Curator LLM
Accuracy (↑\uparrow)

Base LLM
DeepSeek-V3.1
-
-
70.7

ACE
DeepSeek-V3.1
GPT-OSS-120B
DeepSeek-V3.1
76.6 (+5.9)

ACE
DeepSeek-V3.1
DeepSeek-V3.1
DeepSeek-V3.1
78.3 (+7.6)

ACE
DeepSeek-V3.1
GPT-5.1
DeepSeek-V3.1
78.5 (+7.8)

Table 16: Weaker Reflector Models on FiNER. We vary the Reflector while keeping the Generator/Curator fixed. Parentheses report deltas vs. the base LLM.

Harmful Reflector Frequency (every XX iters)
Accuracy (↑\uparrow)

base LLM
70.7

1
66.7 (-4.0)

5
76.1 (+5.4)

10
77.0 (+6.3)

25
77.8 (+7.1)

50
78.2 (+7.5)

100
78.2 (+7.5)

No harmful reflector
78.3 (+7.6)

Table 17: Robustness to Noisy or Harmful Reflector Feedback on FiNER. We invoke a harmful reflector once every XX adaptation steps. Parentheses report deltas vs. the base LLM.

### A.5 Ablation on Incremental Context Update

In this ablation, we run offline context adaptation on AppWorld using ACE with and without incremental context updates, and evaluate on the test-normal split with DeepSeek-V3.1.
We find that incremental updates are critical: by preserving useful information that would otherwise be lost to context collapse, they account for a large share of ACE ’s gains.

Method
Test-Normal TGC (↑\uparrow)
Test-Normal SGC (↑\uparrow)
Average

DeepSeek-V3.1 as Base LLM

ReAct
63.7
42.9
53.3

Offline Adaptation

ReAct + ACE (no incremental update)
67.3+3.667.3_{{\color[rgb]{0.1328,0.5469,0.1328}+3.6}}
46.4+3.546.4_{{\color[rgb]{0.1328,0.5469,0.1328}+3.5}}
56.9+3.656.9_{{\color[rgb]{0.1328,0.5469,0.1328}+3.6}}

ReAct + ACE (with incremental update)
76.2+12.5{\color[rgb]{0,0,0}\mathbf{76.2}}_{{\color[rgb]{0.1328,0.5469,0.1328}\mathbf{+12.5}}}
64.3+21.4{\color[rgb]{0,0,0}\mathbf{64.3}}_{{\color[rgb]{0.1328,0.5469,0.1328}\mathbf{+21.4}}}
70.3+17.0{\color[rgb]{0,0,0}\mathbf{70.3}}_{{\color[rgb]{0.1328,0.5469,0.1328}\mathbf{+17.0}}}

Table 18: Ablation on Incremental Context Updates (AppWorld, DeepSeek-V3.1). We run offline context adaptation with ACE with/without incremental updates and evaluate on test-normal. Improvements are relative to ReAct.

### A.6 Sensitivity Analysis on Hyperparameter Choice

#### Reflection Iterations

This parameter trades off (1) extracting enough high-quality insights from the inference traces and (2) avoiding “overthinking” that introduces noisy or unnecessary updates. Empirically, 5 rounds offers a good balance. On AppWorld, 1 round under-extracts useful strategy fragments and leaves clear headroom, while too many rounds (e.g., 10) can degrade performance.

# Reflection Iterations
Test-Normal TGC (↑\uparrow)
Test-Normal SGC (↑\uparrow)
Average

DeepSeek-V3.1 as Base LLM

N/A (without ACE)
63.7
42.9
53.3

Offline Adaptation

1
69.0+5.369.0_{{\color[rgb]{0.1328,0.5469,0.1328}+5.3}}
53.6+10.753.6_{{\color[rgb]{0.1328,0.5469,0.1328}+10.7}}
61.3+8.061.3_{{\color[rgb]{0.1328,0.5469,0.1328}+8.0}}

3
74.4+10.774.4_{{\color[rgb]{0.1328,0.5469,0.1328}+10.7}}
57.1+14.257.1_{{\color[rgb]{0.1328,0.5469,0.1328}+14.2}}
65.8+12.565.8_{{\color[rgb]{0.1328,0.5469,0.1328}+12.5}}

5
72.6+8.972.6_{{\color[rgb]{0.1328,0.5469,0.1328}+8.9}}
62.5+19.662.5_{{\color[rgb]{0.1328,0.5469,0.1328}+19.6}}
67.6+14.367.6_{{\color[rgb]{0.1328,0.5469,0.1328}+14.3}}

10
71.4+7.771.4_{{\color[rgb]{0.1328,0.5469,0.1328}+7.7}}
58.9+16.058.9_{{\color[rgb]{0.1328,0.5469,0.1328}+16.0}}
65.2+11.965.2_{{\color[rgb]{0.1328,0.5469,0.1328}+11.9}}

Table 19: Effect of Reflection Iterations (AppWorld, DeepSeek-V3.1). We report test-normal results under offline context adaptation. Improvements are relative to running ReAct without ACE.

#### Deduplication Threshold

This controls how aggressively newly extracted insights are merged with existing entries. On FiNER, performance changes only mildly across the tested range, suggesting ACE is robust to moderate variation in dedup aggressiveness.

Deduplication Threshold
FiNER (Acc ↑\uparrow)

DeepSeek-V3.1 as Base LLM

N/A (without ACE)
70.7

Offline Adaptation

50%
77.0+6.377.0_{{\color[rgb]{0.1328,0.5469,0.1328}+6.3}}

70%
73.9+3.273.9_{{\color[rgb]{0.1328,0.5469,0.1328}+3.2}}

90%
78.6+7.978.6_{{\color[rgb]{0.1328,0.5469,0.1328}+7.9}}

Table 20: Effect of Deduplication Threshold (FiNER, DeepSeek-V3.1).

#### Pruning Trigger (Maximum Context Length)

This threshold determines when ACE merges and prunes older or low-utility entries to prevent unbounded growth. It balances (1) retaining enough accumulated context to improve learning from experience and (2) keeping the context compact to reduce cost and limit noise. On FiNER, performance is stable from 10K to 100K tokens, indicating ACE does not require finely tuned length thresholds; pruning mainly removes stale or harmful fragments while preserving core reusable strategies.

Max Context Length
FiNER (Acc ↑\uparrow)

DeepSeek-V3.1 as Base LLM

N/A (without ACE)
70.7

Offline Adaptation

10K
78.6+7.978.6_{{\color[rgb]{0.1328,0.5469,0.1328}+7.9}}

50K
78.4+7.778.4_{{\color[rgb]{0.1328,0.5469,0.1328}+7.7}}

100K
78.3+7.678.3_{{\color[rgb]{0.1328,0.5469,0.1328}+7.6}}

Table 21: Effect of Pruning Trigger (FiNER, DeepSeek-V3.1).

Overall, ACE is not highly sensitive to these hyperparameters: reasonable choices (e.g., 3-5 reflection rounds, 50-90% dedup threshold, and 10K-100K pruning triggers) consistently yield strong performance.

## Appendix B Extended Related Work

### B.1 Agent Memory

A growing body of work explores how agents can accumulate experience from past trajectories and leverage external (often non-parametric) memory to guide future actions.
AgentFly (Zhou et al., 2025) presents an extensible framework where memory evolves continuously as agents solve tasks, enabling scalable reinforcement learning and long-horizon reasoning across diverse environments.
AWM (Agent Workflow Memory) (Wang et al., 2025b) induces reusable workflows, i.e., structured routines distilled from past trajectories, and selectively injects them into memory to improve efficiency and generalization in web navigation benchmarks.
A-MEM (Xu et al., 2025) introduces a dynamically organized memory system inspired by the Zettelkasten method: each stored memory is annotated with structured attributes (e.g., tags, keywords, contextual descriptions) and automatically linked to relevant past entries, while existing entries are updated to integrate new knowledge, yielding adaptive and context-aware retrieval.
Agentic Plan Caching (Zhang et al., 2025c) instead focuses on cost efficiency by extracting reusable plan templates from agent trajectories and caching them for fast execution at test time.

Together, these works demonstrate the value of external memory for improving adaptability, efficiency, and generalization in LLM agents.
Our work differs by tackling the broader challenge of context adaptation, which spans not only agent memory but also system prompts, factual evidence, and other inputs underpinning AI systems.
We further highlight two fundamental limitations of existing adaptation methods: brevity bias and context collapse; and show that addressing them is essential for robustness, reliability, and scalability beyond raw task performance.
Accordingly, our evaluation considers not only accuracy but also cost, latency, and scalability.

## Appendix C Extended Discussions

### C.1 ACE vs. GEPA

Scope and Objective
Both GEPA and ACE improve model or agent behavior by adapting context at test time (rather than updating model weights), but they are designed for different forms of adaptation.
GEPA treats adaptation as prompt evolution: it iteratively proposes and selects improved instruction prompts using rollout trajectories and reflective feedback, aiming to maximize a task evaluator under a rollout budget.
ACE targets settings where performance depends on accumulating and preserving many granular, reusable insights over long horizons.
For multi-turn agents (e.g., AppWorld), the model must retain step-by-step procedures and tool-use rules across an interaction.
For domain-specific and knowledge-intensive benchmarks (e.g., FiNER, Formula), accuracy depends on keeping many specific rules, edge cases, and domain concepts that are difficult to compress into a single instruction prompt without losing detail.

Update Mechanism and Representation
GEPA updates context by generating and selecting new prompt variants in an evolutionary loop, where each candidate is a full prompt optimized end-to-end.
ACE instead represents context as a structured, itemized Playbook and applies incremental delta updates: the Curator writes only the new insight, and we merge it into the Playbook with simple deterministic logic.
This avoids repeated full-prompt rewrites, helps keep earlier rules stable over long runs, and enables fine-grained bookkeeping (e.g., de-duplication, targeted refinement, and tracking which entries helped or harmed accuracy).

### C.2 ACE vs. Dynamic Cheatsheet (DC)

Scope and Objective
Both DC and ACE collect reusable insights at test time, but they are aimed at different settings.
DC is mainly evaluated on single-turn reasoning benchmarks (e.g., AIME, Game-of-24, GPQA) where each query is independent. In this regime, improvements often come from saving short, reusable heuristics and executable artifacts (e.g., code snippets) that help on later problems.
ACE focuses on settings where the details and high-fidelity guidenace need to stick around.
For multi-turn agents (e.g., AppWorld), the model must remember step-by-step procedures and tool-use rules across an interaction.
For domain-specific and knowledge-intensive benchmarks (e.g., FiNER, Formula), accuracy depends on keeping many specific rules, edge cases, and domain concepts, which are hard to compress without losing information.

Update Mechanism
DC updates its memory by rewriting the cheatsheet as a whole, either by regenerating the full cheatsheet each step (DC-CU) or by writing a new summary from retrieved examples (DC-RS).
With repeated full rewrites, the model tends to shorten and compress what was written before.
This can cause context collapse, which means that useful domain-specific details get dropped over time or disappear suddenly (§2.2).
ACE avoids full rewrites by using incremental delta updates.
The Curator only writes the new insight, and we merge it into a structured and itemized Playbook with simple deterministic logic.
This keeps earlier rules stable over long runs and also makes it easier to track which items helped, remove duplicates, and refine entries.
In our ablations (§4.6), removing delta updates leads to a large drop on AppWorld (-11.7% TGC and -27.8% SGC on test-normal), showing that delta updates are a core part of our method.

## Appendix D AppWorld Leaderboard Snapshot (09/2025)

Figure 5: The AppWorld leaderboard as accessed on 09/2025.

## Appendix E The Use of Large Language Models (LLMs)

This work focuses on developing algorithms and system frameworks for effective context adaptation in large language models (LLMs).
Accordingly, our experiments employ LLMs for the empirical evaluation of the proposed methods.
For paper preparation, we used LLMs only to polish writing (e.g., correcting grammatical errors), and not to generate new text from scratch.

## Appendix F Prompts

Figure 6: ICL-baseline Generator prompt on AppWorld

Figure 7: Dynamic Cheatsheet Generator prompt on AppWorld

Figure 8: GEPA prompt on AppWorld

Figure 9: ACE Generator prompt on AppWorld

Figure 10: ACE Reflector prompt on AppWorld

Figure 11: ACE Curator prompt on AppWorld

Figure 12: ACE Generator prompt on FINER

Figure 13: ACE Reflector prompt on FINER

Figure 14: ACE Curator prompt on FINER
