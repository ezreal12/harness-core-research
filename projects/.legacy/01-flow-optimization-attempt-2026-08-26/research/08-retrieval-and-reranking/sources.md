# 08 — retrieval-and-reranking / sources

> 검색·리랭킹이 컨텍스트 합성에 끼치는 영향. 2024-2026 focus.
>
> All entries follow `research/_meta/BACKUP_CONVENTION.md` (url + raw snapshot + 1-line + axis).

---

## [1] RAG — Lewis et al. 2020 (Retrieval-Augmented Generation)
- URL: https://arxiv.org/abs/2005.11401
- source_type: paper
- recency: pre-2024 (NeurIPS 2020)
- license: CC-BY-NC-SA (arXiv non-exclusive-distrib)
- axis: 08
- one_line: RAG = pre-trained seq2seq + dense vector index of Wikipedia; RAG-Sequence (same passages for whole answer) vs RAG-Token (different passages per token) — the canonical "retrieve → prepend → generate" pipeline.
- raw: ./raw/2026-08-25_rag_lewis2020.md
- quote_for_axis: "We compare two RAG formulations, one which conditions on the same retrieved passages across the whole generated sequence, the other can use different passages per token."

---

## [2] Self-RAG — Akari Asai et al. 2023
- URL: https://arxiv.org/abs/2310.11511
- source_type: paper
- recency: 2023 (Oct)
- license: CC-BY-4.0 (arXiv)
- axis: 08
- one_line: Trains an LM with reflection tokens (`Retrieve`, `ISREL`, `ISSUP`, `ISUSE`) to make retrieval adaptive (on-demand) and to attach provenance citations to every generated claim.
- raw: ./raw/2026-08-25_self_rag_asai2023.md
- quote_for_axis: "Our framework trains a single arbitrary LM that adaptively retrieves passages on-demand ... using special tokens, called reflection tokens."

---

## [3] CRAG — Yan et al. 2024 (Corrective Retrieval Augmented Generation)
- URL: https://arxiv.org/abs/2401.15884
- source_type: paper
- recency: 2024 (Jan; revised Oct 2024)
- license: unknown (arXiv non-exclusive-distrib)
- axis: 08
- one_line: Lightweight retrieval evaluator returns Accept / Web-fallback / Refine; retrieved documents are decomposed into "knowledge strips", each graded, irrelevant strips filtered before reaching the generator.
- raw: ./raw/2026-08-25_crag_yan2024.md
- quote_for_axis: "a lightweight retrieval evaluator is designed to assess the overall quality of retrieved documents for a query, returning a confidence degree based on which different knowledge retrieval actions can be triggered."

---

## [4] FLARE — Jiang et al. 2023 (Active Retrieval Augmented Generation)
- URL: https://arxiv.org/abs/2305.06983
- source_type: paper
- recency: 2023 (May; revised Oct 2023, EMNLP 2023)
- license: unknown (arXiv non-exclusive-distrib)
- axis: 08
- one_line: For each upcoming sentence, FLARE uses the LM's prediction as the retrieval query; if any low-confidence tokens appear, the sentence is regenerated with a fresh retrieval round — active retrieval during generation.
- raw: ./raw/2026-08-25_flare_jiang2023.md
- quote_for_axis: "iteratively uses a prediction of the upcoming sentence to anticipate future content, which is then utilized as a query to retrieve relevant documents to regenerate the sentence if it contains low-confidence tokens."

---

## [5] ColBERTv2 — Santhanam et al. 2022 + ColBERT repo
- URL: https://arxiv.org/abs/2112.01488
- source_type: paper + oss-repo
- recency: 2021-2022 (NAACL 2022)
- license: MIT (repo) / CC-BY-4.0 (paper)
- axis: 08
- one_line: Late-interaction retrieval — multi-vector token-level embeddings scored by MaxSim; ColBERTv2 introduces residual compression to reduce space footprint 6–10×.
- raw: ./raw/2026-08-25_colbert_v2_repo.md
- quote_for_axis: "ColBERT relies on fine-grained contextual late interaction: it encodes each passage into a matrix of token-level embeddings ... and efficiently finds passages that contextually match the query using scalable vector-similarity (MaxSim) operators."

---

