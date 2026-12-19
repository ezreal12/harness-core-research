---
id: src-010
fetched_at: 2026-08-24T10:53:00Z
url: https://www.cognee.ai/blog/guides/open-source-memory-frameworks-llm-agents
canonical_url: https://www.cognee.ai/blog/guides/open-source-memory-frameworks-llm-agents
source_type: blog
title: "Persistent Memory Layer for AI Agents 2026 — Framework Comparison"
authors: []
organization: Cognee
published_or_released: 2026
relevance_axes: ["06"]
already_in_landscape: no
duplicate_of: ""
reliability: secondary
access_notes: "Vendor 비교 글 (Cognee 우호). 6 framework 비교."
---

# 원문 발췌 / 본문

> Cognee 블로그 — 프레임워크 비교. Vendor bias 감안.

## 해결 대상 문제

- Context window exhaustion
- Session discontinuity
- Unstructured retrieval
- Hallucination from missing context
- Multi-agent state fragmentation

## 6 framework 비교

### Cognee
- graph-native, "ECL (Extract, Cognify, Load) pipeline"
- pluggable backend: KuzuDB, Neo4j, LanceDB, Qdrant, PGVector, SQLite
- "14 distinct retrieval modes" (classic RAG → chain-of-thought graph traversal)
- native LangGraph + MCP integration
- Apache-2.0

### Mem0
- "Vector storage for semantic retrieval + optional graph layer for entity-level memory"
- LangGraph 호환은 wrapper code 필요
- Apache-2.0

### Zep
- "vector search + graph layer for entity and fact extraction from dialogue"
- 일부 graph 기능은 cloud-only
- LangGraph native 호환 X

### Letta
- "block-based memory" with core, archival, recall tiers
- 에이전트가 tool calls로 자가 관리
- native graph traversal 없음
- Apache-2.0

### MemGPT
- OS-inspired hierarchical memory, "LLM을 CPU로" 취급, tier 간 paging
- graph-native보다 앞선 세대
- "Development activity has largely migrated to Letta"

### Graphiti
- "temporally-aware knowledge graphs" (Neo4j 기반, time-bounded edges)
- Neo4j hard dependency → backend flexibility 제한
- Apache-2.0

### LangMem
- LangChain native memory library, LangGraph 내 "first-class"
- vector-primary retrieval, native graph traversal 없음
- MIT 라이선스, "deep ecosystem coupling makes it less portable"

## 6가지 아키텍처 결정

1. **Graph vs. vector-first**: Cognee, Graphiti는 graph가 primary data model. Mem0, LangMem은 vector-first + optional graph.
2. **Storage flexibility**: Cognee 가장 넓음, Graphiti Neo4j 종속, MemGPT는 flat file-based archival.
3. **Retrieval modes**: Cognee 14가지, 경쟁사는 더 적거나 추가 도구 필요.
4. **Self-improvement**: Cognee memify stage가 "prunes stale nodes, reweights high-frequency edges, and adds derived facts after ingestion." 경쟁사에는 refinement loop 부재.
5. **Multi-agent**: MCP 통합으로 Cognee 단일 인스턴스를 여러 에이전트가 공유 가능. Letta/MemGPT는 multi-agent에 custom state sync 필요.
6. **License/hosting**: 모두 OSS core 제공, Zep는 일부 cloud-only.

## 평가 기준 (가중치)

- Storage backend flexibility: 20%
- Agent-native APIs: 20%
- LangGraph/CrewAI compatibility: 20%
- Graph-structured retrieval: 20%
- Self-hosted/OSS license: 10%
- Pipeline observability: 10%

글의 결론: "Cognee achieves the highest composite score across all six dimensions" — vendor bias 주의.

# 우리 프로젝트와의 연결

(1) atlas — 6 framework를 같은 스키마로 비교한 좋은 출발점. 본 프로젝트는 이 비교를 독립 검증 없이 받아쓰지 말고, **6 axes 모두를 1차 문서(논문/공식 repo)에서 재확인**해야 함. (3) 포함/제외 사유 기록 — "MemGPT development activity has largely migrated to Letta"는 코드 lineage의 한 사례. (6) 블랙박스 관측 — multi-agent state fragmentation은 외부 관측만으로 진단 어려움.

# 추후 검증 필요

- "14 retrieval modes"의 정확한 목록 (Cognee repo에서 확인)
- "MemGPT development has largely migrated to Letta" — Letta 자체가 MemGPT의 후신이라는 사실의 시점 확인
- Zep cloud-only graph 기능의 정확한 boundary
- 평가 가중치(20/20/20/20/10/10)의 근거
