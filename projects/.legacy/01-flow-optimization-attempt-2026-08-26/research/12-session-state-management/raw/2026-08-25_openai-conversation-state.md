# Conversation state (OpenAI developer docs)

- URL: https://platform.openai.com/docs/guides/conversation-state
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-2026
- license: unknown (OpenAI docs)
- axis: 12 — session-state-management

## Key passages for axis 12

### Three state-management modes
> "While each text generation request is independent and stateless, you can still implement multi-turn conversations by providing additional messages as parameters to your text generation request."

> "OpenAI provides a few ways to manage conversation state, which is important for preserving information across multiple messages or turns in a conversation."

### Conversations API (durable identifier, cross-session)
> "The Conversations API works with the Responses API to persist conversation state as a long-running object with its own durable identifier. After creating a conversation object, you can keep using it across sessions, devices, or jobs.
>
> Conversations store items, which can be messages, tool calls, tool outputs, and other data."

### Previous response ID chaining
> "Another way to manage conversation state is to share context across generated responses with the `previous_response_id` parameter. This parameter lets you chain responses and create a threaded conversation."

### WebSocket mode branching (lineage vs lanes)
> "If you are using the Responses API WebSocket mode, continuation uses the same `previous_response_id` semantics as HTTP mode, but over a persistent socket with repeated `response.create` events.
>
> The connection-local cache keeps recent previous responses in memory for low-latency continuation. When you use `stream_id`, each lane can retain its latest response; `previous_response_id` still controls lineage, so a new lane can fork from a response on another lane while that response remains available. If an uncached ID cannot be resolved, send a new turn with `previous_response_id` set to `null` and pass full input context."

### Data retention / branch semantics
> "Response objects are saved for 30 days by default. They can be viewed in the dashboard logs page or retrieved via the API. You can disable this behavior by setting `store` to `false` when creating a Response.
>
> Conversation objects and items in them are not subject to the 30 day TTL. Any response attached to a conversation will have its items persisted with no 30 day TTL."

### Branches = fork from previous_response_id
> "Even when using `previous_response_id`, all previous input tokens for responses in the chain are billed as input tokens in the API."

### Compaction teaser
> "<a id="compaction-advanced"></a>
> ### Compaction
>
> Detailed compaction guidance now lives in [Compaction](https://developers.openai.com/api/docs/guides/compaction).
>
> - For `/responses` with `context_management` and `compact_threshold`, see Server-side compaction.
> - For explicit compaction control, see Standalone compact endpoint and the `/responses/compact` API reference."
