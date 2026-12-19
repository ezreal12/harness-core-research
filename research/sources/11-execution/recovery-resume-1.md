---
url: https://docs.langchain.com/oss/python/langgraph/fault-tolerance
title: Fault tolerance — Graceful shutdown (RunControl / GraphDrained) and Resume-safe failures
fetched_at: 2026-08-31
source_type: docs
relevance: recovery-resume
authors: ["LangChain Team (Quanzheng Long, Sydney Runkle 외)"]
year: 2026
venue: LangChain Docs (OSS)
---

# Fault tolerance — Graceful shutdown (RunControl / GraphDrained) and Resume-safe failures

> 본 자료는 같은 LangGraph fault tolerance 페이지 중 graceful shutdown과 resume-safe failure 영역에 집중한다. retry/timeout/error handler 부분은 duplicate-action-prevention-1.md 참조.

## Graceful shutdown

Cooperative shutdown lets you stop an in-flight graph run after the current superstep completes and save a resumable checkpoint. Useful for handling SIGTERM or any external supervisor that needs to reclaim resources without losing work. Per-node timeouts and node-level error handlers require `langgraph>=1.2`.

Create a `RunControl` and pass it as `control=` to `invoke` or `stream`. Call `request_drain()` from any thread to signal that the run should stop.

```python
from langgraph.runtime import RunControl
from langgraph.errors import GraphDrained

control = RunControl()

try:
    result = graph.invoke(inputs, config, control=control)
except GraphDrained as e:
    # The graph stopped early and saved a checkpoint.
    # Resume later with the same config.
    print(f"Drained: {e.reason}")
```

### Drain semantics (between supersteps, never preempting running work)

| Scenario                                           | Behavior                                                                                      |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Node mid-execution                                 | Runs to completion. Drain takes effect on the next superstep.                                 |
| Node with a retry policy currently retrying        | Retry loop runs to exhaustion or success. Drain takes effect after.                           |
| Graph finishes naturally on the same tick as drain | Returns normally. Inspect `control.drain_requested` to distinguish from a normal run.         |
| More supersteps remain                             | Raises `GraphDrained(reason)`. Checkpoint is saved and resumable.                             |
| Subgraph requests drain                            | `GraphDrained` bubbles up through the parent and stops it at its own next superstep boundary. |

### Resume after drain

Resume a drained run with `invoke(None, config)` using the same `thread_id`:

```python
result = graph.invoke(None, config)
```

### Read drain state inside a node

```python
from langgraph.runtime import Runtime

async def my_node(state: State, runtime: Runtime) -> State:
    if runtime.drain_requested:
        return {"status": "skipped", "reason": runtime.drain_reason}
    return {"status": await do_work()}
```

### SIGTERM hook pattern

```python
import signal
from langgraph.runtime import RunControl
from langgraph.errors import GraphDrained

control = RunControl()
signal.signal(signal.SIGTERM, lambda *_: control.request_drain("sigterm"))

try:
    result = graph.invoke(inputs, config, control=control)
except GraphDrained as e:
    log.info("graph drained: %s", e.reason)
    # Resume on next startup with the same config
```

> `request_drain()` does not cancel running asyncio tasks or kill threads. For a hard upper bound, pair drain with a graceful timeout and task cancellation.

## Resume-safe failures (error handlers)

> "Failure provenance is checkpointed. If the graph is interrupted or the process crashes after a node fails but before the handler completes, the handler sees the same `NodeError` context when the graph resumes from its checkpoint."

Specifically the error handler runs in the same execution cycle. When a node fails, the error handler is scheduled immediately alongside any other nodes that were already running in that step.

The transition is atomic — when the original node fails, its `ERROR` write is committed to the checkpoint, and the handler task is scheduled as a new task in the same step. If the host process crashes mid-handler, next time it will resume the run re-schedules the handler, not the original failing node.

## Subgraph failure handling

If a node wraps a subgraph and the subgraph raises an unhandled exception, that exception surfaces to the parent node. If the parent node has an error handler, the handler fires with the subgraph's exception in `error.error`.

## Limitations

- **Timeouts are async-only**: sync nodes with a `timeout` are rejected at compile time.
- **One handler per node**.
- **Handler failures bubble up**: if the error handler itself raises, the exception propagates as if no handler existed.
- **`set_node_defaults` is not inherited by subgraphs**.

## 이 출처가 "실패 복구와 안전한 재개"와 관련된 이유

LangGraph의 두 가지 핵심 회복 메커니즘 — (1) `RunControl` 기반의 cooperative shutdown으로 SIGTERM 같은 외부 신호에 대해 현재 superstep이 끝나는 즉시 멈추고 resumable checkpoint를 남기는 패턴, (2) error handler의 resume-safe 설계 — 는 LLM 에이전트가 시간이 오래 걸리고 외부 효과 사이에서 중단/재시작되는 환경에서 "어디까지 실행됐는지 정확히 알 수 있는 상태에서 이어서 재개"하는 표준 해법을 제공한다. `GraphDrained` 예외와 `invoke(None, config)` 재개 패턴은 production agent 운영에서 필수적인 인터페이스다.
