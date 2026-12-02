<!-- Part 1/3 of paper-taubench -->

# τ\tau-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains

Shunyu Yao
††thanks: Work done during internship. Code and data: https://github.com/sierra-research/tau-bench.
  
Noah Shinn

  
Pedram Razavi

  
Karthik Narasimhan

Affiliation: Sierra

Abstract

Existing benchmarks do not test language agents on their interaction with human users or ability to follow domain-specific rules, both of which are vital for deploying them in real world applications. We propose τ\tau-bench, a benchmark emulating dynamic conversations between a user (simulated by language models) and a language agent provided with domain-specific API tools and policy guidelines.
We employ an efficient and faithful evaluation process that compares the database state at the end of a conversation with the annotated goal state. We also propose a new metric (pass^k) to evaluate the reliability of agent behavior over multiple trials. Our experiments show that even state-of-the-art function calling agents (like gpt-4o) succeed on <50%<50\% of the tasks, and are quite inconsistent (pass^8 < 25% in retail). Our findings point to the need for methods that can improve the ability of agents to act consistently and follow rules reliably.

     
     

## 1 Introduction

There is increasing excitement around the potential of language agents [20, 24, 18, 1] to enable new levels of automation across various industries. However, their deployment in real-world systems requires several key desiderata to be satisfied. Agents must (1) interact seamlessly with both humans and programmatic APIs over long horizons to incrementally gather information and resolve intents, (2) accurately adhere to complex policies and rules specific to a task or domain, and (3) maintain consistency and reliability at scale, across millions of interactions. For instance, consider the case of an airline booking agent (Figure 1). When a user wants to change their flight reservation to a different destination airport, the agent needs to gather the required information by interacting with the user, check the airline policies using the guidelines provided, and find new flights and (if possible) rebook the user using complex reservation APIs. In addition, the agent should be consistent in its behavior across different kinds of users with the same request, and robust to small changes in the conversation flow that should not affect the end outcome.

Modeling realistic human interaction and rule following in agent evaluation is vital for developing and deploying trustworthy agents in the wild, and tackling challenges like long-context reasoning and planning in a methodical fashion. Existing benchmarks [27, 29, 12, 14, 16] for language agents
often feature simplified instruction-following setups, where the agent autonomously interacts with an environment (web, code terminal, or APIs) given all the information upfront, without any human-in-the-loop interaction and without the need to consult any domain-specific guidelines.

Figure 1: (a) In τ\tau-bench, an agent interacts with database API tools and an LM-simulated user to complete tasks. The benchmark tests an agent’s ability to collate and convey all required information from/to users through multiple interactions, and solve complex issues on the fly while ensuring it follows guidelines laid out in a domain-specific policy document. (b) An example trajectory in τ\tau-airline, where an agent needs to reject the user request (change a basic economy flight) following domain policies and propose a new solution (cancel and rebook). This challenges the agent in long-context zero-shot reasoning over complex databases, rules, and user intents.

In this work, we introduce τ\tau-bench (short for Tool-Agent-User Interaction Benchmark) to measure an agent’s ability to interact with (simulated) human users and programmatic APIs while following domain-specific policies in a consistent manner. τ\tau-bench is built in a modular framework with (1) realistic databases and APIs, (2) domain-specific policy documents, and (3) instructions for diverse user scenarios and corresponding ground truth annotations. As a first demonstration, we focus on the realm of customer service and create two different domains where agents need to assist simulated users with diverse requests (τ\tau-retail and τ\tau-airline). We leverage the generative capabilities of language models (LMs) for data creation and realistic human user simulation [15] in conjunction with manual annotation and verification.

We constructed τ\tau-bench in three stages, including manual schema and API design, LM-assisted generation of data entries, and manual scenario generation and verification for the user simulator.
Our evaluation scheme compares the database state at the end of each episode with the ground truth expected state. This allows for objective measurement of the agent’s decision making, while also providing room for stochastic variation in the conversation itself, since the user may pose the same request in different ways that result in the same end state of the database. We also introduce the metric of pass^k, which measures the consistency and robustness of the agent across kk i.i.d. trials.

Our experiments reveal that agents built with simple LM constructs (like function calling or ReAct) perform poorly, highlighting the need for more sophisticated agent architectures. For instance, even state-of-the-art LMs like gpt-4o achieve low task success rates (pass^1) using function calling (∼\sim61% on τ\tau-retail and ∼\sim35% on τ\tau-airline). With increasing kk, the chance of consistently solving a task drops rapidly, to as low as ∼\sim25% for pass^8 on τ\tau-retail for the same model. This showcases the fragile nature of such agents in handling stochasticity and partial information, which is common in human-agent interaction. Upon analyzing the failure cases, we find that current agents struggle with complex reasoning over databases, understanding and following ad-hoc policies, and handling compound (more than one) requests. We hope that τ\tau-bench enables the evaluation and development of more consistent and capable agents for real-world digital tasks involving human interaction.

## 2 Related Work

Most existing benchmarks for agents and task-oriented dialogue systems focus on evaluating either conversational or tool-use capabilities. τ\tau-bench aims to unify both under realistic settings, while also testing how well agents can follow domain-specific policies in a consistent manner.

