---
url: https://arxiv.org/abs/2507.05257
title: "Evaluating Memory in LLM Agents via Incremental Multi-Turn Interactions"
fetched_at: 2026-08-31
source_type: arxiv
relevance: memory-retrieval
authors: ["Yuanzhe Hu", "Yu Wang", "Julian McAuley"]
year: 2025
venue: arXiv preprint (v1 2025-07-07, v4 2026-06-28)
---

# MemoryAgentBench

**arXiv:2507.05257 (cs.CL, cs.AI)**

## Abstract (verbatim)
"Recent benchmarks for Large Language Model (LLM) agents primarily focus on evaluating reasoning, planning, and execution capabilities, while another critical component—memory, encompassing how agents memorize, update, and retrieve long-term information—is under-evaluated due to the lack of benchmarks. We term agents with memory mechanisms as memory agents. In this paper, based on classic theories from memory science and cognitive science, we identify four core competencies essential for memory agents: **accurate retrieval, test-time learning, long-range understanding, and selective forgetting**. Existing benchmarks either rely on limited context lengths or are tailored for static, long-context settings like book-based QA, which do not reflect the interactive, multi-turn nature of memory agents that incrementally accumulate information. Moreover, no existing benchmarks cover all four competencies. We introduce MemoryAgentBench, a new benchmark specifically designed for memory agents. Our benchmark transforms existing long-context datasets and incorporates newly constructed datasets into a multi-turn format, effectively simulating the incremental information processing characteristic of memory agents. By carefully selecting and curating datasets, our benchmark provides comprehensive coverage of the four core memory competencies outlined above, thereby offering a systematic and challenging testbed for assessing memory quality. We evaluate a diverse set of memory agents, ranging from simple context-based and retrieval-augmented generation (RAG) systems to advanced agents with external memory modules and tool integration. Empirical results reveal that current methods fall short of mastering all four competencies, underscoring the need for further research into comprehensive memory mechanisms for LLM agents."

## 4대 핵심 역량
1. Accurate retrieval — 정확한 검색.
2. Test-time learning — 상호작용 중 학습.
3. Long-range understanding — 멀리 떨어진 정보의 관계 추론.
4. Selective forgetting — 의도적 망각.

## 평가 대상
단순 context-based / RAG부터 external memory module + tool integration까지 다양한 memory agent를 동일 벤치마크로 평가.

## 이 출처가 "필요한 기억의 검색"과 관련된 이유
"검색(accurate retrieval)"을 4대 역량 중 하나로 명시적으로 분리해 평가하면서, 검색 성능만 좋아서는 점수가 잘 나오지 않음을 실험으로 보여준다. multi-turn incremental format이라 retrieval의 품질이 "지금 꺼낸 정보로 다음 턴을 어떻게 이어갈지"와 결합되며, retrieval 실패가 cascading failure로 이어지는 구조를 측정한다.
