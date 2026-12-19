---
url: https://arxiv.org/abs/2305.16291
title: Voyager: An Open-Ended Embodied Agent with Large Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: experience-improvement
authors: Guanzhi Wang, Yuqi Xie, Yunfan Jiang, Ajay Mandlekar, Chaowei Xiao, Yuke Zhu, Linxi Fan, Anima Anandkumar
year: 2023
venue: arXiv preprint
---

# Voyager: An Open-Ended Embodied Agent with Large Language Models

\[2305.16291\] Voyager: An Open-Ended Embodied Agent with Large Language Models

[Skip to main content](#content)

arXiv:2305.16291 (cs)

\[Submitted on 25 May 2023 (v1), last revised 19 Oct 2023 (this version, v2)\]

Authors: Guanzhi Wang, Yuqi Xie, Yunfan Jiang, Ajay Mandlekar, Chaowei Xiao, Yuke Zhu, Linxi Fan, Anima Anandkumar

View a PDF of the paper titled Voyager, by Guanzhi Wang and 7 other authors

> Abstract:We introduce Voyager, the first LLM-powered embodied lifelong learning agent in Minecraft that continuously explores the world, acquires diverse skills, and makes novel discoveries without human intervention. Voyager consists of three key components: 1) an automatic curriculum that maximizes exploration, 2) an ever-growing skill library of executable code for storing and retrieving complex behaviors, and 3) a new iterative prompting mechanism that incorporates environment feedback, execution errors, and self-verification for program improvement. Voyager interacts with GPT-4 via blackbox queries, which bypasses the need for model parameter fine-tuning. The skills developed by Voyager are temporally extended, interpretable, and compositional, which compounds the agent's abilities rapidly and alleviates catastrophic forgetting. Empirically, Voyager shows strong in-context lifelong learning capability and exhibits exceptional proficiency in playing Minecraft. It obtains 3.3x more unique items, travels 2.3x longer distances, and unlocks key tech tree milestones up to 15.3x faster than prior SOTA. Voyager is able to utilize the learned skill library in a new Minecraft world to solve novel tasks from scratch, while other techniques struggle to generalize. We open-source our full codebase and prompts at [this https URL](https://voyager.minedojo.org/).

Project website and open-source codebase: https://voyager.minedojo.org/

Subjects: Artificial Intelligence (cs.AI); Machine Learning (cs.LG)

## 이 출처가 "실행 경험으로부터 개선"과 관련된 이유

Voyager는 Minecraft라는 열린 환경에서 에이전트가 **실행 경험으로부터 점진적으로 학습**하는 대표 사례다. 핵심 기여인 ever-growing skill library(실행 가능한 코드 형태로 된 스킬 저장소)와 iterative prompting mechanism(환경 피드백·실행 오류·자체 검증을 활용한 프로그램 개선)은 경험을 자산으로 축적하고 이를 재사용해 신규 작업을 해결하는 구조를 보여준다. 하네스가 매번 깨끗한 컨텍스트에서 시작하는 대신 누적된 경험을 활용하도록 설계할 때 참고할 수 있는 명확한 reference implementation이다.
