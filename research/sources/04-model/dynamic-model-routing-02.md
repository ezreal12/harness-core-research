---
url: https://arxiv.org/abs/2310.12963
title: "AutoMix: Automatically Mixing Language Models"
fetched_at: 2026-08-31
source_type: arxiv
relevance: dynamic-model-routing
authors: Pranjal Aggarwal, Aman Madaan, Ankit Anand, Srividya Pranavi Potharaju, Swaroop Mishra, Pei Zhou, Aditya Gupta, Dheeraj Rajagopal, Karthik Kappaganthu, Yiming Yang, Shyam Upadhyay, Manaal Faruqui, Mausam
year: 2023
venue: NeurIPS 2024
---

# AutoMix: Automatically Mixing Language Models

**arXiv:2310.12963** (cs.CL), submitted 19 Oct 2023 (v1), last revised 19 Jan 2025 (v5). NeurIPS 2024.

## Abstract

Large language models (LLMs) are now available from cloud API providers in various sizes and configurations. While this diversity offers a broad spectrum of choices, effectively leveraging the options to optimize computational cost and performance remains challenging. In this work, we present AutoMix, an approach that strategically routes queries to larger LMs, based on the approximate correctness of outputs from a smaller LM. Central to AutoMix are two key technical contributions. First, it has a few-shot self-verification mechanism, which estimates the reliability of its own outputs without requiring extensive training. Second, given that self-verification can be noisy, it employs a POMDP based router that can effectively select an appropriately sized model, based on answer confidence. Experiments across five language models and five challenging datasets show that AutoMix consistently surpasses strong baselines, reducing computational cost by over 50% for comparable performance.

## Notes

- Self-verification: a few-shot prompted LLM checks its own (the small LM's) output against the original question and returns a confidence + a justification.
- The POMDP router treats the noisy self-verifier as an observation and decides between (a) accept the small-model output, (b) escalate to a larger model, (c) ask the verifier again.
- Empirical claim: >50% reduction in compute (dollars or tokens) at comparable accuracy vs always-large baselines across 5 LMs × 5 datasets.
- Authors: Aggarwal/Upadhyay/Madaan/Mausam at CMU + Google.
- Work started during Madaan's internship at Google.

## 이 출처가 "동적 모델 라우팅"과 관련된 이유

AutoMix는 "작은 모델의 답을 신뢰할 수 있는지"를 self-verification으로 추정한 뒤 POMDP 기반 라우터가 작은 모델 accept vs 큰 모델 escalate를 매 쿼리마다 결정한다. 이는 라우팅 결정을 외부 라벨이나 별도 score function 없이 작동하게 만든 점이 특징이며, 04.02 동적 모델 라우팅의 "자기검증 + 강화 라우팅" reference 사례로 인용된다.
