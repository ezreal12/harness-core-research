---
url: https://arxiv.org/abs/2401.15077
title: EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty
fetched_at: 2026-08-31
source_type: arxiv
relevance: latency-minimization
authors: Yuhui Li, Fangyun Wei, Chao Zhang, Hongyang Zhang
year: 2024
venue: Microsoft Research (arXiv:2401.15077v3, last revised Mar 4 2025)
---

# EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty

## Abstract

Autoregressive decoding makes the inference of Large Language Models (LLMs) time-consuming. In this paper, we reconsider speculative sampling and derive two key observations:

1. Autoregression at the **feature (second-to-top-layer) level** is more straightforward than at the token level
2. The inherent **uncertainty in feature level autoregression** constrains its performance

Based on these insights, we introduce **EAGLE (Extrapolation Algorithm for Greater Language-model Efficiency)**, a simple yet highly efficient speculative sampling framework. By incorporating a token sequence advanced by one time step, EAGLE effectively resolves the uncertainty, enabling precise second-to-top-layer feature prediction with minimal overhead.

## 핵심 결과

- Vicuna, LLaMA2-Chat 전체 모델 + Mixtral 8x7B Instruct 평가
- **LLaMA2-Chat 70B에서 latency speedup ratio 2.7×-3.5×**
- **처리량 2배 (throughput doubled)**
- **생성 텍스트의 분포 유지** (출력 동등성 보장)
- dialogue, code generation, mathematical reasoning, instruction following 등 광범위 task 평가

## 의의

- Token-level speculative decoding (Leviathan 2022) 한계 돌파
- Feature-level autoregression + 1-step advanced token으로 uncertainty 해결
- 2024-2026 speculative decoding 변형 중 가장 인용되는 후속 연구

## 이 출처가 "응답 지연 최소화"와 관련된 이유

EAGLE은 speculative decoding의 2024 표준 후속작으로, LLaMA2-Chat 70B 같은 대형 모델에서 **3× 가까운 latency speedup**과 **출력 분포 보존**을 함께 달성한다. 응답 지연 최소화 항목에서 speculative decoding 계열의 대표 사례로 인용된다.
