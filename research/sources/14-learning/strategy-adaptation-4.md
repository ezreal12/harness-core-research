---
url: https://arxiv.org/abs/2406.14228
title: EvoAgent: Towards Automatic Multi-Agent Generation via Evolutionary Algorithms
fetched_at: 2026-08-31
source_type: arxiv
relevance: strategy-adaptation
authors: Siyu Yuan, Kaitao Song, Jiangjie Chen, Xu Tan, Dongsheng Li, Deqing Yang
year: 2024
venue: NAACL 2025
---

# EvoAgent: Towards Automatic Multi-Agent Generation via Evolutionary Algorithms

arXiv:2406.14228 (cs)

\[Submitted on 20 Jun 2024 (v1), last revised 10 Mar 2025 (this version, v3)\]

Accepted as a main conference paper at NAACL 2025

Authors: Siyu Yuan, Kaitao Song, Jiangjie Chen, Xu Tan, Dongsheng Li, Deqing Yang

> Abstract:The rise of powerful large language models (LLMs) has spurred a new trend in building LLM-based autonomous agents for solving complex tasks, especially multi-agent systems. Despite the remarkable progress, we notice that existing works are heavily dependent on human-designed frameworks, which greatly limits the functional scope and scalability of agent systems. How to automatically extend the specialized agent to multi-agent systems to improve task-solving capability still remains a significant challenge. In this paper, we introduce EvoAgent, a generic method to automatically extend specialized agents to multi-agent systems via the evolutionary algorithm, thereby improving the effectiveness of LLM-based agents in solving tasks. Specifically, we consider the existing agent frameworks as the initial individual and then apply a series of evolutionary operators (e.g., mutation, crossover, selection, etc.) to generate multiple agents with diverse settings. Experimental results across various tasks show that EvoAgent can significantly enhance the task-solving capability of LLM-based agents, and can be generalized to any LLM-based agent framework to extend them into multi-agent systems. Resources are available at [this https URL](https://evo-agent.github.io/).

Subjects: Artificial Intelligence (cs.AI)

## 이 출처가 "작업별 전략 적응"과 관련된 이유

EvoAgent는 **단일 전문 에이전트를 돌연변이/교차/선택 같은 진화 연산으로 멀티에이전트 시스템으로 자동 확장**한다. 작업 분포가 달라질수록 다른 멀티에이전트 토폴로지가 점진적으로 채택되므로, 사실상 작업별 전략(에이전트 구성·역할 배분)을 적응시키는 진화적 메커니즘이라 볼 수 있다. 일반 LLM 에이전트 프레임워크에 그대로 적용 가능한 generic method로, 본 카테고리에서 "작업별 전략 적응"의 멀티에이전트 측면 사례가 된다.
