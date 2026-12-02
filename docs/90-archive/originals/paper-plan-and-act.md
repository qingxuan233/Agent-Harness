# Plan-and-Act: Improving Planning of Agents for Long-Horizon Tasks

> Authors: Lutfi Eren Erdogan, Nicholas Lee, Sehoon Kim, Suhong Moon, Hiroki Furuta, Gopala Anumanchipalli, Kurt Keutzer, Amir Gholami (ICML 2025, arXiv:2503.09572)


\begin{abstract}

Large language models (LLMs) have shown remarkable advancements in enabling language agents to tackle simple tasks.
However, applying them for complex, multi-step, long-horizon tasks remains a challenge.
Recent work have found success by separating high-level planning from low-level execution, which enables the model to effectively balance high-level planning objectives and low-level execution details.
However, generating accurate plans remains difficult since LLMs are not inherently trained for this task.

To address this, we propose \OURS, a novel framework that incorporates explicit planning into LLM-based agents
and introduces a scalable method to enhance plan generation through a novel synthetic data generation method.
\OURS consists of a \planner model which generates structured, high-level plans to achieve user goals, and an \executor model that translates these plans into environment-specific actions. 
To train the \planner effectively, we introduce a synthetic data generation method that annotates ground-truth trajectories with feasible plans, augmented with diverse and extensive examples to enhance generalization.
We evaluate \OURS using web navigation as a representative long-horizon planning environment, 
demonstrating a state-of-the-art 57.58\% success rate on the WebArena-Lite benchmark as well as a text-only state-of-the-art 81.36\% success rate on WebVoyager.
\end{abstract}

## Introduction

\begin{figure}[h]
    \centering
    \includegraphics[width=0.49\textwidth]{figs/Plan-And-Act-presentation.pdf}
    \caption{An illustration of \OURS System Diagram. First, the \planner LLM processes the initial user query and generates an initial step by step plan (\sref{sec:planner}). This is then passed to the 
    \executor LLM which uses the plan and generates an actions to interact with its Environment. The environment feedback is then fed back to both the \executor so it can generate subsequent actions and/or to the \planner in case a new plan needs to be generated. Existing methods have shown this separation of high-level planning and low-level execution can improve accuracy. However, a major challenge is that LLMs are not generally trained to generate such plan/low-level action, a problem that we focus on solving in this paper.}
    \label{fig:plan_and_act}
\end{figure}

\begin{figure*}[h]
    \centering
    \includegraphics[width=0.9\textwidth]{figs/System_Diagram.pdf}
    \caption{\OURS System Diagram. Given the initial user query, the \planner (\sref{sec:planner}) breaks it down into a high-level plan, which is given to the \executor (\sref{sec:executor}) which uses the plan to guide its actions.
    Once the action has been taken and the HTML changes, the \planner dynamically generates a new plan that incorporates the changes in the environment (\sref{sec:replanning}).}
    \label{fig:system_diagram}
\end{figure*}

Large language models (LLMs) have significantly advanced in capability, enabling their application as *language agents* that can interact with environments through sequences of actions.
These agents are designed to tackle complex, multi-step, long-horizon tasks by leveraging the model’s reasoning and decision-making capabilities. 
At the heart of building such effective agents lies a fundamental challenge: planning. Even for seemingly simple tasks, an agent must understand the goal, break it down into manageable steps, and adapt those steps as circumstances change.
However, despite these advancements, planning remains a significant challenge for several reasons. 
First, agents often struggle to break down high-level user goals (like "book me a flight to New York") into specific, actionable steps (like "open the airline website", "enter travel dates", etc.).
Second, as tasks grow longer and more complex, maintaining a coherent strategy becomes increasingly difficult - agents lose track of what they've accomplished and what remains to be done.
Third, real-world environments are dynamic and unpredictable, requiring agents to constantly revise their plans.
These challenges are further amplified by the scarcity of high-quality training data that demonstrate effective planning strategies.

Previous approaches to improve agent performance for long-range tasks such as web navigation~ and
device control~ have shown promise.
However, most rely on a single model to directly translate user requests into actions.
This creates a difficult balancing act - the model must simultaneously reason about the high-level strategy while managing the low-level execution details~.
Under this load, models often lose sight of their ultimate objectives and struggle to maintain consistent behavior~.
Recent work has explored the use of Reinforcement Learning (RL)~ to improve performance~, but these methods can be unstable and highly sensitive to hyperparameters and reward design~.

