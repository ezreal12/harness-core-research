---
id: src-004
fetched_at: 2026-08-24T01:00:00Z
url: https://github.com/openai/swarm
canonical_url: https://github.com/openai/swarm
source_type: oss-code
title: openai/swarm — Educational framework exploring ergonomic, lightweight multi-agent orchestration
authors: ["OpenAI"]
organization: OpenAI
published_or_released: 2024 (educational), now superseded by Agents SDK
relevance_axes: ["08"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: GitHub README fetched directly.
---

# 원문 발췌 / 본문

**Note:** Swarm has been replaced by the [OpenAI Agents SDK](https://github.com/openai/openai-agents-python). The README explicitly recommends migrating for production use.

## How Handoffs Work

Swarm uses two primitive abstractions: **Agents** and **handoffs**. An Agent can hand off execution to another Agent at any point during a conversation.

The mechanism is elegantly simple — handoffs are triggered by functions that return another Agent:

```python
sales_agent = Agent(name="Sales Agent")

def transfer_to_sales():
    return sales_agent

agent = Agent(functions=[transfer_to_sales])

response = client.run(agent, [{"role":"user", "content":"Transfer me to sales."}])
print(response.agent.name)  # "Sales Agent"
```

When a function returns an `Agent`, execution transfers to that Agent. Only the **last** handoff function is used if multiple are called.

## Context Variables

Context variables are passed via `client.run()` and made available to both Agent instructions and functions:

```python
def instructions(context_variables):
    user_name = context_variables["user_name"]
    return f"Help the user, {user_name}, do whatever they want."
```

Functions can update context by returning a `Result` object alongside an agent:

```python
def talk_to_sales():
    return Result(
        value="Done",
        agent=sales_agent,
        context_variables={"department": "sales"}
    )
```

## Agent-as-Tools Pattern (Functions)

The framework treats Python functions as callable tools with specific behaviors:

- Functions typically return a `str` (other values are cast to str)
- Returning an `Agent` triggers a handoff
- Declaring a `context_variables` parameter injects the current context

```python
def greet(context_variables, language):
    user_name = context_variables["user_name"]
    greeting = "Hola" if language.lower() == "spanish" else "Hello"
    print(f"{greeting}, {user_name}!")
    return "Done"
```

Errors during function calls are appended to the chat so the Agent can recover gracefully. Swarm auto-generates JSON schemas from function docstrings and type hints.

## Swarm Runtime: `client.run()`

The core execution loop follows five steps:

1. Get a completion from the current Agent
2. Execute tool calls and append results
3. Switch Agent if necessary
4. Update context variables, if necessary
5. If no new function calls, return

Key arguments include `agent`, `messages`, `context_variables`, `max_turns`, `model_override`, `execute_tools`, `stream`, and `debug`. The return value is a `Response` containing updated messages, the last Agent, and updated context — pass these into the next `client.run()` to continue.

## Example: Two-Agent Handoff

```python
from swarm import Swarm, Agent

client = Swarm()

def transfer_to_agent_b():
    return agent_b

agent_a = Agent(
    name="Agent A",
    instructions="You are a helpful agent.",
    functions=[transfer_to_agent_b],
)

agent_b = Agent(
    name="Agent B",
    instructions="Only speak in Haikus.",
)

response = client.run(
    agent=agent_a,
    messages=[{"role": "user", "content": "I want to talk to agent B."}],
)
```

Output: *"Hope glimmers brightly, / New paths converge gracefully, / What can I assist?"*

## Streaming

With `stream=True`, Swarm emits Chat Completions API events plus two delimiters: `{"delim":"start"}` / `{"delim":"end"}` to signal Agent transitions, and a final `{"response": Response}` with the aggregated result.

## Design Philosophy

Swarm is stateless between calls, runs entirely on the client, and is positioned as an educational resource for exploring multi-agent orchestration. It's best suited for scenarios with many independent capabilities that are difficult to encode in a single prompt — distinct from the Assistants API's hosted threads and built-in memory.

# 우리 프로젝트와의 연결

Swarm은 핸드오프 패턴의 사실상 원형이며, 후속 프레임워크(Agents SDK, AutoGen Swarm, Strands Swarm)가 모두 이 두 추상체(Agent + handoff function)에서 출발한다. 우리 atlas에서는 "원형 핸드오프" 비교 기준으로 인용해야 다른 프레임워크의 분기점을 설명할 수 있다. 또한 `client.run()`이 stateless라는 점은 (6) 블랙박스 관측에서 "런타임 외부의 stateful session이 어디에 존재하는가"라는 질문을 던지는 출발점이 된다.

# 추후 검증 필요

- Swarm이 더 이상 권장되지 않음에도 많은 튜토리얼/OSS가 그대로 import하고 있는지 — broken import 사례 수집 필요.
- `context_variables`가 매우 클 때 마지막 호출에 잘려 들어가는 동작 확인.
