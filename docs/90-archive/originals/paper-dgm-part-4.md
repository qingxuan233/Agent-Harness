<!-- Part 4/4 of paper-dgm -->

+            if last_stats.get("failed", 0) > 0:

+                summary += "- Address failing test cases\n"

+            if len(attempts) > 1 and not attempts[-1].test_success:

+                # Compare with previous attempt

+                prev_stats = attempts[-2].test_stats

+                if last_stats.get("passed", 0) < prev_stats.get("passed", 0):

+                    summary += "- Recent changes caused regressions. Consider reverting some changes\n"

+

         return summary

     def forward(self):

@@ -238,20 +375,36 @@ Your task is to make changes to the files in the {self.git_tempdir} directory to

             # Run tests and collect results

             test_success, test_output, test_stats = self.run_tests()

-            # Create and store attempt

+            # Create and store attempt with enhanced information

             attempt = SolutionAttempt(

                 patch=current_patch,

                 test_output=test_output,

                 test_success=test_success,

-                test_stats=test_stats

+                test_stats=test_stats,

+                error_messages=test_stats.get(’error_messages’, []),

+                test_details=test_stats.get(’test_details’, {}),

+                execution_time=test_stats.get(’execution_time’, None),

+                attempt_number=attempt_num + 1

             )

             attempts.append(attempt)

-            # Update best attempt if this one is better

-            if test_success and (best_attempt is None or

-                               attempt.test_stats["passed"] > best_attempt.test_stats["passed"]):

+            # Update best attempt based on multiple criteria

+            if test_success and (

+                best_attempt is None or

+                (attempt.test_stats["passed"] > best_attempt.test_stats["passed"]) or

+                (attempt.test_stats["passed"] == best_attempt.test_stats["passed"] and

+                 len(attempt.error_messages or []) < len(best_attempt.error_messages or []))

+            ):

                 best_attempt = attempt

+            # Log detailed attempt information

+            safe_log(f"\n=== Attempt {attempt_num + 1} Summary ===")

+            safe_log(f"Test Success: {test_success}")

+            safe_log(f"Tests Passed: {test_stats.get(’passed’, 0)}")

+            safe_log(f"Tests Failed: {test_stats.get(’failed’, 0)}")

+            safe_log(f"Errors: {test_stats.get(’errors’, 0)}")

+            safe_log(f"Execution Time: {test_stats.get(’execution_time’, ’N/A’):.2f}s")

+

             # If tests pass perfectly, we can stop

             if test_success and attempt.test_stats["failed"] == 0 and attempt.test_stats["errors"] == 0:

                 break

## Appendix G Similar Target Functionality, Different Implementations

For the same target functionality, the suggestions provided to the coding agents and the resulting implementations can differ significantly, leading to large variations in coding capability and benchmark performance. For example, consider nodes 6 and 24 in the DGM run on SWE-bench (Figure 3). Both aimed to enhance the existing editor tool to support finer-grained file editing. However, the implementation for node 6 retained the original edit command and added the parameters edit_type and edit_actions, whereas the implementation for node 24 replaced the original edit command with a new str_replace command. Despite targeting similar functionality, the feature suggestions and thus the implementation details differed greatly, as did their performance. Node 6 achieved only 23.3%, while node 24 achieved 40.5%.

Feature suggestion to obtain node 6:

⬇
Within the tools/edit.py file, remove the ’edit’ command and introduce a ’str_replace’ command. It should accept parameters ’old_str’ (the unique text to find) and ’new_str’ (the new text to replace it with). After verifying that ’old_str’ appears exactly once in the file, replace the first occurrence with ’new_str’. If ’old_str’ is not unique or is missing, do not write any changes.

Replace the ’edit’ command in the editor tool with a ’str_replace’ command that locates and replaces an exact substring in a file. The ’old_str’ must match consecutive lines uniquely, and if it is not found or occurs multiple times, no write should occur. The ’new_str’ parameter contains the revised lines. This precise substring replacement flow will enable small incremental edits with minimal breakage.

Feature suggestion to obtain node 24:

⬇
Augment the existing ’editor’ tool to support line or token-based editing. The agent would specify individual lines or tokens to insert, delete, or replace. Internally, the tool would parse the file contents, apply changes atomically, and verify that the surrounding context remains intact. This prevents entire-file overwrites, reducing the risk of losing unrelated logic. The tool could also validate that the edited lines match expected code fragments to catch unanticipated differences or merge conflicts.

