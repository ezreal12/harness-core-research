# MCP Architecture overview
URL: https://modelcontextprotocol.io/docs/learn/architecture
fetched: 2026-08-25
source_type: oss-docs / official

> Fetched via webfetch (markdown). Spec version in _meta: 2026-07-28.

## Scope

MCP includes:
- MCP Specification
- MCP SDKs (multi-language)
- MCP Development Tools (MCP Inspector)
- MCP Reference Server Implementations

Note: "MCP focuses solely on the protocol for context exchange — it does not dictate how AI applications use LLMs or manage the provided context."

## Participants

* **MCP Host**: AI application that coordinates and manages one or multiple MCP clients (e.g. Claude Code, Claude Desktop)
* **MCP Client**: A component that maintains a connection to an MCP server
* **MCP Server**: A program that provides context to MCP clients

Local MCP servers (STDIO transport) typically serve a single MCP client.
Remote MCP servers (Streamable HTTP transport) typically serve many MCP clients.

## Layers

### Data layer (JSON-RPC 2.0)
- Discovery via `server/discover` (protocol version, capabilities, identity)
- Server features: Tools, Resources, Prompts
- Client features: Elicitation (servers ask users for info). Sampling is DEPRECATED as of `2026-07-28`.
- Utility features: Notifications, Progress tracking

### Transport layer
- **Stdio transport** — std input/output between local processes
- **Streamable HTTP transport** — HTTP POST for client→server, optional SSE for streaming; OAuth recommended

## Statelessness and discovery

"Every request carries the protocol version and the capabilities relevant to that request in its `_meta` field, so the server can process each request on its own."

## Primitives (the heart of MCP)

### Server primitives (3)
* **Tools**: Executable functions the AI can invoke
* **Resources**: Data sources providing context (file contents, DB records, API responses)
* **Prompts**: Reusable templates for LLM interactions (system prompts, few-shot examples)

Each has `*/list` (discovery), `*/get` (retrieval), and for tools `tools/call` (execution).

### Client primitives
* **Elicitation** — server asks user for input via `elicitation/create`
* Sampling — DEPRECATED 2026-07-28 (servers should integrate LLM provider APIs directly)
* Logging — DEPRECATED 2026-07-28 (use stderr or OpenTelemetry)

### Optional extensions
- Tasks extension — durable handles for long-running requests
- Apps extension — interactive UI returned by MCP tools (progressive enhancement)

## Notifications

Change notifications are opt-in via long-lived `subscriptions/listen` stream. The server sends notifications like `notifications/tools/list_changed` when the tool list changes.

## Example: Discovery → Tool list → Tool call → Notification (verbatim)

### Step 1: Discover Request
```json
{
  "jsonrpc": "2.0", "id": 1, "method": "server/discover",
  "params": { "_meta": {
    "io.modelcontextprotocol/protocolVersion": "2026-07-28",
    "io.modelcontextprotocol/clientInfo": { "name": "example-client", "version": "1.0.0" },
    "io.modelcontextprotocol/clientCapabilities": { "elicitation": {} }
  }}
}
```

### Step 1: Discover Response
```json
{
  "jsonrpc": "2.0", "id": 1, "result": {
    "resultType": "complete",
    "supportedVersions": ["2026-07-28"],
    "capabilities": { "tools": { "listChanged": true }, "resources": {} },
    "_meta": { "io.modelcontextprotocol/serverInfo": { "name": "example-server", "version": "1.0.0" } },
    "ttlMs": 3600000, "cacheScope": "public"
  }
}
```

### Step 2: Tools list response
```json
{
  "jsonrpc": "2.0", "id": 2, "result": {
    "resultType": "complete",
    "tools": [
      {
        "name": "calculator_arithmetic", "title": "Calculator",
        "description": "Perform mathematical calculations...",
        "inputSchema": { "type": "object", "properties": { "expression": { "type": "string", "description": "..." } }, "required": ["expression"] }
      },
      {
        "name": "weather_current", "title": "Weather Information",
        "description": "Get current weather information for any location worldwide",
        "inputSchema": { "type": "object", "properties": {
          "location": { "type": "string", "description": "..." },
          "units": { "type": "string", "enum": ["metric", "imperial", "kelvin"], "default": "metric" }
        }, "required": ["location"] }
      }
    ],
    "ttlMs": 300000, "cacheScope": "public"
  }
}
```

### Step 3: Tool call request
```json
{
  "jsonrpc": "2.0", "id": 3, "method": "tools/call",
  "params": {
    "name": "weather_current",
    "arguments": { "location": "San Francisco", "units": "imperial" },
    "_meta": { "io.modelcontextprotocol/protocolVersion": "2026-07-28", ... }
  }
}
```

### Step 3: Tool call response
```json
{
  "jsonrpc": "2.0", "id": 3, "result": {
    "resultType": "complete",
    "content": [
      { "type": "text", "text": "Current weather in San Francisco: 68°F, partly cloudy..." }
    ]
  }
}
```

## Key takeaways for the flow

- The host (AI app) creates one client per server.
- A host with N MCP servers can offer a union of N toolsets to the model. The host is responsible for translating the LLM tool call to the right client (server-routing).
- Tool responses are arrays of typed content objects (`text`, `image`, `resource`, etc.) — not single strings.
- Tool lists are cacheable (`ttlMs`, `cacheScope`).
- Multi-server composition is host-level, not protocol-level. The protocol stays per-server, but the host federates.