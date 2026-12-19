---
url: https://mem0.ai/blog/memory-retrieval-strategies-for-ai-agents
title: "Memory Retrieval Strategies for AI Agents"
fetched_at: 2026-08-31
source_type: blog
relevance: memory-retrieval
authors: ["Himanshu Sangshetti"]
year: 2026
venue: Mem0 Blog (May 11, 2026)
---

# Memory Retrieval Strategies for AI Agents

## 핵심 명제
> "Storage decides what the agent *could* know. Retrieval decides what the agent *does* know during a turn. Most memory failures are retrieval failures, not storage failures."

증상: 지난주 선호 망각, 세션 간 사실 오인, 이미 제공된 context 재요청.

## 5가지 검색 전략
1. **Recency** — timestamp 기준 최근 N개. `ChatMemoryBuffer` (LlamaIndex), `ConversationBufferMemory` (LangChain). 빠르고 결정적, zero-config. "관련성"이 "신선도"보다 중요할 때 실패.
2. **Semantic similarity** — embed → top-K nearest. Pinecone/Weaviate/Chroma/Mem0 기본. paraphrase는 잘 잡지만 rare entity에서 약함.
3. **Keyword / full-text** — BM25 (SQLite FTS5, PostgreSQL tsvector). 정확한 토큰·고유명사·ID에 강함. paraphrase에 약함. 단독 사용 거의 없음.
4. **Hybrid + reranking** — vector + keyword 병렬, RRF 또는 learned fusion, cross-encoder reranker ~20 후보 대상. 본문에 따르면 "대부분 production 팀이 1년 후 여기에 수렴". +100–500ms latency.
5. **Graph / entity-aware** — entity/edge 저장 후 traversal. 구조적 recall ("who introduced X") 가능. 운영 비용 ↑. 일부 시스템은 in-process entity linking으로 별도 graph store 회피.

## 4가지 Tradeoff
- **Precision vs recall**: token 비용 때문에 "더 많이 검색" < "더 똑똑히 검색 + rerank".
- **Recency vs relevance**: high-similarity stale fact vs recent truth. → exponential recency decay 또는 recency-window filtering.
- **Latency vs quality**: 200ms reranker는 도구 호출 turn에서 가치, 잡담에서는 사치 → conditional rerank.
- **Local vs distributed**: in-process 빠르지만 단일 머신 종속; remote는 재시작 생존하나 hop 추가.

## 5가지 Failure Mode
1. **Lost in the middle** — Liu et al. 2023: 위치에 따라 정확도 ~20점 변동. Fix: top-ranked 결과를 시작/끝에 배치.
2. **Recency bias** — 식이 제한이 pizza 후속 언급에 overwrite. Fix: recency×relevance blend.
3. **Missing-link recall** — "recommend"↔"suggest", "last spring"↔"March" 연결 실패. temporal indexing / entity linking 필요.
4. **Context dilution** — 20 memories vs 3 relevant → attention 분산. Fix: scoring threshold, 공격적 reranker pruning.
5. **Diminishing returns** — Zep의 LoCoMo 50회 실험 (gpt-4o-mini): 최소 budget(5 edges, 2 nodes, 347 tokens) 69.62% → 최대 budget(30 edges, 30 nodes, 1,997 tokens) 80.32%. **20/20을 넘기면 다음 1.5× tokens로 0.26 points**밖에 못 올림.

## Mem0의 접근
- write 시점에 server-side fact extraction → atomic fact 인덱스.
- `client.search(query, filters={...})`: top_k, threshold, rerank 옵션 (managed cross-encoder, +150–200ms).
- Mem0 V3는 semantic + BM25 + entity matching 멀티 시그널 융합.
- 태그: user_id, agent_id, app_id, run_id — 모든 search에 최소 1개 필터 필수 (cross-user contamination 방지).

## 이 출처가 "필요한 기억의 검색"과 관련된 이유
vendor blog이지만, 5가지 검색 전략, 4가지 tradeoff, 5가지 failure mode를 명시적으로 정리해 retrieval 단계의 의사결정 트리를 제공한다. Zep의 LoCoMo 50회 sweep처럼 "budget을 바꿔가며 비용/정확도 tradeoff를 측정하는 실험 설계"는 counterfactual replay의 좋은 사례이며, "precision vs recall"·"recency vs relevance"·"latency vs quality" 축은 retrieval 정책 설계 시 표준 판단틀이다.
