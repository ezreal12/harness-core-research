# LlamaIndex — Retriever / Node Postprocessor docs

URLs:
- retriever overview: https://docs.llamaindex.ai/en/stable/module_guides/querying/retriever/
- node postprocessors: https://docs.llamaindex.ai/en/stable/module_guides/querying/node_postprocessors/node_postprocessors/
- RRF example: https://docs.llamaindex.ai/en/stable/examples/retrievers/reciprocal_rerank_fusion/
fetched_at: 2026-08-25

## Retriever concept

> Retrievers are responsible for fetching the most relevant context given
> a user query (or chat message). It can be built on top of indexes, but
> can also be defined independently. It is used as a key building block
> in query engines (and Chat Engines) for retrieving relevant context.

```python
retriever = index.as_retriever()
nodes = retriever.retrieve("Who is Paul Graham?")
```

## Node Postprocessors (the post-retrieval stage)

The retrievers return `Node` objects; **Node Postprocessors** are the
hook point where reranking, filtering, reordering live.

### Built-in postprocessors

| Postprocessor | Purpose |
|---|---|
| `SimilarityPostprocessor` | Drop nodes below similarity_cutoff |
| `KeywordNodePostprocessor` | Required / excluded keywords |
| `MetadataReplacementPostProcessor` | Swap node text with a metadata field (paired with SentenceWindowNodeParser) |
| `LongContextReorder` | Re-order nodes so important ones are at start/end — reference to Liu et al. "Lost in the Middle" (2307.03172) |
| `SentenceEmbeddingOptimizer` | Drop sentences with low embedding similarity to the query |
| `CohereRerank` | Calls Cohere Rerank API |
| `SentenceTransformerRerank` | Local cross-encoder rerank (`cross-encoder/ms-marco-MiniLM-L-2-v2`) |
| `LLMRerank` | Use a chat model to grade and re-rank |
| `JinaRerank` | Calls Jina ReRank API |
| `FixedRecencyPostprocessor` | Re-order by date |

### LongContextReorder (verbatim)

> Models struggle to access significant details found in the center of
> extended contexts. A study (Liu et al. 2307.03172) observed that the
> best performance typically arises when crucial data is positioned at
> the start or conclusion of the input context. Additionally, as the
> input context lengthens, performance drops notably, even in models
> designed for long contexts.

So LlamaIndex ships a postprocessor that does the "put important at the
edges" reordering — operationalizing the Liu et al. finding inside the
retrieval pipeline.

## Reciprocal Rerank Fusion retriever

Combines multiple retrievers via RRF (Cormack 2009).

```python
from llama_index.retrievers.bm25 import BM25Retriever
vector_retriever = index.as_retriever(similarity_top_k=2)
bm25_retriever = BM25Retriever.from_defaults(
    docstore=index.docstore, similarity_top_k=2
)

from llama_index.core.retrievers import QueryFusionRetriever
retriever = QueryFusionRetriever(
    [vector_retriever, bm25_retriever],
    similarity_top_k=2,
    num_queries=4,  # set this to 1 to disable query generation
    mode="reciprocal_rerank",
    use_async=True,
    verbose=True,
)
```

Default query-generation prompt:

```
You are a helpful assistant that generates multiple search queries based
on a single input query. Generate {num_queries} search queries, one on
each line, related to the following input query:
Query: {query}
Queries:
```

The retriever issues `num_queries` (default 4) sub-queries and uses RRF to
fuse their results. Fusion math: `score = sum 1/(rank_i + k)`.

## For axis 08 — what to take away

- LlamaIndex's design cleanly separates **retrievers** (fetch candidates)
  from **postprocessors** (rerank / filter / reorder). The retriever
  output is a list of `Node` objects; the postprocessor pipeline is where
  most "where does rerank sit" questions resolve.
- `LongContextReorder` is the only built-in that explicitly implements
  the "lost in the middle" mitigation; it runs *after* reranking.
- QueryFusionRetriever with `num_queries=4` is the standard pattern for
  hybrid retrieval with multi-query expansion + RRF fusion — analogous
  to Weaviate's hybrid + Qdrant's prefetch/rrf in API but generated
  client-side.