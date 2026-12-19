# Raw snapshot — Mistral API spec (Chat Completion request fields)

- URL: https://docs.mistral.ai/api/endpoint/chat
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026
- license: vendor proprietary (Mistral)

## Key finding: prompt_cache_key parameter

The Mistral Chat Completions API exposes a `prompt_cache_key` field on the request body:

> "A cache key for prompt caching. Use the same key for requests with shared prompt prefixes, such as multi-turn conversations or repeated system prompts, to increase cache hits. Cached tokens are billed at 10% of the standard input token price."

This is the ONLY prompt-caching-related field in the request schema. Mistral does not appear to expose:
- Explicit breakpoints
- TTL settings
- Cache-mode toggles (explicit vs implicit)
- Cache write / read token counts in the response (per the spec page we captured)

## Other relevant fields

- `prompt_mode: "reasoning"` — high-level intent, internally mapped to system prompts
- `prediction` — predicted completion, can optimize response times
- `prefix: true` — flag on an assistant message to enforce a specific output prefix
- `safe_prompt` — inject safety prompt before all conversations
- `metadata: map<any>` — free-form metadata (potential cache-key candidate but undocumented)

## Other Mistral docs context

- `mistral-moderation-2603` (March 2026 model) powers moderation
- Guardrails run input-only (before model)
- `prefix` flag is for "prepending content to the assistant's response" (e.g., enforce format)

## Notes

- Mistral docs do NOT have a dedicated "Prompt Caching" guide page (404 on multiple paths tried)
- No blog post or changelog entry dedicated to prompt caching was located in the limited search
- The presence of `prompt_cache_key` and "Cached tokens are billed at 10% of the standard input token price" suggests Mistral has implicit-only caching with key-based routing (similar to pre-2024 OpenAI), but the lack of a dedicated page makes verification limited
