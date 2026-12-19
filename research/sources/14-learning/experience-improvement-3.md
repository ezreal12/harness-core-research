---
url: https://arxiv.org/abs/2303.11366
title: Reflexion: Language Agents with Verbal Reinforcement Learning
fetched_at: 2026-08-31
source_type: arxiv
relevance: experience-improvement
authors: Noah Shinn, Federico Cassano, Edward Berman, Ashwin Gopinath, Karthik Narasimhan, Shunyu Yao
year: 2023
venue: arXiv preprint
---

# Reflexion: Language Agents with Verbal Reinforcement Learning

arXiv:2303.11366 (cs)

\[Submitted on 20 Mar 2023 (v1), last revised 10 Oct 2023 (this version, v4)\]

Authors: Noah Shinn, Federico Cassano, Edward Berman, Ashwin Gopinath, Karthik Narasimhan, Shunyu Yao

> Abstract:Large language models (LLMs) have been increasingly used to interact with external environments (e.g., games, compilers, APIs) as goal-driven agents. However, it remains challenging for these language agents to quickly and efficiently learn from trial-and-error as traditional reinforcement learning methods require extensive training samples and expensive model fine-tuning. We propose Reflexion, a novel framework to reinforce language agents not by updating weights, but instead through linguistic feedback. Concretely, Reflexion agents verbally reflect on task feedback signals, then maintain their own reflective text in an episodic memory buffer to induce better decision-making in subsequent trials. Reflexion is flexible enough to incorporate various types (scalar values or free-form language) and sources (external or internally simulated) of feedback signals, and obtains significant improvements over a baseline agent across diverse tasks (sequential decision-making, coding, language reasoning). For example, Reflexion achieves a 91% pass@1 accuracy on the HumanEval coding benchmark, surpassing the previous state-of-the-art GPT-4 that achieves 80%. We also conduct ablation and analysis studies using different feedback signals, feedback incorporation methods, and agent types, and provide insights into how they affect performance.

Subjects: Artificial Intelligence (cs.AI); Computation and Language (cs.CL); Machine Learning (cs.LG)

## 이 출처가 "실행 경험으로부터 개선"과 관련된 이유

Reflexion은 시도가 실패할 때마다 LLM이 **언어적으로 반성(reflection) 텍스트를 생성해 episodic memory buffer에 보관**하고, 다음 시도에서 이를 다시 떠올려 더 나은 결정을 내리도록 한다. weight를 갱신하지 않고도 HumanEval에서 91% pass@1을 달성한 사례는, 하네스가 "경험을 어떤 형태로 메모리에 남기고 다음에 어떻게 다시 쓰는가"를 설계할 때 거의 모든 후속 작업이 기준으로 삼는 출발점이다. 본 카테고리 14의 "실행 경험으로부터 개선"과 "실패 패턴의 축적" 두 주제 모두에서 대표 사례로 쓰인다.
