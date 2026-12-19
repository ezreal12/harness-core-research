---
url: https://arxiv.org/abs/2407.08608
title: FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision
fetched_at: 2026-08-31
source_type: arxiv
relevance: latency-minimization
authors: Jay Shah, Ganesh Bikshandi, Ying Zhang, Vijay Thakkar, Pradeep Ramani, Tri Dao
year: 2024
venue: arXiv:2407.08608v2 (Jul 2024)
---

# FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision

## Abstract

Attention, as a core layer of the ubiquitous Transformer architecture, is the bottleneck for large language models and long-context applications. FlashAttention elaborated an approach to speed up attention on GPUs through minimizing memory reads/writes. However, it has yet to take advantage of new capabilities present in recent hardware, with FlashAttention-2 achieving only 35% utilization on the H100 GPU.

We develop three main techniques to speed up attention on Hopper GPUs:

1. Exploiting asynchrony of the Tensor Cores and TMA to overlap overall computation and data movement via warp-specialization
2. Interleave block-wise matmul and softmax operations
3. Block quantization and incoherent processing that leverages hardware support for FP8 low-precision

## 성능 결과

- **H100 GPU에서 FP16 기준 1.5-2.0× speedup**, 최대 **740 TFLOPs/s (75% utilization)**
- **FP8 기준 약 1.2 PFLOPs/s** 도달
- FP8 FlashAttention-3는 baseline FP8 attention 대비 **2.6× 낮은 수치 오차**
- FlashAttention-2 대비 H100 활용률 35% → 75%로 약 2배 향상

## 이 출처가 "응답 지연 최소화"와 관련된 이유

FlashAttention-3는 Hopper GPU에서 attention 연산을 warp-specialization, TMA 비동기, FP8 quantization으로 가속해 long-context latency를 직접 줄인다. 응답 지연 최소화 항목에서 **kernel-level attention optimization** 사례로 인용하기 좋다. 트랜스포머 attention의 IO-aware 가속이 2024-2026년 LLM 서빙 표준이다.
