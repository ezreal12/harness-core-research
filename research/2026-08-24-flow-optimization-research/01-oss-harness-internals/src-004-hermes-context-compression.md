---
id: src-004
fetched_at: 2026-08-24T10:30:00Z
url: https://github.com/NousResearch/hermes-agent/blob/main/website/docs/developer-guide/context-compression-and-caching.md
canonical_url: https://github.com/NousResearch/hermes-agent/blob/main/website/docs/developer-guide/context-compression-and-caching.md
source_type: documentation
title: "Hermes — Context Compression & Caching (developer guide)"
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

## Dual Compression System

두 개의 독립 압축 레이어:

1. **Gateway Session Hygiene (85% 임계값)** — `gateway/run.py`에서 사전-에이전트 안전망. API-reported tokens 부재 시 rough estimate, `len(history) >= 4`일 때만 발동.
2. **Agent ContextCompressor (50% 임계값, configurable)** — `agent/context_compressor.py`. API-reported token 카운트로 정확, in-loop 1차 압축.

## Context Engine (Pluggable)

컨텍스트 관리는 `ContextEngine` ABC 위. 빌트인 `ContextCompressor`가 기본 구현이며 plugin이 교체 가능. `config.yaml`의 `context.engine`으로 config-driven 선택, 3단계 resolution: plugin 디렉터리 → 일반 plugin 시스템 → 빌트인 fallback. 엔진은 자동 활성화되지 않음.

## Compression Algorithm (4 Phases)

- **Phase 1 — Tool result pruning**: 보호 tail 바깥의 오래된 tool result(>200 chars)는 stub 메시지로 치환.
- **Phase 2 — Boundary determination**: 메시지 리스트를 head(system + 첫 exchange, `protect_first_n: 3` hardcoded), middle(요약 대상), tail(token-budget 기반)로 분할. `tool_call`/`tool_result` 쌍이 깨지지 않도록 정렬.
- **Phase 3 — Summary generation**: middle turns을 auxiliary LLM에 structured template(Goal, Constraints, Progress, Decisions, Files, Next Steps, Critical Context)으로 전달. Summary budget = `content_tokens × 0.20`, floor 2,000 / ceiling `min(context_length × 0.05, 12,000)`.
- **Phase 4 — Assembly**: 최종 리스트 = head + summary + tail. `_sanitize_tool_pairs()`로 고아 tool pair 정리.

## What's Included / Excluded

- **항상 보존**: system prompt, 첫 3 메시지, 마지막 최소 20 메시지.
- **� 포함**: 실제(actionable) user message 최소 1개 — 빈 platform echo나 synthetic continuation 행은 카운트 안 됨.
- **압축 횡단 보존**: 안정 system prompt는 영구 cache breakpoint 역할.
- **tail 후보 제외**: lean tail의 오래된 tool result는 1줄 stub + recovery pointer로 강등.

## In-Place Compaction

`compression.in_place: true`(기본)면 compaction은 동일 session id의 live message list를 재작성. 사전 압축 turn은 soft-archive(`active=0, compacted=1`)되고 검색 가능 상태 유지.

## Tail Modes

- **legacy**: `target_ratio` 크기 verbatim tail 유지 (큰 윈도우 모델에서 ~100K+ 토큰).
- **lean**: `2.5% × context window`(floor 10K, cap 25K)에 clamp된 tail. 연속성은 summary에 chunked identifier-preserving digests, anchor index, verbatim user message, `session_search` recovery pointer로 carry.

## Anthropic Prompt Caching

`system_and_3` 전략으로 4 breakpoints 사용: system prompt + 끝에서 rolling 3-message window. 입력 토큰 비용 ~75% 절감.

**Cache markers**: `{"type": "ephemeral"}`(5m 기본 TTL) 또는 `{"type": "ephemeral", "ttl": "1h"}`. string content는 marker를 가진 list로 변환, list content는 마지막 원소에 append, tool message는 native로 받음.

**핵심 패턴**:
- 안정 system prompt가 영구 cache hit 가능하게 함
- Cache hit은 prefix matching 필요 → mid-conversation mutation은 이후 전부 무효화
- 압축 후 system prompt cache는 살아남고 rolling window은 1-2 turn 내에 재구축
- Model identity가 cache key의 일부 → mid-session model swap은 다음 요청의 cache hit을 0으로 만듦

Native Anthropic API 또는 OpenRouter에서 Anthropic Claude 모델에 대해 자동 활성화. `prompt_caching.cache_ttl`로 설정 가능.

## Configuration Surface

모든 압축 설정은 `config.yaml`의 `compression:` 아래: `enabled`, `threshold`, `model_thresholds`(substring 매칭, longest key 우선), `target_ratio`, `tail_mode`, `protect_last_n`, `min_tail_user_messages`, `in_place`.

## Computed Values (200K context, defaults)

- `threshold_tokens` = 100,000
- `tail_token_budget` = 20,000
- `max_summary_tokens` = 10,000

## Caveats

- Summary 모델은 메인 에이전트의 context window보다 작으면 안 됨 (그렇지 않으면 silent failure).
- 중간 context-pressure warning은 모델이 너무 일찍 포기하게 만들므로 제거됨.

# 우리 프로젝트와의 연결

(2) lineage: head/middle/tail 분할 + summary 교체 + tool pair sanitize의 4단계가 결정적이며 boundary 보호 규칙(`protect_first_n=3`, `protect_last_n=20`)이 명시됨 → lineage atlas의 “압축 시점에 어디서 잘렸는가” 노드로 직접 활용.
(3) 포함/제외 이유: 항상 보존/제외 대상이 코드와 설정으로 분리되어 있음 → 제외 이유 기록이 1차 코드 근거와 함께 제공됨. (6) 블랙박스 관측: cache TTL 5m/1h, `system_and_3` 전략, model identity = cache key 부분 등은 외부에서 측정 가능한 cache hit rate 프로토콜의 강한 단서가 됨.

# 추후 검증 필요

- Phase 3 summary 모델이 메인 모델과 다를 때 호출 라우팅 코드(어떤 provider/client로 가는지).
- `_sanitize_tool_pairs()`가 정확히 어떤 고아 케이스(예: tool_call만 남고 tool_result 없는 경우)를 정리하는지 본 함수 시그니처/주석으로 확인.
- `model_thresholds` substring 매칭이 모델 ID 부분 매칭으로 의도치 않은 충돌을 일으키는 사례.
