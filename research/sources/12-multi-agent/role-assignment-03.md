---
url: https://arxiv.org/abs/2307.07924
title: ChatDev: Communicative Agents for Software Development
fetched_at: 2026-08-31
source_type: arxiv
relevance: role-assignment
authors: Chen Qian, Wei Liu, Hongzhang Liu, Nuo Chen, Yufan Dang, Jiahao Li, Cheng Yang, Weize Chen, Yusheng Su, Xin Cong, Juyuan Xu, Dahai Li, Zhiyuan Liu, Maosong Sun
year: 2023
venue: ACL 2024 (arXiv last revised Jun 2024)
---

# ChatDev: Communicative Agents for Software Development

Software development is a complex task that necessitates cooperation among multiple members with diverse skills. Numerous studies used deep learning to improve specific phases in a waterfall model, such as design, coding, and testing. However, the deep learning model in each phase requires unique designs, leading to technical inconsistencies across various phases, which results in a fragmented and ineffective development process. In this paper, we introduce ChatDev, a chat-powered software development framework in which specialized agents driven by large language models (LLMs) are guided in what to communicate (via chat chain) and how to communicate (via communicative dehallucination). These agents actively contribute to the design, coding, and testing phases through unified language-based communication, with solutions derived from their multi-turn dialogues. We found their utilization of natural language is advantageous for system design, and communicating in programming language proves helpful in debugging. This paradigm demonstrates how linguistic communication facilitates multi-agent collaboration, establishing language as a unifying bridge for autonomous task-solving among LLM agents.

## 이 출처가 "역할 분배"와 관련된 이유
ChatDev는 "CEO, CTO, Programmer, Reviewer, Tester" 등 워터폴 모델의 각 단계를 LLM 에이전트 역할로 분담하고, 각 역할이 "chat chain" 위에서 정해진 순서로 발화하도록 한다. 특히 "communicative dehallucination"으로 같은 역할 안에서도 중복·환각을 억제하므로, 12.01 역할 분배 항목에서 "단계 기반 분업 + 동일 역할 내 자가 검증"의 표준 사례로 인용된다.