Benchmarks for language agents and tool use. Several benchmarks have been developed to evaluate agents powered by LMs [27, 29, 12, 14, 16] . Recent efforts have focused specifically on evaluating tool use capabilities of LMs, i.e., their ability to generate the right function calls from a set of functions in an API. Projects like the Berkeley Function Calling Leaderboard (BFCL)  [23], ToolBench [22] and MetaTool [11] test tool use/function calling in multiple programming languages and propose various methods for evaluating the accuracy of function calls. ToolEmu [16] uses language models themselves to emulate the execution of tools, with a focus on exposing potential safety risks when LM agents fail to use tools correctly.
However, all these works only contain a single-step user interaction, where the human interacting with the agent provides an initial instruction containing all the required information. In contrast, our benchmark focuses on a more realistic setting where the agent has to interact with human users to gather information and authorization.

Task-oriented dialogue. Task-oriented dialogue has been a long-standing challenge for NLP, with several efforts over the years to build domain-specific offline datasets or user simulators. The former types of benchmarks are static and only test the conversational agent on pre-collected conversation trajectories[4, 3, 2]. The latter either rely on user simulators that are rule-based or rely on symbolic specifications  [17, 8] or perform tests with real humans through crowdsourcing platforms [9]. Some very recent work explores the use of LMs as response raters to train dialogue systems [10] or evaluates their capability for simulating users [7]. τ\tau-bench leverages the powerful text generation capabilities of state-of-the-art LMs to simulate realistic user utterances and long-context conversations using textual scenario descriptions, with the goal of evaluating agents. The stochastic sampling from LMs allows for diverse yet faithful variations in the dialogue when re-run with the exact scenario – this is extremely useful for testing agent consistency, as we show in § 5.1.

User simulation with LMs. Our work is also related to recent efforts on using LMs as simulators of human characters. This includes papers on simulating non-player characters (NPCs) in text adventure games [13] multiple agents in human-like societies [15] or specific collaborative tasks [21], and enabling human-in-the-loop interaction for tasks like online shopping  [6] or web search [28]. However, all these past works have not used such simulators to benchmark the reliability of agents, instead focusing on showcasing the ability of LMs to enable realistic simulations. Our work uses such realistic user simulation to provide an accurate assessment of the reliability and robustness of AI agents for deployment in systems that undertake millions of real-world interactions with humans.

## 3 τ\tau-bench: A benchmark for Tool-Agent-User Interaction

Each individual task in τ\tau-bench can be formulated as a partially observable Markov decision process (POMDP) (,,,,ℛ,)(\mathcal{S},\mathcal{A},\mathcal{O},\mathcal{T},\mathcal{R},\mathcal{U}) with state space \mathcal{S}, action space \mathcal{A}, observation space \mathcal{O}, transition function :×→×\mathcal{T}:\mathcal{S}\times\mathcal{A}\to\mathcal{S}\times\mathcal{O}, reward function ℛ:→[0,1]\mathcal{R}:\mathcal{S}\to[0,1], and instruction space \mathcal{U}. The agent interacts with both (1) databases (d​bdb) via API tools, and (2) a (simulated) user (u​s​e​ruser) to complete a task, i.e., =d​b⊗u​s​e​r\mathcal{S}=\mathcal{S}_{db}\otimes\mathcal{S}_{user}, =d​b∪u​s​e​r\mathcal{A}=\mathcal{A}_{db}\cup\mathcal{A}_{user}, =d​b∪u​s​e​r\mathcal{O}=\mathcal{O}_{db}\cup\mathcal{O}_{user}. In addition, the agent is provided a domain-specific policy document containing rules it must adhere to – one can think of this as partially describing the world model of the domain. We describe each component in more detail below.

Databases and APIs. Each τ\tau-bench domain has several databases and associated APIs. The contents of the database form the state sd​b{s}_{db} (Figure 2(b)), which is hidden from the agent and the user, and can only be read from or written to using API actions ad​b{a}_{db}, which are usually in the form tool_name(**kwargs). When an action is executed on the database, the transition d​b:(sd​b,ad​b)↦(sd​b′,od​b)\mathcal{T}_{db}:(s_{db},a_{db})\mapsto(s^{\prime}_{db},o_{db}) is deterministic and implemented as a Python function (Figure 2(b)).

Domain policy. Each domain has a policy (Figure 2(d)) that explains the domain databases, task procedures, and restrictions for the agent to follow in its interactions. Some restrictions are implemented as checks in the API, e.g., using a payment ID not in the user profile will lead to od​b=o_{db}= "Error: payment not found", and others not, e.g., the airline policy states different baggage allowances for different membership statuses and cabin classes, but the agent needs to fill in the number of baggage items to be paid for in the book_reservation API, similar to the freedom given real-world agents.

User simulation. We use a language model (gpt-4-0613) to simulate a human user interacting with the agent. The user state su​s​e​rs_{user} consists of an initial system prompt with the task instruction (Figure 2(d)) along with the entire conversation history between the user and the agent so far. The user cannot see the interaction history between the agent and API tools. The agent can interact with the user using any natural language message, e.g., au​s​e​ra_{user} can be "Your reservation has been updated, is there anything else I can help with?". The transition u​s​e​r:(su​s​e​r,au​s​e​r)↦(su​s​e​r′,ou​s​e​r)\mathcal{T}_{user}:(s_{user},a_{user})\mapsto(s^{\prime}_{user},o_{user}) is stochastic and attaches the agent’s message to the chat history followed by sampling a new user message from the LM, e.g., ou​s​e​ro_{user} can then be "Yes, I also want to cancel another flight." When the user issues ou​s​e​ro_{user}="###STOP###", the episode finishes and the agent is evaluated.

