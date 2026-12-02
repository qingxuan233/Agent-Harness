# alone
read: CONVENTIONS.md

# multiple files
read: [CONVENTIONS.md, anotherfile.txt]

##

     Example

See below for an example of how the conventions can affect the code
that aider writes.

>

$ aider –read CONVENTIONS.md useragent.py

Aider v0.24.2-dev
Added CONVENTIONS.md to the chat.
Added useragent.py to the chat.

####

     write a function that uses httpbin to check the user agent on the request. return the ua.

To fulfill your request, I will:

- Add an import for httpx.

- Write a function named check_user_agent that makes a GET request to httpbin.org/user-agent and returns the user agent string.

Here is the diff for the useragent.py file:

--- useragent.py
+++ useragent.py
@@ ... @@
+import httpx
+
+def check_user_agent() -> str:
+    response = httpx.get('https://httpbin.org/user-agent')
+    return response.json()['user-agent']

This function uses httpx to make a GET request to httpbin.org/user-agent, which returns a JSON response containing the user agent of the HTTP client. The function then extracts the user agent string from the JSON response and returns it.

>

Applied edit to useragent.py

GPT correctly used httpx and provided type hints.
See below for the transcript of this same
coding task conducted without
using CONVENTIONS.md.
In this case, GPT used requests and skipped types,
which is perhaps more typical in small python scripts.

>

$ aider useragent.py

Aider v0.24.2-dev
Added useragent.py to the chat.

####

     write a function that uses httpbin to check the user agent on the request. return the ua.

--- /dev/null
+++ useragent.py
@@ ... @@
+import requests
+
+def check_user_agent():
+    response = requests.get('https://httpbin.org/user-agent')
+    user_agent = response.json().get('user-agent')
+    return user_agent

>

Applied edit to useragent.py
