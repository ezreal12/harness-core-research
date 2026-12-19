---
url: https://arxiv.org/abs/2506.06339
title: Optimizing RAG Pipelines for Arabic: A Systematic Analysis of Core Components
fetched_at: 2026-08-31
source_type: arxiv
relevance: relevant-info-selection
authors: Jumana Alsubhi, Mohammad D. Alahmadi, Ahmed Alhusayni, Ibrahim Aldailami, Israa Hamdine, Ahmad Shabana, Yazeed Iskandar, Suhayb Khayyat
year: 2025
venue: arXiv
---

# Optimizing RAG Pipelines for Arabic: A Systematic Analysis of Core Components

Retrieval-Augmented Generation (RAG) has emerged as a powerful architecture for combining the precision of retrieval systems with the fluency of large language models. While several studies have investigated RAG pipelines for high-resource languages, the optimization of RAG components for Arabic remains underexplored. This study presents a comprehensive empirical evaluation of state-of-the-art RAG components-including chunking strategies, embedding models, rerankers, and language models-across a diverse set of Arabic datasets. Using the RAGAS framework, we systematically compare performance across four core metrics: context precision, context recall, answer faithfulness, and answer relevancy. Our experiments demonstrate that sentence-aware chunking outperforms all other segmentation methods, while BGE-M3 and Multilingual-E5-large emerge as the most effective embedding models. The inclusion of a reranker (bge-reranker-v2-m3) significantly boosts faithfulness in complex datasets, and Aya-8B surpasses StableLM in generation quality. These findings provide critical insights for building high-quality Arabic RAG pipelines and offer practical guidelines for selecting optimal components across different document types.

## 이 출처가 "관련 정보 선택"과 관련된 이유
이 논문은 임베딩(BGE-M3, Multilingual-E5-large)과 reranker(bge-reranker-v2-m3), chunking 전략, generator를 결합한 RAG 파이프라인 구성 요소를 RAGAS 메트릭으로 실증 비교한 연구다. "관련 정보 선택"에서 가장 자주 인용되는 BGE 계열과 reranker v2의 효과를 다국어 환경에서 직접 보여 준다.
