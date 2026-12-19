# Cohere — Rerank v4 (docs snapshot)

- URL: https://docs.cohere.com/docs/rerank-2
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-2026 (page text references v4.0)
- license: © Cohere
- axis: 08 (reranking) and 04 (retrieval-based compression as a side effect)

## Key facts

### Models
- `rerank-v4.0-pro` (best quality, multilingual, supports semi-structured JSON).
- `rerank-v4.0-fast` (low latency, multilingual).
- `rerank-v3.5` (English + non-English, 4096 token context length per document).
- `rerank-english-v3.0` and `rerank-multilingual-v3.0`: 4096 token context.

### Truncation
- "For each document included in a request, Rerank combines the tokens from the query with the tokens from the document and the combined total counts toward the context limit for a single document. If the combined number of tokens from the query and a given document exceeds the model's context length for a single document, the document will automatically get chunked and processed in multiple inferences."

## For axis 04
- Same role as Voyage: reranking is retrieval-time compaction.
- Auto-chunking for long documents is a notable engineering detail: the model can do implicit "split-then-rerank" inside the API.
- Cited by Anthropic's Contextual Retrieval post as the primary reranker used in Anthropic's experiments.

## Quote (verbatim)
> "If the combined number of tokens from the query and a given document exceeds the model's context length for a single document, the document will automatically get chunked and processed in multiple inferences."
