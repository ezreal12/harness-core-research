# Raw snapshot — Google Gemini Vertex AI / Agent Platform pricing

- URL: https://cloud.google.com/vertex-ai/generative-ai/pricing
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026 (Gemini 3 / 3.5 / 3.6 / 3.7 / 2.5 family pricing)
- license: vendor proprietary

## Gemini 3 family (selected, Standard tier, Global, ≤200K tokens)

| Model | Input | Output | Cached input |
|---|---|---|---|
| Gemini 3.1 Pro Preview | $2.00 | $12.00 | $0.20 |
| Gemini 3 Flash Preview | $0.50 (text/img/vid) / $1.00 audio | $3.00 | $0.05 |
| Gemini 3.5 Flash | $1.50 | $9.00 | $0.15 |
| Gemini 3.5 Flash-Lite | $0.30 | $2.50 | $0.03 |
| Gemini 3.1 Flash-Lite | $0.25 (text/img/vid) / $0.50 audio | $1.50 | $0.025 |
| Gemini 3.6 Flash (≤ Dec 31, 2026 promo) | $0.75 | $3.75 | $0.075 |
| Gemini 3.7 Flash (≤ Dec 31, 2026 promo) | $0.75 | $3.75 | $0.075 |

## Long-context (>200K tokens)

Pro Preview: input $4.00, output $18.00, cached $0.40.
Flash variants: same as ≤200K (most don't change).

## Priority service tier (≈ 1.8× Standard)

Same shape, 1.8× multiplier.

## Flex/Batch service tier (½ of Standard)

Same shape, ½ of Standard.

## Gemini 2.5 family

| Model | Input | Output | Cached input |
|---|---|---|---|
| Gemini 2.5 Pro | $1.25 (≤200K) / $2.50 (>200K) | $10.00 / $15.00 | $0.125 / $0.25 |
| Gemini 2.5 Flash | $0.30 / $0.30 | $2.50 / $2.50 | $0.03 / $0.03 |
| Gemini 2.5 Flash Lite | $0.10 / $0.10 | $0.40 / $0.40 | $0.01 / $0.01 |

## Add-on pricing

| Add-on | Price |
|---|---|
| Grounding with Google Search / Web Grounding Enterprise | First 5K queries / month free; then $14 / 1K |
| Grounding with Google Maps | First 5K queries / month free; then $14 / 1K |
| Grounding with your data | $2.50 / 1K prompts |
| Computer Use Tool | model token rates + (Gemini 3.5+) function declarations count as input tokens |

## Notes

- "You're charged only for requests that return a 200 response code." — important: failed requests are not billed, simplifying retries.
- "Starting with Gemini 3.5, function declarations are included in the input token count." — cost attribution for tool-spec heavy agents.
- Image output tokens are converted at fixed token-per-image rates (e.g., Gemini 3 Pro Image: 560 tokens per input image, 1120 tokens per 1K-2K output image).
- "Non-global" endpoints +10% (until 2026-07-01 for Gemini 3+ models).
- Tuned model endpoint = 1.5× base model.