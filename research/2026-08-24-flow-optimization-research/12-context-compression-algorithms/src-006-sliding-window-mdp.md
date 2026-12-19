---
id: src-006
fetched_at: 2026-08-24T11:10:00Z
url: https://arxiv.org/abs/1805.10066
canonical_url: ""
source_type: paper
title: A Sliding-Window Algorithm for Markov Decision Processes with Arbitrarily Changing Rewards and Transitions
authors: ["Pratik Gajane", "Ronald Ortner", "Peter Auer"]
organization: Montanuniversität Leoben
published_or_released: 2018-05-25
relevance_axes: ["12"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "WebFetch로 arxiv 초록 발췌. PDF 본문 regret bound 공식은 미확보."
---

# 원문 발췌 / 본문

## 문제 설정
- 시간에 따라 상태 전이 확률과 보상 함수가 모두 변하는 **비정상(non-stationary) MDP**.
- 표준 stationary MDP 알고리즘 (Q-learning, UCB 등)은 여기서 실패한다.

## 제안 알고리즘
- **Sliding-window 접근**: 최신 W timestep만 사용해 추정치 갱신.
- 슬라이딩 윈도우 크기 W의 최적값 특성 분석 포함.

## 이론적 보장
- 최적 비정상(non-stationary) 정책 대비 **regret bound** 증명.
- **하위 단계 수의 sample complexity bound**.
- 최적 윈도우 크기에 대한 분석.

## 실증
- 이론 분석을 뒷받침하는 실험 결과.

## 응용 의의 (우리 프로젝트 맥락)
- 본 프로젝트의 "컨텍스트 압축"은 **비정상(non-stationary) stream**이다 — 매 턴마다 새로운 토큰·도구 결과가 들어오고 보상(작업 성공률)이 변할 수 있다.
- Sliding-window 기반 압축(SWCC 같은 기법)이 왜 합리적인가의 **이론적 토대**를 이 논문이 제공한다.
- 이론적 regret bound는 압축으로 인한 정보 손실의 최악 비용을 정량화하는 1차 기준이 된다.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 **(4) counterfactual replay**와 가장 직접 연결된다.
"압축 윈도우 W가 너무 작으면 → 컨텍스트 손실로 보상 손실"이라는 트레이드오프를 regret bound로 표현할 수 있다.
본 프로젝트의 평가에서 "압축 윈도우 크기 vs 작업 성공률" 그래프를 그릴 때, 이 논문의 regret bound 곡선이 이론적 하한선으로 활용 가능.
또한 **(5) 다중 메트릭** 평가에서 "압축 비율 + regret" 2축을 동시에 측정해 알고리즘을 비교하는 새로운 평가 차트를 만들 근거를 제공한다.

# 추후 검증 필요

- PDF 본문에서 regret bound 공식 정확히 발췌 (O(√T) vs O(T^{2/3}) 등).
- 윈도우 크기 W = f(T) 명시적 공식 (현재 초록만 확보).
- "최적 비정상 정책"이 stationary baseline 대비 어떻게 정의되는지.