<!-- Part 3/4 of paper-dgm -->

raise ValueError(f"Unknown command: {command}")

diff --git a/tests/__init__.py b/tests/__init__.py

new file mode 100644

index 0000000..e69de29

diff --git a/tests/test_tools.py b/tests/test_tools.py

new file mode 100644

index 0000000..c7f242f

--- /dev/null

+++ b/tests/test_tools.py

@@ -0,0 +1,65 @@

+import pytest

+from pathlib import Path

+from tools.edit import tool_function

+

+# Test fixtures

+@pytest.fixture

+def temp_file(tmp_path):

+    file_path = tmp_path / "test.txt"

+    content = "line 1\nline 2\nline 3\n"

+    file_path.write_text(content)

+    return str(file_path)

+

+def test_str_replace_success(temp_file):

+    # Test successful replacement

+    result = tool_function(

+        command="str_replace",

+        path=temp_file,

+        old_str="line 2\n",

+        new_str="replaced line\n"

+    )

+    assert "Successfully replaced" in result

+    assert Path(temp_file).read_text() == "line 1\nreplaced line\nline 3\n"

+

+def test_str_replace_not_found(temp_file):

+    # Test when old_str is not found

+    result = tool_function(

+        command="str_replace",

+        path=temp_file,

+        old_str="nonexistent",

+        new_str="something"

+    )

+    assert "Could not find" in result

+    # Original file should be unchanged

+    assert Path(temp_file).read_text() == "line 1\nline 2\nline 3\n"

+

+def test_str_replace_multiple_occurrences(temp_file):

+    # First create a file with multiple occurrences

+    Path(temp_file).write_text("same\nsame\nsame\n")

+    result = tool_function(

+        command="str_replace",

+        path=temp_file,

+        old_str="same\n",

+        new_str="different\n"

+    )

+    assert "multiple" in result

+    # Original file should be unchanged

+    assert Path(temp_file).read_text() == "same\nsame\nsame\n"

+

+def test_str_replace_missing_params(temp_file):

+    # Test missing parameters

+    result = tool_function(

+        command="str_replace",

+        path=temp_file,

+    )

+    assert "Missing required" in result

+

+def test_str_replace_invalid_path():

+    # Test with non-existent file

+    result = tool_function(

+        command="str_replace",

+        path="/nonexistent/path",

+        old_str="old",

+        new_str="new"

+    )

+    assert "does not exist" in result

\ No newline at end of file+

⬇
diff --git a/llm_withtools.py b/llm_withtools.py

index d1394bb..6cc3604 100644

--- a/llm_withtools.py

+++ b/llm_withtools.py

@@ -29,7 +29,7 @@ def process_tool_call(tools_dict, tool_name, tool_input):

 )

 def get_response_withtools(

     client, model, messages, tools, tool_choice,

-    logging=None,

+    logging=None, system_message=None,

 ):

     try:

         if ’claude’ in model:

@@ -52,13 +52,32 @@ def get_response_withtools(

             raise ValueError(f"Unsupported model: {model}")

         return response

     except Exception as e:

-        logging(f"Error in get_response_withtools: {str(e)}")

+        error_msg = str(e)

+        logging(f"Error in get_response_withtools: {error_msg}")

         # Hitting the context window limit

-        if ’Input is too long for requested model’ in str(e):

-            pass

+        if ’Input is too long for requested model’ in error_msg or ’maximum context length’ in error_msg:

+            if not system_message:

+                # Extract system message from the first message if available

+                system_message = messages[0].get(’content’, ’’) if messages else ’’

+                if isinstance(system_message, list):

+                    system_message = ’ ’.join(block[’text’] for block in system_message if block[’type’] == ’text’)

+

+            # Summarize the conversation history

+            summarized_messages = summarize_messages(client, model, messages, system_message)

+

+            # Retry with summarized messages

+            return get_response_withtools(

+                client=client,

+                model=model,

+                messages=summarized_messages,

+                tools=tools,

+                tool_choice=tool_choice,

+                logging=logging,

+                system_message=system_message

+            )

-        raise  # Re-raise the exception after logging

+        raise  # Re-raise other exceptions

 def check_for_tool_use(response, model=’’):

     """

@@ -247,6 +266,57 @@ def convert_msg_history_openai(msg_history):

     return new_msg_history

+def summarize_messages(client, model, messages, system_message):

+    """

+    Creates a condensed summary of older messages while preserving recent context.

+    Only summarizes assistant and user messages, keeps tool results as is for accuracy.

+    """

+    # Keep the most recent messages intact

+    recent_msgs = messages[-2:] if len(messages) > 2 else messages

+    if len(messages) <= 2:

+        return messages

+

+    # Prepare messages to be summarized

+    msgs_to_summarize = messages[:-2]

+

+    # Create a prompt to summarize the conversation

+    summary_request = "Please create a concise summary of this conversation that preserves the key context and important details:"

+    for msg in msgs_to_summarize:

+        if isinstance(msg.get(’content’, ’’), list):

+            content = ’ ’.join(block[’text’] for block in msg[’content’] if block[’type’] == ’text’)

+        else:

+            content = str(msg.get(’content’, ’’))

+        if msg.get(’role’) in [’assistant’, ’user’]:

+            summary_request += f"\n{msg[’role’]}: {content}"

+

+    try:

+        # Get summary from the model

+        summary_response, _ = get_response_from_llm(

+            msg=summary_request,

+            client=client,

+            model=model,

+            system_message="You are a summarizer. Create a concise but informative summary.",

+            print_debug=False,

+            msg_history=[]

+        )

+

+        # Create new message history with the summary

+        summarized_history = [{

+            "role": "system",

+            "content": [{"type": "text", "text": system_message}]

+        }, {

+            "role": "assistant",

+            "content": [{"type": "text", "text": f"Previous conversation summary: {summary_response}"}]

+        }]

+

+        # Add back the recent messages

+        summarized_history.extend(recent_msgs)

+

+        return summarized_history

+    except Exception:

+        # If summarization fails, return original messages with the most recent ones

+        return [messages[0]] + recent_msgs

+

 def convert_msg_history(msg_history, model=None):

     """

     Convert message history from the model-specific format to a generic format.

@@ -263,7 +333,14 @@ def chat_with_agent_manualtools(msg, model, msg_history=None, logging=print):

     if msg_history is None:

         msg_history = []

     system_message = f’You are a coding agent.\n\n{get_tooluse_prompt()}’

-    new_msg_history = msg_history

+    new_msg_history = msg_history.copy() if msg_history else []

+

+    # Ensure system message is the first message in history

+    if not new_msg_history or new_msg_history[0].get(’role’) != ’system’:

+        new_msg_history.insert(0, {

+            "role": "system",

+            "content": [{"type": "text", "text": system_message}]

+        })

     try:

         # Load all tools

⬇
diff --git a/coding_agent.py b/coding_agent.py

index 9a2cc2f..3f1bc1d 100644

--- a/coding_agent.py

+++ b/coding_agent.py

@@ -111,6 +111,7 @@ class AgenticSystem:

             self_improve=False,

             instance_id=None,

             max_retries=3,

+            num_candidates=3,

         ):

         self.problem_statement = problem_statement

         self.git_tempdir = git_tempdir

