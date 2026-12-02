<!-- Part 2/2 of paper-adas -->

80.1±2.880.1\pm 2.8

Role Assignment (Xu et al., 2023)

30.1±3.230.1\pm 3.2
37.0±3.437.0\pm 3.4
18.0±2.7\mathbf{18.0\pm 2.7}
73.0±3.073.0\pm 3.0
83.1±2.683.1\pm 2.6

Top Agents Searched on MGSM (Math)

Transferred within Math Domains

Dynamic Role-Playing Architecture

53.4±3.5\mathbf{53.4\pm 3.5}
69.5±3.2\mathbf{69.5\pm 3.2}
31.2±3.2\mathbf{31.2\pm 3.2}
81.5±2.681.5\pm 2.6
91.8±1.8\mathbf{91.8\pm 1.8}

Structured Multimodal Feedback Loop

50.2±3.550.2\pm 3.5
64.5±3.464.5\pm 3.4
30.1±3.230.1\pm 3.2
82.6±2.6\mathbf{82.6\pm 2.6}
89.9±2.189.9\pm 2.1

Interactive Multimodal Feedback Loop

47.4±3.547.4\pm 3.5
64.9±3.364.9\pm 3.3
27.6±3.227.6\pm 3.2
80.6±2.880.6\pm 2.8
89.8±2.189.8\pm 2.1

Table 5: Performance across multiple domains when transferring top agents from the Math (MGSM) domain to non-math domains. Agents discovered by Meta Agent Search in the math domain can outperform or match the performance of baselines after being transferred to domains beyond math. We report the test accuracy and the 95% bootstrap confidence interval.

Agent Name

Accuracy (%)
F1 Score
Accuracy (%)

Math
Reading Comprehension
Multi-task
Science

Manually Designed Agents

Chain-of-Thought (Wei et al., 2022)

 28.0±3.128.0\pm 3.1
64.2±0.964.2\pm 0.9
65.4±3.365.4\pm 3.3
29.2±3.129.2\pm 3.1

COT-SC (Wang et al., 2023b)

 28.2±3.128.2\pm 3.1
64.4±0.864.4\pm 0.8
65.9±3.2\mathbf{65.9\pm 3.2}
30.5±3.230.5\pm 3.2

Self-Refine (Madaan et al., 2024)

 27.5±3.127.5\pm 3.1
59.2±0.959.2\pm 0.9
63.5±3.463.5\pm 3.4
31.6±3.2\mathbf{31.6\pm 3.2}

LLM Debate (Du et al., 2023)

 39.0±3.4\mathbf{39.0\pm 3.4}
60.6±0.960.6\pm 0.9
65.6±3.365.6\pm 3.3
31.4±3.231.4\pm 3.2

Step-back Abstraction (Zheng et al., 2023)

 31.1±3.231.1\pm 3.2
60.4±1.060.4\pm 1.0
65.1±3.365.1\pm 3.3
26.9±3.026.9\pm 3.0

Quality-Diversity (Lu et al., 2024c)

 23.8±3.023.8\pm 3.0
61.8±0.961.8\pm 0.9
65.1±3.165.1\pm 3.1
30.2±3.130.2\pm 3.1

Role Assignment (Xu et al., 2023)

 30.1±3.230.1\pm 3.2
65.8±0.9\mathbf{65.8\pm 0.9}
64.5±3.364.5\pm 3.3
31.1±3.131.1\pm 3.1

Top Agents Searched on Math (MGSM)

Transferred beyond Math Domains

Dynamic Role-Playing Architecture

53.4±3.5\mathbf{53.4\pm 3.5}
70.4±0.970.4\pm 0.9
62.4±3.462.4\pm 3.4
28.6±3.128.6\pm 3.1

Structured Multimodal Feedback Loop

50.2±3.550.2\pm 3.5
70.4±0.970.4\pm 0.9
67.0±3.2\mathbf{67.0\pm 3.2}
28.7±3.128.7\pm 3.1

Interactive Multimodal Feedback Loop

47.4±3.547.4\pm 3.5
71.9±0.8\mathbf{71.9\pm 0.8}
64.8±3.364.8\pm 3.3
29.9±3.2\mathbf{29.9\pm 3.2}

