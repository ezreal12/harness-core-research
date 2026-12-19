---
url: https://arxiv.org/abs/2310.02170
title: A Dynamic LLM-Powered Agent Network for Task-Oriented Agent Collaboration
fetched_at: 2026-08-31
source_type: arxiv
relevance: agent-selection
authors: Zijun Liu, Yanzhe Zhang, Peng Li, Yang Liu, Diyi Yang
year: 2023
venue: COLM 2024 (arXiv last revised Nov 2024)
---

# A Dynamic LLM-Powered Agent Network for Task-Oriented Agent Collaboration

Recent studies show that collaborating multiple large language model (LLM) powered agents is a promising way for task solving. However, current approaches are constrained by using a fixed number of agents and static communication structures. In this work, we propose automatically selecting a team of agents from candidates to collaborate in a dynamic communication structure toward different tasks and domains. Specifically, we build a framework named Dynamic LLM-Powered Agent Network (DyLAN) for LLM-powered agent collaboration, operating a two-stage paradigm: (1) Team Optimization and (2) Task Solving. During the first stage, we utilize an agent selection algorithm, based on an unsupervised metric called Agent Importance Score, enabling the selection of best agents according to their contributions in a preliminary trial, oriented to the given task. Then, in the second stage, the selected agents collaborate dynamically according to the query. Empirically, we demonstrate that DyLAN outperforms strong baselines in code generation, decision-making, general reasoning, and arithmetic reasoning tasks with moderate computational cost. On specific subjects in MMLU, selecting a team of agents in the team optimization stage improves accuracy by up to 25.0% in DyLAN.

## 이 출처가 "에이전트 선택"과 관련된 이유
DyLAN은 후보 에이전트 풀에서 "Agent Importance Score"라는 비지도 지표로 사전 1회 시험을 돌려 각 에이전트의 기여도를 측정하고, 그 점수 기반으로 실제 작업에 사용할 팀을 자동으로 선발한다. 12.02 에이전트 선택에서 "작업별 동적 팀 선발(dynamic team selection)" 알고리즘의 핵심 사례이며, 후속 라우팅/라우터 연구가 인용하는 기본 baseline이다.
