---
id: src-006
fetched_at: 2026-08-24T01:00:00Z
url: https://github.com/langchain-ai/langgraph/issues/3115
canonical_url: https://github.com/langchain-ai/langgraph/issues/3115
source_type: forum
title: Issue in Stream Execution When Using Command within a Subgraph
authors: ["langchain-ai/langgraph contributors"]
organization: LangChain
published_or_released: 2025
relevance_axes: ["08"]
already_in_landscape: no
duplicate_of:
reliability: community
access_notes: GitHub issue thread; direct fetch.
---

# 원문 발췌 / 본문

## Propagating State from Subgraph to Parent Graph in LangGraph

## Overview

LangGraph supports state propagation from a subgraph back to its parent graph using `Command.PARENT`. When a node in a subgraph returns a `Command` with `graph=Command.PARENT`, the update is applied to the parent graph's state and execution jumps to the specified parent node.

## The Issue (#3115)

A bug was reported around streaming behavior when using `Command` inside a subgraph. Two problems were identified:

### 1. Subgraph state not propagated to parent
When `subgraph_node_1` updates `foo` via `Command.update`, this update was not appearing in subsequent parent-graph stream events.

### 2. Final subgraph node output missing
The execution result at `subgraph_node_2` (which used `graph=Command.PARENT`) was not displayed in the streamed output.

## Actual Output vs Expected Output

**Actual (with `Command`):**
```
((), {'node_name': '__start__'})
((), {'node_name': 'node_1'})
(('node_2:...',), {'node_name': 'node_1'})
(('node_2:...',), {'node_name': 'subgraph_node_1', 'foo': 'Update at subgraph_node_1!'})
((), {'node_name': 'subgraph_node_2'})
((), {'node_name': 'node_3'})
```

**Expected (matching the non-`Command` version):**
```
((), {'node_name': ['__start__']})
((), {'node_name': 'node_1'})
(('node_2:...',), {'node_name': 'node_1'})
(('node_2:...',), {'node_name': 'subgraph_node_1', 'foo': 'Update at subgraph_node_1!'})
(('node_2:...',), {'node_name': 'subgraph_node_2', 'foo': 'Update at subgraph_node_1!'})
((), {'node_name': 'subgraph_node_2', 'foo': 'Update at subgraph_node_1!'})
((), {'node_name': 'node_3', 'foo': 'Update at subgraph_node_1!'})
```

## Workaround

In the working version, the subgraph used direct state returns (no `Command`) and explicit edges:
```python
subgraph_builder.add_edge("subgraph_node_1", "subgraph_node_2")
subgraph_builder.add_edge("subgraph_node_2", END)
main_builder.add_edge("node_1", "node_2")
main_builder.add_edge("node_3", END)
```

## Status

The issue was closed. The reproduction uses `langgraph`, `langchain_core 0.3.31`, and Python 3.11.9 on Linux.

# 우리 프로젝트와의 연결

이 이슈는 (6) 블랙박스 관측의 정확한 가치를 보여준다. 동일 시나리오에서도 `Command.PARENT` 사용 여부에 따라 외부로 흐르는 stream 이벤트가 달라진다 — 즉 핸드오프 관측 프로토콜은 "구현 패턴"까지 식별하지 않으면 lineage를 재구성할 수 없다. 우리 atlas는 핸드오프 이벤트의 기대 시퀀스를 명시적으로 캡처해, 실제 stream과 diff를 비교하는 도구를 만들 여지가 있다.

# 추후 검증 필요

- 이슈가 닫혔다는 표시 이후의 fix 버전과 changelog 항목.
- `Command.PARENT` + streaming이 안정화된 정확한 버전.
