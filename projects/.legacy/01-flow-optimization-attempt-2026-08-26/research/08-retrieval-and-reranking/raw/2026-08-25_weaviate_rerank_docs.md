# Weaviate — Reranking docs

URL: https://weaviate.io/developers/weaviate/search/rerank
fetched_at: 2026-08-25

## API shape

```python
from weaviate.classes.query import Rerank, MetadataQuery

response = jeopardy.query.near_text(
    query="flying",
    limit=10,
    rerank=Rerank(prop="question", query="publication"),
    return_metadata=MetadataQuery(score=True),
)
```

The rerank signature requires:

- a `prop` — which object property to rerank on
- a `query` — a separate re-ranking query string (distinct from the
  vector-search query)

The reranker operates on top of any retrieval (`near_text`, `bm25`, `hybrid`).

## Multi-reranker support

> A collection can have multiple rerankers. If multiple `reranker` modules
> are enabled, specify the module you want to use in the `moduleConfig`
> section of your schema.

## Boost (v1.38, lightweight soft-rank)

> For lightweight result reordering based on filters, property values, or
> time / numeric decay (without calling an external rerank model), use
> Boost. Rerank and Boost can be used independently. Pick rerank when you
> need a smarter model to re-rank the top-N, and Boost when you want to
> bias by simple signals already on the objects.

This is the Weaviate-side equivalent of Qdrant's Formula Query.

## Score semantics (from example response)

Rerank produces `_additional.rerank[].score` between 0 and 1 (decimal).
Distance (`_additional.distance`) is from the underlying vector search.
Both can be returned in the same response.

## For axis 08 — what to take away

- Rerank is a stage *inside* the query, not a separate call. The model
  sees both the original vector distance AND the rerank score.
- `prop` + `query` lets the caller decouple retrieval query from
  rerank query — useful for "retrieve by topic X, but rank by relevance
  to sub-question Y" workflows.