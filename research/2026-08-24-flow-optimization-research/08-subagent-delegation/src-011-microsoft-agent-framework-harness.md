---
id: src-011
fetched_at: 2026-08-24T01:00:00Z
url: https://learn.microsoft.com/en-us/agent-framework/concepts/harness
canonical_url: https://learn.microsoft.com/en-us/agent-framework/concepts/harness
source_type: documentation
title: Agent Harness | Microsoft Learn
authors: ["westey-m"]
organization: Microsoft (Agent Framework team)
published_or_released: 2026-07-29 (ms.date) / updated 2026-08-12
relevance_axes: ["08"]
already_in_landscape: yes
duplicate_of:
reliability: primary
access_notes: Direct fetch of Microsoft Learn conceptual page. Already listed in LANDSCAPE_AND_SOURCES.md as Microsoft Agent Framework Harness concepts entry.
---

# 원문 발췌 / 본문

# Agent Harness | Microsoft Learn

An *agent harness* is the runtime scaffolding that turns a language model into an agent that can perform work. It drives model and tool calls, manages conversation state and context, applies approval policies, and can keep the agent progressing through a multi-step task.

Agent Framework provides an opinionated, batteries-included Harness for research, coding, data analysis, and other long-running work. You provide a chat client and customize only the capabilities your application needs.

## Architecture

The Harness composes existing Agent Framework building blocks rather than defining a separate agent runtime:

1. **Chat client** — connects the agent to a model.
2. **Chat pipeline** — adds function invocation, message injection, per-service-call history persistence, and optional compaction.
3. **Agent and context providers** — add session-scoped instructions, tools, memory, todo state, operating modes, and optional capabilities.
4. **Middleware and decorators** — add approval handling, observability, and optional bounded looping.
5. **Application UX** — streams responses, displays progress, and collects input such as tool approvals.

The resulting object remains a normal Agent Framework agent: a `HarnessAgent` that derives from `AIAgent` in .NET, or an `Agent` returned by `create_harness_agent` in Python. Its sessions use the same session and context provider abstractions as other agents.

## Harness capability matrix (key subagent-related row)

| Capability | Harness behavior | Canonical guidance |
| --- | --- | --- |
| Background agents | Optional parallel delegation to named child agents. | Background agents |

Background-agent delegation is separate from provider-managed background responses. Background agents run child agents on delegated tasks; background responses poll or resume one provider request by using a continuation token.

## Create a harness agent (Python excerpt)

```python
from agent_framework import create_harness_agent
from agent_framework.openai import OpenAIChatClient

agent = create_harness_agent(
    client=OpenAIChatClient(model="gpt-4o"),
)

session = agent.create_session()
response = await agent.run("Plan a weekend trip to Seattle.", session=session)
print(response.text)
```

`DEFAULT_HARNESS_INSTRUCTIONS` supplies the default harness guidance. `harness_instructions` appears before `agent_instructions`.

## Customize the composition

Disable defaults with options such as `disable_todo`, `disable_mode`, `disable_file_memory`, `disable_web_search`, `disable_tool_auto_approval`, and `disable_compaction`.

Replace built-in providers with `todo_provider` or `mode_provider`, and add providers with `context_providers`. Skills are opt-in through `skills_provider` or `skills_paths`; file access, background agents, shell tooling, and looping are also opt-in.

# 우리 프로젝트와의 연결

기존 LANDSCAPE_AND_SOURCES.md 1차 출처에 이미 등재된 페이지지만, 본 축(08)에서는 "Background agents" 행과 `Background agents` 안내 문서가 **명시적으로 "병렬 위임"을 일급 개념으로 노출**한다는 사실이 중요하다 — 같은 하네스 페이지가 (1) atlas의 한 행으로 등록되어 있고, 08축은 그 행의 "Background agents" 컬럼을 풀어 해석한 자료로 등록한다. (2) lineage에서도 "background agent = 위임 시점에 새 컨텍스트를 받는 자식 에이전트"라는 정의를 추출해 비교 노드로 쓸 수 있다.

# 추후 검증 필요

- Background agents 안내 페이지 본문(별도 URL)에서 "child agent의 컨텍스트는 어디서부터 시작하는가" 명시 여부.
- `context_providers`가 background agent 위임 시 함께 전달되는지 여부.
