# LangChain tools (Python) docs
URL: https://docs.langchain.com/oss/python/langchain/tools
fetched: 2026-08-25
source_type: vendor-docs

> Truncated: full page is very long. Key observations saved.

## What tools are

"Tools extend what agents can do—letting them fetch real-time data, execute code, query external databases, and take actions in the world. Under the hood, tools are callable functions with well-defined inputs and outputs that get passed to a chat model. The model decides when to invoke a tool based on the conversation context, and what input arguments to provide."

## Basic tool definition

```python
from langchain.tools import tool

@tool
def search_database(query: str, limit: int = 10) -> str:
    """Search the customer database for records matching the query."""
    return f"Found {limit} results for '{query}'"
```

"Type hints are required as they define the tool's input schema. The docstring should be informative and concise."

## Server-side tool use

"Some chat models feature built-in tools (web search, code interpreters) that are executed server-side."

## Reserved argument names

`config` and `runtime` are reserved. Use the `ToolRuntime` parameter for runtime access (state, store, etc.). The `runtime` parameter is hidden from the model schema.

## ToolRuntime

Components exposed:
- State — short-term memory (messages, custom fields)
- Context — immutable per-run config (user IDs, session info)
- Store — long-term memory (persistent across conversations)
- Stream Writer — emit real-time updates
- Execution Info — thread_id, run_id, attempt number
- Server Info — assistant_id, graph_id, authenticated user (LangGraph Server)
- Config — RunnableConfig
- Tool Call ID — unique identifier for this invocation

## Tool execution model

In LangChain, tools are used by agents via `create_agent`. Tool error handling is configured through middleware.

For LangGraph workflows, tool execution is handled by `ToolNode`. `ToolNode` enforces: every `AIMessage` tool call must have a corresponding `ToolMessage`.

## Tool return values

Four return modes:
1. **string** — converted to `ToolMessage`, model reads text
2. **object** (dict) — serialized as tool output, model inspects fields
3. **multimodal content** — return list of content blocks (text, image, etc.) → multimodal `ToolMessage`
4. **Command** — return LangGraph `Command(update=...)` with optional `ToolMessage` to mutate graph state

`return_direct=True`:
- Tool's output wrapped in `ToolMessage`
- Agent stops looping; returns tool output as final response without another LLM call
- Mixed parallel calls: if any tool in a batch lacks `return_direct=True`, agent does NOT exit; routes back to model with all ToolMessages

## Multimodal tool content (MCP-relevant)

"For block types and provider-specific requirements, see Multimodal messages. MCP tools that return images or mixed content are converted the same way; see Multimodal tool content."

→ LangChain's MCP integration converts MCP content arrays (`text`, `image`, `resource`) directly into standard content blocks.

## Error handling

`@wrap_tool_call` middleware can convert tool exceptions into `ToolMessage` with retry/error semantics, so the model can see the failure as a normal result.