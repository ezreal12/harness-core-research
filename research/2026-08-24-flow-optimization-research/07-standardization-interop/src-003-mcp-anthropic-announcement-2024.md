---
id: src-003
fetched_at: 2026-08-24T11:21:00Z
url: https://www.anthropic.com/news/model-context-protocol
canonical_url: https://www.anthropic.com/news/model-context-protocol
source_type: blog
title: Introducing the Model Context Protocol — Anthropic announcement
authors: ["David Soria Parra", "Justin Spahr-Summers"]
organization: Anthropic
published_or_released: 2024-11-25
relevance_axes: ["07"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "Public Anthropic news post; quoted excerpts only"
---

# 원문 발췌 / 본문

> Even the most sophisticated models are constrained by their isolation from data—trapped behind information silos and legacy systems.

> Every new data source requires its own custom implementation, making truly connected systems difficult to scale.

> MCP is a universal, open standard for connecting AI systems with data sources, replacing fragmented integrations with a single protocol.

**Initial components released**

- MCP specification and SDKs on GitHub
- Local MCP server support in Claude Desktop apps
- Open-source repository of MCP servers
- Pre-built servers for Google Drive, Slack, GitHub, Git, Postgres, and Puppeteer

**Adopters cited at launch**

- Block — CTO Dhanji R. Prasanna: MCP "removes the burden of the mechanical so people can focus on the creative"
- Apollo
- Zed, Replit, Codeium, Sourcegraph (development tools)

**Governance**

> MCP was created at Anthropic by David Soria Parra and Justin Spahr-Summers. Anthropic committed to building it "as a collaborative, open-source project and ecosystem."

# 우리 프로젝트와의 연결

> 표준화 축의 시발점. "fragmented integrations → single protocol"이라는 동기는 본 프로젝트의 atlas/lineage 공백(서로 다른 하네스의 동일 스키마 부재)과 정확히 같은 진단이다. 다만 본 프로젝트는 MCP 그 자체가 아니라, MCP로 노출되는 도구·자원이 다양한 하네스 런타임 안에서 어떻게 호출되고 잘리는지를 비교·기록하는 데 초점을 둔다.

# 추후 검증 필요

> 초기 adopter 명단은 2024년 11월 기준이며, OpenAI·Google DeepMind의 후속 합류와 Linux Foundation governance 이관 시점은 src-001, src-002의 spec revision 이력과 교차 확인이 필요.
