# Raw snapshot — Anthropic Streaming Messages docs

- URL: https://platform.claude.com/docs/en/build-with-claude/streaming
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026
- license: vendor proprietary

## Headline

"When creating a Message, you can set `\"stream\": true` to incrementally stream the response using server-sent events (SSE)."

## Event flow

1. `message_start` (Message object with empty content)
2. A series of content blocks, each with `content_block_start`, one or more `content_block_delta`, `content_block_stop`
3. One or more `message_delta` events (top-level Message updates)
4. `message_stop`

## Usage field in streams

> "The token counts shown in the `usage` field of the `message_delta` event are *cumulative*."

Implication: streaming requires accumulating tokens client-side to compute total cost; the SSE does NOT emit a per-delta token count.

## Fine-grained tool streaming

Per-tool opt-in via `eager_input_streaming` — streams parameter values without server-side buffering. Lower latency for tool_use output.

## Thinking streaming

When extended thinking is enabled with `display: "summarized"` (or default), `thinking_delta` events carry the CoT tokens. With `display: "omitted"`, only `signature_delta` arrives (no thinking content). The signature is used to verify the integrity of the thinking block.

## Error recovery

- **Claude 4.5 and earlier**: stream interruption recovery uses a continuation request with the partial response placed in an assistant message.
- **Claude 4.6 and later**: continuation uses a user message wrapping the partial response + instruction to continue ("Your previous response was interrupted and ended with [previous_response]. Continue from where you left off.").
- Tool-use and extended-thinking blocks CANNOT be partially recovered; resume from the most recent text block.

## Latency impact

No quantitative latency numbers on this docs page; the latency story for streaming is TTFT (time to first token). The launch blog (see axis 05) shows cache hit TTFT 2.4s vs no-cache 11.5s — but that's cache, not streaming per se.

## Long max_tokens requirement

"For requests with large `max_tokens` values, where the SDKs require streaming to avoid HTTP timeouts." — streaming is the only path for very long generations (128k tokens).