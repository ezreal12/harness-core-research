# LangChain — Retrieval overview (RAG architectures)

URL: https://docs.langchain.com/oss/python/langchain/retrieval
fetched_at: 2026-08-25

## Three RAG architectures (verbatim table)

| Architecture    | Description                                                                | Control   | Flexibility | Latency    | Example Use Case                                  |
| --------------- | -------------------------------------------------------------------------- | --------- | ----------- | ---------- | ------------------------------------------------- |
| **2-Step RAG**  | Retrieval always happens before generation. Simple and predictable         | High      | Low         | Fast       | FAQs, documentation bots                          |
| **Agentic RAG** | An LLM-powered agent decides *when* and *how* to retrieve during reasoning | Low       | High        | Variable   | Research assistants with access to multiple tools |
| **Hybrid**      | Combines characteristics of both approaches with validation steps          | Medium    | Medium      | Variable   | Domain-specific Q&A with quality validation      |

## Retrieval pipeline (ASCII diagram)

```
Sources -> Document Loaders -> Documents -> Split into chunks
  -> Turn into embeddings -> Vector Store -> [Query embedding]
  -> Retriever -> LLM uses retrieved info -> Answer
```

## Knowledge-base connection (verbatim)

> If you already have a knowledge base (for example a SQL database, a
> document database, a CRM, or an internal documentation system), you do
> **not** need to rebuild it. You can:
> - Connect it as a **tool** for an agent in Agentic RAG.
> - Query it and supply the retrieved content as context to the LLM
>   (2-Step RAG).

This is the explicit "use existing KB" framing — every existing KB can
become a tool or a 2-step input.

## Agentic RAG detail

> The only thing an agent needs to enable RAG behavior is access to one
> or more **tools** that can fetch external knowledge, such as
> documentation loaders, web APIs, or database queries.

```python
@tool
def fetch_url(url: str) -> str:
    """Fetch text content from a URL"""
    ...
```

## Hybrid RAG detail

Typical components:

- **Query enhancement** — rewrite, generate variations, expand.
- **Retrieval validation** — relevance/sufficiency check; refine if not.
- **Answer validation** — accuracy/completeness check; regenerate if not.

## For axis 08 — what to take away

- The official LangChain taxonomy crystallizes the agentic-RAG vs
  2-step-RAG split. The **tool** is the unifying primitive — a retriever
  is just a tool whose output goes into a tool message slot.
- Hybrid RAG explicitly enumerates the three validation stages that
  axis 06 (subagent loops) and axis 02 (context engineering) reference:
  query enhance, retrieval validate, answer validate.
- Latency is "variable" for both agentic and hybrid — the docs are
  candid that latency is not bounded like 2-step RAG.