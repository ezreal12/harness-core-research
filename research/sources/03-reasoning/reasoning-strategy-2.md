---
url: https://arxiv.org/abs/2305.10601
title: Tree of Thoughts: Deliberate Problem Solving with Large Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: reasoning-strategy
authors: Shunyu Yao, Dian Yu, Jeffrey Zhao, Izhak Shafran, Thomas L. Griffiths, Yuan Cao, Karthik Narasimhan
year: 2023
venue: NeurIPS 2023
---

# Tree of Thoughts: Deliberate Problem Solving with Large Language Models

[arXiv:2305.10601](https://arxiv.org/abs/2305.10601) (cs.CL)

Submitted on 17 May 2023 (v1), last revised 3 Dec 2023 (this version, v2). NeurIPS 2023 camera ready version.

## Abstract

Language models are increasingly being deployed for general problem solving across a wide range of tasks, but are still confined to token-level, left-to-right decision-making processes during inference. This means they can fall short in tasks that require exploration, strategic lookahead, or where initial decisions play a pivotal role. To surmount these challenges, we introduce a new framework for language model inference, Tree of Thoughts (ToT), which generalizes over the popular Chain of Thought approach to prompting language models, and enables exploration over coherent units of text (thoughts) that serve as intermediate steps toward problem solving. ToT allows LMs to perform deliberate decision making by considering multiple different reasoning paths and self-evaluating choices to decide the next course of action, as well as looking ahead or backtracking when necessary to make global choices. Our experiments show that ToT significantly enhances language models' problem-solving abilities on three novel tasks requiring non-trivial planning or search: Game of 24, Creative Writing, and Mini Crosswords. For instance, in Game of 24, while GPT-4 with chain-of-thought prompting only solved 4% of tasks, our method achieved a success rate of 74%. Code repo with all prompts: https://github.com/princeton-nlp/tree-of-thought-llm

## 이 출처가 "추론 방식 선택"과 관련된 이유
Tree of Thoughts(ToT)는 CoT의 단선적(left-to-right) 탐색을 트리 구조의 분기·평가·역추적으로 확장한 방식으로, "어떤 추론 구조로 사고할 것인가"라는 카테고리 03.01의 핵심 비교 대상이다. Game of 24에서 GPT-4 + CoT 4% vs ToT 74%의 차이는 추론 방식 선택이 정확도에 미치는 영향을 명확히 보여준다.
