# 模型上下文协议（MCP）架构总览（Architecture Overview）

> 原文存档：[英文原件](../../originals/spec-mcp.md) ｜ 归档性质：完整汉化规范全文（供人类深度学习参考）

---

这篇模型上下文协议（Model Context Protocol，简称 MCP）架构总览阐释了协议的适用范围与核心概念，并通过分步示例演示了每一项核心概念的运作方式。

由于 MCP SDK 已经抽象封装了大量底层细节，大多数开发者可能会发现**数据层协议（Data Layer Protocol）**一节最具参考价值——该节详细论述了 MCP 服务器如何向 AI 应用程序提供上下文。

如需了解特定语言的具体实现细节，请参阅对应语言的 SDK 文档。

## 适用范围（Scope）

模型上下文协议（MCP）包含以下子项目：

- **MCP 规范（MCP Specification）**：定义 MCP 客户端与服务器实现要求的协议规范。
- **MCP SDK**：面向不同编程语言实现 MCP 协议的软件开发工具包。
- **MCP 开发工具（MCP Development Tools）**：用于开发 MCP 服务器与客户端的工具集，包括 MCP Inspector。
- **MCP 参考服务器实现（MCP Reference Server Implementations）**：MCP 服务器的官方参考实现集合。

MCP 仅专注于**上下文交换协议**——它并不规定 AI 应用程序应当如何使用大语言模型（LLM），也不规定应用程序应如何管理所获取的上下文。

## MCP 核心概念（Concepts of MCP）

### 参与方（Participants）

MCP 采用客户端-服务器（client-server）架构：由 **MCP 宿主（MCP Host）**——即诸如 Claude Code 或 Claude Desktop 这类的 AI 应用程序——建立与一个或多个 **MCP 服务器（MCP Server）**的连接。MCP 宿主通过为每一个 MCP 服务器创建一个对应的 **MCP 客户端（MCP Client）**来实现连接；每个 MCP 客户端均与其对应的 MCP 服务器保持一对一的专用连接。

使用 STDIO 传输机制的本地 MCP 服务器通常仅服务于单个 MCP 客户端；而使用 Streamable HTTP 传输机制的远程 MCP 服务器通常服务于多个 MCP 客户端。

MCP 架构中的核心参与方包括：

- **MCP 宿主（MCP Host）**：负责协调与管理一个或多个 MCP 客户端的 AI 应用程序。
- **MCP 客户端（MCP Client）**：维护与单个 MCP 服务器的连接，并从该 MCP 服务器获取上下文以供 MCP 宿主使用的组件。
- **MCP 服务器（MCP Server）**：向 MCP 客户端提供上下文数据的程序。

**举例说明**：Visual Studio Code 作为一个 MCP 宿主运行。当 Visual Studio Code 建立与某个 MCP 服务器（例如 Sentry MCP 服务器）的连接时，Visual Studio Code 运行时会实例化一个 MCP 客户端对象，由其维持与 Sentry MCP 服务器的连接。当 Visual Studio Code 随后再连接另一个 MCP 服务器（例如本地文件系统服务器）时，Visual Studio Code 运行时会额外实例化另一个 MCP 客户端对象，专门维持这条新连接。

请注意，无论运行在何处，提供上下文数据的程序统称为 **MCP 服务器**。MCP 服务器既可以在本地运行，也可以在远程运行。例如，当 Claude Desktop 启动文件系统服务器时，该服务器借助 STDIO 传输机制运行在同一台本地机器上，这通常被称为「本地（local）MCP 服务器」；而官方的 Sentry MCP 服务器运行在 Sentry 平台上，并使用 Streamable HTTP 传输机制，这通常被称为「远程（remote）MCP 服务器」。

### 分层架构（Layers）

MCP 由两个层次构成：

