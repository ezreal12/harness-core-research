# Raw snapshot — MCP (Model Context Protocol) intro

- URL: https://modelcontextprotocol.io/introduction
- Fetched: 2026-08-25
- Source type: oss-docs
- License: MIT (MCP is open-source)

## Header (verbatim)
"MCP (Model Context Protocol) is an open-source standard for connecting AI applications to external systems. Using MCP, AI applications like Claude or ChatGPT can connect to data sources (e.g. local files, databases), tools (e.g. search engines, calculators) and workflows (e.g. specialized prompts)—enabling them to access key information and perform tasks."

## USB-C analogy (verbatim)
"Think of MCP like a USB-C port for AI applications. Just as USB-C provides a standardized way to connect electronic devices, MCP provides a standardized way to connect AI applications to external systems."

## Example use cases (verbatim)
- Agents can access your Google Calendar and Notion, acting as a more personalized AI assistant.
- Claude Code can generate an entire web app using a Figma design.
- Enterprise chatbots can connect to multiple databases across an organization, empowering users to analyze data using chat.
- AI models can create 3D designs on Blender and print them out using a 3D printer.

## Ecosystem (verbatim)
"MCP is an open protocol supported across a wide range of clients and servers. AI assistants like Claude and ChatGPT, development tools like Visual Studio Code, Cursor, MCPJam, and many others all support MCP — making it easy to build once and integrate everywhere."

## Key claim for axis 06
MCP positions tool specs as a **wire-format standard** rather than a per-vendor API. Servers expose tools via JSON-RPC; clients (Claude, ChatGPT, Cline, Cursor, VS Code) consume them. The "tool spec position" therefore moves from in-API to out-of-process: when a model receives a tool list at runtime, it may have been merged from multiple MCP servers at different scopes (user, repo, session). This is the protocol-layer foundation for Anthropic's tool_search and OpenAI's namespace/tool_search tools.