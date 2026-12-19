# Build an MCP server (modelcontextprotocol.io quickstart)
URL: https://modelcontextprotocol.io/docs/develop/build-server
fetched: 2026-08-25
source_type: oss-docs / official

> Fetched via webfetch (markdown). Quickstart showing how to build a Python, TypeScript, Java, Kotlin, C# MCP server.

## Core MCP Concepts

MCP servers can provide three main types of capabilities:
1. **Resources** — File-like data that can be read by clients
2. **Tools** — Functions that can be called by the LLM (with user approval)
3. **Prompts** — Pre-written templates that help users accomplish specific tasks

## Logging in MCP Servers

**For STDIO-based servers:** Never write to stdout. Writing to stdout will corrupt the JSON-RPC messages and break your server. Use `logging` module (Python) / `console.error()` (JS) / stderr / files.

**For HTTP-based servers:** Standard output logging is fine.

## Python example (TypeScript, Java/Kotlin/C# follow)

```python
from mcp.server import MCPServer

mcp = MCPServer("weather")

@mcp.tool()
async def get_alerts(state: str) -> str:
    """Get weather alerts for a US state."""
    ...

@mcp.tool()
async def get_forecast(latitude: float, longitude: float) -> str:
    """Get weather forecast for a location."""
    ...

if __name__ == "__main__":
    mcp.run(transport="stdio")
```

## Configuration in Claude for Desktop

`~/Library/Application Support/Claude/claude_desktop_config.json` (macOS)
`%AppData%\Claude\claude_desktop_config.json` (Windows)

```json
{
  "mcpServers": {
    "weather": {
      "command": "uv",
      "args": ["--directory", "/ABSOLUTE/PATH/TO/PARENT/FOLDER/weather", "run", "weather.py"]
    }
  }
}
```

## SDK auto-schemas from Python type hints and docstrings

"The MCPServer class uses Python type hints and docstrings to automatically generate tool definitions, making it easy to create and maintain MCP tools."

→ This is the most important detail for axis 11: tool schema is auto-derived from runtime types/docs, then exposed as MCP `Tool` JSON Schema. There is no separate "schema language" — the protocol is just JSON-RPC carrying the JSON Schema derived from your code.

## Java tooling (Spring AI MCP)

`spring-ai-starter-mcp-server` + `@Tool(description="...")` annotation on a method. Auto-registers as an MCP tool via `MethodToolCallbackProvider`.

## Java stdio client example

```java
var stdioParams = ServerParameters.builder("java")
  .args("-jar", "/PATH/weather.jar")
  .build();
var stdioTransport = new StdioClientTransport(stdioParams);
var mcpClient = McpClient.sync(stdioTransport).build();
mcpClient.initialize();
ListToolsResult toolsList = mcpClient.listTools();
CallToolResult weather = mcpClient.callTool(
  new CallToolRequest("getWeatherForecastByLocation",
      Map.of("latitude", "47.6062", "longitude", "-122.3321")));
```

→ Confirms client API: `initialize() → listTools() → callTool(name, args)`.

## Resource consumption notes

- Python SDK 2.0.0+ required
- Java: JDK 17+, Spring Boot 3.3.x+
- TypeScript: Node.js 20+
- Kotlin: JDK 11+
- C#: .NET 8+