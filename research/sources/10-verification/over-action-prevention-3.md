---
url: https://arxiv.org/abs/2210.03629
title: ReAct: Synergizing Reasoning and Acting in Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: over-action-prevention
authors: Shunyu Yao, Jeffrey Zhao, Dian Yu, Nan Du, Izhak Shafran, Karthik Narasimhan, Yuan Cao
year: 2022
venue: ICLR 2023 camera-ready
---

# ReAct: Synergizing Reasoning and Acting in Language Models

## Abstract

While large language models (LLMs) have demonstrated impressive capabilities across tasks in language understanding and interactive decision making, their abilities for reasoning (e.g. chain-of-thought prompting) and acting (e.g. action plan generation) have primarily been studied as separate topics. In this paper, we explore the use of LLMs to generate both reasoning traces and task-specific actions in an interleaved manner, allowing for greater synergy between the two: reasoning traces help the model induce, track, and update action plans as well as handle exceptions, while actions allow it to interface with external sources, such as knowledge bases or environments, to gather additional information. We apply our approach, named ReAct, to a diverse set of language and decision making tasks and demonstrate its effectiveness over state-of-the-art baselines, as well as improved human interpretability and trustworthiness over methods without reasoning or acting components. Concretely, on question answering (HotpotQA) and fact verification (Fever), ReAct overcomes issues of hallucination and error propagation prevalent in chain-of-thought reasoning by interacting with a simple Wikipedia API, and generates human-like task-solving trajectories that are more interpretable than baselines without reasoning traces. On two interactive decision making benchmarks (ALFWorld and WebShop), ReAct outperforms imitation and reinforcement learning methods by an absolute success rate of 34% and 10% respectively, while being prompted with only one or two in-context examples. Project site with code: https://react-lm.github.io

## Comments

v3 is the ICLR camera ready version with some typos fixed. Project site with code: https://react-lm.github.io

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Machine Learning (cs.LG)

## Submission History

- [v1] Thu, 6 Oct 2022 01:00:32 UTC (538 KB)
- [v2] Sun, 27 Nov 2022 22:55:54 UTC (538 KB)
- [v3] Fri, 10 Mar 2023 01:00:17 UTC (1,256 KB)

## DOI

https://doi.org/10.48550/arXiv.2210.03629

## 이 출처가 "완료 후 추가 행동 방지"와 관련된 이유
ReAct는 Thought / Action / Observation을 인터리브하며, 각 Thought 단계에서 모델이 다음 Action을 정당화하도록 강제한다. 이 패턴은 에이전트가 "왜 이 행동이 필요한가"를 명시적으로 추론하지 않으면 다음 행동을 발동하지 못하게 만들어, 불필요한 추가 행동(over-action)을 기본적으로 억제하는 표준 메커니즘이다. "Reason → Act" 패턴의 원형이며, 후속 Reflexion/Self-Refine 계열 자기수정 루프의 기본 골격을 제공한다.
