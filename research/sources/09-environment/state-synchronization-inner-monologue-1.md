---
url: https://arxiv.org/abs/2207.05608
title: Inner Monologue: Embodied Reasoning through Planning with Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: state-synchronization
authors: Wenlong Huang, Fei Xia, Ted Xiao, Harris Chan, Jacky Liang, Pete Florence, Andy Zeng, Jonathan Tompson, Igor Mordatch, Yevgen Chebotar, Pierre Sermanet, Noah Brown, Tomas Jackson, Linda Luu, Sergey Levine, Karol Hausman, Brian Ichter
year: 2022
venue: arXiv (cs.RO)
---

# Inner Monologue: Embodied Reasoning through Planning with Language Models

## Abstract

Recent works have shown how the reasoning capabilities of Large Language Models (LLMs) can be applied to domains beyond natural language processing, such as planning and interaction for robots. These embodied problems require an agent to understand many semantic aspects of the world: the repertoire of skills available, how these skills influence the world, and how changes to the world map back to the language. LLMs planning in embodied environments need to consider not just what skills to do, but also how and when to do them - answers that change over time in response to the agent's own choices. In this work, we investigate to what extent LLMs used in such embodied contexts can reason over sources of feedback provided through natural language, without any additional training. We propose that by leveraging environment feedback, LLMs are able to form an inner monologue that allows them to more richly process and plan in robotic control scenarios. We investigate a variety of sources of feedback, such as success detection, scene description, and human interaction. We find that closed-loop language feedback significantly improves high-level instruction completion on three domains, including simulated and real table top rearrangement tasks and long-horizon mobile manipulation tasks in a kitchen environment in the real world.

## Submission

- arXiv ID: 2207.05608
- Submitted: 12 Jul 2022
- Subjects: Robotics (cs.RO); Artificial Intelligence (cs.AI); Computation and Language (cs.CL); Computer Vision and Pattern Recognition (cs.CV); Machine Learning (cs.LG)

## 이 출처가 "모델 인식과 실제 상태 동기화"와 관련된 이유

Inner Monologue은 "환경 피드백(success detection, scene description, human interaction)"을 통해 LLM의 mental model을 실제 환경 상태와 계속 reconcile하는 closed-loop 구조를 제안한다. 모델이 자신의 계획을 "내면의 독백"으로 다시 정리하면서 매 step마다 실제 환경 변화와 동기화하도록 만드는 기법이며, 이후 ReAct(2022), Reflexion(2023), Voyager(2023), Auto-GUI(2023), ShowUI(2024) 등 거의 모든 환경 동기화 기법의 출발점이다. 카테고리 09.03 "모델 인식과 실제 상태 동기화"의 가장 직접적인 reference paradigm을 제공한다.