- **数据层（Data layer）**：定义基于 JSON-RPC 的客户端-服务器通信协议，涵盖能力发现与版本发现机制，以及工具（tools）、资源（resources）、提示词（prompts）和通知（notifications）等核心原语（primitives）。
- **传输层（Transport layer）**：定义实现客户端与服务器之间数据交换的通信机制与信道，包括特定传输方式下的连接建立、消息成帧（message framing）以及授权认证（authorization）。

从概念上看，数据层是内层协议，而传输层是外层协议。

#### 数据层（Data layer）

数据层实现了一套基于 JSON-RPC 2.0 的交换协议，定义了消息结构与语义。该层包含：

- **发现（Discovery）**：允许客户端通过 `server/discover` 请求查询服务器所支持的协议版本、能力（capabilities）与身份信息。
- **服务器特性（Server features）**：使服务器能够提供核心功能，包括用于 AI 执行动作的**工具（tools）**、用于提供上下文数据的**资源（resources）**，以及面向客户端与服务端交互的模板化**提示词（prompts）**。
- **客户端特性（Client features）**：使服务器能够向用户征询补充输入（elicit input）。
- **实用特性（Utility features）**：支持各类辅助能力，例如用于实时状态更新的**通知（notifications）**，以及针对长耗时操作的**进度追踪（progress tracking）**。

#### 传输层（Transport layer）

传输层负责管理客户端与服务器之间的通信信道与身份认证，处理连接建立、消息成帧以及 MCP 参与方之间的安全通信。MCP 支持两种传输机制：

- **Stdio 传输（Stdio transport）**：利用标准输入/输出流（standard input/output streams），在同一台机器上的本地进程之间直接通信，具备零网络开销的最优性能。
- **Streamable HTTP 传输（Streamable HTTP transport）**：使用 HTTP POST 传输客户端到服务器的消息，并可选配 Server-Sent Events（SSE）实现流式传输能力。该传输机制支持远程服务器通信，并支持标准的 HTTP 认证方式，包括 Bearer Token、API Key 以及自定义请求头。MCP 推荐使用 OAuth 获取认证令牌。

传输层将底层通信细节与协议层解耦，从而使同一套 JSON-RPC 2.0 消息格式能够在所有传输机制之间通用。

### 数据层协议（Data Layer Protocol）

MCP 的核心职责之一，是定义 MCP 客户端与 MCP 服务器之间的模式（schema）与通信语义。开发者通常会认为数据层——尤其是其中的**原语集合（set of primitives）**——是 MCP 最具吸引力的部分，因为它定义了开发者如何将上下文从 MCP 服务器共享至 MCP 客户端。

MCP 使用 JSON-RPC 2.0 作为底层 RPC 协议：客户端发送请求，服务器予以响应。服务器也可通过**多轮往返请求模式（Multi Round-Trip Requests pattern）**向客户端请求输入。当无需返回响应时，可使用通知（Notifications）机制。

#### 无状态性与发现（Statelessness and discovery）

MCP 是一个**无状态协议（stateless protocol）**。每一个请求都在其 `_meta` 字段中携带协议版本及与该请求相关的客户端能力，从而使服务器能够独立处理每一次请求。除非另有配置禁止，客户端还应在同一字段中声明自身身份信息。服务器通过强制实现的 `server/discover` 请求对外通告其支持的协议版本与能力，客户端可在发送其他任何请求之前先行调用该接口。完整细节可参阅规范正文，下方示例将具体展示单次请求中的元数据格式与发现交互序列。

#### 原语（Primitives）

MCP 原语是整个协议中最核心的概念，定义了客户端与服务器能够相互提供的能力边界。这些原语明确了可以向 AI 应用程序共享哪些类型的上下文信息，以及可以执行哪些范围的操作。

MCP 定义了服务器可以暴露的三类核心原语：

- **工具（Tools）**：AI 应用程序可调用以执行特定动作的可执行函数（例如文件操作、API 调用、数据库查询）。
- **资源（Resources）**：向 AI 应用程序提供上下文信息的数据源（例如文件内容、数据库记录、API 响应）。
- **提示词（Prompts）**：帮助构建与语言模型交互结构的可复用模板（例如系统提示词、少样本示例 few-shot examples）。

