---
id: src-008
fetched_at: 2026-08-24T10:47:00Z
url: https://arxiv.org/html/2602.02007
canonical_url: https://arxiv.org/html/2602.02007
source_type: paper
title: "Beyond RAG for Agent Memory: Decoupling Before Aggregation (xMemory)"
authors: []
organization: not extracted
published_or_released: "arXiv ID 2602.02007 (2026)"
relevance_axes: ["06"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "arXiv html page. 본문 발췌."
---

# 원문 발췌 / 본문

## 핵심 명제 (abstract verbatim)

"Standard RAG is poorly matched to agent memory. Unlike large heterogeneous corpora, agent memory forms a bounded and coherent interaction stream with substantial overlap. xMemory follows 'decoupling before aggregation,' constructing a revisable hierarchy from messages to segments, components, and groups. It first isolates reusable facts and distinguishing details from similar histories, then organizes them for retrieval."

## 표준 RAG의 한계

Top-k similarity retrieval은 near-duplicate span이 많은 agent memory에서 redundant context를 반환. 핵심 도전은 "locating relevant text"에서 **"distinguishing decisive evidence hidden among highly similar histories"**로 이동.

## xMemory 프레임워크

1. **Segments**: 상호작용 이력을 local event로 분할
2. **Decouples**: 각 segment를 reusable facts / constraints / updates로 분해
3. **Aggregates**: 관련 component를 sparsity-semantic faithfulness objective로 high-level group에 묶음

→ **decoupling을 aggregation의 upstream으로**. evidence unit을 조직화 전에 고립시킴.

## Dynamic Maintenance (Revisable 구조)

- **Attach**: 새 component가 threshold 초과 유사도면 nearest compatible group에 join
- **Split**: group이 너무 크거나 incohrent해지면 graph-based clustering으로 trigger
- **Merge**: group이 너무 작거나 isolated면 trigger

진화 중 44.91%의 component가 재할당됨. frozen 구조 대비 downstream QA 개선.

## Retrieval Process (top-down)

- **Stage I**: kNN-linked group/component에 greedy coverage-relevance scoring으로 compact backbone 선택
- **Stage II**: predictive entropy로 reader uncertainty를 줄일 때만 segment·message까지 확장

## 실험 결과

- LoCoMo + Qwen3-8B: BLEU/F1 31.44/40.88 (Nemori) → **34.48/43.98 (xMemory)**
- Token/query: 7,755 → 4,711
- Naive RAG / pruning 기반 method 대비 denser evidence (2-hit, multi-hit 비율 ↑)

# 우리 프로젝트와의 연결

(1) atlas — 메모리 시스템 비교 시 "decoupling vs. aggregation 순서" 차원을 추가. (5) 다중 메트릭 — token/query 7,755 → 4,711 감소와 정확도 향상을 함께 본 점은 본 프로젝트가 추구하는 다중 메트릭 동시 측정 패턴과 정확히 일치. (4) counterfactual replay — "어떤 component가 join/split/merge를 trigger했는가"가 replay 가능한 결정점이 됨.

# 추후 검증 필요

- sparsity-semantic faithfulness objective의 정식 정의
- kNN link 계산 비용
- 44.91% 재할당이 발생하는 진화 시나리오
- 코드/데이터 공개 여부