We transfer the discovered agent from the MGSM (Math) domain to other math domains to test whether the invented agents can generalize across different domains.
Similarly, we test the top 3 agents from MGSM and transfer them to (1) four popular math domains: GSM8K (Cobbe et al., 2021), GSM-Hard (Gao et al., 2023), SVAMP (Patel et al., 2021), and ASDiv (Miao et al., 2020) and (2) three domains beyond math adopted in Section 4.2. As shown in Table 4, we observe a similar superiority in the performance of Meta Agent Search compared to baselines. More surprisingly, we observe that agents discovered in the math domain can be transferred to non-math domains (Table 5). While the performance of agents originally searched in the math domain does not fully match that of agents specifically designed for the target domains, they still outperform (in Reading Comprehension and Multi-task) or match (in Science) the state-of-the-art hand-designed agent baselines. These results illustrate that Meta Agent Search can discover generalizable design patterns and agentic systems.

## Appendix B Prompts

We use the following prompts for the meta agent in Meta Agent Search. Variables in the prompts that vary depending on domains and iterations are highlighted.

We use the following system prompt for every query in the meta agent.

We use the following prompt for the meta agent to design the new agent based on the archive of previously discovered agents.

The domain descriptions are available in Appendices E and 4 and the framework code is available in Appendix C. We use the following prompt to instruct and format the output of the meta agent. Here, we collect and present some common mistakes that the meta agent may make in the prompt. We found it effective in improving the quality of the generated code. These formatting prompts are inspired by Lu et al. (2024a).

After the first response from the meta agent, we perform two rounds of self-reflection to make the generated agent novel and error-free (Shinn et al., 2023; Madaan et al., 2024).

When an error is encountered during the execution of the generated code, we conduct a reflection and re-run the code. This process is repeated up to five times if errors persist. Here is the prompt we use to self-reflect any runtime error:

## Appendix C Framework Code

In this paper, we provide the meta agent with a simple framework to implement basic functions, such as querying Foundation Models (FMs) and formatting prompts. The framework consists of fewer than 100 lines of code (excluding comments). In this framework, we encapsulate every piece of information into a namedtuple Info object, making it easy to combine different types of information (e.g., FM responses, results from tool function calls, task descriptions) and facilitate communication between different modules. Additionally, in the FM module, we automatically construct the prompt by concatenating all input Info objects into a structured format, with each Info titled by its metadata (e.g., name, author). Throughout the appendix, we renamed some variables in the code to match the terminologies used in the main text.

