---
url: https://arxiv.org/abs/2404.02258
title: Mixture-of-Depths: Dynamically allocating compute in transformer-based language models
fetched_at: 2026-08-31
source_type: arxiv
relevance: compute-allocation
authors: David Raposo, Sam Ritter, Blake Richards, Timothy Lillicrap, Peter Conway Humphreys, Adam Santoro
year: 2024
venue: Google DeepMind (arXiv:2404.02258, Apr 2024)
---

# Mixture-of-Depths: Dynamically allocating compute in transformer-based language models

## Abstract

Transformer-based language models spread FLOPs uniformly across input sequences. In this work we demonstrate that transformers can instead learn to dynamically allocate FLOPs (or compute) to specific positions in a sequence, optimising the allocation along the sequence for different layers across the model depth.

Our method enforces a total compute budget by capping the number of tokens (k) that can participate in the self-attention and MLP computations at a given layer. The tokens to be processed are determined by the network using a **top-k routing mechanism**.

Since k is defined a priori, this simple procedure uses a **static computation graph with known tensor sizes**, unlike other conditional computation techniques. Nevertheless, since the identities of the k tokens are fluid, this method can expend FLOPs non-uniformly across the time and model depth dimensions. Thus, compute expenditure is entirely predictable in sum total, but dynamic and context-sensitive at the token-level.

## 성능 결과

- baseline과 **동일 FLOPS, 동일 wall-clock 시간**에서 동등 성능
- forward pass당 FLOPS는 baseline의 **일부**로 감소
- 사후 샘플링 단계는 **최대 50% 더 빠름** (50%+ faster to step during post-training sampling)

## 핵심 기여

- 토큰 단위로 self-attention/MLP 참여 여부를 동적으로 결정
- 컴퓨트 예산을 사전에 알 수 있어 정적 그래프 사용 가능
- 다른 conditional computation 기법들과 달리 학습 안정성·구현 용이성 우수

## 이 출처가 "계산 자원의 동적 할당"과 관련된 이유

Mixture-of-Depths(MoD)는 트랜스포머 안에서 **각 레이어가 토큰별로 계산 자원을 동적 할당**하는 표준 사례다. 50% 추론 가속을 보이면서 baseline 정확도를 유지한다. 계산 자원의 동적 할당 항목의 1차 인용. Mixtral 8x7B, GPT-4의 MoE routing과 함께 인용된다.
