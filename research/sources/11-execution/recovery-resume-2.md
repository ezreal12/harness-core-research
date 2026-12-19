---
url: https://arxiv.org/html/2511.03690v2
title: The OpenHands Software Agent SDK: A Composable and Extensible Foundation for Production Agents (arXiv:2511.03690 v2)
fetched_at: 2026-08-31
source_type: arxiv
relevance: recovery-resume
authors: ["Xingyao Wang", "Simon Rosenberg", "Juan Michelini", "Calvin Smith", "Hoang Tran", "Engel Nyst", "Rohit Malhotra", "Xuhui Zhou", "Valerie Chen", "Robert Brennan", "Graham Neubig"]
year: 2026
venue: MLSys 2026 (accepted)
---

# The OpenHands Software Agent SDK: A Composable and Extensible Foundation for Production Agents

Authors are from OpenHands team (xingyao@grahambenh.ai 등). **Accepted at MLSys 2026.** Submitted 5 Nov 2025 (v1); last revised 22 Apr 2026 (this version v2). DOI: https://doi.org/10.48550/arxiv.2511.03690.

## Abstract

> "Agents are now used widely in the process of software development, but building production-ready software engineering agents is a complex task. Deploying software agents effectively requires flexibility in implementation and experimentation, reliable and secure execution, and interfaces for users to interact with agents. In this paper, we present the OpenHands Software Agent SDK, a toolkit for implementing software development agents that satisfy these desiderata. … Compared with existing SDKs from OpenAI, Claude and Google, OpenHands uniquely integrates native sandboxed execution, lifecycle control, model-agnostic multi-LLM routing, and built-in security analysis. We validate the architecture empirically: production deployment data shows that V1 substantially reduces system-attributable failures over V0 with **negligible event-sourcing overhead**, and evaluations across multiple models and benchmarks demonstrate strong agent performance."

## V0 → V1 Evolution

V0 was monolithic, sandbox-centric. Two processes (agent + sandbox) could diverge in state. Multi-tenant resource spikes (mass webpage screenshots) crashed other agents. Local CLI workflows required duplicated MCP and tool implementations, diverging from the sandbox path.

V1 design principles:

- **Optional isolation.** Run locally by default; switch to sandbox when needed. Single-process default aligns with MCP assumptions.
- **Stateless by default, one source of truth for state.** All components (agents, tools, LLMs) immutable and validated at construction. Only mutable entity is `ConversationState`. Enables deterministic replay and stable long-term recovery.
- **Strict separation of concerns.** Agent core decoupled from applications. CLI, Web UI, GitHub App use it as a shared library.
- **Two-layer composability.** Independent deployment packages (SDK, Tools, Workspace, Server) + typed component model (tools, LLMs, contexts).

## Event-sourced state management

At V1's core is an event-sourcing pattern treating all interactions as immutable events appended to a log.

### Event hierarchy

- `Event` (base): immutable structure with type-safe serialization via discriminated unions.
- `LLMConvertibleEvent` → `MessageEvent`, `ActionEvent` (tool calls), `SystemPromptEvent`, `CondensationSummaryEvent`, `ObservationBaseEvent`.
- `ObservationEvent`, `UserRejectObservation`, `AgentErrorEvent` are observations subclasses.
- Internal events (`ConversationStateUpdateEvent`, `CondensationRequest`, `Condensation`, `PauseEvent`) inherit directly from `Event`.

### ConversationState — single source of truth

`Agent`, `Tool`, `LLM` are immutable and serializable; only `ConversationState` is mutable. It maintains:

1. Mutable metadata fields (`agent_status`, `stats`, `confirmation_policy`) stored in the Pydantic model
2. Append-only `EventLog` recording all agent interactions

FIFO lock ensures thread-safe updates via state-only updates and event-based updates.

When persistence is configured, `ConversationState` selectively writes to disk:
- metadata fields serialize to a single `base_state.json` file on each modification
- `EventStore` persists events as individual JSON files to the corresponding directory

> Conversations **resume by loading `base_state.json` and replaying events from the directory, with agents automatically detecting incomplete conversations and continuing from the last processed event.**

Empirical measurements confirm event-sourcing overhead is negligible relative to LLM round-trip times, with sub-millisecond persist latency and **crash recovery under 20 ms** (see §5.2).

## Multi-LLM routing

`RouterLLM` extends `LLM` with `llms_for_routing: dict[str, LLM]`. Subclass overrides `select_llm(messages)`. Example:

```python
class MultimodalRouter(RouterLLM):
    def select_llm(self, messages):
        has_images = any(m.contains_image for m in messages)
        return "primary" if has_images else "secondary"

router = MultimodalRouter(llms_for_routing={
    "primary": LLM(model="claude-sonnet-4-5"),
    "secondary": LLM(model="devstral-small")})
```

## Tool system: Action–Execution–Observation

```python
class ToolDefinition[ActionT, ObservationT](BaseModel):
    action_type: type[Action]
    observation_type: type[Observation]
    executor: ToolExecutor
    def to_mcp_tool(self, ...) -> dict
    def to_openai_tool(self) -> dict       # ChatCompletions
    def to_responses_tool(self) -> dict    # Responses API
```

