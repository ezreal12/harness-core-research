# Raw snapshot — Azure OpenAI Prompt Caching

- URL: https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/prompt-caching
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026-08-11 (page ms.date)
- license: vendor proprietary (Microsoft)

## Overview

Prompt caching reduces latency and cost for prompts with identical content at the beginning. Standard deployments: cache reads at a discount. Provisioned Throughput (PTU-M): up to 100% discount on input tokens.

## Pricing

- Pre-GPT-5.6: no extra write charge
- GPT-5.6+: cache writes can incur charges in addition to discounted reads
- Same pricing for in-memory and extended retention

## Cache key

- GPT-5.6+: set `prompt_cache_key` to group related requests
- If requests for same prefix+key exceed ~15/min, some may miss
- For higher volume, distribute across keys with stable mapping

## Cache breakpoints (GPT-5.6+)

- Explicit mode: `prompt_cache_options.mode: "explicit"`
- Implicit mode (default): breakpoint on latest message, plus any explicit ones
- Up to 4 new cache writes per request
- In explicit mode: up to 4 explicit breakpoints
- In implicit mode: implicit uses one slot, so 3 explicit slots remaining
- Breakpoints from earlier turns are read-only
- Up to 50 breakpoints considered for reads
- Responses API: `input_text`, `input_image`, `input_file` blocks
- Chat Completions API: `text`, `image_url`, `input_audio`, `file` blocks

## Cache retention

- GPT-5.6+: `prompt_cache_options.ttl: "30m"` (default and only)
- Pre-GPT-5.6: `prompt_cache_retention: "in_memory"` or `"24h"`
  - In-memory: 5-10 min inactivity, up to 1h
  - 24h: offloads KV tensors to GPU-local storage
  - Default depends on ZDR: ZDR enabled → in_memory; otherwise → 24h
- Extended retention models: gpt-5.5, 5.4, 5.3-codex, 5.2, 5.1*, 5.0, 5-codex, 4.1

## PTU-M

- Standard pay-as-you-go supports cache breakpoints; PTU-M does NOT
- PTU-M supports prompt caching but doesn't expose `cache_write_tokens` or support breakpoints

## Data residency

- In-memory: compatible with all data residency regions
- Extended: stored on GPU machines; stays in data zone (Data Zone Standard/Provisioned) or regional boundary (Regional)

## Requirements

- Minimum 1,024 tokens
- First 1,024 tokens identical between requests
- Cache hits appear as `cached_tokens` in `prompt_tokens_details`
- A single character difference in first 1,024 tokens → cache miss

## Best practices

- Stable content at beginning, dynamic at end
- Reuse consistent `prompt_cache_key`
- Place explicit breakpoints after stable content (GPT-5.6+)
- Monitor `cached_tokens` and `cache_write_tokens`
- Maintain steady stream with identical prefixes