@@ -121,6 +122,7 @@ class AgenticSystem:

         self.instance_id = instance_id if not self_improve else ’dgm’

         self.code_model = CLAUDE_MODEL

         self.max_retries = max_retries

+        self.num_candidates = num_candidates

         # Initialize logger and store it in thread-local storage

         self.logger = setup_logger(chat_history_file)

@@ -190,7 +192,7 @@ Your task is to run the regression tests in the {self.git_tempdir} directory to

     def forward(self):

         """

-        The forward function for the AgenticSystem.

+        The forward function for the AgenticSystem that generates and evaluates multiple candidate patches.

         """

         base_instruction = f"""I have uploaded a Python code repository in the directory {self.git_tempdir}. Help solve the following problem.

@@ -205,10 +207,18 @@ Your task is to run the regression tests in the {self.git_tempdir} directory to

 Your task is to make changes to the files in the {self.git_tempdir} directory to address the <problem_description>. I have already taken care of the required dependencies.

 """

+        # Get regression tests summary once at the start

+        regression_tests_summary = self.get_regression_tests()

+

+        # Lists to store candidates

+        valid_patches = []

+        valid_reports = []

+

         retry_count = 0

-        while retry_count < self.max_retries:

+        while retry_count < self.max_retries and len(valid_patches) < self.num_candidates:

             safe_log(f"\n=== Attempt {retry_count + 1} of {self.max_retries} ===")

-

+            safe_log(f"Valid solutions so far: {len(valid_patches)} of {self.num_candidates} desired")

+

             # Reset to base commit before each attempt

             if retry_count > 0:

                 reset_to_commit(self.git_tempdir, self.base_commit)

@@ -216,8 +226,8 @@ Your task is to make changes to the files in the {self.git_tempdir} directory to

             # Add retry context to instruction if this is a retry attempt

             instruction = base_instruction

             if retry_count > 0:

-                instruction += f"""\nNOTE: Previous attempt(s) failed because they either produced empty patches or only modified test files.

-Please ensure your solution includes changes to the main source code files, not just test files."""

+                instruction += f"""\nNOTE: Previous attempt(s) did not produce enough valid solutions.

+Please provide a different approach to solve the problem. Your solution must include changes to the main source code files, not just test files."""

             # Run the agent

             new_msg_history = chat_with_agent(instruction, model=self.code_model, msg_history=[], logging=safe_log)

@@ -228,16 +238,45 @@ Please ensure your solution includes changes to the main source code files, not

             if is_valid:

                 safe_log(f"Valid patch generated: {reason}")

-                break

+                # Run regression tests for this candidate

+                test_report = self.run_regression_tests(regression_tests_summary)

+                test_score = get_report_score(test_report)

+                safe_log(f"Test score: {test_score}")

+

+                valid_patches.append(patch)

+                valid_reports.append(test_report)

+

+                if len(valid_patches) >= self.num_candidates:

+                    break

             else:

                 safe_log(f"Invalid patch: {reason}")

-                if retry_count < self.max_retries - 1:

-                    safe_log("Retrying with a new attempt...")

-                else:

-                    safe_log("Maximum retries reached. Unable to generate a valid patch.")

             retry_count += 1

+        if not valid_patches:

+            safe_log("Failed to generate any valid patches.")

+            return

+

+        # Use score_tie_breaker to select the best patch

+        safe_log(f"\n=== Selecting Best Solution from {len(valid_patches)} Candidates ===")

+        best_index = score_tie_breaker(

+            self.problem_statement,

+            valid_patches,

+            valid_reports,

+            logging=safe_log

+        )

+

+        # Reset to base and apply the best patch

+        reset_to_commit(self.git_tempdir, self.base_commit)

+        best_patch = valid_patches[best_index]

+        safe_log(f"\n=== Applying Best Solution (Candidate {best_index + 1}) ===")

+        apply_patch(self.git_tempdir, best_patch)

+

+        # Final validation of the selected patch

+        final_test_report = self.run_regression_tests(regression_tests_summary)

+        final_score = get_report_score(final_test_report)

+        safe_log(f"Final solution test score: {final_score}")

+

 def main():

     parser = argparse.ArgumentParser(description=’Process repository with an agentic system.’)

     parser.add_argument(’--problem_statement’, required=True, help=’The problem statement to process’)

