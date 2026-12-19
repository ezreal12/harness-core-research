---
url: https://arxiv.org/abs/2502.12470
title: Reasoning on a Spectrum: Aligning LLMs to System 1 and System 2 Thinking
fetched_at: 2026-08-31
source_type: arxiv
relevance: search-vs-direct
authors: Alireza S. Ziabari, Nona Ghazizadeh, Zhivar Sourati, Farzan Karimi-Malekabadi, Payam Piray, Morteza Dehghani
year: 2025
venue: arXiv preprint
---

# Reasoning on a Spectrum: Aligning LLMs to System 1 and System 2 Thinking

[arXiv:2502.12470](https://arxiv.org/abs/2502.12470) (cs.CL)

Submitted on 18 Feb 2025 (v1), last revised 15 Oct 2025 (v3).

## Abstract

Large Language Models (LLMs) exhibit impressive reasoning abilities, yet their reliance on structured step-by-step processing reveals a critical limitation. In contrast, human cognition fluidly adapts between intuitive, heuristic (System 1) and analytical, deliberative (System 2) reasoning depending on the context. This difference between human cognitive flexibility and LLMs' reliance on a single reasoning style raises a critical question: while human fast heuristic reasoning evolved for its efficiency and adaptability, is a uniform reasoning approach truly optimal for LLMs, or does its inflexibility make them brittle and unreliable when faced with tasks demanding more agile, intuitive responses? To answer these questions, we explicitly align LLMs to these reasoning styles by curating a dataset with valid System 1 and System 2 answers, and evaluate their performance across reasoning benchmarks. Our results reveal an accuracy-efficiency trade-off: System 2-aligned models excel in arithmetic and symbolic reasoning, while System 1-aligned models perform better in commonsense reasoning tasks. To analyze the reasoning spectrum, we interpolated between the two extremes by varying the proportion of alignment data, which resulted in a monotonic change in accuracy. A mechanistic analysis of model responses shows that System 1 models employ more definitive outputs, whereas System 2 models demonstrate greater uncertainty. Building on these findings, we further combine System 1- and System 2-aligned models based on the entropy of their generations, without additional training, and obtain a dynamic model that outperforms across nearly all benchmarks. This work challenges the assumption that step-by-step reasoning is always optimal and highlights the need for adapting reasoning strategies based on task demands.

## 이 출처가 "탐색과 즉답의 선택"과 관련된 이유
System 1(직관·즉답)과 System 2(분석·탐색·CoT) 사이를 하나의 spectrum으로 보고, 산술·상징 추론에서는 System 2, 상식 추론에서는 System 1이 더 낫다는 작업 의존적 trade-off를 정량적으로 보여준다. 모델 응답 엔트로피로 두 모형을 라우팅해 추가 학습 없이도 거의 모든 벤치마크에서 최고 성능을 얻은 결과는 03.03의 "즉답 vs 탐색" 라우팅 결정의 직접적 실험 근거다.
