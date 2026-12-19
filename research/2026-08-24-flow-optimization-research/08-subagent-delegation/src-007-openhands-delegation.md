---
id: src-007
fetched_at: 2026-08-24T01:00:00Z
url: https://github.com/OpenHands/software-agent-sdk/blob/main/examples/01_standalone_sdk/25_agent_delegation.py
canonical_url: https://github.com/OpenHands/software-agent-sdk/blob/main/examples/01_standalone_sdk/25_agent_delegation.py
source_type: oss-code
title: OpenHands Software Agent SDK — 25_agent_delegation example
authors: ["OpenHands"]
organization: OpenHands
published_or_released: 2025
relevance_axes: ["08"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: GitHub file fetched directly.
---

# 원문 발췌 / 본문

The file `25_agent_delegation.py` shows how a main agent can delegate tasks to specialized sub-agents that run in parallel, then merge results.

## Key Components

### 1. LLM Configuration
```python
llm = LLM(
    model=os.getenv("LLM_MODEL", "gpt-5.5"),
    api_key=os.getenv("LLM_API_KEY"),
    base_url=os.environ.get("LLM_BASE_URL", None),
    usage_id="agent",
)
```

### 2. Sub-Agent Factories
Two specialized agents are created via factory functions, each with focused skills and no tools:

- **`create_lodging_planner`** — finds London lodging with budget-friendly options
- **`create_activities_planner`** — designs time-efficient London itineraries

Each uses `AgentContext` with a `Skill` and a `system_message_suffix` to specialize behavior.

### 3. Registration
Sub-agents are registered using `register_agent()` with a `name`, `factory_func`, and `description`. Then `register_builtins_agents()` is called for default agent types.

### 4. Main Agent
```python
main_agent = Agent(
    llm=llm,
    tools=[Tool(name=TaskToolSet.name)],
    tool_concurrency_limit=2,
)
```
The main agent has access to the `TaskToolSet` tool for spawning sub-agents, with a concurrency limit of 2.

### 5. Delegation Flow
The conversation sends a message asking the agent to delegate lodging and activities tasks **in parallel** to sub-agents, then write results to `london_trip_report.txt`:

```python
conversation.send_message("""
Let's plan a trip to London...
Please use the task tool to handle these two tasks in parallel.
""")
conversation.run()
```

A follow-up message continues delegation:
```python
conversation.send_message(
    "Ask the lodging sub-agent what it thinks about Covent Garden."
)
```

## How Delegation Works

1. Sub-agents run **independently** and return results to the main agent
2. The main agent **merges analyses** into a consolidated report
3. Context propagation happens via the `AgentContext` (skills + system suffix) passed to each sub-agent factory
4. The `DelegationVisualizer` displays the orchestration
5. Costs can be tracked via `conversation.conversation_stats.get_combined_metrics().accumulated_cost`

## Notable Pattern

Each sub-agent has `tools=[]` — they're meant to use their **internal knowledge** rather than external tools, keeping responses focused and concise.

# 우리 프로젝트와의 연결

(2) lineage + (5) 다중 메트릭+노출에 직접 연결. OpenHands는 위임 패턴을 "도구 한 개"(`TaskToolSet`)로 추상화했고, 서브에이전트 컨텍스트는 부모의 `AgentContext`에서 복제된 prefix/suffix/Skill로만 합성된다 — 이는 lineage에서 "원본 컨텍스트 → 서브에이전트 컨텍스트" 변환 함수가 매우 단순(사실상 prefix 추가)함을 보여준다. 동시에 `conversation_stats.get_combined_metrics().accumulated_cost`는 (5)의 다중 메트릭 통합을 위한 직접 시그널이다.

# 추후 검증 필요

- blocking parallel 외에 비동기/스케줄링 패턴이 SDK 0.x 이후로 어떻게 추가되었는지.
- `AgentContext` 전파 시 system_message_suffix 외에 어떤 키가 서브에이전트별로 오버라이드 가능한지.