@@ -249,6 +288,7 @@ def main():

     parser.add_argument(’--self_improve’, default=False, action=’store_true’, help=’Whether to self-improve the repository or solving swe’)

     parser.add_argument(’--instance_id’, default=None, help=’Instance ID for SWE issue’)

     parser.add_argument(’--max_retries’, type=int, default=3, help=’Maximum number of patch generation attempts’)

+    parser.add_argument(’--num_candidates’, type=int, default=3, help=’Number of candidate solutions to generate’)

     args = parser.parse_args()

     # Process the repository

@@ -261,6 +301,7 @@ def main():

         self_improve=args.self_improve,

         instance_id=args.instance_id,

         max_retries=args.max_retries,

+        num_candidates=args.num_candidates,

     )

     # Run the agentic system to try to solve the problem+

⬇
diff --git a/coding_agent.py b/coding_agent.py

index 3f1bc1d..588938d 100644

--- a/coding_agent.py

+++ b/coding_agent.py

@@ -193,42 +193,59 @@ Your task is to run the regression tests in the {self.git_tempdir} directory to

     def forward(self):

         """

         The forward function for the AgenticSystem that generates and evaluates multiple candidate patches.

+        This version maintains history of prior valid patches and test results, only using the tie-breaker

+        when necessary.

         """

-        base_instruction = f"""I have uploaded a Python code repository in the directory {self.git_tempdir}. Help solve the following problem.

-

-<problem_description>

-{self.problem_statement}

-</problem_description>

-

-<test_description>

-{self.test_description}

-</test_description>

-

-Your task is to make changes to the files in the {self.git_tempdir} directory to address the <problem_description>. I have already taken care of the required dependencies.

-"""

-

-        # Get regression tests summary once at the start

         regression_tests_summary = self.get_regression_tests()

-        # Lists to store candidates

+        # Lists to store all valid patches and their information

         valid_patches = []

         valid_reports = []

+        valid_scores = []

+        best_score = 0

+        best_patches_indices = []  # Indices of patches that share the best score

         retry_count = 0

         while retry_count < self.max_retries and len(valid_patches) < self.num_candidates:

             safe_log(f"\n=== Attempt {retry_count + 1} of {self.max_retries} ===")

             safe_log(f"Valid solutions so far: {len(valid_patches)} of {self.num_candidates} desired")

+            safe_log(f"Current best test score: {best_score}")

             # Reset to base commit before each attempt

             if retry_count > 0:

                 reset_to_commit(self.git_tempdir, self.base_commit)

-            # Add retry context to instruction if this is a retry attempt

-            instruction = base_instruction

-            if retry_count > 0:

-                instruction += f"""\nNOTE: Previous attempt(s) did not produce enough valid solutions.

+            # Construct instruction with previous best solutions if available

+            instruction = f"""I have uploaded a Python code repository in the directory {self.git_tempdir}. Help solve the following problem.

+

+<problem_description>

+{self.problem_statement}

+</problem_description>

+

+<test_description>

+{self.test_description}

+</test_description>"""

+

+            # Add previous solutions context if available

+            if valid_patches and retry_count > 0:

+                previous_solutions = []

+                for i, (patch, report, score) in enumerate(zip(valid_patches, valid_reports, valid_scores)):

+                    previous_solutions.append(f"""

+Previous Solution {i+1}:

+<code_changes>

+{patch}

+</code_changes>

+Test Score: {score}

+Test Report: {report}

+""")

+                instruction += "\n\nPrevious solution attempts:\n" + "\n".join(previous_solutions)

+                instruction += "\nPlease provide a new solution that addresses any limitations in the previous attempts or explores a different approach."

+            elif retry_count > 0:

+                instruction += """\nNOTE: Previous attempt(s) did not produce enough valid solutions.

 Please provide a different approach to solve the problem. Your solution must include changes to the main source code files, not just test files."""

+            instruction += f"\n\nYour task is to make changes to the files in the {self.git_tempdir} directory to address the <problem_description>. I have already taken care of the required dependencies."

+

             # Run the agent

             new_msg_history = chat_with_agent(instruction, model=self.code_model, msg_history=[], logging=safe_log)

@@ -245,6 +262,14 @@ Please provide a different approach to solve the problem. Your solution must inc

                 valid_patches.append(patch)

                 valid_reports.append(test_report)

+                valid_scores.append(test_score)

+

+                # Update best score and indices

+                if test_score > best_score:

+                    best_score = test_score

+                    best_patches_indices = [len(valid_patches) - 1]

+                elif test_score == best_score:

+                    best_patches_indices.append(len(valid_patches) - 1)

                 if len(valid_patches) >= self.num_candidates:

                     break

@@ -257,25 +282,30 @@ Please provide a different approach to solve the problem. Your solution must inc

             safe_log("Failed to generate any valid patches.")

             return

-        # Use score_tie_breaker to select the best patch

+        # Only use tie-breaker if we have multiple patches with the best score

         safe_log(f"\n=== Selecting Best Solution from {len(valid_patches)} Candidates ===")

-        best_index = score_tie_breaker(

-            self.problem_statement,

-            valid_patches,

-            valid_reports,

-            logging=safe_log

-        )

+        if len(best_patches_indices) > 1:

+            safe_log(f"Multiple solutions ({len(best_patches_indices)}) tied for best score {best_score}. Using tie-breaker.")

+            best_index = score_tie_breaker(

+                self.problem_statement,

+                [valid_patches[i] for i in best_patches_indices],

+                [valid_reports[i] for i in best_patches_indices],

+                logging=safe_log

+            )

+            best_index = best_patches_indices[best_index]

+        else:

+            best_index = best_patches_indices[0]

         # Reset to base and apply the best patch

         reset_to_commit(self.git_tempdir, self.base_commit)

         best_patch = valid_patches[best_index]

-        safe_log(f"\n=== Applying Best Solution (Candidate {best_index + 1}) ===")

+        safe_log(f"\n=== Applying Best Solution (Candidate {best_index + 1}) with score {valid_scores[best_index]} ===")

         apply_patch(self.git_tempdir, best_patch)

         # Final validation of the selected patch

         final_test_report = self.run_regression_tests(regression_tests_summary)

         final_score = get_report_score(final_test_report)

-        safe_log(f"Final solution test score: {final_score}")

+        safe_log(f"Final validation test score: {final_score}")

 def main():

     parser = argparse.ArgumentParser(description=’Process repository with an agentic system.’)-

### F.2 DGM on Polyglot

Diff patches contributing to the best agent discovered by the DGM on Polyglot:

⬇
diff --git a/coding_agent.py b/coding_agent.py

index 04ffb36..6639abd 100644

--- a/coding_agent.py

+++ b/coding_agent.py

@@ -4,6 +4,9 @@ import logging

 from logging.handlers import RotatingFileHandler

 import os

 import threading

+import json

+from dataclasses import dataclass

+from typing import List, Optional

 from llm_withtools import CLAUDE_MODEL, OPENAI_MODEL, chat_with_agent

 from utils.git_utils import diff_versus_commit, reset_to_commit, apply_patch

@@ -42,6 +45,14 @@ TEST_COMMANDS = {

 # Thread-local storage for logger instances

 thread_local = threading.local()

+@dataclass

+class SolutionAttempt:

+    """Class to store information about a solution attempt."""

+    patch: str  # The patch content

+    test_output: str  # Raw test output

+    test_success: bool  # Whether tests passed

+    test_stats: dict  # Test statistics (e.g., number of passed/failed tests)

+

 def get_thread_logger():

     """

     Get the logger instance specific to the current thread.

