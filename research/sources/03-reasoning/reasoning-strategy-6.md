---
url: https://arxiv.org/abs/2210.03629
title: ReAct: Synergizing Reasoning and Acting in Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: reasoning-strategy
authors: Shunyu Yao, Jeffrey Zhao, Dian Yu, Nan Du, Izhak Shafran, Karthik Narasimhan, Yuan Cao
year: 2022
venue: ICLR 2023
---

# ReAct: Synergizing Reasoning and Acting in Language Models

[arXiv:2210.03629](https://arxiv.org/abs/2210.03629) (cs.CL)

Submitted on 6 Oct 2022 (v1), last revised 10 Mar 2023 (v3). ICLR camera ready. Project: https://react-lm.github.io

## Abstract

While large language models (LLMs) have demonstrated impressive capabilities across tasks in language understanding and interactive decision making, their abilities for reasoning (e.g. chain-of-thought prompting) and acting (e.g. action plan generation) have primarily been studied as separate topics. In this paper, we explore the use of LLMs to generate both reasoning traces and task-specific actions in an interleaved manner, allowing for greater synergy between the two: reasoning traces help the model induce, track, and update action plans as well as handle exceptions, while actions allow it to interface with external sources, such as knowledge bases or environments, to gather additional information. We apply our approach, named ReAct, to a diverse set of language and decision making tasks and demonstrate its effectiveness over state-of-the-art baselines, as well as improved human interpretability and trustworthiness over methods without reasoning or acting components. Concretely, on question answering (HotpotQA) and fact verification (Fever), ReAct overcomes issues of hallucination and error propagation prevalent in chain-of-thought reasoning by interacting with a simple Wikipedia API, and generates human-like task-solving trajectories that are more interpretable than baselines without reasoning traces. On two interactive decision making benchmarks (ALFWorld and WebShop), ReAct outperforms imitation and reinforcement learning methods by an absolute success rate of 34% and 10% respectively, while being prompted with only one or two in-context examples.

## 이 출처가 "추론 방식 선택"과 관련된 이유
ReAct는 "내부 추론 + 외부 도구/검색 호출"을 인터리브하는 패턴의 표준 baseline이다. 추론 방식 선택에서 "내부 CoT만 쓸지 vs 외부 도구/검색을 끼워넣을지"라는 03.03(주제 03) 분기점의 출발 자료이며, 이후 ReAct-style 에이전트의 adaptive stopping·multi-turn stopping 논의(s20)와 직접 연결된다.
