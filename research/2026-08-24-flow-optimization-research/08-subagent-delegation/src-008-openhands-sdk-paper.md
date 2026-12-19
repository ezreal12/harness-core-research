---
id: src-008
fetched_at: 2026-08-24T01:00:00Z
url: https://arxiv.org/html/2511.03690v2
canonical_url: https://arxiv.org/abs/2511.03690
source_type: paper
title: The OpenHands Software Agent SDK: A Composable and Extensible Framework for Agentic Software Development
authors: ["OpenHands team"]
organization: OpenHands (arXiv preprint)
published_or_released: 2025-11 (arXiv v2)
relevance_axes: ["08"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: arXiv HTML version v2 fetched directly.
---

# 원문 발췌 / 본문

## Sub-Agent Delegation in the OpenHands Software Agent SDK

## Architecture of Delegation

Sub-agent delegation is implemented as a **standard tool** within the `openhands.tools` package, rather than as a modification to the core SDK. This exemplifies the SDK's "everything should be composable and safe to extend" principle — advanced orchestration behaviors are built as user-defined tools.

The current implementation provides **blocking parallel execution**:
- The parent agent spawns sub-agents
- The parent monitors sub-agents until all tasks complete
- Each sub-agent operates as an **independent conversation**

## Context Propagated to Sub-Agents

Sub-agents inherit two key pieces of context from their parent:

1. **Model configuration** — the LLM settings used by the parent
2. **Workspace context** — the same workspace environment

This inheritance happens without requiring any changes to the core SDK.

## Key Design Properties

The paper highlights that this pattern:

- Enables **structured parallelism and isolation**
- Requires **no changes to the core SDK**
- Demonstrates how complex coordination — such as **asynchronous delegation, dynamic scheduling, or fault-tolerant recovery** — "can be implemented entirely as user-defined tools"
- Reinforces the SDK's broader claim that "advanced agent orchestration requires no modification to the core framework"

## Broader Agent Composition Context

Delegation sits within a wider composability story:

- The SDK exposes a **typed component model** (tools, LLMs, contexts, agents) that developers can extend or reconfigure declaratively
- The **AgentContext** abstraction centralizes all inputs shaping LLM behavior (prefixes/suffixes, Skill objects) and is propagated through the agent hierarchy
- Agents themselves are **stateless, immutable specifications** that can be serialized across process boundaries, making them naturally composable across the local-to-remote deployment boundary
- The four modular packages (SDK, Tools, Workspace, Agent Server) compose at the deployment level, while typed components compose at the capability level

The pattern also leverages the broader Action–Execution–Observation tool abstraction (§4.4) — delegation is just another tool call returning an observation, fitting the same contract as any other tool.

> Note: The paper identifies coordination mechanisms for **multi-agent collaboration** as a limitation of the current implementation, suggesting further design work is needed beyond the blocking-parallel pattern currently supported.

# 우리 프로젝트와의 연결

(2) lineage와 (6) 블랙박스 관측에 직접 연결된다. OpenHands는 "위임 = 도구 한 개"라는 매우 좁은 정의를 채택했고, 컨텍스트 전파는 부모 모델 설정 + 워크스페이스 두 축으로만 한정된다 — 우리 atlas에서 lineage 노드를 구성할 때 이 둘을 명시적으로 기록하면 OpenHands 흐름 전체를 다른 프레임워크와 같은 스키마로 비교할 수 있다. 또한 "blocking parallel"이 한계라고 명시한 점은 (6) 관측에서 비동기 위임 동작을 추가 비교 변수로 둘 근거가 된다.

# 추후 검증 필요

- 본 논문의 §4.4 Action-Execution-Observation 도구 추상화 본문.
- 본 논문과 다른 절(예: §3 capability composition)에서 AgentContext 전파에 어떤 추가 키가 등장하는지.
