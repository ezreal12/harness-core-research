# Raw snapshot — OpenAI Batch API guide

- URL: https://platform.openai.com/docs/guides/batch
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026
- license: vendor proprietary

## Headline

"Learn how to use OpenAI's Batch API to send asynchronous groups of requests with **50% lower costs**, a separate pool of significantly higher rate limits, and a clear 24-hour turnaround time."

## When to use

- "Running evaluations"
- "Classifying large datasets"
- "Embedding content repositories"
- "Queuing large offline video-render jobs"

## Endpoints supported

- /v1/responses (Responses API)
- /v1/chat/completions
- /v1/embeddings
- /v1/completions
- /v1/moderations
- /v1/images/generations
- /v1/images/edits
- /v1/videos (Batch supports `POST /v1/videos` only; JSON not multipart)

## Limits

- 50,000 requests per batch
- 200 MB max input file size
- /v1/embeddings batches: 50,000 embedding inputs across all requests
- 2,000 batches per hour creation limit
- 24h completion window
- Outputs available 30 days after completion

## Status states

`validating` → `in_progress` → `finalizing` → `completed` / `failed` / `expired` / `cancelling` / `cancelled`

## Cache interaction

- "Batch API rate limits are a new, separate pool, **using the Batch API will not consume tokens from your standard per-model rate limits**, thereby offering you a convenient way to increase the number of requests and processed tokens you can use when querying our API."
- Cached input pricing applies inside batch as it would in real-time (per the Batch pricing table: input and cached input are halved together — e.g., gpt-5.6-sol Batch cached input $0.20 vs Standard cached input $0.40).

## Moderation specifics

- Batch rejects requests that set `stream=true`, matching the synchronous moderation endpoint.
- Supports `omni-moderation-latest` text + image inputs.