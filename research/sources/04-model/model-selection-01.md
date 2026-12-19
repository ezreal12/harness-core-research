---
url: https://arxiv.org/abs/2406.18665
title: "RouteLLM: Learning to Route LLMs with Preference Data"
fetched_at: 2026-08-31
source_type: arxiv
relevance: model-selection
authors: Isaac Ong, Amjad Almahairi, Vincent Wu, Wei-Lin Chiang, Tianhao Wu, Joseph E. Gonzalez, M Waleed Kadous, Ion Stoica
year: 2024
venue: arXiv preprint (last revised Feb 2025)
---

# RouteLLM: Learning to Route LLMs with Preference Data

**arXiv:2406.18665** (cs.LG), submitted 26 Jun 2024 (v1), last revised 23 Feb 2025 (v4).

## Abstract

Large language models (LLMs) exhibit impressive capabilities across a wide range of tasks, yet the choice of which model to use often involves a trade-off between performance and cost. More powerful models, though effective, come with higher expenses, while less capable models are more cost-effective. To address this dilemma, we propose several efficient router models that dynamically select between a stronger and a weaker LLM during inference, aiming to optimize the balance between cost and response quality. We develop a training framework for these routers leveraging human preference data and data augmentation techniques to enhance performance. Our evaluation on widely-recognized benchmarks shows that our approach significantly reduces costs — by over 2 times in certain cases — without compromising the quality of responses. Interestingly, our router models also demonstrate significant transfer learning capabilities, maintaining their performance even when the strong and weak models are changed at test time. This highlights the potential of these routers to provide a cost-effective yet high-performance solution for deploying LLMs.

## Notes on technical detail

- Router trained on human preference data from Chatbot Arena; uses matrix factorization and BERT-style classifiers.
- MT-Bench evaluation reports GPT-4-level quality at roughly 95% of GPT-4 cost when paired with Mistral-8x7B as the weak model (per the official repo and paper); "2x cost reduction" headline refers to the strong-vs-weak cost gap.
- Models compared: GPT-4 vs Mixtral 8x7B (primary); also tested GPT-4 vs Mistral-7B and Claude 3 Opus vs Haiku.
- Transferability claim: routers trained on one (strong, weak) pair generalize to other pairs at inference time without retraining.

## 이 출처가 "작업별 모델 선택"과 관련된 이유

RouteLLM은 "이 쿼리를 어떤 모델에 보낼 것인가"를 학습한 라우터가 매번 결정하는 가장 대표적인 작업별 모델 선택 시스템이다. 학습 데이터가 선호 투표 기반이라 "이 작업은 어느 모델이 더 잘하는가"라는 작업 특성을 자동으로 흡수하며, 추론 시 라우터는 query-level feature로 strong/weak 모델을 선택한다. 본 카테고리 04.01의 "선호 데이터 기반 작업 난이도 라우팅" reference 사례로 인용된다.
