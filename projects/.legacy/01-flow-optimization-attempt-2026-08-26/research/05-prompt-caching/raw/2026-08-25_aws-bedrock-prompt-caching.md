# Raw snapshot — AWS Bedrock Prompt Caching

- URL: https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026
- license: vendor proprietary (AWS)

## Overview

Optional feature for supported models. Cache composed of *cache checkpoints* that mark a contiguous subsection of the prompt (often a prompt prefix). Prefix must be static between requests; alterations cause cache misses.

## TTL

Resets with each successful hit. 5-minute TTL is most common; some models support 1-hour.

## Token minimums (per model)

- Claude Fable 5 / Mythos 5 / Opus 5: 512 tokens / 4 checkpoints
- Claude Mythos Preview: 4,096 tokens / 4 checkpoints
- Claude Opus 4.7: 4,096 tokens
- Claude Opus 4.6 / 4.5: 4,096 tokens
- Claude Opus 4.8: 1,024 tokens
- Claude Sonnet 5 / 4.6 / 4.5: 1,024 tokens
- Claude 3.7 Sonnet: 1,024 tokens (5m TTL only)
- Claude 3.5 Sonnet v2: 1,024 tokens (5m TTL, preview)
- Claude Haiku 4.5: 4,096 tokens
- GPT-5.6 Sol / Terra / Luna: 1,024 tokens / 4 checkpoints / 30-minute TTL

## Processing order and minimum

Checkpoints processed in order: `tools` → `system` → `messages`. Minimum cache size is evaluated against cumulative tokens across all three sections. Changing content in an earlier section invalidates later sections.

## For Anthropic Claude

- Simplified cache management: place a single cache checkpoint at the end of static content, system automatically looks back up to ~20 content blocks
- Up to 4 checkpoints for fine control
- 1-hour cache useful for: long agentic side-agents, storing long chat conversations, latency-important scenarios
- Longer TTL entries must appear before shorter TTLs in the same request

## For OpenAI (Responses API)

- **GPT-5.6+**: explicit cache breakpoints via `prompt_cache_breakpoint: { "mode": "explicit" }` on `input_text`, `input_image`, `input_file` blocks. Implicit (default) places auto breakpoint on latest message. Cache write = 1.25× input, cache read = 0.1×. Minimum prefix 1,024 tokens. 30-minute TTL via `prompt_cache_options.ttl: "30m"`.
- **GPT-5.5 and earlier**: automatic caching, no code changes needed. 1,024-token minimum. No cache write fee. Cache reads discounted.

## Usage fields in response

- `cacheReadInputTokens` — tokens read from cache
- `cacheWriteInputTokens` — tokens written to cache
- `cacheDetails` — TTL used
- `inputTokens` — only the NON-cached input tokens
- Total = inputTokens + cacheReadInputTokens + cacheWriteInputTokens

## Cache locations

`messages` (after a content block), `system` (after the system prompt array), `tools` (after a `toolSpec`).

## Playground

Automatic cache checkpoints created when combined input + model response reaches minimum token count for a checkpoint. Toggle in the playground UI.
