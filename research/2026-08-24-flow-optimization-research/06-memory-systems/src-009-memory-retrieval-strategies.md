---
id: src-009
fetched_at: 2026-08-24T10:50:00Z
url: https://mem0.ai/blog/memory-retrieval-strategies-for-ai-agents
canonical_url: https://mem0.ai/blog/memory-retrieval-strategies-for-ai-agents
source_type: blog
title: "Memory Retrieval Strategies for AI Agents"
authors: []
organization: Mem0
published_or_released: 2025-2026
relevance_axes: ["06"]
already_in_landscape: no
duplicate_of: ""
reliability: secondary
access_notes: "Vendor blog. 5 strategy / 4 tradeoff / 5 failure mode 구조 정리."
---

# 원문 발췌 / 본문

> Mem0 블로그 본문 발췌.

## 핵심 구분

"Storage decides what the agent *could* know. Retrieval decides what the agent *does* know during a turn. Most memory failures are retrieval failures, not storage failures."

증상: 지난주 선호 망각, 세션 간 사실 오인, 이미 제공된 context 재요청.

## 5가지 검색 전략

1. **Recency** — timestamp 기준 최근 N개. 예: `ChatMemoryBuffer` (LlamaIndex), `ConversationBufferMemory` (LangChain). 빠르고 결정적, zero-config. **관련성이 신선도보다 중요할 때 실패**.
2. **Semantic similarity** — embedding → top-K nearest. vector DB (Pinecone, Weaviate, Chroma)의 기본. 의미는 잘 잡지만 rare entity는 embedding이 연결 못 하면 약함.
3. **Keyword / full-text** — BM25 over FTS5 / tsvector. 정확한 토큰·고유명사·ID에 강함. paraphrase에 약함 → 단독 사용 거의 없음.
4. **Hybrid + reranking** — vector + keyword 병렬, RRF 또는 learned fusion, cross-encoder reranker ~20 후보 대상. **대부분 production 팀이 1년 후 여기에 수렴**. 100–500ms 추가.
5. **Graph / entity-aware** — entity/edge 저장, retrieval은 traversal. "who introduced X to the project" 같은 구조적 recall 가능. 운영 비용 ↑. in-process entity linking으로 별도 graph store 회피하는 시스템도 있음.

## 4가지 Tradeoff 축

- **Precision vs. recall**: 모델이 item당 token 비용 지불 → "더 많이 검색" < "더 똑똑히 검색 후 rerank"
- **Recency vs. relevance**: high-similarity stale fact가 recent truth를 이길 수 있음 → **exponential recency decay** 또는 **recency-window filtering** before scoring
- **Latency vs. quality**: tool-triggering turn에서는 200ms reranker 가치, 잡담에서는 사치 → **conditional rerank**
- **Local vs. distributed**: in-process는 빠르지만 단일 머신 종속, remote는 재시작 생존하나 hop 추가 → production은 hybrid

## 5가지 Failure Mode

1. **Lost in the middle** — Liu et al. 2023: 정확도가 문서 위치에 따라 ~20점 변동. Fix: top-ranked 결과를 시작/끝에 배치.
2. **Recency bias** — 식이 제한이 pizza 후속 언급에 overwrite. Fix: query intent 가중치로 recency×relevance blend.
3. **Missing-link recall** — "recommend"↔"suggest", "last spring"↔"March" 연결 실패. temporal indexing / entity linking 필요.
4. **Context dilution** — 20 memories retrieved vs 3 relevant → attention 분산. Fix: scoring threshold, 공격적 reranker pruning.
5. **Diminishing returns** — Zep의 LoCoMo 연구 (50 experiments, gpt-4o-mini): 최소 budget (5 edges, 2 nodes, 347 tokens)에서 69.62% → 최대 (30 edges, 30 nodes, 1,997 tokens)에서 80.32%. **20/20을 넘기면 다음 1.5× tokens로 0.26 points**.

## Mem0의 접근

- write 시점에 server-side fact extraction → retrieval은 message blob이 아니라 atomic fact 검색
- `client.search(query, filters={...})`: top_k, threshold, rerank 옵션 (managed cross-encoder, +150–200ms)
- 내부 V3: semantic + BM25 + entity matching 병렬 융합
- 태그: `user_id`, `agent_id`, `app_id`, `run_id` — 모든 search는 최소 1개 filter 필수 (cross-user contamination 방지)
- entity linking 내장 — 외부 graph store 불필요

# 우리 프로젝트와의 연결

(5) 다중 메트릭 — 본 블로그는 latency·token·정확도를 동시에 다루며 본 프로젝트의 평가 프레임과 일치. (4) counterfactual replay — Zep 50-experiment grid는 budget을 변수로 둔 replay sweep의 좋은 사례. (6) 블랙박스 관측 — "Most memory failures are retrieval failures"는 외부 관측만으로 storage vs retrieval 실패를 구분할 수 없는 문제를 제기.

# 추후 검증 필요

- Zep 50-experiment 결과의 raw data 공개 여부
- recency decay의 정확한 함수형
- cross-encoder reranker의 벤치마크 비교