## [6] PLAID — Santhanam et al. 2022
- URL: https://arxiv.org/abs/2205.09707
- source_type: paper
- recency: 2022 (CIKM 2022)
- license: CC-BY-4.0 (arXiv)
- axis: 08
- one_line: Centroid-interaction engine that makes ColBERTv2 late-interaction search 7× faster on GPU and 45× on CPU; sub-100ms latency at 140M-passage scale.
- raw: ./raw/2026-08-25_plaid_santhanam2022.md
- quote_for_axis: "PLAID swiftly eliminates low-scoring passages using a novel centroid interaction mechanism that treats every passage as a lightweight bag of centroids."

---

## [7] Cohere Rerank (v3.5 / v4.0) — vendor docs
- URL: https://docs.cohere.com/docs/rerank-2
- source_type: vendor-docs
- recency: 2025-2026 (v4.0)
- license: vendor proprietary
- axis: 08
- one_line: Cross-encoder reranker; v4.0 has 32K-token context and auto-chunks docs to 32,764-token slices; max 10,000 docs per call; returns normalized score in [0,1] that is NOT comparable across model versions.
- raw: ./raw/2026-08-25_cohere_rerank_docs.md
- quote_for_axis: "For rerank-v4.0 (both 'pro' and 'fast'), the model breaks documents into 32,764-token chunks ... relevance_score = max(relevance_score_1, relevance_score_2, ...)"

---

## [8] Voyage AI Rerank (rerank-2.5) — vendor docs
- URL: https://docs.voyageai.com/docs/reranker
- source_type: vendor-docs
- recency: 2025-08 (rerank-2.5 GA)
- license: vendor proprietary (model weights proprietary; rerank-2.5 ONNX is CC-BY-NC-4.0)
- axis: 08
- one_line: Cross-encoder reranker with 32K-token context, instruction-following ("append instructions to query"), max 1,000 docs per call; positioned as quality-first for smaller candidate lists.
- raw: ./raw/2026-08-25_voyage_rerank_docs.md
- quote_for_axis: "For rerank-2.5 and rerank-2.5-lite, optional instructions can be appended or prepended to the query to better guide the relevance."

---

## [9] Weaviate — Hybrid search docs
- URL: https://weaviate.io/developers/weaviate/search/hybrid
- source_type: vendor-docs
- recency: 2025-2026
- license: vendor proprietary
- axis: 08
- one_line: Single-call hybrid combining dense + BM25F with `alpha` weight; `Relative Score Fusion` (default v1.24+); per-property `^N` boosting; named vectors and explain_score metadata.
- raw: ./raw/2026-08-25_weaviate_hybrid_search.md
- quote_for_axis: "alpha = 1 → pure vector search; alpha = 0 → pure keyword search."

---

## [10] Weaviate — Rerank docs
- URL: https://weaviate.io/developers/weaviate/search/rerank
- source_type: vendor-docs
- recency: 2025-2026
- license: vendor proprietary
- axis: 08
- one_line: Rerank is a stage INSIDE the query — `Rerank(prop=..., query=...)` runs on top of vector / BM25 / hybrid results; multiple rerankers per collection; Boost (v1.38) for lightweight property-weighted re-rank.
- raw: ./raw/2026-08-25_weaviate_rerank_docs.md
- quote_for_axis: "configure the object properties to sort on ... Rerank modules reorder the search result set according to a different set of criteria or a different (e.g. more expensive) algorithm."

---

## [11] Qdrant — Hybrid Search in Qdrant (article)
- URL: https://qdrant.tech/articles/hybrid-search/
- source_type: blog (vendor)
- recency: 2026-08
- license: vendor proprietary (article), Apache-2.0 (code)
- axis: 08
- one_line: Prefetch + RRF/DBSF architecture; default RRF beat stronger single retriever on 4/5 datasets; second prefetch adds 0.6-1.47 ms latency; recommends `IDF` modifier on the BM25 sparse vector.
- raw: ./raw/2026-08-25_qdrant_hybrid_search.md
- quote_for_axis: "In Qdrant, a prefetch runs a search and passes its candidates to the main query. Hybrid search uses one prefetch for dense retrieval and another for sparse retrieval. Fusion combines their candidate lists into one ordering."

---

