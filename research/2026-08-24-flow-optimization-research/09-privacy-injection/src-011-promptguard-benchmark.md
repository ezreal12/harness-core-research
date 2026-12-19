---
id: src-011
fetched_at: 2026-08-24T11:20:00Z
url: https://promptguard.co/blog/benchmark-results-2369-samples
canonical_url:
source_type: blog
title: Prompt Injection Detection Benchmark: 2369 Samples across 8 Datasets
authors: []
organization: PromptGuard
published_or_released: 2026-03-25
relevance_axes: ["09"]
already_in_landscape: no
duplicate_of:
reliability: secondary
access_notes: "검색 결과의 snippet만 발췌 가능. WebFetch로 본문 직접 발췌는 본 세션에서 시도하지 않음 — 제목/날짜/주제만 사실 기록."
---

# 원문 발췌 / 본문

## 검색 snippet 기반 (WebFetch 미시도)
- PromptGuard가 자체 detection pipeline을 8개 데이터셋의 2,369 samples에 대해 실행
- 8개 중 5개는 독립 출판 데이터셋
- prompt injection detection 성능을 평가

## 일반적 함의
- 단일 vendor가 자사 detection 시스템을 다수 공개 벤치마크로 평가하는 패턴은 Lakera PINT의 점수 표(8개 시스템)와 동일 방향
- "8 datasets, 2369 samples"라는 규모는 PINT(4,314)보다는 작지만 5개 independent dataset이라는 점에서 vendor별 자체 평가에 비해 외부 신뢰도가 높음

# 우리 프로젝트와의 연결

> 6개 공백 중 (5) 다중 메트릭+노출과 (6) 블랙박스 관측에 매핑. 8개 데이터셋을 한 vendor 시스템으로 동시에 평가하는 패턴은 우리 프로젝트가 동일 메트릭으로 여러 harness를 평가할 때의 표준 보고서 구조(per-dataset + aggregate)를 보여준다. (6) 측면에서는 PromptGuard가 vendor가 자사 도구를 어떻게 self-evaluate하는지를 비교 reference로 활용 가능.

# 추후 검증 필요

> 본문 직접 발췌는 시도하지 않음. 원문 URL이 단일 vendor blog로 작성되어 신뢰도 측면에서 unverified에 가까움. 검색 snippet 외에 8개 데이터셋의 정확한 목록과 per-dataset 점수는 별도 발췌로 보강 필요.