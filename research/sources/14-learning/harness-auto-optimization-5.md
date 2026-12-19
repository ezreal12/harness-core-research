---
url: https://arxiv.org/abs/2410.10762
title: AFlow: Automating Agentic Workflow Generation
fetched_at: 2026-08-31
source_type: arxiv
relevance: harness-auto-optimization
authors: Jiayi Zhang, Jinyu Xiang, Zhaoyang Yu, Fengwei Teng, Xionghui Chen, Jiaqi Chen, Mingchen Zhuge, Xin Cheng, Sirui Hong, Jinlin Wang, Bingnan Zheng, Bang Liu, Yuyu Luo, Chenglin Wu
year: 2024
venue: arXiv preprint
---

# AFlow: Automating Agentic Workflow Generation

arXiv:2410.10762 (cs)

\[Submitted on 14 Oct 2024 (v1), last revised 15 Apr 2025 (this version, v4)\]

Authors: Jiayi Zhang, Jinyu Xiang, Zhaoyang Yu, Fengwei Teng, Xionghui Chen, Jiaqi Chen, Mingchen Zhuge, Xin Cheng, Sirui Hong, Jinlin Wang, Bingnan Zheng, Bang Liu, Yuyu Luo, Chenglin Wu

> Abstract:Large language models (LLMs) have demonstrated remarkable potential in solving complex tasks across diverse domains, typically by employing agentic workflows that follow detailed instructions and operational sequences. However, constructing these workflows requires significant human effort, limiting scalability and generalizability. Recent research has sought to automate the generation and optimization of these workflows, but existing methods still rely on initial manual setup and fall short of achieving fully automated and effective workflow generation. To address this challenge, we reformulate workflow optimization as a search problem over code-represented workflows, where LLM-invoking nodes are connected by edges. We introduce AFlow, an automated framework that efficiently explores this space using Monte Carlo Tree Search, iteratively refining workflows through code modification, tree-structured experience, and execution feedback. Empirical evaluations across six benchmark datasets demonstrate AFlow's efficacy, yielding a 5.7% average improvement over state-of-the-art baselines. Furthermore, AFlow enables smaller models to outperform GPT-4o on specific tasks at 4.55% of its inference cost in dollars. The code is available at [this https URL](https://github.com/FoundationAgents/AFlow).

Subjects: Artificial Intelligence (cs.AI); Computation and Language (cs.CL); Machine Learning (cs.LG); Software Engineering (cs.SE)

## 이 출처가 "하네스 구성 자동 최적화"과 관련된 이유

AFlow는 **에이전틱 워크플로우 자체를 코드로 표현하고 Monte Carlo Tree Search로 자동 탐색**한다. 6개 벤치마크에서 평균 5.7% 개선, 일부 작업에서는 작은 모델이 GPT-4o의 4.55% 비용으로 GPT-4o를 능가하는 결과를 보인다. ADAS가 "에이전트 정의를 코드로" 주장한 직후 그 방향을 워크플로우에 구체화한 사례로, 하네스 구조(노드·엣지) 자체를 데이터 기반으로 자동 최적화하는 최신 reference다.
