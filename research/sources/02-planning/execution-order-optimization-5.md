---
url: https://arxiv.org/abs/2402.01030
title: "Executable Code Actions Elicit Better LLM Agents"
fetched_at: 2026-08-31
source_type: arxiv
relevance: execution-order-optimization
authors: Xingyao Wang, Yangyi Chen, Lifan Yuan, Yizhe Zhang, Yunzhu Li, Hao Peng, Heng Ji
year: 2024
venue: ICML 2024
---

# Executable Code Actions Elicit Better LLM Agents

\[Submitted on 1 Feb 2024, last revised 7 Jun 2024 (v4)\]

**arXiv:2402.01030** (cs.CL)

**Authors:** Xingyao Wang, Yangyi Chen, Lifan Yuan, Yizhe Zhang, Yunzhu Li, Hao Peng, Heng Ji

## Abstract

Large Language Model (LLM) agents, capable of performing a broad range of actions, such as invoking tools and controlling robots, show great potential in tackling real-world challenges. LLM agents are typically prompted to produce actions by generating JSON or text in a pre-defined format, which is usually limited by constrained action space (e.g., the scope of pre-defined tools) and restricted flexibility (e.g., inability to compose multiple tools). This work proposes to use executable Python code to consolidate LLM agents' actions into a unified action space (CodeAct). Integrated with a Python interpreter, CodeAct can execute code actions and dynamically revise prior actions or emit new actions upon new observations through multi-turn interactions. Our extensive analysis of 17 LLMs on API-Bank and a newly curated benchmark shows that CodeAct outperforms widely used alternatives (up to 20% higher success rate). The encouraging performance of CodeAct motivates us to build an open-source LLM agent that interacts with environments by executing interpretable code and collaborates with users using natural language.

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI)

## 이 출처가 "실행 순서 최적화"과 관련된 이유

CodeAct는 LLM의 액션을 JSON/자연어 대신 실행 가능한 Python 코드로 통합한다. Python 인터프리터가 변수·루프·함수 호출을 통해 다중 도구를 조합·순차 실행할 수 있어, 작업 실행 순서를 코드 한 블록 안에서 자유롭게 구성 가능하다. 17개 LLM 비교에서 기존 방식 대비 최대 20% 성공률 향상을 보였다.
