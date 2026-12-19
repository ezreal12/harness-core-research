# OpenAI — Compaction guide (official docs)

- URL: https://platform.openai.com/docs/guides/compaction
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-2026 (date unknown; docs show current API)
- license: © OpenAI
- axis: 04

## Key claims and primitives

### Server-side compaction
- Enable with `context_management=[{"type": "compaction", "compact_threshold": N}]` in `/responses` or `client.responses.create`.
- When the rendered token count crosses the threshold, the server runs a compaction pass.
- No separate `/responses/compact` call needed in this mode.
- The response stream includes an **encrypted compaction item** — opaque, not human-interpretable.
- ZDR (Zero Data Retention) friendly when `store=False` on the Responses create request.

### Latency tip
- "After appending output items to the previous input items, you can drop items that came before the most recent compaction item to keep requests smaller and reduce long-tail latency. The latest compaction item carries the necessary context to continue the conversation."

### Standalone compact endpoint
- `POST /responses/compact` — fully stateless, ZDR-friendly.
- Send a full context window; the endpoint returns a new compacted context window.
- The returned compacted window includes an encrypted compaction item.
- "do not prune `/responses/compact` output."

### Default `compact_threshold` example
- `compact_threshold: 200_000` (per Python example, suggesting ~200K tokens is a typical use).

## Example user flow (verbatim Python)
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

## For axis 04
- **Canonical OpenAI compaction reference (2025-2026).** Uses an explicit, configurable token-threshold trigger.
- Distinguishes two modes: server-side (automatic, in the same request) vs. standalone (explicit, two-step).
- The compaction item is **opaque** — i.e., OpenAI does not let the developer read or modify the summary. This is a critical difference vs. Anthropic's promptable compaction.
- This single doc removes a key gap: OpenAI's auto-compaction story is now first-party and standardized.

## Quote (verbatim)
> "The returned compaction item carries forward key prior state and reasoning into the next run using fewer tokens. It is opaque and not intended to be human-interpretable."