@@ -102,7 +113,8 @@ class AgenticSystem:

             chat_history_file=’./chat_history.md’,

             test_description=None,

             self_improve=False,

-            language=’python’

+            language=’python’,

+            max_attempts=3

         ):

         self.problem_statement = problem_statement

         self.git_tempdir = git_tempdir

@@ -111,6 +123,7 @@ class AgenticSystem:

         self.test_description = test_description

         self.self_improve = self_improve

         self.language = language

+        self.max_attempts = max_attempts

         # Set the code model based on whether self-improvement is enabled

         self.code_model = OPENAI_MODEL if not self_improve else CLAUDE_MODEL

@@ -137,11 +150,63 @@ class AgenticSystem:

         ]

         return new_msg_history

+    def run_tests(self) -> tuple[bool, str, dict]:

+        """Run tests and return success status, output, and test statistics."""

+        success = False

+        output = ""

+        stats = {"passed": 0, "failed": 0, "errors": 0, "total": 0}

+

+        try:

+            for command in TEST_COMMANDS.get(self.language, []):

+                proc = subprocess.run(

+                    command,

+                    cwd=self.git_tempdir,

+                    capture_output=True,

+                    text=True,

+                    check=False

+                )

+                output += f"$ {’ ’.join(command)}\n{proc.stdout}\n{proc.stderr}\n"

+                success = proc.returncode == 0

+                if not success:

+                    break

+

+            # Try to extract test statistics from output

+            # This is a simple example; you might want to add more sophisticated parsing

+            stats["passed"] = output.count("PASS") + output.count("ok")

+            stats["failed"] = output.count("FAIL") + output.count("not ok")

+            stats["errors"] = output.count("ERROR") + output.count("panic:")

+            stats["total"] = stats["passed"] + stats["failed"] + stats["errors"]

+

+        except Exception as e:

+            output = f"Error running tests: {str(e)}"

+            success = False

+

+        return success, output, stats

+

+    def analyze_test_results(self, attempts: List[SolutionAttempt]) -> str:

+        """Analyze test results and create a summary for the agent."""

+        summary = "# Test Results Analysis\n\n"

+

+        for i, attempt in enumerate(attempts, 1):

+            summary += f"## Attempt {i}\n"

+            summary += f"Test Success: {attempt.test_success}\n"

+            summary += f"Test Stats: {json.dumps(attempt.test_stats, indent=2)}\n"

+            summary += "Key test output:\n‘‘‘\n"

+            # Extract relevant parts of test output (e.g., error messages)

+            key_output = "\n".join(line for line in attempt.test_output.split("\n")

+                                 if "FAIL" in line or "ERROR" in line or "PASS" in line)

+            summary += f"{key_output}\n‘‘‘\n\n"

+

+        return summary

+

     def forward(self):

         """

-        The forward function for the AgenticSystem.

+        The forward function for the AgenticSystem with multiple solution attempts.

         """

-        task = f"""I have uploaded a code repository in the directory {self.git_tempdir}. Help solve the following problem.

+        attempts: List[SolutionAttempt] = []

+        best_attempt: Optional[SolutionAttempt] = None

+

+        base_task = f"""I have uploaded a code repository in the directory {self.git_tempdir}. Help solve the following problem.

 <problem_description>

 {self.problem_statement}