To equip LLMs to effectively plan for long-horizon tasks more reliably, 
we introduce \OURS, a framework that incorporates explicit planning into LLM-based agents. 
Unlike traditional approaches like ReAct based methods~ that rely on a single model to directly map user queries to a sequence of actions, 
\OURS adopts a framework similar to LLMCompiler~ which consists of two modules: 
a \planner and an \executor (Figure~[ref]).
The \planner model generates a sequence of plans that outline the high-level steps required to achieve the goal, 
while the Executor translates these steps into environment-specific actions. 
Furthermore, our framework provides an effective and scalable solution for generating training data to train the \planner without requiring manual annotation or a sandbox environment.
The difference with LLMCompiler is that we introduce a scalable method that allows finetuning the \planner and \executor components.
In particular, our contributions are as follows:
\begin{itemize}[leftmargin=3.2mm]

    \item We propose \OURS, a framework that improves planning for long-horizon tasks through explicit separation of planning and execution. As shown in Figure~[ref], our architecture consists of a *\planner* that breaks down user requests into structured plans, and an *\executor* that implements these plans through environment-specific actions (\sref{sec:architecture}).

    \vspace{-2mm}
    \item To train the \planner model effectively, we introduce a synthetic data generation pipeline to generate planner data with and without access to extra ground truth data.
    First, we use an LLM to analyze successful action trajectories (sequences of actions like clicking, typing, etc.) and generate the corresponding high-level plans through grounded plan generation, ensuring these plans are grounded in actual executable actions (\sref{sec:planner_annotation}). 
    Second, we synthetically augment our dataset by using these initial plans as seed data to generate additional diverse planning examples (\sref{sec:plan_augmentation}).
    This comprehensive approach enables us to create high-quality training data despite the scarcity of real-world planning examples. 

    \vspace{-2mm}
    \item To demonstrate the efficacy of our approach on long-horizon tasks, 
    we evaluate \OURS in the WebArena-Lite~ environment for web navigation, achieving SOTA result of 53.94\% (\tref{table:performance_comparison}).
\end{itemize}

## Related Work

## Language Agents as Web Agents

As LLM agents become more widespread, they have been increasingly applied as web agents in order to traverse and operate web pages~ through the GUI interaction  or API interaction , which encourages the recent introduction of datasets  and benchmarks~.
Some works involve intricately designed systems of prompted agents working together to navigate the web~. 
Prior work such as  use a hierarchical planning framework in a similar direction to \OURS, but are all prompting methods using closed-source models such as GPT-4o as their base model.
In contrast \OURS provides a simple, systematic way to generate high quality training data to train LLMs on web tasks.

In addition, our method uses a very simple 2-agent framework, which is significantly simpler compared to other prior work with planning. 
AgentOccam  uses a “Planning via Generation” technique where the planning is incorporated into the action space and the model plans in a tree-like fashion. 
WebPilot  has a significantly more complex infrastructure with 6 different agents in total. 
AdaPlanner  has an In-Plan and Out-of-Plan Refiner to facilitate replanning when the plan is wrong and a skill-discovery module that is orthogonal to our method and can be used in conjunction. 
ADaPT  uses recursive decomposition to decomposes tasks when the executor fails, whereas our dual-agent architecture simply replans at each step. 
All of these methods use more excessive prompting to improve performance, while our method has a simple \OURS structure at runtime.

Other work that have discussed generating training data for Web Agents such as DigiRL , WebRL , AutoWebGLM , and NNetNav  provide more complex techniques for collecting diverse trajectories, which are complementary to \OURS, as our pipeline (\sref{sec:synthetic_trajectory_generation}) is simple and can be interchanged. 
Furthermore, they only produce trajectory data, but do not planning data (\sref{sec:planner_annotation}). They also rely on external simulators to generate data, whereas our method can generate synthetic planning data without a simulator (\sref{sec:plan_augmentation}).

Some other prior work in robotics  use hierarchical LLM Agents to decompose tasks and plan for robotics/embodied agents which shares some similarity with our work.
However, similar to other prior planning based web agents, they do not contain a framework for collecting or generating synthetic data for training open source LLMs.

The other agents have pretrained LLMs on HTML to better understand webpages~, have used the vision capabilities of multi-modal vision and language models (VLMs) to augment web agents with visual understanding of the webpage~, or  adopt RL to improve the performance of these models through interaction~.

## Synthetic Data Generation

Synthetic generation has seen a surge in popularity in recent years.
Beginning with pioneering work such as Self-Instruct~ and Alpaca~, many recent papers have used the power of synthetic data generation and augmentation to boost the performance of LLMs~. 

In the context of LLMs as web-agents, some papers use existing, reusable environments  to collect training data trajectories from their web-agents in an on-policy fashion~.
A common pattern is to collect new trajectories from an LLM and to filter the trajectories for failed instances.
 mixed real and synthetic data from WebArena  to improve the performance of their model.
 executed multiple trajectories on failed tasks to supplement the training data.
NNetscape Navigator~ is an interaction-first technique that explored websites and retroactively labeled trajectories with instructions in order to generate more training data.
WebRL~ used a Self-Instruct style prompt to generate synthetic user queries which were used to collect trajectories with their model, which were labeled with an ORM. 
Notably, similar to , failed trajectories were used to seed the user instruction generation pipeline which is then used to collect more targeted execution trajectories.

## System Architecture

\label{sec:architecture}

As discussed in previous work , 
at the heart of effective agents lies the challenge of balancing high-level 
reasoning with low-level execution. When a single model must simultaneously perform long horizon planning and then also execute multiple low-level actions for each part of the plan, it faces a difficult cognitive load that 
often leads to suboptimal decisions or inconsistent behavior. This challenge 
becomes especially acute for long-horizon tasks, where the agent must maintain a 
coherent strategy across many steps while adapting to changes in the environment.

