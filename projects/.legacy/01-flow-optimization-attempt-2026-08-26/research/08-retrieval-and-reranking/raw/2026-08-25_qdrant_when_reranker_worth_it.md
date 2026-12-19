# Qdrant — When Is a Reranker Worth It? (article)

URL: https://qdrant.tech/articles/when-a-reranker-is-worth-it/
author: Dylan Couzon, posted Aug 23 2026
fetched_at: 2026-08-25

## Method (verbatim)

> Reranking covers several model families. This article measures
> cross-encoders, which read the query and candidate together as a single
> sequence. A classification head returns one relevance score for the pair.
> Joint reading lets the model capture token interactions that separately
> encoded query and document vectors miss.
>
> Every candidate takes a forward pass at query time, which rules a
> cross-encoder out as a first stage and keeps it in the reranking slot.

## Decision flow

1. Establish baseline the reranker must beat (tuned fusion if hybrid,
   current ranking otherwise).
2. Rerank 10 candidates with the model you'd serve. Compare with the
   first-stage baseline on held-out labeled queries.
3. Raise the candidate count only if the reranker wins. Measure
   throughput before productionizing.

## Candidate-count deltas

| Dataset | Best Model | vs Default RRF | vs Tuned Fusion | Held-out |
|---|---|---|---|---|
| SciFact | `jina-reranker-v2` @ 200 | +0.057 | +0.033 | no, 37% |
| ArguAna | `jina-reranker-v2` @ 25 | +0.031 | +0.017 | no, 2.5% |
| WANDS | `MiniLM-L-6` @ 200 | +0.039 | -0.008 | no, 0% |
| CodeSearchNet | `jina-reranker-v2` @ 200 | +0.169 | +0.135 | yes, 100% |
| DBPedia-entity | `jina-reranker-v2` @ 200 | +0.137 | +0.115 | yes, 100% |

> Ship a reranker gain only when it survives held-out validation. The two
> confirmed wins here held in 100% of the split-half draws, while the
> three unconfirmed results held in under half of them.

## Latency (CPU, Apple M5 Pro, 15 threads)

| Model | Size | Docs/sec | Queries/sec @100 candidates |
|---|---|---|---|
| `Xenova/ms-marco-MiniLM-L-6-v2` | 0.08 GB | 64–212 | 0.6–2.1 |
| `Xenova/ms-marco-MiniLM-L-12-v2` | 0.12 GB | 34–117 | 0.3–1.2 |
| `BAAI/bge-reranker-base` | 1.04 GB | 16–45 | 0.2–0.5 |
| `jinaai/jina-reranker-v2-base-multilingual` | 1.11 GB | <2 (CPU) / 32–310 (GPU) | <0.02 (CPU) |

## Symptom-to-stage mapping (verbatim)

| Symptom | Stage |
|---|---|
| Relevant candidates ranked below weaker ones | Cross-encoder or late-interaction reranker |
| Results are repetitive or near-duplicates | Maximal marginal relevance |
| One document's chunks fill the first page | Grouping (`group_by`) |
| Recency / popularity should shape order | Formula Query |

## Two mismatches that explain every loss (verbatim)

1. Long queries. "ArguAna queries average 168 words, which leaves little
   room for the document inside a 512-token truncation."
2. Training-domain gap. "None of the three older models was trained on
   code, and `jina-reranker-v2` flipped CodeSearchNet from a loss into
   the largest confirmed win."

## For axis 08 — what to take away

- Cross-encoder rerankers fit only as a second stage; the cost is
  ~0.5–5 seconds per query at 100 candidates on CPU.
- Held-out validation (split-half draws) is the only honest test — 3/5
  models in Qdrant's table failed it.
- Late-interaction (ColBERT) is the recommended alternative when the
  cross-encoder is too slow; it stores per-token vectors at ingest and
  only encodes the query at search time.