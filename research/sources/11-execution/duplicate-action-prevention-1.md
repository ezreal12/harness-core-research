---
url: https://docs.langchain.com/oss/python/langgraph/fault-tolerance
title: Fault tolerance — Retries, timeouts and error handlers in LangGraph
fetched_at: 2026-08-31
source_type: docs
relevance: duplicate-action-prevention
authors: ["LangChain Team (Quanzheng Long, Sydney Runkle 외)"]
year: 2026
venue: LangChain Docs (OSS)
---

# Fault tolerance — Retries, timeouts and error handlers in LangGraph

When a node fails—from a slow external API, a transient network error, or an unhandled exception—LangGraph gives you three composable mechanisms to respond:

- **Retries**: automatically re-run failed attempts based on exception type and backoff settings
- **Timeouts**: cap how long a single attempt may run
- **Error handling**: run a recovery function after all retries are exhausted

Use `set_node_defaults` to configure these mechanisms once for all nodes instead of repeating them on every `add_node` call. These compose in a fixed order: when a node attempt raises any exception (including `NodeTimeoutError` from a timeout), the retry policy decides whether to retry. Only after retries are exhausted does the error handler run. For stopping a run cleanly at a superstep boundary and resuming later, see Graceful shutdown. Per-node timeouts and node-level error handlers require `langgraph>=1.2`.

## Retries

```python
from langgraph.types import RetryPolicy

builder.add_node(
    "call_api",
    call_api,
    retry_policy=RetryPolicy(max_attempts=3),
)
```

By default `retry_on` uses `default_retry_on`, which retries on **any** exception except the following (and their subclasses): `ValueError`, `TypeError`, `ArithmeticError`, `ImportError`, `LookupError`, `NameError`, `SyntaxError`, `RuntimeError`, `ReferenceError`, `StopIteration`, `StopAsyncIteration`, `OSError`. For exceptions from popular HTTP libraries such as `requests` and `httpx`, it only retries on 5xx status codes. `NodeTimeoutError` is retryable by default.

Parameters:

| Parameter          | Type                                                                          | Default            | Description                                                                      |
| ------------------ | ----------------------------------------------------------------------------- | ------------------ | -------------------------------------------------------------------------------- |
| `max_attempts`     | `int`                                                                         | `3`                | Maximum number of attempts, including the first.                                 |
| `initial_interval` | `float`                                                                       | `0.5`              | Seconds before the first retry.                                                  |
| `backoff_factor`   | `float`                                                                       | `2.0`              | Multiplier applied to the interval after each retry.                             |
| `max_interval`     | `float`                                                                       | `128.0`            | Maximum seconds between retries.                                                 |
| `jitter`           | `bool`                                                                        | `True`             | Add random jitter to the interval.                                               |
| `retry_on`         | `type[Exception] \| Sequence[type[Exception]] \| Callable[[Exception], bool]` | `default_retry_on` | Exceptions to retry on, or a callable returning `True` for retryable exceptions. |

```python
from langgraph.types import RetryPolicy, default_retry_on

def custom_retry_on(exc: BaseException) -> bool:
    if isinstance(exc, MyCustomError):
        return False
    return default_retry_on(exc)

builder.add_node(
    "call_api",
    call_api,
    retry_policy=RetryPolicy(max_attempts=3, retry_on=custom_retry_on),
)
```

Inside a node, `runtime.execution_info.node_attempt` exposes the current attempt number so a node can switch to fallback after the first attempt fails. `execution_info` also surfaces `thread_id`, `run_id`, `checkpoint_id`, `task_id`, `node_first_attempt_time`.

## Timeouts

```python
from langgraph.types import TimeoutPolicy

builder.add_node(
    "call_model",
    call_model,
    timeout=TimeoutPolicy(run_timeout=120, idle_timeout=30),
)
```

`run_timeout` is a hard wall-clock cap on a single attempt — never refreshed regardless of activity. `idle_timeout` is a progress-resetting cap; under the default `refresh_on="auto"` it resets on state writes, streamed chunks, child-task scheduling, runtime stream-writer calls, any LangChain callback event from the node or its descendants. Set `refresh_on="heartbeat"` to narrow to explicit `runtime.heartbeat()` calls only. When a timeout fires, LangGraph raises `NodeTimeoutError` with `node`, `elapsed`, `kind` (`"idle"` or `"run"`), `idle_timeout`, `run_timeout`. `NodeTimeoutError` is retryable by default — buffer writes from the timed-out attempt are cleared before next retry. With `Send` (map-reduce) you can pass a timeout per dispatched item.

## Error handling (compensation flow)

