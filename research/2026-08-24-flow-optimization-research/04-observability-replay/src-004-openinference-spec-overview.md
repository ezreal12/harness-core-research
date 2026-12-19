---
id: src-004
fetched_at: 2026-08-24T11:30:00Z
url: https://arize-ai.github.io/openinference/spec/
canonical_url: https://arize-ai.github.io/openinference/spec/
source_type: documentation
title: OpenInference Specification — OTel-Compliant AI Observability Conventions
authors: []
organization: Arize AI
published_or_released: 2025 (active)
relevance_axes: ["04"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "OpenInference 공식 사양 홈. 데이터 모델, span kind, configuration 요약 발췌."
---

# 원문 발췌 / 본문

## 목적
OpenInference는 AI 관측을 위한 시맨틱 컨벤션 사양이며, OpenTelemetry 위에 구축됨. LLM 호출, 에이전트 추론, 도구 호출, retrieval 작업을 분산 트레이스로 표현하는 방식을 표준화.

## 데이터 모델

- **Traces** — 전체 요청 실행 경로를 표현하는 span 트리 (root span = 에이전트 turn/파이프라인; child = 개별 작업)
- **Spans** — 작업의 원자 단위 (한 LLM 호출, 도구 실행, retrieval, embedding). 각 span은 name, timestamps, `openinference.span.kind`, 속성, status 보유

## Span Kinds
`LLM`, `AGENT`, `CHAIN`, `TOOL`, `RETRIEVER`, `RERANKER`, `EMBEDDING`, `GUARDRAIL`, `EVALUATOR`, `PROMPT`

## 속성
- 점 구분 네임스페이스 타입 key/value (예: `llm.input_messages`, `llm.token_count.prompt`)
- 리스트 값은 인덱스 평탄화
- [Semantic Conventions](https://arize-ai.github.io/openinference/spec/semantic_conventions.html)이 권위 있는 참조

## Configuration
- OpenInference는 환경 변수, 프라이버시 제어, 데이터 마스킹 지원
- "프롬프트와 응답은 자주 개인정보를 포함하므로, **내보내기 전 필드 단위로 마스킹 가능**해야 한다"는 동기 명시

## 인스트루먼테이션 접근
- OpenTelemetry span에 OpenInference의 AI 전용 속성 스키마와 span kind 분류를 채워넣음
- "모든 OpenInference 트레이스는 유효한 OTLP 트레이스"이므로 구현은 OTel span을 **대체하지 않고 확장**

## Replay & Evaluation
- 본 overview는 replay 메커니즘 미기술
- 평가는 다음을 통해 다룸:
  - **Annotations and Evaluations** 사양 — 사람, LLM, 코드 judge의 span-/trace-/session-수준 피드백 지원
  - **Evaluator span kind** — "모델 응답의 자동 평가 (예: LLM-as-judge)"
  - 평가자는 "트레이스가 시스템 간을 이동할 때 평가 대상 작업과 점수/라벨/설명이 함께 연관 유지되어야 한다"

## 핵심 인용

> "every OpenInference trace is a valid OTLP trace"

> "prompts and completions frequently contain personal information and must be maskable before export, with per-field granularity."

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 (6) 블랙박스 관측·(2) lineage에 1차 매핑. OTel 호환 OTLP 트레이스라는 점은 atlas가 다양한 OSS·제품 SDK를 같은 백엔드로 흡수 가능하다는 직접 근거. EVALUATOR span kind는 (5) 다중 메트릭 자동 측정에 1차 키. PII 필드 마스킹은 (9) 민감정보 노출 측정 축의 입력 통제 지점.

# 추후 검증 필요

- Evaluator span의 attributes 정의가 별도 페이지에 있는지 확인.
- Configuration 사양 페이지에서 환경 변수 목록 확인.
