---
url: https://arxiv.org/abs/2506.02536
title: Answer Convergence as a Signal for Early Stopping in Reasoning
fetched_at: 2026-08-31
source_type: arxiv
relevance: over-reasoning-suppression
authors: Xin Liu, Lu Wang
year: 2025
venue: arXiv preprint (v2: Sep 2025)
---

# Answer Convergence as a Signal for Early Stopping in Reasoning

[arXiv:2506.02536](https://arxiv.org/abs/2506.02536) (cs.CL)

Submitted on 3 Jun 2025 (v1), last revised 29 Sep 2025 (v2).

## Abstract

Chain-of-thought (CoT) prompting enhances reasoning in large language models (LLMs) but often leads to verbose and redundant outputs, thus increasing inference cost. We hypothesize that many reasoning steps are unnecessary for producing correct answers. To investigate this, we start with a systematic study to examine what is the minimum reasoning required for a model to reach a stable decision. We find that on math reasoning tasks like math, models typically converge to their final answers after 60% of the reasoning steps, suggesting substantial redundancy in the remaining content. Based on these insights, we propose three inference-time strategies to improve efficiency: (1) early stopping via answer consistency, (2) boosting the probability of generating end-of-reasoning signals, and (3) a supervised method that learns when to stop based on internal activations. Experiments across five benchmarks and five open-weights LLMs show that our methods significantly reduce token usage with little or no accuracy drop. In particular, on NaturalQuestions, Answer Consistency reduces tokens by over 40% while further improving accuracy.

## 이 출처가 "과추론·반복 억제"과 관련된 이유
수학 추론에서 모델이 최종 답에 추론의 약 60% 지점에서 이미 수렴한다는 실측을 바탕으로, (1) 답 일치성 기반 조기 종료, (2) 종료 신호 확률 증폭, (3) 내부 활성화 기반 학습형 종료 — 3가지 추론 시간 효율화 전략을 제시한다. 03.04의 "어디서부터가 노이즈인가"를 정량화한 대표 사례이며, 03.05 중단 시점 판단과도 직접 연결된다.
