# Raw snapshot — OpenAI Prompt Caching docs

- URL: https://platform.openai.com/docs/guides/prompt-caching
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026
- license: vendor proprietary

## Why prompt caching matters

- Reuses work when requests share the same prompt prefix
- Compute-efficient: avoids recalculating prompt prefix
- Up to 90% cheaper input tokens
- Faster time-to-first-token

## What is cached

- Stores key-value (KV) tensors, not tokens
- Full rendered context: hidden system content + developer messages + tool definitions + conversation history (text, images, documents, audio)
- Cache reuse requires the entire rendered prefix to match

## Cache location

- Cached states live on individual machines
- Traffic above ~15 requests/min can trigger overflow routing
- A request reuses a cached prefix only if it reaches a machine holding a matching non-expired entry
- Not shared across organizations or regional processing boundaries

## Caching modes (GPT-5.6 and later)

- **Explicit mode** (`prompt_cache_options.mode: "explicit"`): Developer places `prompt_cache_breakpoint: { "mode": "explicit" }` on a supported content block. Up to 4 cache writes per request, up to 50 breakpoints considered for reads.
- **Implicit mode** (default): OpenAI places a breakpoint at the end of the latest eligible message. Explicit breakpoints can be added alongside.

## Cache lifetime

- GPT-5.6+: `prompt_cache_options.ttl: "30m"` (default and only supported value, but may be retained longer)
- Earlier models: `prompt_cache_retention: "in_memory"` (5-10 min, up to 1h) or `"24h"`
- Default depends on Zero Data Retention (ZDR) org setting

## Cache key

- `prompt_cache_key` (optional) helps group requests with the same prefix reach the same machine
- Suggested pattern: `prompt_name_v1:user_123` or `prompt_name_v1:workspace_acme:shard_3`
- Keys influence routing; do NOT pin requests to a machine or guarantee a read

## Settings that affect the cached prefix

| Setting | Impact |
|---|---|
| `model` | Different model → different weights/caching |
| `tools` | Names, descriptions, schemas, ordering, tool-specific instructions |
| `parallel_tool_calls` | Can change parallel-call instructions |
| `text.format` | Adds output-format instructions and schema |
| `reasoning.effort` | Can change model-side reasoning instructions |
| `text.verbosity` | Changes detail-level instructions |
| `context_management` (compaction) | Replaces earlier content with compacted context |

## Pricing (GPT-5.6+)

- Cache write: 1.25× uncached input
- Cache read: 0.1× uncached input
- Break-even original length formula: L_break_even = M × (r + (w-r)/N)

## Migration from earlier models

- Replace `prompt_cache_retention` with `prompt_cache_options.ttl`
- Keep `prompt_cache_key` values
- If default breakpoint includes varying content, add explicit breakpoint after stable prefix
- Use `prompt_cache_options.mode: "explicit"` when later content isn't worth writing

## Examples (cache hit rates, hypothetical per OpenAI)

- Single-turn LLM-as-judge: ~70% token cache hit rate
- Multi-turn agent: >90% token cache hit rate

## Gotchas

- A "shared prefix" is not always a "cached prefix" — without a breakpoint after stable content, implicit caching writes through the varying suffix
- Minimum cacheable length varies by model (1,024 for GPT-5.6+; 2,048 for older)
- Compaction can reduce cache reuse
- Manual cache clearing: NOT supported
- Cached prompts count toward rate limits
