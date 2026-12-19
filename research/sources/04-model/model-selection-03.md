---
url: https://openrouter.ai/docs/guides/routing/provider-selection
title: "OpenRouter Provider Routing Documentation"
fetched_at: 2026-08-31
source_type: docs
relevance: model-selection
authors: OpenRouter
year: 2026
venue: Official documentation
---

# OpenRouter Provider Routing

OpenRouter routes requests to the best available providers for the requested model. By default, requests are load-balanced across the top providers to maximize uptime. The `provider` object in the request body lets the caller customize routing.

## Default strategy (price-based load balancing)

For each model in the request, OpenRouter's default behavior is to load balance across providers, prioritizing price. Steps:

1. Prioritize providers that have not seen significant outages in the last 30 seconds.
2. For the stable providers, look at the lowest-cost candidates and select one weighted by inverse-square of the price (e.g. Provider A at $1/M is 9x more likely to be chosen than Provider C at $3/M).
3. Use the remaining providers as fallbacks.

If `sort` or `order` is set in `provider` preferences, load balancing is disabled.

## Provider sort options

- `sort: "price"` — always prioritize lowest price.
- `sort: "throughput"` — prioritize highest tokens/sec.
- `sort: "latency"` — prioritize lowest latency.
- Model slug shortcuts: `:nitro` (throughput + priority service tier), `:floor` (price + flex service tier).

## Performance thresholds (percentile-based)

`preferred_min_throughput` and `preferred_max_latency` accept either a single number (applies to p50) or an object with percentile cutoffs (p50/p75/p90/p99) measured over a rolling 5-minute window. Endpoints that miss the threshold are deprioritized, not excluded.

## Advanced features

- `partition: "none"` removes the default "group by model first" behavior so that endpoints across fallback models are sorted globally — useful for "cheapest model that meets performance" use cases.
- `require_parameters: true` only routes to providers that support all parameters in the request.
- `data_collection: "deny"` only routes to providers that do not retain user data.
- `zdr: true` only routes to Zero Data Retention endpoints.
- `quantizations` filters by quantization level (int4, int8, fp8, fp16, fp32).
- `order` lets the caller pin a fixed provider ordering; `allow_fallbacks: false` disables automatic fallback.

## Notes

- Base provider slug matches all endpoints for that provider (e.g. `"google-vertex"` matches every region); region-specific endpoints need full slugs (e.g. `"google-vertex/us-east5"`).
- Service tier endpoints (e.g. `openai/fast`, `google-vertex/flex`) are not matched by base slugs and must be opted in via `service_tier` or tier-suffixed slugs.
- Enterprise tier supports in-region routing (EU/US) so prompts and completions stay within the selected region.

## 이 출처가 "작업별 모델 선택"과 관련된 이유

OpenRouter의 provider routing은 "같은 모델이라도 어떤 공급자/엔드포인트가 더 빠르고, 싸고, 안정적인가"를 percentile·throughput·price로 선택한다. 같은 모델 안에서도 endpoint별 latency·cache hit·quantization이 다르기 때문에 본질적으로 "이 �리를 어디로 보낼 것인가"라는 task-aware provider 선택 문제를 다룬다. 04.01의 "운영 환경 endpoint-level 모델/공급자 선택" reference로 인용된다.