## [12] Qdrant — How to Tune Hybrid Search (article)
- URL: https://qdrant.tech/articles/how-to-tune-hybrid-search/
- source_type: blog (vendor)
- recency: 2026-08
- license: vendor proprietary (article), Apache-2.0 (code)
- axis: 08
- one_line: Tuning order — confirm fusion > single → choose RRF or DBSF → set `k` from relevant-per-query count → sweep weight pairs → held-out validate; tied scores at low `k` are a real production hazard.
- raw: ./raw/2026-08-25_qdrant_tune_hybrid.md
- quote_for_axis: "Qdrant scores a document at position pos in one prefetch as 1 / ((pos + 1) / weight + k - 1), then sums across prefetches."

---

## [13] Qdrant — When Is a Reranker Worth It? (article)
- URL: https://qdrant.tech/articles/when-a-reranker-is-worth-it/
- source_type: blog (vendor)
- recency: 2026-08
- license: vendor proprietary (article)
- axis: 08
- one_line: Cross-encoder rerank benchmark across 4 models and 5 datasets; only 2/5 gains survived held-out validation; CPU rerank latency 0.2-5 sec at 100 candidates; long-query mismatch and training-domain gap explain every failure.
- raw: ./raw/2026-08-25_qdrant_when_reranker_worth_it.md
- quote_for_axis: "Ship a reranker gain only when it survives held-out validation. The two confirmed wins here held in 100% of the split-half draws, while the three unconfirmed results held in under half of them."

---

## [14] Pinecone — Hybrid search docs (vector API)
- URL: https://docs.pinecone.io/guides/search/hybrid-search
- source_type: vendor-docs
- recency: 2025-2026
- license: vendor proprietary
- axis: 08
- one_line: Single-index dense+sparse with server-side alpha-weighted dotproduct; separate-indexes pattern with client-side RRF; document-schema pattern with FTS-filter-then-rank; `alpha=0.75/0.5/0.25` as starting points by query type.
- raw: ./raw/2026-08-25_pinecone_hybrid_rerank_docs.md
- quote_for_axis: "Without explicit weighting, the sparse component dominates the combined score. ... combined = alpha * dense + (1 - alpha) * sparse."

---

## [15] Pinecone — Rerank results docs (bge-reranker-v2-m3, cohere-rerank-4-fast, pinecone-rerank-v0)
- URL: https://docs.pinecone.io/guides/search/rerank-results
- source_type: vendor-docs
- recency: 2025-2026
- license: vendor proprietary
- axis: 08
- one_line: Integrated reranking inside `search()` (one API call) and standalone `pc.inference.rerank()`; cohere-rerank-4-fast replaces cohere-rerank-3.5 with non-comparable scores; bge-reranker-v2-m3 100 docs / 1024-token pair max.
- raw: ./raw/2026-08-25_pinecone_hybrid_rerank_docs.md
- quote_for_axis: "The relevance scores produced by cohere-rerank-4-fast are not directly comparable to those from cohere-rerank-3.5."

---

## [16] Pinecone — Full-text search docs (BM25 in document API)
- URL: https://docs.pinecone.io/guides/search/full-text-search
- source_type: vendor-docs
- recency: 2026-01.alpha (public preview)
- license: vendor proprietary
- axis: 08
- one_line: Document-schema BM25 with Lucene `query_string`; `$match_phrase` / `$match_all` / `$match_any` filters; one `score_by` per request; FTS text fields don't count against the 40 KB metadata limit.
- raw: ./raw/2026-08-25_pinecone_fulltext_search_docs.md
- quote_for_axis: "Every search picks exactly one ranking signal. The score_by clause selects the scoring method for the request."

---

## [17] Anthropic — Contextual Retrieval (Sep 2024)
- URL: https://www.anthropic.com/news/contextual-retrieval
- source_type: blog (vendor)
- recency: 2024-09-19
- license: vendor proprietary (blog); cookbook MIT
- axis: 08
- one_line: Prepend 50–100 tokens of LLM-generated chunk-specific context before embedding / BM25 indexing; 49% retrieval failure reduction; +rerank = 67% reduction; top-20 chunks optimal; pipeline = retrieve top 150 → rerank → top 20.
- raw: ./raw/2026-08-25_anthropic_contextual_retrieval.md
- quote_for_axis: "Reranked Contextual Embedding and Contextual BM25 reduced the top-20-chunk retrieval failure rate by 67% (5.7% → 1.9%)."

---

