# Voyage AI — Rerankers (docs snapshot)

- URL: https://docs.voyageai.com/docs/reranker
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-12 (page `updatedAt: 2025-12-18`)
- license: © Voyage AI
- axis: 08 (reranking) and 04 (retrieval-based compression as a side effect)

## Key facts

### Models
- `rerank-2.5` and `rerank-2.5-lite`: context length **32,000** tokens (Aug 2025).
- `rerank-2` (16,000), `rerank-2-lite` (8,000), `rerank-1` (8,000), `rerank-lite-1` (4,000).
- All cross-encoders (process query and document jointly, unlike embedding-based retrieval).

### Functional behavior
- Accepts (query, list of documents) → returns ranked list with relevance scores.
- Max documents: 1,000 per request.
- `truncation=True` (default) truncates inputs to fit context length.

### For axis 04
- Reranking is a *form of compaction* — by selecting only the top-K most relevant documents, the harness effectively compresses the corpus that enters the LLM context.
- With 32K context per document, `rerank-2.5` can act on long single-document ranking tasks (not just snippets).
- This is a *retrieval-time* compression, not a context-time one — i.e., it reduces the number of chunks that flow into the next step, not the size of the prompt itself.

## Quote (verbatim)
> "A reranker, given a query and many documents, returns the (ranks of) relevancy between the query and documents. The documents oftentimes are the preliminary results from an embedding-based retrieval system, and the reranker refines the ranks of these candidate documents and provides more accurate relevancy scores."
