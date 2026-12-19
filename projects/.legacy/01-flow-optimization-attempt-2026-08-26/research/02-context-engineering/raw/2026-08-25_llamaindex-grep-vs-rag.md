# LlamaIndex — Is grep all you need? Lexical VS Sematic Search for Agents

- URL: https://www.llamaindex.ai/blog/is-grep-all-you-need-lexical-vs-sematic-search-for-agents
- fetched_at: 2026-08-25
- source_type: vendor-docs (blog)
- recency: 2026
- license: © LlamaIndex
- axis: 02 (also relevant to axis 08)

## Key claims

**Published May 26, 2026. Author: Clelia Astra Bertelli.**

References Sen et al. (arxiv 2605.15184): grep might be the best interface for search in agent harnesses.

### When grep / lexical search wins

> Two assumptions:
> - A text corpus is available, typically as a filesystem of text-based files.
> - The corpus is small (hundreds to thousands of documents), so an agent can pick which files to search without drowning in a low signal-to-noise ratio.

> Lexical search with grep ... is an excellent tool for precise substring and regex matching. ... Context is king, and the agent rarely uses grep in isolation.

### Limitations of lexical search

1. **Cannot grep a PDF, image, or Office document** — corpus limited to plain text.
2. **Scalability falls apart** — original grep takes >4s for 1M files; ripgrep still produces noise.

### Why RAG scales

- **Sub-linear retrieval** — ANN indexes (HNSW, IVF, ScaNN) keep query time roughly constant
- **Vocabulary-agnostic recall** — "revenue recognition" matches "ASC 606" without enumeration
- **Bounded context cost** — top-k retrieval gives a small, ranked set
- **Hybrid is even better** — semantic + BM25 + metadata filters

### Conclusion

> For small, plain-text corpora (a codebase, a docs folder, a handful of markdown notes) lexical search is fast, predictable, and gives agents exactly the precision they need.

> But "is grep all you need?" is the wrong question for the world most enterprise agents actually live in.
