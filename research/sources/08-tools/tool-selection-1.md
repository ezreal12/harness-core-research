---
url: https://arxiv.org/abs/2210.03629
title: ReAct: Synergizing Reasoning and Acting in Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: tool-selection
authors: Shunyu Yao, Jeffrey Zhao, Dian Yu, Nan Du, Izhak Shafran, Karthik Narasimhan, Yuan Cao
year: 2023
venue: ICLR 2023
---

# ReAct: Synergizing Reasoning and Acting in Language Models

While large language models (LLMs) have demonstrated impressive capabilities across tasks in language understanding and interactive decision making, their abilities for reasoning (e.g. chain-of-thought prompting) and acting (e.g. action plan generation) have primarily been studied as separate topics. In this paper, we explore the use of LLMs to generate both reasoning traces and task-specific actions in an interleaved manner, allowing for greater synergy between the two: reasoning traces help the model induce, track, and update action plans as well as handle exceptions, while actions allow it to interface with external sources, such as knowledge bases or environments, to gather additional information. We apply our approach, named ReAct, to a diverse set of language and decision making tasks and demonstrate its effectiveness over state-of-the-art baselines, as well as improved human interpretability and trustworthiness over methods without reasoning or acting components. Concretely, on question answering (HotpotQA) and fact verification (Fever), ReAct overcomes issues of hallucination and error propagation prevalent in chain-of-thought reasoning by interacting with a simple Wikipedia API, and generates human-like task-solving trajectories that are more interpretable than baselines without reasoning traces. On two interactive decision making benchmarks (ALFWorld and WebShop), ReAct outperforms imitation and reinforcement learning methods by an absolute success rate of 34% and 10% respectively, while being prompted with only one or two in-context examples. Project site with code: https://react-lm.github.io

v3 is the ICLR camera ready version.

Subjects: Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Machine Learning (cs.LG)

Submitted 6 Oct 2022 (v1), last revised 10 Mar 2023 (v3). arXiv:2210.03629. DOI: 10.48550/arXiv.2210.03629

## 이 출처가 "올바른 도구 선택"과 관련된 이유

ReAct는 Thought / Action / Observation을 인터리브하는 프롬프트 형식을 통해 "지금 이 단계에서 어떤 도구를 호출할 것인가"를 매 스텝 결정하게 만들었다. ALFWorld·WebShop·HotpotQA 실험에서 CoT-only, Act-only 베이스라인 대비 **행동을 동반한 추론이 도구 선택의 정확도를 끌어올림**을 보였다. 이후 등장한 거의 모든 tool selection 베이스라인이 비교 대상으로 삼는 표준 reference다.
