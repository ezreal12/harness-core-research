---
url: https://arxiv.org/abs/2506.02536
title: Answer Convergence as a Signal for Early Stopping in Reasoning
fetched_at: 2026-08-31
source_type: arxiv
relevance: stopping-criterion
authors: Xin Liu, Lu Wang
year: 2025
venue: arXiv preprint (v2: Sep 2025)
---

# Answer Convergence as a Signal for Early Stopping in Reasoning

[arXiv:2506.02536](https://arxiv.org/abs/2506.02536) (cs.CL)

Submitted on 3 Jun 2025 (v1), last revised 29 Sep 2025 (v2). (03-reasoning/stopping-criterion 본 파일은 03.04 항목과 동일한 출처를 03.05 관점에서 다시 정리한 사본이다.)

## Abstract

Chain-of-thought (CoT) prompting enhances reasoning in large language models (LLMs) but often leads to verbose and redundant outputs, thus increasing inference cost. We hypothesize that many reasoning steps are unnecessary for producing correct answers. To investigate this, we start with a systematic study to examine what is the minimum reasoning required for a model to reach a stable decision. We find that on math reasoning tasks like math, models typically converge to their final answers after 60% of the reasoning steps, suggesting substantial redundancy in the remaining content. Based on these insights, we propose three inference-time strategies to improve efficiency: (1) early stopping via answer consistency, (2) boosting the probability of generating end-of-reasoning signals, and (3) a supervised method that learns when to stop based on internal activations. Experiments across five benchmarks and five open-weights LLMs show that our methods significantly reduce token usage with little or no accuracy drop. In particular, on NaturalQuestions, Answer Consistency reduces tokens by over 40% while further improving accuracy.

## 이 출처가 "중단·완료 시점 판단"과 관련된 이유
CoT의 어느 시점부터 답이 안정되는지를 답 일치성(answer consistency) 신호로 감지해 종료 여부를 결정하는 가장 직접적인 "stopping criterion" 사례 중 하나다. 03.05 관점에서 (a) 외부 신호 기반 조기 종료, (b) 종료 토큰 생성 확률 증폭, (c) 내부 활성화 기반 학습형 종료 — 3가지 종료 판단 신호를 비교한다.