To address this fundamental challenge, our framework separates these responsibilities into two specialized components: a \planner that focuses on strategic decision-making and an \executor that specializes in implementing those decisions (Figure~[ref]). This separation allows each component to excel at its core task. The \planner can reason about high-level strategy without getting bogged down in implementation details, while the \executor can focus on translating abstract plans into concrete actions .

While our framework is adaptable to various structured decision-making environments, we focus on web agents due to the web’s dynamic and complex nature, which involves diverse actions and long-horizon tasks.
For web tasks, the \planner takes a user query (like "Follow the top contributor of this GitHub project") and breaks it down into clear, manageable steps (such as "Navigate to the Contributors section" followed by "Identify and follow the top contributor"). The \executor then takes these steps and translates them into precise actions in the web environment, like clicking specific links or typing in search boxes.
The observation space that we will use for this task is HTML as the text-representation of the environment.

## \planner

\label{sec:planner}

The \planner takes the user query and breaks it down into a structured plan that dictates the essential high level steps required to accomplish the task.
This plan is used to as a guide for the \executor at runtime, providing a clear road-map while allowing some flexibility for the \executor. 
By handling most of the reasoning and task decomposition, the \planner streamlines decision making and task execution. 

Consider the example in \fref{fig:system_diagram}, which shows an example of this module in action, in the context of a web task.
We have the original instruction *Follow the top contributor of this GitHub project* and the goal is for our WebAgent to execute this task on GitHub.
The \planner processes this instruction and breaks down the task into a step-by-step plan, consisting of (i) Navigating to the Contributors section and (ii) Identifying and Following the top contributor.

## \executor

\label{sec:executor}
The \executor is an LLM Agent that takes the plan from the \planner (\sref{sec:planner}) and runs it in the environment.
It is responsible for calling tools, retrieving data, or making changes in the environment required by the plan.

For example, in the web task shown in \fref{fig:system_diagram}, 
once the \planner generates a plan for the query *Follow the top contributor of this GitHub project*, the \executor only needs to translate the step *Navigate to the ``Contributors'' section* into a click action on the HTML.
As we can see, \executor takes HTML as an input and outputs a grounded concrete action in the environment.
Importantly, after executing an action, the \executor performs garbage collection, removing unnecessary data such as redundant HTML before executing the next action.
More explicit examples of the \planner - \executor trajectories can be found in \appref{sec:planner_and_executor_output_examples}.

## Dynamic Replanning

\label{sec:replanning}

A key limitation of the previous approach is that the initial plan is *static* throughout execution, which makes it vulnerable to unexpected variations in the environment.
For instance, in the web-navigation example, static plans are unequipped to handle dynamic content interpretation, such as analyzing search results or transaction histories.
The \executor can fail to correctly process content that is unknown a priori at planning time.
Furthermore, static plans can have issues with unexpected failures, such as searching a keyword returning nothing.
If the plans are static, the \executor may blindly follow the steps in the original plan rather than trying a different approach.
As shown in previous work in task decomposition , static planning can have fundamental drawbacks even in straightforward tasks.

 
To address this limitation, we introduce *dynamic replanning*, where the \planner updates the plan after each \executor step rather than relying solely on the initial plan.
After each iteration, the \planner takes in the *current* state as well as the previous plans and actions and generates a new plan for how the \executor can complete the user instruction.

Conveniently, dynamic replanning allows the planner to retain key information within the evolving plan.
For instance, consider the example in \fref{fig:system_diagram}.
The original plan did not know who the top contributor was, so it could only contain the step *Identify the top contributor and follow them*.
After the contributor was identified upon execution of the action *clicking ``Contributors'' link*, the \planner incorporates this information into the remaining plan.
Since the plan carries forward the relevant context, this approach also allows us to address challenges related to memory for long-horizon tasks without requiring an explicit memory module~.
More detailed examples of dynamic replanning can be found at \appref{sec:replanner_examples}.

This approach aligns with our architectural philosophy where the \planner serves as the ``control room'' for reasoning and decision-making, while the \executor focuses solely on translating plans into environment-specific actions.

## Chain of Thought Reasoning

\label{sec:cot}

Currently, the \planner and \executor generate plans and actions directly.
However, recent advances in chain‑of‑thought (CoT) prompting and inference-time scaling  have shown that eliciting intermediate, step‑by‑step rationales can substantially improve performance.
Thus, before having the \planner and \executor generate the plan and action respectively, we also have them generate a CoT reasoning trace in order to improve performance.

\begin{figure*}[t!]
    \centering
    \includegraphics[width=0.95\textwidth]{figs/Data_Generation_v3.pdf}
    \caption{Synthetic Data Generation Pipeline. In the Action Trajectory Generation stage (\sref{sec:synthetic_trajectory_generation}), user queries from the training data are given to a Teacher LLM, which outputs synthetic user instructions. From there, a demonstrator actor LLM attempts to execute the query on the webpage. After the trajectory is finished, an ORM LLM is used to filter for successful trajectories.
    In the Grounded Plan Generation stage (\sref{sec:planner_annotation}), a Teacher LLM takes the trajectory and creates a synthetic high-level plan and grounds each step with explicit actions in the trajectory. In the Synthetic Plan Expansion stage (\sref{sec:plan_augmentation}), the plans from the training data are sampled and given to the Teacher LLM, which generates new synthetic plans. 
    }
    \label{fig:data_generation}
