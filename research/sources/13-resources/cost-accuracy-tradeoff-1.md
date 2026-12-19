---
url: https://arxiv.org/abs/2305.05176
title: FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance
fetched_at: 2026-08-31
source_type: arxiv
relevance: cost-accuracy-tradeoff
authors: Lingjiao Chen, Matei Zaharia, James Zou
year: 2023
venue: Stanford / Berkeley (arXiv:2305.05176, May 2023)
---

# FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance

## Abstract

There is a rapidly growing number of large language models (LLMs) that users can query for a fee. We review the cost associated with querying popular LLM APIs (GPT-4, ChatGPT, J1-Jumbo) and find that these models have heterogeneous pricing structures, with fees that can differ by two orders of magnitude. In particular, using LLMs on large collections of queries and text can be expensive.

Motivated by this, we outline and discuss three types of strategies that users can exploit to reduce the inference cost associated with using LLMs:
1. **Prompt adaptation**
2. **LLM approximation**
3. **LLM cascade**

As an example, we propose FrugalGPT, a simple yet flexible instantiation of LLM cascade which learns which combinations of LLMs to use for different queries in order to reduce cost and improve accuracy.

## 핵심 결과

- **Best individual LLM (GPT-4) 성능을 유지하면서 비용을 최대 98% 절감**
- 동일 비용에서 GPT-4 대비 **정확도를 4% 향상**
- LLM cascade는 쉬운 쿼리는 작은 모델로 처리하고, 어려운 쿼리만 큰 모델로 라우팅

## 이 출처가 "비용 대비 정확도 최적화"와 관련된 이유

FrugalGPT는 비용-정확도 트레이드오프 연구의 사실상 표준 baseline이다. cascade, prompt adaptation, LLM approximation이라는 세 가지 전략 분류를 정립했고, 98% 비용 절감과 4% 정확도 향상이라는 두 가지 정량 결과를 제시한다. 비용 대비 정확도 최적화 항목의 1차 인용.