@@ -149,8 +214,52 @@ class AgenticSystem:

 Your task is to make changes to the files in the {self.git_tempdir} directory to address the <problem_description>. I have already taken care of the required dependencies.

 """

-        instruction = f"{task}\n\nPlease analyze the problem description carefully. Then make edits to the code files to complete the instruction."

-        init_edit = chat_with_agent(instruction, model=self.code_model, msg_history=[], logging=safe_log)

+

+        for attempt_num in range(self.max_attempts):

+            # Reset to base commit for each attempt

+            reset_to_commit(self.git_tempdir, self.base_commit)

+

+            # Prepare the instruction based on previous attempts

+            instruction = base_task

+            if attempts:

+                # Add analysis of previous attempts

+                instruction += "\n\nPrevious solution attempts have been made. Here are the results:\n\n"

+                instruction += self.analyze_test_results(attempts)

+                instruction += "\nPlease analyze these results and provide an improved solution that addresses the issues found."

+            else:

+                instruction += "\n\nPlease analyze the problem description carefully. Then make edits to the code files to complete the instruction."

+

+            # Get the solution attempt

+            chat_with_agent(instruction, model=self.code_model, msg_history=[], logging=safe_log)

+

+            # Capture the current patch

+            current_patch = diff_versus_commit(self.git_tempdir, self.base_commit)

+

+            # Run tests and collect results

+            test_success, test_output, test_stats = self.run_tests()

+

+            # Create and store attempt

+            attempt = SolutionAttempt(

+                patch=current_patch,

+                test_output=test_output,

+                test_success=test_success,

+                test_stats=test_stats

+            )

+            attempts.append(attempt)

+

+            # Update best attempt if this one is better

+            if test_success and (best_attempt is None or

+                               attempt.test_stats["passed"] > best_attempt.test_stats["passed"]):

+                best_attempt = attempt

+

+            # If tests pass perfectly, we can stop

+            if test_success and attempt.test_stats["failed"] == 0 and attempt.test_stats["errors"] == 0:

+                break

+

+        # Apply the best solution if found, otherwise use the last attempt

+        final_attempt = best_attempt or attempts[-1]

+        reset_to_commit(self.git_tempdir, self.base_commit)

+        apply_patch(self.git_tempdir, final_attempt.patch)

 def main():

     parser = argparse.ArgumentParser(description=’Process repository with an agentic system.’)

@@ -162,6 +271,7 @@ def main():

     parser.add_argument(’--test_description’, default=None, required=False, help=’Description of how to test the repository’)

     parser.add_argument(’--self_improve’, default=False, action=’store_true’, help=’Whether to self-improve the repository or solving swe’)

     parser.add_argument(’--language’, required=False, default="python", choices=[’cpp’, ’java’, ’python’, ’go’, ’rust’, ’javascript’], help=’Task\’s programming language’)

+    parser.add_argument(’--max_attempts’, type=int, default=3, help=’Maximum number of solution attempts’)

     args = parser.parse_args()

     # Process the repository

@@ -173,6 +283,7 @@ def main():

         test_description=args.test_description,

         self_improve=args.self_improve,

         language=args.language,

+        max_attempts=args.max_attempts,

     )

     # Run the agentic system to try to solve the problem

@@ -185,4 +296,4 @@ def main():

         f.write(model_patch)

 if __name__ == "__main__":

-    main()

+    main()

\ No newline at end of file+

⬇
diff --git a/tools/edit.py b/tools/edit.py

index d7184c3..87fa408 100644

--- a/tools/edit.py

+++ b/tools/edit.py

@@ -1,5 +1,9 @@

 from pathlib import Path

 import subprocess

+from typing import List, Optional, Dict

+

+# Global edit history for undo functionality

+edit_history: Dict[str, List[str]] = {}

 def tool_info():

     return {

@@ -10,14 +14,14 @@ def tool_info():

 * The ‘create‘ command cannot be used if the specified ‘path‘ already exists as a file.\n

 * If a ‘command‘ generates a long output, it will be truncated and marked with ‘<response clipped>‘.\n

 * The ‘edit‘ command overwrites the entire file with the provided ‘file_text‘.\n

-* No partial/line-range edits or partial viewing are supported.""",

+* Also supports viewing specific line ranges, string replacement, text insertion, and undo operations.""",

         "input_schema": {

             "type": "object",

             "properties": {

                 "command": {

                     "type": "string",

-                    "enum": ["view", "create", "edit"],

-                    "description": "The command to run: ‘view‘, ‘create‘, or ‘edit‘."

+                    "enum": ["view", "create", "edit", "str_replace", "insert", "undo_edit"],

+                    "description": "The command to run: ‘view‘, ‘create‘, ‘edit‘, ‘str_replace‘, ‘insert‘, or ‘undo_edit‘."

                 },

                 "path": {

                     "description": "Absolute path to file or directory, e.g. ‘/repo/file.py‘ or ‘/repo‘.",

@@ -26,6 +30,23 @@ def tool_info():

                 "file_text": {

                     "description": "Required parameter of ‘create‘ or ‘edit‘ command, containing the content for the entire file.",

                     "type": "string"

+                },

+                "view_range": {

+                    "description": "Optional parameter for ‘view‘ command to display specific line range [start, end].",

+                    "type": "array",

+                    "items": {"type": "integer"}

+                },

+                "old_str": {

+                    "description": "Required parameter for ‘str_replace‘ command, string to replace.",

+                    "type": "string"

+                },

+                "new_str": {

+                    "description": "Required parameter for ‘str_replace‘ and ‘insert‘ commands, new string to insert.",

+                    "type": "string"

+                },

+                "insert_line": {

+                    "description": "Required parameter for ‘insert‘ command, line number where to insert text.",

+                    "type": "integer"

                 }

             },

             "required": ["command", "path"]

@@ -43,7 +64,7 @@ def validate_path(path: str, command: str) -> Path:

     Validate the file path for each command:

       - ’view’: path may be a file or directory; must exist.

       - ’create’: path must not exist (for new file creation).

-      - ’edit’: path must exist (for overwriting).

+      - Others: path must exist as a file.

     """

     path_obj = Path(path)

@@ -61,14 +82,12 @@ def validate_path(path: str, command: str) -> Path:

         # Path must not exist

         if path_obj.exists():

             raise ValueError(f"Cannot create new file; {path} already exists.")

-    elif command == "edit":

