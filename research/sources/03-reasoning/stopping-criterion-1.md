---
url: https://arxiv.org/abs/2510.10103
title: Stop When Enough: Adaptive Early-Stopping for Chain-of-Thought Reasoning
fetched_at: 2026-08-31
source_type: arxiv
relevance: stopping-criterion
authors: Renliang Sun, Wei Cheng, Dawei Li, Haifeng Chen, Wei Wang
year: 2025
venue: arXiv preprint
---

# Stop When Enough: Adaptive Early-Stopping for Chain-of-Thought Reasoning

[arXiv:2510.10103](https://arxiv.org/abs/2510.10103) (cs.CL)

Submitted on 11 Oct 2025.

## Abstract

Chain-of-Thought (CoT) reasoning has driven recent gains of large language models (LLMs) on reasoning-intensive tasks by externalizing intermediate steps. However, excessive or redundant reasoning — so-called overthinking — can increase inference costs and lead LLMs toward incorrect conclusions. In this paper, we present REFRAIN (REFlective-Redundancy for Adaptive INference), a training-free framework that adaptively determines when to stop reasoning to mitigate overthinking. REFRAIN integrates a two-stage stop discriminator to identify reflective yet redundant reasoning and a sliding-window Upper Confidence Bound (SW-UCB) multi-armed bandit controller to dynamically adjust stopping thresholds according to problem difficulty without supervision or fine-tuning. Across four representative benchmarks and two model families, REFRAIN reduces token usage by 20-55% while maintaining or improving accuracy compared to standard CoT prompting. Extensive ablation and robustness analyses demonstrate its stability across models, scorers, and prompt variations. In summary, our findings highlight when-to-stop as a new and practical axis of test-time scaling — enabling models to reason not just more, but just enough.

## 이 출처가 "중단·완료 시점 판단"과 관련된 이유
"when to stop"을 학습 없는 SW-UCB bandit으로 조정하는 REFRAIN은 03.05의 직접적 사례다. 4개 벤치마크·2개 모델에서 토큰을 20–55% 줄이면서 정확도는 유지/개선해, CoT에서 정지 시점을 명시적 제어 변수로 다룰 수 있음을 보였다.
