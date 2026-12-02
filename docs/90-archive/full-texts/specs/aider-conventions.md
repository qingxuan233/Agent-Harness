# Aider 工程约定加载规范（CONVENTIONS.md）

> 原文存档：[英文原件](../../originals/spec-aider.md) ｜ 归档性质：完整汉化规范全文（供人类深度学习参考）

---

## 1. 配置文件中的约定文件声明

在 Aider 配置文件（如 `.aider.conf.yml`）中，可通过 `read` 字段指定在会话启动时自动加载的工程约定文件：

```yaml
# 单个文件
read: CONVENTIONS.md

# 多个文件
read: [CONVENTIONS.md, anotherfile.txt]
```

---

## 2. 示例（Example）

以下示例展示了工程约定（conventions）如何直接影响 Aider 所编写的代码。

### 2.1 显式加载 `CONVENTIONS.md` 的会话轨迹

```text
$ aider –read CONVENTIONS.md useragent.py

Aider v0.24.2-dev
已将 CONVENTIONS.md 添加到对话中。（Added CONVENTIONS.md to the chat.）
已将 useragent.py 添加到对话中。（Added useragent.py to the chat.）
```

**用户指令**：

> 编写一个函数，使用 httpbin 检查请求中的 User-Agent，并返回该 UA。（write a function that uses httpbin to check the user agent on the request. return the ua.）

**模型响应与变更**：

为满足你的请求，我将执行以下操作：

- 添加对 `httpx` 的导入。
- 编写名为 `check_user_agent` 的函数，向 `httpbin.org/user-agent` 发起 GET 请求并返回 User-Agent 字符串。

以下是 `useragent.py` 文件的差异补丁（diff）：

```diff
--- useragent.py
+++ useragent.py
@@ ... @@
+import httpx
+
+def check_user_agent() -> str:
+    response = httpx.get('https://httpbin.org/user-agent')
+    return response.json()['user-agent']
```

该函数使用 `httpx` 向 `httpbin.org/user-agent` 发起 GET 请求，返回的 JSON 响应中包含 HTTP 客户端的 User-Agent；随后函数从 JSON 响应中提取 User-Agent 字符串并将其返回。

```text
已将编辑应用到 useragent.py（Applied edit to useragent.py）
```

GPT 正确地采用了 `httpx` 并提供了类型注解（type hints）。

### 2.2 未使用 `CONVENTIONS.md` 的对照会话轨迹

以下为未使用 `CONVENTIONS.md` 时执行相同编码任务的会话记录。在此情况下，GPT 选用了 `requests` 并省略了类型注解——这在小型 Python 脚本中或许更为常见。

```text
$ aider useragent.py

Aider v0.24.2-dev
已将 useragent.py 添加到对话中。（Added useragent.py to the chat.）
```

**用户指令**：

> 编写一个函数，使用 httpbin 检查请求中的 User-Agent，并返回该 UA。（write a function that uses httpbin to check the user agent on the request. return the ua.）

**模型变更**：

```diff
--- /dev/null
+++ useragent.py
@@ ... @@
+import requests
+
+def check_user_agent():
+    response = requests.get('https://httpbin.org/user-agent')
+    user_agent = response.json().get('user-agent')
+    return user_agent
```

```text
已将编辑应用到 useragent.py（Applied edit to useragent.py）
```
