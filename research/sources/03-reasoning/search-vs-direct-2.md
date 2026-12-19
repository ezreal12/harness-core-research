---
url: https://arxiv.org/abs/2505.19435
title: Route to Reason: Adaptive Routing for LLM and Reasoning Strategy Selection
fetched_at: 2026-08-31
source_type: arxiv
relevance: search-vs-direct
authors: Zhihong Pan, Kai Zhang, Yuze Zhao, Yupeng Han
year: 2025
venue: ACM Web Conference 2026
---

# Route to Reason: Adaptive Routing for LLM and Reasoning Strategy Selection

[arXiv:2505.19435](https://arxiv.org/abs/2505.19435) (cs.CL)

Submitted on 26 May 2025. Proceedings of the ACM Web Conference 2026, pp. 5568-5578.

## Abstract

The inherent capabilities of a language model (LM) and the reasoning strategies it employs jointly determine its performance in reasoning tasks. While test-time scaling is regarded as an effective approach to tackling complex reasoning tasks, it incurs substantial computational costs and often leads to "overthinking", where models become trapped in "thought pitfalls". To address this challenge, we propose Route-To-Reason (RTR), a novel unified routing framework that dynamically allocates both LMs and reasoning strategies according to task difficulty under budget constraints. RTR learns compressed representations of both expert models and reasoning strategies, enabling their joint and adaptive selection at inference time. This method is low-cost, highly flexible, and can be seamlessly extended to arbitrary black-box or white-box models and strategies, achieving true plug-and-play functionality. Extensive experiments across seven open source models and four reasoning strategies demonstrate that RTR achieves an optimal trade-off between accuracy and computational efficiency among all baselines, achieving higher accuracy than the best single model while reducing token usage by over 60%.

## 이 출처가 "탐색과 즉답의 선택"과 관련된 이유
질문 난이도와 budget에 따라 (a) 어떤 LLM을 부를지 (b) 어떤 추론 전략(즉답/CoT/Self-Consistency/...)을 쓸지를 동시에 라우팅하는 RTR은 03.03의 가장 직접적인 "탐색 vs 즉답" 자동 선택 프레임워크다. 7 모델 × 4 전략 평가에서 최강 단일 모델보다 정확하면서 토큰을 60% 이상 줄인 결과를 보고한다.
