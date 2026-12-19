---
url: https://arxiv.org/abs/2310.02170
title: A Dynamic LLM-Powered Agent Network for Task-Oriented Agent Collaboration
fetched_at: 2026-08-31
source_type: arxiv
relevance: result-aggregation
authors: Zijun Liu, Yanzhe Zhang, Peng Li, Yang Liu, Diyi Yang
year: 2023
venue: COLM 2024 (arXiv last revised Nov 2024)
---

# A Dynamic LLM-Powered Agent Network for Task-Oriented Agent Collaboration

Recent studies show that collaborating multiple large language model (LLM) powered agents is a promising way for task solving. However, current approaches are constrained by using a fixed number of agents and static communication structures. In this work, we propose automatically selecting a team of agents from candidates to collaborate in a dynamic communication structure toward different tasks and domains. Specifically, we build a framework named Dynamic LLM-Powered Agent Network (DyLAN) for LLM-powered agent collaboration, operating a two-stage paradigm: (1) Team Optimization and (2) Task Solving. During the first stage, we utilize an agent selection algorithm, based on an unsupervised metric called Agent Importance Score, enabling the selection of best agents according to their contributions in a preliminary trial, oriented to the given task. Then, in the second stage, the selected agents collaborate dynamically according to the query. Empirically, we demonstrate that DyLAN outperforms strong baselines in code generation, decision-making, general reasoning, and arithmetic reasoning tasks with moderate computational cost. On specific subjects in MMLU, selecting a team of agents in the team optimization stage improves accuracy by up to 25.0% in DyLAN.

## 이 출처가 "결과 통합"과 관련된 이유
DyLAN은 1단계에서 선발된 에이전트들이 2단계에서 DAG(방향 비순환 그래프) 형태로 메시지를 주고받으며 결과를 점진적으로 통합한다. 즉 에이전트 결과를 그래프 구조에서 누적·병합하는 통합 전략을 명시적으로 구현하므로, 12.04 결과 통합에서 "동적 그래프 기반 점진적 결과 통합" 사례로 활용된다. MMLU 등에서 정확도를 최대 25.0%까지 끌어올리는 정량 효과를 보고한다.
