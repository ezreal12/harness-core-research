---
url: https://arxiv.org/abs/2405.14831
title: "HippoRAG: Neurobiologically Inspired Long-Term Memory for Large Language Models"
fetched_at: 2026-08-31
source_type: arxiv
relevance: memory-retrieval
authors: ["Bernal Jiménez Gutiérrez", "Yiheng Shu", "Yu Gu", "Michihiro Yasunaga", "Yu Su"]
year: 2024
venue: NeurIPS 2024
---

# HippoRAG

**arXiv:2405.14831 (cs.CL, cs.AI), NeurIPS 2024**

## Abstract (verbatim)
"In order to thrive in hostile and ever-changing natural environments, mammalian brains evolved to store large amounts of knowledge about the world and continually integrate new information while avoiding catastrophic forgetting. Despite the impressive accomplishments, large language models (LLMs), even with retrieval-augmented generation (RAG), still struggle to efficiently and effectively integrate a large amount of new experiences after pre-training. In this work, we introduce HippoRAG, a novel retrieval framework inspired by the hippocampal indexing theory of human long-term memory to enable deeper and more efficient knowledge integration over new experiences. HippoRAG synergistically orchestrates LLMs, knowledge graphs, and the Personalized PageRank algorithm to mimic the different roles of neocortex and hippocampus in human memory. We compare HippoRAG with existing RAG methods on multi-hop question answering and show that our method outperforms the state-of-the-art methods remarkably, by up to 20%. Single-step retrieval with HippoRAG achieves comparable or better performance than iterative retrieval like IRCoT while being 10-30 times cheaper and 6-13 times faster, and integrating HippoRAG into IRCoT brings further substantial gains. Finally, we show that our method can tackle new types of scenarios that are out of reach of existing methods. Code and data are available at https://github.com/OSU-NLP-Group/HippoRAG."

## 핵심 메커니즘
신경과학의 hippocampal indexing theory에서 영감. **LLM(neocortex) + knowledge graph + Personalized PageRank(hippocampus)**을 오케스트레이션해 multi-hop QA에서 SOTA 대비 최대 20% 향상. 단일 단계 retrieval이 IRCoT 같은 iterative retrieval과 비슷하거나 더 좋은 성능을 10–30배 저렴, 6–13배 빠른 비용으로 달성.

## 코드/데이터
https://github.com/OSU-NLP-Group/HippoRAG

## 이 출처가 "필요한 기억의 검색"과 관련된 이유
HippoRAG는 "필요한 기억"을 단순 의미 유사도가 아니라 (1) knowledge graph의 구조적 연관성 + (2) Personalized PageRank로 활성화된 노드까지 한 번에 검색한다. multi-hop retrieval을 iterative 단계 없이 1단계로 풀어내며, retrieval 단계에서 비용 대비 정확도를 10–30배 개선한 실증 사례다. retrieval 단계가 정확도뿐 아니라 latency·token 비용을 동시에 결정한다는 관점에서 표준 reference.
