---
url: https://arxiv.org/abs/2407.01476
title: Tree Search for Language Model Agents
fetched_at: 2026-08-31
source_type: arxiv
relevance: state-awareness
authors: Jing Yu Koh, Stephen McAleer, Daniel Fried, Ruslan Salakhutdinov
year: 2024
venue: arXiv (cs.AI)
---

# Tree Search for Language Model Agents

## Abstract

Autonomous agents powered by language models (LMs) have demonstrated promise in their ability to perform decision-making tasks such as web automation. However, a key limitation remains: LMs, primarily optimized for natural language understanding and generation, struggle with multi-step reasoning, planning, and using environmental feedback when attempting to solve realistic computer tasks. Towards addressing this, we propose an inference-time search algorithm for LM agents to explicitly perform exploration and multi-step planning in interactive web environments. Our approach is a form of best-first tree search that operates within the actual environment space, and is complementary with most existing state-of-the-art agents. It is the first tree search algorithm for LM agents that shows effectiveness on realistic web tasks. On the challenging VisualWebArena benchmark, applying our search algorithm on top of a GPT-4o agent yields a 39.7% relative increase in success rate compared to the same baseline without search, setting a state-of-the-art success rate of 26.4%. On WebArena, search also yields a 28.0% relative improvement over a baseline agent, setting a competitive success rate of 19.2%. Our experiments highlight the effectiveness of search for web agents, and we demonstrate that performance scales with increased test-time compute. We conduct a thorough analysis of our results to highlight improvements from search, limitations, and promising directions for future work.

## Submission

- arXiv ID: 2407.01476
- Submitted: 1 Jul 2024 (v1), last revised 8 Feb 2026 (v4)
- Subjects: Artificial Intelligence (cs.AI); Computation and Language (cs.CL); Machine Learning (cs.LG)
- Models and code 공개

## 이 출처가 "실제 상태 인식"과 관련된 이유

이 논문은 "환경을 명시적으로 탐색"하는 best-first 트리 탐색이 LM 에이전트의 실제 환경 인식 정확도를 끌어올린다는 점을 정량화한다. VisualWebArena에서 GPT-4o + 트리 탐색은 baseline 대비 39.7% 상대 향상을 보였고, "환경 상태를 더 자주 읽고, 잘못 읽었을 때 되돌려 다시 읽는" 패턴이 정확도 향상으로 직결된다. 이는 "환경 인식 정확도가 test-time compute에 어떻게 스케일하는가"라는 카테고리 09.01의 중요한 변수(시간 비용 vs 정확도 트레이드오프)를 다룬다.