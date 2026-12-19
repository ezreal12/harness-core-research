---
id: src-010
fetched_at: 2026-08-24T12:00:00Z
url: https://arize.com/docs/phoenix
canonical_url: https://arize.com/docs/phoenix
source_type: documentation
title: Arize Phoenix — AI Observability & Evaluation Features
authors: []
organization: Arize AI
published_or_released: 2025 (active)
relevance_axes: ["04"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "Phoenix 공식 문서 메인 페이지 발�. Tracing/Datasets/Experiments/Evaluation/Prompt Engineering 5개 영역 발췌."
---

# 원문 발췌 / 본문

## Tracing
- 단일 run을 step-by-step으로 확인; 모델 호출, retrieval, 도구 사용, 커스텀 로직 캡처
- OpenTelemetry (OTLP) 경유 트레이스 수신; LlamaIndex, LangChain, DSPy, Mastra, Vercel AI SDK 등 프레임워크 + OpenAI, Bedrock, Anthropic 제공자 + Python/TypeScript/Java 언어 자동 인스트루먼테이션 제공
- **Span Replay**: 다른 입력으로 LLM 호출을 재실행하여 디버깅

## Datasets & Experiments
- 동일 입력으로 변경 사항을 체계적으로 테스트
- **Run Experiments**: 다른 애플리케이션 버전 비교
- **Create Datasets**: 트레이스 수집 또는 code/CSV 업로드
- **Dataset Evaluators**: 재사용 가능한 자동 평가기 부착

## Evaluation
- LLM 기반·코드 기반·사람 라벨 평가로 출력 점수화, 성능 추적 및 실패 감지
- **LLM-based evaluations**, 커스텀 평가기, 데이터셋 평가기 + Ragas, Deepeval, Cleanlab 통합 지원
- **Human annotations**: UI에서 직접 ground-truth 라벨 부착

## Prompt Engineering / Replay
- 실제 프로덕션 예시로 프롬프트 반복 개선
- **Prompt Management**: 프롬프트 버전·저장·배포
- **Prompt Playground**: 프롬프트·모델 side-by-side 실험
- **Span Replay**: 새 입력 또는 모델 변형으로 트레이스 재실행
- **Prompts in Code**: SDK 경유 환경 간 프롬프트 동기화

## 지원 프레임워크
LlamaIndex, LangChain, DSPy, Mastra, Vercel AI SDK

## 지원 제공자
OpenAI, Bedrock, Anthropic

## 지원 언어
Python, TypeScript, Java

## 핵심 인용

> "Span Replay — replays traces using new inputs or model variants"

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 (4) counterfactual replay에 직접 매핑. Span Replay는 단일 LLM span 단위로 입력을 변형해 재실행 — 우리 atlas가 "특정 조각을 제거·대체해 동일 작업을 다시 실행"하는 counterfactual의 가장 작은 단위와 동일. Ragas/Deepeval/Cleanlab 통합은 (5) 다중 메트릭 자동 평가의 즉시 활용 수단. OTLP 수신은 (6) 블랙박스 관측의 핵심.

# 추후 검증 필요

- Span Replay가 multi-span 트레이스에서 child span 단위로도 작동하는지 별도 페이지 확인.
- Prompt Playground가 모델을 swap할 때 정확히 어떤 속성이 변경되는지(예: `llm.model_name`만, `llm.invocation_parameters` 전체).
