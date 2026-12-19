# Raw snapshot — Anthropic Message Batches API guide

- URL: https://platform.claude.com/docs/en/build-with-claude/batch-processing
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026 (covers current generation models incl. Fable 5 / Opus 5 / Sonnet 5)
- license: vendor proprietary

## Headline

"**reducing costs by 50%** and increasing throughput. ... most batches finishing in less than 1 hour."

## Limits

- ≤ 100,000 Message requests OR 256 MB, whichever first
- 24h expiration window
- Results available 29 days after creation
- Workspace-scoped
- Each batched request must have `max_tokens` ≥ 1; `max_tokens: 0` (cache pre-warming) is NOT supported inside a batch

## What's NOT batchable

| Parameter | Why |
|---|---|
| `stream: true` | Batch returns a single file, not a stream |
| `speed` (Fast mode) | Fast mode tunes synchronous latency |
| `store` / `previous_thread_event_id` (Threads) | Threads are stateful; batch isn't |
| `cache_hint` / `context_hint` | Sync scheduling hints only |
| `max_tokens: 0` | Cache pre-warming |
| `research_preview_2026_02: "active"` | Research preview not on batch path |

## Pricing (50% of standard)

| Model | Batch input | Batch output |
|---|---|---|
| Fable 5 | $5 / MTok | $25 / MTok |
| Opus 5 | $2.50 / MTok | $12.50 / MTok |
| Sonnet 5 | $1 / MTok | $5 / MTok |
| Sonnet 4.6 | $1.50 / MTok | $7.50 / MTok |
| Sonnet 4.5 | $1.50 / MTok | $7.50 / MTok |
| Haiku 4.5 | $0.50 / MTok | $2.50 / MTok |

## Cache + batch stacking

"The Message Batches API supports prompt caching ... Users typically experience cache hit rates ranging from **30% to 98%**, depending on their traffic patterns."

Recommendation: "Because batches can take longer than 5 minutes to process, consider using the **1-hour cache duration** with prompt caching for better cache hit rates when processing batches with shared context."

## Result types

`succeeded` / `errored` (no billing) / `canceled` (no billing) / `expired` (no billing).

## Tooling supported in batch

- Vision, tool use (incl. server tools: web_search, web_fetch, code_execution, MCP connectors, advisor, tool_search)
- System messages, multi-turn, extended thinking
- Most beta features