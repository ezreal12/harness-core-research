---
url: https://arxiv.org/abs/2303.11366
title: "Reflexion: Language Agents with Verbal Reinforcement Learning"
fetched_at: 2026-08-31
source_type: arxiv
relevance: replanning
authors: Noah Shinn, Federico Cassano, Edward Berman, Ashwin Gopinath, Karthik Narasimhan, Shunyu Yao
year: 2023
venue: NeurIPS 2023
---

# Reflexion: Language Agents with Verbal Reinforcement Learning

\[Submitted on 20 Mar 2023, last revised 10 Oct 2023 (v4)\]

**arXiv:2303.11366** (cs.AI)

**Authors:** Noah Shinn, Federico Cassano, Edward Berman, Ashwin Gopinath, Karthik Narasimhan, Shunyu Yao

## Abstract

Large language models (LLMs) have been increasingly used to interact with external environments (e.g., games, compilers, APIs) as goal-driven agents. However, it remains challenging for these language agents to quickly and efficiently learn from trial-and-error as traditional reinforcement learning methods require extensive training samples and expensive model fine-tuning. We propose Reflexion, a novel framework to reinforce language agents not by updating weights, but instead through linguistic feedback. Concretely, Reflexion agents verbally reflect on task feedback signals, then maintain their own reflective text in an episodic memory buffer to induce better decision-making in subsequent trials. Reflexion is flexible enough to incorporate various types (scalar values or free-form language) and sources (external or internally simulated) of feedback signals, and obtains significant improvements over a baseline agent across diverse tasks (sequential decision-making, coding, language reasoning). For example, Reflexion achieves a 91% pass@1 accuracy on the HumanEval coding benchmark, surpassing the previous state-of-the-art GPT-4 that achieves 80%.

## Subjects

Artificial Intelligence (cs.AI); Computation and Language (cs.CL); Machine Learning (cs.LG)

## 이 출처가 "상황 변화에 따른 재계획"과 관련된 이유

Reflexion은 실패 후 자연어 반성(reflection)을 에피소드 메모리에 저장해 다음 시도 때 계획을 다시 세우게 한다. HumanEval에서 pass@1을 80% → 91%로 끌어올린 것은 명시적인 "재계획 + 반성 메모리" 메커니즘 덕분이며, 재계획의 가장 인용되는 기반 연구다.
