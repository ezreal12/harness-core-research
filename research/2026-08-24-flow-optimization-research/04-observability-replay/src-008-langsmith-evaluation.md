---
id: src-008
fetched_at: 2026-08-24T11:50:00Z
url: https://docs.langchain.com/langsmith/evaluation
canonical_url: https://docs.langchain.com/langsmith/evaluation
source_type: documentation
title: LangSmith Evaluation — Experiments, Datasets, and Online Evaluation
authors: []
organization: LangChain
published_or_released: 2025 (active)
relevance_axes: ["04"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "LangSmith 공식 문서 발췌. 실험·데이터셋·평가 타입 4가지 핵심 개념 발췌."
---

# 원문 발췌 / 본문

## 실험 실행

실험은 데이터셋에서 특정 애플리케이션 버전을 평가한 결과. 실행 방법: 데이터셋에 대해 애플리케이션 실행 + "repetitions, concurrency, caching 설정으로 실행 최적화".

## 데이터 소스

데이터셋은 여러 소스로 구축 가능:
- **수작업 큐레이션 테스트 케이스**
- **과거 프로덕션 트레이스**
- **합성 데이터 생성**

온라인 평가의 경우, 프로덕션 트레이스가 자동 캡처: "각 interaction이 reference outputs 없이 run을 생성". 실패 트레이스는 데이터셋에 다시 추가되어 **피드백 루프** 형성.

## 결과 비교

결과는 여러 실험을 실행하고 4가지 use case에 걸쳐 분석:
- **Benchmarking** — 성능 비교
- **Unit tests** — 컴포넌트 테스트
- **Regression tests** — 회귀 포착
- **Backtesting** — 과거 데이터로 테스트

## 평가 타입

| 타입 | 실행 시점 | 목적 |
|---|---|---|
| **Offline** | 개발 중 | 버전 비교, 벤치마크, 회귀 포착 |
| **Online** | 프로덕션 | 라이브 트래픽에서 이슈 감지, 품질 측정 |

Online evaluator는 개별 run 또는 thread(관련 run의 모음으로 multi-turn 대화 형성) 위에서 실행 가능. 필터·샘플링 비율로 비용 제어.

## 핵심 인용

> "Each interaction creates a run...without reference outputs."

> "Traces that fail can be added back to datasets, creating a feedback loop."

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 (4) counterfactual replay에 직접 매핑. "과거 프로덕션 트레이스"를 데이터셋으로 변환 → 다른 버전/모델/프롬프트로 재실험 → 비교는 정확히 counterfactual replay 워크플로. (5) 다중 메트릭(품질·latency·cost)은 evaluator span이 측정. 백테스팅은 OTel 시맨틱 컨벤션으로 변환된 트레이스의 1차 활용 사례.

# 추후 검증 필요

- SDK가 run 단위로 어떻게 serializes되고 전송되는지 — 별도 페이지(`/annotate-code`) 확인.
- dataset → experiment → comparison의 정확한 API 시그니처(Python/TS) 발췌 필요.
