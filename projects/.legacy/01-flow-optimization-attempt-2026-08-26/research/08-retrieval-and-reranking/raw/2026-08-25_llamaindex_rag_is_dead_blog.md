# LlamaIndex — RAG is dead, long live agentic retrieval (Desai, May 2025)

URL: https://www.llamaindex.ai/blog/rag-is-dead-long-live-agentic-retrieval
author: Sourabh Desai
published: 2025-05-29
fetched_at: 2026-08-25

## Headline (verbatim)

> RAG has come a long way since the days of naive chunk retrieval; now
> agentic strategies are table stakes. Nowadays, an AI engineer has to be
> aware of a plethora of techniques and terminology that encompass the
> data-retrieval aspects of agentic systems: hybrid search, CRAG,
> Self-RAG, HyDE, deep research, reranking, multi-modal embeddings, and
> RAPTOR just to name a few.

## 4 retrieval modes (LlamaParse managed index)

```python
financial_index = LlamaParseIndex.from_documents(
    documents=[],
    name="Financial Reports",
    project_name=project_name,
)
# upload PDFs
response = financial_index.as_retriever().retrieve(query)

# Three retrieval modes:
# - chunk (default)
# - files_via_metadata — query mentions a specific filename
# - files_via_content — query about a topic, not a specific file
```

A fourth mode — `auto_routed` — uses a lightweight LLM agent to pick
between chunk / files_via_metadata / files_via_content based on the
query.

```python
nodes = financial_index.as_retriever(retrieval_mode="auto_routed").retrieve(query)
print(nodes[0].metadata["retrieval_mode"])
```

## Composite retriever (multi-index)

```python
from llama_cloud import CompositeRetrievalMode
from llama_index.indices.managed.llama_cloud import LlamaParseCompositeRetriever

composite_retriever = LlamaParseCompositeRetriever(
    name="My App Retriever",
    project_name=project_name,
    create_if_not_exists=True,
    mode=CompositeRetrievalMode.ROUTED,
    rerank_top_n=5,
)
composite_retriever.add_index(slides_index, description="Slide shows ...")
composite_retriever.add_index(financial_index, description="Financial reports ...")
```

`CompositeRetrievalMode.ROUTED` uses an LLM to pick which sub-index
should answer; `rerank_top_n=5` is the final top-k returned.

## Knowledge Agent stack

1. Composite retriever routes to relevant sub-index(es).
2. Each sub-index uses `auto_routed` to pick retrieval mode.
3. Returns ranked top-N.

## For axis 08 — what to take away

- "Retrieval mode" is a first-class choice the LLM makes per query —
  the LLM is the index router. This is agentic RAG as opposed to
  fixed-pipeline RAG.
- `rerank_top_n` parameter on composite retriever is the explicit
  top-K-after-rerank knob. Vendor positions this as the "what reaches
  the LLM context" boundary.