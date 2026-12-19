---
url: https://arxiv.org/abs/2310.04406
title: "Language Agent Tree Search Unifies Reasoning Acting and Planning in Language Models"
fetched_at: 2026-08-31
source_type: arxiv
relevance: long-horizon-consistency
authors: Andy Zhou, Kai Yan, Michal Shlapentokh-Rothman, Haohan Wang, Yu-Xiong Wang
year: 2023
venue: arXiv
---

# Language Agent Tree Search Unifies Reasoning Acting and Planning in Language Models

\[Submitted on 6 Oct 2023, last revised 6 Jun 2024 (v3)\]

**arXiv:2310.04406** (cs.AI)

**Authors:** Andy Zhou, Kai Yan, Michal Shlapentokh-Rothman, Haohan Wang, Yu-Xiong Wang

## Abstract

While language models (LMs) have shown potential across a range of decision-making tasks, their reliance on simple acting processes limits their broad deployment as autonomous agents. In this paper, we introduce Language Agent Tree Search (LATS) -- the first general framework that synergizes the capabilities of LMs in reasoning, acting, and planning. By leveraging the in-context learning ability of LMs, we integrate Monte Carlo Tree Search into LATS to enable LMs as agents, along with LM-powered value functions and self-reflections for proficient exploration and enhanced decision-making. A key feature of our approach is the incorporation of an environment for external feedback, which offers a more deliberate and adaptive problem-solving mechanism that surpasses the constraints of existing techniques. Our experimental evaluation across diverse domains, including programming, interactive question-answering (QA), web navigation, and math, validates the effectiveness and generality of LATS in decision-making while maintaining competitive or improved reasoning performance. Notably, LATS achieves state-of-the-art pass@1 accuracy (92.7%) for programming on HumanEval with GPT-4 and demonstrates gradient-free performance (average score of 75.9) comparable to gradient-based fine-tuning for web navigation on WebShop with GPT-3.5.

## Subjects

Artificial Intelligence (cs.AI); Computation and Language (cs.CL); Computer Vision and Pattern Recognition (cs.CV); Machine Learning (cs.LG)

## 이 출처가 "장기 작업의 일관성 유지"와 관련된 이유

LATS는 MCTS + LM 가치함수 + 자기 반성을 결합해 장기에 걸친 탐색 경로의 일관성을 유지한다. HumanEval 92.7% pass@1, WebShop 75.9점 등 다단계 환경에서 단일 행동 기반 에이전트보다 안정적인 장기 계획을 보여준다. 장기 작업의 일관성 유지 측면에서 핵심 평가 대상으로 자주 인용된다.
