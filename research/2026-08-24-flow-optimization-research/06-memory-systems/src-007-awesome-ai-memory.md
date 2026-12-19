---
id: src-007
fetched_at: 2026-08-24T10:45:00Z
url: https://github.com/IAAR-Shanghai/Awesome-AI-Memory
canonical_url: https://raw.githubusercontent.com/IAAR-Shanghai/Awesome-AI-Memory/main/README.md
source_type: oss-code
title: "Awesome-AI-Memory — curated list of AI memory architectures"
authors: []
organization: IAAR-Shanghai
published_or_released: "active, 2025-2026"
relevance_axes: ["06"]
already_in_landscape: no
duplicate_of: ""
reliability: secondary
access_notes: "GitHub raw README. 분류와 시스템 명단을 발췌. 본 작업 시점에 star/fork 수는 미확인."
---

# 원문 발췌 / 본문

> README 본문 발췌 — 분류 체계 + 주요 시스템 명단.

## 다차원 분류

### By Storage Location
- **Parametric Memory**: 모델 가중치 내재, 정적, 비편집
- **External/Explicit Memory**: 파라미터 외부, 읽기/쓰기/동적

### By Temporal Scope
- Short-Term (context-window dependent, session)
- Long-Term (persistent, cross-session, personalization)

### By Content Type
- Episodic (사건 기반, 시간 순서)
- Semantic (사실/규칙/선호)
- Procedural (액션 패턴, 스킬, 작업 전략)

### By Access / Structure / Sharing
- Working / frequent / archived (빈도)
- Structured / semi-structured / unstructured (조직)
- Personal / team / public (공유 범위)
- Permanent / temporary / time-sensitive (유효성)

## 4-layer Memory Stack

1. **Storage Layer**: vector DB (Chroma, Weaviate), graph DB, hybrid storage
2. **Processing Layer**: embedding models, summarization generators, segmenters
3. **Retrieval Layer**: multi-stage retrievers, reranking, context injectors
4. **Control Layer**: prioritization managers, forgetting controllers, consistency coordinators

## Atomic Memory Operations

Writing (vectorize + summarize), Retrieval (Top-K via contextual queries), Updating (similarity-based replacement), Deletion (policy/privacy-driven), Compression (merging for space).

## 주요 시스템 (발췌)

- **A-TMA**: 메모리 실패를 bank maintenance / retrieval / answer-time resolution로 분해
- **EverMemOS**: Episodic → Semantic Consolidation → Recollection 3-stage lifecycle (MemCell/MemScene 단위)
- **Mandol**: SemanticMap/SemanticGraph 계층; LoCoMo 92.21%, LongMemEval 88.40%
- **InduceKV**: attention-compatible KV 메모리로 fixed-footprint continual adaptation
- **MemStrata**: bi-temporal ledger + deterministic supersession; evolving knowledge에서 0.95–1.00 정확도
- **AUTOMEM**: 메타 LLM outer loop으로 metamemory를 cognitive skill로 학습
- **Imprint**: recurrence/recency/distinctiveness 신호로 online memory 압축
- **Multi-Head Recurrent Memory (MHM)**: 분할 head로 overwrite 방지; 896K tokens에서 73.96% retention
- **OSU-Mem**: overlapping semantic units, cell-conditional analysis
- **PPRO**: profile-guided personalized retrieval optimization

# 우리 프로젝트와의 연결

본 프로젝트의 (1) atlas와 직접 매핑. 4-layer stack은 (3) 포함/제외 사유 기록과 (2) lineage — 메모리 흐름이 어느 layer에서 진입/이탈하는지 — 의 단위로 사용 가능. episodic/semantic/procedural 분류는 src-002 MemoHarness의 dual-layer experience bank를 본 분류 체계 안에서 재배치하는 데 도움. KV 메모리(InduceKV, MHM)는 13축(KV-cache workflow)과의 교차점.

# 추후 검증 필요

- 각 시스템 명단의 star 수 / 마지막 commit / 활성도
- 4-layer stack이 실제로 표준으로 합의된 분류인지 (다른 src와의 정합성)
- Mandol의 92.21% LoCoMo 수치의 reproduce 가능성
