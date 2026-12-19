---
url: https://arxiv.org/abs/2401.15884
title: Corrective Retrieval Augmented Generation
fetched_at: 2026-08-31
source_type: arxiv
relevance: relevant-info-selection
authors: Shi-Qi Yan, Jia-Chen Gu, Yun Zhu, Zhen-Hua Ling
year: 2024
venue: arXiv (later published)
---

# Corrective Retrieval Augmented Generation

Large language models (LLMs) inevitably exhibit hallucinations since the accuracy of generated texts cannot be secured solely by the parametric knowledge they encapsulate. Although retrieval-augmented generation (RAG) is a practicable complement to LLMs, it relies heavily on the relevance of retrieved documents, raising concerns about how the model behaves if retrieval goes wrong. To this end, we propose the Corrective Retrieval Augmented Generation (CRAG) to improve the robustness of generation. Specifically, a lightweight retrieval evaluator is designed to assess the overall quality of retrieved documents for a query, returning a confidence degree based on which different knowledge retrieval actions can be triggered. Since retrieval from static and limited corpora can only return sub-optimal documents, large-scale web searches are utilized as an extension for augmenting the retrieval results. Besides, a decompose-then-recompose algorithm is designed for retrieved documents to selectively focus on key information and filter out irrelevant information in them. CRAG is plug-and-play and can be seamlessly coupled with various RAG-based approaches. Experiments on four datasets covering short- and long-form generation tasks show that CRAG can significantly improve the performance of RAG-based approaches.

Comments: Update results, add more analysis, and fix typos

## 이 출처가 "관련 정보 선택"과 관련된 이유
CRAG는 검색된 문서의 관련성을 경량 retrieval evaluator로 평가해 confidence를 계산하고, 그 결과에 따라 다른 retrieval action을 발화한다. 관련 없는 문서가 섞였을 때의 fallback(web search) 및 문서 내부 핵심 정보만 재구성하는 decompose-then-recompose 알고리즘을 통해 "관련 정보 선택"을 명시적으로 다룬다.
