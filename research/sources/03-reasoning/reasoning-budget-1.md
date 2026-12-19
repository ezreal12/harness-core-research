---
url: https://arxiv.org/abs/2412.18547
title: Token-Budget-Aware LLM Reasoning
fetched_at: 2026-08-31
source_type: arxiv
relevance: reasoning-budget
authors: Tingxu Han, Zhenting Wang, Chunrong Fang, Shiyu Zhao, Shiqing Ma, Zhenyu Chen
year: 2024
venue: arXiv preprint (v5: Jun 2025)
---

# Token-Budget-Aware LLM Reasoning

[arXiv:2412.18547](https://arxiv.org/abs/2412.18547) (cs.CL)

Submitted on 24 Dec 2024 (v1), last revised 2 Jun 2025 (v5). Code: https://github.com/GeniusHTX/TALE

## Abstract

Reasoning is critical for large language models (LLMs) to excel in a wide range of tasks. While methods like Chain-of-Thought (CoT) reasoning and enhance LLM performance by decomposing problems into intermediate steps, they also incur significant overhead in token usage, leading to increased costs. We find that the reasoning process of current LLMs is unnecessarily lengthy and it can be compressed by including a reasonable token budget in the prompt, but the choice of token budget plays a crucial role in the actual compression effectiveness. We then propose a token-budget-aware LLM reasoning framework that dynamically adjusts the number of reasoning tokens based on the reasoning complexity of each problem. Experiments show that our method effectively reduces token costs in CoT reasoning with only a slight performance reduction, offering a practical solution to balance efficiency and accuracy in LLM reasoning.

## 이 출처가 "추론 예산 배분"과 관련된 이유
프롬프트에 명시적인 token budget을 주입하면 LLM의 CoT 길이를 과도한 정확도 손실 없이 압축할 수 있음을 보였다. 문제 난이도별로 동적으로 토큰 수를 조절하는 TALE 프레임워크는 03.02의 "고정 vs 적응형 추론 예산" 핵심 사례이다.
