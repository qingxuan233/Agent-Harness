<!-- Part 2/2 of paper-agentsmd -->

In this case, the test still verifies that evaluating or parameterizing a library fails, but it no longer requires a particular error message string.

To confirm our inspection, we further generate a variant of SWE-bench in which we generate problem descriptions using the CTXbench pipeline (see Section 3), which enables us to evaluate the concrete impact of LLM-generated task descriptions compared to human baselines.
We observe in Table 8 a consistent trend of about 15% higher accuracy, preserving all model rankings (with and without context files).
We thus conclude that the CTXbench construction results in a slightly easier but fairer evaluation for coding agents compared to other benchmarks such as SWE-bench.

## Appendix D Asset Licenses

In this section, we list the licenses of all assets used in this work.

#### Datasets

- •

SWE-bench Lite: MIT.

- •

CTXbench: all source repositories used to build the dataset have explicit open-source licenses that permit our use; the licenses are Apache-2.0, MIT, AGPL-3.0, GPL-3.0, and BSD-3-Clause.

#### Models and coding agents

- •

Sonnet-4.5 and Haiku-4.5: Anthropic Commercial Terms of Service.

- •

GPT-5.2 and GPT-5.1 mini: OpenAI Services Terms.

- •

Qwen3-30b-coder: Apache-2.0.

- •

GPT-OSS-120b: Apache-2.0.

- •

Codex: Apache-2.0.

- •

Qwen Code: Apache-2.0.

- •

Claude Code: Anthropic Commercial Terms of Service.

## Appendix E Prompts

In this section, we detail all prompts used throughout this work.

### E.1 CTXbench instances generation

We detail below the prompts used for filtering pull requests, setting up the instances, describing the instances, and generating the test cases.

### E.2 Analyzing Traces of Coding Agents

To analyze the tool calls made by the coding agents, we use GPT-OSS-120bwith the prompt below.
