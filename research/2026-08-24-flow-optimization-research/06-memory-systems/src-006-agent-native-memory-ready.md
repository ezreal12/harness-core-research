---
id: src-006
fetched_at: 2026-08-24T10:42:00Z
url: https://arxiv.org/html/2606.24775v1
canonical_url: https://arxiv.org/html/2606.24775v1
source_type: paper
title: "Are We Ready For An Agent-Native Memory System?"
authors: []
organization: not extracted
published_or_released: "2606.* (arXiv ID convention suggests 2026 issue)"
relevance_axes: ["06"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "arXiv html page. 본문 일부 발췌."
---

# 원문 발췌 / 본문

## 핵심 주장 (abstract verbatim 인용)

"No single memory architecture dominates across all scenarios; instead, effectiveness depends heavily on how well the memory structure aligns with the workload bottleneck."

→ 범용 agent-native memory 시스템은 아직 준비되지 않았음.

## 분석 프레임워크

Agent memory를 데이터 관리 관점에서 4 모듈로 분해:
1. Representation and storage
2. Extraction
3. Retrieval and routing
4. Maintenance

**12개 대표 memory 시스템 + 2 reference baselines**, **5 benchmark workloads × 11 datasets**로 평가.

## 6가지 핵심 발견 (❶–❺)

- **❶ Effectiveness**: composite hybrid 시스템이 conversational QA에서 주도; graph 기반은 single-hop factual recall에 강하나 temporal reasoning에 약함. 효과적 시스템은 LLM backbone 변형에 강건 — "externalize evidence localization before answer generation."
- **❷ Retrieval Fidelity**: 명시적 query planning + 균형 잡힌 hybrid search가 contextual relevance 최대화. 그러나 "retrieval accuracy degrades significantly as the temporal distance between the evidence and the query increases" — similarity 기반 retrieval의 한계.
- **❸ Update Robustness**: graph 기반이 knowledge update에 가장 강건. "popular fact-extraction plugins and append-only stores struggle with targeted overwrites. Systems lacking lifecycle management return stale facts, leading to 'hallucinations of the past.'"
- **❹ Long-Horizon Stability**: append-only store는 시간 의존 쿼리에서 치명적 저하. "raw long-context retrieval still outperforms most memory-backed approaches, indicating that standard semantic consolidation often destroys crucial chronological cues."
- **❺ Operational Cost**: "Highly structured systems incur orders-of-magnitude higher index construction time and query latency than lightweight stores, yet do not consistently deliver proportional accuracy gains." Localized maintenance > global reorganization (cost-efficient).
- **❻ Component-Level Issues**: "Each layer of abstraction (e.g., compression, summarization, and fact extraction) progressively discards information." Fine-grained LLM-based extraction은 multi-hop reasoning을 크게 저하시킴.

## 핵심 도전

- Memory access는 predicate-based가 아니라 **semantic**
- Memory는 **continuous & potentially conflicting observation** 하에서 진화
- Workload가 **매우 이질적** (long-context synthesis, episodic recall, structured fact lookup, temporal reasoning, streaming updates)

## 벤치마크

- LoCoMo — long-conversation QA
- LongMemEval — multi-session long-memory
- MemoryAgentBench — incremental multi-turn
- LongBench — long-context QA
- LifelongAgentBench (DB-Bench) — procedural DB operations

## Design Principles

1. Workload-aligned memory structure (universal representation 지양)
2. Evidence-centric organization (분산·시간 원거리 support를 위한 명시적 구조)
3. Conservative consolidation (best default maintenance)
4. Late filtering — write 시점에 보존, 공격적 필터링 X
5. Localized update scope (구조보다 효율성을 좌우)

# 우리 프로젝트와의 연결

(1) atlas의 비교 스키마 — 4 모듈(representation, extraction, retrieval, maintenance)이 본 프로젝트의 메모리 책임 매핑 단위로 직접 사용 가능. (2) lineage — "각 abstraction layer는 정보를 점진적으로 폐기" → 본 프로젝트가 압축·요약·재작성 후 컨텍스트에 도달한 조각을 lineage로 추적할 때 어디서 손실이 일어났는지 식별. (3) 포함/제외 사유 — "raw long-context retrieval outperforms memory-backed approaches"는 메모리에 들어가지 않은 채로 컨텍스트에 들어간 조각의 중요성.

# 추후 검증 필요

- 12개 memory 시스템 명단 (각 이름과 architecture 분류)
- 5 workload의 자세한 정의
- "orders-of-magnitude higher index construction time"의 정량 수치