\end{figure*}

## Synthetic Data Generation

\label{sec:data_generation}

To motivate the need for creating synthetic data, we first evaluated
the performance of existing off-the-shelf LLMs on WebArena-Lite which
involves challenging user queries and reported the results in~\tref{table:performance_comparison}.
We observe a baseline performance of $9.85\%$, which increases to $14.21\%$ with
\OURS. While this is a noticeable improvement, the result is far from satisfactory.

There are several contributing factors to this low performance. Most notably, LLMs are not trained to perform this form of long horizon planning, especially for web tasks.
This affects both the \planner and \executor. The \planner cannot generate accurate plans if the LLM has not seen these websites in its pretraining and the trajectories that are needed to accomplish the query. The \executor has also most likely not been trained on getting an instruction along with the HTML of a page and output a web action.
Overall, we cannot expect an off-the-shelf LLM to have this capability if it has not been trained on planning/executing tasks during pretraining such as in a specialized domain, such as web navigation.

Importantly this issue cannot be solved with prompting alone. While performing prompt engineering and including in-context examples can help with simple tasks, the LLM struggles when given non-trivial queries as evident by the low baseline accuracy.

Given that prompting alone cannot solve this issue, we have to perform finetuning of the LLM to improve the performance of the \planner and \executor.
However, in order to finetune the model, we need to ensure that we have sufficient amount of data for finetuning.
In particular, the \planner requires data that has a user query and its corresponding plan breakdown. The \executor needs data that includes HTML input for each of the plan steps along with the desired web action as its output.
However, such data is not available. Manually collecting this data is an option but is both costly and time-consuming as the human annotator needs to write down a plan of action followed by execution corresponding to each of the steps.

Here we propose an alternative approach that allows a scalable method to 
collect and generate high-quality synthetic training data.
Our method leverages an LLM-based annotation pipeline that processes existing action trajectories to generate the corresponding structured plans, which is depicted in \fref{fig:data_generation}. 

## Action Trajectory Generation

\label{sec:synthetic_trajectory_generation}

The simplest way to collect more data for the \executor is to collect more trajectories from the environment, a technique that has been used in previous works .

To achieve this, we use an Alpaca-style  data generation pipeline.
Motivated by , we randomly sample user queries from the training data and use them as seed prompts for an LLM to generate new, similar queries. 
For the web-navigation task, these queries are filtered initially by an LLM to filter out impossible trajectories for the web-agent.
These newly generated instructions are then given to a demonstrator agent which tries to complete the task in the environment, which we collect as a synthetic trajectory.
Finally, we then score this trajectory by using an outcome-supervised reward model (ORM) to filter for successful and unsuccessful trajectories.
This initial process is depicted in \fref{fig:data_generation} in the first row for the web-navigation task and the prompts for the query generation are adapted from .

## Grounded Plan Generation

\label{sec:planner_annotation}

While we can use synthetically created user queries and then collect the resulting trajectories to train the \executor, this approach presents challenges when used to create synthetic data for the \planner.

A naive approach would be to provide a teacher LLM with a user query and prompt it to generate a step-by-step plan to accomplish the task.
However, this runs into a fundamental limitation: the teacher LLM lacks access to the actual website or environment and has not been pretrained on such tasks. Attempting this method results in generated synthetic plans that are often misaligned with how the tasks need to be performed on the web.

To address this, we leverage the in-context learning capabilities of LLMs, which
allows them to generalize on tasks outside their pretraining distribution. 
Specifically, we take advantage of this capability and provide the teacher LLM the trajectories
that we created in Sec.~[ref]
 and prompt it to ``reverse-engineer'' structured plans from these trajectories.
Given the trajectory, we prompt the LLM to analyze the sequence of actions and to synthesize a coherent plan that will be used to guide the \executor downstream.
To make sure that the plan is grounded to the actual environment, we further prompt the model to also include which low-level actions in the trajectory would be assigned to which high-level actions in the plan, to ensure that the plan matches actual execution of the trajectory.
This ensures that the generated plans align with the real execution environment, making the both accurate and executable.

This is depicted in the second row of \fref{fig:data_generation}, where the action trajectories of the webagent is transformed into a set of high-level actions that we want the \planner to output.
This approach is similar to , although our method generates high-level plans while their technique generates synthetic user queries from the trajectories.

## Synthetic Data Generation for Dynamic Replanning

It is important to also create synthetic data that captures
dynamic replanning. This is important because a lot of user queries require
planning based on dynamic observations that are only known
during the plan execution. 
Examples queries that require such planning are: *``Analyze the search results and select 
the most relevant item''* or *``Find the most recent pending order''*.

We can use a similar algorithm to generate synthetic replanning data.
The main difference is that for replanning data generation, we need to supply the teacher LLM with original plan data along with the trajectory that the webagent has taken to reach the point that requires replanning. You can find detailed prompts in \appref{sec:replanner_data_annotation_prompt}.

