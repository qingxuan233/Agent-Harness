# 开源规范档案 · Model Context Protocol (MCP 模型上下文协议) 架构与核心原语

> 来源：[MCP Architecture Overview](https://modelcontextprotocol.io/docs/learn/architecture)
> 归档日期：2026-12-02 ｜ 状态：只读参考档案（基于一手官方文档严谨汉化）

> 完整全文（人类精读）：[完整学术汉化全文](../full-texts/specs/model-context-protocol-mcp.md) ｜ 本页定位：精炼摘要与结论（供智能体快速检索迭代）
---

## 1. 参与者模型与双层协议架构

MCP 是标准化 AI 应用与外部数据源/工具交互的开放协议（底层采用 **JSON-RPC 2.0**），协议本身只定义上下文交换契约，不限制应用内部如何调用大模型：

- **三类核心参与者**：
  - **MCP Host（宿主应用）**：协调管理一个或多个客户端的 AI 应用（如 Claude Code、VS Code）；
  - **MCP Client（协议客户端）**：由宿主实例化，与某个特定服务端保持一对一专属连接；
  - **MCP Server（能力服务端）**：向外暴露数据与执行能力的本地进程或远程服务。
- **双层分层结构**：
  1. **数据层（Data Layer，内层）**：无状态 JSON-RPC 2.0 协议。每次请求在 `_meta` 字段携带协议版本号与能力声明，支持可缓存的 `server/discover` 能力发现握手。
  2. **传输层（Transport Layer，外层）**：① **标准输入输出（Stdio）**（本机子进程管道通信，零网络开销）；② **可流式 HTTP（Streamable HTTP）**（HTTP POST + 可选 SSE 流式响应，推荐配合 OAuth/Bearer 令牌鉴权）。

---

## 2. 核心原语与 2026 协议演进

### 服务端暴露的三类能力（均提供 `*/list` 动态发现接口）

| 原语类型 | 工程职责 | 典型示例 | 核心方法 |
|---|---|---|---|
| **工具（Tools）** | 供模型调用的可执行函数 | 文件读写、外部 API 调用、数据库查询 | `tools/list`、`tools/call` |
| **资源（Resources）** | 向应用提供只读上下文的数据源 | 文件内容、数据库表结构（Schema）、配置快照 | `resources/list`、`resources/read` |
| **提示词模板（Prompts）** | 结构化交互提示词与少样本范例 | 标准化工作流模板、评审指引 | `prompts/get` |

### 客户端能力、扩展与 2026 弃用项

- **交互式澄清（Elicitation，`elicitation/create`）**：允许服务端通过多轮回话请求向终端用户补充询问参数或请求高危动作确认。
- **异步任务扩展（Tasks）**：针对长周期耗时操作返回持久句柄，支持客户端轮询进度与事后拉取结果。
- **实时变更通知（Notifications）**：客户端订阅 `subscriptions/listen` 后，服务端工具列表动态增删可实时通知更新。
- **2026-07-28 协议版本正式弃用的特性**：`Roots`（改由工具参数或资源 URI 显式传递路径）、`Sampling`（改由服务端直连模型 API）与协议层 `Logging`（本地进程改打 `stderr`，远程改用 OpenTelemetry）。