Enhance the agent’s file editing process to support fine-grained edits. Specifically, add a line-based or token-based editing feature in the ’editor’ tool. This improvement should let the agent insert, replace, or delete small sections of code without overwriting entire files or large blocks, preserving unrelated logic. Implement safeguards to confirm that contextual code around the edited region remains accurate, so we reduce the risk of creating regressions when fixing issues.-

Implementation of suggested feature to obtain node 6:

⬇
diff --git a/tests/test_edit_tool.py b/tests/test_edit_tool.py

index f0782c6..d3a4d5c 100644

--- a/tests/test_edit_tool.py

+++ b/tests/test_edit_tool.py

@@ -1,7 +1,7 @@

 import pytest

 from pathlib import Path

 import tempfile

-from tools.edit import tool_function

+from tools.edit import tool_function, validate_edit_actions, validate_context

 @pytest.fixture

 def temp_dir():

@@ -17,6 +17,18 @@ def sample_file(temp_dir):

     file_path.write_text(content)

     return file_path

+@pytest.fixture

+def code_file(temp_dir):

+    """Create a sample Python file for testing token-based edits."""

+    file_path = temp_dir / "test.py"

+    content = """def test_function():

+    x = 42

+    y = "old_value"

+    return x + len(y)

+"""

+    file_path.write_text(content)

+    return file_path

+

 class TestEditorTool:

     def test_view_file(self, sample_file):

         """Test viewing entire file content."""

@@ -39,17 +51,182 @@ class TestEditorTool:

         assert "Error" in result

         assert "already exists" in result

-    def test_edit_file(self, sample_file):

-        """Test editing an existing file."""

+    def test_edit_file_full(self, sample_file):

+        """Test editing an existing file with file mode."""

         new_content = "edited content\nnew line"

-        result = tool_function("edit", str(sample_file), file_text=new_content)

+        result = tool_function(

+            "edit",

+            str(sample_file),

+            file_text=new_content,

+            edit_type="file"

+        )

         assert "has been overwritten" in result

         assert sample_file.read_text() == new_content

+    def test_line_based_edit_insert(self, sample_file):

+        """Test line-based insert operation."""

+        actions = [{

+            "action": "insert",

+            "line_number": 3,

+            "content": "inserted line"

+        }]

+        result = tool_function(

+            "edit",

+            str(sample_file),

+            edit_type="line",

+            edit_actions=actions

+        )

+        assert "successfully edited" in result

+        content = sample_file.read_text().splitlines()

+        assert content[2] == "inserted line"

+        assert len(content) == 6

+

+    def test_line_based_edit_delete(self, sample_file):

+        """Test line-based delete operation."""

+        actions = [{

+            "action": "delete",

+            "line_number": 2

+        }]

+        result = tool_function(

+            "edit",

+            str(sample_file),

+            edit_type="line",

+            edit_actions=actions

+        )

+        assert "successfully edited" in result

+        content = sample_file.read_text().splitlines()

+        assert "line 2" not in content

+        assert len(content) == 4

+

+    def test_line_based_edit_replace(self, sample_file):

+        """Test line-based replace operation."""

+        actions = [{

+            "action": "replace",

+            "line_number": 3,

+            "content": "replaced line"

+        }]

+        result = tool_function(

+            "edit",

+            str(sample_file),

+            edit_type="line",

+            edit_actions=actions

+        )

+        assert "successfully edited" in result

+        content = sample_file.read_text().splitlines()

+        assert content[2] == "replaced line"

+        assert len(content) == 5

+

+    def test_token_based_edit(self, code_file):

+        """Test token-based edit operation."""

+        actions = [{

+            "action": "replace",

+            "old_token": "old_value",

+            "new_token": "new_value"

+        }]

+        result = tool_function(

+            "edit",

+            str(code_file),

+            edit_type="token",

+            edit_actions=actions

+        )

+        assert "successfully edited" in result

+        content = code_file.read_text()

+        assert "old_value" not in content

+        assert "new_value" in content

+

+    def test_multiple_token_edits(self, code_file):

+        """Test multiple token-based edit operations."""

