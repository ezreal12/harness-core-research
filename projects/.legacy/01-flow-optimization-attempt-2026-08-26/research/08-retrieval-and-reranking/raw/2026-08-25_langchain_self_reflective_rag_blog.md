# LangChain blog — Self-Reflective RAG with LangGraph (Gola, Feb 2024)

URL: https://blog.langchain.com/self-reflective-rag-with-langgraph/
author: Ankush Gola
published: 2024-02-07
fetched_at: 2026-08-25

## Motivation (verbatim)

> RAG has come a long way since the days of naive chunk retrieval; now
> agentic strategies are table stakes. ... we can ask when to retrieve
> (based upon the question and composition of the index), when to
> re-write the question for better retrieval, or when to discard
> irrelevant retrieved documents and re-try retrieval? The term
> self-reflective RAG has been introduced, which captures the idea of
> using an LLM to self-correct poor quality retrieval and / or
> generations.

## Three cognitive architectures (from the article)

1. **Chain** — basic RAG; LLM generates from retrieved docs.
2. **Routing** — LLM picks between retrievers.
3. **State machines** — LangGraph; loops and conditional edges.

## CRAG graph (simplified)

```
[retrieve] → [grade documents (Pydantic)] → if all irrelevant: web search
                                              (Tavily) + rewrite query
                                             if any relevant: generate
```

- Skip the "knowledge refinement" stage in the simplified graph.
- If **any** document is irrelevant, supplement with web search.
- Use Pydantic models with `OpenAI tool calling` to produce consistent
  binary decisions for conditional edges.

## Self-RAG graph (simplified)

```
[Retrieve] → [Grade (ISREL)] → if all irrelevant: rewrite query
                                  and re-retrieve.
                              → if any relevant: Generate → Grade
                                  (ISSUP + ISUSE) → either return
                                  or rewrite.
```

- The article simplifies Self-RAG by collapsing the per-chunk grading
  loop into a single generation over all relevant docs and one post-hoc
  grading pass — "this reduces the number of LLM calls and improves
  latency".

## Cookbook links

- Self-RAG notebook: `langchain-ai/langgraph/blob/main/examples/rag/langgraph_self_rag.ipynb`
- CRAG notebook:    `langchain-ai/langgraph/blob/main/examples/rag/langgraph_crag.ipynb`
- Trace example:     `smith.langchain.com/public/c4cc439e-2d1c-48cd-8c01-1d4a9dcf8dbf/r`

## For axis 08 — what to take away

- The two patterns are evidence that **LangGraph implements RAG papers
  as graphs of nodes**. Each node's input/output becomes a typed slot
  in the model context — retrievers, graders, rewriters, generators all
  share one message-state.
- The article's simplification (collapse per-chunk grading into a single
  post-hoc grade) is exactly the kind of harness-level choice our
  project cares about: how fine-grained is the per-chunk verification?
- Cookbook links show the **canonical** retrieval+rerank+grade flow
  inside LangGraph — direct artifact for cross-axis comparison with
  axis 06.