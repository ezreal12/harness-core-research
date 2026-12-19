# Tool use with Claude (Anthropic docs)
URL: https://docs.claude.com/en/docs/agents-and-tools/tool-use/overview
fetched: 2026-08-25
source_type: vendor-docs

## How tool use works

"Tools differ primarily by where the code executes. **Client tools** (including user-defined tools and tools with Anthropic-defined schemas, such as `bash` and `text_editor`) run in your application. Claude responds with `stop_reason: 'tool_use'` and one or more `tool_use` blocks. Your code executes the operation and sends back a `tool_result`. **Server tools** (such as `web_search`, `web_fetch`, `code_execution`, and `tool_search`) run on Anthropic's infrastructure..."

## Round-trip shape (curl snippet verbatim)

```bash
# Second request sends result back in a tool_result block
TOOLS='[ { "name": "get_weather", "description": "...", "input_schema": {...} } ]'
RESPONSE=$(curl ... { model: "claude-opus-5", max_tokens: 1024, tools: $tools,
  tool_choice: {type: "auto", disable_parallel_tool_use: true},
  messages: [{role: "user", content: $msg}] })

WEATHER="15 degrees Celsius, partly cloudy"
curl ... {
  model: "claude-opus-5", max_tokens: 1024, tools: $tools,
  tool_choice: {type: "auto", disable_parallel_tool_use: true},
  messages: [
    {role: "user", content: $msg},
    {role: "assistant", content: $assistant},
    {role: "user", content: [
      {type: "tool_result", tool_use_id: $tool_use_id, content: $weather}
    ]}
  ]
}
```

Key observations:
- `tools` is a top-level request field (sibling of `messages`), NOT inside the system message
- Each tool is `{name, description, input_schema}` with JSON-Schema
- Response carries `tool_use` content blocks with `id` (e.g. `toolu_01A09q90qw90lq917835lq9`)
- `tool_result` is sent back as a `user`-role message with a `content` array of typed blocks
- `tool_use_id` links the result to the originating call
- `tool_choice: {type: "auto", disable_parallel_tool_use: true}` controls parallelism

## Pricing / token accounting

"When you use `tools`, the API also automatically includes a special system prompt for the model that enables tool use." System prompt token overhead per model (Claude Opus 5: 286 auto/none, 406 any/tool).

## When Claude uses tools

"With the default `tool_choice` of `{'type': 'auto'}`, Claude determines on each turn whether to call a tool or respond directly. It calls a tool when the request maps to that tool's described capability and the answer isn't already in context."

Trigger behavior is steerable via system prompt:
- "Use the tools to investigate before responding." (light)
- "Always call a tool first before responding." (strong)
- "Use your judgment about whether to call a tool or respond directly." (conservative)

To require a tool call rather than rely on prompting, set `tool_choice` to `any` or a specific `tool`.

## MCP connector reference

"For connecting to Model Context Protocol (MCP) servers, see the MCP connector. For building your own MCP client, see the Model Context Protocol guide to building an MCP client."