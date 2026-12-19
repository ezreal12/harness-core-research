---
url: https://arxiv.org/abs/2303.17651
title: "Self-Refine: Iterative Refinement with Self-Feedback"
fetched_at: 2026-08-31
source_type: arxiv
relevance: replanning
authors: Aman Madaan, Niket Tandon, Prakhar Gupta, Skyler Hallinan, Luyu Gao, Sarah Wiegreffe, Uri Alon, Nouha Dziri, Shrimai Prabhumoye, Yiming Yang, Shashank Gupta, Bodhisattwa Prasad Majumder, Katherine Hermann, Sean Welleck, Amir Yazdanbakhsh, Peter Clark
year: 2023
venue: NeurIPS 2023
---

# Self-Refine: Iterative Refinement with Self-Feedback

\[Submitted on 30 Mar 2023, last revised 25 May 2023 (v2)\]

**arXiv:2303.17651** (cs.CL)

**Authors:** Aman Madaan, Niket Tandon, Prakhar Gupta, Skyler Hallinan, Luyu Gao, Sarah Wiegreffe, Uri Alon, Nouha Dziri, Shrimai Prabhumoye, Yiming Yang, Shashank Gupta, Bodhisattwa Prasad Majumder, Katherine Hermann, Sean Welleck, Amir Yazdanbakhsh, Peter Clark

## Abstract

Like humans, large language models (LLMs) do not always generate the best output on their first try. Motivated by how humans refine their written text, we introduce Self-Refine, an approach for improving initial outputs from LLMs through iterative feedback and refinement. The main idea is to generate an initial output using an LLMs; then, the same LLMs provides feedback for its output and uses it to refine itself, iteratively. Self-Refine does not require any supervised training data, additional training, or reinforcement learning, and instead uses a single LLM as the generator, refiner, and feedback provider. We evaluate Self-Refine across 7 diverse tasks, ranging from dialog response generation to mathematical reasoning, using state-of-the-art (GPT-3.5, ChatGPT, and GPT-4) LLMs. Across all evaluated tasks, outputs generated with Self-Refine are preferred by humans and automatic metrics over those generated with the same LLM using conventional one-step generation, improving by ~20% absolute on average in task performance.

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Machine Learning (cs.LG)

## 이 출처가 "상황 변화에 따른 재계획"과 관련된 이유

Self-Refine은 동일 LLM이 출력→피드백→재출력 사이클을 반복하며 자체 개선한다. 별도 학습이나 환경 변화 감지가 필요 없는 가장 가벼운 재계획 루프의 표준 구현이며, 7개 작업에서 평균 약 20% 성능 향상을 보였다.
