---
url: https://arxiv.org/abs/2308.00352
title: MetaGPT: Meta Programming for A Multi-Agent Collaborative Framework
fetched_at: 2026-08-31
source_type: arxiv
relevance: role-assignment
authors: Sirui Hong, Mingchen Zhuge, Jiaqi Chen, Xiawu Zheng, Yuheng Cheng, Ceyao Zhang, Jinlin Wang, Zili Wang, Steven Ka Shing Yau, Zijuan Lin, Liyang Zhou, Chenyu Ran, Lingfeng Xiao, Chenglin Wu, Jürgen Schmidhuber
year: 2023
venue: arXiv preprint (last revised Nov 2024)
---

# MetaGPT: Meta Programming for A Multi-Agent Collaborative Framework

Remarkable progress has been made on automated problem solving through societies of agents based on large language models (LLMs). Existing LLM-based multi-agent systems can already solve simple dialogue tasks. Solutions to more complex tasks, however, are complicated through logic inconsistencies due to cascading hallucinations caused by naively chaining LLMs. Here we introduce MetaGPT, an innovative meta-programming framework incorporating efficient human workflows into LLM-based multi-agent collaborations. MetaGPT encodes Standardized Operating Procedures (SOPs) into prompt sequences for more streamlined workflows, thus allowing agents with human-like domain expertise to verify intermediate results and reduce errors. MetaGPT utilizes an assembly line paradigm to assign diverse roles to various agents, efficiently breaking down complex tasks into subtasks involving many agents working together. On collaborative software engineering benchmarks, MetaGPT generates more coherent solutions than previous chat-based multi-agent systems.

## 이 출처가 "역할 분배"와 관련된 이유
MetaGPT는 "Product Manager → Architect → Project Manager → Engineer → QA" 같은 표준 운영 절차(SOP)를 명시적으로 프롬프트 시퀀스로 인코딩하고, 각 단계의 산출물을 다음 역할이 검증하도록 만든 어셈블리 라인형 역할 분담 체계다. 이는 12.01에서 "도메인 전문 역할의 명시적 분업" 사례의 거의 표준 reference로 쓰이며, 역할 간 핸드오프 산출물 형식을 어떻게 정의하는지가 후속 연구에 직접 영향을 준다.
