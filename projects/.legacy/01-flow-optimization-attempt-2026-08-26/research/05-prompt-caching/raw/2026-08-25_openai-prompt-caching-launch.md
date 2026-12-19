# Raw snapshot — OpenAI "Prompt Caching in the API" announcement

- URL: https://openai.com/index/api-prompt-caching/
- fetched_at: 2026-08-25
- source_type: blog (vendor)
- recency: 2024-10-01
- license: vendor proprietary

## Headline

- "Prompt Caching" announced 2024-10-01
- 50% discount on cached input tokens (note: this was the original discount; later docs show up to 90% with explicit GPT-5.6 settings)
- Automatic — no API integration changes required

## Models supported at launch

- GPT-4o (gpt-4o-2024-08-06)
- GPT-4o mini (gpt-4o-mini-2024-07-18)
- o1-preview, o1-mini
- Fine-tuned versions of the above

## Initial pricing (Oct 2024)

| Model | Uncached | Cached | Output |
|---|---|---|---|
| GPT-4o | $2.50 | $1.25 | $10.00 |
| GPT-4o fine-tuning | $3.75 | $1.875 | $15.00 |
| GPT-4o mini | $0.15 | $0.075 | $0.60 |
| GPT-4o mini fine-tuning | $0.30 | $0.15 | $1.20 |
| o1-preview | $15.00 | $7.50 | $60.00 |
| o1 mini | $3.00 | $1.50 | $12.00 |

## Caching behavior

- Automatic on prompts > 1,024 tokens
- Caches the longest prefix of a prompt that has been previously computed
- Starts at 1,024 tokens, increases in 128-token increments
- `cached_tokens` returned in `usage.prompt_tokens_details`

## Lifetime

- Typically cleared after 5-10 minutes of inactivity
- Always removed within 1 hour of last use
- Not shared between organizations
- Subject to OpenAI Enterprise privacy commitments

## Key takeaway

The original 2024 OpenAI design is **implicit-only** (no explicit breakpoints, no cache key for routing, no cache write charge). The 2026 docs at platform.openai.com show explicit mode + `prompt_cache_key` for GPT-5.6+, but the announcement blog captures the original simpler design.
