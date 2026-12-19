# Raw snapshot — OpenAI Streaming API guide

- URL: https://platform.openai.com/docs/guides/streaming
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026
- license: vendor proprietary

## Headline

"By default, when you make a request to the OpenAI API, we generate the model's entire output before sending it back in a single HTTP response. ... Streaming responses lets you start printing or processing the beginning of the model's output while it continues generating the full response."

Transport: HTTP streaming (`stream=true`) over server-sent events (SSE). Persistent WebSocket transport available via `previous_response_id` (Responses API WebSocket mode).

## Common events

```
response.created
response.output_text.delta
response.completed
error
```

(Plus typed events for function calls, file search, code interpreter, refusals.)

## Moderation caveat

> "Note that streaming the model's output in a production application makes it more difficult to moderate the content of the completions, as partial completions may be more difficult to evaluate. ... If you request moderation scores with a generation request, the scores arrive after the full generated output is available. They aren't included with partial output deltas."

Implication for the project: streaming + safety = need to buffer or post-hoc filter, which partially negates TTFT benefit for safety-critical apps.

## Cost implication

No explicit per-token cost difference between streamed and non-streamed calls on OpenAI — the same `usage` fields are returned on the final `response.completed` event. Streaming is a latency optimization, not a cost optimization.

## Throughput vs. latency trade

Streaming trades off server-side batching efficiency for client-perceived latency. For high-QPS apps, batched non-streaming calls with max throughput often have lower per-token cost in aggregate (less time per request).