---
id: src-002
fetched_at: 2026-08-24T11:18:00Z
url: https://modelcontextprotocol.io/docs/concepts/architecture
canonical_url: https://modelcontextprotocol.io/docs/concepts/architecture
source_type: documentation
title: MCP Architecture & Data Layer Protocol — current concepts (revision 2026-07-28)
authors: []
organization: Model Context Protocol project
published_or_released: 2026-07-28
relevance_axes: ["07"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "Public concepts page, mentions protocol version 2026-07-28, JSON-RPC 2.0, Streamable HTTP transport, deprecated Sampling"
---

# 원문 발췌 / 본문

**Participants**

> MCP follows a client-server architecture where an MCP host — an AI application like Claude Code or Claude Desktop — establishes connections to one or more MCP servers. The MCP host accomplishes this by creating one MCP client for each MCP server.

- **MCP Host**: The AI application that coordinates and manages one or multiple MCP clients
- **MCP Client**: A component that maintains a connection to an MCP server and obtains context from an MCP server for the MCP host to use
- **MCP Server**: A program that provides context to MCP clients

**Layers**

- **Data layer**: Defines the JSON-RPC based protocol for client-server communication, including capability and version discovery, and core primitives, such as tools, resources, prompts and notifications.
- **Transport layer**: Defines the communication mechanisms and channels that enable data exchange between clients and servers.

**Transports supported**

- **Stdio transport**: Uses standard input/output streams for direct process communication between local processes
- **Streamable HTTP transport**: Uses HTTP POST for client-to-server messages with optional Server-Sent Events for streaming capabilities. MCP recommends using OAuth to obtain authentication tokens.

**Statelessness & discovery** (newer revision)

> MCP is a stateless protocol. Every request carries the protocol version and the capabilities relevant to that request in its `_meta` field, so the server can process each request on its own. … Servers advertise their supported versions and capabilities through the mandatory `server/discover` request.

**Primitives — Server side**

- **Tools**: Executable functions that AI applications can invoke to perform actions (e.g., file operations, API calls, database queries)
- **Resources**: Data sources that provide contextual information to AI applications (e.g., file contents, database records, API responses)
- **Prompts**: Reusable templates that help structure interactions with language models (e.g., system prompts, few-shot examples)

Each primitive type has associated methods for discovery (`*/list`), retrieval (`*/get`), and in some cases, execution (`tools/call`).

**Primitives — Client side**

- **Elicitation**: Allows servers to request additional information from users via `elicitation/create`. Delivered through the Multi Round-Trip Requests pattern.

**Deprecated as of protocol version 2026-07-28**

- **Sampling**: Servers can no longer request LLM completions from the client. New implementations should integrate directly with LLM provider APIs.
- **Logging**: New implementations should log to `stderr` (stdio transport) or use OpenTelemetry.

**Extensions**

> The protocol supports optional extensions that build on the core protocol. For example, the Tasks extension lets servers return a durable handle for long-running requests, so clients can poll for status and retrieve the result later.

**Notifications**

> The client opens a long-lived `subscriptions/listen` stream naming the notification types it wants to receive, and the server delivers matching notifications on that stream.

# 우리 프로젝트와의 연결

> 본 프로젝트가 비교하는 다양한 하네스가 MCP 클라이언트/서버를 통해 도구·자원을 노출하는 흐름을 다�다면, 이 architecture는 정확한 토폴로지를 정의한다. "stateless + `_meta`에 capability 명시" 패턴은 black-box 관측 시점에서도 클라이언트별 capability를 추적 가능하게 한다. sampling의 deprecation은 본 프로젝트가 추구하는 LLM 호출 경로의 단일화(atlas)와도 부합한다.

# 추후 검증 필요

> "sampling deprecated"는 공식 명시이며, OpenTelemetry로 logging이 이관된다는 점은 src-007, src-008에서 확인되는 OTel GenAI semantic conventions와 직접 연결되므로 그 매핑을 코드 레벨로 재확인할 것.
