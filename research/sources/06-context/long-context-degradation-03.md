---
url: https://arxiv.org/abs/2403.05530
title: Gemini 1.5: Unlocking multimodal understanding across millions of tokens of context
fetched_at: 2026-08-31
source_type: arxiv
relevance: long-context-degradation
authors: Gemini Team Google (Petko Georgiev, Ving Ian Lei, Ryan Burnell, ...)
year: 2024
venue: arXiv (Google DeepMind)
---

# Gemini 1.5: Unlocking multimodal understanding across millions of tokens of context

This report introduces the Gemini 1.5 family of models, a set of multimodal language models that demonstrate strong capabilities across image, audio, video, and text understanding. The Gemini 1.5 family includes Gemini 1.5 Pro and Gemini 1.5 Flash, which are sparse mixture-of-experts (MoE) Transformer based language models trained with a context window of up to 10 million tokens. Gemini 1.5 Pro achieves state-of-the-art performance on a wide range of benchmarks across language, vision, video, and long-context tasks. Most notably, Gemini 1.5 Pro achieves a near-perfect score on the "needle-in-a-haystack" (NIAH) retrieval task across all of its trained context lengths, from 8K all the way to 1M tokens. In addition, the authors perform several long-context evaluations, including near-perfect retrieval on text, audio, and video modalities, surpassing prior state-of-the-art results on many long-context benchmarks. The report also includes analyses of model performance across multiple needle types, retrieval across modalities, and discusses limitations and ethical considerations.

Comments: This is the official Gemini 1.5 technical report (v5, Dec 2024).

## 이 출처가 "장문맥 성능 저하 방지"와 관련된 이유
Gemini 1.5 technical report는 million-token context에서 NIAH를 포함한 광범위한 long-context 평가를 수행하고, sparse MoE Transformer 구조를 통해 장문맥 성능 저하를 완화하는 접근을 보여준다. 가장 큰 실증 사례 중 하나로 long-context 평가의 표준 reference가 된다.
