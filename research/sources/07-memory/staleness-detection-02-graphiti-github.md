---
url: https://github.com/getzep/graphiti
title: "Graphiti: Build Real-Time Knowledge Graphs for AI Agents"
fetched_at: 2026-08-31
source_type: github
relevance: staleness-detection
authors: ["getzep organization"]
year: 2026
venue: GitHub repository (30.5k stars, 3.1k forks as of 2026)
---

# Graphiti — Temporal Knowledge Graphs

## 핵심 정의 (README 발췌)
> "Graphiti is a framework for building and querying temporal context graphs for AI agents. Unlike static knowledge graphs, Graphiti's context graphs track how facts change over time, maintain provenance to source data, and support both prescribed and learned ontology — making them purpose-built for agents operating on evolving, real-world data."

A **context graph** is a temporal graph of entities, relationships, and facts — like *"Kendra loves Adidas shoes (as of March 2026)."* Unlike traditional knowledge graphs, each fact in a context graph has a validity window: when it became true, and when (if ever) it was superseded.

## 4가지 컴포넌트
| 컴포넌트 | 저장 내용 |
|---|---|
| Entities (nodes) | 사람·제품·정책·개념 — 시간에 따라 진화하는 summary 포함 |
| Facts / Relationships (edges) | 트리플릿(Entity → Relationship → Entity) + temporal validity window |
| Episodes (provenance) | 원본 데이터 — 모든 파생 fact의 ground-truth 스트림 |
| Custom Types (ontology) | Pydantic 모델로 정의한 entity/edge 타입 |

## "오래된 기억" 판별 메커니즘
- **Temporal Fact Management**: Facts have validity windows. 정보가 바뀌면 old facts는 invalidate (삭제되지 않음). "지금은 무엇이 참인가"뿐 아니라 "어느 시점에 무엇이 참이었는가"도 쿼리 가능.
- **Automatic fact invalidation with temporal history preserved** — Graphiti vs GraphRAG 비교 표에서 명시.
- **Incremental Graph Construction** — 배치 재계산 없이 새 데이터가 즉시 통합. graph가 실시간으로 진화.

## 지원 백엔드
- Neo4j 5.26, FalkorDB 1.1.2, Amazon Neptune Database/Analytics, Kuzu 0.11.2(deprecated).
- OpenAI 기본 LLM (Anthropic/Gemini/Grok 지원). Anthropic, Voyage 임베딩 호환.
- `pip install graphiti-core` 또는 `uv add graphiti-core`.

## MCP / REST
- `mcp_server/`: MCP 서버 (Claude/GPT/local LLM이 Graphiti를 memory backend로 사용).
- `server/`: FastAPI REST 서비스.

## 이 출처가 "오래된 기억의 판별"과 관련된 이유
Graphiti는 fact 단위 "validity window"로 staleness를 직접 모델링한다. "이 사용자는 3월에 A를 선호했지만, 8월에는 B를 선호한다" 같은 supersede 관계를 별도 노드로 보존하면서 동시에 "현재 active한 사실"만 검색 결과로 노출할 수 있다. 2026년 시점 가장 활발히 운영되는 (30.5k star) temporal graph OSS로, staleness-detection 정책의 사실상 표준 reference 구현.
