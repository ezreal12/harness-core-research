---
id: src-009
fetched_at: 2026-08-24T10:43:00Z
url: https://inspect.aisi.org.uk/metrics.html
canonical_url: https://inspect.aisi.org.uk/metrics.html
source_type: documentation
title: "Inspect AI – Built-in Scoring Metrics (and what is missing)"
authors: []
organization: UK AI Security Institute (AISI)
published_or_released: 라이브 (현재 시점 접근)
relevance_axes: ["05", "07"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "WebFetch HTML 발췌. GitHub README도 함께 발췌: https://github.com/UKGovernmentBEIS/inspect_ai"
---

# 원문 발췌 / 본문

## 프레임워크 개요

> Inspect는 UK AISI가 만든 LLM 평가용 프레임워크. 프롬프트 엔지니어링, 도구 사용, 다회전 대화, model-graded 평가를 위한 built-in 컴포넌트 제공. 평가 elicitation/scoring 기술을 다른 Python 패키지로 확장 가능. 200개 이상의 pre-built 평가가 포함되어 임의 모델에 즉시 실행 가능.

## Built-in Scoring Metrics

- `accuracy()` – 정답 비율
- `mean()` – 평균 점수
- `var()` – 표본 분산
- `std()` – 표준편차
- `stderr()` – 평균의 표준오차 (clustering 지원)
- `bootstrap_stderr()` – 부트스트랩 기반 표준오차 추정
- `ci()` – 신뢰구간
- `frequency()` – 범주형 점수의 빈도
- `categorical()` – 범주형 카테고리 선언 헬퍼
- `krippendorff_alpha()` – 다중 judge 간 일치도

## Built-in Epoch Reducers

- `mean`, `median`, `mode`, `max`
- `pass_at_{k}` – k epoch 중 적어도 하나 정답 확률
- `pass_k_{k}` – k epoch 모두 성공 확률
- `at_least_{k}` – k개 이상 정답이면 1
- `collect` – 모든 점수 리스트로 보존

## 없음 (해당 페이지 기준)

문서에서 다음 메트릭을 명시하지 않음:
- 토큰 사용량
- 비용
- 지연 / time-to-first-token
- 캐시 hit rate
- 안전 / 프라이버시

> 즉 "Scoring Metrics" 문서는 운영/성능 메트릭이 아니라 **점수 집계·통계에 한정**됨. 토큰/비용/지연/캐시는 별도 log 분석 또는 model configuration에서 다룸.

## 저장소 구조

- 2.6k stars, 671 forks, 19 watchers, 7,502 commits on main
- 173 open issues, 106 open PRs
- MIT license
- 디렉터리: design, docs, examples, scripts, src, tests (TypeScript/React 프론트엔드 submodule)

# 우리 프로젝트와의 연결

> (5) (7) 학술/정부 표준화로 자리잡은 평가 프레임워크가 정확도·통계·epoch reducer 중심으로 설계되어 있고 **운영 메트릭 (token/cost/latency/cache)은 first-class가 아님**. 우리가 "다중 메트릭 동시 보고"를 채택하면 Inspect의 scoring API를 그대로 쓰고 운영 메트릭은 별도 collector로 얹는 패턴이 자연스러움. (7) 표준화 관점에서도 Inspect의 metrics 모델을 우리 atlas의 scoring vocabulary 후보로 차용 검토.

# 추후 검증 필요

> Inspect의 eval log JSON schema가 토큰·비용·지연 필드를 포함하는지 확인. log 분석 페이지(`eval-logs.md` 등)에서 usage 정보를 어떻게 노출하는지 본문 검토 필요.
