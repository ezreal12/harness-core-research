---
url: https://arxiv.org/abs/2308.08155
title: AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation
fetched_at: 2026-08-31
source_type: arxiv
relevance: role-assignment
authors: Qingyun Wu, Gagan Bansal, Jieyu Zhang, Yiran Wu, Beibin Li, Erkang Zhu, Li Jiang, Xiaoyun Zhang, Shaokun Zhang, Jiale Liu, Ahmed Hassan Awadallah, Ryen W White, Doug Burger, Chi Wang
year: 2023
venue: arXiv preprint (last revised Oct 2023)
---

# AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation

AutoGen is an open-source framework that allows developers to build LLM applications via multiple agents that can converse with each other to accomplish tasks. AutoGen agents are customizable, conversable, and can operate in various modes that employ combinations of LLMs, human inputs, and tools. Using AutoGen, developers can also flexibly define agent interaction behaviors. Both natural language and computer code can be used to program flexible conversation patterns for different applications. AutoGen serves as a generic infrastructure to build diverse applications of various complexities and LLM capacities. Empirical studies demonstrate the effectiveness of the framework in many example applications, with domains ranging from mathematics, coding, question answering, operations research, online decision-making, entertainment, etc.

Comments: 43 pages (10 pages for the main text, 3 pages for references, and 30 pages for appendices).

## 이 출처가 "역할 분배"와 관련된 이유
AutoGen의 핵심은 개발자가 각 에이전트의 역할(persona), 시스템 메시지, 도구, 휴먼-인-더-루프 모드를 자유롭게 조합해 "맞춤형 에이전트 프로필"을 정의하는 데 있다. 즉 에이전트별 역할 분배를 자연어와 코드로 선언적으로 구성하는 1차 reference 아키텍처이며, GroupChatManager가 여러 역할의 발언 순서를 자동 조율한다는 점에서 12.01 역할 분배의 표준 사례이다.
