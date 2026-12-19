# Langfuse — Observation Types (vendor docs)
- fetched_at: 2026-08-25
- source_type: vendor-docs
- url: https://langfuse.com/docs/observability/features/observation-types
- recency: 2026

## Observation types
Langfuse supports 10 observation types:
- `event` — discrete events
- `span` — durations of units of work
- `generation` — AI model generations (incl. prompts, token usage, costs)
- `agent` — "decides on the application flow and can for example use tools with the guidance of a LLM"
- `tool` — single action (function/API call)
- `chain` — link between application steps
- `retriever` — data-retrieval step
- `evaluator` — relevance/correctness/helpfulness assessments
- `embedding` — embedding generation
- `guardrail` — protection against malicious content or jailbreaks

## SDK usage
```python
@observe(as_type="agent")
def run_agent_workflow(query):
    return process_with_tools(query)

@observe(as_type="tool")
def call_weather_api(location):
    return weather_service.get_weather(location)
```

## Notes for axis 03
- Captures: same 10 taxonomy as OpenInference (LLM/CHAIN/AGENT/TOOL/RETRIEVER/etc) — **Langfuse and OpenInference align**.
- Replay: trace data captured; replay via Playground for prompts.
- Sub-agent: explicit `agent` observation type + nested `@observe()`.
- This is the most complete capture-unit taxonomy among surveyed vendor tools.