每一类原语都配有对应的方法，分别用于**发现**（`*/list`）以及**检索**（`resources/read`、`prompts/get`）或**执行**（`tools/call`）。

MCP 客户端将使用 `*/list` 方法发现可用原语。例如，客户端可以列出所有可用工具（`tools/list`），将其提供给模型，并执行模型所调用的工具（`tools/call`）。这一设计使得能力列表可以动态变化。

以一个具体场景为例：假设某 MCP 服务器提供关于数据库的上下文，它可以暴露用于查询数据库的**工具（Tools）**、包含数据库模式定义的**资源（Resources）**，以及包含与这些工具交互之少样本示例的**提示词（Prompts）**。关于服务器原语的更多细节，请参阅服务器概念文档。

MCP 同样定义了客户端可以暴露的原语，使 MCP 服务器作者能够构建更丰富的交互体验：

- **交互征询 / 引导式询问（Elicitation）**：允许服务器向用户请求额外信息。当服务器作者需要从用户处获取更多信息，或请求用户确认某项操作时，该原语尤为有用。服务器通过 `elicitation/create` 方法请求用户输入。

Elicitation 请求通过**多轮往返请求模式（Multi Round-Trip Requests pattern）**交付，具体说明见 Elicitation 概览文档。关于客户端原语的更多细节，请参阅客户端概念文档。

自协议版本 `2026-07-28` 起，作为客户端特性的 **Roots** 与 **Sampling**，以及作为服务器特性的 **协议日志（protocol logging）** 均已**废弃（deprecated）**。新实现应采用以下替代方案：

- **Roots**：通过工具参数、资源 URI 或服务器配置显式传递目录或文件路径。
- **Sampling**：直接与 LLM 提供商 API 集成。本协议不再定义通过客户端代为请求模型补全的替代方案。
- **Logging**：对于 stdio 服务器，直接输出至 `stderr`；或者采用 OpenTelemetry。

除服务器与客户端原语外，协议还支持构建在核心协议之上的可选扩展（optional extensions）。例如，**Tasks 扩展**允许服务器为长耗时请求返回一个持久句柄（durable handle），使客户端能够轮询状态并在稍后取回结果。

#### 通知（Notifications）

本协议支持实时通知机制，以实现服务器与客户端之间的动态同步更新。例如，当服务器上的可用工具发生变化时（如新功能上线或现有工具被修改），服务器可以发送工具更新通知，告知已连接的客户端这些变动。通知以 JSON-RPC 2.0 通知消息的形式发送（不期望返回响应）。变更通知采用**显式订阅机制（opt-in）**：客户端通过 `subscriptions/listen` 打开一条长连接流，并在请求中指明希望接收的通知类型，服务器随后在该流上推送匹配的通知。

---

## 交互示例（Example）

### 数据层（Data Layer）

本节提供一段端到端的 MCP 客户端-服务器交互演练，重点聚焦数据层协议。我们将使用 JSON-RPC 2.0 消息演示能力发现、工具操作以及通知机制。

#### 1. 能力发现（Discovery）

如「无状态性与发现」一节所述，每一个 MCP 请求都在 `_meta` 字段中携带协议版本与客户端能力，且客户端通常还应在该字段中包含自身身份信息。若客户端希望在发出其他请求前先行探知服务器支持的能力，可发送 `server/discover` 请求——所有服务器都必须实现该请求。发现响应通常是可缓存的（cacheable），这意味着客户端可以复用该响应，从而无需在每次请求前重复执行发现流程。

**发现请求（Discover Request）**：

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "server/discover",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "example-client",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {
        "elicitation": {}
      }
    }
  }
}
```

**发现响应（Discover Response）**：

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "resultType": "complete",
    "supportedVersions": ["2026-07-28"],
    "capabilities": {
      "tools": {
        "listChanged": true
      },
      "resources": {}
    },
    "_meta": {
      "io.modelcontextprotocol/serverInfo": {
        "name": "example-server",
        "version": "1.0.0"
      }
    },
    "ttlMs": 3600000,
    "cacheScope": "public"
  }
}
```

