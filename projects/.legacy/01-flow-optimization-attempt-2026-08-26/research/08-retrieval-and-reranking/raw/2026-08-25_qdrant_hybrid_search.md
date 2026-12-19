# Qdrant — Hybrid Search in Qdrant (article)

URL: https://qdrant.tech/articles/hybrid-search/
author: Dylan Couzon, posted Aug 24 2026
fetched_at: 2026-08-25

## Architecture (verbatim)

> In Qdrant, a prefetch runs a search and passes its candidates to the main
> query. Hybrid search uses one prefetch for dense retrieval and another
> for sparse retrieval. Fusion combines their candidate lists into one
> ordering.

## Collection creation pattern

```python
client.create_collection(
    collection_name="products",
    vectors_config={
        "dense": models.VectorParams(size=384, distance=models.Distance.COSINE)
    },
    sparse_vectors_config={
        "bm25": models.SparseVectorParams(modifier=models.Modifier.IDF)
    },
)
```

The `IDF` modifier "gives rare terms more weight than common ones" —
explicitly recommended because without it "a common word can count as much
as a part number".

## Fusion strategies

1. **RRF (Reciprocal Rank Fusion, default in v1.x)** — discards score
   magnitude, uses only rank positions.
2. **DBSF (Distribution-Based Score Fusion)** — rescales each list using
   its average score and spread, then adds.

> Neither method wins universally. Start with RRF, then compare DBSF
> against the same labeled queries.

## Latency cost (Qdrant-published)

> The setup that follows starts with a dense-only collection and adds BM25
> as the second retriever. ... on one container serving one request at a
> time, the extra search raised median query latency by 0.60 to 1.47 ms.

## nDCG@10 benchmarks (5 datasets, default RRF vs dense alone vs sparse alone)

| Dataset | Dense | Sparse | Both fused |
|---|---|---|---|
| SciFact | 0.6239 | 0.6886 | 0.7175 |
| ArguAna | 0.4905 | 0.4224 | 0.5216 |
| WANDS | 0.6921 | 0.7098 | 0.7254 |
| CodeSearchNet | 0.6299 | 0.5126 | 0.6555 |
| DBPedia-entity | 0.4677 | 0.3857 | 0.4638 |

Default RRF beat the stronger individual retriever on 4/5. DBPedia-entity
is the exception.

## For axis 08 — what to take away

- Two separate prefetches are the canonical Qdrant pattern. Fusion is
  applied to the union; only documents in either prefetch can be promoted.
- DBSF is published as a parameterless alternative to RRF; default RRF is
  almost always a good baseline.
- The article explicitly recommends measuring on the user's own labeled
  queries before adopting a second retriever, because the 0.6–1.5 ms
  second-prefetch latency can outweigh the relevance gain.