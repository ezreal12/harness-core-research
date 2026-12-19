---
url: https://docs.langchain.com/oss/python/langgraph/use-graph-api
title: Use the graph API — Send API for map-reduce and Command for control flow
fetched_at: 2026-08-31
source_type: docs
relevance: parallel-scheduling
authors: ["LangChain Team"]
year: 2026
venue: LangChain Docs (OSS)
---

# Use the graph API

This guide demonstrates the basics of LangGraph's Graph API: composing sequences, branches, loops, the **`Send` API for map-reduce workflows**, and the **Command API** for combining state updates with "hops" across nodes.

## Set up

```bash
pip install -U langgraph
```

## Define and update state

State in LangGraph can be a `TypedDict`, `Pydantic` model, or dataclass. By default graphs have the same input and output schema, and state determines that schema.

```python
from langgraph.graph import StateGraph
from langgraph.graph import START

builder = StateGraph(State)
builder.add_node(node)
builder.set_entry_point("node")
graph = builder.compile()
```

## Process state updates with reducers

Each key in state can have its own reducer. If none is specified, all updates override. For `TypedDict`, annotate fields with reducer functions:

```python
from typing_extensions import Annotated

def add(left, right):
    return left + right

class State(TypedDict):
    messages: Annotated[list[AnyMessage], add]
    extra_field: int
```

LangGraph includes `add_messages` for working with chat models — handles updates to existing messages and short-hands for OpenAI format.

### Bypass reducers with `Overwrite`

In some cases you want to bypass a reducer and directly overwrite a state value. LangGraph provides the `Overwrite` type:

```python
from langgraph.types import Overwrite

def replace_messages(state: State):
    return {"messages": Overwrite(["replacement message"])}
```

> **Warning**: When nodes execute in parallel, **only one node can use `Overwrite` on the same state key in a given superstep**. If multiple nodes attempt to overwrite the same key in the same superstep, an `InvalidUpdateError` will be raised.

## Add retry policies

```python
from langgraph.types import RetryPolicy

builder.add_node(
    "node_name",
    node_function,
    retry_policy=RetryPolicy(),
)
```

By default, retries on any exception except the listed "programming bug" errors.

## Set node timeouts (async-only, langgraph>=1.2)

```python
from langgraph.types import TimeoutPolicy

builder.add_node(
    "call_model",
    call_model,
    timeout=TimeoutPolicy(run_timeout=120, idle_timeout=30),
)
```

## Handle node errors (compensation flow)

```python
from langgraph.errors import NodeError
from langgraph.types import Command, RetryPolicy

def payment_error_handler(state, error):
    return Command(update={"status": f"compensated: {error.error}"}, goto="finalize")
```

## Map-reduce and the Send API

`Send` lets a node route work to one or more downstream nodes dynamically without statically defining every transition.

> "You might know research should fan out and then synthesize, but not how many sources there will be. You might know a supervisor should delegate to workers, but not know which specific workers to use until the task starts. Graphs still need flexibility at runtime."

```python
from langgraph.types import Send, TimeoutPolicy

def fan_out(state: OverallState):
    return [
        Send("process_item", {"item": item}, timeout=TimeoutPolicy(idle_timeout=15))
        for item in state["items"]
    ]
```

If the timeout is omitted on the Send, the target node's timeout (set at `add_node` time) applies — letting you set a default timeout on the node and tighten it for individual calls.

## Access execution info inside a node

`runtime.execution_info` exposes:

| Attribute                 | Type            | Description                                                                                      |
| ------------------------- | --------------- | ------------------------------------------------------------------------------------------------ |
| `thread_id`               | `str \| None`   | Thread ID for the current execution. `None` without a checkpointer.                              |
| `run_id`                  | `str \| None`   | Run ID for the current execution. `None` when not provided in config.                            |
| `checkpoint_id`           | `str`           | Checkpoint ID for the current execution.                                                         |
| `checkpoint_ns`           | `str`           | Checkpoint namespace for the current execution.                                                  |
| `task_id`                 | `str`           | Task ID for the current execution.                                                               |
| `node_attempt`            | `int`           | Current execution attempt number (1-indexed). `1` on the first try, `2` on the first retry, etc. |
| `node_first_attempt_time` | `float \| None` | Unix timestamp of when the first attempt started. Stays the same across retries.                |

## Access drain state inside a node (graceful shutdown)

When a graceful shutdown has been requested, `runtime.drain_requested` is `True`:

```python
async def my_node(state, runtime):
    if runtime.drain_requested:
        return {"status": "skipped", "reason": runtime.drain_reason}
    return {"status": await do_work()}
```

## Add node caching

Node caching is useful in cases where you want to avoid repeating operations.

```python
from langgraph.types import CachePolicy

builder.add_node(
    "node_name",
    node_function,
    cache_policy=CachePolicy(ttl=120),
)
```

Then enable node-level caching for a graph:

```python
from langgraph.cache.memory import InMemoryCache
graph = builder.compile(cache=InMemoryCache())
```

`SqliteCache` is also available.

## 이 출처가 "병렬 실행과 일정 관리"와 관련된 이유

LangGraph의 `Send` API는 그래프 노드 단위 병렬 디스패치의 표준 메커니즘이다 — 같은 노드를 runtime에 결정된 횟수만큼 동시 실행하고, 각각에 다른 input과 timeout을 줄 수 있다. `Overwrite` 경고("병렬 노드가 같은 state 키를 superstep에서 동시에 덮을 수 없다")는 LangGraph가 병렬 실행의 일관성 경계를 명시적으로 정의한다는 증거다. `timeout`을 `Send` 단위로 좁히거나, `cache_policy`로 중복 fan-out의 비용을 줄이는 패턴은 fan-out/fan-in 워크플로우의 실행 일정을 정확히 통제하는 도구다.