##### 理解发现交互（Understanding the Discovery Exchange）

`_meta` 字段与发现响应共同承担以下几项职责：

- **协议版本选择（Protocol Version Selection）**：`io.modelcontextprotocol/protocolVersion` 字段声明客户端在本次请求中所使用的协议版本，而响应中的 `supportedVersions` 则列出服务器所接受的版本列表。如果服务器不支持所请求的版本，它将返回 `UnsupportedProtocolVersionError` 拒绝该请求，并在错误中列出其支持的版本；客户端随后可使用双方共同支持的版本重试。
- **能力发现（Capability Discovery）**：客户端在每一次请求中通过 `io.modelcontextprotocol/clientCapabilities` 声明自身能力，而服务器则通过 `server/discover` 返回自身的 `capabilities` 对象。这使得双方都能获知对方能够处理的原语类型（tools、resources、prompts）以及是否支持变更通知，从而避免发起不被支持的操作。
- **身份交换（Identity Exchange）**：请求 `_meta` 中的 `io.modelcontextprotocol/clientInfo` 字段以及响应 `_meta` 中的 `io.modelcontextprotocol/serverInfo` 字段，用于提供供界面展示、日志记录及调试排障使用的身份与版本标识信息。

在本例中，这次交互展示了 MCP 能力的声明方式：

**客户端能力（Client Capabilities）**：

- `"elicitation": {}` —— 客户端声明：当服务器发起请求时，自身具备向用户收集额外输入的能力。

**服务器能力（Server Capabilities）**：

- `"tools": {"listChanged": true}` —— 服务器支持 `tools` 原语，并且能够在 `subscriptions/listen` 中响应 `toolsListChanged` 过滤条件。请求了该过滤条件的客户端会在工具列表变化时收到 `notifications/tools/list_changed` 通知。
- `"resources": {}` —— 服务器同样支持 `resources` 原语（能够处理 `resources/list` 与 `resources/read` 方法）。

调用 `server/discover` 是可选的。由于每个请求都携带相同的 `_meta` 字段，客户端完全可以直接发送任何业务请求，并在收到版本错误时再作处理。不过，`server/discover` 提供了一种单次请求即可获取服务器身份、能力及支持版本列表的便捷途径。

##### AI 应用程序中的运作方式（How This Works in AI Applications）

AI 应用程序的 MCP 客户端管理器会连接已配置的各台服务器，并将发现到的能力缓存起来供后续使用。应用程序利用这些信息判断哪些服务器能够提供特定类型的功能（工具、资源、提示词），以及它们是否支持实时更新。在 Python SDK 中，发现过程会在客户端建立连接时自动完成，结果随后直接挂载在客户端对象上。

AI 应用中能力发现的伪代码：

```python
# Pseudo Code
async with Client(stdio_client(server_config)) as client:
    if client.server_capabilities.tools:
        app.register_mcp_server(client, supports_tools=True)
    app.set_server_ready(client)
```

---

#### 2. 工具发现（Tool Discovery — 原语）

客户端可通过发送 `tools/list` 请求来发现可用的工具。该请求是 MCP 工具发现机制的基石：它允许客户端在尝试调用工具之前，先行了解服务器上提供了哪些工具。