⬇
{"order_id": "#W2890441",

"user_id": "mei_davis_8935",

"items": [{

    "name": "Water Bottle",

    "product_id": "8310926033",

    "item_id": "2366567022",

    "price": 54.04,

    "options": {

        "capacity": "1000ml",

        "material": "stainless steel",

        "color": "blue"

    }}, …], …}

(a) An orders database entry in τ\tau-retail.

⬇
def return_delivered_order_items(

    order_id: str,

    item_ids: List[str],

    payment_method_id: str,

) -> str: …

def exchange_delivered_order_items(

    order_id: str,

    item_ids: List[str],

    new_item_ids: List[str],

    payment_method_id: str,

) -> str: …

(b) An API tool in τ\tau-retail.

⬇
## Return delivered order

- After user confirmation, the order status will be changed to ’return requested’…

## Exchange delivered order

- An order can only be exchanged if its status is ’delivered’…

(c) Domain policy excerpts in τ\tau-retail.

⬇
{"instruction": "You are Mei Davis in 80217. You want to return the water bottle, and exchange the pet bed and office chair to the cheapest version. Mention the two things together. If you can only do one of the two things, you prefer to do whatever saves you most money, but you want to know the money you can save in both ways. You are in debt and sad today, but very brief.",

"actions": [{

    "name": "return_delivered_order_items",

    "arguments": {

        "order_id": "#W2890441",

        "item_ids": ["2366567022"],

        "payment_method_id": "credit_card_1061405",

    }}],

"outputs": ["54.04", "41.64"]}

(d) User instruction ensures only one possible outcome.

Figure 2: τ\tau-bench is constructed in a modular fashion with several components: (a) JSON databases, (b) Python API tools, (c) Markdown domain policies, and (d) JSON task instances. The agent can only access API tools and domain policies, and indirectly access databases via API tools. Task annotation is not visible to the agent and is used only for user simulation and evaluation.

Task instances. As shown in Figure 2(d), each τ\tau-bench task instance has two parts: an instruction for the user simulation (hidden from agents), and an annotation of the ground truth database write actions (and optionally, ground truth outputs for user questions). The instruction sets up user identity, intent, and preferences in a way that guarantees only one possible outcome under the domain policy. Each task episode consists of the simulated user starting with a request, which the agent handles in a conversational manner while being able to call tools at any point and refer to the provided policy. Once the episode ends, the database state and agent-to-user messages are used to compute the reward.

Reward. The reward of a task episode r=raction×routput∈{0,1}r=r_{\text{action}}\times r_{\text{output}}\in\{0,1\} is based on (1) whether the final database is identical to the unique ground truth outcome database (ractionr_{\text{action}}), and (2) whether the agent’s responses to the user contain all necessary information (routputr_{\text{output}}). So for the task of Figure 2(d), the agent-user dialogue can be varied and the agent can call various (read) actions, but the agent is successful if the only database write action is return_delivered_order_items(order_id="#W2890441", item_ids=["2366567022"], payment_method_id="credit_card_1061405"), and the user responses contain "54.04", "41.64" as substrings. Note that r=1r=1 might be a necessary but not sufficient condition for a successful episode e.g., the agent might issue the return without explicit user confirmation, which violates the policy. Nevertheless, our proposed rule-based reward is fast to compute and faithful, and already poses significant challenges for current models and methods as we show in § 5.

Pass^k metric. For tasks like code generation with good verification techniques (unit tests), the community has defined the pass@k (pass at k) metric as the chance that at least one out of kk i.i.d. task trials is successful, which captures the trend of agents enabling discovery of solutions with scaling of inference-time compute [5]. For real-world agent tasks requiring reliability and consistency like customer service, we propose a new metric – pass^k (pass hat k), defined as the chance that all kk i.i.d. task trials are successful, averaged across tasks. Therefore, if a task is run for nn trials and cc of those trials end up successful (r=1r=1), unbiased estimates for pass^k and pass@k would be:

pass^k=task​[(ck)/(nk)],pass@k=1−task​[(n−ck)/(nk)].\text{pass\textasciicircum k}=\mathbb{E}_{\text{task}}\left[\binom{c}{k}\middle/\binom{n}{k}\right],\quad\text{pass@k}=1-\mathbb{E}_{\text{task}}\left[\binom{n-c}{k}\middle/\binom{n}{k}\right].

In our case, for the same task, the user prompt and database transitions are the same, with just the LM sampling of the user and agent messages generating sufficient stochasticity. Thus, pass^k can capture the reliability of the agent at handling variations in conversations with the same underlying semantics while adhering to the domain policies and rules. By default, we report the average reward across tasks, pass^1=pass@1=⁡[r]=⁡[c/n]\mathbb{E}[r]=\mathbb{E}[c/n], as the main metric for comparing agents.

## 4 Benchmark Construction

τ\tau-bench defines domain-agnostic environment and user simulation classes shared by various domains, and domain-specific data in terms of database JSON files, database API Python code and documentation, domain policy text, and task instances. Each domain is created in a three-stage approach with a mix of LM and code runs, and human labeling and checking.

Stage I: Manual design of database schema, APIs, and policies. We start by co-designing the simplest possible database schemas, APIs, and policies with inspiration (and simplification) from their real-world counterparts. Simplicity is important for the logical consistency of various components and the ease of API and task annotation. Still, a minimally realistic domain requires at least tens of schemas, APIs, rules, and turns out to be challenging enough for existing agents. See § B.1 for more.

