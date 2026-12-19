# Compaction (OpenAI developer docs)

- URL: https://developers.openai.com/api/docs/guides/compaction
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-2026
- license: unknown (OpenAI docs)
- axis: 12 — session-state-management

## Key passages for axis 12

### Compaction purpose
> "To support long-running interactions, you can use compaction to reduce context size while preserving state needed for subsequent turns.
>
> Compaction helps you balance quality, cost, and latency as conversations grow."

### Server-side compaction trigger
> "You can enable server-side compaction in a Responses create request (`POST /responses` or `client.responses.create`) by setting `context_management` with `compact_threshold`.
>
> - When the rendered token count crosses the configured threshold, the server runs server-side compaction.
> - No separate `/responses/compact` call is required in this mode.
> - The response stream includes the encrypted compaction item.
> - ZDR note: server-side compaction is ZDR-friendly when you set `store=false` on your Responses create requests."

### Compaction item is opaque / encrypted
> "The returned compaction item carries forward key prior state and reasoning into the next run using fewer tokens. It is opaque and not intended to be human-interpretable."

### Latency tip: prune pre-compaction items
> "Latency tip: After appending output items to the previous input items, you can drop items that came before the most recent compaction item to keep requests smaller and reduce long-tail latency. The latest compaction item carries the necessary context to continue the conversation. If you use `previous_response_id` chaining, do not manually prune."

### Standalone `/responses/compact` endpoint
> "For explicit control, use the standalone compact endpoint for stateless compaction in long-running workflows.
>
> This endpoint is fully stateless and ZDR-friendly.
>
> You send a full context window (messages, tools, and other items), and the endpoint returns a new compacted context window you can pass to your next `/responses` call.
>
> The returned compacted window includes an encrypted compaction item that carries forward key prior state and reasoning using fewer tokens. It is opaque and not intended to be human-interpretable."

### Do not prune compact output
> "Output handling: do not prune `/responses/compact` output. The returned window is the canonical next context window, so pass it into your next `/responses` call as-is."

### Example loop
```python
while keep_going:
    response = client.responses.create(
        model="gpt-5.3-codex",
        input=conversation,
        store=False,
        context_management=[{"type": "compaction", "compact_threshold": 200000}],
    )
    conversation.extend(response.output)
    conversation.append({"type": "message", "role": "user", "content": get_next_user_input()})
```
