# Qdrant — How to Tune Hybrid Search (article)

URL: https://qdrant.tech/articles/how-to-tune-hybrid-search/
author: Dylan Couzon, posted Aug 22 2026
fetched_at: 2026-08-25

## Step-by-step tuning order (verbatim)

1. Confirm fusion beats either prefetch alone.
2. Pick RRF or DBSF on your labels.
3. Set `k` from the number of relevant documents per query.
4. Sweep a few weight pairs at that `k`.
5. Validate the winner on held-out queries before shipping.

## RRF formula (verbatim)

> Qdrant scores a document at position `pos` in one prefetch as
> `1 / ((pos + 1) / weight + k - 1)`, then sums across prefetches. With
> equal weights that reduces to `1 / (pos + k)`, and `k` alone decides how
> steeply the head of a list outranks its tail.

Qdrant uses zero-based positions. To reproduce Cormack's `1/(rank + 60)`
one-based convention → use `k=61`.

## k vs rank-weight behavior (verbatim)

> At Qdrant's default of k=2, rank 1 carries 5.50 times the score weight
> of rank 10. At k=61, it carries 1.15 times the weight.

Sweep values: `1, 2, 5, 20, 61`. The choice is driven by the number of
relevant documents per query:

> with about one relevant document per query, the best k was 2 or 5; with
> tens or hundreds, it was 20 or 61.

## Weight pair semantics

> A weight pair gives one multiplier to each prefetch, in the order the
> prefetches appear in the query. The pair is absolute, so (1, 2) and (2,
> 4) are two different settings: the formula divides the position by the
> weight, so scaling both weights changes every score.

> A weight of 0.0 keeps every document from that prefetch and scores each
> one 0.0. The documents stay at the bottom of the fused list instead of
> disappearing.

## Code shape

```python
rrf_response = client.query_points(
    collection_name="products",
    prefetch=[
        models.Prefetch(query=dense_query, using="dense", limit=200),
        models.Prefetch(query=sparse_query, using="bm25", limit=200),
    ],
    query=models.RrfQuery(rrf=models.Rrf(k=2, weights=[1.0, 1.0])),
    limit=10,
)
```

`RrfQuery` requires Qdrant v1.17+ and a compatible `qdrant-client`.

## Tied scores caveat (verbatim)

> Tied scores are more common at low k. Averaged over SciFact's queries,
> 12.5% of default RRF's top 10 results share a score with the result next
> to them, against 2.8% at k=61 and none under DBSF. Fusion sorts on score
> alone, so a tied group comes back in whatever order storage produced and
> the same query can return a different document at rank 10.

Mitigation: request >10 results, sort client-side by desc(score) + asc(id),
keep first 10.

## Multi-shard caveat

> In a multi-shard collection, each shard applies its own prefetch limit.
> With root-level fusion, Qdrant combines those candidates across shards.
> Fusion nested inside a prefetch runs per shard, and DBSF rescales
> against the score distribution of each shard's own candidates.

## For axis 08 — what to take away

- The `k` parameter in RRF is the single most influential knob.
- Equal weights is sometimes optimal; the weights do not change the
  ordering of individual prefetch results.
- Tied scores at the top-N are a real production hazard — observability
  must log the score, not just the rank.