**工具列表请求（Tools List Request）**：

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/list",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "example-client",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {
        "elicitation": {}
      }
    }
  }
}
```

**工具列表响应（Tools List Response）**：

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "resultType": "complete",
    "tools": [
      {
        "name": "calculator_arithmetic",
        "title": "Calculator",
        "description": "Perform mathematical calculations including basic arithmetic, trigonometric functions, and algebraic operations",
        "inputSchema": {
          "type": "object",
          "properties": {
            "expression": {
              "type": "string",
              "description": "Mathematical expression to evaluate (e.g., '2 + 3 * 4', 'sin(30)', 'sqrt(16)')"
            }
          },
          "required": ["expression"]
        }
      },
      {
        "name": "weather_current",
        "title": "Weather Information",
        "description": "Get current weather information for any location worldwide",
        "inputSchema": {
          "type": "object",
          "properties": {
            "location": {
              "type": "string",
              "description": "City name, address, or coordinates (latitude,longitude)"
            },
            "units": {
              "type": "string",
              "enum": ["metric", "imperial", "kelvin"],
              "description": "Temperature units to use in response",
              "default": "metric"
            }
          },
          "required": ["location"]
        }
      }
    ],
    "ttlMs": 300000,
    "cacheScope": "public",
    "_meta": {
      "io.modelcontextprotocol/serverInfo": {
        "name": "example-server",
        "version": "1.0.0"
      }
    }
  }
}
```

##### 理解工具发现请求（Understanding the Tool Discovery Request）

除所有 MCP 请求均须携带的标准 `_meta` 字段外，`tools/list` 请求无需其他必填参数。它亦接受一个可选的 `cursor` 参数用于分页，上方示例省略了该参数。

##### 理解工具发现响应（Understanding the Tool Discovery Response）

响应包含一个 `tools` 数组，提供每个可用工具的完整元数据。这种基于数组的结构允许服务器同时暴露多个工具，同时在各功能之间维持清晰的边界。

响应中的每个工具对象均包含若干关键字段：

- `name`：该工具在服务器命名空间内的唯一标识符。它充当工具执行的主键，应遵循清晰的命名模式（例如使用 `calculator_arithmetic`，而非笼统的 `calculate`）。
- `title`：面向人类用户的可读显示名称，客户端可将其呈现给终端用户。
- `description`：关于该工具功能以及何时应当使用它的详细说明。
- `inputSchema`：定义预期输入参数的 JSON Schema，用于支持类型校验，并为必填与可选参数提供清晰文档。

该结果被标记为 `"resultType": "complete"`，并附带两个缓存字段：`ttlMs` 是以毫秒为单位的新鲜度提示（本例中意味着该工具列表可缓存 5 分钟）；`cacheScope` 指示哪些主体可以复用该响应。完整缓存规则请参阅规范中的缓存工具章节。

##### AI 应用程序中的运作方式（How This Works in AI Applications）

AI 应用程序从所有已连接的 MCP 服务器获取可用工具，并将其合并为一个统一的工具注册表（unified tool registry），供语言模型访问。这使得 LLM 能够理解自身可以执行哪些动作，并在对话过程中自动生成恰当的工具调用。

AI 应用中工具发现的伪代码：

```python
# Pseudo-code using MCP Python SDK patterns
available_tools = []
for client in app.mcp_clients():
    tools_response = await client.list_tools()
    available_tools.extend(tools_response.tools)
conversation.register_available_tools(available_tools)
```

对于聚合了大量服务器（federate many servers）的客户端，可以采用**渐进式工具发现（progressive tool discovery）**，而不必在初始化时一次性加载全部工具。

---

#### 3. 工具执行（Tool Execution — 原语）

现在，客户端可以使用 `tools/call` 方法执行工具。这展示了 MCP 原语在实际中的使用方式：在发现可用工具后，客户端即可传入相应参数进行调用。

##### 理解工具执行请求（Understanding the Tool Execution Request）

`tools/call` 请求遵循结构化格式，以确保客户端与服务器之间的类型安全与清晰通信。请注意，这里使用的是发现响应中的精确工具名称（`weather_current`），而非简化名称：

