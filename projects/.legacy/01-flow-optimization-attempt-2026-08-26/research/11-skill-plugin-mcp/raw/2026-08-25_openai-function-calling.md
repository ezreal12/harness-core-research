# OpenAI Function Calling (tools) — developer guide
URL: https://platform.openai.com/docs/guides/function-calling
fetched: 2026-08-25
source_type: vendor-docs

> Truncated: full page is very long. Saved key sections only.

## How it works

"A function or tool refers in the abstract to a piece of functionality that we tell the model it has access to."

Tool types:
- **function** — JSON schema-defined callable
- **custom** — free text inputs/outputs
- **built-in** — web search, code interpreter, **MCP server access** (Connectors/MCP)

## The tool calling flow (verbatim)

1. Make a request to the model with tools it could call
2. Receive a tool call from the model
3. Execute code on the application side with input from the tool call
4. Make a second request to the model with the tool output
5. Receive a final response from the model (or more tool calls)

## Tool definition shape (Responses API)

```json
{
  "type": "function",
  "name": "get_weather",
  "description": "Retrieves current weather for the given location.",
  "parameters": { /* JSON schema */ },
  "strict": true
}
```

Notes on strict mode:
- `additionalProperties: false` required on each object
- All properties must be marked required (use `["string", "null"]` for optional)

## Namespaces (new — gpt-5+)

```json
{
  "type": "namespace",
  "name": "crm",
  "description": "CRM tools for customer lookup and order management.",
  "tools": [ { "type": "function", "name": "get_customer_profile", ... } ]
}
```

## Tool search (gpt-5.4+ only)

Defers rarely used tools. Model uses `tool_search` to discover and load tools. Pair function calling with tool search when you have many/large schemas.

## Token accounting (verbatim)

"Under the hood, functions are injected into the system message in a syntax the model has been trained on. This means callable function definitions count against the model's context limit and are billed as input tokens. If you run into token limits, we suggest limiting the number of functions loaded up front, shortening descriptions where possible, or using tool search so deferred tools are loaded only when needed."

**This is the clearest vendor confirmation that tool schemas are concatenated into the system message on OpenAI's side, not separated.**

## Function call output (Responses API)

```json
{
  "type": "function_call_output",
  "call_id": "call_12345xyz",
  "output": "Aquarius: Next Tuesday you will befriend a baby otter."
}
```

"The result you pass in the function_call_output message should typically be a string, where the format is up to you (JSON, error codes, plain text, etc.). The model will interpret that string as needed."

For images/files, pass an array of image/file objects instead of a string. No-return functions return "success" / "failure".

## Reasoning models

"Note that for reasoning models like GPT-5 or o4-mini, any reasoning items returned in model responses with tool calls must also be passed back with tool call outputs."

## tool_choice modes

- `auto` (default)
- `required` (one or more)
- `{type:"function", name:"..."}` (forced)
- `{type:"allowed_tools", mode:"auto", tools:[...]}` — restrict to subset of available tools, useful to maximize prompt caching hits

## Parallel function calling

"Functions can be called in parallel when built-in tools are also available. Built-in tools cannot be included in a parallel function-call batch."

Disable via `parallel_tool_calls: false`.

## Connectors / MCP (built-in tool)

The page links to `developers.openai.com/api/docs/guides/tools-connectors-mcp` for accessing MCP servers via a built-in tool, confirming OpenAI treats MCP as a first-class integration target.