# Raw snapshot — Mistral API Pricing (mistral.ai/pricing/api/)

- URL: https://mistral.ai/pricing/api/
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026 (Mistral Medium 3.5 / Small 4 / Large 3 / GLM 5.2 hosted lines)
- license: vendor proprietary

## Headline controls (top-of-page toggles)

- Tier: Standard | Batch (high-volume, half price) | Priority (predictable fast)
- "Regional inference +10%" — global vs EU endpoints
- "Cached input tokens -90% on input token"

## Models

| Model | Input ($/MTok) | Cached input ($/MTok) | Output ($/MTok) | Tier / license |
|---|---|---|---|---|
| Mistral Medium 3.5 (mistral-medium-latest) | 1.5 | - | 7.5 | Premier (Open) |
| Mistral Small 4 (mistral-small-latest) | 0.15 | - | 0.6 | Apache 2.0 |
| Mistral Large 3 (mistral-large-latest) | 0.5 | - | 1.5 | Open-weight |
| GLM 5.2 (third-party, hosted) | 1.4 | 0.14 | 4.4 | - |
| Codestral (codestral-latest) | 0.3 | - | 0.9 | Premier |
| Ministral 3 (3B) | 0.1 | - | 0.1 | Open |
| Ministral 3 (8B) | 0.15 | - | 0.15 | Open |
| Ministral 3 (14B) | 0.2 | - | 0.2 | Open |
| Voxtral Mini Transcribe 2 | - | - | $0.003/audio-min | - |
| Voxtral Mini Transcribe Realtime | - | - | $0.006/audio-min | - |
| Voxtral TTS | - | - | $0.016/1k chars | - |
| Voxtral Small | $0.1 text / $0.004 audio-min | - | 0.4 | Open |
| Mistral Embed | 0.1 | - | - | - |
| Codestral Embed | 0.15 | - | - | Premier |

## Tool/API pricing

| Tool | Price |
|---|---|
| Agent API libraries — OCR | $3 / 1K pages |
| Agent API libraries — Indexing | $1 / MTok |
| Agent API libraries — Call | $0.01 / call |
| Code execution | $30 / 1K calls |
| Web search | $30 / 1K calls |
| Images (generation) | $100 / 1K images |
| Premium news | $50 / 1K calls |
| Data capture | $0.04 / MTok |

## Notes

- Mistral does NOT expose a clean per-token cached-write fee in the pricing UI; cached input is the only displayed surface (-90% on input). Combined with axis 05 evidence (cached tokens billed at 10% of input price), this implies an opaque cache-write pricing model. Cache write pricing not surfaced in the current pricing page snapshot; needs deeper probing.
- Self-host license: Mistral 7B Apache 2.0 for research/individual use; commercial deployment requires a separate Mistral license.
- "Enterprise APIs" tier = 75% above list pricing for regional data processing + premium support.