**工具调用请求（Tool Call Request）**：

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "weather_current",
    "arguments": {
      "location": "San Francisco",
      "units": "imperial"
    },
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "example-client",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {
        "elicitation": {}
      }
    }
  }
}
```

**工具调用响应（Tool Call Response）**：

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "resultType": "complete",
    "content": [
      {
        "type": "text",
        "text": "Current weather in San Francisco: 68°F, partly cloudy with light winds from the west at 8 mph. Humidity: 65%"
      }
    ],
    "_meta": {
      "io.modelcontextprotocol/serverInfo": {
        "name": "example-server",
        "version": "1.0.0"
      }
    }
  }
}
```

##### 工具执行的关键要素（Key Elements of Tool Execution）

请求结构包含几个重要组成部分：

- **`name`**：必须与发现响应中的工具名称完全匹配（`weather_current`），以确保服务器能正确识别待执行的目标工具。
- **`arguments`**：包含由该工具 `inputSchema` 所定义的输入参数。在本例中：
  - `location`：`"San Francisco"`（必填参数）
  - `units`：`"imperial"`（可选参数，若未指定则默认为 `"metric"`）
- **`_meta`**：携带标准的单次请求元数据字段——包括每个 MCP 请求都必须包含的协议版本与客户端能力，以及客户端应包含的身份信息（除非另有配置禁止）。
- **JSON-RPC 结构**：采用标准 JSON-RPC 2.0 格式，通过唯一 `id` 实现请求与响应的关联匹配。

##### 理解工具执行响应（Understanding the Tool Execution Response）

响应体现了 MCP 灵活的内容系统：

- **`content` 数组**：工具响应返回一个内容对象数组，支持丰富、多格式的返回结果（文本、图像、资源等）。
- **内容类型（Content Types）**：每个内容对象均含有一个 `type` 字段。本例中的 `"type": "text"` 表示纯文本内容。工具结果还可以包含图像（`image`）、音频（`audio`）、资源链接（`resource_link`）以及内嵌资源（`resource`）。并非所有模型都能接受全部类型，因此客户端可能需要针对自身模型不支持的内容类型做兼容处理。
- **结构化内容（Structured Content，可选）**：工具还可在结果的 `structuredContent` 字段中返回一个 JSON 值作为结构化内容。本例中的工具仅返回了文本。

这种执行模式使 AI 应用程序能够动态调用服务器功能，并将返回结果无缝集成到与语言模型的对话流中。

##### AI 应用程序中的运作方式（How This Works in AI Applications）

当语言模型在对话中决定使用某个工具时，AI 应用程序会拦截该工具调用，将其路由至对应的 MCP 服务器并执行，随后将执行结果返回给 LLM 作为对话流的一部分。这使 LLM 能够获取实时数据并在外部世界中执行动作。

AI 应用中工具执行的伪代码：

```python
# Pseudo-code for AI application tool execution
async def handle_tool_call(conversation, tool_name, arguments):
    client = app.find_mcp_client_for_tool(tool_name)
    result = await client.call_tool(tool_name, arguments)
    conversation.add_tool_result(result.content)
```

---

#### 4. 实时更新（Real-time Updates — 通知）

MCP 支持实时通知机制，使服务器能够在无需客户端轮询的情况下主动向客户端通报变化。本节演示通知系统——这一保持客户端状态同步与高响应性的核心特性。

##### 订阅变更（Subscribing to Changes）

变更通知采用显式订阅（opt-in）机制。为接收通知，客户端通过发送带有 `notifications` 过滤条件的 `subscriptions/listen` 请求开启一条长连接通知流，指明期望订阅的事件类型。以下示例展示客户端订阅工具列表变更的请求：

