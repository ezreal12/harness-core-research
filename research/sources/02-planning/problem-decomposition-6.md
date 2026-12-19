---
url: https://arxiv.org/abs/2210.03629
title: "ReAct: Synergizing Reasoning and Acting in Language Models"
fetched_at: 2026-08-31
source_type: arxiv
relevance: problem-decomposition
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

## 이 출처가 "문제 분해 정확성"과 관련된 이유

ReAct는 "생각(Reason)"과 "행동(Act)"을 인터리브해 생성함으로써 작업 분해와 실행을 동일 트레이스에서 통합한다. 단순 CoT가 갖는 환각·오류 전파 문제를 외부 정보 획득으로 보정하며, ALFWorld·WebShop에서 큰 폭의 성공률 향상을 보고한다. 분해와 도구 호출을 한 사이클에 묶는 패턴의 원형이다.
