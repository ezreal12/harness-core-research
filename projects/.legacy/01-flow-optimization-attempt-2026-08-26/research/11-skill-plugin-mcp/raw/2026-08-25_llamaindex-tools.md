# LlamaIndex Tools module guide
URL: https://docs.llamaindex.ai/en/stable/module_guides/deploying/agents/tools/
fetched: 2026-08-25
source_type: vendor-docs

## Concept

"Having proper tool abstractions is at the core of building agentic systems in LlamaIndex. Defining a set of Tools is similar to defining any API interface, with the exception that these Tools are meant for agent rather than human use."

"We allow users to define both a Tool as well as a ToolSpec containing a series of functions under the hood."

"When using an agent or LLM with function calling, the tool selected (and the arguments written for that tool) rely strongly on the tool name and description of the tools purpose and arguments."

## Tool types

- `FunctionTool` — wraps any user-defined function (sync or async); can auto-infer schema from signature/docstring or let you customize
- `QueryEngineTool` — wraps a query engine (also wraps other agents since they inherit from `BaseQueryEngine`)
- `ToolSpec` (community contributed) — bundles of tools for a single service (e.g. Gmail)
- Utility tools — for handling large amounts of returned data

## FunctionTool example

```python
from llama_index.core.tools import FunctionTool

def get_weather(location: str) -> str:
    """Useful for getting the weather for a given location."""
    ...

tool = FunctionTool.from_defaults(get_weather)
# Tool name = function name by default; docstring = description by default
```

You can override `name` and `description` via `from_defaults(get_weather, name=..., description=...)`.

Use `Annotated[str, "..."]` to specify argument descriptions.

## QueryEngineTool

```python
from llama_index.core.tools import QueryEngineTool
tool = QueryEngineTool.from_defaults(query_engine, name="...", description="...")
```

## Tool Specs (LlamaHub)

Install: `pip install llama-index-tools-google`
Use: `tool_spec = GmailToolSpec(); agent = FunctionAgent(llm=llm, tools=tool_spec.to_tool_list())`

## Utility tools

### OnDemandLoaderTool
Wraps a LlamaIndex data loader. On invocation: loads → indexes (e.g. vector store) → queries "on-demand". All three steps happen in a single tool call.

→ LlamaIndex has a parallel MCP-style federation: one tool call transparently triggers multi-step RAG under the hood.

## MCP integration in LlamaIndex

The docs mention MCP integration pages under `python/framework/module_guides/mcp/`:
- Model Context Protocol (MCP) overview
- Converting Existing LlamaIndex Workflows & Tools to MCP
- LlamaCloud MCP Servers & Tools
- Using MCP Tools with LlamaIndex

LlamaIndex also exposes an MCP server (e.g. LlamaParse Platform MCP and Documentation search MCP) at `mcp.llamaindex.ai/mcp`.

## Key observations for axis 11

- LlamaIndex's Tool/FunctionTool is the per-tool abstraction (analogous to MCP `Tool`).
- `ToolSpec` is the per-service bundle (analogous to an MCP server's toolset).
- QueryEngineTool enables sub-agent composition via the tool-result slot.
- MCP federation goes both ways: LlamaIndex tools → MCP server (publish) and MCP tools → LlamaIndex agents (consume).