## Synthetic Data Generation for Chain-of-Thought-Reasoning

Similarly, we also need to generate synthetic data to elicit CoT reasoning for both the \planner and \executor, since not all models have been trained to generate reasoning traces.
We use an algorithm similar to \sref{sec:planner_annotation} to generate reasoning traces for both plan and action generation.
For plan reasoning generation, we have the teacher LLM generate reasoning before outputting the plan while for action reasoning generation, we provide the original plan data and the trajectory that the webagent has taken, along with the expected correct action and prompt the teacher LLM to generate a reasoning trace for that action.

## Synthetic Plan Expansion

\label{sec:plan_augmentation}
The previous approach requires a simulator environment to collect actions and then
create a synthetic plan by reverse-engineering the actions.
Collecting successful trajectories that passes the ORM in Sec.~[ref] can
be time consuming since the teacher model may generate a lot of unacceptable 
trajectories. This will affect the amount of data that we can generate
both for the \executor as well as the \planner. This issue is noticeably worse
for the \planner since each successful trajectory that passes the ORM model
entails on average 8 different steps which provide 8 training data points for the
\executor, but only 1 plan. However, we can effectively address this data
imbalance, by expanding the synthetic plans.

Specifically, we expand the \planner dataset by generating similar query-plan pairs that resemble the existing data, similar to the Alpaca style query generation in \sref{sec:synthetic_trajectory_generation}.

Similar to \sref{sec:synthetic_trajectory_generation}, we initially randomly sample query-plan pairs from the synthetic \planner training data.
These examples serve as implicit constraints, guiding the language model to generate structurally consistent and semantically valid query-plan pairs while maintaining diversity. 

Using this pipeline with GPT-4o, we expanded the synthetic plan data to 10,000 additional user query-plan pairs. 
This approach demonstrated significant advantages in both efficiency and scalability, reducing data generation time to under an hour while simultaneously addressing the overfitting problem through increased data diversity. 
The resulting synthetic dataset exhibits a broad spectrum of use cases, contributing to improved model generalization (\sref{sec:planner_executor_results}).
This process is depicted in the third row of \fref{fig:data_generation} and the prompts for this are in \appref{sec:planner_annotation_prompt}.

\noindent **Targeted Plan Augmentation:**
While this large-scale data generation enhanced diversity and reduced underfitting for the \planner, it is not adaptive, and doesn't take into account what kinds of tasks are more difficult for the model in training.
A key advantage of our approach is that we have explicit control over the data generation by allowing us to analyze the model failures and selectively refine the dataset.

Motivated by previous works  around adaptive curriculum-learning, we ran our model through a held-out validation set which revealed several failure patterns in model performance.
From there, our goal was to identify training data examples that seemed relevant to the failure patterns, instances where, if the model had seen more similar examples during training, it might improve performance on these tasks.
To this end, we used an LLM to classify training data points that could be relevant to the failure nodes on each website and used them as seed data to generate 5,000 more synthetic plans.
The prompts used to do this are in \appref{sec:training_data_failure_classification_prompt} for classification and \appref{sec:synthetic_plan_generation_after_failure_analysis} for generation.
As we can see in \tref{table:performance_comparison}, this targeted plan augmentation was able to significantly improve performance.

## Results

## Experimental Setup

\begin{table*}[!t]
\vspace{3mm}
\caption{
Task success rate (SR) of \OURS on WebArena-Lite, a human-verified subset of WebArena. 
The rows represent incremental improvements to the \planner, while the columns show results for different \executor. 
For the executor, the first column is a base prompted \executor, the second column is for an \executor finetuned on WebArena-lite data, and the third column shows results when finetuned on both WebArena-lite training data and the 923 synthetically generated data from \sref{sec:synthetic_trajectory_generation}.
The first row shows the results without a \planner.
For the results in this row, the Executors were trained ReAct style, with no plans.
The second to sixth row shows reported results from WebRL  including the current SOTA on WebArena-lite.
The seventh row shows the result when using a base zero-shot \planner.
The eigth row adds finetuning with the WebArena-lite data and the ninth row adds finetuning with the additional data generated in \sref{sec:synthetic_trajectory_generation}.
The tenth and eleventh row are after finetuning with the 10,000 synthetic plans generated in \sref{sec:plan_augmentation} and with the additional 5,000 synthetic plans generated by Targeted Augmentation.
The 12th row shows the results after we introduce dynamic replanning into the architecture.
The last row shows the results after adding CoT reasoning.
Scores are averaged across all websites in the WebArena environment.}
\vspace{-1mm}
\begin{center}
\small{
\setlength{\tabcolsep}{13pt}{
\begin{tabular}{l|ccc}
\toprule
\multirow{2}{*}{**\planner Design**} & \multicolumn{3}{c}{**\executor Design**} \\
\cmidrule{2-4}
& Base & **+** Finetuning & + Synthetic Traj. \\
\midrule
\midrule
No Planner & 9.85 & 36.36 & 36.97 \\
\midrule
GPT-4-Turbo & - & - & 17.6$^*$ \\
GPT-4o & - & - & 13.9$^*$ \\
AWM + GPT-4-0613  & - & - & 35.5$^*$ \\
WebPilot + GPT-4o  & - & - & 37.2$^*$ \\
WebRL-3.1-70B  & - & - & 49.1$^*$ \\
\midrule
Base & 14.21 & 17.16 & 23.63 \\
\enspace + Finetuning & 22.42 & 16.36 & 20.60 \\
\midrule
\enspace \enspace + Synthetic Trajectories \scriptsize(\sref{sec:synthetic_trajectory_generation}) & 24.24 & 27.28 & 30.30 \\
\enspace \enspace \enspace + Plan Expansion \scriptsize(\sref{sec:plan_augmentation}) & 27.10 & 38.18 & 39.40 \\
\enspace \enspace \enspace \enspace + Targeted Augmentation \scriptsize(\sref{sec:plan_augmentation}) & 29.63 & 42.42 & 43.63 \\

\enspace \enspace \enspace \enspace \enspace + Dynamic Replanning \scriptsize(\sref{sec:replanning}) & 44.24 & 48.48 & 53.94 \\
\hc \enspace \enspace \enspace \enspace \enspace \enspace + CoT (\OURS) \scriptsize(\sref{sec:cot})  & - & - & **57.58** \\
\bottomrule
\end{tabular}
}
}
\end{center}
\label{table:performance_comparison}
\vspace{2mm}
\end{table*}

