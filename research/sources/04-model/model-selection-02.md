---
url: https://arxiv.org/abs/2305.05176
title: "FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance"
fetched_at: 2026-08-31
source_type: arxiv
relevance: model-selection
authors: Lingjiao Chen, Matei Zaharia, James Zou
year: 2023
venue: arXiv preprint, TMLR 2024
---

# FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance

**arXiv:2305.05176** (cs.LG), submitted 9 May 2023.

## Abstract

There is a rapidly growing number of large language models (LLMs) that users can query for a fee. We review the cost associated with querying popular LLM APIs, e.g. GPT-4, ChatGPT, J1-Jumbo, and find that these models have heterogeneous pricing structures, with fees that can differ by two orders of magnitude. In particular, using LLMs on large collections of queries and text can be expensive. Motivated by this, we outline and discuss three types of strategies that users can exploit to reduce the inference cost associated with using LLMs: 1) prompt adaptation, 2) LLM approximation, and 3) LLM cascade. As an example, we propose FrugalGPT, a simple yet flexible instantiation of LLM cascade which learns which combinations of LLMs to use for different queries in order to reduce cost and improve accuracy. Our experiments show that FrugalGPT can match the performance of the best individual LLM (e.g. GPT-4) with up to 98% cost reduction or improve the accuracy over GPT-4 by 4% with the same cost. The ideas and findings presented here lay a foundation for using LLMs sustainably and efficiently.

## Notes

- Three cost-reduction strategies: prompt adaptation, LLM approximation (distillation), LLM cascade (query-adaptive ensemble).
- Cascade: a scoring function decides whether the response from a cheap LLM (e.g., GPT-3.5) is reliable; if not, escalate to a stronger LLM (e.g., GPT-4).
- Reported results on classification benchmarks: matches GPT-4 accuracy at up to 98% cost reduction (depending on benchmark and LLM pair).
- Heterogeneous pricing table (snapshot 2023) highlights that per-query cost differences exceed 100x across providers.

## 이 출처가 "작업별 모델 선택"과 관련된 이유

FrugalGPT는 "cascade"라는 작업별 모델 선택의 표준 baseline을 제안했다. 입력 쿼리에 대해 score function이 cheap 모델 결과를 accept/escalate로 결정하며, 같은 모델 조합에서도 데이터셋별로 다른 임계값·다른 cascade 깊이가 자연스럽게 등장한다. 본 카테고리 04.01의 "cascade 기반 비용/품질 trade-off 모델 선택" reference 사례로 인용된다.