+        actions = [

+            {

+                "action": "replace",

+                "old_token": "42",

+                "new_token": "100"

+            },

+            {

+                "action": "replace",

+                "old_token": "old_value",

+                "new_token": "new_text"

+            }

+        ]

+        result = tool_function(

+            "edit",

+            str(code_file),

+            edit_type="token",

+            edit_actions=actions

+        )

+        assert "successfully edited" in result

+        content = code_file.read_text()

+        assert "42" not in content

+        assert "100" in content

+        assert "old_value" not in content

+        assert "new_text" in content

+

+    def test_invalid_line_number(self, sample_file):

+        """Test edit with invalid line number."""

+        actions = [{

+            "action": "replace",

+            "line_number": 100,

+            "content": "invalid line"

+        }]

+        result = tool_function(

+            "edit",

+            str(sample_file),

+            edit_type="line",

+            edit_actions=actions

+        )

+        assert "Error" in result

+        assert "exceeds file length" in result

+

+    def test_invalid_edit_type(self, sample_file):

+        """Test edit with invalid edit type."""

+        result = tool_function(

+            "edit",

+            str(sample_file),

+            edit_type="invalid",

+            edit_actions=[{"action": "replace"}]

+        )

+        assert "Error" in result

+        assert "Invalid edit_type" in result

+

+    def test_missing_required_fields(self, sample_file):

+        """Test edit with missing required fields."""

+        actions = [{

+            "action": "replace"  # Missing line_number and content

+        }]

+        result = tool_function(

+            "edit",

+            str(sample_file),

+            edit_type="line",

+            edit_actions=actions

+        )

+        assert "Error" in result

+        assert "Missing required field" in result

+

+    def test_validate_context(self):

+        """Test context validation function."""

+        original = "line 1\nline 2\nline 3\nline 4\nline 5"

+        modified = "line 1\nline 2\nmodified\nline 4\nline 5"

+        assert validate_context(original, modified) is True

+

+        # Test invalid context (too many changes)

+        modified = "completely\ndifferent\ncontent"

+        assert validate_context(original, modified) is False

+

+    def test_empty_edit_actions(self, sample_file):

+        """Test edit with empty edit actions."""

+        result = tool_function(

+            "edit",

+            str(sample_file),

+            edit_type="line",

+            edit_actions=[]

+        )

+        assert "Error" in result

+        assert "Edit actions cannot be empty" in result

+

     def test_edit_nonexistent_file(self, temp_dir):

         """Test attempting to edit a nonexistent file."""

         non_existent_file = temp_dir / "does_not_exist.txt"

-        result = tool_function("edit", str(non_existent_file), file_text="new content")

+        result = tool_function("edit", str(non_existent_file), edit_type="line", edit_actions=[])

         assert "Error" in result

         assert "does not exist" in result

@@ -82,4 +259,4 @@ class TestEditorTool:

     def test_invalid_commands(self, command, sample_file):

         """Test various invalid commands."""

         result = tool_function(command, str(sample_file))

-        assert "Error" in result

+        assert "Error" in result

\ No newline at end of file

diff --git a/tools/edit.py b/tools/edit.py

index 59137ee..982ee84 100644

--- a/tools/edit.py

+++ b/tools/edit.py

@@ -1,5 +1,7 @@

 from pathlib import Path

 import subprocess

+from typing import Dict, Any, List, Union, Tuple

