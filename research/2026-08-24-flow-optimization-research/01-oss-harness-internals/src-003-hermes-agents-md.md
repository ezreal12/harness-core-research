---
id: src-003
fetched_at: 2026-08-24T10:30:00Z
url: https://github.com/NousResearch/hermes-agent/blob/main/AGENTS.md
canonical_url: https://github.com/NousResearch/hermes-agent/blob/main/AGENTS.md
source_type: oss-code
title: "hermes-agent AGENTS.md (agent composition contract)"
authors: []
organization: NousResearch / Hermes
published_or_released: access only
relevance_axes: ["01"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: WebFetch of GitHub blob page. 본문 발췌는 fetch 시점 노출 텍스트 기반.
---

# 원문 발췌 / 본문

## Core Agent Loop

`run_conversation()` 내부 — 완전 동기식, 인터럽트 체크·budget tracking·1-turn grace call 포함:

> while (api_call_count < self.max_iterations and self.iteration_budget.remaining > 0) or self._budget_grace_call:
>     if self._interrupt_requested: break
>     response = client.chat.completions.create(model=model, messages=messages, tools=tool_schemas)

메시지는 OpenAI 포맷: `{"role": "system/user/assistant/tool", ...}`.

## Context Loading (Skills)

> Skill slash commands: ... `agent/skill_commands.py`가 `~/.hermes/skills/`를 스캔, **user message**로 주입 (system prompt 아님) — prompt caching 보존 목적.

스킬은 두 평면에서 로드:

- `skills/` — 빌트인, 기본 로드 가능
- `optional-skills/` — `hermes skills install official/<category>/<skill>`로 명시 설치

## System Prompt Assembly — Caching Invariant

> **Per-conversation prompt caching is sacred.** 긴 대화는 매 턴 캐시된 prefix를 재사용. 컨텍스트를 mutate하거나 toolset을 바꾸거나 system prompt를 mid-conversation에 재빌드하면 캐시가 무효화됨.

> Hermes-Agent는 대화 내내 캐시가 유효함을 보장. 다음을 **구현하지 말 것**:
> - 과거 컨텍스트를 mid-conversation 변경
> - toolset을 mid-conversation 변경
> - 메모리 재로드 또는 system prompt mid-conversation 재빌드
>
> 컨텍스트를 변경하는 유일한 시점은 context compression.

system-prompt 상태를 mutate하는 slash command는 기본적으로 **deferred invalidation**(다음 세션부터 적용), `--now` 플래그로 즉시 적용 옵트인.

## Tool Injection

### Footprint Ladder — 선호 노출(least → most)

1. **기존 코드 확장** — 신규 surface 0.
2. **CLI command + skill** — 모델-도구 footprint 0. 기본 선택.
3. **Service-gated tool (`check_fn`)** — 그 외에는 footprint 0.
4. **Plugin** — �타임에 발견.
5. **MCP server (카탈로그)** — 내장 MCP client로 연결.
6. **새 core tool** — 최후 수단. 모든 API 호출에 실림.

### Toolset Wiring

> Auto-discovery: `tools/*.py` 중 top-level `registry.register()` 호출이 있는 파일은 자동 import — 수동 import list 불필요. toolset에의 wiring은 여전히 의도적·수동 단계.

도구는 `_HERMES_CORE_TOOLS`(모든 플랫폼) 또는 `desktop_ui`/`project` 같은 명명 toolset에 등장. 플랫폼 adapter는 base toolset을 선택(Telegram은 `"messaging"`). `_load_enabled_toolsets(platform)`이 적절한 toolset을 매 턴 API 호출의 `tools` 스키마에 접목.

### Surface Capability = Session Property

> toolset이 surface gate. 도구를 `_HERMES_CORE_TOOLS`에 두지 말고 명명 toolset에 넣을 것 — `desktop_ui`, `project`.

> `check_fn`은 reachability 또는 user opt-in에 답하고, surface에 답하지 않음. ... `check_fn` 결과는 process-wide TTL 캐시.

### Schema Generation Timing

> 스키마는 import time에 생성되며, `_apply_profile_override()`가 `HERMES_HOME`을 설정한 *이후*.

### Agent-Level Interception

에이전트-레벨 도구(todo, memory)는 `handle_function_call()` *이전*에 `run_agent.py`가 intercept → 표준 도구 dispatch를 우회.

# Composition 요약

매 턴 안정된 OpenAI-포맷 메시지 배열(system → user → assistant → tool)을 보냄. 시스템 프롬프트는 대화 수명 동안 byte-stable. Skills는 캐시 prefix 보존을 위해 **user message**로 주입 (system 아님). 도구는 `tools/registry.py`에 등록 → 명명 toolset에 wire → 플랫폼 adapter의 `_load_enabled_toolsets(platform)`이 매 턴 API 호출의 `tools` 스키마에 접목.

# 우리 프로젝트와의 연결

(2) lineage: Hermes는 “stable system prompt + 캐시 prefix 보호”가 1차 불변식. 캐시 무효화 회피라는 명시적 목표 때문에 skills가 system이 아닌 user로 주입되고, toolset도 mid-conversation 변경 금지 — lineage 그래프에서 “왜 user slot으로 들어갔는가”가 즉시 보임.
(6) 블랙박스 관측: toolset footprint ladder(0=기존 코드, …, 5=새 core tool)가 외부에서 옵저버블한 “모델-도구 노출 표면” 등급을 정의 → black-box observability 실험에서 노출 측정 단위로 재사용 가능.

# 추후 검증 필요

- `_budget_grace_call`의 종료 조건(예: tool 미호출 시 1회 추가 호출인지, 결과에 따라 강제 종료인지).
- `_HERMES_CORE_TOOLS`의 정확한 구성(모든 platform이 기본으로 받는 tool set).
- toolset 변경이 deferred일 때, 동일 세션에서 다음 user turn까지의 정확한 적용 시점 코드.
