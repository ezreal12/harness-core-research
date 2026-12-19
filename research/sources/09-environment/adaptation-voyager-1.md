---
url: https://arxiv.org/abs/2305.16291
title: Voyager: An Open-Ended Embodied Agent with Large Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: adaptation
authors: Guanzhi Wang, Yuqi Xie, Yunfan Jiang, Ajay Mandlekar, Chaowei Xiao, Yuke Zhu, Linxi Fan, Anima Anandkumar
year: 2023
venue: arXiv (cs.AI), NeurIPS-style follow-up
---

# Voyager: An Open-Ended Embodied Agent with Large Language Models

## Abstract

We introduce Voyager, the first LLM-powered embodied lifelong learning agent in Minecraft that continuously explores the world, acquires diverse skills, and makes novel discoveries without human intervention. Voyager consists of three key components: 1) an automatic curriculum that maximizes exploration, 2) an ever-growing skill library of executable code for storing and retrieving complex behaviors, and 3) a new iterative prompting mechanism that incorporates environment feedback, execution errors, and self-verification for program improvement. Voyager interacts with GPT-4 via blackbox queries, which bypasses the need for model parameter fine-tuning. The skills developed by Voyager are temporally extended, interpretable, and compositional, which compounds the agent's abilities rapidly and alleviates catastrophic forgetting. Empirically, Voyager shows strong in-context lifelong learning capability and exhibits exceptional proficiency in playing Minecraft. It obtains 3.3x more unique items, travels 2.3x longer distances, and unlocks key tech tree milestones up to 15.3x faster than prior SOTA. Voyager is able to utilize the learned skill library in a new Minecraft world to solve novel tasks from scratch, while other techniques struggle to generalize.

## Submission

- arXiv ID: 2305.16291
- Submitted: 25 May 2023 (v1), last revised 19 Oct 2023 (v2)
- Subjects: Artificial Intelligence (cs.AI); Machine Learning (cs.LG)
- 코드/프롬프트 공개

## 이 출처가 "외부 변화에 대한 적응"과 관련된 이유

Voyager는 환경이 계속 변하는 Minecraft에서 "automatic curriculum + skill library + iterative prompting"으로 적응하는 LLM 에이전트의 대표 사례다. 새로운 월드, 새로운 자원, 새로운 적대 상황이 등장할 때마다 환경 피드백(실행 에러, self-verification)을 활용해 skill library를 점진적으로 업데이트한다. 3.3× unique item, 2.3× distance, 15.3× tech tree milestone 가속은 환경 변화에 대한 적응이 누적될수록 점점 더 큰 효율 차이로 이어짐을 보여준다. 카테고리 09.04 "외부 변화에 대한 적응"의 출발점이며, "skill library"는 환경 적응 결과를 캐싱하는 메커니즘 자체의 reference다.