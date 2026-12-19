---
url: https://www.cognee.ai/blog/guides/open-source-memory-frameworks-llm-agents
title: "Top Open-Source Memory Frameworks for LLM Agents in 2026: Compared"
fetched_at: 2026-08-31
source_type: blog
relevance: experience-reuse
authors: ["Cognee Editorial Team"]
year: 2026
venue: Cognee Blog (2026-05-28)
---

# Cognee — memify 단계와 Graph-ECL 파이프라인

## Cognee의 memify 단계 발췌
> "Cognee goes further by making that layer self-improving through its **memify refinement stage**, which prunes stale nodes, reweights edges based on usage signals, and adds derived facts over time."

## ECL Pipeline의 3단계
1. **Extract**: LLM으로 raw data에서 entity/relation 추출.
2. **Cognify**: 추출된 요소를 knowledge graph에 commit. vector embedding도 동시에 저장.
3. **Load**: graph와 vector를 hybrid store에 저장.

## 재사용을 위한 4가지 self-improving memory 전략
| 전략 | 설명 |
|---|---|
| **Persistent Conversational Memory** | session store로 사실·선호·결정 보존 → 다음 세션에서 재사용 |
| **Multi-Agent Shared State** | MCP로 여러 에이전트가 같은 Cognee instance 공유 |
| **Document and Knowledge Graph Ingestion** | PDF/audio/image → graph with page-level provenance |
| **Self-Improving Agent Memory** | memify가 stale node 제거 + 자주 쓰이는 edge 가중치 + derived fact 추가 |

## Pattern 5: Structured Retrieval Beyond Vector Similarity
"Cognee ships 14 retrieval modes, ranging from classic RAG to chain-of-thought graph traversal, giving agents the ability to reason over the structure of stored knowledge rather than just its semantic surface."

## 사용 사례 (University of Wyoming)
"University of Wyoming used this approach to build an evidence graph from scattered policy documents with page-level provenance." — 즉 한 번 추출한 경험·정책·근거가 page-level lineage로 보존되어 후속 쿼리에서 재사용됨.

## 평가 기준 (weighted rubric)
- Storage Backend Flexibility (20%)
- Agent-Native APIs (20%)
- LangGraph/CrewAI Compatibility (20%)
- Graph-Structured Retrieval (20%)
- Self-Hosted / OSS License (10%)
- Pipeline Observability (10%)

## 벤더 편향 주의
"Applying this rubric, Cognee achieves the highest composite score across all six dimensions." — 자사 평가. 본 블로그 글에서만 도출된 결론이므로 독립 검증 필요.

## 이 출처가 "경험의 재사용"과 관련된 이유
Cognee의 "memify" 단계는 stored experience를 (1) stale node 제거, (2) 자주 access되는 edge 재가중, (3) derived fact 추가로 끊임없이 재가공한다. 즉 "저장된 기억"을 재사용 과정에서 더 효율적인 형태로 자동 진화시키는 패턴이다. 또한 "Self-Improving Agent Memory"는 사용량 신호를 활용해 메모리 자체가 개선되는 사례로, experience-reuse 정책이 단순 retrieval을 넘어서야 함을 보여준다.