\begin{itemize}[leftmargin=3.2mm]
\item **Environment:** We run ablations on \OURS using WebArena-Lite , a benchmark containing 165 test cases across diverse websites including OpenStreetMap, Reddit, GitLab, a content management system (CMS), and OneStopShop (OSS). WebArena-Lite uses a binary success metric (1 for complete task success, 0 for failure) and provides training data while being more computationally efficient than the full WebArena  benchmark.
We also evaluate \OURS on the full WebArena dataset as well as the WebVoyager  dataset, which is a dynamic, realworld web dataset.

\item **Models:** For our primary \OURS framework, we utilize LLaMA-3.3-70B-Instruct model by fine-tuning separate instances for both the \planner and \executor components. For our dynamic replanning experiments, we use a LLaMA-3.3-70B-Instruct model fine-tuned using LoRA  (due to computational constraints). Each component is trained on our synthesized datasets as described in previous sections.
We use GPT-4o as the User Query Generator (\sref{sec:synthetic_trajectory_generation}), Plan Generator (\sref{sec:planner_annotation}) and Synthetic Plan Generator (\sref{sec:plan_augmentation}).
We use WebRL-Llama-3.1-70B  as the actor model and ORM-Llama-3.1-8B  as the filter model for filtering for successful trajectories.
For generating CoT traces \sref{sec:cot}, we used DeepSeek-R1-Distill-Llama-70B  as the teacher model.
We also applied \OURS using LLaMA-3.1-8B-Instruct and QWQ-32B  for the WebArena and WebVoyager experiments.

\item **Baselines:** We compare \OURS against several strong baselines to evaluate its effectiveness. These include zero-shot LLaMA-3.3-70B-Instruct without any fine-tuning, LLaMA-3.3-70B-Instruct fine-tuned specifically on the WebArena-Lite training set (ReAct-style prompting), and the WebRL-Llama-3.1-70B model, which is the current SOTA model on WebArena-lite. 
On Webarena-lite, we also compared against GPT-4-Turbo, GPT-4o, AWM , and WebPilot .
For the full WebArena dataset, we evaluated against NNetNav , AutoWebGLM , WebPilot, and AgentOccam .
For the WebVoyager dataset, we evaluated against NNetNav, OpenWebVoyager , Wilbur, and Agent-E .
These models were evaluated with a success rate metric, which requires complete task completion for a positive score.

\item **Hyperparameters:** The hyperparameters we used to train our \planner and \executor modules are found in \tref{tab:hyperparameters}.
For the data generation in \sref{sec:synthetic_trajectory_generation} and \sref{sec:plan_augmentation}, we use 5 seed data points to generate 10 new synthetic data points.

\end{itemize}

## Static \planner Results

\label{sec:planner_executor_results}

\cref{table:performance_comparison} shows the results of our experiments.

The columns represent a different versions of the \executor (LLaMA-3.3-70B). The first column is a base \executor, which is not finetuned. The second column has an \executor that was trained only on 1,113 WebArena-lite training data points, and the third column being an \executor trained on both the WebArena-lite training data as well as the 923 synthetically generated action trajectories from \sref{sec:synthetic_trajectory_generation}.

\noindent **No \planner.** The first row shows the results for each of these Executors when trained with the baseline ReAct prompt~ without a \planner.
As we can see, doubling the amount of action trajectory data does not significantly improve performance, showing a 0.61\% improvement from just training on the WebArena-lite data. 
We cited this as motivation in \sref{sec:synthetic_trajectory_generation} to focus on improving the \planner through plan generation.

\noindent **Base \planner.** The seventh row shows the results of enhancing each \executor with a base \planner (LLaMA-3.3-70B), which is not finetuned.
As we can see, the performance improves for the base \executor, but fails to improve over the baseline for the trained Executors.
What this can be attributed to is that since the \planner is not trained on data that is grounded to these specific websites, these plans are suboptimal and can confuse the \executor. 