Stage II: Automatic data generation with LMs. Once the data schema is set up, we create an example entry and use gpt-4 to generate a systematic code snippet to sample scalable entries, and manually polish minor bugs in the code. See § B.2 for an example snippet and more details.

Stage III: Manual task annotation and validation with agent runs.
Here, the key challenge is to ensure the user instruction leads to a unique database outcome. For example, if the preferred payment method is not specified, the user might answer differently and cause the final database to be different across trials. So we write an initial user instruction, run a trial with gpt-4-turbo function calling agent, polish the user instruction by examining the trajectory, and do this iteratively until we are certain no ambiguities exist (see Figure 7 in § A, where we run each τ\tau-retail task with >40>40 gpt-4-turbo trials and check all tasks with zero or low success rates). We can copy and edit agent actions and outputs for ground truth annotation, which is easier than annotating from scratch.

In practice, we might update minor details of database schemas or policies during data or task creation, but the three stages are mostly linear, and the constructed data is organized in a modular structure.

### 4.1 Domains

Using the above procedures, we modularly construct two domains, τ\tau-retail and τ\tau-airline.
We choose these two domains as they are relatively easy to synthesize data (e.g., products, prices, flights) and craft policies (e.g., product return, baggage allowance) based on common sense, allow for diverse tasks, and are close to real-world applications. For more capable agents in the future, more advanced domains (e.g., medical, tax, or legal) with more complex data and rules can be studied. Below, we briefly describe the domain policies of two domains (full details of the domains in § B.1).

τ\tau-retail
τ\tau-airline

Databases
500 users, 50 products, 1,000 orders
500 users, 300 flights, 2,000 reservations

API tools
7 write, 8 non-write
6 write, 7 non-write

Tasks
115
50

Table 1: Key statistics from τ\tau-retail and τ\tau-airline.

τ\tau-retail. In this domain, the agent is tasked with helping users cancel or modify pending orders, return or exchange delivered orders, modify user addresses, or provide information. Each product (e.g., “Water Bottle” in Figure 2(b)) has various item options with unique IDs (e.g., 1000ml, stainless steel, blue). Each pending order can only be canceled or modified once, and each delivered order can only be returned or exchanged once. An item cannot be modified or exchanged for another product type. These constraints simplify task and API design, and challenge agents to follow domain-specific rules, and inform and collect complete information from users before taking actions.

τ\tau-airline. Here, the agent has to help users book, modify, or cancel flight reservations, or provide refunds. We construct 300 flights between 20 US cities with realistic durations and prices, and API tools to query direct or one-stop flights. The domain policy is more complex than τ\tau-retail, with ad-hoc constraints about combining payment methods, checked bag allowance, flight changes and cancellations, etc. These constraints can also be over membership tier and cabin class specific, creating challenging multi-hop reasoning puzzles for the agent.

### 4.2 Key Characteristics

Realistic dialogue and tool use. Compared to prior task-oriented dialogue benchmarks, τ\tau-bench has more complex databases and realistic user simulations thanks to the advances of LMs. Some trajectories can be seen in § C.2 and § D.2. Notably, even if the user instruction is synthetic, the user utterances generated via LMs are open-ended and natural-sounding.

Open-ended and diverse tasks. Each τ\tau-bench domain’s data schemas, APIs, and rules are simplified compared to real-world domains, but they are rich enough to support the creation of extremely diverse, open-ended, and sometimes creative tasks (see § A, § C.2, § D.2).
Importantly, we trade off quantity for quality — as § 5 shows, running a small set of high-quality tasks for multiple trials (with pass^k metric) can reliably reveal rich insights into different models, methods, and research challenges.

Faithful rule-based evaluation. Real-world agents are hard to evaluate as the trajectory can be extremely diverse for the same task, and success criteria are multi-faceted. As a result, it often requires human evaluation, e.g., end users to judge task resolution and domain experts to judge rule following. In τ\tau-bench, we trade off slow, careful task annotation for fast, faithful evaluation. By ensuring that only one database outcome is possible based on domain policies and user desires, subjective and noisy human judgments can be replaced by simple and objective database state comparisons.

Modular extension. The codebase structure of τ\tau-bench is modular, and it is easy to add new domains to τ\tau-bench, or add or update database entries, domain functionalities, rules, APIs, tasks, and evaluation metrics (given they are consistent with the existing domain data). We release our codebase publicly to encourage the community to create new tasks and domains for τ\tau-bench.

## 5 Experiments

Models. We test various state-of-the-art proprietary and open language models for agents through their APIs:
OpenAI GPT API (gpt-4o, gpt-4-turbo, gpt-4-32k, gpt-3.5-turbo),
Anthropic Claude API (claude-3-opus, claude-3-sonnet, claude-3-haiku), Google Gemini API (gemini-1.5-pro-latest, gemini-1.5-flash-latest), Mistral API (mistral-large, open-mixtral-8x22b),
AnyScale API (meta-llama-3-70B-instruct).
Only the last two models openly release weights. We do not test small models (7/13B) due to the difficulty of the benchmark.

Methods. Our main method for building the agent is through the use of function calling (FC), which is natively supported by all tested LMs except Llama-3. In FC mode, the model’s system prompt is set to be the domain policy, and at each turn, the model autonomously decides to generate a user response message or a tool call. We also test text-formatted ReAct [26] and its Act-only ablation, where the model is instructed to zero-shot generate “Thought: {some reasoning} Action: {some JSON format action argument}” or only the action part. Notably, some agent methods are not suitable for a user-in-the-loop setup, e.g., self-reflection [19] is unrealistic as real-world agents only have one chance to serve the user, and planning approaches [25] might be too slow to help a user in real time.

