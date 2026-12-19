---
id: src-012
fetched_at: 2026-08-24T01:00:00Z
url: https://github.com/microsoft/autogen/discussions/7144
canonical_url: https://github.com/microsoft/autogen/discussions/7144
source_type: forum
title: Handling shared state across multi-agent conversations in AutoGen
authors: ["Arpan Wanve (OP)", "Vladyslav Shapovalov", "Jovan Marinovic", "Petrus Pennanen"]
organization: Microsoft AutoGen (community discussion)
published_or_released: 2024-2025 (community)
relevance_axes: ["08"]
already_in_landscape: no
duplicate_of:
reliability: community
access_notes: GitHub discussion thread; direct fetch. Contains community answers only, no maintainer guidance.
---

# 원문 발췌 / 본문

## Shared State in Multi-Agent AutoGen Conversations

The GitHub discussion #7144 features a question from Arpan Wanve about managing shared state across multi-agent conversations, with three community replies. No official documentation or core team guidance is presented in this thread.

## The Original Problem

Wanve describes state being "spread throughout the messages exchanged between the agents and the application's business logic," making it difficult to trace agent decisions or reproduce behavior. They mention evaluating a shared specification/state approach alongside AutoGen through an orchestration tool called "Zenflow."

## Community Approaches

**Vladyslav Shapovalov** suggests three patterns:
1. A shared specification/state where agents "operate on a structured shared state that's explicitly read and written"
2. Stigmergy-based coordination where "agents can operate asynchronously without waiting for responses"
3. Typed state transitions with "explicit state schemas that agents can read/modify"

They reference a production system at `KeepALifeUS/autonomous-agents`.

**Jovan Marinovic** promotes a "locked blackboard" pattern in their `network-ai` TypeScript framework, featuring:
- Propose → Validate → Commit workflow to prevent race conditions
- Priority-based preemption (levels 0-3) for concurrent writes
- A full audit trail with "agent ID, timestamp, and cryptographic signatures"

They note an AutoGen adapter exists and mention "315 tests passing, zero dependencies, MIT licensed" at `jovanSAPFIONEER/Network-AI`.

**Petrus Pennanen** reports using a "file-based shared state layer" where each agent has a workspace but reads from a common file. Key practical insights:
- Separating "agent-local scratchpad" from "team-visible state"
- A 1-hour TTL pruning strategy for old context
- Rate limit coordination via a shared error log
- A recommendation that "eventual consistency with short TTLs worked better than locks or transactions"

## Gaps

The thread contains no mention of specific AutoGen built-ins such as context variables, GroupChat shared state, or `GroupChatManager` features. All guidance is community-sourced, and no AutoGen maintainer has responded in the visible comments.

# 우리 프로젝트와의 연결

(1) atlas + (4) counterfactual replay에 연결. AutoGen 본체는 "공유 상태"에 대한 일급 API를 제공하지 않기 때문에 사용자가 직접 패턴(blackboard, typed schema, 파일 기반)을 얹는 사례가 커뮤니티에 누적되어 있다 — 우리 atlas는 AutoGen 흐름을 비교할 때 "내장 공유 상태 없음"을 명시적으로 기록하고, 사용자가 덧붙인 패턴을 별도 lineage 레이어로 표현해야 한다. 또한 "1시간 TTL" 같은 운영 파라미터는 (4) counterfactual replay에서 제거·대체 변수로 직접 쓰인다.

# 추후 검증 필요

- AutoGen `GroupChatManager` / `context_variables`가 0.2.x 이후로 어떤 일급 API로 노출되었는지 — 본 토론 이후의 공식 문서 갱신 여부.
- 커뮤니티가 제시한 세 패턴(blackboard / typed schema / file-based)을 단일 코드베이스에서 모두 재현 가능한지.
