---
id: src-005
fetched_at: 2026-08-24T01:00:00Z
url: https://docs.langchain.com/oss/python/langgraph/use-subgraphs
canonical_url: https://docs.langchain.com/oss/python/langgraph/use-subgraphs
source_type: documentation
title: Subgraphs — LangGraph Python Documentation
authors: []
organization: LangChain
published_or_released: 2025
relevance_axes: ["08"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: Direct fetch of official LangGraph subgraph docs.
---

# 원문 발췌 / 본문

## LangGraph Subgraphs: State Communication

### Two Patterns for Subgraph Communication

**1. Different State Schemas (Call inside a node)**
Use when parent and subgraph have no shared keys. Write a wrapper function that transforms state between them.

**2. Shared State Keys (Add as a node)**
Use when parent and subgraph share keys — pass the compiled subgraph directly to `add_node`. The subgraph reads from and writes to the parent's state channels automatically.

### Key Code Patterns

**Pattern 1 — Wrapper function (different schemas):**
```python
def call_subgraph(state: State):
    subgraph_output = subgraph.invoke({"bar": state["foo"]})
    return {"foo": subgraph_output["bar"]}

builder.add_node("node_1", call_subgraph)
```

**Pattern 2 — Direct node (shared keys):**
```python
builder.add_node("node_1", subgraph)
```

### State Propagation Rules & Edge Cases

- Subgraph nodes cannot access parent or sibling keys unless explicitly passed.
- In the two-level example, the parent node cannot access `my_child_key` or `my_grandchild_key` — it only sees `my_key`.
- Shared keys propagate automatically; private keys stay local to the subgraph.
- Namespace isolation matters for per-thread subgraphs: when invoking multiple per-thread subgraphs in the same node, wrap each in a `StateGraph` with a unique node name to avoid checkpoint collisions.

### Persistence Modes (`checkpointer=` on `.compile()`)

| Mode | Value | Behavior |
|---|---|---|
| Per-invocation (default) | `None` | Fresh state per call; inherits parent for interrupts |
| Per-thread | `True` | State accumulates across calls on same thread |
| Stateless | `False` | No checkpointing; no interrupts or durable execution |

**Important caveat:** Per-thread subgraphs do not support parallel tool calls — use `ToolCallLimitMiddleware` or equivalent to prevent conflicts from simultaneous writes to the same namespace.

### Viewing and Streaming Subgraph State

View subgraph state with `graph.get_state(config, subgraphs=True).tasks[0].state` — requires static discoverability (not available when subgraph is called inside a tool).

Stream outputs using `stream.subgraphs` projection (recommended) or by filtering `stream_events` on `event["params"]["namespace"]`.

# 우리 프로젝트와의 연결

(2) lineage + (3) 포함/제외 + (6) 블랙박스 관측 모두에 직접 연결된다. LangGraph는 두 가지 명시적 모드(공유 키 / 래퍼 함수)와 세 가지 persistence 모드를 노출한다 — 이는 우리 atlas가 "부모↔서브 상태 채널"을 어떻게 표현할지 그 자체로 한 가지 표준을 제시한다. 또한 `stream.subgraphs` projection은 외부에서 핸드오프 시점을 가시화하는 표준 통로가 될 수 있어 (6)에 직접 기여한다.

# 추후 검증 필요

- `Command.PARENT`로 서브그래프가 부모로 직접 업데이트를 푸시할 때의 정확한 의미론(별도 페이지 확인 필요).
- per-thread subgraph와 parallel tool call 충돌이 실제 워크로드에서 얼마나 자주 발생하는지.