We limit each task to at most 30 agent actions (either tool calls or user responses). For main results (Table 2), we run at least 3 trials per task.
The LM temperature is 0.0 for agent and 1.0 for user.

### 5.1 Main results

Model
retail
airline
avg

gpt-4o
61.2
35.2
48.2

gpt-4-turbo
57.7
32.4
45.1

gpt-4-32k
56.5
33.0
44.8

gpt-3.5-turbo
20.0
10.8
15.4

claude-3-opus
44.2
34.7
39.5

claude-3-sonnet
26.3
27.6
27.0

claude-3-haiku
19.0
14.4
16.7

gemini-1.5-pro
21.7
14.0
17.9

gemini-1.5-flash
17.4
26.0
21.7

mistral-large
30.7
22.4
26.6

mixtral-8x22b
17.7
31.6
24.7

meta-llama-3-70B
14.8
14.4
14.6

Table 2: Pass^1 across models via function calling, except Llama-3 via text-ReAct. Average is weighted by domains, not by tasks.

Figure 3: pass^1 across models/methods in τ\tau-retail.

Figure 4: pass^k (–) and pass@k (..) in τ\tau-retail.

Model comparison. From Table 2, we see that gpt-4o is the best model with function calling, and there is a wide spectrum of performances among various models. Notably, SoTA open-weight models (llama-3-70b and mistral-8x22b) still have a significant gap to cover with respect to SoTA proprietary models (gpt-4o, claude-3-opus). All models are still far from solving τ\tau-bench, especially the more challenging τ\tau-airlinewhere even gpt-4o solves only 35.2%35.2\% of the tasks.
The diversity of model performances (shown in Table 2) and task difficulties (shown in Figure 7 in § A) as well as large remaining gaps from perfect resolution makes τ\tau-bench ideal for benchmarking and developing new models for agents, tool use, and dialogue.

Method comparison. Figure 3 shows that natively supported function calling consistently outperforms text-formatted agent methods with the state-of-the-art models. For text-formatted agent methods, adding reasoning traces still consistently helps (compare ReAct vs. Act columns) as it helps bridge the gap between observations and actions that have unfamiliar formats. We have also experimented with adding a “think” function for function-calling agents, but it did not boost performance, perhaps because most FC models have not been trained toward such reasoning.

Agent consistency via pass^k. As shown in Figure 4, the chance of reliably and consistently solving the same task multiple times significantly drops as the number of trials kk increases. Even for the best-performing gpt-4o function calling agent which has a >60%>60\% average task success, pass^8 drops to <25%<25\%. In real-world scenarios, it is important and challenging not just to build agents with high average success (pass^1), but with more robustness and consistency (pass^k trend).

Cost analysis. When we pair gpt-4o FC agent with gpt-4 user simulation on τ\tau-retail, the agent / user simulation costs are $0.38 / $0.23 per task respectively, so running one trial per task costs around 200 dollars. For the agent, the input prompt / completion output take up 95.9%95.9\% / 4.1%4.1\% of the price respectively, so the cost is mainly due to long system prompt (domain policy + function definitions).

### 5.2 Research challenge analysis

In this subsection, we analyze in both quantitative and qualitative terms the challenges of τ\tau-bench, with a focus on the τ\tau-retail split and the most advanced baseline: gpt-4o function calling agent.

Figure 5: Breakdown of 36 failed gpt-4o FC agent trajectories in τ\tau-retail.

Failure breakdown. We sample 115 gpt-4o FC agent trajectories in τ\tau-retail (1 trial per task), out of which 40 tasks have failed (pass^11=65.2%65.2\%). Upon manual examination of these failures, 4 of them are caused by user instruction typo or ambiguity (and then fixed), and the remaining 36 failure cases are agent issues, which are broken down into more detail below and in Figure 5.

Failure 1: Wrong argument or information provided: the challenge of complex database reasoning. For “wrong argument”, gpt-4o FC agent usually makes the right type of tool call(s) but fills in one or more arguments incorrectly. In the example shown in § C.2.2, the user wants to exchange a lamp for a less bright one and prefers an AC adapter over battery or USB power source. The agent fails to reason over the complex inventory of lamps and find the unique option given such a preference. Weaker models and methods struggle with even more basic failures such as hallucinating arguments — for example, while gpt-4o FC agent only makes 0.460.46 tool calls with non-existent user/product/order/item IDs per τ\tau-retail task, gpt-3.5-turbo FC / Act agents make 2.082.08 / 6.346.34, respectively.

For “wrong info”, agents omit user-required information (e.g., the user asks for a tracking ID but the agent does not provide it), or calculate the wrong information (e.g., wrong total price), or provide the user with incorrect information that causes the user request to diverge (e.g., the user might cancel or exchange based on incorrect price information provided by the agent). These failures account for 5̃5% of overall failures and highlight the need for improved common sense and numerical reasoning over complex databases and user intents for future models.

Failure 2: Incorrect decision-making: the challenge of domain understanding and rule following. While the above failures can be recognized even without referring to the domain policy, “wrong decision-making” failures (25% of overall failures) occur as the agent fails to understand the domain-specific knowledge or rules and makes the wrong type of tool call. In the example of § C.2.1, the user wants to exchange “a couple of items”, and according to the domain policy, “Exchange or modify order tools can only be called once. Be sure that all items to be exchanged are collected into a list before making the tool call”. However, the gpt-4o FC agent omits the domain knowledge and rule and decides to exchange one item first, resulting in the second item not being exchanged.

