# Raw snapshot — Anthropic Prompt Caching (official docs)

- URL: https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026 (auto-updated vendor doc)
- license: vendor proprietary

## Summary

Anthropic's Claude API exposes two ways to enable prompt caching:

1. **Automatic caching** — add a single top-level `cache_control: {"type": "ephemeral"}` field. The system auto-applies the breakpoint to the last cacheable block and moves it forward as conversations grow. Best for multi-turn conversations.
2. **Explicit cache breakpoints** — place `cache_control` directly on individual content blocks. Up to 4 breakpoints per request.

Cache writes cost 1.25× base input price (5m TTL) or 2× base input price (1h TTL).
Cache reads cost 0.1× base input price.
Cache is refreshed for no additional cost on each use.

## How it works

- The system checks if a prompt prefix up to the breakpoint is cached.
- If found, it reuses it; otherwise it processes the full prompt and writes the prefix.
- Cache prefix order: `tools` → `system` → `messages` (each level builds on previous).
- Lookback window: 20 blocks per breakpoint. If a write was made at block N, and the next request has its breakpoint at N+21 or later, the lookback misses.

## Common mistake

Placing `cache_control` on a block that changes every request (e.g., a timestamp or per-request context) means the cache write at that block never matches later requests, and the lookback finds no prior writes at earlier positions. The fix: place `cache_control` on the LAST block whose prefix is identical across the requests you want to share.

## Cache invalidation table (what changes / what stays)

| What changes | tools | system | messages |
|---|---|---|---|
| Tool definitions | ✘ | ✘ | ✘ |
| Web search toggle | ✓ | ✘ | ✘ |
| Citations toggle | ✓ | ✘ | ✘ |
| Speed setting | ✓ | ✘ | ✘ |
| Tool choice | ✓ | ✓ | ✘ |
| Images | ✓ | ✓ | ✘ |
| Thinking parameters | model-specific | model-specific | ✘ |
| Effort setting | model-specific | model-specific | ✘ |

## Cache storage

- Workspace-level isolation (per workspace within org) on Claude API, AWS, Foundry.
- Bedrock and Google Cloud: org-level only.
- Different organizations never share caches, even with identical prompts.
- 100% exact matching (text + images) required up to and including the breakpoint.

## Minimum cacheable prompt length (per model)

- Claude Opus 5 / Fable 5 / Mythos 5: 512 tokens
- Claude Mythos Preview / Opus 4.7: 2,048 tokens
- Claude Opus 4.6 / 4.5: 4,096 tokens
- Claude Opus 4.8 / Sonnet 5/4.6/4.5 / Opus 4.1 / Opus 4 / Sonnet 4: 1,024 tokens
- Claude Haiku 4.5: 4,096 tokens
- Claude Haiku 3.5: 2,048 tokens

## Response fields (usage)

- `cache_creation_input_tokens` — tokens written to cache
- `cache_read_input_tokens` — tokens read from cache
- `input_tokens` — tokens after the LAST cache breakpoint (NOT all input)
- Total input = creation + read + after-breakpoint

## What can be cached

tools, system messages, text messages (user/assistant), images & documents, tool use and tool results. NOT thinking blocks directly. NOT sub-content blocks like citations. NOT empty text blocks.

## Best practices

- Use automatic caching for multi-turn conversations
- Place `cache_control` on the last block that stays identical
- For tools changing at different rates, use multiple breakpoints
- Place static content at the prompt's beginning
- Note: `tool_use` JSON key order can break caches in Swift/Go; verify deterministic serialization
