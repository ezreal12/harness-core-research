---
url: https://arxiv.org/abs/2510.07414
title: Haystack Engineering: Context Engineering for Heterogeneous and Agentic Long-Context Evaluation
fetched_at: 2026-08-31
source_type: arxiv
relevance: irrelevant-info-removal
authors: Mufei Li, Dongqi Fu, Limei Wang, Si Zhang, Hanqing Zeng, Kaan Sancak, Ruizhong Qiu, Haoyu Wang, Xiaoxin He, Xavier Bresson, Yinglong Xia, Chonglin Sun, Pan Li
year: 2025
venue: arXiv
---

# Haystack Engineering: Context Engineering for Heterogeneous and Agentic Long-Context Evaluation

Modern long-context large language models (LLMs) perform well on synthetic "needle-in-a-haystack" (NIAH) benchmarks, but such tests overlook how noisy contexts arise from biased retrieval and agentic workflows. We argue that haystack engineering is necessary to construct noisy long contexts that faithfully capture key real-world factors -- distraction from heterogeneous biased retrievers and cascading errors in agentic workflows -- to test models' long-context robustness. We instantiate it through HaystackCraft, a new NIAH benchmark built on the full English Wikipedia hyperlink network with multi-hop questions. HaystackCraft evaluates how heterogeneous retrieval strategies (e.g., sparse, dense, hybrid, and graph-based) affect distractor composition, haystack ordering, and downstream LLM performance. HaystackCraft further extends NIAH to dynamic, LLM-dependent settings that simulate agentic operations, where models refine queries, reflect on their past reasonings, and decide when to stop. Experiments with 15 long-context models show that (1) while stronger dense retrievers can introduce more challenging distractors, graph-based reranking simultaneously improves retrieval effectiveness and mitigates more harmful distractors; (2) in agentic tests, even advanced models like Gemini 2.5 Pro and GPT-5 suffer cascading failures from self-generated distractors or struggle to perform early stops. These results highlight persistent challenges in agentic long-context reasoning and establish HaystackCraft as a valuable testbed for future progress.

Comments: Code available at https://github.com/Graph-COM/HaystackCraft

## 이 출처가 "불필요 정보 제거"와 관련된 이유
HaystackCraft는 Wikipedia hyperlink network와 heterogeneous retrieval(sparse/dense/hybrid/graph)을 활용해 실제와 유사한 distractors로 구성된 noisy context에서 long-context LLM을 평가한다. "불필요 정보 제거" 관점에서 어떤 retrieval이 더 해로운 distractor를 유발하는지 정량화한다.
