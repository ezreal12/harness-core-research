---
url: https://arxiv.org/abs/2205.10625
title: "Least-to-Most Prompting Enables Complex Reasoning in Large Language Models"
fetched_at: 2026-08-31
source_type: arxiv
relevance: problem-decomposition
authors: Denny Zhou, Nathanael Schärli, Le Hou, Jason Wei, Nathan Scales, Xuezhi Wang, Dale Schuurmans, Claire Cui, Olivier Bousquet, Quoc Le, Ed Chi
year: 2022
venue: ICLR 2023
---

# Least-to-Most Prompting Enables Complex Reasoning in Large Language Models

\[Submitted on 21 May 2022, last revised 16 Apr 2023 (v3)\]

**arXiv:2205.10625** (cs.AI)

**Authors:** Denny Zhou, Nathanael Schärli, Le Hou, Jason Wei, Nathan Scales, Xuezhi Wang, Dale Schuurmans, Claire Cui, Olivier Bousquet, Quoc Le, Ed Chi

## Abstract

Chain-of-thought prompting has demonstrated remarkable performance on various natural language reasoning tasks. However, it tends to perform poorly on tasks which requires solving problems harder than the exemplars shown in the prompts. To overcome this challenge of easy-to-hard generalization, we propose a novel prompting strategy, least-to-most prompting. The key idea in this strategy is to break down a complex problem into a series of simpler subproblems and then solve them in sequence. Solving each subproblem is facilitated by the answers to previously solved subproblems. Our experimental results on tasks related to symbolic manipulation, compositional generalization, and math reasoning reveal that least-to-most prompting is capable of generalizing to more difficult problems than those seen in the prompts. A notable finding is that when the GPT-3 code-davinci-002 model is used with least-to-most prompting, it can solve the compositional generalization benchmark SCAN in any split (including length split) with an accuracy of at least 99% using just 14 exemplars, compared to only 16% accuracy with chain-of-thought prompting. This is particularly noteworthy because neural-symbolic models in the literature that specialize in solving SCAN are trained on the entire training set containing over 15,000 examples.

## Subjects

Artificial Intelligence (cs.AI); Computation and Language (cs.CL)

## 이 출처가 "문제 분해 정확성"과 관련된 이유

Least-to-Most Prompting은 복잡한 문제를 점진적으로 더 쉬운 부분 문제들로 분해해 순차적으로 푸는 전략이다. 분해의 정확도가 쉬운→어려운 일반화 능력에 직결됨을 SCAN 같은 합성 일반화 벤치마크에서 실험적으로 입증한다.
