# Cohere Rerank — official docs

URLs:
- product: https://docs.cohere.com/docs/rerank-2
- best-practices: https://docs.cohere.com/docs/reranking-best-practices

fetched_at: 2026-08-25

## Model lineup (from docs.cohere.com/docs/rerank-2)

| Model | Description |
|---|---|
| `rerank-v4.0-pro` | multilingual, re-ranking English / non-English documents and JSON. Better for state-of-the-art quality. |
| `rerank-v4.0-fast` | light version, multilingual, JSON support. Low latency / high throughput. |
| `rerank-v3.5` | documents + JSON, English + non-English (same langs as embed-multilingual-v3.0). 4096-token context. |
| `rerank-english-v3.0` | English-only, JSON. 4096-token context. |
| `rerank-multilingual-v3.0` | non-English, same languages as `embed-multilingual-v3.0`. 4096-token context. |

## Constraints (reranking-best-practices)

| Constraint | Minimum | Maximum | Default |
|---|---|---|---|
| Number of Documents | 1 | 10,000 | N/A |
| Max Number of Chunks | 1 | N/A | 1 |
| Tokens per Document | 1 | N/A (see chunking) | N/A |
| Tokens per Query | 1 | 2048 | N/A |

## Document chunking (verbatim quote)

> For `rerank-v4.0` (both 'pro' and 'fast'), the model breaks documents into
> 32,764-token chunks (this is the context length of 32,768 minus four
> special, reserved tokens.)
>
> For `rerank-v3.5` and `rerank-v3.0`, the process is the same except the
> models break documents into 4093 token chunks.

Example chunking math for v3.5: query 100 tokens + doc 10,000 tokens → 3
chunks `[0..3992]`, `[3993..7985]`, `[7986..9999]`, final score = max.

## Structured data support

`rerank-v4.0-pro`, `rerank-v4.0-fast`, `rerank-v3.5`, `rerank-v3.0` support
reranking structured data formatted as a list of YAML strings. Order of keys
matters because long strings get truncated. Example:

```python
import yaml
docs = [
    {"Title":": "How to fix a dishwasher",
     "Author":": "John Smith",
     "Date":": "August 1st 2023",
     "Content":": "..."},
    ...
]
yaml_docs = [yaml.dump(doc, sort_keys=False) for doc in docs]
```

## Score interpretation

> Relevance scores are normalized to be in the range [0, 1]. Scores close
> to 1 indicate a high relevance to the query, and scores closer to 0
> indicate low relevance. This is used for ranking purposes, but be careful
> about how you interpret the actual numbers — you can't assume that a
> document with a relevance score of 0.9109375 is twice as relevant as one
> with a relevance score of 0.04421997.
>
> To find a threshold on the scores to determine whether a document is
> relevant or not, we recommend going through the following process: Select
> a set of 30–50 representative queries; for each query provide a document
> that is considered borderline relevant; pass all tuples through the
> rerank endpoint in a loop; gather relevance scores. The average of
> `sample_scores` can then be used as a reference when deciding a threshold.

## For axis 08 — what to take away

- Hard cap: 10,000 documents per call. `num_documents × max_chunks_per_doc
  > 10,000` returns an error.
- Automatic chunking per document means a single chunk's text is what
  reaches the model — long chunks are silently split and only max-pooled.
- YAML-string structured-data input is the only first-class non-text
  payload. JSON must be flattened to YAML by the caller.
- Returns absolute rank + score; threshold must be re-calibrated per model
  because scores are not calibrated across model versions.