---
url: https://arxiv.org/abs/2303.17651
title: Self-Refine: Iterative Refinement with Self-Feedback
fetched_at: 2026-08-31
source_type: arxiv
relevance: reasoning-strategy
authors: Aman Madaan, Niket Tandon, Prakhar Gupta, Skyler Hallinan, Luyu Gao, Sarah Wiegreffe, Uri Alon, Nouha Dziri, Shrimai Prabhumoye, Yiming Yang, Shashank Gupta, Bodhisattwa Prasad Majumder, Katherine Hermann, Sean Welleck, Amir Yazdanbakhsh, Peter Clark
year: 2023
venue: NeurIPS 2023
---

# Self-Refine: Iterative Refinement with Self-Feedback

[arXiv:2303.17651](https://arxiv.org/abs/2303.17651) (cs.CL)

Submitted on 30 Mar 2023 (v1), last revised 25 May 2023 (v2). Code, data, demo: https://selfrefine.info/

## Abstract

Like humans, large language models (LLMs) do not always generate the best output on their first try. Motivated by how humans refine their written text, we introduce Self-Refine, an approach for improving initial outputs from LLMs through iterative feedback and refinement. The main idea is to generate an initial output using an LLMs; then, the same LLMs provides feedback for its output and uses it to refine itself, iteratively. Self-Refine does not require any supervised training data, additional training, or reinforcement learning, and instead uses a single LLM as the generator, refiner, and feedback provider. We evaluate Self-Refine across 7 diverse tasks, ranging from dialog response generation to mathematical reasoning, using state-of-the-art (GPT-3.5, ChatGPT, and GPT-4) LLMs. Across all evaluated tasks, outputs generated with Self-Refine are preferred by humans and automatic metrics over those generated with the same LLM using conventional one-step generation, improving by ~20% absolute on average in task performance. Our work demonstrates that even state-of-the-art LLMs like GPT-4 can be further improved at test time using our simple, standalone approach.

## 이 출처가 "추론 방식 선택"과 관련된 이유
Self-Refine은 한 모델이 generator + critic + refiner를 겸하는 반복 자기 개선 패턴이다. 추론 방식 선택에서 "한 번에 끝낼지 vs 피드백 루프를 돌릴지"라는 trade-off를 대표하며, 과추론(over-reasoning) 및 중단 시점 판단과도 직접 연결되는 출발점이다.
