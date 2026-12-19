# OpenAI — Compaction docs

- URL: https://developers.openai.com/api/docs/guides/compaction
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025
- license: © OpenAI
- axis: 02 (also relevant to axis 04)

## Key claims

### Server-side compaction

> You can enable server-side compaction in a Responses create request by setting `context_management` with `compact_threshold`.
> - When the rendered token count crosses the configured threshold, the server runs server-side compaction.
> - No separate `/responses/compact` call is required in this mode.
> - The response stream includes the encrypted compaction item.

> ZDR note: server-side compaction is ZDR-friendly when you set `store=false` on your Responses create requests.

> The returned compaction item carries forward key prior state and reasoning into the next run using fewer tokens. It is opaque and not intended to be human-interpretable.

### Latency tip

> After appending output items to the previous input items, you can drop items that came before the most recent compaction item to keep requests smaller and reduce long-tail latency. The latest compaction item carries the necessary context to continue the conversation. If you use `previous_response_id` chaining, do not manually prune.

### Standalone compact endpoint

> This endpoint is fully stateless and ZDR-friendly.

> You send a full context window (messages, tools, and other items), and the endpoint returns a new compacted context window you can pass to your next `/responses` call.

> Note: the compacted window generally contains more than just the compaction item. It can also include retained items from the previous window.

> Output handling: do not prune `/responses/compact` output. The returned window is the canonical next context window, so pass it into your next `/responses` call as-is.

### Example

```python
compacted = client.responses.compact(
    model="gpt-5.6",
    input=long_input_items_array,
)
```

### Why it matters for context engineering

- OpenAI now treats compaction as a first-class API affordance
- Both server-side (auto) and standalone (manual) modes
- Compaction item is encrypted and opaque — server picks what to keep
- For chained `previous_response_id`, server-side compaction manages window automatically
