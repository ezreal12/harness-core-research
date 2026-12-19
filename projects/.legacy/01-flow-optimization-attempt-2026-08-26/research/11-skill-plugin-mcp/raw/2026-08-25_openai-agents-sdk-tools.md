# OpenAI Agents SDK — Tools
URL: https://openai.github.io/openai-agents-python/tools/
fetched: 2026-08-25
source_type: vendor-docs

## Five categories of tools (verbatim)

"Hosted OpenAI tools: execute for the model on OpenAI servers.
Local/runtime execution tools: `ComputerTool` and `ApplyPatchTool` always run in your environment, while `ShellTool` can run locally or in a hosted container.
`FunctionTool` instances: wrap any Python function as a tool.
Agents as tools: expose an agent as a callable tool without a full handoff.
Experimental: Codex tool: run workspace-scoped Codex tasks from a tool call."

## Hosted tools (verbatim)

- `WebSearchTool` — web search
- `FileSearchTool` — OpenAI Vector Stores retrieval
- `CodeInterpreterTool` — sandboxed code execution
- `HostedMCPTool` — exposes a remote MCP server's tools to the model
- `ImageGenerationTool` — image generation
- `ToolSearchTool` — load deferred tools, namespaces, or hosted MCP servers on demand
- `ProgrammaticToolCallingTool` — coordinate eligible tools from generated JavaScript

## Hosted tool search

"Tool search lets OpenAI Responses models defer large tool surfaces until runtime, so the model loads only the subset it needs for the current turn."

Surfaces: `@function_tool(defer_loading=True)`, `tool_namespace(name=..., description=..., tools=[...])`, `HostedMCPTool(tool_config={..., "defer_loading": True})`.

→ Both function tools AND MCP servers can be deferred via the same `ToolSearchTool` — this is the unified "progressive disclosure" surface in the OpenAI world.

## Hosted container shell + skills

```python
csv_skill: ShellToolSkillReference = {
    "type": "skill_reference",
    "skill_id": "skill_698bbe879adc81918725cbc69dcae7960bc5613dadaed377",
    "version": "1",
}

ShellTool(environment={
    "type": "container_auto",
    "network_policy": {"type": "disabled"},
    "skills": [csv_skill],
})
```

→ Confirms OpenAI also implements Skills as first-class objects inside their hosted shell. The `skill_reference` is OpenAI's MCP-Skills equivalent: `type` + `skill_id` + `version`.

## Programmatic Tool Calling

"Programmatic Tool Calling lets a supported OpenAI Responses model generate JavaScript that calls eligible tools, combines their outputs, and returns one result to the model."

→ This is OpenAI's answer to MCP's MCP Apps / Claude's "agent-as-tool" pattern: model generates code that calls tools, only the final result reaches the model. Reduces round-trips for multi-tool workflows.

## Function tool schema derivation (verbatim)

"We use Python's `inspect` module to extract the function signature, along with `griffe` to parse docstrings and `pydantic` for schema creation."

The name → function name. Description → docstring. Schema → signature. Arg descriptions → docstring. Supports google/sphinx/numpy docstring formats.

## Tool output modes

- Text (string)
- `ToolOutputImage` / `ToolOutputFileContent` / `ToolOutputText`
- Custom structured output via `output_type=...` Pydantic model / TypedDict / dataclass

## Agents-as-tools

"Agents as tools: expose an agent as a callable tool without a full handoff."

→ This is the OpenAI Agents SDK's primitive for sub-agent composition. The sub-agent's run becomes a tool result in the parent.