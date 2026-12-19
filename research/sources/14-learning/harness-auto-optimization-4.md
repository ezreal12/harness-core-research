---
url: https://arxiv.org/abs/2310.02304
title: Self-Taught Optimizer (STOP): Recursively Self-Improving Code Generation
fetched_at: 2026-08-31
source_type: arxiv
relevance: harness-auto-optimization
authors: Eric Zelikman, Eliana Lorch, Lester Mackey, Adam Tauman Kalai
year: 2023
venue: COLM 2024
---

# Self-Taught Optimizer (STOP): Recursively Self-Improving Code Generation

arXiv:2310.02304 (cs)

\[Submitted on 3 Oct 2023 (v1), last revised 16 Aug 2024 (this version, v3)\]

Published as a conference paper at COLM 2024

Authors: Eric Zelikman, Eliana Lorch, Lester Mackey, Adam Tauman Kalai

> Abstract:Several recent advances in AI systems solve problems by providing a "scaffolding" program that structures multiple calls to language models (LMs) to generate better outputs. A scaffolding program is written in a programming language such as Python. In this work, we use a language-model-infused scaffolding program to improve itself. We start with a seed "improver" that improves an input program according to a given utility function by querying an LM several times and returning the best solution. We then run this seed improver to improve itself. Across a small set of downstream tasks, the resulting improved improver generates programs with significantly better performance than its seed improver. A variety of self-improvement strategies are proposed by the language model, including beam search, genetic algorithms, and simulated annealing. Since the language models themselves are not altered, this is not full recursive self-improvement. Nonetheless, it demonstrates that a modern language model, GPT-4 in our experiments, is capable of writing code that can call itself to improve itself. We consider concerns around the development of self-improving technologies and evaluate the frequency with which the generated code bypasses a sandbox.

Subjects: Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Machine Learning (cs.LG); Machine Learning (stat.ML)

## 이 출처가 "하네스 구성 자동 최적화"과 관련된 이유

STOP는 **scaffolding program을 seed improver가 개선하고, 그 개선된 improver가 다시 자기 자신을 개선**하는 재귀적 자기개선 시연이다. 모델 가중치를 바꾸지 않은 채로 코드(즉 하네스)만 점점 더 나은 optimizer로 변형해 나가는 구조로, 하네스 구성을 자동으로 더 나은 구성으로 진화시키는 첫 사례 중 하나다. beam search·유전 알고리즘·simulated annealing 같은 전략이 모델이 스스로 제안되는 점도 중요하다.