**监听请求（Listen Request）**：

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "subscriptions/listen",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "example-client",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {
        "elicitation": {}
      }
    },
    "notifications": {
      "toolsListChanged": true
    }
  }
}
```

每个客户端请求都在 `_meta` 中携带 `io.modelcontextprotocol/protocolVersion` 和 `io.modelcontextprotocol/clientCapabilities` 字段，通常还会携带 `io.modelcontextprotocol/clientInfo`，从而使服务器无需依赖连接状态即可识别客户端。

服务器通过 `notifications/subscriptions/acknowledged` 确认该订阅；这是第一条在 `_meta` 中携带该订阅 ID 的消息（在此之前，服务器不会针对该订阅发送任何其他通知）。其 `notifications` 字段反映了服务器同意履行的过滤条件子集，不受支持的通知类型将被省略：

**确认响应（Acknowledgment）**：

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/subscriptions/acknowledged",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/subscriptionId": 4
    },
    "notifications": {
      "toolsListChanged": true
    }
  }
}
```

##### 理解工具列表变更通知（Understanding Tool List Change Notifications）

在完成订阅确认后，当服务器上的可用工具发生变化时（例如新增可用功能、修改现有工具，或部分工具暂时不可用），服务器将在该流上投递一条通知：

**通知消息（Notification）**：

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/tools/list_changed",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/subscriptionId": 4
    }
  }
}
```

##### MCP 通知的核心特征（Key Features of MCP Notifications）

- **无需响应（No Response Required）**：注意通知消息中没有 `id` 字段。这遵循 JSON-RPC 2.0 的通知语义，既不期望也不发送响应。
- **显式订阅制（Opt-In Based）**：此类通知仅发送给在 `subscriptions/listen` 过滤条件中请求了 `"toolsListChanged": true` 的客户端，且仅在服务器在其 `tools` 能力中声明了 `"listChanged": true` 时才可用（如步骤 1 所示）。
- **订阅 ID 标记（Subscription-ID Tagging）**：流上的每一条通知都在 `_meta` 中携带 `io.modelcontextprotocol/subscriptionId`。其值等于开启该流的 `subscriptions/listen` 请求的 JSON-RPC `id`（本例中为 `4`），以便客户端将每条通知关联回产生它的对应订阅。
- **事件驱动（Event-Driven）**：服务器基于内部状态变化自主决定何时发送通知，使 MCP 连接具备动态性与高响应性。
- **尽力而为（Best Effort）**：协议不保证每条通知都必然送达或被接收，尤其是在传输层重连期间。客户端仍应配合轮询机制以维持结果的新鲜度。

##### 客户端对通知的响应（Client Response to Notifications）

收到该通知后，客户端通常会立即请求最新的工具列表，从而形成一个使客户端对可用工具的认知保持最新状态的刷新闭环：

**刷新请求（Request）**：

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "tools/list",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "example-client",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {
        "elicitation": {}
      }
    }
  }
}
```

##### 为何通知机制至关重要（Why Notifications Matter）

这一通知系统基于以下若干关键原因而不可或缺：

- **动态环境（Dynamic Environments）**：工具可能随服务器状态、外部依赖或用户权限的变化而动态增减。
- **高效率（Efficiency）**：客户端在变更发生时即可收到通知，从而可以大幅降低轮询频率。
- **一致性（Consistency）**：帮助客户端始终保持对服务器可用能力的准确视图。
- **实时协作（Real-time Collaboration）**：赋能高响应性的 AI 应用程序，使其能够即时适应不断变化的上下文。

这一通知模式不仅适用于工具，还可推广至其他 MCP 原语，从而在客户端与服务器之间实现全方位的实时状态同步。

##### AI 应用程序中的运作方式（How This Works in AI Applications）

AI 应用程序为其所关心的变更事件保持一条开放的通知流。一旦收到通知，它立即刷新自身的工具注册表，并更新 LLM 的可用能力集合。这确保了正在进行的对话始终能够访问最新集合的工具，LLM 也能在新功能就绪时动态适应并加以运用。

AI 应用中通知处理的伪代码：

```python
# Pseudo-code for AI application notification handling
async def follow_tool_changes(client):
    async with client.listen(tools_list_changed=True) as sub:
        async for _event in sub:
            tools_response = await client.list_tools()
            app.update_available_tools(client, tools_response.tools)
            if app.conversation.is_active():
                app.conversation.notify_llm_of_new_capabilities()
```