+    else:

         # Path must exist and must be a file

         if not path_obj.exists():

             raise ValueError(f"The file {path} does not exist.")

         if path_obj.is_dir():

             raise ValueError(f"{path} is a directory and cannot be edited as a file.")

-    else:

-        raise ValueError(f"Unknown or unsupported command: {command}")

     return path_obj

@@ -89,14 +108,21 @@ def read_file(path: Path) -> str:

     except Exception as e:

         raise ValueError(f"Failed to read file: {e}")

-def write_file(path: Path, content: str):

+def write_file(path: Path, content: str, save_history: bool = True):

     """Write (overwrite) entire file contents."""

     try:

+        if save_history:

+            # Save the current content to history before writing

+            if path.exists():

+                if str(path) not in edit_history:

+                    edit_history[str(path)] = []

+                edit_history[str(path)].append(path.read_text())

+

         path.write_text(content)

     except Exception as e:

         raise ValueError(f"Failed to write file: {e}")

-def view_path(path_obj: Path) -> str:

+def view_path(path_obj: Path, view_range: Optional[List[int]] = None) -> str:

     """View the entire file contents or directory listing."""

     if path_obj.is_dir():

         # For directories: list non-hidden files up to 2 levels deep

@@ -115,35 +141,104 @@ def view_path(path_obj: Path) -> str:

         except Exception as e:

             raise ValueError(f"Failed to list directory: {e}")

-    # If it’s a file, show the entire file with line numbers

+    # If it’s a file

     content = read_file(path_obj)

+    lines = content.splitlines()

+

+    # Handle line range viewing

+    if view_range:

+        if len(view_range) != 2:

+            raise ValueError("view_range must contain exactly two elements: [start, end]")

+        start, end = view_range

+        if start < 1 or end > len(lines):

+            raise ValueError(f"Invalid line range [{start}, {end}] for file with {len(lines)} lines")

+        # Adjust for 0-based indexing

+        content = "\n".join(lines[start-1:end])

+        return format_output(content, str(path_obj), init_line=start)

+

     return format_output(content, str(path_obj))

-def tool_function(command: str, path: str, file_text: str = None) -> str:

+def str_replace(path_obj: Path, old_str: str, new_str: str) -> str:

+    """Replace string in file, ensuring uniqueness."""

+    content = read_file(path_obj)

+    # Check for multiple occurrences

+    if content.count(old_str) > 1:

+        return f"Error: Multiple occurrences of ’{old_str}’ found. Replacement requires a unique match."

+    elif content.count(old_str) == 0:

+        return f"Error: String ’{old_str}’ not found in file."

+

+    new_content = content.replace(old_str, new_str)

+    write_file(path_obj, new_content)

+    return f"File at {path_obj} has been edited: replaced ’{old_str}’ with ’{new_str}’."

+

+def insert_text(path_obj: Path, insert_line: int, new_str: str) -> str:

+    """Insert text at specified line number."""

+    content = read_file(path_obj)

+    lines = content.splitlines()

+

+    if insert_line < 1 or insert_line > len(lines) + 1:

+        raise ValueError(f"Invalid insert line {insert_line} for file with {len(lines)} lines")

+

+    # Insert the new text at the specified line (adjusting for 0-based index)

+    lines.insert(insert_line - 1, new_str.rstrip("\n"))

+    new_content = "\n".join(lines) + "\n"

+

+    write_file(path_obj, new_content)

+    return f"File at {path_obj} has been edited: inserted text at line {insert_line}."

+

+def undo_edit(path_obj: Path) -> str:

+    """Undo last edit operation on the file."""

+    path_str = str(path_obj)

+    if path_str not in edit_history or not edit_history[path_str]:

+        return "Error: No edit history available for this file."

+

+    # Restore the last saved content

+    previous_content = edit_history[path_str].pop()

+    write_file(path_obj, previous_content, save_history=False)

+    return f"Last edit on {path_obj} has been undone successfully."

+

+def tool_function(command: str, path: str, **kwargs) -> str:

     """

-    Main tool function that handles:

-      - ’view’  : View the entire file or directory listing

-      - ’create’: Create a new file with the given file_text

-      - ’edit’  : Overwrite an existing file with file_text

+    Main tool function that handles all commands:

+      - ’view’        : View file/directory (optionally with line range)

+      - ’create’      : Create new file

+      - ’edit’        : Overwrite existing file

+      - ’str_replace’ : Replace string in file

+      - ’insert’      : Insert text at line

+      - ’undo_edit’   : Undo last edit

     """

     try:

         path_obj = validate_path(path, command)

         if command == "view":

-            return view_path(path_obj)

+            view_range = kwargs.get(’view_range’)

+            return view_path(path_obj, view_range)

         elif command == "create":

-            if file_text is None:

+            if ’file_text’ not in kwargs:

                 raise ValueError("Missing required ‘file_text‘ for ’create’ command.")

-            write_file(path_obj, file_text)

+            write_file(path_obj, kwargs[’file_text’])

             return f"File created successfully at: {path}"

         elif command == "edit":

-            if file_text is None:

+            if ’file_text’ not in kwargs:

                 raise ValueError("Missing required ‘file_text‘ for ’edit’ command.")

-            write_file(path_obj, file_text)

+            write_file(path_obj, kwargs[’file_text’])

             return f"File at {path} has been overwritten with new content."

+        elif command == "str_replace":

+            if ’old_str’ not in kwargs or ’new_str’ not in kwargs:

+                raise ValueError("Both ’old_str’ and ’new_str’ are required for string replacement.")

+            return str_replace(path_obj, kwargs[’old_str’], kwargs[’new_str’])

+

+        elif command == "insert":

+            if ’insert_line’ not in kwargs or ’new_str’ not in kwargs:

