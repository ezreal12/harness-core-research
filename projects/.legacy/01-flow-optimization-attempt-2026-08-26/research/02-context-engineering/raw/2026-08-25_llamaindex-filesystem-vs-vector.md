# LlamaIndex — Did Filesystem Tools Kill Vector Search?

- URL: https://www.llamaindex.ai/blog/did-filesystem-tools-kill-vector-search
- fetched_at: 2026-08-25
- source_type: vendor-docs (blog with empirical benchmark)
- recency: 2026
- license: © LlamaIndex
- axis: 02 (also relevant to axes 08 and 01)

## Key claims

**Published Jan 13, 2026. Author: Clelia Astra Bertelli.**

### Setup

Compares two context retrieval approaches on five arXiv papers:
1. **Traditional RAG** — LlamaParse + Chonkie chunking + OpenAI dense embeddings + FastEmbed sparse + Qdrant + RRF reranking.
2. **Agentic file search** (`fs-explorer`) — Gemini 3 Flash agent with tools: `read_file`, `grep_file_content`, `describe_dir_content`, `glob_paths`, `parse_file`.

### Small-corpus results (5 papers)

- **Speed**: RAG faster — 7.36s avg vs 11.17s avg (RAG ~3.81s faster)
- **Correctness**: fs-explorer scored 8.4 vs RAG's 6.4
- **Relevance**: fs-explorer scored 9.6 vs RAG's 8.0

### Scaling results (100 then 1000 papers)

- RAG now outperforms fs-explorer on speed (substantially)
- RAG slightly outperforms fs-explorer on correctness
- Relevance roughly equal

### Interpretation

> RAG is bound to context loss due to chunking and sub-optimal retrieval calls ... fs-explorer had access to the whole file content ... This advantage would probably disappear if the files that are provided to the model get bigger.

> Combined with the correct context engineering techniques such as context compaction, giving your agent access to file system can certainly yield high success rates.

### Conclusion

> RAG ... can and most probably will produce suboptimal results ... Once an optimal and optimized setup is achieved, RAG can be fast, deliver high-quality results and tackle much greater complexity than filesystem-based agents, scaling to millions of documents and billions of embeddings.

### Code

https://github.com/run-llama/fs-explorer
