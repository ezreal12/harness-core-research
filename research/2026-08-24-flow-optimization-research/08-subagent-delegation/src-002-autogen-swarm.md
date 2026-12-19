---
id: src-002
fetched_at: 2026-08-24T01:00:00Z
url: https://microsoft.github.io/autogen/stable//user-guide/agentchat-user-guide/swarm.html
canonical_url: https://microsoft.github.io/autogen/stable/user-guide/agentchat-user-guide/swarm.html
source_type: documentation
title: Swarm — AutoGen AgentChat User Guide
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

## Context Propagation

Swarm operates as a group chat where all participant agents share the same message context. Like `SelectorGroupChat` and `RoundRobinGroupChat`, agents broadcast responses so every participant sees the full conversation history.

## HandoffMessage Mechanism

The speaker at each turn is selected based on the most recent `HandoffMessage` in the context. Agents must be capable of generating `HandoffMessage` to signal delegation. For `AssistantAgent`, the `handoffs` argument declares which agents it can delegate to, and `Handoff` can customize message content and behavior.

Under the hood, the `AssistantAgent` uses the model's tool-calling capability to generate handoffs. Because of this, the model must support tool calling. If the model permits parallel tool calling, multiple handoffs may be generated simultaneously, which can cause unexpected behavior. To prevent this, disable parallel tool calling on the model client (e.g., set `parallel_tool_calls=False` on `OpenAIChatCompletionClient` or `AzureOpenAIChatCompletionClient`).

## Process Summary

1. Each agent can generate `HandoffMessage` to declare delegations (via `handoffs` for `AssistantAgent`).
2. Initial speakers evaluate the task and decide locally whether (and to whom) to hand off.
3. On `HandoffMessage`, the receiving agent takes over with the same message context intact.
4. Execution continues until a termination condition is met.

## What's Preserved Across Handoffs

- The complete shared message context (all prior messages)
- The underlying task state
- Tool execution history visible to all agents

## Termination Behavior

Handoffs to `"user"` halt execution and wait for user input. When the user responds, a `HandoffMessage` (with `source="user"` and `target=<original requesting agent>`) is fed back into the team, routed to the agent that requested input.

## Example Code (Customer Support)

```python
from typing import Any
from autogen_agentchat.agents import AssistantAgent
from autogen_agentchat.conditions import HandoffTermination, TextMentionTermination
from autogen_agentchat.messages import HandoffMessage
from autogen_agentchat.teams import Swarm
from autogen_agentchat.ui import Console
from autogen_ext.models.openai import OpenAIChatCompletionClient

def refund_flight(flight_id: str) -> str:
    """Refund a flight"""
    return f"Flight {flight_id} refunded"

model_client = OpenAIChatCompletionClient(model="gpt-4o")

travel_agent = AssistantAgent(
    "travel_agent",
    model_client=model_client,
    handoffs=["flights_refunder", "user"],
    system_message="""You are a travel agent.
    The flights_refunder is in charge of refunding flights.
    If you need information from the user, you must first send your message, then you can handoff to the user.
    Use TERMINATE when the travel planning is complete.""",
)

flights_refunder = AssistantAgent(
    "flights_refunder",
    model_client=model_client,
    handoffs=["travel_agent", "user"],
    tools=[refund_flight],
    system_message="""You are an agent specialized in refunding flights.
    You only need flight reference numbers to refund a flight.
    You have the ability to refund a flight using the refund_flight tool.
    If you need information from the user, you must first send your message, then you can handoff to the user.
    When the transaction is complete, handoff to the travel agent to finalize.""",
)

termination = HandoffTermination(target="user") | TextMentionTermination("TERMINATE")
team = Swarm([travel_agent, flights_refunder], termination_condition=termination)

task = "I need to refund my flight."

async def run_team_stream() -> None:
    task_result = await Console(team.run_stream(task=task))
    last_message = task_result.messages[-1]

    while isinstance(last_message, HandoffMessage) and last_message.target == "user":
        user_message = input("User: ")
        task_result = await Console(
            team.run_stream(task=HandoffMessage(source="user", target=last_message.source, content=user_message))
        )
        last_message = task_result.messages[-1]

await run_team_stream()
await model_client.close()
```

The trace shows context preservation in action: the `flights_refunder` retains awareness of the original user request "I need to refund my flight" when it processes the refund for flight `507811`, and the `travel_agent` retains the full thread when it issues the final `TERMINATE`.

# 우리 프로젝트와의 연결

(2) lineage + (3) 포함/제외 이유 + (6) 블랙박스 관측에 모두 연결. Swarm은 "공유 메시지 컨텍스트"가 모두에게 보이도록 강제하므로, 모든 컨텍스트 조각이 각 LLM 호출에 도달하는 경로가 동일하다 — 이는 라인 추적에는 유리하지만 토큰 비용과 민감정보 노출 측면에서는 가시화되어야 할 위험도 함께 만든다. "parallel_tool_calls 비활성화 권고"는 관측 일관성을 깨는 실패 모드 예시로 직접 활용 가능.

# 추후 검증 필요

- `HandoffMessage`가 다른 메시지 타입(도구 호출·함수 결과)과 섞일 때 관측 도구(OpenTelemetry 등)가 노이즈 내는지.
- `termination_condition`이 평가되는 정확한 시점(각 에이전트 응답 후인지, 메시지 합성 후인지).
