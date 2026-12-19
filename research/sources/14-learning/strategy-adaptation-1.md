---
url: https://arxiv.org/abs/2310.16427
title: PromptAgent: Strategic Planning with Language Models Enables Expert-level Prompt Optimization
fetched_at: 2026-08-31
source_type: arxiv
relevance: strategy-adaptation
authors: Xinyuan Wang, Chenxi Li, Zhen Wang, Fan Bai, Haotian Luo, Jiayou Zhang, Nebojsa Jojic, Eric P. Xing, Zhiting Hu
year: 2023
venue: arXiv preprint
---

# PromptAgent: Strategic Planning with Language Models Enables Expert-level Prompt Optimization

arXiv:2310.16427 (cs)

\[Submitted on 25 Oct 2023 (v1), last revised 7 Dec 2023 (this version, v2)\]

Authors: Xinyuan Wang, Chenxi Li, Zhen Wang, Fan Bai, Haotian Luo, Jiayou Zhang, Nebojsa Jojic, Eric P. Xing, Zhiting Hu

> Abstract:Highly effective, task-specific prompts are often heavily engineered by experts to integrate detailed instructions and domain insights based on a deep understanding of both instincts of large language models (LLMs) and the intricacies of the target task. However, automating the generation of such expert-level prompts remains elusive. Existing prompt optimization methods tend to overlook the depth of domain knowledge and struggle to efficiently explore the vast space of expert-level prompts. Addressing this, we present PromptAgent, an optimization method that autonomously crafts prompts equivalent in quality to those handcrafted by experts. At its core, PromptAgent views prompt optimization as a strategic planning problem and employs a principled planning algorithm, rooted in Monte Carlo tree search, to strategically navigate the expert-level prompt space. Inspired by human-like trial-and-error exploration, PromptAgent induces precise expert-level insights and in-depth instructions by reflecting on model errors and generating constructive error feedback. Such a novel framework allows the agent to iteratively examine intermediate prompts (states), refine them based on error feedbacks (actions), simulate future rewards, and search for high-reward paths leading to expert prompts. We apply PromptAgent to 12 tasks spanning three practical domains: BIG-Bench Hard (BBH), as well as domain-specific and general NLP tasks, showing it significantly outperforms strong Chain-of-Thought and recent prompt optimization baselines. Extensive analyses emphasize its capability to craft expert-level, detailed, and domain-insightful prompts with great efficiency and generalizability.

Subjects: Computation and Language (cs.CL)

## 이 출처가 "작업별 전략 적응"과 관련된 이유

PromptAgent는 **프롬프트 최적화를 Monte Carlo Tree Search(MCTS) 기반의 전략적 계획 문제**로 재해석해, 작업별로 최적의 지시(instruction) 경로를 탐색한다. 에이전트는 중간 프롬프트를 상태(state)로 보고 모델 에러를 반영(action)해 보상 최대 경로를 찾는다. 작업(task)마다 다른 "전략"을 자동으로 도출해 적용하는 구조라, 본 카테고리에서 "작업별 전략 적응"의 자동화 사례로 인용된다.
