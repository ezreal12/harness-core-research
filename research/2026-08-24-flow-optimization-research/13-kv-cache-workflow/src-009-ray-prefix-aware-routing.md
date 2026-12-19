---
id: src-009
fetched_at: 2026-08-24T11:45:00Z
url: https://docs.ray.io/en/latest/serve/llm/user-guides/prefix-aware-routing.html
canonical_url: https://docs.ray.io/en/latest/serve/llm/user-guides/prefix-aware-routing.html
source_type: documentation
title: "Prefix-aware routing — Ray Serve"
authors: []
organization: Anyscale (Ray)
published_or_released: "latest docs accessed 2026-08-24"
relevance_axes: ["13"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "WebFetch 본문 발췌. alpha API 명시."
---

# 원문 발췌 / 본문

**3단계 라우팅 전략 (`PrefixCacheAffinityRouter`):**

1. **Load balance check**
   - 가장 높은 큐 길이와 가장 낮은 큐 길이 차이가 `imbalanced_threshold` 미만이면 prefix cache-aware 라우팅 진행.

2. **Prefix matching strategy** (load 균형 시)
   - **High match rate (≥10% by default)**: 가장 높은 prefix match rate의 replica로 라우팅 (cache hit 극대화)
   - **Low match rate (<10%)**: 가장 낮은 prefix cache utilization의 replica로 라우팅 (활용도 분산)
   - **No prefix data**: 기본 Power of Two Choices 선택

3. **Imbalanced load fallback**
   - 큐 길이 차이가 임계값 초과 시 cache locality보다 load balancing 우선 → 표준 Power of Two Choices로 폴백.

**구현 세부:**
- **Distributed prefix tree actor** — replica별 입력 텍스트 prefix 추적, 자동 eviction 지원, Ray의 detached actor 패턴으로 인스턴스 간 persist.
- **설정 파라미터:**
  - `imbalanced_threshold` (기본: infinity)
  - `match_rate_threshold` (기본: 0.1, 범위 0.0–1.0)
  - `do_eviction` (기본: False)
  - `eviction_threshold_chars` (기본: 400,000)
  - `eviction_target_chars` (기본: 360,000)
  - `eviction_interval_secs` (기본: 10)

**권장 사용 시나리오:**
- 공유 prefix 워크로드 (system prompt, few-shot examples)
- vLLM with APC enabled
- cache hit rate가 perfect load balancing보다 중요한 시나리오

> 메모: alpha API — 정식 stable 전 변경 가능.

# 우리 프로젝트와의 연결

LANDSCAPE 공백 **(1) atlas** 와 **(5) 다중 메트릭+노출** 에 매핑. Ray Serve 라우터는 "prefix match score와 load 균형을 단일 라우팅 정책으로 결합한 구현 사례"이며, 우리 atlas가 기록할 '라우터 정책' 행의 표준 베이스라인이다. 또한 **(3) 포함/제외** 측면에서 match_rate_threshold / imbalanced_threshold라는 두 임계값이 "포함/제외"를 결정짓는 명시적 파라미터라는 점이 우리 관측 스키마에 직접 매핑된다.

# 추후 검증 필요

- API stable 전환 일정
- distributed prefix tree actor의 eviction 정확성 (ray 내부 검증 보고서 필요)
- vLLM APC와 결합 시 hit rate 측정 결과