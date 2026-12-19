# Raw snapshot — Google Gemini Context Caching

- URL: https://ai.google.dev/gemini-api/docs/caching (via Wayback 2025-12-25 snapshot; live URL was unreachable at fetch time)
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-12
- license: CC BY 4.0 (per Google docs footer)

## Two caching mechanisms

1. **Implicit caching** — automatically enabled on Gemini 2.5 models, no cost saving guarantee
2. **Explicit caching** — manually enabled on most models, cost saving guarantee

## Implicit caching

- Enabled by default for all Gemini 2.5 models
- Effective as of 2025-05-08
- Minimum input token count per model:
  - Gemini 3 Pro Preview: 4,096
  - Gemini 2.5 Pro: 4,096
  - Gemini 2.5 Flash: 1,024
- Increase chance of hit:
  - Put large and common contents at the beginning of the prompt
  - Send requests with similar prefix in a short amount of time
- Cache hit count visible in `usage_metadata`

## Explicit caching

- Pass content once, cache input tokens, refer to cached tokens for subsequent requests
- TTL: defaults to 1 hour, configurable
- Caching costs depend on input token size and TTL
- Cache operations: create, get, list, update (TTL only), delete

### Key behavior

- Cached content is a PREFIX to the prompt — the model doesn't distinguish cached vs regular input tokens
- No special rate or usage limits; standard rate limits apply, token limits include cached tokens
- Cached tokens returned in `usage_metadata` from cache create/get/list, and in `GenerateContent` when using the cache

### Use cases

- Chatbots with extensive system instructions
- Repetitive analysis of lengthy video files
- Recurring queries against large document sets
- Frequent code repository analysis

### Pricing components

1. Cache token count (input tokens cached, reduced rate when reused)
2. Storage duration (TTL-based billing)
3. Other standard charges

## API for explicit caching

```python
cache = client.caches.create(
    model=model,
    config=types.CreateCachedContentConfig(
        display_name='sherlock jr movie',
        system_instruction='You are an expert video analyzer...',
        contents=[video_file],
        ttl="300s",
    )
)
response = client.models.generate_content(
    model=model,
    contents='Introduce different characters...',
    config=types.GenerateContentConfig(cached_content=cache.name)
)
```

## Min/max

- Minimum input token count: 1,024 (2.5 Flash), 4,096 (2.5 Pro), 2,048 (3 Pro Preview)
- Maximum: same as the model's max context
