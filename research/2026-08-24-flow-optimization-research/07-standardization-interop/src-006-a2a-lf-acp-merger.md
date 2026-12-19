---
id: src-006
fetched_at: 2026-08-24T11:32:00Z
url: https://lfaidata.foundation/communityblog/2025/08/29/acp-joins-forces-with-a2a-under-the-linux-foundations-lf-ai-data/
canonical_url: https://lfaidata.foundation/communityblog/2025/08/29/acp-joins-forces-with-a2a-under-the-linux-foundations-lf-ai-data/
source_type: blog
title: ACP joins forces with A2A under the Linux Foundation's LF AI & Data
authors: []
organization: LF AI & Data Foundation (Linux Foundation)
published_or_released: 2025-08-29
relevance_axes: ["07"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "Public LF AI & Data community blog post. Quoted excerpts only."
---

# 원문 발췌 / 본문

> The Agent Communication Protocol (ACP), originally launched by IBM Research in March 2025, is merging with the Agent2Agent Protocol (A2A) under the Linux Foundation umbrella.

**Governance outcomes**

- ACP (and the broader BeeAI project) was donated to the Linux Foundation.
- IBM's Kate Blair will join the A2A Technical Steering Committee alongside reps from Google, Microsoft, AWS, Cisco, Salesforce, ServiceNow, and SAP.
- ACP team will wind down active development and contribute its technology to A2A.

**Partners represented on the A2A TSC**

Google, IBM, Microsoft, AWS, Cisco, Salesforce, ServiceNow, SAP

**Scope of the merged protocol**

> A2A is an open standard governing how AI agents communicate and collaborate across frameworks. The merged effort aims to consolidate ACP's capabilities into A2A as a single, more powerful interoperability standard. BeeAI platform (previously ACP-powered) now uses A2A to support agents from any framework.

**Migration paths for ACP users**

- BeeAI framework agents → use A2AServer adapter for A2A compliance.
- External A2A agents into BeeAI apps → use A2AAgent client.

# 우리 프로젝트와의 연결

> 표준화 축의 governance 안정성 신호. 본 프로젝트가 atlas에서 "이 벤더가 어떤 표준을 따르는가"를 기재할 때, 단일 표준(A2A)이 아니라 ACP가 흡수된 사후 표준이 사실임을 기록해야 한다. TSC에 7개 주요 벤더가 포함된다는 사실은 (6) black-box 관측 시 클라이언트/서버 상호운용이 실제로 작동할 가능성을 높이는 신호로 해석할 수 있다.

# 추후 검증 필요

> src-005에서 언급된 50+ 파트너 명단 중 LF AI & Data TSC 7개 벤더 외의 나머지(예: Arize, Datadog, New Relic, Neo4j, JetBrains)는 observability/IDE 측 표준 구현을 맡고 있으므로, OTel/OpenInference와의 공식 liaison 상태를 별도 확인 필요.
