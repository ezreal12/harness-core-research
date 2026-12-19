---
url: https://arxiv.org/html/2511.03690v2
title: The OpenHands Software Agent SDK — Sub-Agent Delegation and Blocking Parallel Execution
fetched_at: 2026-08-31
source_type: arxiv
relevance: parallel-scheduling
authors: ["Xingyao Wang", "Simon Rosenberg", "Juan Michelini", "Calvin Smith", "Hoang Tran", "Engel Nyst", "Rohit Malhotra", "Xuhui Zhou", "Valerie Chen", "Robert Brennan", "Graham Neubig"]
year: 2026
venue: MLSys 2026 (accepted)
---

# OpenHands SDK — Sub-Agent Delegation and Blocking Parallel Execution

> 본 자료는 OpenHands SDK arXiv 논문에서 멀티 에이전트 위임/병렬 실행 영역을 발췌한다.

## Sub-Agent Delegation

> "The SDK supports hierarchical agent coordination through a delegation tool that demonstrates the extensibility of the tool abstraction. Sub-agents operate as **independent conversations** that inherit the parent's model configuration and workspace context, enabling **structured parallelism and isolation** without any changes to the core SDK."

**"The current implementation provides blocking parallel execution, implemented as a standard tool in the `openhands.tools` package, where the parent agent spawns and monitors sub-agents until all tasks complete."**

This pattern exemplifies how complex coordination behaviors — such as asynchronous delegation, dynamic scheduling, or fault-tolerant recovery — can be implemented entirely as user-defined tools, reinforcing the SDK's design principle for extensibility that advanced agent orchestration requires no modification to the core framework.

## Tool registry and distributed execution

> "SDK supports distributed agent architectures by decoupling tool specifications from implementations using a registry-based resolution mechanism. Because Python executors are non-serializable, tools are represented as lightweight Tool specification objects containing only a registered name and JSON-serializable parameters. Through `register_tool(name, ToolDefinition)`, each identifier is bound to a resolver that reconstructs the full definition — including its executor — at runtime based on conversation context. This allows tool specs to cross process or network boundaries as pure JSON, enables lazy instantiation with environment-specific state (e.g., workspace paths), and ensures a uniform interface for local and remote execution."

## Local conversation lifecycle

`LocalConversation` provides in-process control: `Conversation(agent, workspace)`, `send_message()`, `run()`, `pause()`, then `run()` again to resume. Pause persists state and emits a `PauseEvent`. This means a parent agent can pause to dispatch parallel sub-agents, monitor, then resume synthesis after sub-agents complete.

## Event-sourced state management for parallel runs

The event-sourcing pattern and conversation state design enable safe parallelism: each sub-agent maintains its own `ConversationState` (independent), but the parent's `base_state.json` and event log aggregate outputs deterministically when reconciliation is performed.

### Event hierarchy supports parallel scheduling

- `PauseEvent`: User-requested pause.
- `ConversationStateUpdateEvent`: State field changes.
- `CondensationRequest` / `Condensation`: Compression triggers and results.
- `ActionEvent`: Agent tool calls.
- `ObservationEvent` / `ObservationBaseEvent` subclasses: results.

This allows parallel sub-agents to emit concurrent events that the parent can reorder or filter during replay.

## Minimal example with delegating agent

```python
from openhands.sdk import LLM, Conversation
from openhands.tools.preset.default import get_default_agent

llm = LLM(model="openhands/claude-sonnet-4-5-20250929", api_key="...")
agent = get_default_agent(llm=llm)
conversation = Conversation(agent=agent, workspace="/path/to/project")
conversation.send_message("Write 3 facts about this project into FACTS.txt.")
conversation.run()
```

When the delegating agent decides to fan out, the sub-agents all run in their own `Conversation`, write into shared workspace, then the parent synthesizes the final answer.

## Performance characteristics

> "Empirical measurements on agent traces confirm that event-sourcing overhead is negligible relative to LLM round-trip times, with sub-millisecond persist latency and crash recovery under 20 ms."

This means the overhead of running many parallel sub-agents through event sourcing is bounded — sub-millisecond per event; parallel fan-out cost is dominated by LLM latency, not SDK plumbing.

## 이 출처가 "병렬 실행과 일정 관리"와 관련된 이유

OpenHands SDK는 LLM 에이전트의 fan-out/병렬 실행을 표준 SDK 패턴으로 구현한다. (1) sub-agent delegation이 `openhands.tools`의 표준 tool로 노출되어 누구든 custom scheduling policy를 더할 수 있다, (2) sub-agent가 부모의 LLM 설정과 workspace를 상속받는 structured parallelism, (3) blocking parallel 실행이 부모가 모든 sub-agent를 모니터하는 기본 동작. event-sourced 상태 관리 덕분에 fan-out 후에도 sub-millisecond persist와 20ms 이내 복구가 보장된다. 본문은 SDK 차원의 병렬 실행 일정이 어떻게 crash-safe하게 설계되는지 보여주는 사례다.