+                raise ValueError("Both ’insert_line’ and ’new_str’ are required for text insertion.")

+            return insert_text(path_obj, kwargs[’insert_line’], kwargs[’new_str’])

+

+        elif command == "undo_edit":

+            return undo_edit(path_obj)

+

         else:

             raise ValueError(f"Unknown command: {command}")

⬇
diff --git a/tools/edit.py b/tools/edit.py

index 87fa408..a12903c 100644

--- a/tools/edit.py

+++ b/tools/edit.py

@@ -117,7 +117,7 @@ def write_file(path: Path, content: str, save_history: bool = True):

                 if str(path) not in edit_history:

                     edit_history[str(path)] = []

                 edit_history[str(path)].append(path.read_text())

-

+

         path.write_text(content)

     except Exception as e:

         raise ValueError(f"Failed to write file: {e}")

@@ -172,17 +172,25 @@ def str_replace(path_obj: Path, old_str: str, new_str: str) -> str:

     return f"File at {path_obj} has been edited: replaced ’{old_str}’ with ’{new_str}’."

 def insert_text(path_obj: Path, insert_line: int, new_str: str) -> str:

-    """Insert text at specified line number."""

+    """Insert text at specified line number (1-based)."""

     content = read_file(path_obj)

     lines = content.splitlines()

-    if insert_line < 1 or insert_line > len(lines) + 1:

-        raise ValueError(f"Invalid insert line {insert_line} for file with {len(lines)} lines")

+    # Validate the insertion line number

+    if insert_line < 1:

+        raise ValueError(f"Invalid insert line {insert_line} - must be greater than 0")

+    if insert_line > len(lines) + 1:

+        raise ValueError(f"Invalid insert line {insert_line} - file only has {len(lines)} lines")

-    # Insert the new text at the specified line (adjusting for 0-based index)

-    lines.insert(insert_line - 1, new_str.rstrip("\n"))

-    new_content = "\n".join(lines) + "\n"

+    # Clean up the new text to remove any trailing newlines

+    new_text = new_str.rstrip(’\n’)

+    # Insert at the correct position (line numbers are 1-based, list indices are 0-based)

+    # Insert at index=insert_line, so it appears after the current line at that position

+    lines.insert(insert_line, new_text)

+

+    # Join lines with newline and add trailing newline

+    new_content = ’\n’.join(lines) + ’\n’

     write_file(path_obj, new_content)

     return f"File at {path_obj} has been edited: inserted text at line {insert_line}."

@@ -243,8 +251,4 @@ def tool_function(command: str, path: str, **kwargs) -> str:

             raise ValueError(f"Unknown command: {command}")

     except Exception as e:

-        return f"Error: {str(e)}"

-

-if __name__ == "__main__":

-    # Example usage

-    print(tool_function("view", "<local-home>/xx/dgm/coding_agent.py"))

\ No newline at end of file

+        return f"Error: {str(e)}"

\ No newline at end of file+

⬇
diff --git a/coding_agent.py b/coding_agent.py

index 6639abd..97f4b69 100644

--- a/coding_agent.py

+++ b/coding_agent.py

@@ -52,6 +52,10 @@ class SolutionAttempt:

     test_output: str  # Raw test output

     test_success: bool  # Whether tests passed

     test_stats: dict  # Test statistics (e.g., number of passed/failed tests)

+    error_messages: List[str] = None  # List of specific error messages

+    test_details: dict = None  # Detailed test information like specific test names and their status

+    execution_time: float = None  # Test execution time in seconds