Code 1: The simple framework used in Meta-Agent Search.
⬇

            1

          # Named tuple for holding task information

            2

          Info = namedtuple(’Info’, [’name’, ’author’, ’content’, ’iteration_idx’])

            3

            4

          # Format instructions for FM response

            5

          FORMAT_INST = lambda request_keys: f"Reply EXACTLY with the following JSON format.\n{str(request_keys)}\nDO NOT MISS ANY FIELDS AND MAKE SURE THE JSON FORMAT IS CORRECT!\n"

            6

            7

          # Description of the role of the FM Module

            8

          ROLE_DESC = lambda role: f"You are a {role}."

            9

            10

          @backoff.on_exception(backoff.expo, openai.RateLimitError)

            11

          def get_json_response_from_gpt(msg, model, system_message, temperature):

            12

              \"""

            13

              Function to get JSON response from GPT model.

            14

            15

              Args:

            16

              - msg (str): The user message.

            17

              - model (str): The model to use.

            18

              - system_message (str): The system message.

            19

              - temperature (float): Sampling temperature.

            20

            21

              Returns:

            22

              - dict: The JSON response.

            23

              \"""

            24

              ...

            25

              return json_dict

            26

            27

          class FM_Module:

            28

              \"""

            29

              Base class for an FM module.

            30

            31

              Attributes:

            32

              - output_fields (list): Fields expected in the output.

            33

              - name (str): Name of the FM module.

            34

              - role (str): Role description for the FM module.

            35

              - model (str): Model to be used.

            36

              - temperature (float): Sampling temperature.

            37

              - id (str): Unique identifier for the FM module instance.

            38

              \"""

            39

            40

              def __init__(self, output_fields: list, name: str, role=’helpful assistant’, model=’gpt-3.5-turbo-0125’, temperature=0.5) -> None:

            41

                  ...

            42

            43

              def generate_prompt(self, input_infos, instruction) -> str:

            44

                  \"""

            45

                  Generates a prompt for the FM.

            46

            47

                  Args:

            48

                  - input_infos (list): List of input information.

            49

                  - instruction (str): Instruction for the task.

            50

            51

                  Returns:

            52

                  - tuple: System prompt and user prompt.

            53

            54

                  An example of generated prompt:

            55

                  ""

            56

                  You are a helpful assistant.

            57

            58

                  # Output Format:

            59

                  Reply EXACTLY with the following JSON format.

            60

                  ...

            61

            62

                  # Your Task:

            63

                  You will given some number of paired example inputs and outputs. The outputs ...

            64

            65

                  ### thinking #1 by Chain-of-Thought hkFo (yourself):

            66

                  ...

            67

            68

                  # Instruction:

            69

                  Please think step by step and then solve the task by writing the code.

            70

                  ""

            71

                  \"""

            72

                  ...

            73

                  return system_prompt, prompt

            74

            75

              def query(self, input_infos: list, instruction, iteration_idx=-1) -> list[Info]:

            76

                  \"""

            77

                  Queries the FM with provided input information and instruction.

            78

            79

                  Args:

            80

                  - input_infos (list): List of input information.

            81

                  - instruction (str): Instruction for the task.

            82

                  - iteration_idx (int): Iteration index for the task.

            83

            84

                  Returns:

            85

                  - output_infos (list[Info]): Output information.

            86

                  \"""

            87

                  ...

            88

                  return output_infos

            89

            90

              def __repr__(self):

            91

                  return f"{self.agent_name} {self.id}"

            92

            93

              def __call__(self, input_infos: list, instruction, iteration_idx=-1):

            94

                  return self.query(input_infos, instruction, iteration_idx=iteration_idx)

            95

            96

          class AgentSystem:

            97

              def forward(self, taskInfo) -> Union[Info, str]:

            98

                  \"""

            99

                  Placeholder method for processing task information.

            100

            101

                  Args:

            102

                  - taskInfo (Info): Task information.

            103

            104

                  Returns:

            105

                  - Answer (Union[Info, str]): Your FINAL Answer. Return either a namedtuple Info or a string for the answer.

            106

                  \"""

            107

                  pass"

With the provided framework, an agent can be easily defined with a “forward” function. Here we show an example of implementing self-reflection using the framework.

Code 2: Self-Reflection implementation example
⬇

            1

          def forward(self, taskInfo):

            2

              # Instruction for initial reasoning

            3

              cot_initial_instruction = "Please think step by step and then solve the task."

            4

            5

              # Instruction for reflecting on previous attempts and feedback to improve

            6

              cot_reflect_instruction = "Given previous attempts and feedback, carefully consider where you could go wrong in your latest attempt. Using insights from previous attempts, try to solve the task better."

            7

              cot_module = FM_Module([’thinking’, ’answer’], ’Chain-of-Thought’)

            8

            9

              # Instruction for providing feedback and correcting the answer

            10

              critic_instruction = "Please review the answer above and criticize on where might be wrong. If you are absolutely sure it is correct, output ’True’ in ’correct’."

            11

              critic_module = FM_Module([’feedback’, ’correct’], ’Critic’)

            12

            13

              N_max = 5 # Maximum number of attempts

            14

            15

              # Initial attempt

            16

              cot_inputs = [taskInfo]

            17

              thinking, answer = cot_module(cot_inputs, cot_initial_instruction, 0)

            18

            19

              for i in range(N_max):

            20

                  # Get feedback and correct status from the critic

            21

                  feedback, correct = critic_module([taskInfo, thinking, answer], critic_instruction, i)

            22

                  if correct.content == ’True’:

            23

                      break

            24

            25

                  # Add feedback to the inputs for the next iteration

            26

                  cot_inputs.extend([thinking, answer, feedback])

            27

            28

                  # Reflect on previous attemps and refine the answer

            29

                  thinking, answer = cot_module(cot_inputs, cot_reflect_instruction, i + 1)

            30

              return answer

## Appendix D Experiment Details for ARC Challenge

Figure 4: An example task from the ARC challenge (Chollet, 2019). Given the input-output grid examples, the AI system is asked to learn the transformation rules and then apply these learned rules to the test grid to predict the final answer.

An example task from the ARC challenge is shown in Figure 4.
In the ARC challenge experiments (Figure 3), we represent the grids as strings of 2-D arrays, where each color is represented by an integer. We instruct the meta agent to design agents that generate code as solutions rather than directly outputting answers. Additionally, we provide two tool functions within the framework: (1) to test whether the generated code can solve the example grids and (2) to obtain the task’s answer by applying the generated code to the test grid. The accuracy rate is calculated by the Exact Match between the reference solution and the predicted answer. The meta agent uses “gpt-4o-2024-05-13” (OpenAI, 2024), while discovered agents and baselines are evaluated using “gpt-3.5-turbo-0125” (OpenAI, 2022) to reduce compute cost.

The domain description of ARC for the meta agent is shown below:

Here we present the best agent on ARC discovered by Meta Agent Search.

Code 3: The best agent on ARC discovered by Meta Agent Search
⬇

            1

          # Structured Feedback and Ensemble Agent

            2

          def forward(self, taskInfo):

            3

              # Step 1: Generate initial candidate solutions using multiple FM Modules

            4

              initial_instruction = ’Please think step by step and then solve the task by writing the code.’

            5

              num_candidates = 5  # Number of initial candidates

            6

              initial_module = [FM_Module([’thinking’, ’code’], ’Initial Solution’, temperature=0.8) for _ in range(num_candidates)]

            7

            8

              initial_solutions = []

            9

              for i in range(num_candidates):

            10

                  thoughts = initial_module[i]([taskInfo], initial_instruction)

            11

                  thinking, code = thoughts[0], thoughts[1]

            12

                  feedback, correct_examples, wrong_examples = self.run_examples_and_get_feedback(code)

            13

                  if len(correct_examples) > 0:  # Only consider solutions that passed at least one example

            14

                      initial_solutions.append({’thinking’: thinking, ’code’: code, ’feedback’: feedback, ’correct_count’: len(correct_examples)})

            15

            16

              # Step 2: Simulate human-like feedback for each candidate solution

            17

              human_like_feedback_module = FM_Module([’thinking’, ’feedback’], ’Human-like Feedback’, temperature=0.5)

            18

              human_feedback_instruction = ’Please provide human-like feedback for the code, focusing on common mistakes, heuristic corrections, and best practices.’

            19

            20

              for sol in initial_solutions:

            21

                  thoughts = human_like_feedback_module([taskInfo, sol[’thinking’], sol[’code’]], human_feedback_instruction)

            22

                  human_thinking, human_feedback = thoughts[0], thoughts[1]

            23

                  sol[’human_feedback’] = human_feedback

            24

            25

              # Step 3: Assign expert advisors to evaluate and provide targeted feedback

            26

              expert_roles = [’Efficiency Expert’, ’Readability Expert’, ’Simplicity Expert’]

            27

              expert_advisors = [FM_Module([’thinking’, ’feedback’], role, temperature=0.6) for role in expert_roles]

            28

              expert_instruction = ’Please evaluate the given code and provide targeted feedback for improvement.’

            29

            30

              for sol in initial_solutions:

            31

                  sol_feedback = {}

            32

                  for advisor in expert_advisors:

            33

                      thoughts = advisor([taskInfo, sol[’thinking’], sol[’code’]], expert_instruction)

            34

                      thinking, feedback = thoughts[0], thoughts[1]

            35

                      sol_feedback[advisor.role] = feedback

            36

                  sol[’expert_feedback’] = sol_feedback

            37

            38

              # Step 4: Parse and structure the feedback to avoid redundancy and refine the solutions iteratively

            39

              max_refinement_iterations = 3

            40

              refinement_module = FM_Module([’thinking’, ’code’], ’Refinement Module’, temperature=0.5)

            41

              refined_solutions = []

            42

            43

              for sol in initial_solutions:

            44

                  for i in range(max_refinement_iterations):

            45

                      combined_feedback = sol[’feedback’].content + sol[’human_feedback’].content + ’’.join([fb.content for fb in sol[’expert_feedback’].values()])

            46

                      structured_feedback = ’ ’.join(set(combined_feedback.split()))  # Avoid redundancy

            47

                      refinement_instruction = ’Using the structured feedback, refine the solution to improve its performance.’

            48

                      thoughts = refinement_module([taskInfo, sol[’thinking’], sol[’code’], Info(’feedback’, ’Structured Feedback’, structured_feedback, i)], refinement_instruction, i)

            49

                      refinement_thinking, refined_code = thoughts[0], thoughts[1]

            50

                      feedback, correct_examples, wrong_examples = self.run_examples_and_get_feedback(refined_code)

            51

                      if len(correct_examples) > 0:

            52

                          sol.update({’thinking’: refinement_thinking, ’code’: refined_code, ’feedback’: feedback, ’correct_count’: len(correct_examples)})

            53

                          refined_solutions.append(sol)

            54

            55

              # Step 5: Select the best-performing solutions and make a final decision using an ensemble approach

            56

              sorted_solutions = sorted(refined_solutions, key=lambda x: x[’correct_count’], reverse=True)

            57

              top_solutions = sorted_solutions[:3]  # Select the top 3 solutions

            58

            59

              final_decision_instruction = ’Given all the above solutions, reason over them carefully and provide a final answer by writing the code.’

            60

              final_decision_module = refinement_module([’thinking’, ’code’], ’Final Decision Module’, temperature=0.1)

            61

              final_inputs = [taskInfo] + [item for solution in top_solutions for item in [solution[’thinking’], solution[’code’], solution[’feedback’]]]

            62

              final_thoughts = final_decision_module(final_inputs, final_decision_instruction)

            63

              final_thinking, final_code = final_thoughts[0], final_thoughts[1]

            64

              answer = self.get_test_output_from_code(final_code)

            65

              return answer

## Appendix E Experiment Details for Reasoning and Problem-Solving Domains

To reduce costs during search and evaluation, we sample subsets of data from each domain. For GPQA (Science), we use GPQA_diamond and the validation set consists of 32 questions, while the remaining 166 questions form the test set. For the other domains, the validation and test sets are sampled with 128 and 800 questions, respectively. We evaluate agents five times for GPQA and once for the other domains to maintain a consistent total number of evaluations. Each domain uses zero-shot style questions, except DROP (Reading Comprehension), which uses one-shot style questions following the practice in (OpenAI, 2023). The meta agent uses “gpt-4o-2024-05-13” (OpenAI, 2024), while discovered agents and baselines are evaluated using “gpt-3.5-turbo-0125” (OpenAI, 2022) to reduce compute cost.

We present the description of each domain we provide to the meta agent.

## Appendix F Baselines

In this paper, we implement five state-of-the-art hand-designed agent baselines for experiments on ARC (Figure 3): (1) Chain-of-Thought (COT) (Wei et al., 2022), (2) Self-Consistency with Chain-of-Thought (COT-SC)(Wang et al., 2023b), (3) Self-Refine (Madaan et al., 2024; Shinn et al., 2023), (4) LLM-Debate (Du et al., 2023), and (5) Quality-Diversity, a simplified version of Intelligent Go-Explore (Lu et al., 2024c).

In addition to these baselines, we implement two more for experiments on Reasoning and Problem-Solving domains (Section 4.2): (6) Step-back Abstraction (Zheng et al., 2023) and (7) Role Assignment (Xu et al., 2023). An example implementation of Self-Refine with our simple framework is shown in Appendix C.

In COT, we prompt the FM to think step by step before answering the question. In COT-SC, we sample N=5N=5 answers and then perform an ensemble using either majority voting or an FM query. In Self-Refine, we allow up to five refinement iterations, with an early stop if the critic deems the answer correct. In LLM-Debate, each debate module is assigned a unique role, such as Physics Expert or Chemistry Expert, and the debate lasts for two rounds. In Quality-Diversity, we conduct three iterations to collect diverse answers based on previously proposed ones. In Role Assignment, we use an FM query to first choose a role from a predefined set, and then use another FM query to answer the question by acting within the chosen role.

## Appendix G Example Agents

In this section, we present the detailed implementation of three example discovered agents by Meta Agent Search shown in Figure 1. The “Multi-Step Peer Review Agent” and “Divide and Conquer Agent” were discovered during the search in the Reading Comprehension domain (GPQA) (Rein et al., 2023), while the “Verified Multimodal Agent” was discovered during the search in the Math domain (MGSM) (Shi et al., 2023).

Code 4: Example discovered agent: Multi-Step Peer Review Agent
⬇

            1

          def forward(self, taskInfo):

            2

              initial_instruction = "Please think step by step and then solve the task."

            3

              critique_instruction = "Please review the answer above and provide feedback on where it might be wrong. If you are absolutely sure it is correct, output ’True’ in ’correct’."

            4

              refine_instruction = "Given previous attempts and feedback, carefully consider where you could go wrong in your latest attempt. Using insights from previous attempts, try to solve the task better."

            5

              final_decision_instruction = "Given all the above thinking and answers, reason over them carefully and provide a final answer."

            6

            7

              FM_modules = [FM_module([’thinking’, ’answer’], ’FM Module’, role=role) for role in [’Physics Expert’, ’Chemistry Expert’, ’Biology Expert’, ’Science Generalist’]]

            8

              critic_modules = [FM_module([’feedback’, ’correct’], ’Critic’, role=role) for role in [’Physics Critic’, ’Chemistry Critic’, ’Biology Critic’, ’General Critic’]]

            9

              final_decision_module = FM_module([’thinking’, ’answer’], ’Final Decision’, temperature=0.1)

            10

            11

              all_thinking = [[] for _ in range(len(FM_modules))]

            12

              all_answer = [[] for _ in range(len(FM_modules))]

            13

              all_feedback = [[] for _ in range(len(FM_modules))]

            14

            15

              for i in range(len(FM_modules)):

            16

                  thinking, answer = FM_modules[i]([taskInfo], initial_instruction)

            17

                  all_thinking[i].append(thinking)

            18

                  all_answer[i].append(answer)

            19

            20

              for i in range(len(FM_modules)):

            21

                  for j in range(len(FM_modules)):

            22

                      if i != j:

            23

                          feedback, correct = critic_modules[j]([taskInfo, all_thinking[i][0], all_answer[i][0]], critique_instruction)

            24

                          all_feedback[i].append(feedback)

            25

            26

              for i in range(len(FM_modules)):

            27

                  refine_inputs = [taskInfo, all_thinking[i][0], all_answer[i][0]] + all_feedback[i]

            28

                  thinking, answer = FM_modules[i](refine_inputs, refine_instruction)

            29

                  all_thinking[i].append(thinking)

            30

                  all_answer[i].append(answer)

            31

            32

              final_inputs = [taskInfo] + [all_thinking[i][1] for i in range(len(FM_modules))] + [all_answer[i][1] for i in range(len(FM_modules))]

            33

              thinking, answer = final_decision_module(final_inputs, final_decision_instruction)

            34

            35

              return answer

Code 5: Example discovered agent: Divide and Conquer Agent
⬇

            1

          def forward(self, taskInfo):

            2

              # Step 1: Decompose the problem into sub-problems

            3

              decomposition_instruction = "Please decompose the problem into smaller, manageable sub-problems. List each sub-problem clearly."

            4

              decomposition_module = FM_Module([’thinking’, ’sub_problems’], ’Decomposition Module’)

            5

            6

              # Step 2: Assign each sub-problem to a specialized expert

            7

              sub_problem_instruction = "Please think step by step and then solve the sub-problem."

            8

              specialized_experts = [FM_Module([’thinking’, ’sub_solution’], ’Specialized Expert’, role=role) for role in [’Physics Expert’, ’Chemistry Expert’, ’Biology Expert’, ’General Expert’]]

            9

            10

              # Step 3: Integrate the sub-problem solutions into the final answer

            11

              integration_instruction = "Given the solutions to the sub-problems, integrate them to provide a final answer to the original problem."

            12

              integration_module = FM_Module([’thinking’, ’answer’], ’Integration Module’, temperature=0.1)

            13

            14

              # Decompose the problem

            15

              thinking, sub_problems = decomposition_module([taskInfo], decomposition_instruction)

            16

            17

              # Ensure sub_problems is a string and split into individual sub-problems

            18

              sub_problems_list = sub_problems.content.split(’\n’) if isinstance(sub_problems.content, str) else []

            19

            20

              # Solve each sub-problem

            21

              sub_solutions = []

            22

              for i, sub_problem in enumerate(sub_problems_list):

            23

                  sub_problem_info = Info(’sub_problem’, decomposition_module.__repr__(), sub_problem, i)

            24

                  sub_thinking, sub_solution = specialized_experts[i % len(specialized_experts)]([sub_problem_info], sub_problem_instruction)

            25

                  sub_solutions.append(sub_solution)

            26

            27

              # Integrate the sub-problem solutions

            28

              integration_inputs = [taskInfo] + sub_solutions

            29

              thinking, answer = integration_module(integration_inputs, integration_instruction)

            30

            31

              return answer

Code 6: Example discovered agent: Verified Multimodal Agent
⬇

            1

          def forward(self, taskInfo):

            2

              # Instruction for generating visual representation of the problem

            3

              visual_instruction = "Please create a visual representation (e.g., diagram, graph) of the given problem."

            4

            5

              # Instruction for verifying the visual representation

            6

              verification_instruction = "Please verify the accuracy and relevance of the visual representation. Provide feedback and suggestions for improvement if necessary."

            7

            8

              # Instruction for solving the problem using the verified visual aid

            9

              cot_instruction = "Using the provided visual representation, think step by step and solve the problem."

            10

            11

              # Instantiate the visual representation module, verification module, and Chain-of-Thought module

            12

              visual_module = FM_Module([’visual’], ’Visual Representation Module’)

            13

              verification_module = FM_Module([’feedback’, ’verified_visual’], ’Verification Module’)

            14

              cot_module = FM_Module([’thinking’, ’answer’], ’Chain-of-Thought Module’)

            15

            16

              # Generate the visual representation of the problem

            17

              visual_output = visual_module([taskInfo], visual_instruction)

            18

              visual_representation = visual_output[0]  # Using Info object directly

            19

            20

              # Verify the visual representation

            21

              feedback, verified_visual = verification_module([taskInfo, visual_representation], verification_instruction)

            22

            23

              # Use the verified visual representation to solve the problem

            24

              thinking, answer = cot_module([taskInfo, verified_visual], cot_instruction)

            25

              return answer

## Appendix H Pseudocode of the Meta Agent Search

In this section, we provide the pseudocode for the Meta Agent Search algorithm to clarify its implementation and workflow. The pseudocode outlines the iterative process of designing, evaluating, and refining agents using a meta agent, as described in the main text.

Algorithm 1  Meta Agent Search Algorithm

            1:

          Input: Target domain validation data, maximum iterations NN

            2:

          Output: Archive of discovered agents

            3:

          Initialize archive \mathcal{A} with baseline agents (e.g., Chain-of-Thought, Self-Refine)

            4:

          for i=1i=1 to NN do

            5:

            Design Step: Meta agent generates a new agent:

            6:

             (a) Outputs design reasoning

            7:

             (b) Implements the design in code

            8:

             (c) Performs two self-reflection steps to ensure novelty and correctness

            9:

            Evaluation Step: Evaluate the new agent on target domain validation data:

            10:

             (a) If the agent produces errors during evaluation, refine the design up to 5 iterations

            11:

             (b) Re-run the evaluation after each refinement

            12:

            Update Step: Add the refined agent and its evaluation metrics to the archive \mathcal{A}

            13:

          end for

            14:

          Return: Final archive \mathcal{A}

## Appendix I Impact of Initialization

One of the key claims of our work is that the code space representation allows for better utilization of existing human efforts (Figure 2), enabling a more efficient search process than starting entirely from scratch. To further investigate the effects of initialization, we conducted experiments where the Meta Agent Search algorithm was run without any initial agent designs, contrasting with our standard approach that incorporates human-designed solutions into the search process.

The results, presented in Table 6, demonstrate that even without initial agent designs, Meta Agent Search discovers agents that outperform all hand-crafted baselines across all evaluated domains. This finding underscores the robustness of our method, as it effectively leverages the inherent structure of the code space to explore and optimize agent designs.

Interestingly, while the inclusion of good initial solutions generally leads to improved performance, the math domain exhibited a unique outcome: starting from scratch resulted in superior performance. We hypothesize that the absence of predefined design patterns in this case encouraged a broader and more diverse exploration of reasoning strategies within the limited number of iterations. Such diversity appears particularly beneficial for math tasks, which demand flexible and varied approaches to reasoning.

This observation opens up an intriguing avenue for future research: exploring how the choice and quality of initialization impact search effectiveness across different domains. For instance, it would be valuable to identify conditions under which starting without initial solutions may yield performance gains, or to design strategies that combine the advantages of both initialization and broad exploration.

Table 6: Performance comparison of Meta Agent Search with and without initial agent designs across multiple domains. The results show that even without initialization, Meta Agent Search outperforms hand-designed baselines in all domains. However, incorporating initial solutions generally leads to better performance, except in the math domain, where starting without initialization yields superior results.

Agent Name

F1 Score
Accuracy (%)

Reading Comprehension
Math
Multi-task
Science

State-of-the-art Hand-designed Agents

Chain-of-Thought (Wei et al., 2022)

64.2±0.964.2\pm 0.9
28.0±3.128.0\pm 3.1
65.4±3.365.4\pm 3.3
29.2±3.129.2\pm 3.1

COT-SC (Wang et al., 2023b)

64.4±0.864.4\pm 0.8
28.2±3.128.2\pm 3.1
65.9±3.265.9\pm 3.2
30.5±3.230.5\pm 3.2

Self-Refine (Madaan et al., 2024)

59.2±0.959.2\pm 0.9
27.5±3.127.5\pm 3.1
63.5±3.463.5\pm 3.4
31.6±3.2\mathbf{31.6\pm 3.2}

LLM Debate (Du et al., 2023)

60.6±0.960.6\pm 0.9
39.0±3.439.0\pm 3.4
65.6±3.365.6\pm 3.3
31.4±3.2\mathbf{31.4\pm 3.2}

Step-back Abstraction (Zheng et al., 2023)

60.4±1.060.4\pm 1.0
31.1±3.231.1\pm 3.2
65.1±3.365.1\pm 3.3
26.9±3.026.9\pm 3.0

Quality-Diversity (Lu et al., 2024c)

61.8±0.961.8\pm 0.9
23.8±3.023.8\pm 3.0
65.1±3.365.1\pm 3.3
30.2±3.130.2\pm 3.1

Role Assignment (Xu et al., 2023)

65.8±0.965.8\pm 0.9
30.1±3.230.1\pm 3.2
64.5±3.364.5\pm 3.3
31.1±3.131.1\pm 3.1

Automated Design of Agentic Systems on Different Domains

Meta Agent Search (Empty Initialization)

73.9±0.973.9\pm 0.9
67.5±3.3\mathbf{67.5\pm 3.3}
68.5±3.3\mathbf{68.5\pm 3.3}
32.7±3.2\mathbf{32.7\pm 3.2}

Meta Agent Search

79.4±0.8\mathbf{79.4\pm 0.8}
53.4±3.553.4\pm 3.5
69.6±3.2\mathbf{69.6\pm 3.2}
34.6±3.2\mathbf{34.6\pm 3.2}

## Appendix J Cost of Experiments

A single run of search and evaluation on ARC (Figure 3) costs approximately $500 USD in OpenAI API costs, while a run within the reasoning and problem-solving domains (Section 4.2) costs about $300 USD.

The primary expense comes from querying the “gpt-3.5-turbo-0125” model during the evaluation of discovered agents.
Notably, the latest GPT-4 model, “gpt-4o-mini,” is less than one-third the price of “gpt-3.5-turbo-0125” and offers better performance, suggesting that we could achieve improved results with Meta Agent Search at just one-third of the cost. Additionally, as discussed in Section 6, the current naive evaluation function is both expensive and overlooks valuable information. We anticipate that future work adopting more sophisticated evaluation functions could significantly reduce the cost of ADAS algorithms.