\noindent **Finetuned \planner.** The eighth row shows the results of using a \planner that has been finetuned only on the 1,113 plans in the WebArena-lite training data. 
As we can see, naively finetuning the \planner did not improve performance for the finetuned \executor.
Here, we found that the \planner was overfitting to the training data and did not generalize to general plans for new, unseen tasks.

\noindent **Finetuned \planner with data expansion.** The ninth through eleventh row show the results when iteratively different synthetic data augmentation strategies.
The ninth row shows the results after augmenting the \planner with extra synthetic trajectories from \sref{sec:synthetic_trajectory_generation}.
The tenth row shows the results after using these grounded trajectories to generate 10,000 synthetic query-plan pairs from \sref{sec:plan_augmentation}, and the eleventh row shows the performance after also adding in the 5,000 targeted synthetic query-plan pairs.

From these rows, we can see that a properly trained \planner consistently improves performance across all of the different Executors. 
Even with a base \executor, adding a \planner increases success rate from 9.85\% to 29.63\%. 
This validates our core hypothesis that explicit planning helps bridge the gap between high-level user intentions and low-level actions.

The impact of generated data expansion is particularly notable. 
Each expansion of the training dataset yields performance improvements, with the most substantial gains coming from the addition of the 10,000 directly generated plans, increasing success rates by approximately 10 percentage points. 
The failure-analysis-guided examples provided a final boost of 4-5 percentage points, highlighting the value of targeted data generation. 
Interestingly, the \executor's performance scales with training data size, but shows diminishing returns after the initial 1,113 examples, suggesting that the bottleneck may lie more in plan quality than action execution.

## Dynamic Replanning Results

Despite these improvements, our detailed error analysis revealed fundamental 
limitations in the static \planner architecture. 
While the \executor performed well on concrete, deterministic tasks like navigating 
to specific pages, sorting tables, or posting comments on Reddit, it struggled with 
tasks requiring analysis of dynamic content. 
This aligns with our hypothesis in \sref{sec:replanning}, that a static \planner 
would push some complex reasoning onto the \executor when it should focus solely on 
grounding abstract plans into specific actions.
More explicit examples of this can be found in \appref{sec:replanner_examples}.

## Replanning Results

\label{sec:replanner_results}
To address the previous limitation we finetuned the \planner with additional replanning data (as discussed in \sref{sec:replanning}). The results are shown in the 12th row of \cref{table:performance_comparison}.
As we can see, the addition of this capability significantly increases the performance of the model by 10.31\% over the static \planner, achieving 53.94\% accuracy on WebArena-Lite.
Notably, this result surpasses the previous SOTA WebRL-3.1-70B on the second row by 4.84\%.
You can see some explicit examples where the \planner with dynamic planning is able to refine and improve the plan in \sref{sec:replanner_examples}, and a comprehensive breakdown of the performance by website can be found in \fref{fig:task-performance}.

Importantly, even with a Base \executor (which has not been finetuned at all), we were able to significantly improve the performance of the model by 34.39\%, achieving 44.24\% accuracy, just by providing a high-quality and dynamic plan.
This result highlights the importance of explicit planning and justifies our framework with separate \planner and \executor, demonstrating that a well-formed plan can substantially enhance performance even with an untrained \executor.

## Chain of Thought Results

\begin{table}[ht]
  \centering
  \begin{tabular}{@{}l c c@{}}
    \toprule
    Base Model & CoT & Performance (\%) \\
    \midrule
    Llama‑3.3-70B    & \xmark      & 53.94            \\
    Llama-3.1-8B     & \cmark      & 53.33            \\
    QWQ-32B                   & \cmark      & 54.88            \\
    Llama‑3.3-70B    & \cmark      & **57.58**            \\
    \bottomrule
  \end{tabular}
  \caption{Comparison of \OURS models with/without Chain‑of‑Thought. The first row shows the performance using a 70B model without the CoT data while the other rows show the performance using the CoT data.}
  \label{table:cot}
\end{table}

In the 13th row of \tref{table:performance_comparison}, it shows the result of adding CoT reasoning to the \planner and \executor. As we can see, it improves performance by 4.36\% and sets a new SOTA of 57.58\% on WebArena-lite.

In order to quantify the improvement from using CoT reasoning, we also finetuned a Llama-3.1-8B-instruct model and a QWQ-32B on the exact same data as the model in the 13th row in \tref{table:cot}.
As we can see, the 8B model on the second row performs on par with the non-CoT 70B model on the third row, which shows just how important CoT is.

## WebArena Results

\begin{table}[ht]
  \centering
  \begin{tabular}{@{}l l c@{}}
    \toprule
    Method                  & Base Model         & Acc. (\%) \\
    \midrule
    NNetNav                & Llama‑3.1‑8b       & 16.3                   \\
    AutoWebGLM              & ChatGLM3‑6B        & 18.2                   \\
    WebPilot                & GPT‑4o             & 37.2                   \\
    AgentOccam               & GPT‑4‑Turbo        & 43.1                   \\
    AgentOccam‑Judge        & GPT‑4‑Turbo        & 45.7                   \\
    \OURS                   & Llama‑70B          & 45.7                   \\
    \OURS                   & QWQ-32B            & **48.15**                  \\
    \bottomrule
  \end{tabular}
  \caption{Comparison of methods on the WebArena benchmark. As you can see, \OURS performs on-par with other prior work.}
  \label{tab:webarena}