```python
from langgraph.errors import NodeError
from langgraph.types import Command, RetryPolicy

def payment_error_handler(state: State, error: NodeError) -> Command:
    return Command(update={"status": f"compensated: {error.error}"}, goto="finalize")

builder.add_node(
    "charge_payment",
    charge_payment,
    retry_policy=RetryPolicy(max_attempts=3, retry_on=ConnectionError),
    error_handler=payment_error_handler,
)
```

`NodeError` is a frozen dataclass with `node` (str) and `error` (BaseException). Error handlers fire only after retries are exhausted, or immediately if no retry policy is set. **Failure provenance is checkpointed** — if the graph is interrupted or the process crashes after a node fails but before the handler completes, the handler sees the same `NodeError` context when the graph resumes from its checkpoint. This makes the handler **resume-safe**.

`interrupt()` raised inside a node is NOT routed to the error handler — interrupts use `GraphBubbleUp` to pause graph execution for human-in-the-loop workflows. Subgraph failures surface to the parent node's error handler with the subgraph exception in `error.error`.

## Graph defaults

`set_node_defaults` configures `retry_policy`, `timeout`, `cache_policy`, `error_handler` once for the entire graph. Per-node values always override. Defaults are NOT inherited by subgraphs. `error_handler` defaults apply to regular nodes but not to error-handler nodes (handlers must never catch themselves). `cache_policy` defaults also do not apply to error-handler nodes (caching handler results is unsafe).

## Graceful shutdown

```python
from langgraph.runtime import RunControl
from langgraph.errors import GraphDrained

control = RunControl()
signal.signal(signal.SIGTERM, lambda *_: control.request_drain("sigterm"))

try:
    result = graph.invoke(inputs, config, control=control)
except GraphDrained as e:
    log.info("graph drained: %s", e.reason)
```

Drain is cooperative and operates between supersteps, never preempting work that is already running. Resume a drained run with `graph.invoke(None, config)` using the same `thread_id`. Inside a node you can check `runtime.drain_requested` and `runtime.drain_reason`. `request_drain()` does NOT cancel running asyncio tasks or kill threads — for hard upper bound, pair drain with a graceful timeout and task cancellation.

## Limitations

- **Timeouts are async-only**: sync nodes with a `timeout` are rejected at compile time.
- **One handler per node**: each node can have at most one `error_handler`.
- **Handler failures bubble up**: if the error handler itself raises, the exception propagates as if no handler existed.
- **`set_node_defaults` is not inherited by subgraphs**.

## Flight booking example (Saga compensation)

```python
class BookingState(TypedDict, total=False):
    booking_id: str; passenger: str; flight: str; seat: str
    amount: int; payment_ref: str; ticket_no: str
    completed: Annotated[list[str], operator.add]

def to_compensate(state, error): return Command(
    update={"completed": [f"FAILED:{error.node}"]},
    goto="compensate")

def reserve_seat(state): ...; return {"seat": "12A", "completed": ["reserve_seat"]}
def process_payment(state): ...; return {"payment_ref": "pay_abc123", "completed": ["process_payment"]}
def issue_ticket(state): ...; return {"ticket_no": "TKT-7788", "completed": ["issue_ticket"]}
def compensate(state):
    if "issue_ticket" in state["completed"]: void_ticket(state)
    if "process_payment" in state["completed"]: refund_payment(state)
    if "reserve_seat" in state["completed"]: release_seat(state)
    return Command(goto=END)

graph = (
    StateGraph(BookingState)
    .set_node_defaults(retry_policy=RETRYABLE, error_handler=to_compensate)
    .add_node("reserve_seat", reserve_seat)
    .add_node("process_payment", process_payment)
    .add_node("issue_ticket", issue_ticket)
    .add_node("compensate", compensate)
    .add_edge(START, "reserve_seat")
    .compile(checkpointer=checkpointer)
)
```

This gives per-step backoff retries, an atomic transition into `compensate` once any step's retries are exhausted, and persistent state tracking which steps actually completed so `compensate` only undoes what needs to revert.

## 이 출처가 "중복 행동 방지"와 관련된 이유

LangGraph의 `retry_policy`는 동일 노드 재시도 시 중복된 외부 효과를 만들 수 있는 한계를 정면으로 다룬다 — `retry_on`이 transient(네트워크 오류)와 non-transient(`ValueError`, `SyntaxError` 같은 프로그래밍 버그)를 구분하여 컴파일러 오류에 대해서는 retry가 발동조차 하지 않는다. 또 노드의 `error_handler`가 Saga 패턴을 통해 각 단계를 idempotent하게 compensation하는데, `completed: Annotated[list[str], operator.add]` 같은 persistent state가 이미 실행한 단계만 정확히 보상하도록 보장한다. 이는 retry storm에 의한 중복 결제나 중복 메일 발송을 막는 LLM 에이전트 하네스의 핵심 안전장치다.