MCP tools are first-class SDK tools — JSON Schemas translated into `Action` models, results surfaced as `Observation`. `MCPToolDefinition` extends `ToolDefinition`. `MCPToolExecutor` delegates to FastMCP's MCPClient.

### Tool registry and distributed execution

Tools are decoupled from implementations using a registry-based resolution. Tools are represented as lightweight `Tool` specification objects (registered name + JSON-serializable params). `register_tool(name, ToolDefinition)` binds identifier to resolver that reconstructs full definition (including executor) at runtime. Allows tool specs to cross process boundaries as pure JSON, enables lazy instantiation, ensures uniform interface for local and remote execution.

## Agent: stateless event processor

Agents are stateless, immutable specifications (LLM settings, tool specs, security policies, agent content), serializable and transmittable across process boundaries.

Event-driven execution through event-driven loop that processes conversation state step-by-step. Agents emit structured events through callbacks (`on_event(event: Event) -> None`). This design enables:

1. Security interleaving — actions can be reviewed or blocked before execution based on risk analysis
2. Incremental execution — advances one step at a time, supporting pause/resume, recovery from context overflows, and condensation for long conversations
3. Event streaming — intermediate results emitted in real time for UI updates and monitoring

### Sub-agent delegation

> "Hierarchical agent coordination through a delegation tool that demonstrates the extensibility of the tool abstraction. Sub-agents operate as independent conversations that inherit the parent's model configuration and workspace context, enabling structured parallelism and isolation without any changes to the core SDK. The current implementation provides **blocking parallel execution**, implemented as a standard tool in the `openhands.tools` package, where the parent agent spawns and monitors sub-agents until all tasks complete."

## LocalConversation

`Conversation(agent, workspace)`, `send_message()`, `run()`, `pause()`, then `run()` again to resume. `Pausing` automatically persists state and emits a `PauseEvent`, allowing agents to **resume from the same point later**.

## Context window management

`Condenser` drops events and replaces them with summaries whenever history grows too large. Results stored as `CondensationEvent`. Before sending history to LLM, the agent applies condensation events by removing forgotten events and inserting summaries. This lets the SDK preserve the entirety of the event log regardless of condensation while keeping condenser implementations stateless.

`LLMSummarizingCondenser` reduces API costs by up to 2× with no degradation in agent performance.

## Secret Registry

Each conversation maintains its own `SecretRegistry`, ensuring strict per-session isolation. Tools access secrets only at execution time, all secret values appearing in outputs are masked to prevent leakage. Bash Tool scans commands for secret keys, exports referenced ones as environment variables, replaces occurrences in results with constant mask `<secret-hidden>`. Updated mid-conversation locally or through agent server API, supporting live rotation without restarting agents.

## Security and confirmation

Two abstractions: `SecurityAnalyzer` (rates each tool call as low/medium/high/unknown risk) and `ConfirmationPolicy` (determines whether user approval is required before execution). When required, the agent pauses in `WAITING_FOR_CONFIRMATION` state until the user explicitly approves or rejects. Upon rejection it may retry with safer alternatives. Confirmation policy can be updated dynamically mid-session.

## Deployment: local-to-remote

`Conversation` class serves as a factory. With string path or `LocalWorkspace` it returns `LocalConversation` that executes in-process. With `RemoteWorkspace`, it constructs `RemoteConversation` that serializes agent config and delegates to an agent server over HTTP/WebSocket. Both share an identical API.

Minimal example:

```python
from openhands.sdk import LLM, Conversation
from openhands.tools.preset.default import get_default_agent

llm = LLM(model="openhands/claude-sonnet-4-5-20250929", api_key="...")
agent = get_default_agent(llm=llm)
conversation = Conversation(agent=agent, workspace="/path/to/project")
conversation.send_message("Write 3 facts about this project into FACTS.txt.")
conversation.run()
```

## 5 Reliability and Evaluation

### 5.1 Production Reliability: V0 vs V1

> **"A 15-day production comparison shows V1 reduces system-attributable failures by 61% relative to V0, and event-sourcing overhead is negligible."**

### 5.2 Event-sourcing overhead

Sub-millisecond persist latency, crash recovery under 20 ms.

### 5.4 Benchmark Evaluation

Across 14 language models and five benchmark categories — SWE-Bench Verified, GAIA, SWE-Bench Multimodal, SWT-Bench, Commit0 — architecture maintains strong agent performance.

## Discussion: Multi-Tenant Deployment. Limitations.

## 이 출처가 "실패 복구와 안전한 재개"와 관련된 이유

OpenHands SDK의 event-sourced state model은 LLM 에이전트의 회복을 위한 가장 명확한 학술 자료다. (1) crash recovery under 20 ms 라는 정량 측정, (2) base_state.json + event log의 dual-path persistence, (3) `Conversation.pause()` / `run()` 후 같은 지점 재개, (4) CondensationEvent를 통한 long conversation 요약 후에도 전체 event log 보존, (5) V0 대비 61% system-attributable failure 감소. 본문에서 회복의 핵심은 "단일 진실 공급원 + append-only log + replay"이며, 이는 LLM 하네스의 가장 보편화된 회복 패턴을 직접 측정해 입증한다.
