# 开源规范档案 · Model Context Protocol (MCP) 架构与核心原语

> 来源：[MCP Architecture Overview](https://modelcontextprotocol.io/docs/learn/architecture)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手官方文档整理）

---

## 1. 参与者模型与双层架构

MCP 是标准化 AI 应用与外部上下文源交互的开放协议（基于 **JSON-RPC 2.0**），本身不规定模型如何推理或管理上下文：

- **三类参与者**：**MCP Host**（如 Claude Code、VS Code）→ 为每个连接创建独立 **MCP Client** → 对接本地或远程 **MCP Server**。
- **双层分层**：
  1. **Data Layer（内层）**：无状态 JSON-RPC 2.0 协议。每次请求在 `_meta` 携带协议版本与能力声明；支持首次缓存的 `server/discover` 能力探测。
  2. **Transport Layer（外层）**：① **Stdio**（本机子进程管道，零网络开销）；② **Streamable HTTP**（HTTP POST + 可选 SSE 流式响应，推荐 OAuth/Bearer Token 鉴权）。

---

## 2. 核心原语（Primitives）与 2026 协议演进

### Server 暴露的三类能力（均提供 `*/list` 动态发现）

| 原语 | 职责 | 典型示例 | 核心方法 |
|---|---|---|---|
| **Tools** | 模型可调用的执行动作 | 文件操作、API 调用、数据库查询 | `tools/list`, `tools/call` |
| **Resources** | 向应用提供上下文的数据源 | 文件内容、数据库 Schema、API 响应 | `resources/list`, `resources/read` |
| **Prompts** | 交互式提示词与 Few-shot 模板 | 系统提示模板、标准工作流指引 | `prompts/get` |

### Client 能力、扩展与 2026 弃用项

- **Elicitation（`elicitation/create`）**：允许 Server 通过多轮交互向终端用户澄清参数或请求高危动作确认。
- **Tasks 扩展**：针对长周期耗时任务返回持久句柄，支持客户端异步轮询状态与拉取最终结果。
- **实时变更通知**：Client 订阅 `subscriptions/listen` 后，Server 工具列表变更可推送通知。
- **2026-07-28 协议已弃用特性**：`Roots`（改用工具参数/Resource URI）、`Sampling`（改由应用直连 LLM API）与协议层 `Logging`（改用 `stderr` 或 OpenTelemetry）。
