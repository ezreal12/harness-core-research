---
url: https://arxiv.org/html/2511.03690v2
title: The OpenHands Software Agent SDK — Action–Execution–Observation tool contract
fetched_at: 2026-08-31
source_type: arxiv
relevance: side-effect-verification
authors: ["Xingyao Wang", "Simon Rosenberg", "Juan Michelini", "Calvin Smith", "Hoang Tran", "Engel Nyst", "Rohit Malhotra", "Xuhui Zhou", "Valerie Chen", "Robert Brennan", "Graham Neubig"]
year: 2026
venue: MLSys 2026 (accepted)
---

# OpenHands SDK — Action-Execution-Observation tool contract

> 본 자료는 OpenHands SDK의 tool system과 보안/검증 영역을 발췌한다.

## Tool System: Action–Execution–Observation Pattern

The V1 tool system provides a type-safe and extensible framework grounded in an **Action–Execution–Observation pattern**. Tool usage follows a strict contract: the LLM proposes JSON tool calls, which are validated and parsed into Action; these are executed and the results are returned as Observation.

Each tool is defined by three well-separated components:

- **Action** — Specifies the input schema for a tool call. LLM-generated arguments are validated against a Pydantic model before execution, ensuring type safety and preventing malformed requests.
- **Execution** — Implements the tool's actual logic via the `ToolExecutor`, which receives a validated Action and performs the underlying execution.
- **Observation** — Captures the output of the execution, defining a structured return schema, and converting results (or errors) into an LLM-compatible format.

```python
class Action(Schema):
    """Tool input with schema validation."""
    def visualize(self) -> str

class Observation(Schema):
    """Tool output with LLM conversion."""
    def to_llm_content(self) -> str

class ToolDefinition[ActionT, ObservationT](BaseModel):
    action_type: type[Action]
    observation_type: type[Observation]
    executor: ToolExecutor
    def to_mcp_tool(self, ...) -> dict
    def to_openai_tool(self) -> dict       # ChatCompletions
    def to_responses_tool(self) -> dict    # Responses API
```

## MCP integration

MCP tools are treated as first-class SDK tools: their JSON Schemas are automatically translated into Action models, and their results are surfaced as structured Observation. `MCPToolDefinition` extends the standard `ToolDefinition` interface, while `MCPToolExecutor` delegates execution to FastMCP's MCPClient.

External MCP tools behave identically to native tools — validated on input, type-safe at runtime, and serialized for LLM consumption.

## Security and Confirmation

> "AI agents can perform risky actions, making security especially important when they run on a user's machine. To address this, SDK treats security as a first-class concern within the agent's control loop."

Two abstractions form the core of this design:

- **`SecurityAnalyzer`** — rates each tool call as `low`, `medium`, `high`, or `unknown` risk
- **`ConfirmationPolicy`** — determines whether user approval is required before execution based on the action's details and assessed risk

When approval is required, the agent pauses in a special `WAITING_FOR_CONFIRMATION` state until the user explicitly approves or rejects. Upon rejection, it may retry with safer alternatives. The confirmation policy can be updated dynamically during a session, enabling adaptive trust — such as relaxing restrictions for safe, read-only operations like grep.

This architecture separates risk assessment from enforcement, allowing developers define custom `SecurityAnalyzer` and `ConfirmationPolicy` without touching tool executors or core logic. The SDK includes a built-in pair: `LLMSecurityAnalyzer` (appends `security_risk` field to tool calls) and `ConfirmRisky` policy (blocks actions exceeding a configurable risk threshold, default high).

## Event-sourced state for verifiable execution

Every tool action yields an `ActionEvent` and every result yields an `ObservationEvent`. The conversation can later replay through the event log to verify which exact external operations were performed with which inputs and outputs. This is the harness-level foundation for any action verification.

## Secret Registry

`SecretRegistry` provides secure, late-bound, and remotely manageable credentials for tool execution. Each conversation maintains its own instance, ensuring strict per-session isolation. Tools access secrets only at execution time, and all secret values appearing in outputs are masked to prevent leakage. For example, the Bash Tool scans commands for secret keys, exports the referenced ones as environment variables, and replaces their occurrences in results with a constant mask `<secret-hidden>`. New custom sources can be added to integrate with external secret stores. All secrets are redacted during serialization and can be encrypted with a configurable cipher. They can also be updated mid-conversation.

## 이 출처가 "외부 효과의 성공 여부 확인"과 관련된 이유

OpenHands SDK의 Action-Execution-Observation 패턴은 외부 효과 검증의 견고한 사례다. (1) Action 단계에서 Pydantic schema로 LLM 출력을 검증해 malformed 외부 호출을 차단, (2) Execution 단계에서 type-safe `ToolExecutor`로 실제 외부 효과 발생, (3) Observation 단계에서 LLM이 다시 읽을 수 있는 구조화된 결과로 외부 효과 결과를 캡처. 여기에 `SecurityAnalyzer` + `ConfirmationPolicy`로 high-risk 동작에 대해서는 사용자 승인을 강제하고, 모든 실행이 event log로 영구 보존되어 재실행-재검증 가능하다. 외부 효과의 "성공 여부"는 (a) Pydantic 검증, (b) executor의 structured return, (c) LLM-readable observation, (d) event-sourced replay의 네 겹으로 확인된다.
