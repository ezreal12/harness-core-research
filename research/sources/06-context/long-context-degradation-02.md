---
url: https://arxiv.org/abs/2502.05167
title: NoLiMa: Long-Context Evaluation Beyond Literal Matching
fetched_at: 2026-08-31
source_type: arxiv
relevance: long-context-degradation
authors: Ali Modarressi, Hanieh Deilamsalehy, Franck Dernoncourt, Trung Bui, Ryan A. Rossi, Seunghyun Yoon, Hinrich Schütze
year: 2025
venue: ICML 2025 (Adobe Research)
---

# NoLiMa: Long-Context Evaluation Beyond Literal Matching

Recent large language models (LLMs) support long contexts ranging from 128K to 1M tokens. A popular method for evaluating these capabilities is the needle-in-a-haystack (NIAH) test, which involves retrieving a "needle" (relevant information) from a "haystack" (long irrelevant context). Extensions of this approach include increasing distractors, fact chaining, and in-context reasoning. However, in these benchmarks, models can exploit existing literal matches between the needle and haystack to simplify the task. To address this, we introduce NoLiMa, a benchmark extending NIAH with a carefully designed needle set, where questions and needles have minimal lexical overlap, requiring models to infer latent associations to locate the needle within the haystack. We evaluate 13 popular LLMs that claim to support contexts of at least 128K tokens. While they perform well in short contexts (<1K), performance degrades significantly as context length increases. At 32K, for instance, 11 models drop below 50% of their strong short-length baselines. Even GPT-4o, one of the top-performing exceptions, experiences a reduction from an almost-perfect baseline of 99.3% to 69.7%. Our analysis suggests these declines stem from the increased difficulty the attention mechanism faces in longer contexts when literal matches are absent, making it harder to retrieve relevant information. Even models enhanced with reasoning capabilities or CoT prompting struggle to maintain performance in long contexts. We publicly release the dataset and evaluation code at https://github.com/adobe-research/NoLiMa.

Comments: Accepted at ICML 2025

## 이 출처가 "장문맥 성능 저하 방지"와 관련된 이유
NoLiMa는 NIAH를 확장해 needle과 질문 간 lexical overlap을 최소화하고, latent association을 추론해야만 needle을 찾을 수 있게 만든 benchmark다. 13개 모델 평가에서 GPT-4o도 99.3% → 69.7%로 떨어지는 등 literal matching 없이 검색할 때 장문맥 성능이 심각하게 저하됨을 보였다.
