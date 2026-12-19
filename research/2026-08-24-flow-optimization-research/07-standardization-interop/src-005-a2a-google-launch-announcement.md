---
id: src-005
fetched_at: 2026-08-24T11:28:00Z
url: https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/
canonical_url: https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/
source_type: blog
title: A2A: A new era of agent interoperability — Google launch announcement
authors: []
organization: Google
published_or_released: 2025-04-09
relevance_axes: ["07"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "Public Google Developers Blog post. Quoted excerpts only."
---

# 원문 발췌 / 본문

> Agent2Agent (A2A) is a new, open protocol launched by Google that allows AI agents built by different vendors or frameworks to communicate with each other, securely exchange information, and coordinate actions across enterprise platforms. A2A facilitates communication between a "client" agent that formulates tasks and a "remote" agent that acts on those tasks.

**Key capabilities**

- **Capability discovery**: agents advertise capabilities via an "Agent Card" in JSON
- **Task management**: a "task" object with a lifecycle; output is an "artifact"
- **Collaboration**: agents exchange messages containing context, replies, artifacts, or instructions
- **UX negotiation**: messages include "parts" with content types, allowing format and UI negotiation

**Design Principles**

1. Embrace agentic capabilities — supports collaboration in natural, unstructured modalities even when agents don't share memory, tools, or context
2. Build on existing standards — built on HTTP, SSE, and JSON-RPC
3. Secure by default — enterprise-grade auth/authz with parity to OpenAPI schemes
4. Support for long-running tasks — from quick tasks to multi-day research with humans in the loop
5. Modality agnostic — supports audio and video streaming, not just text

**Difference with MCP**

> A2A complements Anthropic's Model Context Protocol (MCP), which provides tools and context to agents. A2A focuses on agent-to-agent collaboration rather than agent-to-tool integration.

**Initial Partners (excerpt)**

- Tech & Platform: Atlassian, Box, Cohere, Intuit, Langchain, MongoDB, PayPal, Salesforce, SAP, ServiceNow, UKG, Workday, Arize, BCG, C3 AI, Chronosphere, Cognizant, Confluent, Cotality, DataStax, Datadog, Elastic, GrowthLoop, Harness, Incorta, JetBrains, JFrog, LabelBox, Neo4j, New Relic, Pendo, PwC, Supertab, UiPath, Weights & Biases
- Services: Accenture, Capgemini, Deloitte, EPAM, HCLTech, KPMG, McKinsey, Quantiphi, TCS, Wipro

> Google is releasing A2A as open source and targeting a production-ready version later in 2025.

# 우리 프로젝트와의 연결

> A2A와 MCP의 역할 분담("agent ↔ tool" vs "agent ↔ agent")은 본 프로젝트의 atlas에 두 축을 동시에 입력해야 함을 시사한다. 특히 `Agent Card`는 "capability discovery"의 표준 표현이므로, 다양한 하네스가 어떤 tool 집합과 어떤 peer agent 집합을 노출하는지 비교하는 출발점이 된다. 50+ 파트너 명단은 (6) black-box 관측 시 어떤 벤더들이 표준을 채택했는지 가용성 지표로 활용 가능.

# 추후 검증 필요

> 2025년 4월 발표 시점의 파트너 명단은 1년 후의 실제 production 사용률과 다르므로, src-006의 LF merger와 src-007 이후 후속 보도(2026년 4월 150+ organization 보도)로 가용성을 보정할 필요.
