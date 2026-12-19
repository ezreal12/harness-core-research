---
url: https://arxiv.org/abs/2305.16291
title: Voyager: An Open-Ended Embodied Agent with Large Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: strategy-adaptation
authors: Guanzhi Wang, Yuqi Xie, Yunfan Jiang, Ajay Mandlekar, Chaowei Xiao, Yuke Zhu, Linxi Fan, Anima Anandkumar
year: 2023
venue: arXiv preprint
---

# Voyager: An Open-Ended Embodied Agent with Large Language Models

arXiv:2305.16291 (cs)

\[Submitted on 25 May 2023 (v1), last revised 19 Oct 2023 (this version, v2)\]

Authors: Guanzhi Wang, Yuqi Xie, Yunfan Jiang, Ajay Mandlekar, Chaowei Xiao, Yuke Zhu, Linxi Fan, Anima Anandkumar

> Abstract:We introduce Voyager, the first LLM-powered embodied lifelong learning agent in Minecraft that continuously explores the world, acquires diverse skills, and makes novel discoveries without human intervention. Voyager consists of three key components: 1) an automatic curriculum that maximizes exploration, 2) an ever-growing skill library of executable code for storing and retrieving complex behaviors, and 3) a new iterative prompting mechanism that incorporates environment feedback, execution errors, and self-verification for program improvement. Voyager interacts with GPT-4 via blackbox queries, which bypasses the need for model parameter fine-tuning. The skills developed by Voyager are temporally extended, interpretable, and compositional, which compounds the agent's abilities rapidly and alleviates catastrophic forgetting. Empirically, Voyager shows strong in-context lifelong learning capability and exhibits exceptional proficiency in playing Minecraft. It obtains 3.3x more unique items, travels 2.3x longer distances, and unlocks key tech tree milestones up to 15.3x faster than prior SOTA. Voyager is able to utilize the learned skill library in a new Minecraft world to solve novel tasks from scratch, while other techniques struggle to generalize. We open-source our full codebase and prompts at [this https URL](https://voyager.minedojo.org/).

## 이 출처가 "작업별 전략 적응"과 관련된 이유

Voyager의 automatic curriculum은 **현재 상태에서 다음에 도전할 만한 최적 과제를 GPT-4가 스스로 제안**하도록 설계되어 있어, 열린 환경에서 작업 난이도와 분포가 계속 변한다. 매 단계에서 환경 변화에 맞춰 어떤 skill을 사용할지 결정하는 skill library retrieval과 결합되기 때문에, 작업별로 어떤 전략(스킬 조합·순서)을 쓸지가 자연스럽게 적응해 간다. 학습한 스킬을 새 월드에 처음부터 적용해 과제를 해결하는 능력은 작업별 전략 전이의 사례로도 해석된다.