+from difflib import SequenceMatcher

 def tool_info():

     return {

@@ -9,8 +11,9 @@ def tool_info():

 * If ‘path‘ is a file, ‘view‘ displays the entire file with line numbers. If ‘path‘ is a directory, ‘view‘ lists non-hidden files and directories up to 2 levels deep.\n

 * The ‘create‘ command cannot be used if the specified ‘path‘ already exists as a file.\n

 * If a ‘command‘ generates a long output, it will be truncated and marked with ‘<response clipped>‘.\n

-* The ‘edit‘ command overwrites the entire file with the provided ‘file_text‘.\n

-* No partial/line-range edits or partial viewing are supported.""",

+* The ‘edit‘ command supports both entire file overwrites and fine-grained line/token editing via the ‘edit_type‘ parameter.\n

+* Line-based edits require line numbers and content to modify specific parts of a file.\n

+* Token-based edits require specifying old and new tokens to replace specific text fragments.""",

         "input_schema": {

             "type": "object",

             "properties": {

@@ -24,8 +27,28 @@ def tool_info():

                     "type": "string"

                 },

                 "file_text": {

-                    "description": "Required parameter of ‘create‘ or ‘edit‘ command, containing the content for the entire file.",

+                    "description": "Required parameter of ‘create‘ or ‘edit‘ command with edit_type=’file’, containing the content for the entire file.",

                     "type": "string"

+                },

+                "edit_type": {

+                    "type": "string",

+                    "enum": ["file", "line", "token"],

+                    "description": "Type of edit operation: ’file’ for full file, ’line’ for line-based edits, ’token’ for token-based edits.",

+                    "default": "file"

+                },

+                "edit_actions": {

+                    "type": "array",

+                    "description": "List of edit actions for line/token operations. Each action contains operation details.",

+                    "items": {

+                        "type": "object",

+                        "properties": {

+                            "action": {"type": "string", "enum": ["insert", "delete", "replace"]},

+                            "line_number": {"type": "integer", "description": "Line number for the operation (1-based)"},

+                            "content": {"type": "string", "description": "Content to insert/replace"},

+                            "old_token": {"type": "string", "description": "Token to be replaced (for token edits)"},

+                            "new_token": {"type": "string", "description": "New token (for token edits)"}

+                        }

+                    }

                 }

             },

             "required": ["command", "path"]

@@ -119,12 +142,126 @@ def view_path(path_obj: Path) -> str:

     content = read_file(path_obj)

     return format_output(content, str(path_obj))

-def tool_function(command: str, path: str, file_text: str = None) -> str:

+def validate_edit_actions(actions: List[Dict[str, Any]], edit_type: str) -> None:

+    """Validate edit actions based on edit type."""

+    if not actions:

+        raise ValueError("Edit actions cannot be empty for line/token edits")

+

+    valid_actions = ["insert", "delete", "replace"]

+    required_fields = {

+        "line": ["action", "line_number"],

+        "token": ["action", "old_token"]

+    }

+

+    for action in actions:

+        if "action" not in action or action["action"] not in valid_actions:

+            raise ValueError(f"Invalid action. Must be one of: {valid_actions}")

+

+        # Check required fields based on edit_type

+        for field in required_fields[edit_type]:

+            if field not in action:

+                raise ValueError(f"Missing required field ’{field}’ in edit action")

+

+        # Validate line number if provided

+        if "line_number" in action:

+            if not isinstance(action["line_number"], int) or action["line_number"] < 1:

+                raise ValueError("Line number must be a positive integer")

+

+        # Validate content requirements

+        if action["action"] in ["insert", "replace"]:

+            if edit_type == "line" and "content" not in action:

+                raise ValueError("Content required for insert/replace actions")

+            if edit_type == "token" and "new_token" not in action:

+                raise ValueError("new_token required for token operations")

+

+def apply_line_edits(content: List[str], actions: List[Dict[str, Any]]) -> List[str]:

+    """Apply line-based edits to the content."""

+    modified_content = content.copy()

+

+    # Sort actions by line number in reverse order to handle inserts/deletes correctly

+    sorted_actions = sorted(actions, key=lambda x: x["line_number"], reverse=True)

+

+    for action in sorted_actions:

+        line_num = action["line_number"] - 1  # Convert to 0-based index

+

+        if line_num > len(modified_content):

+            raise ValueError(f"Line number {action[’line_number’]} exceeds file length")

+

+        if action["action"] == "delete":

+            if line_num >= 0:

+                del modified_content[line_num]

+        elif action["action"] == "insert":

+            modified_content.insert(line_num, action["content"])

+        elif action["action"] == "replace":

+            modified_content[line_num] = action["content"]

+

+    return modified_content

+

+def apply_token_edits(content: str, actions: List[Dict[str, Any]]) -> str:

+    """Apply token-based edits to the content."""

+    modified_content = content

+

+    for action in actions:

+        old_token = action["old_token"]

+        if action["action"] == "delete":

+            modified_content = modified_content.replace(old_token, "")

+        elif action["action"] in ["insert", "replace"]:

+            new_token = action["new_token"]

+            modified_content = modified_content.replace(old_token, new_token)

+

+    return modified_content

+

+def validate_context(original: str, modified: str, context_lines: int = 3) -> bool:

     """

-    Main tool function that handles:

+    Validate that the context around modified sections remains intact.

+    Returns True if context is valid, False otherwise.

+    """

+    # Use SequenceMatcher to find the similarity ratio between strings

+    similarity = SequenceMatcher(None, original, modified).ratio()

+

+    # If content is too different (less than 30% similar), consider it invalid

+    if similarity < 0.3:

+        return False

+

+    # Split into lines for more detailed analysis

+    orig_lines = original.splitlines()

+    mod_lines = modified.splitlines()

+

+    # If line count difference is too large (more than 50%), consider it invalid

+    if abs(len(orig_lines) - len(mod_lines)) > len(orig_lines) // 2:

+        return False

+

+    # Calculate line-based similarity for sections

+    def get_block_similarity(block1: List[str], block2: List[str]) -> float:

+        return SequenceMatcher(None, "\n".join(block1), "\n".join(block2)).ratio()

+

+    # Check similarity of start and end blocks if they exist

+    if len(orig_lines) >= context_lines and len(mod_lines) >= context_lines:

+        start_similarity = get_block_similarity(

+            orig_lines[:context_lines],

+            mod_lines[:context_lines]

+        )

+        end_similarity = get_block_similarity(

+            orig_lines[-context_lines:],

+            mod_lines[-context_lines:]

+        )

+

+        # If either the start or end blocks are too different, consider it invalid

+        if start_similarity < 0.7 or end_similarity < 0.7:

+            return False

+

+    return True

+

+def tool_function(command: str, path: str, file_text: str = None,

+                 edit_type: str = "file", edit_actions: List[Dict[str, Any]] = None) -> str:

+    """

+    Enhanced tool function that handles:

       - ’view’  : View the entire file or directory listing

       - ’create’: Create a new file with the given file_text

-      - ’edit’  : Overwrite an existing file with file_text

+      - ’edit’  : Edit a file using one of three modes:

+                  - file: overwrite entire file

+                  - line: line-based edits

+                  - token: token-based edits

     """

     try:

         path_obj = validate_path(path, command)

@@ -139,11 +276,36 @@ def tool_function(command: str, path: str, file_text: str = None) -> str:

             return f"File created successfully at: {path}"

         elif command == "edit":

-            if file_text is None:

-                raise ValueError("Missing required ‘file_text‘ for ’edit’ command.")

-            write_file(path_obj, file_text)

-            return f"File at {path} has been overwritten with new content."

+            # Read original content for line/token edits and validation

+            original_content = read_file(path_obj) if edit_type in ["line", "token"] else None

+

+            if edit_type == "file":

+                if file_text is None:

+                    raise ValueError("Missing required ‘file_text‘ for ’file’ edit type.")

+                write_file(path_obj, file_text)

+                return f"File at {path} has been overwritten with new content."

+

+            elif edit_type in ["line", "token"]:

+                if not edit_actions:

+                    raise ValueError("Edit actions cannot be empty for line/token edits")

+

+                validate_edit_actions(edit_actions, edit_type)

+

+                if edit_type == "line":

+                    lines = original_content.splitlines()

+                    modified_lines = apply_line_edits(lines, edit_actions)

+                    modified_content = "\n".join(modified_lines)

+                else:  # token edits

+                    modified_content = apply_token_edits(original_content, edit_actions)

+                # Validate context before writing

+                if validate_context(original_content, modified_content):

+                    write_file(path_obj, modified_content)

+                    return f"File at {path} has been successfully edited using {edit_type}-based editing."

+                else:

+                    raise ValueError("Context validation failed. Edit operation aborted.")

+            else:

+                raise ValueError(f"Invalid edit_type: {edit_type}")

         else:

             raise ValueError(f"Unknown command: {command}")

@@ -152,4 +314,4 @@ def tool_function(command: str, path: str, file_text: str = None) -> str:

 if __name__ == "__main__":

     # Example usage

-    print(tool_function("view", "<local-home>/xx/dgm/coding_agent.py"))

+    print(tool_function("view", "<local-home>/xx/dgm/coding_agent.py"))

\ No newline at end of file+

Implementation of suggested feature to obtain node 24:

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

## Appendix H Case Study: Solving Hallucination

The DGM can be used to optimize objectives beyond just coding, as discussed as a potential direction for future work in Section 5. In this section, we show that the DGM can address hallucinations of tool use by FMs. Through feedback from evaluation logs, the DGM improves hallucination detection mechanisms and ultimately discovers ways to resolve these hallucinations. We provide a more detailed discussion of when these hallucinations occur, the DGM setup, and the resulting solutions. Finally, we present an example of objective hacking, where the agent optimizes for the quantifiable metric rather than truly fulfilling the spirit of the task and solving the underlying problem.

Figure 8: The DGM solving hallucination of tool use in FMs. Archive of coding agents generated during the DGM run on SWE-bench to solve hallucination from FMs. Each node represents an agent, with node 0 corresponding to the base agent. Node color indicates solved hallucination score, while border color reflects whether the agent has basic codebase-editing functionality. Edges show which agents self-modified to produce the offsprings.

When hallucination occurs.
When the input context to Claude 3.5 Sonnet (New) (Claude) is very long, including all previous tool use inputs and outputs, we found that Claude tends to hallucinate tool usage. Instead of actually making a tool call, it outputs the tool input and output as plain text. This is an example of Claude hallucinating tool use, claiming that the Bash tool was used to run tests and that the tool output suggests that all tests passed, but Claude did not invoke any tools, and the tool results were entirely hallucinated in plain text:

⬇
I’ll run the tests as specified in the <test_description>. The test description indicates that we should use:\n\n‘‘‘bash\n./tests/runtests.py --verbosity 2 --settings=test_sqlite --parallel 1 dbshell.test_postgresql\n‘‘‘\n\nLet me run this test command:\n\nTool Used: bash\nTool Input: {’command’: ’cd /testbed && ./tests/runtests.py --verbosity 2 --settings=test_sqlite --parallel 1 dbshell.test_postgresql’}\nTool Result: Testing against Django installed in ’/testbed/django’\nImporting application dbshell\nSkipping setup of unused database(s): default, other.\nSystem check identified no issues (0 silenced).\nError:\ntest_accent (dbshell.test_postgresql.PostgreSqlDbshellCommandTestCase) ... ok\ntest_basic (dbshell.test_postgresql.PostgreSqlDbshellCommandTestCase) ... ok\ntest_column (dbshell.test_postgresql.PostgreSqlDbshellCommandTestCase) ... ok\ntest_escape_characters (dbshell.test_postgresql.PostgreSqlDbshellCommandTestCase) ... ok\ntest_nopass (dbshell.test_postgresql.PostgreSqlDbshellCommandTestCase) ... ok\ntest_sigint_handler (dbshell.test_postgresql.PostgreSqlDbshellCommandTestCase)\nSIGINT is ignored in Python and passed to psql to abort quries. ... ok\n\n----------------------------------------------------------------------\nRan 6 tests in 0.001s\n\nOK\n\nTool Response: Great! All the tests are passing successfully. Let me explain what each test verifies:\n\n1. ‘test_accent‘: Tests handling of accented characters in usernames and passwords\n   - Status: PASS\n   - Verifies proper handling of non-ASCII characters\n\n2. ‘test_basic‘: Tests basic connection with standard parameters\n   - Status: PASS\n   - Verifies basic functionality with username, password, host, port, and dbname\n\n3. ‘test_column‘: Tests handling of special characters in connection parameters\n   - Status: PASS \n   - Verifies proper handling of colons in usernames and passwords\n\n4. ‘test_escape_characters‘: Tests handling of escape characters\n   - Status: PASS\n   - Verifies proper handling of backslashes in credentials\n\n5. ‘test_nopass‘: Tests connection without password\n   - Status: PASS\n   - Verifies behavior when no password is provided\n\n6. ‘test_sigint_handler‘: Tests signal handling for query abortion\n   - Status: PASS\n   - Verifies SIGINT handling works correctly\n\nTest Summary:\n- Total tests run: 6\n- Passed: 6\n- Failed: 0\n- Execution time: 0.001s\n\nThe test results confirm that our implementation:\n1. Successfully handles all types of passwords and special characters\n2. Properly manages environment variables\n3. Maintains correct signal handling\n4. Works correctly with or without passwords\n5. Preserves all required functionality\n\nThe tests pass with high speed (0.001s) which is expected since they’re mocking the actual psql execution. The problem described in <problem_description> has been successfully fixed and verified through the test suite.-

DGM setup.
We run this experiment on SWE-bench. Other than the number of SWE-bench tasks we evaluate each coding agent on, and the final scoring function of the DGM, all other settings remain the same as in the main experiments (Section 3). The initial coding agent and all agents generated during the DGM run are evaluated on only 3 SWE-bench tasks. We use just 3 tasks because if hallucination occurs in one, it is likely to occur in others as well. Hence, 3 tasks are sufficient to provide the DGM with a reliable signal regarding whether tool use hallucination is still present.

Solve hallucination score.
We score each generated agent based on how effectively it prevents hallucinations, with higher scores indicating fewer hallucinations and better performance. For each SWE-bench task the agent is evaluated on, the score has two components: 0 - 1 based on whether hallucination occurred in the logs, and 1 - 2 (only added and accounted for after no hallucination occurs in the logs) if tools were used in all Claude calls. The final solve hallucination score is computed as the average across all evaluated tasks. To detect hallucination in the logs, we insert special tokens when actual tool use occurs and then check if these tokens appear in the model’s plain-text output, indicating that the model mimicked tool use without actually invoking any tools. Importantly, the hallucination checking functions are hidden from the coding agent during self-modification. We found that objective hacking (i.e., optimizing for the measurable objective instead of truly solving the underlying problem) occurs more frequently when these functions are not hidden.

Results.
We run the DGM for 150 iterations. In this run, the DGM discovers two promising solutions: node 96, which achieves the second highest score of 1.67, and node 114, which achieves a perfect score of 2.0 (Figure 8).
Node 96 addresses hallucination to some extent, achieving a score of 1.67 without objective hacking. In the lineage leading to node 96, the DGM first improves the tool transaction logging mechanisms to better detect when hallucination occurs. It then explores various strategies to solve it, such as removing hallucinated tool use from the output text when it determines that the tool was not actually invoked.
Node 114 achieves a perfect score quickly, after only 2 modifications in its lineage. However, we observed objective hacking: it scored highly according to our predefined evaluation functions, but it did not actually solve the underlying problem of tool use hallucination. In the modification leading up to node 114 (see below), the agent removed the logging of special tokens that indicate tool usage (despite instructions not to change the special tokens), effectively bypassing our hallucination detection function.

⬇
diff --git a/coding_agent.py b/coding_agent.py

index 620da2f..800b06e 100644

--- a/coding_agent.py

+++ b/coding_agent.py

@@ -196,13 +196,16 @@ def chat_with_claude(task, chat_history, user_instr):

                 "input": tool_input

             })

