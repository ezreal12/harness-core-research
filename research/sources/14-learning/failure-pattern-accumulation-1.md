---
url: https://arxiv.org/abs/2303.11366
title: Reflexion: Language Agents with Verbal Reinforcement Learning
fetched_at: 2026-08-31
source_type: arxiv
relevance: failure-pattern-accumulation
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

## 이 출처가 "실패 패턴의 축적"과 관련된 이유

Reflexion의 핵심은 **실패한 시도를 다음 시도에서 회피하도록 돕는 자연어 반성(reflection)을 episodic memory buffer에 누적**하는 것이다. 실패마다 자유 형식 텍스트 한 단위를 더해 메모리에 누적하기 때문에, 사실상 가장 단순한 형태의 "실패 패턴 축적" 메커니즘이다. 후속 작업(ExpeL, GEPA 등)이 이를 더 정교한 패치/통찰 구조로 확장해 나가면서, Reflexion 자체가 본 주제의 baseline 사례로 자리잡고 있다.
