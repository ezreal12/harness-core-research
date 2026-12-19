# Raw snapshot — Anthropic Pricing (anthropic.com/pricing)

- URL: https://www.anthropic.com/pricing
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026 (Fable 5 / Opus 5 / Sonnet 5 / Haiku 4.5 lines)
- license: vendor proprietary

## Headline (API section)

"Save 50% with batch processing" — Batch processing for asynchronous workloads.

| Model | Input | Output | Cache write | Cache read |
|---|---|---|---|---|
| Fable 5 | $10 / MTok | $50 / MTok | $12.50 / MTok | $1 / MTok |
| Opus 5 | $5 / MTok | $25 / MTok | $6.25 / MTok | $0.50 / MTok |
| Sonnet 5 | $2 / MTok | $10 / MTok | $2.50 / MTok | $0.20 / MTok |
| Haiku 4.5 | $1 / MTok | $5 / MTok | $1.25 / MTok | $0.10 / MTok |

## Legacy model pricing (selected)

| Model | Input | Output | Cache write | Cache read |
|---|---|---|---|---|
| Opus 4.8 | $5 | $25 | $6.25 | $0.50 |
| Sonnet 4.6 | $3 | $15 | $3.75 | $0.30 |
| Opus 4.7 | $5 | $25 | $6.25 | $0.50 |
| Opus 4.6 | $5 | $25 | $6.25 | $0.50 |
| Sonnet 4.5 | $3 | $15 | $3.75 | $0.30 |
| Opus 4.5 | $5 | $25 | $6.25 | $0.50 |
| Opus 4.1 (retired, except Bedrock/Google Cloud) | $15 | $75 | $18.75 | $1.50 |
| Sonnet 4 (retired, except Bedrock/Google Cloud) | $3 | $15 | $3.75 | $0.30 |

## Notes

- "Prompt caching pricing reflects 5-minute TTL." (1-hour TTL available, see prompt-caching docs.)
- "US-only inference is available at 1.1x pricing for input and output tokens." — relevant data-residency lever.
- "Get up to 2.5x faster speeds with fast mode for Opus 5 at 2x standard pricing." — latency/cost trade documented.
- "Batch processing" = 50% off (cross-references `claude.com/pricing#api`).
- Claude Code included in Free/Pro/Max/Team/Enterprise plans with shared usage limits.
- "Managed Agents: $0.08 per session-hour for active runtime." — pricing for the new managed-agent runtime.
- "Web search: $10 per 1K searches" (does not include input/output tokens).
- "Code execution: 50 free hours daily per organization; $0.05 per hour per container."