# Pinecone — Hybrid search & Rerank results docs

URLs:
- hybrid: https://docs.pinecone.io/guides/search/hybrid-search
- rerank: https://docs.pinecone.io/guides/search/rerank-results
fetched_at: 2026-08-25

## Hybrid: three patterns

| Pattern | API | Data shape | Combiner |
|---|---|---|---|
| Single index for dense + sparse | Vector | one record carries both | server-side dotproduct of weighted query vectors |
| Separate indexes for dense + sparse | Vector | two indexes linked by `_id` | client-side merge (RRF) |
| Multi-field document schema | Document | `dense_vector` + FTS `string` fields | text-match filter narrows; one `score_by` ranks |

> For most use cases, a single index that stores both dense and sparse
> vectors is recommended.

## Alpha-weighted dense+sparse (single index)

```python
combined = alpha * dense + (1 - alpha) * sparse
```

Pinecone applies this by scaling the **query vectors** before sending them
to the index.

Starting points (Pinecone recommendation):

- `alpha = 0.75` dense-leaning, default for natural-language queries on
  conversational / document-style content.
- `alpha = 0.5` balanced.
- `alpha = 0.25` sparse-leaning, for queries with high keyword specificity
  (SKUs, technical IDs, named entities).

> Use the `hybrid_score_norm` helper ... it multiplies the dense values by
> `alpha` and the sparse values by `1 - alpha`, so the underlying
> dotproduct produces the desired combination.

Score-range caveat (verbatim):

> BM25-style sparse weights and `pinecone-sparse-english-v0` outputs are
> unbounded positive values that scale with term frequency, document
> length, and vocabulary distribution. Raw scores can run into double
> digits.
>
> Without explicit weighting, the sparse component dominates the combined
> score.

## Document schema hybrid (separate `score_by` per request)

```python
response = index.documents.search(
    namespace="reviews",
    top_k=5,
    score_by=[
        {"type": "dense_vector", "field": "review_embedding",
         "values": query_embedding}
    ],
    filter={"review_text": {"$match_phrase": "beautifully written"}},
)
```

The dense ranking controls the order; the text-match filter narrows the
eligible set.

## Rerank (standalone + integrated)

```python
result = pc.inference.rerank(
    model="bge-reranker-v2-m3",
    query="...",
    documents=[{"id": "vec1", "text": "..."}, ...],
    top_n=4,
    return_documents=True,
    parameters={"truncate": "END"},
)
```

Integrated reranking (single call):

```python
ranked = index.search(
    namespace="example-namespace",
    query={"inputs": {"text": "Disease prevention"}, "top_k": 4},
    rerank={"model": "bge-reranker-v2-m3", "top_n": 2,
            "rank_fields": ["chunk_text"]},
    fields=["category", "chunk_text"],
)
```

## Hosted reranking models (current)

| Model | Tokens per query+doc | Max docs |
|---|---|---|
| `cohere-rerank-4-fast` | max_tokens_per_doc up to 4096 | 250 |
| `cohere-rerank-3.5` (deprecated 2026-07-01, auto-rerouted 2026-08-01) | 40,000 | 200 |
| `bge-reranker-v2-m3` | 1024 | 100 |
| `pinecone-rerank-v0` (preview) | 512 | 100 |

> The relevance scores produced by `cohere-rerank-4-fast` are not directly
> comparable to those from `cohere-rerank-3.5`. This does not affect
> sorting, but any application logic that uses a fixed score threshold
> to make decisions must be re-calibrated for the new model.

## For axis 08 — what to take away

- Pinecone exposes the hybrid combinator as a single API and *also*
  exposes a server-side reranker inside `search()`. Both are integrated;
  the caller can stay in one HTTP request.
- Three hybrid patterns with different combiner responsibilities (server
  alpha-weighted dotproduct vs client RRF vs FTS-filter-then-vector-rank)
  — the choice is governed by whether integrated embedding is needed.
- The `cohere-rerank-4-fast` scores are not backward-compatible with
  `cohere-rerank-3.5`. Any pipeline that uses score thresholds for
  filtering must be re-tuned.