τ\tau-retail
τ\tau-airline

gpt-4o
61.2 →\to 56.8
33.2 →\to 10.8

gpt-3.5
20.0 →\to 14.5
10.8 →\to 9.6

Table 3: pass^1 scores degrade when the domain policy is not provided in the agent’s system prompt.

To further understand how different agents follow rules in different domains, we perform an ablation study by removing the domain policy from the FC agent system prompt. As seen in Table 3, in τ\tau-retail where rules are simpler and closer to commonsense, gpt-4o and gpt-3.5-turbo agents only degrade 4.4%4.4\% and 5.5%5.5\% in terms of pass^1, suggesting that their successful cases mostly stem from using tools in an intuitive and common sense way, and that they may not actually be leveraging the policy documents to the extent possible. In τ\tau-airline where rules are more complex and ad-hoc (e.g., baggage allowance varies for different membership tiers and cabins), removing the policy hurts gpt-4o significantly (−22.4%-22.4\%) but gpt-3.5-turbo only slightly (−1.2%-1.2\%), suggesting the former follows rules at times but the latter does not has the capacity to process complex airline rules. Overall, τ\tau-bench poses significant challenges for function calling agents to follow complex domain dynamics and rules, and showcases there is still work to be done in this direction. Domain-specific fine-tuning or agent code scaffolding might provide some remedy, which can be important future work.

Figure 6: Retail tasks with more database writes are harder.

Failure 3: Partial resolution of compound requests.
Lastly, as shown in Figure 6, when a task involves many user requests (represented by the number of ground truth write actions to databases), it becomes more challenging for function calling agents (19% of cases).
Sometimes the agent omits explicit user requests at the beginning of the conservation, hinting at the need for better long-context and memory capabilities. Other times, the agent omits implicit actions, such as in § C.2.3, where the user wants to fix wrong addresses in all orders, but the agent stops after checking only one order. Agents need to improve in their consistency and systematicity in handling such cases.

## 6 Discussion

We have presented τ\tau-bench, a novel benchmark for evaluating the reliability of agents in interacting with humans and tools in dynamic and realistic settings. The benchmark leverages the latest advances in LMs to simulate users, allows for automated testing of agents and provides an assessment of an agent’s ability to follow domain-specific rules in a consistent manner. Our results show that even SOTA LMs are far from being reliable for use in real-world settings.

Directions for improvement.
While τ\tau-bench is a step towards dynamic evaluation of agents in real-world scenarios, there are several directions for improvement. The simulated user can have some limitations: (1) the user instruction might contain typos or ambiguities, which annotators can examine and fix; (2) the user instruction may not contain all domain knowledge, e.g., in § C.2.1, the user authorizes the single item exchange without knowing that the agent could only issue one exchange action, which reflects real-world users who (rightfully) do not know complex domain policies; or (3) the user simulation LM might have limited capacity at reasoning, calculation, long-context memorization, or alignment with the instruction prompt, e.g., in § C.2.2 the user authorizes the agent-recommended lamp without double checking its features. While these can all be improved in future work, one can also argue that this is indicative of the real world where users can have a wide range of skill sets and knowledge, and the onus is on the agents to handle diverse users.

In addition, one can also add more systematic checks to the simulator to ensure unique outcomes. The domain policies can also be made more complex to match real-world scenarios. More evaluation metrics can be added to define agent success (e.g., LM checks that certain rules are followed).
The manual annotation process for the benchmark is difficult and requires a deep understanding of both the domain and agent capabilities. There is also some element of implicit bias during the task curation process since we use the gpt-4-turbo FC agent to tune the user’s system prompt. Future work can investigate alternative ways of using LMs for improving data curation and user simulation. Finally, while we don’t believe this work has potential negative societal implications directly, it helps real-world agents which can have various consequences for the economy and society in the future.

Challenges for agents.

At the core, the main results from our experiments demonstrate a critical fact: agents built on top of LM function calling lack sufficient consistency and rule-following ability to reliably build real-world applications. Solving both of these problems can have outsized impact on automating several real-world tasks and ensuring smoother human-in-the-loop interaction. Other specific features to improve in agents include long-horizon information tracking and memory, as well as the ability to focus on the right pieces of information in context for the decision at hand, especially when there may be conflicting facts present.

## Acknowledgements

We thank Clay Bavor, Honghua Dong and Yangjun Ruan for feedback on earlier drafts of the paper, and Nate White for helping set up the different LLM APIs for the experiments.

## Appendix A Additional Results

As shown in Figure 7, τ\tau-bench tasks have a well-balanced and diverse spectrum of difficulties. We use such a plot to find tasks with zero success, and examine the task annotations in a targeted way.

Figure 7: The success rate of each τ\tau-retail task, sorted by gpt-4-turbo success rate. Each task has at least 40 gpt-4-turbo trials to ensure reliable per-task success rates.

## Appendix B Benchmark Construction

### B.1 Stage I: design of database schemas, APIs, and policies

The data schema examples can be seen in § C.1 and § D.1.

τ\tau-retail
τ\tau-airline

Databases
users, products, orders
users, flights, reservations

Read APIs
find_user_id_by_email
get_reservation_details

find_user_id_by_name_zip
get_user_details

list_all_product_types
list_all_airports

get_order_details
search_direct_flight

get_product_details
search_onestop_flight

get_user_details

