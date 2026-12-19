# Raw snapshot — OpenAI Pricing (developers.openai.com/api/docs/pricing)

- URL: https://platform.openai.com/docs/pricing
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026 (auto-updated; gpt-5.6 line, regional processing uplift effective 2026-03-05, Flex/Fast mode restructured 2026-07-30)
- license: vendor proprietary

## Headline

- "Prices per 1M tokens" for all chat, realtime, image, video, transcription, embedding, fine-tuning, moderation, web search, file search, Agent Kit.
- Five service tiers per model family: Standard, Batch, Flex, Fast mode (priority), Cyber (Daybreak).
- Regional processing uplift: 10% for models released on/after 2026-03-05.
- Fast mode (renamed from Priority) is `service_tier: "fast"`; `service_tier: "priority"` still accepted.

## Pricing tiers (selected 2026 entries)

| Model | Tier | Short input | Short cached input | Short cache write | Short output |
|---|---|---|---|---|---|
| gpt-5.6-sol | Standard | $4.00 | $0.40 | $5.00 | $20.00 |
| gpt-5.6-terra | Standard | $2.00 | $0.20 | $2.50 | $12.00 |
| gpt-5.6-luna | Standard | $0.20 | $0.02 | $0.25 | $1.20 |
| gpt-5.5 | Standard | $5.00 | $0.50 | - | $30.00 |
| gpt-5.5-pro | Standard | $30.00 | - | - | $180.00 |
| gpt-5.4 | Standard | $2.50 | $0.25 | - | $15.00 |
| gpt-5.4-mini | Standard | $0.75 | $0.075 | - | $4.50 |
| gpt-5.4-nano | Standard | $0.20 | $0.02 | - | $1.25 |
| gpt-5.1 | Standard | $1.25 | $0.125 | - | $10.00 |
| gpt-5 | Standard | $1.25 | $0.125 | - | $10.00 |
| gpt-5-mini | Standard | $0.25 | $0.025 | - | $2.00 |
| gpt-5-nano | Standard | $0.05 | $0.005 | - | $0.40 |
| gpt-4.1 | Standard | $2.00 | $0.50 | - | $8.00 |
| gpt-4.1-mini | Standard | $0.40 | $0.10 | - | $1.60 |
| gpt-4.1-nano | Standard | $0.10 | $0.025 | - | $0.40 |
| gpt-4o | Standard | $2.50 | $1.25 | - | $10.00 |
| gpt-4o-mini | Standard | $0.15 | $0.075 | - | $0.60 |
| o1 | Standard | $15.00 | $7.50 | - | $60.00 |
| o3-pro | Standard | $20.00 | - | - | $80.00 |
| o3 | Standard | $2.00 | $0.50 | - | $8.00 |
| o4-mini | Standard | $1.10 | $0.275 | - | $4.40 |
| gpt-5.6-sol | Batch | $2.00 | $0.20 | $2.50 | $10.00 |
| gpt-5.6-terra | Batch | $1.00 | $0.10 | $1.25 | $6.00 |
| gpt-5.6-luna | Batch | $0.10 | $0.01 | $0.125 | $0.60 |
| gpt-5.6-sol | Flex | $2.00 | $0.20 | $2.50 | $10.00 |
| gpt-5.6-sol | Fast | $8.00 | $0.80 | $10.00 | $40.00 |

## Specialised

- Embeddings: `text-embedding-3-small` $0.02, `text-embedding-3-large` $0.13 (per M input tokens)
- Fine-tuning (training): gpt-4.1 $25/job, gpt-4.1-mini $5/job, gpt-4o $2.25, gpt-3.5-turbo legacy $8
- Web search: $10 per 1k calls + content tokens at model rates; non-preview web search on non-reasoning models $25 per 1k + free tokens
- File search: $0.10/GB-day storage, $2.50/1k tool calls
- Hosted Shell + Code Interpreter: $0.03–$1.92 per 20-min session per container (by RAM)
- Tools (Agent Kit file/image storage): $0.10/GB-day after 1 GB free

## Notes

- "GPT-5.6 Sol's promotional pricing is available at least through November 21, 2026."
- All cached-input costs are documented per tier — enables standardized cost attribution in traces.