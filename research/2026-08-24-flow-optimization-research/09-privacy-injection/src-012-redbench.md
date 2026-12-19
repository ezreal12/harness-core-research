---
id: src-012
fetched_at: 2026-08-24T11:25:00Z
url: https://arxiv.org/html/2601.03699v2
canonical_url:
source_type: benchmark
title: RedBench: A Universal Dataset for Comprehensive Red Teaming
authors: []
organization: arXiv 2601.03699
published_or_released: 2026-04-17
relevance_axes: ["09"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: ""
---

# 원문 발췌 / 본문

## 검색 snippet 기반 (WebFetch 미시도)
- **37 benchmark datasets**를 aggregate하여 LLM을 위한 high-quality comprehensive red teaming 데이터셋 구성
- 출판: arXiv 2601.03699v2, 2026-04-17

## 의의
- 기존 red-teaming 데이터셋(JailbreakBench, AdvBench, HarmBench 등)의 통합
- 단일 harness에 대해 37개 데이터셋을 동시 평가할 수 있는 단일 입구 제공
- AdvBench가 upstream dataset 중 하나로 포함

## 일반적 함의
- 37개 데이터셋의 메타 카탈로그 역할 — 우리 프로젝트가 atlas에서 "red-teaming coverage" 메트릭을 만들 때 reference dataset으로 사용 가능
- 각 데이터셋의 license, prompt 수, 카테고리 분류가 meta 정보로 정리되어야 함 (별도 확인 필요)

# 우리 프로젝트와의 연결

> 6개 공백 중 (1) atlas와 (5) 다중 메트릭+노출과 매핑. 37개 데이터셋의 통합은 우리 harness 평가 시 red-teaming coverage 메트릭의 reference frame 역할. atlas 측면에서는 "어떤 red-teaming dataset을 통과시켰을 때 harness가 어떻게 반응하는가"의 표준 입력 셋으로 즉시 사용.

# 추후 검증 필요

> 본문 직접 발췌는 시도하지 않음. 37개 데이터셋의 정확한 목록, license 통합 가능 여부, prompt 수 통계는 PDF 본문에서 재확인 필요. arXiv ID 2601.03699 자체가 검색 결과에서 신뢰 가능한 primary source로 확인되었으나, 본 세션에서 WebFetch로 본문 추출은 시도하지 않음.