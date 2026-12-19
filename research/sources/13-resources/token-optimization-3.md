---
url: https://platform.openai.com/docs/guides/prompt-caching
title: OpenAI Prompt Caching documentation
fetched_at: 2026-08-31
source_type: docs
relevance: token-optimization
authors: OpenAI
year: 2026
venue: OpenAI Developer Documentation (current as of 2026)
---

# Prompt caching

## Why prompt caching matters

Prompt caching reuses work when requests share the same prompt prefix. This provides three main benefits:

- **Compute-efficient:** Avoid recalculating a prompt prefix that the model has already processed.
- **Cheaper input tokens:** Pay the model's reduced cached-input rate for reused tokens, discounted up to 90%.
- **Faster:** Reduce the time spent processing input before the response starts.

Prompt caching is enabled by default for supported OpenAI models. Use the Prompt Caching Dashboard to monitor cache read hit rates.

## What is the prompt cache?

As the model processes input tokens, it calculates intermediate key-value (KV) states. These states let the model refer back to earlier tokens while processing new input and generating a response. Prompt caching preserves that state for a reusable prefix. The prompt cache stores key-value (KV) tensors, not the tokens themselves.

OpenAI caches the model's full rendered context including OpenAI-provided instructions, developer messages, tool definitions, and conversation history containing text, images, documents, and supported audio.

Cache reuse requires the entire rendered prefix to match. If content or a relevant setting changes before a breakpoint, the prefix after that change cannot match the existing cache entry.

## How caching works

A **cache breakpoint** marks the end of a prompt prefix that OpenAI can save to the cache and reuse in later requests. A prompt prefix must meet the model's **minimum cacheable token length** before it can be cached.

- GPT-5.6 and later: minimum cacheable prefix is 1,024 visible input tokens
- Earlier models: minimum is 2,048 visible input tokens

### GPT-5.6 and later pricing

- Cache writes cost **1.25×** the standard uncached input-token rate
- Cache reads cost only **0.1×** that rate
- Writing a prefix once and fully reusing it once costs 1.35× its ordinary input cost, compared with 2× for processing it twice without caching
- Across ten requests, one write and nine full reads cost 2.15×, compared with 10× without caching

### Modes

**Explicit mode:** Set `prompt_cache_options.mode` to `explicit`. You mark each desired breakpoint by adding `prompt_cache_breakpoint: { "mode": "explicit" }` to a supported content block. Up to four cache writes per request; OpenAI considers up to the latest 50 breakpoints.

**Implicit mode:** OpenAI chooses breakpoint locations. A breakpoint is placed at the end of the latest eligible message.

## Cache lifetime

- GPT-5.6 and later: `prompt_cache_options.ttl` with supported value `30m` (default). A cached prefix remains eligible for reuse for 30 minutes after its most recent write or reuse.
- Earlier models: `prompt_cache_retention` with `in_memory` (5-10 min, up to 1h) or `24h` (typically ~30 min, up to 24h).

## Cache location

Cached states live on individual machines, where traffic above 15 requests per minute can lead to overflow routing. A request can reuse a cached prefix only if it reaches a machine holding a matching entry that has not expired. Caches are not shared across organizations and cannot be reused across regional processing boundaries.

`prompt_cache_key` controls grouping and distribution during higher-volume traffic to mitigate request overflow.

## Examples

### Single-turn LLM-as-a-Judge

Hypothetical deployment achieves **token cache-hit rate of around 70%**.

### Multi-turn agent

Reported **token cache-hit rate >90%** with `prompt_cache_key` defined for each user-agent pair, implicit caching mode, and explicit breakpoints after each tool result.

## 수학적 분석: minimum cacheable length cost trap

Break-even length formula:
$$L_{\mathrm{break\text{-}even}} = M\left(r + \frac{w-r}{N}\right)$$

For M=1,024, r=0.1, w=1.25: crossover = 102.4 + 1,177.6/N tokens. Across 10 requests, expanding an original prefix of at least 221 tokens to 1,024 tokens is cheaper. As reuse grows, the crossover approaches 102.4 tokens. A 103-token prefix needs at least 1,963 total requests to benefit; a prefix of 102 tokens or fewer never does.

## 이 출처가 "토큰 사용 최적화"와 관련된 이유

OpenAI 공식 문서로 GPT-5.6 시대 prompt caching의 가격 구조(쓰기 1.25× / 읽기 0.1×), 최소 캐시 가능 길이(1,024 vs 2,048 토큰), 50 브레이크포인트 슬롯, TTL 정책, prompt_cache_key 라우팅 전략, 70~90% 캐시 히트율 사례까지 실무 가이드를 제공한다. 토큰 사용 최적화 항목에서 Anthropic prompt caching과 함께 1차 인용 사례로 사용하기 좋다.
