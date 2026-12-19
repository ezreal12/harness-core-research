---
id: src-011
fetched_at: 2026-08-24T10:56:00Z
url: https://www.patronus.ai/ai-agent-development/agentic-memory
canonical_url: https://www.patronus.ai/ai-agent-development/agentic-memory
source_type: blog
title: "Agentic Memory: Types, Management Strategies, and LangGraph Implementation"
authors: []
organization: Patronus AI
published_or_released: 2025-2026
relevance_axes: ["06"]
already_in_landscape: no
duplicate_of: ""
reliability: secondary
access_notes: "벤더 블로그 + LangGraph 구현 예시. agentic memory와 chatbot memory의 차이점 강조."
---

# 원문 발췌 / 본문

> Patronus AI 블로그 — agentic memory의 정의/관리/LangGraph 통합.

## Agentic Memory 정의

"a mechanism that enables AI agents to store, recall, and use information across multiple interactions. It retrieves relevant memories from external persistent storage and injects them into the LLM's context window at inference time."

핵심: **agent itself**가 무엇을 기억/회상/폐기할지 결정. tool calls (`add_memory`, `retrieve_memory`, `update_memory`, `delete_memory`).

## Agentic Memory vs. Traditional Chatbot Memory

| 측면 | Chatbot memory | Agentic memory |
|---|---|---|
| 저장 대상 | raw conversation history | 구조화된 knowledge (facts, preferences, events, learned behaviors) |
| Duration | single session | persists across sessions indefinitely |
| Control | developer-configured buffers | agent-controlled via tool calls |
| Recall | full history injected | selective semantic retrieval |
| Types | single conversation stream | five distinct types |
| Contradictions | no mechanism | overwrite/update capability |
| Scaling | degrades with growth | scales independently of context window |

## 5가지 Memory Types

- **Short-term (Working)**: 현재 세션 임시 작업공간 (대화 이력, 중간 추론, 도구 출력). thread-scoped checkpoint로 구현. 세션 종료 시 clear.
- **Long-term**: 세션 간 persistent. 3 sub-types:
  - **Semantic**: 구조화된 사실 지식 (사용자 선호, 도메인 사실, entity 관계). vector embeddings / knowledge graph / KV store.
  - **Episodic**: 시간 stamp된 로그 (what happened, actions taken, outcomes). case-based reasoning 가능.
  - **Procedural**: 학습된 스킬/규칙/행동 패턴. system prompt 업데이트 또는 executable workflow templates.

## 5가지 Management Strategies

1. **Sliding Window (Truncation)**: 최근 N message만 유지. 단순·효율, 초기 context 손실 위험.
2. **Conversation Summarization**: 주기적 압축. 핵심 사실 보존, 미묘한 디테일 손실.
3. **Fact Extraction**: 사실/entity/선호를 구조화 record로 추출. semantic memory 구축에 이상적.
4. **Retrieval-Augmented Recall**: vector store / KG에 chunk 저장. semantic similarity로 per-turn retrieve. production scale 적합.
5. **Hybrid**: sliding window (즉시) + summarization (중기) + retrieval (장기).

## LangGraph 구현

- **Short-term memory**: `MemorySaver` checkpointer, 단일 thread 내 message history 영속화
- **Long-term memory**: cross-thread KV store `InMemoryStore`, namespaces + keys

핵심 코드 컴포넌트:
- `save_memory` (contradictions overwrite)
- `recall_memories` (namespace 전체 retrieve)
- `delete_memory` (특정 entry)

## Best Practices (production)

- Scope by user/application (namespaces)
- Manage context budgets (token limit + prioritization)
- Decide write timing (hot-path immediate vs. background async)
- Implement hygiene (consolidate, dedupe, prune)
- Add observability (every memory operation log)
- Test retrieval quality (precision, recall)
- Secure sensitive data (access control, encryption, retention)

## Patronus AI 관측성

`Percival` AI debugger — retrieval action, tool invocation, memory reads/writes, internal decisions 추적. `@patronus.traced()` 데코레이터 사용. 에이전트가 memory를 제대로 확인했는지, stored context를 retrieval에 사용했는지, grounded response 생성했는지 trace로 확인 가능.

# 우리 프로젝트와의 연결

(6) 블랙박스 관측 — Patronus Percival이 agent-controlled memory tool calls (`save_memory`, `recall_memories`)를 외부 trace로 노출하는 방식은 본 프로젝트의 관측 가능성 요구와 직접 정렬. (3) 포함/제외 사유 — agent가 자가 관리하는 memory는 "왜 그 memory를 retrieve했는지"가 결정점으로 남고, 이것이 본 프로젝트의 counterfactual replay의 입력. (5) 다중 메트릭 — write timing (hot vs. async)이 latency와 staleness tradeoff를 결정.

# 추후 검증 필요

- LangGraph `MemorySaver` / `InMemoryStore`의 실제 production 사용 사례
- "Procedural memory = system prompt 업데이트"의 정확한 인터페이스
- Percival trace가 memory write까지 가시화하는지, 또는 retrieve만 가시화하는지
