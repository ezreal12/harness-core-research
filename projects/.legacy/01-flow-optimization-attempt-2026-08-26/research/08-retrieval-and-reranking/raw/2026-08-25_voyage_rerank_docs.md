# Voyage AI Rerank — official docs

URL: https://docs.voyageai.com/docs/reranker
fetched_at: 2026-08-25

## Model lineup (current)

| Model | Context Length | Description |
|---|---|---|
| `rerank-2.5` | 32,000 | generalist reranker, quality-optimized, instruction-following, multilingual |
| `rerank-2.5-lite` | 32,000 | quality + latency trade-off, multilingual, instruction-following |

Legacy: `rerank-2` (16K), `rerank-2-lite` (8K), `rerank-1` (8K),
`rerank-lite-1` (4K).

## API (Python)

```python
vo = voyageai.Client()
reranking = vo.rerank(query, documents, model="rerank-2.5", top_k=3)
# reranking.results is a list of RerankingResult, sorted desc by relevance
# each result: index, document, relevance_score
```

## Hard constraints (verbatim from docs)

- `query`: up to **8,000 tokens** for `rerank-2.5`, **4,000** for
  `rerank-2`, **2,000** for `rerank-2-lite`/`rerank-1`, **1,000** for
  `rerank-lite-1`.
- `documents`: max **1,000 documents**.
- Per-document length: `len(query_tokens) + len(doc_tokens)` must be ≤
  32,000 (`rerank-2.5`) / 16,000 (`rerank-2`) / 8,000 (`rerank-2-lite`,
  `rerank-1`) / 4,000 (`rerank-lite-1`).
- Total tokens: `num_query_tokens × num_documents + sum_doc_tokens` must
  be ≤ **600K** (`rerank-2.5` family + `rerank-2` + `rerank-2-lite`) /
  **300K** (`rerank-1`/`rerank-lite-1`).

## Instruction-following

> For `rerank-2.5` and `rerank-2.5-lite`, optional instructions can be
> appended or prepended to the query to better guide the relevance.

This is the key UX feature Voyage advertises: the user can specify a
domain-specific rerank prompt.

## Truncation semantics

`truncation=True` (default) silently truncates both query and documents to
the model's context length. `truncation=False` raises an error when
exceeded. (Note: query truncation behavior is conservative — only the
query is truncated when too long, not the documents.)

## For axis 08 — what to take away

- 1,000-document hard cap (vs Cohere's 10,000) — Voyage is positioned as
  a quality-first reranker for smaller candidate lists from the first
  stage.
- Instruction-following makes `rerank-2.5` closer to an LLM judge than a
  cross-encoder — the "query" field can carry a domain instruction,
  e.g., "Treat this as a code search. Penalize boilerplate."
- Score is not normalized across model versions; same caveat as Cohere.