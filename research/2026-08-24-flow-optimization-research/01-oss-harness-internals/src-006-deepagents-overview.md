---
id: src-006
fetched_at: 2026-08-24T10:30:00Z
url: https://docs.langchain.com/oss/python/deepagents/overview
canonical_url: https://docs.langchain.com/oss/python/deepagents/overview
source_type: documentation
title: "Deep Agents overview (LangChain OSS docs)"
authors: []
organization: LangChain
published_or_released: access only
relevance_axes: ["01"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: WebFetch of docs page. 본문 발췌는 fetch 시점 노출 텍스트 기반.
---

# 원문 발췌 / 본문

DeepAgents는 “agent + 애플리케이션 구축의 가장 쉬운 길”이며 “file system for context management, subagent-spawning, long-term memory의 built-in capability”를 제공.

## Architecture

“agent harness”로 포지셔닝 — “다른 agent 프레임워크와 동일한 코어 tool-calling 루프 + 실제 작업에 신뢰할 수 있게 만드는 built-in capability”. LangChain core 빌딩 블록 위에 구축, LangGraph runtime으로 durable execution·streaming·human-in-the-loop 지원. 4개 capability category:

1. **Execution environment** — tools, virtual filesystem, permissions, code execution
2. **Context management** — skills, memory, summarization, prompt caching
3. **Delegation** — subagent spawning, task planning
4. **Steering** — human-in-the-loop approval

## Virtual Filesystem

설정 가능한 virtual filesystem을 ship — pluggable backend(in-memory, local disk, LangGraph store, composite, custom). 빌트인 tools: `ls`, `read_file`, `write_file`, `edit_file`, `delete`, `glob`, `grep`, `execute`. 특히 `read_file`은 “multimodal content blocks를 반환해 비-텍스트 파일(이미지·비디오·오디오·문서) 지원”. Filesystem permissions는 “first-match-wins” 선언 규칙.

## Planning Tools

v0.7부터 opt-in. `TodoListMiddleware`로 추가되며 `write_todos` 도구를 제공. 상태 `'pending'`, `'in_progress'`, `'completed'` 지원, agent state에 영속화.

## Subagent Delegation

내장 `task` tool이 ephemeral subagent를 spawn — fresh context, 자율 실행, 최종 보고 1회 핸드오프, stateless messaging. `general-purpose` subagent가 기본 활성화. 커스텀 subagent 정의 가능.

## Context Management

4 layer로 관리:

- **Skills** — “agent reads SKILL.md frontmatter at startup, then reads full skill content only when a task needs it” (progressive disclosure)
- **Memory** — 영속 `AGENTS.md` 파일을 startup에 로드
- **Summarization and offloading** — 자동 압축(대화 이력 + 큰 tool result)
- **Prompt caching** — Anthropic/Bedrock 모델의 정적 prompt section 자동 캐싱

## Input Prompt Assembly

문서에 따르면 “input context”는 “System prompt, memory, skills, tool prompts로 에이전트가 시작하는 것을 정의”. 정적 section(기본 지시, memory, skill content)은 매 턴 반복 → Anthropic/Bedrock 모델의 prompt cache 후보.

## Steering

Human-in-the-loop은 `interrupt_on` 파라미터로 LangGraph interrupts 사용 — 도구 이름을 interrupt config에 매핑. 예: `interrupt_on={"edit_file": True}`는 매 edit 전에 승인을 위해 pause.

# 우리 프로젝트와의 연결

(1) atlas: DeepAgents는 4 capability(E/S/D/St) 위에 명확한 시스템 프롬프트 조립 순서가 명시됨 → cross-harness 비교용 atlas의 한 행을 채우는 1차 출처.
(2) lineage: 시스템 프롬프트 조립(custom → base → memory → skills → filesystem → subagent → middleware → HITL)이 결정적 순서로 공개됨 → lineage 그래프가 그대로 그려짐.
(3) 포함/제외 이유: 정적 section cache 후보와 동적 section 분리가 명시 → “왜 캐시 가능한가”가 1차 문서에 보임.

# 추후 검증 필요

- 각 layer의 실제 결합 함수(예: `DeepAgentState`-builder 또는 middleware chain)에서 정확한 string concat 순서.
- `StateBackend` / `FilesystemBackend` / `CompositeBackend` 각각의 디폴트 우선순위와 override 규칙.
- v0.7에서 변경된 planning tool 도입 PR/diff로 이전 버전 대비 컨텍스트 영향.
