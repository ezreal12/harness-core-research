---
url: https://arxiv.org/abs/2305.17390
title: "SwiftSage: A Generative Agent with Fast and Slow Thinking for Complex Interactive Tasks"
fetched_at: 2026-08-31
source_type: arxiv
relevance: replanning
authors: Bill Yuchen Lin, Yicheng Fu, Karina Yang, Faeze Brahman, Shiyu Huang, Chandra Bhagavatula, Prithviraj Ammanabrolu, Yejin Choi, Xiang Ren
year: 2023
venue: NeurIPS 2023 (spotlight)
---

# SwiftSage: A Generative Agent with Fast and Slow Thinking for Complex Interactive Tasks

\[Submitted on 27 May 2023, last revised 6 Dec 2023 (v2)\]

**arXiv:2305.17390** (cs.CL)

**Authors:** Bill Yuchen Lin, Yicheng Fu, Karina Yang, Faeze Brahman, Shiyu Huang, Chandra Bhagavatula, Prithviraj Ammanabrolu, Yejin Choi, Xiang Ren

## Abstract

We introduce SwiftSage, a novel agent framework inspired by the dual-process theory of human cognition, designed to excel in action planning for complex interactive reasoning tasks. SwiftSage integrates the strengths of behavior cloning and prompting large language models (LLMs) to enhance task completion performance. The framework comprises two primary modules: the Swift module, representing fast and intuitive thinking, and the Sage module, emulating deliberate thought processes. The Swift module is a small encoder-decoder LM fine-tuned on the oracle agent's action trajectories, while the Sage module employs LLMs such as GPT-4 for subgoal planning and grounding. We develop a heuristic method to harmoniously integrate the two modules, resulting in a more efficient and robust problem-solving process. In 30 tasks from the ScienceWorld benchmark, SwiftSage significantly outperforms other methods such as SayCan, ReAct, and Reflexion, demonstrating its effectiveness in solving complex interactive tasks.

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Machine Learning (cs.LG); Multiagent Systems (cs.MA); Robotics (cs.RO)

## 이 출처가 "상황 변화에 따른 재계획"과 관련된 이유

SwiftSage는 빠른 직관(Swift, 소형 모델)과 신중한 계획(Sage, GPT-4) 모듈을 휴리스틱으로 통합한다. 평소에는 빠른 모듈로 행동하다가 실패나 복잡한 상황에서 Sage 모듈이 발동해 재계획을 트리거한다. ScienceWorld 30개 작업에서 SayCan·ReAct·Reflexion보다 큰 폭으로 우수했다.
