# Raw snapshot — Anthropic Tool Use docs

- URL: https://docs.anthropic.com/en/docs/tool-use
- Fetched: 2026-08-25
- Source type: vendor-docs
- License: N/A (vendor docs)

## Header (verbatim)
"Tool use (also called function calling) lets Claude call functions that you define or that Anthropic provides. Claude determines when to call a tool based on the user's request and the tool's description. It then returns a structured call that your application executes (client tools) or that Anthropic executes (server tools)."

## Tool spec positioning (verbatim)
"For tools you define, you write the schema and your application executes each call."

Client tools example (verbatim from Python):
```python
tools = [
    {
        "name": "get_weather",
        "description": "Get the current weather for a given location.",
        "input_schema": {
            "type": "object",
            "properties": {
                "location": {
                    "type": "string",
                    "description": "City and state, e.g. San Francisco, CA",
                }
            },
            "required": ["location"],
        },
    }
]
```

## Tool result positioning (verbatim round-trip)
```python
# Claude replies with a tool_use block naming the tool and its arguments.
response = client.messages.create(
    model="claude-opus-5",
    max_tokens=1024,
    tools=tools,
    messages=messages,
)
tool_use = next(block for block in response.content if block.type == "tool_use")

# Run the tool, then send the result back in a tool_result block.
weather = "15 degrees Celsius, partly cloudy"
messages += [
    {"role": "assistant", "content": response.content},
    {
        "role": "user",
        "content": [
            {"type": "tool_result", "tool_use_id": tool_use.id, "content": weather}
        ],
    },
]
followup = client.messages.create(
    model="claude-opus-5",
    max_tokens=1024,
    tools=tools,
    messages=messages,
)
```

The structure is: assistant content = [..., {type: tool_use, id, name, input}, ...]; next user turn = [{type: tool_result, tool_use_id, content}].

## Tool use system prompt tokens (verbatim table excerpt)
"Claude Opus 5 ... 286 tokens / 406 tokens
Claude Opus 4.8 ... 290 tokens / 410 tokens
...
These token counts are added to your normal input and output tokens to calculate the total cost of a request."

## Parallel tool use (verbatim)
"Tools differ primarily by where the code executes. ... Your code executes the operation and sends back a tool_result."

## Server tools vs client tools (verbatim)
"Server tools (such as `web_search`, `web_fetch`, `code_execution`, and `tool_search`) run on Anthropic's infrastructure: you see the results directly without handling execution, unless Claude calls the tool in the same group of parallel tool calls as one of your client tools"

## Tool search (verbatim summary)
"Work with thousands of tools by discovering and loading them on demand."

## Key claim for axis 06
Anthropic uses content blocks inside messages rather than a separate `tools` payload on every turn the way OpenAI does. Tool specs are defined once and referenced as `tools` on the request; tool results are returned as a `tool_result` block inside a user-role message, with a `tool_use_id` linking to the prior assistant tool_use block. The model emits a separate tool_use content block for each tool call; multiple in one turn is allowed (see "Parallel tool use" doc). The vendor adds a fixed system-prompt overhead when tools are present (286–804 tokens depending on model).