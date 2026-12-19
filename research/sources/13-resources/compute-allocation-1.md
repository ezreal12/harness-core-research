---
url: https://arxiv.org/abs/2408.03314
title: Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters
fetched_at: 2026-08-31
source_type: arxiv
relevance: compute-allocation
authors: Charlie Snell, Jaehoon Lee, Kelvin Xu, Aviral Kumar
year: 2024
venue: Google DeepMind (arXiv:2408.03314, Aug 2024)
---

# Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters

## Abstract

Enabling LLMs to improve their outputs by using more test-time computation is a critical step towards building generally self-improving agents that can operate on open-ended natural language. We study the scaling of inference-time computation in LLMs, with a focus on answering: **if an LLM is allowed to use a fixed but non-trivial amount of inference-time compute, how much can it improve its performance on a challenging prompt?**

We analyze two primary mechanisms to scale test-time computation:

1. Searching against dense, process-based verifier reward models
2. Updating the model's distribution over a response adaptively, given the prompt at test time

## 핵심 발견

- 두 메커니즘 모두에서, 효과는 **프롬프트 난이도에 따라 결정적으로 달라진다**
- **Compute-optimal scaling strategy**: 프롬프트별로 적응적으로 테스트 타임 컴퓨트를 할당
- Best-of-N baseline 대비 **test-time compute 효율을 4× 이상** 개선
- FLOPs-matched 평가에서, 작은 베이스 모델이 어느 정도 성공률을 보이는 문제에서는 **test-time compute로 14× 더 큰 모델을 outperform**

## 의의

- 사전학습 컴퓨트와 추론 컴퓨트의 **tradeoff**를 정량화
- 추론 시 컴퓨트 스케일링의 "scaling law"를 처음 체계화

## 이 출처가 "계산 자원의 동적 할당"과 관련된 이유

test-time compute를 prompt별로 동적으로 할당하는 compute-optimal strategy를 제안하고, 동일한 FLOPs 안에서 14× 큰 모델을 능가한다는 결과를 보였다. 계산 자원의 동적 할당 항목에서 test-time compute scaling의 표준 인용으로 사용된다.
