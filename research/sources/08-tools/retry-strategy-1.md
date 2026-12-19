---
url: https://arxiv.org/abs/2303.11366
title: Reflexion: Language Agents with Verbal Reinforcement Learning
fetched_at: 2026-08-31
source_type: arxiv
relevance: retry-strategy
authors: Noah Shinn, Federico Cassano, Edward Berman, Ashwin Gopinath, Karthik Narasimhan, Shunyu Yao
year: 2023
venue: NeurIPS 2023
---

# Reflexion: Language Agents with Verbal Reinforcement Learning

Large language models (LLMs) have been increasingly used to interact with external environments (e.g., games, compilers, APIs) as goal-driven agents. However, it remains challenging for these language agents to quickly and efficiently learn from trial-and-error as traditional reinforcement learning methods require extensive training samples and expensive model fine-tuning. We propose **Reflexion**, a novel framework to reinforce language agents not by updating weights, but instead through **linguistic feedback**. Concretely, Reflexion agents verbally reflect on task feedback signals, then maintain their own reflective text in an **episodic memory buffer** to induce better decision-making in subsequent trials.

Reflexion is flexible enough to incorporate various types (**scalar values or free-form language**) and sources (**external or internally simulated**) of feedback signals, and obtains significant improvements over a baseline agent across diverse tasks (sequential decision-making, coding, language reasoning). For example, Reflexion achieves a **91% pass@1 accuracy on the HumanEval coding benchmark, surpassing the previous state-of-the-art GPT-4 that achieves 80%**. We also conduct ablation and analysis studies using different feedback signals, feedback incorporation methods, and agent types, and provide insights into how they affect performance.

Comments: v4 contains a few additional experiments

Subjects: Artificial Intelligence (cs.AI); Computation and Language (cs.CL); Machine Learning (cs.LG)

Submitted 20 Mar 2023 (v1), last revised 10 Oct 2023 (v4). arXiv:2303.11366. DOI: 10.48550/arXiv.2303.11366

## 이 출처가 "실패 원인별 재시도 전략"과 관련된 이유

Reflexion은 **실패 후 "왜 실패했는지"를 자연어 반성으로 episodic memory에 누적하고 다음 시도에서 다른 액션을 선택**하는 명시적 retry 전략을 제시한다. Heuristic `h_t`는 **inefficient planning**("trajectories that take too long without success")과 **hallucination**("consecutive identical actions that lead to the same observation")을 구분해 실패 원인을 분류하고, 그에 따라 다른 반성 텍스트를 생성한다. 즉, **같은 retry라도 hallucination인지 inefficiency인지에 따라 다른 전략**을 쓴다는 점에서 "실패 원인별 재시도 전략"의 표준 사례다.
