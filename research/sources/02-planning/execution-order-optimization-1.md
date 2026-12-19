---
url: https://arxiv.org/abs/2305.16291
title: "Voyager: An Open-Ended Embodied Agent with Large Language Models"
fetched_at: 2026-08-31
source_type: arxiv
relevance: execution-order-optimization
authors: Guanzhi Wang, Yuqi Xie, Yunfan Jiang, Ajay Mandlekar, Chaowei Xiao, Yuke Zhu, Linxi Fan, Anima Anandkumar
year: 2023
venue: arXiv
---

# Voyager: An Open-Ended Embodied Agent with Large Language Models

\[Submitted on 25 May 2023, last revised 19 Oct 2023 (v2)\]

**arXiv:2305.16291** (cs.AI)

**Authors:** Guanzhi Wang, Yuqi Xie, Yunfan Jiang, Ajay Mandlekar, Chaowei Xiao, Yuke Zhu, Linxi Fan, Anima Anandkumar

## Abstract

We introduce Voyager, the first LLM-powered embodied lifelong learning agent in Minecraft that continuously explores the world, acquires diverse skills, and makes novel discoveries without human intervention. Voyager consists of three key components: 1) an automatic curriculum that maximizes exploration, 2) an ever-growing skill library of executable code for storing and retrieving complex behaviors, and 3) a new iterative prompting mechanism that incorporates environment feedback, execution errors, and self-verification for program improvement. Voyager interacts with GPT-4 via blackbox queries, which bypasses the need for model parameter fine-tuning. The skills developed by Voyager are temporally extended, interpretable, and compositional, which compounds the agent's abilities rapidly and alleviates catastrophic forgetting. Empirically, Voyager shows strong in-context lifelong learning capability and exhibits exceptional proficiency in playing Minecraft. It obtains 3.3x more unique items, travels 2.3x longer distances, and unlocks key tech tree milestones up to 15.3x faster than prior SOTA. Voyager is able to utilize the learned skill library in a new Minecraft world to solve novel tasks from scratch, while other techniques struggle to generalize.

## Subjects

Artificial Intelligence (cs.AI); Machine Learning (cs.LG)

## 이 출처가 "실행 순서 최적화"과 관련된 이유

Voyager의 "자동 커리큘럼"은 진행 상황에 맞춰 다음에 배울 과제를 자동 정렬하고, "스킬 라이브러리"는 이미 습득한 코드를 인덱싱해 재사용한다. 이는 작업의 실행 순서를 난이도·의존성에 따라 동적으로 정렬하는 메커니즘이며, 장기 작업에서 핵심 마일스톤 도달 속도를 15.3배까지 끌어올렸다.
