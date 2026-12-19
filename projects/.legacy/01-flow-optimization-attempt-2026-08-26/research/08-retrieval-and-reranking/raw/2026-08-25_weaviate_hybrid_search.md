# Weaviate — Hybrid search docs

URL: https://weaviate.io/developers/weaviate/search/hybrid
fetched_at: 2026-08-25

## Headline

> `Hybrid` search combines the results of a vector search and a keyword
> (BM25F) search by fusing the two result sets. The fusion method and the
> relative weights are configurable.

## Fusion methods

- `Relative Score Fusion` is the default from v1.24. Uses normalized
  score values from each list.
- `Ranked Fusion` (legacy, pre-1.24 default) uses only rank positions.

## Alpha parameter

- `alpha = 1` → pure vector search
- `alpha = 0` → pure keyword (BM25) search
- If not set, the effective weighting depends on the client (Python /
  JS / Go / etc.)

```python
response = jeopardy.query.hybrid(
    query="food",
    alpha=0.25,  # 25% vector / 75% BM25
    limit=3,
)
```

## Named vectors

> A hybrid search on a collection that has named vectors must specify a
> `target` vector. Weaviate uses the query vector to search the target
> vector space.

```python
response = reviews.query.hybrid(
    query="A French Riesling",
    target_vector="title_country",
    limit=3,
)
```

## Per-property weight (^N)

```python
response = jeopardy.query.hybrid(
    query="food",
    query_properties=["question^2", "answer"],  # question is 2x as important
    alpha=0.25,
    limit=3,
)
```

## Explainability

`return_metadata=MetadataQuery(score=True, explain_score=True)` returns the
`explainScore` string showing each prefetch's contribution per document.
Example from the docs:

```
(hybrid) Document df958a90-... contributed 0.003968253968253968 to the score
(hybrid) Document df958a90-... contributed 0.012295081967213115 to the score
```

## BM25 operator (v1.31+)

- `or` (default) — at least `minimumOrTokensMatch` of the tokens.
- `and` — all tokens within one property.
- `and_cross` (v1.38.8+) — all tokens across the searched properties
  combined.

## For axis 08 — what to take away

- Hybrid is **first-class** in Weaviate — single API call with one
  unified ranked output, alpha weight exposed. Other vendors require
  client-side fusion.
- `target_vector` requirement means each "knowledge base" in a multi-base
  agent is a separately-named vector space — proxy for axis 07's
  multi-store routing.
- Per-property `^2` syntax exposes the metadata weighting knob — rare
  in other vendors.