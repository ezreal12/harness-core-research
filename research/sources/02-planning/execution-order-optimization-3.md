---
url: https://arxiv.org/abs/2305.10601
title: "Tree of Thoughts: Deliberate Problem Solving with Large Language Models"
fetched_at: 2026-08-31
source_type: arxiv
relevance: execution-order-optimization
authors: Shunyu Yao, Dian Yu, Jeffrey Zhao, Izhak Shafran, Thomas L. Griffiths, Yuan Cao, Karthik Narasimhan
year: 2023
venue: NeurIPS 2023
---

# Tree of Thoughts: Deliberate Problem Solving with Large Language Models

\[Submitted on 17 May 2023, last revised 3 Dec 2023 (v2)\]

**arXiv:2305.10601** (cs.CL)

**Authors:** Shunyu Yao, Dian Yu, Jeffrey Zhao, Izhak Shafran, Thomas L. Griffiths, Yuan Cao, Karthik Narasimhan

## Abstract

Language models are increasingly being deployed for general problem solving across a wide range of tasks, but are still confined to token-level, left-to-right decision-making processes during inference. This means they can fall short in tasks that require exploration, strategic lookahead, or where initial decisions play a pivotal role. To surmount these challenges, we introduce a new framework for language model inference, Tree of Thoughts (ToT), which generalizes over the popular Chain of Thought approach to prompting language models, and enables exploration over coherent units of text (thoughts) that serve as intermediate steps toward problem solving. ToT allows LMs to perform deliberate decision making by considering multiple different reasoning paths and self-evaluating choices to decide the next course of action, as well as looking ahead or backtracking when necessary to make global choices. Our experiments show that ToT significantly enhances language models' problem-solving abilities on three novel tasks requiring non-trivial planning or search: Game of 24, Creative Writing, and Mini Crosswords. For instance, in Game of 24, while GPT-4 with chain-of-thought prompting only solved 4% of tasks, our method achieved a success rate of 74%.

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Machine Learning (cs.LG)

## 이 출처가 "실행 순서 최적화"과 관련된 이유

ToT는 단위 사고(thought)를 트리 노드로 표현하고, BFS/DFS로 여러 경로를 동시에 탐색·평가·백트래킹한다. Game of 24에서 CoT 4% → 74%로 성공률을 끌어올린 것은 실행 순서를 단순 좌-우 토큰열이 아닌 트리 차원에서 탐색한 결과다.
