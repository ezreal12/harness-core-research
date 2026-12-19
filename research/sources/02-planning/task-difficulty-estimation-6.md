---
url: https://arxiv.org/abs/2305.05176
title: "FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance"
fetched_at: 2026-08-31
source_type: arxiv
relevance: task-difficulty-estimation
authors: Lingjiao Chen, Matei Zaharia, James Zou
year: 2023
venue: arXiv
---

# FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance

\[Submitted on 9 May 2023\]

**arXiv:2305.05176** (cs.LG)

**Authors:** Lingjiao Chen, Matei Zaharia, James Zou

## Abstract

There is a rapidly growing number of large language models (LLMs) that users can query for a fee. We review the cost associated with querying popular LLM APIs, e.g. GPT-4, ChatGPT, J1-Jumbo, and find that these models have heterogeneous pricing structures, with fees that can differ by two orders of magnitude. In particular, using LLMs on large collections of queries and text can be expensive. Motivated by this, we outline and discuss three types of strategies that users can exploit to reduce the inference cost associated with using LLMs: 1) prompt adaptation, 2) LLM approximation, and 3) LLM cascade. As an example, we propose FrugalGPT, a simple yet flexible instantiation of LLM cascade which learns which combinations of LLMs to use for different queries in order to reduce cost and improve accuracy. Our experiments show that FrugalGPT can match the performance of the best individual LLM (e.g. GPT-4) with up to 98% cost reduction or improve the accuracy over GPT-4 by 4% with the same cost. The ideas and findings presented here lay a foundation for using LLMs sustainably and efficiently.

## Subjects

Machine Learning (cs.LG); Artificial Intelligence (cs.AI); Computation and Language (cs.CL); Software Engineering (cs.SE)

## 이 출처가 "작업 난이도 추정"과 관련된 이유

FrugalGPT는 쿼리 난이도에 따라 다른 LLM으로 라우팅하는 캐스케이드 전략을 제안한다. 작업 난이도가 낮으면 작은 모델로, 높으면 큰 모델로 보내는 식으로 난이도 기반 라우팅이 효율성과 정확성을 동시에 끌어올린다. 난이도 추정 자체를 라우팅 결정 신호로 활용하는 대표적 응용 사례다.
