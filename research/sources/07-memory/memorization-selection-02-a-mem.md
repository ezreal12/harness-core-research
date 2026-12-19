---
url: https://arxiv.org/abs/2502.12110
title: "A-MEM: Agentic Memory for LLM Agents"
fetched_at: 2026-08-31
source_type: arxiv
relevance: memorization-selection
authors: ["Wujiang Xu", "Zujie Liang", "Kai Mei", "Hang Gao", "Juntao Tan", "Yongfeng Zhang"]
year: 2025
venue: arXiv preprint (v11 2025-10-08, originally 2025-02-17), accepted to NeurIPS 2025
---

# A-MEM: Agentic Memory for LLM Agents

**arXiv:2502.12110 (cs.CL, cs.HC)**

## Abstract (verbatim)
"While large language model (LLM) agents can effectively use external tools for complex real-world tasks, they require memory systems to leverage historical experiences. Current memory systems enable basic storage and retrieval but lack sophisticated memory organization, despite recent attempts to incorporate graph databases. Moreover, these systems' fixed operations and structures limit their adaptability across diverse tasks. To address this limitation, this paper proposes a novel agentic memory system for LLM agents that can dynamically organize memories in an agentic way. Following the basic principles of the Zettelkasten method, we designed our memory system to create interconnected knowledge networks through dynamic indexing and linking. When a new memory is added, we generate a comprehensive note containing multiple structured attributes, including contextual descriptions, keywords, and tags. The system then analyzes historical memories to identify relevant connections, establishing links where meaningful similarities exist. Additionally, this process enables memory evolution - as new memories are integrated, they can trigger updates to the contextual representations and attributes of existing historical memories, allowing the memory network to continuously refine its understanding. Our approach combines the structured organization principles of Zettelkasten with the flexibility of agent-driven decision making, allowing for more adaptive and context-aware memory management. Empirical experiments on six foundation models show superior improvement against existing SOTA baselines. The source code for evaluating performance is available at https://github.com/WujiangXu/A-mem, while the source code of the agentic memory system is available at https://github.com/WujiangXu/A-mem-sys."

## Authors / Status
- Wujiang Xu, Zujie Liang, Kai Mei, Hang Gao, Juntao Tan, Yongfeng Zhang.
- Accepted to NeurIPS 2025 (per arXiv comments).
- Subjects: Computation and Language (cs.CL); Human-Computer Interaction (cs.HC).

## 이 출처가 "기억할 정보의 선택"과 관련된 이유
A-MEM은 메모리에 새 노트를 추가할 때 (1) 컨텍스트 설명·키워드·태그를 자동으로 생성하고 (2) 기존 노트들과의 연관성을 분석해 동적으로 링크를 만들고 (3) 기존 메모리의 속성을 함께 업데이트하는 Zettelkasteninspired agentic memory 시스템이다. 즉 "기억할 정보"의 단위가 미리 정해진 스키마가 아니라, LLM이 매번 노트를 보고 결정한다는 점에서 "기억할 정보의 선택" 문제를 명시적으로 다룬다. 평가 코드는 github.com/WujiangXu/A-mem, 시스템 코드는 github.com/WujiangXu/A-mem-sys.
