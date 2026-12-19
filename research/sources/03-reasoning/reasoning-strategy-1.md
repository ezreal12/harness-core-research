---
url: https://arxiv.org/abs/2201.11903
title: Chain-of-Thought Prompting Elicits Reasoning in Large Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: reasoning-strategy
authors: Jason Wei, Xuezhi Wang, Dale Schuurmans, Maarten Bosma, Brian Ichter, Fei Xia, Ed Chi, Quoc Le, Denny Zhou
year: 2022
venue: NeurIPS 2022 / arXiv preprint
---

# Chain-of-Thought Prompting Elicits Reasoning in Large Language Models

[arXiv:2201.11903](https://arxiv.org/abs/2201.11903) (cs.CL)

Submitted on 28 Jan 2022 (v1), last revised 10 Jan 2023 (this version, v6).

## Abstract

We explore how generating a chain of thought — a series of intermediate reasoning steps — significantly improves the ability of large language models to perform complex reasoning. In particular, we show how such reasoning abilities emerge naturally in sufficiently large language models via a simple method called chain of thought prompting, where a few chain of thought demonstrations are provided as exemplars in prompting. Experiments on three large language models show that chain of thought prompting improves performance on a range of arithmetic, commonsense, and symbolic reasoning tasks. The empirical gains can be striking. For instance, prompting a 540B-parameter language model with just eight chain of thought exemplars achieves state of the art accuracy on the GSM8K benchmark of math word problems, surpassing even finetuned GPT-3 with a verifier.

## Submission history
- v1: 28 Jan 2022
- v6: 10 Jan 2023

## 이 출처가 "추론 방식 선택"과 관련된 이유
Chain-of-Thought(CoT)는 현대 LLM의 명시적 단계별 추론 패러다임의 출발점이며, 이후 등장한 Tree-of-Thought, Graph-of-Thought, Self-Consistency, Self-Refine, o1-style reasoning 등 모든 추론 방식 선택 비교의 기준선(baseline)이 된다. 본 카테고리에서는 "CoT vs 다른 추론 방식"을 비교하는 출발 자료로 사용된다.
