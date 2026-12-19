# LlamaIndex — grep vs RAG: Lexical vs Semantic Search for Agents (Bertelli, May 2026)

URL: https://www.llamaindex.ai/blog/is-grep-all-you-need-lexical-vs-sematic-search-for-agents
author: Clelia Astra Bertelli
published: 2026-05-26
fetched_at: 2026-08-25

## Headline (verbatim)

> In a recent paper (arXiv:2605.15184 — Sen et al.), we argued that
> grep might be the best interface for a world where search is heavily
> reshaped by agent harnesses. The idea that filesystem tools will soon
> overthrow semantic search, and RAG in general, has been circulating
> for a while, but the debate is mostly structured around text-based
> documents (markdown files, source code), and rarely accounts for what
> agents actually encounter day-to-day in most enterprise settings:
> unstructured documents (PDFs, Office files, images).

## Where grep wins

> Lexical search with grep rests on two assumptions: A text corpus is
> available, typically as a filesystem of text-based files. The corpus is
> small (hundreds to thousands of documents), so an agent can pick which
> files to search without drowning in a low signal-to-noise ratio.
>
> grep is an excellent tool for precise substring and regex matching.
> It has no semantic representation of the query, which is fine as the
> agent manipulates semantics itself by issuing different search patterns
> across calls.

## Where grep loses

> You can't grep a PDF, an image with text, or an Office document. ...
> Scalability falls apart at corpus size. The original grep takes more
> than 4 seconds to scan 1,000,000 files for a small pattern.

## Where semantic search wins

> Sub-linear retrieval. ANN indexes (HNSW, IVF, ScaNN) keep query time
> roughly constant as the corpus grows.
> Vocabulary-agnostic recall. Embeddings capture meaning, so "revenue
> recognition" matches "ASC 606" without the agent having to enumerate
> synonyms.
> Bounded context cost. Top-k retrieval gives the agent a small, ranked
> set of chunks instead of an unbounded list of grep hits.
> Hybrid is even better.

## Recommended stack

> Parse unstructured documents into faithful text with a layout-aware
> tool like LlamaParse or LiteParse. Index that text for semantic search
> so the agent can retrieve by meaning at scale. Keep grep in the
> toolbox for the cases where exact-match search on a known corpus is
> genuinely the right call, and let the agent choose between them.

## For axis 08 — what to take away

- The article argues **agentic** multi-mode retrieval — grep +
  semantic + BM25 — should be a tool the agent chooses per query, not
  a fixed pipeline.
- This is the same conclusion as the Desai (May 2025) blog: naive RAG
  is dead; agent chooses the retrieval strategy.
- The agent's "retrieve" tool description is what determines which
  strategy is used — tool selection is a routing decision in the
  harness.