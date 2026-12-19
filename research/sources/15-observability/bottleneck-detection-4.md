---
url: https://docs.arize.com/phoenix/tracing/how-to-tracing/cost-tracking
title: Cost Tracking (Arize Phoenix)
fetched_at: 2026-08-31
source_type: docs
relevance: bottleneck-detection
authors: Arize AI
year: 2026
venue: Arize Phoenix Docs
---

# Cost Tracking

Phoenix allows you to track token-based costs for LLM runs automatically. The costs are calculated from token counts and model pricing data, then rolled up to the trace and project level for comprehensive cost analysis.

In most cases it is simplest to let Phoenix handle cost calculation using its built-in model pricing table. When custom pricing is required, you can create custom cost configurations in Settings > Models.

## Send token counts

For Phoenix to accurately derive costs for LLM spans, you need to provide token counts in your traces. If you are using OpenInference auto-instrumentation with OpenAI, Anthropic, or other supported instrumentation, token counts and model information are automatically captured. If you are manually instrumenting your code, you should include the appropriate token count attributes in your spans. If you are using OpenTelemetry directly, ensure that your LLM spans include the OpenInference semantic conventions for token counts.

## Required span attributes for cost tracking

Phoenix uses the OpenInference semantic conventions for cost tracking. The following attributes are required:

Basic token counts:
- llm.token_count.prompt (Integer)
- llm.token_count.completion (Integer)
- llm.token_count.total (Integer)

Model information:
- llm.model_name (String)
- llm.provider (String)

Detailed token breakdown (optional):
- llm.token_count.prompt_details.cache_read
- llm.token_count.prompt_details.cache_write
- llm.token_count.prompt_details.audio
- llm.token_count.completion_details.reasoning
- llm.token_count.completion_details.audio

## Model pricing configuration

Phoenix includes a comprehensive model pricing table with built-in support for popular models from:

- OpenAI: GPT-3.5, GPT-4, GPT-4 Turbo, GPT-4o, GPT-5, and newer models
- Anthropic: Claude 1.x, Claude 2.x, Claude 3.x, Claude 3.5, Claude 4.x models
- Google: Gemini 1.x, Gemini 2.x, Gemini 3.x models
- Cerebras, Fireworks AI, Groq, Moonshot (Kimi), other providers

### Managing model prices

- View and manage model pricing through Settings → Models.
- Add custom models or override pricing for existing models.
- Set different prices for prompt (input) and completion (output) tokens.
- Use Name Pattern (regex) to match the model name in traces.

### Advanced pricing configuration

- Prompt Price Breakdown: Different rates for cache_read, cache_write, audio, image, video tokens.
- Completion Price Breakdown: Different rates for reasoning, audio, image tokens.
- Provider Matching: Match models by provider to avoid naming conflicts.

## Viewing cost data

- Trace-level costs: Total cost for the entire trace. Breakdown by prompt vs completion costs.
- Span-level costs: Individual span costs with detailed breakdowns. Token type-specific cost details.
- Session-level costs: Aggregated costs across all traces within a session.
- Experiment-level costs: Phoenix automatically tracks costs for traced experiments.
- Project-level analytics: Total costs across all traces in a project. Cost trends over time. Most expensive models.

## 출처가 "병목과 낭비 탐지"와 관련된 이유

Phoenix는 token 단위에서 cache_read/cache_write/reasoning/audio까지 분리해 비용을 계산하고, 이를 trace/span/session/experiment/project 레벨로 roll-up 한다. "어느 호출이 비싼가"가 아니라 "어느 모델·cache 미스·reasoning token 폭증이 비용을 잡아먹는가"를 분리해서 보여주며, 이는 비용 병목의 근본 원인을 찾는 데 필수적이다.