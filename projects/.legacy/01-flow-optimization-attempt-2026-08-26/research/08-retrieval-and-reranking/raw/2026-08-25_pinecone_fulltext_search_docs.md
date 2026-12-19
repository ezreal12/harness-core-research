# Pinecone — Full-text search (BM25) docs (public preview)

URL: https://docs.pinecone.io/guides/search/full-text-search
fetched_at: 2026-08-25

## Capabilities matrix (verbatim)

| Capability                      | Status                                                                                                                                                                                                                     |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fuzzy matching (typo tolerance) | Supported in `query_string` queries only                                                                                                                                                                                   |
| Stemming                        | Supported, opt-in per field at index creation                                                                                                                                                                              |
| Stop-word removal               | Supported, opt-in per field at index creation                                                                                                                                                                              |
| Substring / n-gram matching     | Supported, opt-in per field. Cannot combine with stemming/stop-words                                                                                                                                                      |
| Synonym expansion               | Not supported — "car" doesn't match "automobile". Use semantic search or hybrid for synonyms.                                                                                                                              |

## Schema (BM25-enabled)

```json
{
  "name": "articles-hybrid",
  "schema": {
    "fields": {
      "title": { "type": "string", "full_text_search": { "language": "en" } },
      "body":  { "type": "string", "full_text_search": { "language": "en" } },
      "embedding": { "type": "dense_vector", "dimension": 1536, "metric": "cosine" },
      "sparse_embedding": { "type": "sparse_vector" }
    }
  }
}
```

## score_by (one ranking per request)

> Every search picks exactly one ranking signal. The `score_by` clause
> selects the scoring method for the request:
> - `text` — BM25 token matching on a single FTS-enabled string field.
> - `query_string` — Lucene syntax.
> - `dense_vector` — ANN.
> - `sparse_vector` — sparse encoder.

Combine BM25 with dense ranking via a **text-match filter**:

```python
filter={"review_text": {"$match_phrase": "beautifully written"}}
score_by=[{"type": "dense_vector", "field": "review_embedding", "values": query_embedding}]
```

The dense ranker orders; the FTS filter narrows.

## Text-match operators

| Operator | Semantics |
|---|---|
| `$match_phrase` | Exact contiguous phrase |
| `$match_all` | All tokens, any order |
| `$match_any` | At least one token |
| `$eq`, `$ne`, `$gt`, `$gte`, `$lt`, `$lte` | Standard comparisons |
| `$in`, `$nin`, `$exists`, `$and`, `$or`, `$not` | Logical |

## Field limits

- Each FTS `string` field ≤ 100 KB and ≤ 10,000 tokens.
- Total metadata (non-FTS fields) ≤ 40 KB per document.
- Field names ≤ 64 bytes, no leading `_` or `$`.

## For axis 08 — what to take away

- The Pinecone "hybrid" in the document API is **filter-then-rank**, not
  weighted combination. This is a different design point than Weaviate's
  single-call alpha-weighted fusion or Qdrant's prefetch+rrf.
- Schema-declared FTS fields are NOT counted against the 40 KB metadata
  limit — a meaningful relief vs the vector API for long chunks.
- Score is returned as `_score` (system field) so a user metadata field
  named `score` does not collide.