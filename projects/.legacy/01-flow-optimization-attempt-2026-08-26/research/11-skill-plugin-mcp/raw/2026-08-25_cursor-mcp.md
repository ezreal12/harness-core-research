# Cursor MCP integration docs
URL: https://cursor.com/docs/context/mcp
fetched: 2026-08-25
source_type: vendor-docs

## What is MCP (in Cursor)

"Model Context Protocol (MCP) enables Cursor to connect to external tools and data sources. Install and manage MCP servers from the Customize page or configure them in mcp.json."

## Transport table (verbatim)

| Transport | Execution | Users | Input | Auth |
| :-------- | :--------- | :---- | :---- | :--- |
| stdio | Local | Single user | shell command | Manual |
| SSE | Local/Remote | Multiple users | URL to an SSE endpoint | OAuth |
| Streamable HTTP | Local/Remote | Multiple users | URL to an HTTP endpoint | OAuth |

## Protocol features supported (verbatim)

| Feature | Support | Description |
| :------ | :------ | :---------- |
| Tools | Supported | Functions for the AI model to execute |
| Prompts | Supported | Templated messages and workflows for users |
| Resources | Supported | Structured data sources that can be read and referenced |
| Roots | Supported | Server-initiated inquiries into URI or filesystem boundaries |
| Elicitation | Supported | Server-initiated requests for additional information from users |
| Apps (extension) | Supported | Interactive UI views returned by MCP tools |

## MCP Apps

"Cursor supports the MCP Apps extension. MCP tools can return interactive UI along with standard tool output. MCP Apps follow progressive enhancement. If a host cannot render app UI, the same tool still works through normal MCP responses."

## Configuration shapes (mcp.json)

```json
{ "mcpServers": { "server-name": {
  "command": "npx", "args": ["-y", "mcp-server"],
  "env": { "API_KEY": "value" }
}}}
```

Remote server:
```json
{ "mcpServers": { "server-name": {
  "url": "http://localhost:3000/mcp",
  "headers": { "API_KEY": "value" }
}}}
```

Static OAuth for remote servers:
```json
{ "mcpServers": { "oauth-server": {
  "url": "https://api.example.com/mcp",
  "auth": { "CLIENT_ID": "...", "CLIENT_SECRET": "...", "scopes": ["read", "write"] }
}}}
```

Config interpolation:
- `${env:NAME}` — environment variable
- `${userHome}` — user home directory
- `${workspaceFolder}` — project root
- `${workspaceFolderBasename}` — project root name
- `${pathSeparator}`, `${/}` — OS path separator

## Configuration locations

- Project: `.cursor/mcp.json`
- Global: `~/.cursor/mcp.json`

## Enterprise controls

- MCP Allowlist (Team Settings > MCP Configuration)
- Tool allowlists within an approved server
- Network controls per server
- Per-server Network mode (Allow all / Allowlist / Deny all / No sandbox)

## In-chat usage

"Cursor automatically uses MCP tools listed under Available Tools when relevant. This includes Plan Mode."

Tool approval defaults to manual. Run Mode = Auto-review means allowlisted MCP tools run immediately.

Tool response shown in chat with expandable views.

Images: MCP servers can return images as base64. Cursor attaches them to chat; model analyzes if it supports vision.

## Tool result failure semantics

"If an MCP server fails: Cursor shows an error message in chat, the tool call is marked as failed, you can retry the operation or check logs for details, other MCP servers continue working normally. Cursor isolates server failures to prevent one server from affecting others."