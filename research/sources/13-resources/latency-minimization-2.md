---
url: https://arxiv.org/abs/2211.17192
title: Fast Inference from Transformers via Speculative Decoding
fetched_at: 2026-08-31
source_type: arxiv
relevance: latency-minimization
authors: Yaniv Leviathan, Matan Kalman, Yossi Matias (Google)
year: 2023
venue: ICML 2023 Oral (arXiv:2211.17192v2)
---

# Fast Inference from Transformers via Speculative Decoding

## Abstract

Inference from large autoregressive models like Transformers is slow - decoding K tokens takes K serial runs of the model. In this work we introduce **speculative decoding** - an algorithm to sample from autoregressive models faster without any changes to the outputs, by computing several tokens in parallel.

At the heart of our approach lie the observations that
1. hard language-modeling tasks often include easier subtasks that can be approximated well by more efficient models, and
2. using speculative execution and a novel sampling method, we can make exact decoding from the large models faster, by running them in parallel on the outputs of the approximation models, potentially generating several tokens concurrently, and without changing the distribution.

Our method can accelerate existing off-the-shelf models without retraining or architecture changes. We demonstrate it on T5-XXL and show a **2×–3× acceleration** compared to the standard T5X implementation, with identical outputs.

## 핵심 기여

- 출력 분포를 **정확히 보존**하면서 추론 속도를 높이는 알고리즘
- 작은 모델(draft)이 후보 토큰을 빠르게 생성하고, 큰 모델(target)이 병렬 검증
- 표준 autoregressive decoding과 **수학적으로 동일한 출력 분포**

## Venue

ICML 2023 Oral. Google Research.

## 이 출처가 "응답 지연 최소화"와 관련된 이유

speculative decoding의 **원조 논문**으로, TTFT·inter-token latency를 2-3× 줄이면서 출력 분포는 정확히 보존한다는 사실을 증명한다. 2024-2026년 모든 speculative decoding 변형(EAGLE, Medusa, Lookahead Decoding 등)이 이 알고리즘을 기반으로 한다. 응답 지연 최소화 항목에서 표준 인용.
