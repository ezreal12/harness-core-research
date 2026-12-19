---
url: https://arxiv.org/abs/2310.12963
title: AutoMix: Automatically Mixing Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: cost-accuracy-tradeoff
authors: Pranjal Aggarwal, Aman Madaan, Ankit Anand, Srividya Pranavi Potharaju, Swaroop Mishra, Pei Zhou, Aditya Gupta, Dheeraj Rajagopal, Karthik Kappaganthu, Yiming Yang, Shyam Upadhyay, Manaal Faruqui, Mausam
year: 2024
venue: NeurIPS 2024 (arXiv:2310.12963v5, last revised Jan 19 2025)
---

# AutoMix: Automatically Mixing Language Models

## Abstract

Large language models (LLMs) are now available from cloud API providers in various sizes and configurations. While this diversity offers a broad spectrum of choices, effectively leveraging the options to optimize computational cost and performance remains challenging.

We present **Automix**, an approach that strategically routes queries to larger LMs, based on the approximate correctness of outputs from a smaller LM. Central to Automix are two key technical contributions:

1. A **few-shot self-verification mechanism**, which estimates the reliability of its own outputs without requiring extensive training.
2. Given that self-verification can be noisy, a **POMDP-based router** that can effectively select an appropriately sized model, based on answer confidence.

## 핵심 결과

5개 LLM과 5개 challenging 데이터셋 실험에서:
- AutoMix는 강력한 baseline을 일관되게 능가
- **동일 성능 대비 계산 비용 50% 이상 절감** (computational cost reduction >50%)
- self-verification + POMDP routing으로 자동 라우팅

## Venue

NeurIPS 2024. Aman Madaan의 Google internship에서 시작된 연구. v5는 추가 모델/데이터셋 결과 포함.

## 이 출처가 "비용 대비 정확도 최적화"와 관련된 이유

AutoMix는 FrugalGPT의 LLM cascade 개념을 **few-shot self-verification + POMDP router**로 일반화·자동화한 후속 연구다. 50% 이상 비용 절감을 보이며, 비용-정확도 트레이드오프의 핵심 사례. 2024-2026년 비용 최적화 라우팅 시스템의 사실상 baseline.
