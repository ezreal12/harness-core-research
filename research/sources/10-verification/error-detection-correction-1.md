---
url: https://arxiv.org/abs/2303.17651
title: Self-Refine: Iterative Refinement with Self-Feedback
fetched_at: 2026-08-31
source_type: arxiv
relevance: error-detection-correction
authors: Aman Madaan, Niket Tandon, Prakhar Gupta, Skyler Hallinan, Luyu Gao, Sarah Wiegreffe, Uri Alon, Nouha Dziri, Shrimai Prabhumoye, Yiming Yang, Shashank Gupta, Bodhisattwa Prasad Majumder, Katherine Hermann, Sean Welleck, Amir Yazdanbakhsh, Peter Clark
year: 2023
venue: arXiv preprint (NeurIPS 2023)
---

# Self-Refine: Iterative Refinement with Self-Feedback

## Abstract

Like humans, large language models (LLMs) do not always generate the best output on their first try. Motivated by how humans refine their written text, we introduce Self-Refine, an approach for improving initial outputs from LLMs through iterative feedback and refinement. The main idea is to generate an initial output using an LLMs; then, the same LLMs provides feedback for its output and uses it to refine itself, iteratively. Self-Refine does not require any supervised training data, additional training, or reinforcement learning, and instead uses a single LLM as the generator, refiner, and feedback provider. We evaluate Self-Refine across 7 diverse tasks, ranging from dialog response generation to mathematical reasoning, using state-of-the-art (GPT-3.5, ChatGPT, and GPT-4) LLMs. Across all evaluated tasks, outputs generated with Self-Refine are preferred by humans and automatic metrics over those generated with the same LLM using conventional one-step generation, improving by ~20% absolute on average in task performance. Our work demonstrates that even state-of-the-art LLMs like GPT-4 can be further improved at test time using our simple, standalone approach.

## Comments

Code, data, and demo at https://selfrefine.info/

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Machine Learning (cs.LG)

## Submission History

- [v1] Thu, 30 Mar 2023 18:30:01 UTC (15,993 KB)
- [v2] Thu, 25 May 2023 19:13:47 UTC (1,505 KB)

## DOI

https://doi.org/10.48550/arXiv.2303.17651

## 이 출처가 "오류 탐지와 자기수정"과 관련된 이유
Self-Refine은 동일 LLM이 Generator → Feedback Provider → Refiner로 순환하면서 자기 출력을 반복 개선하는 패턴의 원형이다. 7개 작업에서 약 20% 절대 성능 향상을 보였고, 외부 학습/지도 데이터 없이 self-feedback으로 오류를 검출·수정할 수 있음을 보였다. 에이전트 자기수정 루프의 표준 baseline이며, 후속 CRITIC, Reflexion 등의 비교 실험에서 빠지지 않게 인용되는 연구다.
