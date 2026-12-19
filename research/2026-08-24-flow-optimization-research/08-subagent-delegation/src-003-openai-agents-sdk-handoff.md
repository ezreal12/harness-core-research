---
id: src-003
fetched_at: 2026-08-24T01:00:00Z
url: https://openai.github.io/openai-agents-python/handoffs/
canonical_url: https://openai.github.io/openai-agents-python/handoffs/
source_type: documentation
title: OpenAI Agents SDK — Handoffs
authors: []
organization: OpenAI
published_or_released: 2025
relevance_axes: ["08"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: Official OpenAI Agents SDK Python documentation page.
---

# 원문 발췌 / 본문

## Overview

Handoffs allow an agent to delegate tasks to another agent, useful when agents specialize in distinct areas (e.g., order status, refunds, FAQs in a customer support app).

**Key representation**: Handoffs are exposed to the LLM as tools. A handoff to `Refund Agent` becomes the tool `transfer_to_refund_agent`.

---

## Creating a Handoff

Every agent has a `handoffs` parameter accepting either a plain `Agent` or a `Handoff` object. When passing plain agents, their `handoff_description` is appended to the default tool description to guide model selection.

### Basic Usage

```python
from agents import Agent, handoff

billing_agent = Agent(name="Billing agent")
refund_agent = Agent(name="Refund agent")

triage_agent = Agent(
    name="Triage agent",
    handoffs=[billing_agent, handoff(refund_agent)]  # either works
)
```

### Customizing via `handoff()` Function

The `handoff()` helper supports these parameters:

- **`agent`**: The destination agent (required).
- **`tool_name_override`**: Replaces the default `transfer_to_<agent_name>`.
- **`tool_description_override`**: Replaces the default description.
- **`on_handoff`**: Callback fired when the handoff is invoked; receives context and optional LLM-generated input.
- **`input_type`**: Pydantic schema for handoff tool-call arguments; parsed payload is passed to `on_handoff`.
- **`input_filter`**: Filters what history the next agent sees.
- **`is_enabled`**: Boolean or callable for dynamic enable/disable.
- **`nest_handoff_history`**: Per-handoff override for the run-level nesting setting.

**Important**: `handoff()` always transfers to the specific agent passed in. For multiple possible destinations, register one handoff per destination.

```python
def on_handoff(ctx: RunContextWrapper[None]):
    print("Handoff called")

agent = Agent(name="My agent")

handoff_obj = handoff(
    agent=agent,
    on_handoff=on_handoff,
    tool_name_override="custom_handoff_tool",
    tool_description_override="Custom description",
)
```

---

## Handoff Inputs

Use `input_type` to capture small, model-generated metadata at handoff time (e.g., `reason`, `priority`):

```python
from pydantic import BaseModel
from agents import Agent, handoff, RunContextWrapper

class EscalationData(BaseModel):
    reason: str

async def on_handoff(ctx: RunContextWrapper[None], input_data: EscalationData):
    print(f"Escalation agent called with reason: {input_data.reason}")

agent = Agent(name="Escalation agent")

handoff_obj = handoff(
    agent=agent,
    on_handoff=on_handoff,
    input_type=EscalationData,
)
```

**Critical distinctions**:
- `input_type` describes the handoff tool-call arguments only. It does not replace the receiving agent's main input or choose a different destination.
- It's separate from `RunContextWrapper.context`, which holds application state.
- For structured input to a nested specialist *without* transferring the conversation, prefer `Agent.as_tool(parameters=...)`.

**When to use `input_type`**: For metadata like `reason`, `language`, `priority`, or `summary` that the model decides at handoff time.

---

## Input Filters

By default, the receiving agent sees the entire conversation history. An `input_filter` function transforms this via a `HandoffInputData` object containing:

- **`input_history`**: History before `Runner.run(...)` started.
- **`pre_handoff_items`**: Items generated before the handoff invocation turn.
- **`new_items`**: Items from the current turn, including handoff call/output.
- **`input_items`**: Optional forwarded items (filter model input while keeping `new_items` intact for session history).
- **`run_context`**: Active `RunContextWrapper`.

**Precedence**: A per-handoff `input_filter` overrides the active `RunConfig.handoff_input_filter` for that specific handoff.

**Nested handoff history** (opt-in beta, disabled by default): When `RunConfig.nest_handoff_history` is enabled, the runner compacts summarizable history into ordered assistant summary segments wrapped in `<CONVERSATION HISTORY>` tags. Provide a custom mapper via `RunConfig.handoff_history_mapper` to override. The opt-in applies only when no custom `input_filter` is set. Use `set_conversation_history_wrappers()` / `reset_conversation_history_wrappers()` to customize the wrapper text.

**Scope note**: Handoffs stay within a single run. Input guardrails apply only to the first agent; output guardrails only to the final-output agent. Use tool guardrails for per-function-tool checks.

### Common Pattern: Remove Tool History

The SDK ships common filters in `agents.extensions.handoff_filters`:

```python
from agents import Agent, handoff
from agents.extensions import handoff_filters

agent = Agent(name="FAQ agent")

handoff_obj = handoff(
    agent=agent,
    input_filter=handoff_filters.remove_all_tools,
)
```

---

## Recommended Prompts

Include handoff instructions in agent prompts using the suggested prefix from `agents.extensions.handoff_prompt.RECOMMENDED_PROMPT_PREFIX`, or call `prompt_with_handoff_instructions()` to append it automatically:

```python
from agents import Agent
from agents.extensions.handoff_prompt import RECOMMENDED_PROMPT_PREFIX

billing_agent = Agent(
    name="Billing agent",
    instructions=f"""{RECOMMENDED_PROMPT_PREFIX}
    <Fill in the rest of your prompt here>.""",
)
```

---

## Agent Loop Transition Summary

1. **Model invocation**: The LLM sees handoff tools alongside other tools.
2. **Tool selection**: Model calls a handoff tool (e.g., `transfer_to_refund_agent`).
3. **`on_handoff` callback**: Fires with context and any parsed `input_type` payload — useful for logging or kicking off data fetches.
5. **History application**: By default, the receiving agent sees the full prior history; `input_filter` can transform this.
6. **Control transfer**: The new agent takes over the conversation and runs its own loop. Guardrails, sessions, and `RunState` track the handoff appropriately.

# 우리 프로젝트와의 연결

(3) 포함/제외 이유에 가장 직접적으로 매핑. OpenAI Agents SDK는 `input_filter`라는 명시적인 제외 메커니즘을 일급 API로 노출하며, `nest_handoff_history`로 자동 합성·요약까지 선택할 수 있다. 같은 도구 안에서 "포함되는 것(input_history/pre_handoff_items/new_items)"과 "제외 가능한 것(input_filter 결과)"이 데이터 단위로 분리되어 있어, 우리 atlas의 lineage 노드에서 핸드오프 필터를 그대로 노드로 기록할 수 있다.

# 추후 검증 필요

- `nest_handoff_history`가 활성화된 상태에서 토큰/지연 측정값을 직접 측정한 외부 벤치마크 존재 여부.
- `on_handoff` 콜백에서 던진 예외가 다음 에이전트의 첫 호출을 막는지, 아니면 우회되는지.
