# Raw snapshot — OpenAI Function Calling guide

- URL: https://platform.openai.com/docs/guides/function-calling
- Fetched: 2026-08-25
- Source type: vendor-docs
- License: N/A (vendor docs)

## Tool calling flow (verbatim)
"The tool calling flow has five high level steps:
1. Make a request to the model with tools it could call
2. Receive a tool call from the model
3. Execute code on the application side with input from the tool call
4. Make a second request to the model with the tool output
5. Receive a final response from the model (or more tool calls)

With Responses, your application can continue this flow for as many tool calls as the task requires."

## Tool spec positioning (verbatim)
"Functions are usually declared in the `tools` parameter of each API request. ... Under the hood, functions are injected into the system message in a syntax the model has been trained on. This means callable function definitions count against the model's context limit and are billed as input tokens. If you run into token limits, we suggest limiting the number of functions loaded up front, shortening descriptions where possible, or using tool search so deferred tools are loaded only when needed."

## Tool result positioning (verbatim)
"The tool call output can either be structured JSON or plain text, and it should contain a reference to a specific model tool call (referenced by `call_id` in the examples to come). ... When the model calls a function, you must execute it and return the result. ... The response `output` array contains an entry with the `type` having a value of `function_call`. Each entry with a `call_id` (used later to submit the function result), `name`, and JSON-encoded `arguments`."

Sample multiple function calls in one response:
```json
[
    {"id": "fc_12345xyz", "call_id": "call_12345xyz", "type": "function_call", "name": "get_weather", "arguments": "{\"location\":\"Paris, France\"}"},
    {"id": "fc_67890abc", "call_id": "call_67890abc", "type": "function_call", "name": "get_weather", "arguments": "{\"location\":\"Bogotá, Colombia\"}"},
    {"id": "fc_99999def", "call_id": "call_99999def", "type": "function_call", "name": "send_email", "arguments": "{\"to\":\"bob@email.com\",\"body\":\"Hi bob\"}"}
]
```

Execution loop:
```python
input_messages += response.output
for tool_call in response.output:
    if tool_call.type != "function_call":
        continue
    name = tool_call.name
    args = json.loads(tool_call.arguments)
    result = call_function(name, args)
    input_messages.append({
        "type": "function_call_output",
        "call_id": tool_call.call_id,
        "output": json.dumps(result),
    })
```

## Multi-tool / ordering (verbatim)
"The model may choose to call multiple functions in a single turn. You can prevent this by setting `parallel_tool_calls` to `false`, which ensures exactly zero or one tool is called."

## Best-practice quotes
- "Aim for fewer than 20 functions available at the start of a turn at any one time, though this is just a soft suggestion."
- "Use tool search to defer large or infrequently used parts of your tool surface instead of exposing everything up front."
- "If your application has many functions or large schemas, you can pair function calling with tool search to defer rarely used tools and load them only when the model needs them. Only `gpt-5.4` and later models support `tool_search`."

## Key claim for axis 06
OpenAI's design positions tool specs as a separate top-level `tools` array that the server injects into the system message. Tool results are returned as a dedicated typed item (`function_call_output`) with a `call_id` link. Multiple tool calls in one response are ordered by `output_index`. This is the canonical "structured tool calling" positioning model.