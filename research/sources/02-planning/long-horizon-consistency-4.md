---
url: https://arxiv.org/abs/2304.03442
title: "Generative Agents: Interactive Simulacra of Human Behavior"
fetched_at: 2026-08-31
source_type: arxiv
relevance: long-horizon-consistency
authors: Joon Sung Park, Joseph C. O'Brien, Carrie J. Cai, Meredith Ringel Morris, Percy Liang, Michael S. Bernstein
year: 2023
venue: UIST 2023
---

# Generative Agents: Interactive Simulacra of Human Behavior

\[Submitted on 7 Apr 2023, last revised 6 Aug 2023 (v2)\]

**arXiv:2304.03442** (cs.HC)

**Authors:** Joon Sung Park, Joseph C. O'Brien, Carrie J. Cai, Meredith Ringel Morris, Percy Liang, Michael S. Bernstein

## Abstract

Believable proxies of human behavior can empower interactive applications ranging from immersive environments to rehearsal spaces for interpersonal communication to prototyping tools. In this paper, we introduce generative agents--computational software agents that simulate believable human behavior. Generative agents wake up, cook breakfast, and head to work; artists paint, while authors write; they form opinions, notice each other, and initiate conversations; they remember and reflect on days past as they plan the next day. To enable generative agents, we describe an architecture that extends a large language model to store a complete record of the agent's experiences using natural language, synthesize those memories over time into higher-level reflections, and retrieve them dynamically to plan behavior. We instantiate generative agents to populate an interactive sandbox environment inspired by The Sims, where end users can interact with a small town of twenty five agents using natural language. In an evaluation, these generative agents produce believable individual and emergent social behaviors: for example, starting with only a single user-specified notion that one agent wants to throw a Valentine's Day party, the agents autonomously spread invitations to the party over the next two days, make new acquaintances, ask each other out on dates to the party, and coordinate to show up for the party together at the right time. We demonstrate through ablation that the components of our agent architecture--observation, planning, and reflection--each contribute critically to the believability of agent behavior. By fusing large language models with computational, interactive agents, this work introduces architectural and interaction patterns for enabling believable simulations of human behavior.

## Subjects

Human-Computer Interaction (cs.HC); Artificial Intelligence (cs.AI); Machine Learning (cs.LG)

## 이 출처가 "장기 작업의 일관성 유지"와 관련된 이유

Generative Agents는 25명의 에이전트가 �칠 동안 일관된 인격·관계·일정을 유지하도록 설계됐다. 관찰 → 메모리 스트림 → 반영(reflection) → 동적 검색 → 계획의 파이프라인은 장기 작업에서 행동을 일관되게 묶는 표준 아키텍처다. 발렌타인 파티 케이스에서 자율적 다자 조율이 성공했다.
