---
url: https://arxiv.org/abs/2305.14992
title: "Reasoning with Language Model is Planning with World Model"
fetched_at: 2026-08-31
source_type: arxiv
relevance: execution-order-optimization
authors: Shibo Hao, Yi Gu, Haodi Ma, Joshua Jiahua Hong, Zhen Wang, Daisy Zhe Wang, Zhiting Hu
year: 2023
venue: EMNLP 2023
---

# Reasoning with Language Model is Planning with World Model

\[Submitted on 24 May 2023, last revised 23 Oct 2023 (v2)\]

**arXiv:2305.14992** (cs.CL)

**Authors:** Shibo Hao, Yi Gu, Haodi Ma, Joshua Jiahua Hong, Zhen Wang, Daisy Zhe Wang, Zhiting Hu

## Abstract

Large language models (LLMs) have shown remarkable reasoning capabilities, especially when prompted to generate intermediate reasoning steps (e.g., Chain-of-Thought, CoT). However, LLMs can still struggle with problems that are easy for humans, such as generating action plans for executing tasks in a given environment, or performing complex math, logical, and commonsense reasoning. The deficiency stems from the key fact that LLMs lack an internal world model to predict the world state (e.g., environment status, intermediate variable values) and simulate long-term outcomes of actions. This prevents LLMs from performing deliberate planning akin to human brains, which involves exploring alternative reasoning paths, anticipating future states and rewards, and iteratively refining existing reasoning steps. To overcome the limitations, we propose a new LLM reasoning framework, Reasoning via Planning (RAP). RAP repurposes the LLM as both a world model and a reasoning agent, and incorporates a principled planning algorithm (based on Monto Carlo Tree Search) for strategic exploration in the vast reasoning space. During reasoning, the LLM (as agent) incrementally builds a reasoning tree under the guidance of the LLM (as world model) and task-specific rewards, and obtains a high-reward reasoning path efficiently with a proper balance between exploration vs. exploitation. We apply RAP to a variety of challenging reasoning problems including plan generation, math reasoning, and logical inference. Empirical results on these tasks demonstrate the superiority of RAP over various strong baselines, including CoT and least-to-most prompting with self-consistency. RAP on LLAMA-33B surpasses CoT on GPT-4 with 33% relative improvement in a plan generation setting.

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Machine Learning (cs.LG)

## 이 출처가 "실행 순서 최적화"과 관련된 이유

RAP는 LLM을 월드 모델과 추론 에이전트로 동시에 사용하고, Monte Carlo Tree Search로 추론 경로를 탐색한다. 다수의 후보 실행 순서를 시뮬레이션 후 보상이 높은 경로를 선택하므로, 실행 순서를 체계적으로 탐색·최적화하는 대표 기법이다.
