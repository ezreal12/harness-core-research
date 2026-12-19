---
url: https://arxiv.org/abs/2307.13854
title: WebArena: A Realistic Web Environment for Building Autonomous Agents
fetched_at: 2026-08-31
source_type: arxiv
relevance: state-synchronization
authors: Shuyan Zhou, Frank F. Xu, Hao Zhu, Xuhui Zhou, Robert Lo, Abishek Sridhar, Xianyi Cheng, Tianyue Ou, Yonatan Bisk, Daniel Fried, Uri Alon, Graham Neubig
year: 2023
venue: arXiv (cs.AI) v4 2024
---

# WebArena: A Realistic Web Environment for Building Autonomous Agents

## Abstract

With advances in generative AI, there is now potential for autonomous agents to manage daily tasks via natural language commands. However, current agents are primarily created and tested in simplified synthetic environments, leading to a disconnect with real-world scenarios. In this paper, we build an environment for language-guided agents that is highly realistic and reproducible. Specifically, we focus on agents that perform tasks on the web, and create an environment with fully functional websites from four common domains: e-commerce, social forum discussions, collaborative software development, and content management. Our environment is enriched with tools (e.g., a map) and external knowledge bases (e.g., user manuals) to encourage human-like task-solving. Building upon our environment, we release a set of benchmark tasks focusing on evaluating the functional correctness of task completions. The tasks in our benchmark are diverse, long-horizon, and designed to emulate tasks that humans routinely perform on the internet. We experiment with several baseline agents, integrating recent techniques such as reasoning before acting. The results demonstrate that solving complex tasks is challenging: our best GPT-4-based agent only achieves an end-to-end task success rate of 14.41%, significantly lower than the human performance of 78.24%. These results highlight the need for further development of robust agents, that current state-of-the-art large language models are far from perfect performance in these real-life tasks, and that WebArena can be used to measure such progress.

## Submission

- arXiv ID: 2307.13854
- Submitted: 25 Jul 2023 (v1), last revised 16 Apr 2024 (v4)
- Subjects: Artificial Intelligence (cs.AI); Computation and Language (cs.CL); Machine Learning (cs.LG)
- 코드/데이터/환경 공개

## 이 출처가 "모델 인식과 실제 상태 동기화"와 관련된 이유

WebArena는 4개 실제 도메인(e-commerce, 포럼, 코드 협업, CMS)의 완전히 작동하는 웹사이트로 구성된 "환경"이며, GPT-4 베이스라인이 14.41%로 사람(78.24%)에 한참 못 미친다. 이 격차의 상당 부분은 "모델이 추측한 웹 상태 ≠ 실제 DOM/URL 상태"에서 발생한다 — 즉, LLM의 mental model과 실제 환경 상태 사이의 동기화 실패다. WebArena는 환경이 step마다 변하고, 모델의 추론과 실제 결과를 매번 reconcile해야 하는 설정으로, 카테고리 09.03의 표준 테스트베드 역할을 한다. 이후 VisualWebArena(2024), WebArena-Lite, WebArena-Hard 등 후속 벤치마크가 모두 이 동기화 실패에서 출발한다.