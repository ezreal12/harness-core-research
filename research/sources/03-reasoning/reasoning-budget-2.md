---
url: https://arxiv.org/abs/2406.06461
title: Reasoning in Token Economies: Budget-Aware Evaluation of LLM Reasoning Strategies
fetched_at: 2026-08-31
source_type: arxiv
relevance: reasoning-budget
authors: Junlin Wang, Siddhartha Jain, Dejiao Zhang, Baishakhi Ray, Varun Kumar, Ben Athiwaratkun
year: 2024
venue: arXiv preprint
---

# Reasoning in Token Economies: Budget-Aware Evaluation of LLM Reasoning Strategies

[arXiv:2406.06461](https://arxiv.org/abs/2406.06461) (cs.CL)

Submitted on 10 Jun 2024 (v1), last revised 15 Jun 2024 (v3).

## Abstract

A diverse array of reasoning strategies has been proposed to elicit the capabilities of large language models. However, in this paper, we point out that traditional evaluations which focus solely on performance metrics miss a key factor: the increased effectiveness due to additional compute. By overlooking this aspect, a skewed view of strategy efficiency is often presented. This paper introduces a framework that incorporates the compute budget into the evaluation, providing a more informative comparison that takes into account both performance metrics and computational cost. In this budget-aware perspective, we find that complex reasoning strategies often don't surpass simpler baselines purely due to algorithmic ingenuity, but rather due to the larger computational resources allocated. When we provide a simple baseline like chain-of-thought self-consistency with comparable compute resources, it frequently outperforms reasoning strategies proposed in the literature. In this scale-aware perspective, we find that unlike self-consistency, certain strategies such as multi-agent debate or Reflexion can become worse if more compute budget is utilized.

## 이 출처가 "추론 예산 배분"과 관련된 이유
정확도만 비교하던 기존 평가가 "동일 compute budget"을 보지 않으면 전략 우열을 잘못 본다는 점을 정면으로 지적했다. Self-Consistency는 budget을 늘릴수록 꾸준히 개선되지만 multi-agent debate·Reflexion은 budget이 늘어날수록 오히려 나빠질 수 있다는 inverse-scaling 단서를 제공해, 03.02의 "예산–전략 곡선" 평가의 표준 참조 프레임이다.
