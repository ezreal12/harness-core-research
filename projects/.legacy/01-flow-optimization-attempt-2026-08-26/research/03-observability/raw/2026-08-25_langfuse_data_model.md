# Langfuse — Core Concepts (vendor docs)
- fetched_at: 2026-08-25
- source_type: vendor-docs
- url: https://langfuse.com/docs/observability/data-model
- recency: 2026

## Data model
- **Observations** — "individual steps of your application: LLM calls, tool calls, retrieval steps, and so on. They can be nested to reflect the structure of your application, and Langfuse supports several LLM-specific observation types such as generations and events."
- **Trace** — "a single request or operation, for example one chatbot interaction from the user's question to the final response. It is the logical grouping of all observations that share the same `trace_id`."
- **Sessions** — "group traces that are part of the same user interaction. A common example is a thread in a chat interface."

## Trace-level attributes (propagated automatically)
- `user_id`, `session_id`, `tags`, `metadata` — propagated to every observation.

## How Langfuse captures data
- "Built on OpenTelemetry"
- "Langfuse SDKs send tracing data asynchronously in the background. Trace events are queued locally and flushed in batches, so your application's response time is not affected."
- For short-lived applications: must call `flush()` before exit.

## Notes for axis 03
- Captures: trace tree with nested observations (sessions → traces → generations/span/events).
- Replay: traces stored as records, UI supports viewing. Playground allows prompt iteration but not full execution replay.
- Sub-agent: nested observations via @observe() decorator stack.
- OTel-native: any OTel-compatible backend can consume Langfuse traces.