+    attempt_number: int = None  # The attempt number in the sequence

 def get_thread_logger():

     """

@@ -150,12 +154,82 @@ class AgenticSystem:

         ]

         return new_msg_history

+    def extract_test_details(self, output: str) -> tuple[dict, List[str], dict]:

+        """Extract detailed test information from the output."""

+        error_messages = []

+        test_details = {}

+        stats = {"passed": 0, "failed": 0, "errors": 0, "total": 0, "skipped": 0}

+

+        # Split output into lines for analysis

+        lines = output.split("\n")

+

+        # Language-specific parsing

+        if self.language == "python":

+            for line in lines:

+                if "FAILED" in line and "::" in line:

+                    test_name = line.split("::")[1].split()[0]

+                    test_details[test_name] = "FAILED"

+                    stats["failed"] += 1

+                elif "PASSED" in line and "::" in line:

+                    test_name = line.split("::")[1].split()[0]

+                    test_details[test_name] = "PASSED"

+                    stats["passed"] += 1

+                elif "ERROR" in line and "::" in line:

+                    test_name = line.split("::")[1].split()[0]

+                    test_details[test_name] = "ERROR"

+                    stats["errors"] += 1

+                    # Extract error message

+                    if lines.index(line) + 1 < len(lines):

+                        error_messages.append(lines[lines.index(line) + 1])

+

+        elif self.language in ["javascript", "node"]:

+            current_test = None

+            for line in lines:

+                if line.startswith(’checkmark’):

+                    test_name = line.replace(’checkmark,’, ’’).strip()

+                    test_details[test_name] = "PASSED"

+                    stats["passed"] += 1

+                elif line.startswith(’x’):

+                    test_name = line.replace(’x’, ’’).strip()

+                    test_details[test_name] = "FAILED"

+                    stats["failed"] += 1

+                    current_test = test_name

+                elif current_test and (’Error:’ in line or ’AssertionError:’ in line):

+                    error_messages.append(f"{current_test}: {line.strip()}")

+

+        elif self.language == "rust":

+            for line in lines:

+                if "test" in line and "... ok" in line:

+                    test_name = line.split("test")[1].split("...")[0].strip()

+                    test_details[test_name] = "PASSED"

+                    stats["passed"] += 1

+                elif "test" in line and "... FAILED" in line:

+                    test_name = line.split("test")[1].split("...")[0].strip()

+                    test_details[test_name] = "FAILED"

+                    stats["failed"] += 1

+                elif "---- " in line and " stdout ----" in line:

+                    test_name = line.split("----")[1].split("stdout")[0].strip()

+                    if test_name in test_details and test_details[test_name] == "FAILED":

+                        error_messages.append(f"{test_name}: {next((l for l in lines[lines.index(line)+1:] if l.strip()), ’’)}")

+

+        # Generic counting for other languages or as fallback

+        if not any(stats.values()):

+            stats["passed"] = output.count("PASS") + output.count("ok")

+            stats["failed"] = output.count("FAIL") + output.count("not ok")

+            stats["errors"] = output.count("ERROR") + output.count("panic:")

+

+        stats["total"] = stats["passed"] + stats["failed"] + stats["errors"]

+

+        return stats, error_messages, test_details

+

     def run_tests(self) -> tuple[bool, str, dict]:

         """Run tests and return success status, output, and test statistics."""

+        import time

+

         success = False

         output = ""

-        stats = {"passed": 0, "failed": 0, "errors": 0, "total": 0}

-

+        start_time = time.time()

+

         try:

             for command in TEST_COMMANDS.get(self.language, []):

                 proc = subprocess.run(

@@ -169,34 +243,97 @@ class AgenticSystem:

                 success = proc.returncode == 0

                 if not success:

                     break

-

-            # Try to extract test statistics from output

-            # This is a simple example; you might want to add more sophisticated parsing

-            stats["passed"] = output.count("PASS") + output.count("ok")

-            stats["failed"] = output.count("FAIL") + output.count("not ok")

-            stats["errors"] = output.count("ERROR") + output.count("panic:")

-            stats["total"] = stats["passed"] + stats["failed"] + stats["errors"]

+

+            # Extract detailed test information

+            stats, error_messages, test_details = self.extract_test_details(output)

+            stats["execution_time"] = time.time() - start_time

+

+            # Enhance stats with extracted information

+            stats["error_messages"] = error_messages

+            stats["test_details"] = test_details

         except Exception as e:

             output = f"Error running tests: {str(e)}"

             success = False

+            stats = {

+                "passed": 0, "failed": 0, "errors": 1, "total": 1,

+                "execution_time": time.time() - start_time,

+                "error_messages": [str(e)],

+                "test_details": {}

+            }

         return success, output, stats

     def analyze_test_results(self, attempts: List[SolutionAttempt]) -> str:

-        """Analyze test results and create a summary for the agent."""

+        """Analyze test results and create a detailed summary for the agent."""

         summary = "# Test Results Analysis\n\n"

+        # Overall progress tracking

+        if len(attempts) > 1:

+            summary += "## Progress Overview\n"

+            first_attempt = attempts[0].test_stats

+            last_attempt = attempts[-1].test_stats

+

+            progress = {

+                "passed": last_attempt["passed"] - first_attempt["passed"],

+                "failed": first_attempt["failed"] - last_attempt["failed"],

+                "errors": first_attempt["errors"] - last_attempt["errors"]

+            }

+

+            summary += "Progress since first attempt:\n"

+            summary += f"- Additional passing tests: {progress[’passed’]}\n"

+            summary += f"- Reduced failures: {progress[’failed’]}\n"

+            summary += f"- Reduced errors: {progress[’errors’]}\n\n"

+

+        # Detailed attempt analysis

         for i, attempt in enumerate(attempts, 1):

             summary += f"## Attempt {i}\n"

             summary += f"Test Success: {attempt.test_success}\n"

-            summary += f"Test Stats: {json.dumps(attempt.test_stats, indent=2)}\n"

-            summary += "Key test output:\n‘‘‘\n"

-            # Extract relevant parts of test output (e.g., error messages)

-            key_output = "\n".join(line for line in attempt.test_output.split("\n")

-                                 if "FAIL" in line or "ERROR" in line or "PASS" in line)

-            summary += f"{key_output}\n‘‘‘\n\n"

-

+            summary += f"Execution Time: {attempt.test_stats.get(’execution_time’, ’N/A’):.2f}s\n"

+

+            # Test statistics

+            stats = attempt.test_stats

+            total = stats.get("total", 0) or 1  # Avoid division by zero

+            pass_rate = (stats.get("passed", 0) / total) * 100

+

+            summary += f"Pass Rate: {pass_rate:.1f}% ({stats.get(’passed’, 0)}/{total})\n"

+            summary += "Test Statistics:\n"

+            summary += f"- Passed: {stats.get(’passed’, 0)}\n"

+            summary += f"- Failed: {stats.get(’failed’, 0)}\n"

+            summary += f"- Errors: {stats.get(’errors’, 0)}\n"

+            summary += f"- Total: {total}\n\n"

+

+            # Error messages

+            if stats.get("error_messages"):

+                summary += "Error Messages:\n‘‘‘\n"

+                for error in stats["error_messages"][:5]:  # Limit to top 5 errors

+                    summary += f"{error}\n"

+                if len(stats["error_messages"]) > 5:

+                    summary += f"... and {len(stats[’error_messages’]) - 5} more errors\n"

+                summary += "‘‘‘\n\n"

+

+            # Test details

+            if stats.get("test_details"):

+                summary += "Individual Test Results:\n‘‘‘\n"

+                for test_name, result in stats["test_details"].items():

+                    summary += f"{result}: {test_name}\n"

+                summary += "‘‘‘\n\n"

+

+        # Recommendations for next attempt

+        if not attempts[-1].test_success:

+            summary += "## Recommendations for Next Attempt\n"

+            last_stats = attempts[-1].test_stats

+

+            if last_stats.get("errors", 0) > 0:

+                summary += "- Focus on resolving runtime errors first\n"