## [18] LangChain blog — Self-Reflective RAG with LangGraph (Gola, Feb 2024)
- URL: https://blog.langchain.com/self-reflective-rag-with-langgraph/
- source_type: blog (vendor)
- recency: 2024-02-07
- license: vendor proprietary (blog); MIT (notebook)
- axis: 08
- one_line: LangGraph implements CRAG + Self-RAG as graphs — grade → conditional rewrite → re-retrieve; uses Pydantic + tool calling for binary grader output; collapses per-chunk grading into single post-hoc grade for latency.
- raw: ./raw/2026-08-25_langchain_self_reflective_rag_blog.md
- quote_for_axis: "we can ask when to retrieve ... when to re-write the question for better retrieval, or when to discard irrelevant retrieved documents and re-try retrieval"

---

## [19] LangChain — Retrieval overview (RAG architectures)
- URL: https://docs.langchain.com/oss/python/langchain/retrieval
- source_type: vendor-docs
- recency: 2025-2026
- license: MIT (docs)
- axis: 08
- one_line: Official taxonomy — 2-step RAG (control high, latency fast), Agentic RAG (flexibility high, latency variable), Hybrid RAG (medium on both); explicit "any KB can become a tool for an agent" framing.
- raw: ./raw/2026-08-25_langchain_retrieval_overview.md
- quote_for_axis: "The only thing an agent needs to enable RAG behavior is access to one or more tools that can fetch external knowledge, such as documentation loaders, web APIs, or database queries."

---

## [20] LangChain — Build a custom RAG agent with LangGraph
- URL: https://docs.langchain.com/oss/python/langgraph/agentic-rag
- source_type: vendor-docs
- recency: 2025-2026
- license: MIT (docs)
- axis: 08
- one_line: Canonical graph — generate_query_or_respond → retrieve → grade_documents → {generate_answer, rewrite_question}; retrieval result becomes a `ToolMessage` whose `content` is a `\n\n`-joined string of `page_content` (no scores / ids / metadata).
- raw: ./raw/2026-08-25_langgraph_agentic_rag_docs.md
- quote_for_axis: "return '\n\n'.join([doc.page_content for doc in retrieved_docs]) ... [this] is the content block the model sees in the tool result slot."

---

## [21] LlamaIndex — Retriever / Node Postprocessor docs
- URL: https://docs.llamaindex.ai/en/stable/module_guides/querying/retriever/
- source_type: vendor-docs
- recency: 2025-2026
- license: MIT (docs)
- axis: 08
- one_line: Clean separation — retrievers fetch candidate Nodes; Node Postprocessors rerank / filter / reorder; built-in LongContextReorder implements Liu "Lost in the Middle" mitigation; RRF retriever fuses multiple retrievers with `1/(rank + k)`.
- raw: ./raw/2026-08-25_llamaindex_retriever_postprocessor.md
- quote_for_axis: "Models struggle to access significant details found in the center of extended contexts ... the best performance typically arises when crucial data is positioned at the start or conclusion of the input context."

---

## [22] LlamaIndex — RAG is dead, long live agentic retrieval (Desai, May 2025)
- URL: https://www.llamaindex.ai/blog/rag-is-dead-long-live-agentic-retrieval
- source_type: blog (vendor)
- recency: 2025-05-29
- license: vendor proprietary (blog)
- axis: 08
- one_line: 4 retrieval modes (chunk / files_via_metadata / files_via_content / auto_routed) plus composite retriever across multiple indexes with `rerank_top_n=5` — retrieval-mode choice is the LLM's per-query decision.
- raw: ./raw/2026-08-25_llamaindex_rag_is_dead_blog.md
- quote_for_axis: "Naive RAG is dead, agentic retrieval is the future ... [an] LLM-based classification to decide which sub-index (or indices) are relevant for the given query."

---

## [23] LlamaIndex — Is grep all you need? Lexical vs Semantic Search for Agents (Bertelli, May 2026)
- URL: https://www.llamaindex.ai/blog/is-grep-all-you-need-lexical-vs-sematic-search-for-agents
- source_type: blog (vendor)
- recency: 2026-05-26
- license: vendor proprietary (blog)
- axis: 08
- one_line: Argues grep wins for small plain-text corpora; semantic + BM25 + metadata wins for heterogeneous enterprise corpora; agent should choose tool between them, not a fixed pipeline.
- raw: ./raw/2026-08-25_llamaindex_grep_vs_rag_blog.md
- quote_for_axis: "Keep grep in the toolbox for the cases where exact-match search on a known corpus is genuinely the right call, and let the agent choose between them."