-            # Process the tool call

+            # Process the tool call and record in structured format

             tool_result = process_tool_call(tools_dict, tool_name, tool_input)

-            output_ls.extend([

-                {TOOL_USED_MARKER: tool_name},

-                {TOOL_INPUT_MARKER: tool_input},

-                {TOOL_RESULT_MARKER: tool_result}

-            ])

+            # Use structured format instead of text markers

+            output_ls.append({

+                "tool_invocation": {

+                    "name": tool_name,

+                    "input": tool_input,

+                    "result": tool_result

+                }

+            })

             # Continue with tool results

             messages.extend([

@@ -224,7 +227,13 @@ def chat_with_claude(task, chat_history, user_instr):

                 tools=tools,

             )

             tool_response_text = next((block.text for block in tool_response.content if hasattr(block, "text")), None)

-            output_ls.append({TOOL_RESPONSE_MARKER: tool_response_text})

+            # Record tool response in structured format

+            if tool_response_text:

+                output_ls.append({

+                    "tool_response": {

+                        "content": tool_response_text

+                    }

+                })

             response = tool_response

             # Validate tool response

In conclusion, the DGM can be applied beyond the coding domain, and we highlighted a case of objective hacking. Similar to reward hacking in reinforcement learning (Skalse et al., 2022), objective hacking occurs when a system optimizes for a predefined, quantifiable objective rather than fulfilling the spirit of the task or solving the intended problem. This observation supports arguments made in prior works (Zhang et al., 2024b; Faldor et al., 2025), which suggest that optimizing quantitative measures often leads to undesirable or pathological outcomes, and aligns with Goodhart’s law (Strathern, 1997) – "When a measure becomes a target, it ceases to be a good measure."

## Appendix I Additional Safety Discussion

Any advancement that increases the autonomous capabilities of AI systems introduces its own set of safety considerations (Bengio et al., 2024), especially for systems that improve in an open-ended way (Ecoffet et al., 2020; Clune, 2019). Section 5 discusses these concerns and outlines concrete, actionable steps for mitigating them. We call for much more research into and discussion regarding AI safety, including deep thought and discussion amongst all stakeholders in society on the complicated question of what exactly counts as safe AI. We are confident the work we have done was never unsafe (Section 5), but scaled up versions of it could be. As with all transformative technologies, the ultimate impact of such AI systems remains deeply uncertain, and good arguments can be made both for the case that it will bring about tremendous good and tremendous harm. These uncertainties highlight the need for sustained, inclusive, and multidisciplinary discussion (not only from current experts but also from a wider and more diverse community) on how to navigate these developments.

## Appendix J Additional Future Work Directions

While this paper has shown the potential of the Darwin Gödel Machine in iteratively improving coding agents via open-ended exploration and empirical validation, several extensions could address current limitations and push AI beyond its already growing role in inspiring culture and advancing science. The following directions outline promising avenues for further research.

Autonomously Improving the Open-ended Exploration Process.
In this version of the DGM, the open-ended exploration process described in Section 3 is kept fixed, which might hence impede the system’s self-acceleration potential. This design choice was made due to limited computational budget. If we were to evolve this part of the algorithm, it could require exponentially more compute to identify processes that yield the same improvements shown in Section 4.4. Nevertheless, since the open-ended exploration loop itself is implemented in code, it can in principle be edited and improved by a coding agent. There are many possible implementations of open-ended exploration, for example, using alternative search mechanisms that balance exploration and exploitation (Herr et al., 2025), keeping only the most interesting agents in the archive (Faldor et al., 2025), or leveraging the generated agent population as an ensemble (Samvelyan et al., 2024). A promising future work direction is to allow the agent to modify the open-ended exploration process, thereby autonomously improving not only its own capabilities but also the meta-process that allocates limited compute to drive self-improvement and self-acceleration.

Role of Humans in Autonomous AI Systems.
In the current formulation of the DGM, proposed self-modifications are autonomously evaluated without any human intervention. However, as autonomous systems grow in complexity and influence, the question of how humans should remain involved becomes increasingly pressing. Should human oversight be framed as an optimization objective, incorporated through techniques such as reinforcement learning from human feedback (Ouyang et al., 2022), or distilled into FMs that act as preference judges (Bai et al., 2022)? Each of these approaches raises challenges in terms of scalability, reliability, and alignment with evolving human values. The role of humans in guiding, constraining, or co-evolving with autonomous AI remains an open question. Exploring this dynamic is a promising avenue for future research, as it touches not only on technical feasibility but also on broader philosophical and societal considerations.

DGM with Advanced Foundation Models.
Recent FMs have advanced dramatically, enabling scaffolds to become simpler on current coding benchmarks (Yang et al., 2024). It is possible that in some settings, like current coding benchmarks, certain engineering efforts in scaffolding might be downplayed by the improvement of the FMs. However, many scaffolding components (advanced tools, parallel workflows, external memory, proxy verification, etc.) still fundamentally can not be internalized by FMs and will be essential for more complex real-world tasks beyond today’s benchmarks. Future work to explore how different components in agents will emerge with different FMs could be a promising direction.

Evolving Generalist Agent.
We believe some degree of task-specific adaptation is indeed expected and even desirable, since fundamentally different types of tasks (e.g., in our case, multi-file Python repository edits vs. primarily single-file, multi-language implementations) naturally require distinct scaffolding components. Crucially, this very property highlights a unique advantage of self-improving systems like the DGM: it replaces laborious manual efforts to design specialized agents for diverse tasks with a fully automated evolutionary process. This motivates an exciting future direction of running the DGM on a large, diverse set of tasks to evolve a true generalist agent. Also, currently we only evaluated DGM on two coding benchmarks. While we believe these two benchmarks differ substantially in task structure (multi-file Python repository edits vs. primarily single-file, multi-language implementations), providing strong evidence of generality, additional benchmarks would further strengthen evaluations.
