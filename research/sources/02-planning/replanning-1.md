---
url: https://arxiv.org/abs/2210.03629
title: "ReAct: Synergizing Reasoning and Acting in Language Models"
fetched_at: 2026-08-31
source_type: arxiv
relevance: replanning
authors: Shunyu Yao, Jeffrey Zhao, Dian Yu, Nan Du, Izhak Shafran, Karthik Narasimhan, Yuan Cao
year: 2022
venue: ICLR 2023
---

# ReAct: Synergizing Reasoning and Acting in Language Models

\[Submitted on 6 Oct 2022, last revised 10 Mar 2023 (v3)\]

**arXiv:2210.03629** (cs.CL)

**Authors:** Shunyu Yao, Jeffrey Zhao, Dian Yu, Nan Du, Izhak Shafran, Karthik Narasimhan, Yuan Cao

## Abstract

While large language models (LLMs) have demonstrated impressive capabilities across tasks in language understanding and interactive decision making, their abilities for reasoning (e.g. chain-of-thought prompting) and acting (e.g. action plan generation) have primarily been studied as separate topics. In this paper, we explore the use of LLMs to generate both reasoning traces and task-specific actions in an interleaved manner, allowing for greater synergy between the two: reasoning traces help the model induce, track, and update action plans as well as handle exceptions, while actions allow it to interface with external sources, such as knowledge bases or environments, to gather additional information. We apply our approach, named ReAct, to a diverse set of language and decision making tasks and demonstrate its effectiveness over state-of-the-art baselines, as well as improved human interpretability and trustworthiness over methods without reasoning or acting components. Concretely, on question answering (HotpotQA) and fact verification (Fever), ReAct overcomes issues of hallucination and error propagation prevalent in chain-of-thought reasoning by interacting with a simple Wikipedia API, and generates human-like task-solving trajectories that are more interpretable than baselines without reasoning traces. On two interactive decision making benchmarks (ALFWorld and WebShop), ReAct outperforms imitation and reinforcement learning methods by an absolute success rate of 34% and 10% respectively, while being prompted with only one or two in-context examples.

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Machine Learning (cs.LG)

## 이 출처가 "상황 변화에 따른 재계획"과 관련된 이유

ReAct의 핵심은 매 행동 후 환경 관찰(Observation)을 추론 트레이스에 다시 넣어 "다음 행동을 다시 사고"하게 하는 점이다. 환경이 바뀌거나 예외가 발생하면 다음 Thought 단계에서 자연스럽게 계획을 수정하므로, 한 사이클 단위로 재계획이 일어나는 대표 패턴이다.