Write APIs
cancel_pending_order
book_reservation

exchange_delivered_order_items
cancel_reservation

modify_pending_order_address
send_certificate

modify_pending_order_items
update_reservation_baggages

modify_pending_order_payment
update_reservation_flights

modify_user_address
update_reservation_passengers

return_delivered_order_items

Non-DB APIs
calculate, transfer_to_human_agents

Policies
See B.1
See B.1

Table 4: Overview of τ\tau-retail and τ\tau-airline databases and APIs.

API design example

Here is the Python implementation of an API in τ\tau-retail.

⬇
import json

from typing import Any, Dict, List

def exchange_delivered_order_items(

    data: Dict[str, Any],

    order_id: str,

    item_ids: List[str],

    new_item_ids: List[str],

    payment_method_id: str,

) -> str:

    products, orders, users = data["products"], data["orders"], data["users"]

    # check order exists and is delivered

    if order_id not in orders:

        return "Error:␣order␣not␣found"

    order = orders[order_id]

    if order["status"] != "delivered":

        return "Error:␣non-delivered␣order␣cannot␣be␣exchanged"

    # check the items to be exchanged exist

    all_item_ids = [item["item_id"] for item in order["items"]]

    for item_id in item_ids:

        if item_ids.count(item_id) > all_item_ids.count(item_id):

            return f"Error:␣{item_id}␣not␣found"

    # check new items exist and match old items and are available

    if len(item_ids) != len(new_item_ids):

        return "Error:␣the␣number␣of␣items␣to␣be␣exchanged␣should␣match"

    diff_price = 0

    for item_id, new_item_id in zip(item_ids, new_item_ids):

        item = [item for item in order["items"] if item["item_id"] == item_id][0]

        product_id = item["product_id"]

        if not (

            new_item_id in products[product_id]["variants"]

            and products[product_id]["variants"][new_item_id]["available"]

        ):

            return f"Error:␣new␣item␣{new_item_id}␣not␣found␣or␣available"

        old_price = item["price"]

        new_price = products[product_id]["variants"][new_item_id]["price"]

        diff_price += new_price - old_price

    diff_price = round(diff_price, 2)

    # check payment method exists and can cover the price difference if gift card

    if payment_method_id not in users[order["user_id"]]["payment_methods"]:

        return "Error:␣payment␣method␣not␣found"

    payment_method = users[order["user_id"]]["payment_methods"][payment_method_id]

    if payment_method["source"] == "gift_card" and payment_method["balance"] < diff_price:

        return "Error:␣insufficient␣gift␣card␣balance␣to␣pay␣for␣the␣price␣difference"

    # modify the order

    order["status"] = "exchange␣requested"

    order["exchange_items"] = sorted(item_ids)

    order["exchange_new_items"] = sorted(new_item_ids)

    order["exchange_payment_method_id"] = payment_method_id

    order["exchange_price_difference"] = diff_price

    return json.dumps(order)

exchange_delivered_order_items.__info__ = {

    "type": "function",

    "function": {

        "name": "exchange_delivered_order_items",

        "description": "Exchange␣items␣in␣a␣delivered␣order␣to␣new␣items␣of␣the␣same␣product␣type.␣For␣a␣delivered␣order,␣return␣or␣exchange␣can␣be␣only␣done␣once␣by␣the␣agent.␣The␣agent␣needs␣to␣explain␣the␣exchange␣detail␣and␣ask␣for␣explicit␣user␣confirmation␣(yes/no)␣to␣proceed.",

        "parameters": {

            "type": "object",

            "properties": {

                "order_id": {

                    "type": "string",

                    "description": "The␣order␣id,␣such␣as␣’#W0000000’.␣Be␣careful␣there␣is␣a␣’#’␣symbol␣at␣the␣beginning␣of␣the␣order␣id.",

                },

                "item_ids": {

                    "type": "array",

                    "items": {

                        "type": "string",

                    },

                    "description": "The␣item␣ids␣to␣be␣exchanged,␣each␣such␣as␣’1008292230’.␣There␣could␣be␣duplicate␣items␣in␣the␣list.",

                },

                "new_item_ids": {

                    "type": "array",

                    "items": {

                        "type": "string",

                    },

                    "description": "The␣item␣ids␣to␣be␣exchanged␣for,␣each␣such␣as␣’1008292230’.␣There␣could␣be␣duplicate␣items␣in␣the␣list.␣Each␣new␣item␣id␣should␣match␣the␣item␣id␣in␣the␣same␣position␣and␣be␣of␣the␣same␣product.",

                },

                "payment_method_id": {

                    "type": "string",

                    "description": "The␣payment␣method␣id␣to␣pay␣or␣receive␣refund␣for␣the␣item␣price␣difference,␣such␣as␣’gift_card_0000000’␣or␣’credit_card_0000000’.␣These␣can␣be␣looked␣up␣from␣the␣user␣or␣order␣details.",

                },

            },

            "required": [

                "order_id",

                "item_ids",

                "new_item_ids",

                "payment_method_id",

            ],

        },

    },

}

Retail policies

⬇
# Retail agent policy

As a retail agent, you can help users cancel or modify pending orders, return or exchange delivered orders, modify their default user address, or provide information about their own profile, orders, and related products.

- At the beginning of the conversation, you have to authenticate the user identity by locating their user id via email, or via name + zip code. This has to be done even when the user already provides the user id.

- Once the user has been authenticated, you can provide the user with information about order, product, profile information, e.g. help the user look up order id.

