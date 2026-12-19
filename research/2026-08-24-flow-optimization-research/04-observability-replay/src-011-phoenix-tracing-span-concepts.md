---
id: src-011
fetched_at: 2026-08-24T12:10:00Z
url: https://arize.com/docs/phoenix/tracing/concepts-tracing
canonical_url: https://arize.com/docs/phoenix/tracing/concepts-tracing
source_type: documentation
title: Arize Phoenix — Span Kinds, Attributes, and Trace Visualization
authors: []
organization: Arize AI
published_or_released: 2025 (active)
relevance_axes: ["04"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "Phoenix tracing concepts 페이지 발췌. 7가지 span kind + 핵심 속성 그룹 + parent_id 계층 구조 발췌."
---

# 원문 발췌 / 본문

## 7가지 OpenInference Span Kind

| Kind | 목적 |
|------|------|
| **CHAIN** | LLM 애플리케이션 단계의 시작/링크 |
| **RETRIEVER** | 데이터 검색 단계 (벡터 스토어, DB 호출) |
| **RERANKER** | 문서 관련성 재순위 (cross-encoder 등) |
| **LLM** | 대규모 언어 모델 호출 |
| **EMBEDDING** | LLM 임베딩 호출 |
| **TOOL** | 외부 도구 호출 (계산기, 날씨 API) |
| **AGENT** | LLM과 도구 호출을 포함, 가이드 추론 |

## 핵심 Span 속성 그룹

**코어 메타데이터:**
- `openinference.span.kind` — span 타입 식별
- `name`, `start_time`, `end_time`, `status.status_code`

**LLM 속성:**
- `llm.model_name`
- `llm.invocation_parameters` (temperature, model 등)
- `llm.input_messages.{i}.message.role`
- `llm.input_messages.{i}.message.content`
- `output.value`

**Retrieval 속성:**
- `input.value` (쿼리)
- `retrieval.documents.{i}.document.id`
- `retrieval.documents.{i}.document.score`
- `retrieval.documents.{i}.document.content`
- `retrieval.documents.{i}.document.metadata`

## Trace & Project 구조

- **Span**: 단일 작업 단위 추적 (name, timing, log messages, attributes)
- **Trace**: 여러 span을 통한 요청 경로; 첫 span이 **root span**, 그 아래 child spans
- **Project**: 한 애플리케이션/서비스에 묶인 traces 컨테이너 — 환경 분리 또는 평가 실행 로깅에 유용

## 핵심 인용

> "Tracing provides visibility into LLM applications, which are often nondeterministic and hard to reproduce locally. Spans can be nested (via `parent_id`) so child spans capture sub-operations and provide deeper context within a request."

## 속성 규칙
- Key는 non-null 문자열
- Value는 non-null string, boolean, float, integer 또는 그것들의 배열
- **시맨틱 컨벤션** 우선 사용 (cross-system 표준화)

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 (6) 블랙박스 관측·(2) lineage에 직접 매핑. `parent_id` 기반 nesting은 lineage atlas의 부모-자식 노드 그래프의 1차 표현. 프로젝트 단위 분리는 환경·평가·프로덕션 트레이스를 같은 백엔드에서 격리하는 패턴 — 우리 atlas가 OSS/제품 SDK를 흡수할 때 동일 모델 적용.

# 추후 검증 필요

- 7개 span kind 표는 OpenInference 전체 10개 kind 중 일부(EVALUATOR, GUARDRAIL, PROMPT 누락) — 전체 10개 검증 필요.
- 예제 JSON 페이로드 전체 코드 발췌 필요.
