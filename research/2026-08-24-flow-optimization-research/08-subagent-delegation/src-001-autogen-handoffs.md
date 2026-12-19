---
id: src-001
fetched_at: 2026-08-24T01:00:00Z
url: https://microsoft.github.io/autogen/stable//user-guide/core-user-guide/design-patterns/handoffs.html
canonical_url: https://microsoft.github.io/autogen/stable/user-guide/core-user-guide/design-patterns/handoffs.html
source_type: documentation
title: Handoffs — AutoGen Core User Guide
authors: []
organization: Microsoft (AutoGen project)
published_or_released: 2025 (stable docs)
relevance_axes: ["08"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: Stable AutoGen docs page; direct fetch.
---

# 원문 발췌 / 본문

## Mechanism
Handoffs use **special tool calls** that return a topic type string (e.g., `"SalesAgent"`), then publish a `UserTask` message to that topic. This delegates the task to another agent rather than executing the tool locally.

> "let agent delegate tasks to other agents using a special tool call"

## Data Structure Passed
**`UserTask`** (Pydantic model) containing `context: List[LLMMessage]` — the full chat history as a list of typed LLM messages (UserMessage, AssistantMessage, FunctionExecutionResultMessage, etc.).

```python
class UserTask(BaseModel):
    context: List[LLMMessage]
```

## Context Propagation
When a delegate tool is called, the receiving agent gets an **enriched context** that includes:
1. The original `message.context` (full chat history)
2. An `AssistantMessage` containing the `FunctionCall` (source = originating agent type)
3. A `FunctionExecutionResultMessage` with content like `"Transferred to {topic_type}. Adopt persona immediately."`

```python
delegate_messages = list(message.context) + [
    AssistantMessage(content=[call], source=self.id.type),
    FunctionExecutionResultMessage(content=[FunctionExecutionResult(
        call_id=call.id,
        content=f"Transferred to {topic_type}. Adopt persona immediately.",
        is_error=False, name=call.name)]),
]
```

## Session/Correlation
- All topic IDs in a session share the same `source` key (the session UUID)
- Agents receive messages only on their subscribed topic type (via `TypeSubscription`)
- Each session creates distinct agent instances via `register` factory pattern

## Example Tool Definition
```python
def transfer_to_sales_agent() -> str:
    return sales_agent_topic_type

transfer_to_sales_agent_tool = FunctionTool(
    transfer_to_sales_agent,
    description="Use for anything sales or buying related."
)
```

## What's Preserved Between Agents
- Complete message history (user inputs, prior agent responses, tool calls/results)
- Function call that triggered the handoff (visible to receiving agent)
- Persona-adoption instruction in the function result
- Session correlation via shared topic source key

## Key Difference: Delegate vs Regular Tools
- **Regular tools**: execute locally, results fed back to same agent's next LLM call
- **Delegate tools**: publish `UserTask` to target topic, agent's `handle_task` returns (done), responsibility transfers entirely

## Advantages Over OpenAI Swarm
1. Scales to distributed runtime
2. Flexible custom agent implementations
3. Natively async API for UI integration

# 우리 프로젝트와의 연결

이 자료는 6개 연구 공백 중 (2) lineage(컨텍스트 조각이 원본에서 요약·재작성·도구 변환을 거쳐 모델 입력에 도달한 경로)와 (6) 블랙박스 관측에 직접 매핑된다. AutoGen의 `UserTask` 구조와 `delegate_messages` 합성 절차는 부모↔서브 컨텍스트 핸드오프 시점에 어떤 메시지가 보존·합성·잘리는지를 라인 단위로 보여준다.

# 추후 검증 필요

- `UserTask.context`가 매우 길어질 때 AutoGen 런타임이 자동 절단·요약하는지(현재 코드는 그대로 전달만 함).
- `TypeSubscription` 기반 fan-out에서 메시지 순서가 여러 세션에 걸쳐 어떻게 보존되는지.
