---
id: src-003
fetched_at: 2026-08-24T10:35:00Z
url: https://github.com/letta-ai/letta
canonical_url: https://github.com/letta-ai/letta
source_type: oss-code
title: "Letta (formerly MemGPT) — Stateful Agents with Memory"
authors: []
organization: Letta (formerly MemGPT, UC Berkeley spinout)
published_or_released: "active repo, last referenced 2026"
relevance_axes: ["06"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "GitHub repo landing page. 24.4k stars, 2.6k forks, Apache-2.0."
---

# 원문 발췌 / 본문

> GitHub README 발췌 — 메모리 아키텍처는 검색 결과(WebSearch)와 Cognee 비교 글(src-010)을 통해 보완.

## Repository positioning (verbatim summary)

- "Letta (formerly MemGPT) is a platform for building stateful agents with memory that can learn and improve over time."
- 활성 코드베이스는 `letta-ai/letta-code`로 이동: "agent harness, interactive terminal UI, App Server, channels, and the runtime used by the desktop and web apps."
- 본 repo는 landing page이며, retired V1 서버는 `archive` 브랜치.

## 설치/실행 (README)

- `npm install -g @letta-ai/letta-code`
- `letta` (terminal UI 실행)
- `letta server` (App Server 실행)

## 접근 채널

- Desktop app (macOS / Windows / Linux)
- chat.letta.com (브라우저)
- Slack, Telegram, Discord, custom channels
- Letta Agent SDK (TypeScript)
- Letta Cloud (cross-device memory persistence)

## 메모리 아키텍처 (WebSearch 보완, src-010 발췌에서 인용)

- **Block-based memory**: core, archival, recall의 3-tier 구조
- **에이전트 자가 관리**: tool calls(`core_memory_replace`, `core_memory_append`, `archival_memory_insert`, `archival_memory_search`, `conversation_search`)로 에이전트가 메모리를 편집
- **graph traversal 미지원** (Cognee 비교에 따르면)
- 백엔드: PostgreSQL + pgvector (검색 결과 기준)

## Repository stats

- 24.4k stars, 2.6k forks, 7,471 commits
- Topics: ai, ai-agents, llm, llm-agent
- License: Apache-2.0

# 우리 프로젝트와의 연결

MemGPT(src-001)에서 출발해 product화한 후속. Letta가 메모리 기능을 harness 자체의 일부로 흡수했다는 점에서 MemoHarness(src-002)와 같은 책임 흡수 패턴의 전형. (6) 블랙박스 관측 — 외부에서 Letta 인스턴스의 memory block 변경 시점을 어떻게 관측할 것인지가 본 프로젝트의 미해결 과제.

# 추후 검증 필요

- `letta-ai/letta-code`의 실제 코드에서 tool 호출이 harness 외부로 노출되는지 (또는 내부 블랙박스로 남는지)
- 메모리 block schema의 정확한 필드
- multi-agent 모드의 메모리 공유 모델
