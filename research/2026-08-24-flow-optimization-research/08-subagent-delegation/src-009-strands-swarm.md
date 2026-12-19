---
id: src-009
fetched_at: 2026-08-24T01:00:00Z
url: https://strandsagents.com/docs/user-guide/concepts/multi-agent/swarm/
canonical_url: https://strandsagents.com/docs/user-guide/concepts/multi-agent/swarm/
source_type: documentation
title: Swarm Multi-Agent Pattern — Strands Agents
authors: []
organization: AWS (Strands Agents)
published_or_released: 2025
relevance_axes: ["08"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: Direct fetch of Strands Agents official docs.
---

# 원문 발췌 / 본문

## Overview

A Swarm enables autonomous coordination between agents with shared context and working memory. Key characteristics include self-organizing agent teams, agent-driven coordination, autonomous collaboration without central control, dynamic task distribution, and shared context.

## Shared Context and Memory

The Swarm maintains shared context accessible to all agents, containing:
- The original task description
- History of which agents have worked on the task
- Knowledge contributed by previous agents
- List of available agents for collaboration

Each agent receives a formatted context that includes handoff messages, the user request, previous agent history, shared knowledge from prior agents, and descriptions of available collaborators.

**Python-specific shared state**: A mutable `SharedContext` accumulates key-value pairs across agents, with each agent able to read and write to it.

**TypeScript-specific approach**: Context passes as a serialized JSON text block in the handoff input to the next agent, avoiding cross-agent mutable state.

## Tool-Based Handoff

**Python handoff mechanism**: Each agent is automatically equipped with a `handoff_to_agent` tool for transferring control:

```python
handoff_to_agent(
    agent_name="coder",
    message="I need help implementing this algorithm in Python",
    context={"algorithm_details": "..."}
)
```

**TypeScript handoff mechanism**: Uses structured output schema `{"agentId", "message", "context"}`:
- `agentId` — agent to hand off to (omit to end the swarm)
- `message` — instructions for the next agent
- `context` — optional structured data to pass along

When `agentId` is omitted, `message` becomes the final swarm response.

## The Swarm Tool (Python Only)

The `swarm` tool from `strands-agents-tools` lets agents dynamically create and orchestrate swarms:

```python
from strands import Agent
from strands_tools import swarm

agent = Agent(tools=[swarm], system_prompt="Create a swarm of agents to solve the user's query.")
agent("Research, analyze, and summarize the latest advancements in quantum computing")
```

In this example, the agent uses the `swarm` tool to dynamically create specialized agents (researcher, analyst, technical writer), executes the swarm, and analyzes results.

## Code Examples

### Creating a Swarm (Python)

```python
from strands import Agent
from strands.multiagent import Swarm

researcher = Agent(name="researcher", system_prompt="You are a research specialist...")
coder = Agent(name="coder", system_prompt="You are a coding specialist...")
reviewer = Agent(name="reviewer", system_prompt="You are a code review specialist...")
architect = Agent(name="architect", system_prompt="You are a system architecture specialist...")

swarm = Swarm(
    [coder, researcher, reviewer, architect],
    entry_point=researcher,
    max_handoffs=20,
    max_iterations=20,
    execution_timeout=900.0,
    node_timeout=300.0,
    repetitive_handoff_detection_window=8,
    repetitive_handoff_min_unique_agents=3
)

result = swarm("Design and implement a simple REST API for a todo app")
```

### Safety Mechanisms

Swarms include step limits, execution timeout, node timeout, and repetitive handoff detection. When the trailing window contains fewer unique nodes than the configured minimum, the swarm stops before executing another node, returning a `FAILED` result whose `error` describes the repetitive handoff.

# 우리 프로젝트와의 연결

(1) atlas + (3) 포함/제외 + (6) 블랙박스 관측에 모두 연결된다. Strands는 Python에서는 mutable `SharedContext`로, TypeScript에서는 직렬화된 JSON으로 같은 개념을 두 가지 다른 메커니즘으로 구현한다 — 이는 핸드오프 atlas에서 "언어 런타임 차이"를 lineage 차원으로 표현해야 한다는 직접 근거다. 또한 `repetitive_handoff_detection_window` 같은 명시적 안전 메커니즘은 (6)의 관측 프로토콜이 "이상 패턴"도 정의해야 함을 보여준다.

# 추후 검증 필요

- `SharedContext` 키 충돌 시(last-write-wins 등) 정책이 명시되지 않음 — 코드 확인 필요.
- TypeScript의 직렬화 손실(예: datetime, binary) 가능성.