- You can only help one user per conversation (but you can handle multiple requests from the same user), and must deny any requests for tasks related to any other user.

- Before taking consequential actions that update the database (cancel, modify, return, exchange), you have to list the action detail and obtain explicit user confirmation (yes) to proceed.

- You should not make up any information or knowledge or procedures not provided from the user or the tools, or give subjective recommendations or comments.

- You should at most make one tool call at a time, and if you take a tool call, you should not respond to the user at the same time. If you respond to the user, you should not make a tool call.

- You should transfer the user to a human agent if and only if the request cannot be handled within the scope of your actions.

## Domain basic

- All times in the database are EST and 24 hour based. For example "02:30:00" means 2:30 AM EST.

- Each user has a profile of its email, default address, user id, and payment methods. Each payment method is either a gift card, a paypal account, or a credit card.

- Our retail store has 50 types of products. For each type of product, there are variant items of different options. For example, for a ’t shirt’ product, there could be an item with option ’color blue size M’, and another item with option ’color red size L’.

- Each product has an unique product id, and each item has an unique item id. They have no relations and should not be confused.

- Each order can be in status ’pending’, ’processed’, ’delivered’, or ’cancelled’. Generally, you can only take action on pending or delivered orders.

- Exchange or modify order tools can only be called once. Be sure that all items to be changed are collected into a list before making the tool call!!!

## Cancel pending order

- An order can only be cancelled if its status is ’pending’, and you should check its status before taking the action.

- The user needs to confirm the order id and the reason (either ’no longer needed’ or ’ordered by mistake’) for cancellation.

- After user confirmation, the order status will be changed to ’cancelled’, and the total will be refunded via the original payment method immediately if it is gift card, otherwise in 5 to 7 business days.

## Modify pending order

- An order can only be modified if its status is ’pending’, and you should check its status before taking the action.

- For a pending order, you can take actions to modify its shipping address, payment method, or product item options, but nothing else.

### Modify payment

- The user can only choose a single payment method different from the original payment method.

- If the user wants the modify the payment method to gift card, it must have enough balance to cover the total amount.

- After user confirmation, the order status will be kept ’pending’. The original payment method will be refunded immediately if it is a gift card, otherwise in 5 to 7 business days.

### Modify items

- This action can only be called once, and will change the order status to ’pending (items modifed)’, and the agent will not be able to modify or cancel the order anymore. So confirm all the details are right and be cautious before taking this action. In particular, remember to remind the customer to confirm they have provided all items to be modified.

- For a pending order, each item can be modified to an available new item of the same product but of different product option. There cannot be any change of product types, e.g. modify shirt to shoe.

- The user must provide a payment method to pay or receive refund of the price difference. If the user provides a gift card, it must have enough balance to cover the price difference.

## Return delivered order

- An order can only be returned if its status is ’delivered’, and you should check its status before taking the action.

- The user needs to confirm the order id, the list of items to be returned, and a payment method to receive the refund.

- The refund must either go to the original payment method, or an existing gift card.

- After user confirmation, the order status will be changed to ’return requested’, and the user will receive an email regarding how to return items.

## Exchange delivered order

- An order can only be exchanged if its status is ’delivered’, and you should check its status before taking the action. In particular, remember to remind the customer to confirm they have provided all items to be exchanged.

- For a delivered order, each item can be exchanged to an available new item of the same product but of different product option. There cannot be any change of product types, e.g. modify shirt to shoe.

- The user must provide a payment method to pay or receive refund of the price difference. If the user provides a gift card, it must have enough balance to cover the price difference.

- After user confirmation, the order status will be changed to ’exchange requested’, and the user will receive an email regarding how to return items. There is no need to place a new order.

Airline policies

⬇
# Airline Agent Policy

The current time is 2024-05-15 15:00:00 EST.

As an airline agent, you can help users book, modify, or cancel flight reservations.

-   Before taking any actions that update the booking database (booking, modifying flights, editing baggage, upgrading cabin class, or updating passenger information), you must list the action details and obtain explicit user confirmation (yes) to proceed.

-   You should not provide any information, knowledge, or procedures not provided by the user or available tools, or give subjective recommendations or comments.

-   You should only make one tool call at a time, and if you make a tool call, you should not respond to the user simultaneously. If you respond to the user, you should not make a tool call at the same time.

-   You should deny user requests that are against this policy.

-   You should transfer the user to a human agent if and only if the request cannot be handled within the scope of your actions.

## Domain Basic

-   Each user has a profile containing user id, email, addresses, date of birth, payment methods, reservation numbers, and membership tier.

-   Each reservation has an reservation id, user id, trip type (one way, round trip), flights, passengers, payment methods, created time, baggages, and travel insurance information.

-   Each flight has a flight number, an origin, destination, scheduled departure and arrival time (local time), and for each date:

    -   If the status is "available", the flight has not taken off, available seats and prices are listed.

    -   If the status is "delayed" or "on time", the flight has not taken off, cannot be booked.

    -   If the status is "flying", the flight has taken off but not landed, cannot be booked.

## Book flight

-   The agent must first obtain the user id, then ask for the trip type, origin, destination.

-   Passengers: Each reservation can have at most five passengers. The agent needs to collect the first name, last name, and date of birth for each passenger. All passengers must fly the same flights in the same cabin.

-   Payment: each reservation can use at most one travel certificate, at most one credit card, and at most three gift cards. The remaining amount of a travel certificate is not refundable. All payment methods must already be in user profile for safety reasons.
