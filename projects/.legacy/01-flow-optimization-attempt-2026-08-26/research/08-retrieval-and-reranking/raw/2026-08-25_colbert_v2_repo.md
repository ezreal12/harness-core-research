# ColBERTv2 (Santhanam et al. 2022) + ColBERT repo

URLs:
- paper: https://arxiv.org/abs/2112.01488
- repo:  https://github.com/stanford-futuredata/ColBERT

Submitted 2 Dec 2021 (v1); last revised 10 Jul 2022 (v3). NAACL 2022.

Authors: Keshav Santhanam, Omar Khattab, Jon Saad-Falcon, Christopher Potts,
Matei Zaharia (Stanford).

## Abstract (verbatim)

> Neural information retrieval (IR) has greatly advanced search and other
> knowledge-intensive language tasks. While many neural IR methods encode
> queries and documents into single-vector representations, late interaction
> models produce multi-vector representations at the granularity of each
> token and decompose relevance modeling into scalable token-level
> computations. This decomposition has been shown to make late interaction
> more effective, but it inflates the space footprint of these models by an
> order of magnitude. In this work, we introduce ColBERTv2, a retriever that
> couples an aggressive residual compression mechanism with a denoised
> supervision strategy to simultaneously improve the quality and space
> footprint of late interaction. We evaluate ColBERTv2 across a wide range of
> benchmarks, establishing state-of-the-art quality within and outside the
> training domain while reducing the space footprint of late interaction
> models by 6–10x.

## From the repo README

> ColBERT is a fast and accurate retrieval model, enabling scalable
> BERT-based search over large text collections in tens of milliseconds.
> ColBERT relies on fine-grained contextual late interaction: it encodes
> each passage into a matrix of token-level embeddings ... Then at search
> time, it embeds every query into another matrix ... and efficiently finds
> passages that contextually match the query using scalable vector-similarity
> (MaxSim) operators.

Repo notes:
- MIT license.
- Standalone Python API; pip installable: `colbert-ai[torch,faiss-gpu]`.
- Checkpoint `colbert-ir/colbertv2.0` is trained on MS MARCO Passage
  Ranking.
- For end-to-end use: `searcher = Searcher(index="msmarco.nbits=2")`,
  `searcher.search_all(queries, k=100)`.
- Index format: `pid \t passage text` (collection.tsv) and `qid \t query
  text` (queries.tsv).
- 3.9k stars, 473 forks.

## For axis 08 — what to take away

- Late-interaction reranking (MaxSim over token-level vectors) is a
  third class of reranker distinct from cross-encoder and LLM-based.
  Storage and compute are different — token-level multi-vectors.
- Used as both a first-stage retriever and a reranker in modern stacks.
  PLAID (Santhanam et al. CIKM 2022, https://arxiv.org/abs/2205.09707)
  is the production engine for ColBERTv2 — sub-linear centroid
  interaction makes CPU/GPU rerank feasible at 140M-passage scale.