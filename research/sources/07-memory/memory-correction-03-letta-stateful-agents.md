---
url: https://docs.letta.com/v1-sdk/concepts/stateful-agents/
title: "Introduction to Stateful Agents — Letta Docs"
fetched_at: 2026-08-31
source_type: docs
relevance: memory-correction
authors: ["Letta team"]
year: 2026
venue: Letta V1 SDK documentation
---

# Letta Stateful Agents — Memory Editing via API

## 핵심 발췌
> "When LLM agents interact with the world, they accumulate state - learned behaviors, facts about its environment, and memories of past interactions. A stateful agent is one that can effectively manage this growing knowledge, maintaining consistent behavior while incorporating new experiences."
>
> "Letta provides the foundation for building stateful agents through its context management system. In Letta, all state, includes memories, user messages, reasoning, tool calls, are all persisted in a database, so they are never lost, even once evicted from the context window. Important 'core' memories are injected into the context window of the LLM, and **the agent can modify its own memories through tools**."

## Memory를 정정하는 두 경로
1. **Memory tools (에이전트 측)**: `rethink_memory`, `replace_memory`, `insert_memory` 같은 tool call로 block value 직접 수정.
2. **API 직접 (개발자 측)**: `agent.subresources.blocks.update`, `delete` 등 REST/SDK endpoint. unique `block_id`로 식별.

## Memory Block 구성 (stateful)
```python
agent_state.memory.create_block(
    label=target_block_label,
    value=new_memory,
)
agent_state.memory.update_block_value(
    label=target_block_label,
    value=new_memory,
)
```
- 모든 block은 DB에 영속화됨 (`block_id` 고유).
- 컨텍스트 윈도우는 매 호출마다 DB state에서 "compile".
- 블록 단위로 read-only / read-write 제어 가능.

## Multi-Agent 공유 메모리 정정
여러 에이전트가 동일 block을 공유. 한 에이전트의 수정이 다른 에이전트의 컨텍스트에 즉시 반영. sleep-time agent 패턴에서 primary agent 메모리를 백그라운드에서 정정·업데이트 가능.

## Tool-Based Memory Editing 예시 (rethink_memory)
```python
def rethink_memory(agent_state: "AgentState", new_memory: str, target_block_label: str):
    """Re-evaluate the memory in the block, integrating new information."""
    if agent_state.memory.get_block(target_block_label) is None:
        agent_state.memory.create_block(
            label=target_block_label,
            value=new_memory,
        )
    agent_state.memory.update_block_value(
        label=target_block_label,
        value=new_memory,
    )
```

## 이 출처가 "잘못된 기억의 정정"과 관련된 이유
Letta의 공식 docs는 메모리 정정 작업을 두 가지 주체(에이전트 자체 vs 개발자)에 대해 각각 다른 API 경로로 명시한다. 모든 memory 상태가 DB에 영속화되고 `block_id`로 식별되기 때문에, 정정 작업이 "어떤 사실을 누가 어떤 근거로 바꿨는지" lineage를 보존할 수 있다. memory correction이 단순 delete+insert가 아니라 update + version이라는 점, 그리고 multi-agent 환경에서 공유 메모리 정정이 어떻게 전파되는지가 명시된 표준 reference.