\end{table}

We also evaluated our approach on the full WebArena dataset in \tref{tab:webarena}.
As we can see, \OURS performs better or on-par with most other prior work.

## WebVoyager Results

\begin{table}[ht]
  \centering
  \begin{tabular}{@{}l l c@{}}
    \toprule
    Technique                                                    & Base Model                                                   & Acc. (\%) \\
    \midrule
    
    NNetNav                                                       & Llama‑3.1‑8b                                           & 34.2                     \\
    OpenWebVoyager                                                & Idefics2‑8b-inst.                                        & 27.4                     \\
    WebVoyager  (text)                                       & GPT‑4‑Turbo                                                  & 44.3                     \\
    Wilbur                                                       & GPT‑4‑Turbo                                                  & 52.6                     \\
    WebVoyager                                                    & GPT‑4‑Turbo                                                  & 57.1                     \\
    \OURS                                                 & Llama‑3.1‑8b      & 58.08                    \\
    Agent‑E                                                      & GPT‑4‑Turbo                                                  & 73.1                     \\
    \OURS                                                 & QWQ‑32B      & **81.36**       \\             
    \bottomrule
  \end{tabular}
  \caption{Comparison of techniques on the WebVoyager benchmark. \OURS outperforms all open-source prior work and sets a new text-only SOTA on WebVoyager.}
  \label{tab:webvoyager}
\end{table}

Furthermore, we evalauted \OURS on the WebVoyager benchmark by finetuning a llama-3.1-8B model as well as a QWQ-32B model, which you can see in \tref{tab:webvoyager}.
Our goal was to evaluate our approach on real-world webtasks, as opposed to the simulator based tasks in WebArena.

Since WebVoyager does not have any training data, we used the text-only WebVoyager model with GPT-4o to collect 1500 synthetic trajectories (\sref{sec:synthetic_trajectory_generation}) and used QWQ-32B to annotate the plans (\sref{sec:planner_annotation}), CoT reasoning (\sref{sec:cot}) and to generate 10k synthetic plans (\sref{sec:plan_augmentation}).

Our 8B model out performs all previous open source models and our 32B model out performs all prior work and sets a new SOTA for text-only WebVoyager.

## Conclusion

It has been shown that 
separating high-level reasoning (\planner) from low-level execution (\executor), improves alignment between user queries and executable actions, enhancing task consistency and adaptability to dynamic environments.
However, a major challenge with this approach is that out-of-the-box LLMs
are not efficient at generating accurate plans, importantly for environments that are out of their pretraining distribution such as web tasks.
In this work, we introduced \OURS, a novel framework that enhances the ability of LLM agents to tackle complex, long-horizon tasks through a scalable synthetic
data generation.

A key advantage of our method is its scalability and efficiency in data generation. 
While methods like WebRL require on-policy data collection through environment interaction, our synthetic data generation pipeline can rapidly produce high-quality training examples. 
For instance, we generated 15,000 synthetic training examples in under an hour using GPT-4o, whereas collecting a similar number of trajectories through environment interaction would take days or weeks, as each trajectory requires actual execution of web actions. 
This scalability allowed us to match state-of-the-art performance with a relatively simple training procedure of supervised fine-tuning on synthetic data.

Our results demonstrate that \OURS significantly outperforms existing methods in web-based navigation tasks within the WebArena-Lite benchmark. 
Through a combination of synthetic data generation, plan expansion, and targeted failure case refinement, we showed that our framework consistently improves success rates. 
Notably, the introduction of dynamic replanning further enhanced model robustness by adapting execution strategies based on real-time observations.

By focusing solely on improving the planning component while keeping a standard WebArena-Lite style \executor, we demonstrate the potential of our approach even without sophisticated execution strategies. 
This modularity suggests that future work could further improve performance by enhancing the \executor with techniques like chain-of-thought reasoning while maintaining the benefits of our efficient planning framework.

Beyond web navigation, our modular framework holds promise for broader applications in various digital environments, which are long-horizon decision making tasks. 
Future work will explore integrating multi-modal inputs, reinforcement learning-based plan optimization, and memory-enhanced reasoning to further improve agent capabilities.

\noindent **Limitations**

One main drawback is that Action Trajectory Generation {\sref{sec:synthetic_trajectory_generation}} does depend on having a baseline model that can successfully complete the web tasks. 
The synthetic data generation pipeline introduced in \sref{sec:plan_augmentation} is able to mitigate some of these concerns with a sufficient amount of training data. 
However, for datasets that do not have any training data, such as WebVoyager, the pipeline will depend on having a base model to collect trajectories.

Furthermore, our current framework does dynamic replanning ([ref]) after every action, which can be inefficient and slow down performance.
Future work can address these concerns by having the \executor decide when it needs to replan, or by having the \planner delegate tasks to separate subagents.
