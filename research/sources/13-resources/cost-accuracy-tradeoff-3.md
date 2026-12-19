---
url: https://arxiv.org/abs/2406.18665
title: RouteLLM: Learning to Route LLMs with Preference Data
fetched_at: 2026-08-31
source_type: arxiv
relevance: cost-accuracy-tradeoff
authors: Isaac Ong, Amjad Almahairi, Vincent Wu, Wei-Lin Chiang, Tianhao Wu, Joseph E. Gonzalez, M Waleed Kadous, Ion Stoica
year: 2025
venue: LMSYS / UC Berkeley (arXiv:2406.18665v4, last revised Feb 23 2025)
---

# RouteLLM: Learning to Route LLMs with Preference Data

## Abstract

Large language models (LLMs) exhibit impressive capabilities across a wide range of tasks, yet the choice of which model to use often involves a trade-off between performance and cost. More powerful models, though effective, come with higher expenses, while less capable models are more cost-effective.

To address this dilemma, we propose several efficient router models that dynamically select between a stronger and a weaker LLM during inference, aiming to optimize the balance between cost and response quality. We develop a training framework for these routers leveraging human preference data and data augmentation techniques to enhance performance.

## 핵심 결과

- 유명 벤치마크에서 응답 품질 손실 없이 **비용을 2배 이상 절감**하는 경우 多
- **Transfer learning 능력**: strong/weak 모델이 테스트 시점에 바뀌어도 router 성능 유지
- **Human preference data + 데이터 증강**으로 학습

## 의의

- LMSYS의 Chatbot Arena preference data 활용
- Open source router 모델 공개
- 다양한 모델 페어(Mistral vs Llama3, GPT-3.5 vs GPT-4 등)에 적용 가능

## 이 출처가 "비용 대비 정확도 최적화"와 관련된 이유

RouteLLM은 AutoMix와 함께 **LLM cascade / router** 사상의 대표적인 오픈소스 구현이다. 사람 선호도 데이터를 라우터 학습에 직접 활용해 비용을 2배 이상 절감하면서 정확도를 유지한다. 비용 대비 정확도 최적화 항목에서 model routing의 사실 표준 사례.
