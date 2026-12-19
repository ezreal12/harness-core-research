---
id: src-001
fetched_at: 2026-08-24T10:35:00Z
url: https://arxiv.org/html/2601.06007v2
canonical_url: https://arxiv.org/abs/2601.06007
source_type: paper
title: "Don't Break the Cache: An Evaluation of Prompt Caching for Long-Horizon Agentic Tasks"
authors: ["Elias Lumer", "Faheem Nizar", "Akshaya Jangiti", "Kevin Frank", "Anmol Gulati", "Mandar Phadate", "Vamse Kumar Subbiah"]
organization: PricewaterhouseCoopers, U.S.
published_or_released: 2026-01 (v2)
relevance_axes: ["05"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "WebFetch full text via arxiv.org html endpoint, no auth needed."
---

# 원문 발췌 / 본문

## 초록

> 본 논문은 주요 LLM 제공자들에서 prompt caching을 장기(long-horizon) 에이전트 과제에 대해 포괄적으로 평가한 첫 연구로, 비용·지연 이점을 정량화하고 캐싱 전략을 비교한다.

## 평가 대상

- 제공자: OpenAI, Anthropic, Google
- 모델: GPT-5.2, GPT-4o, Claude Sonnet 4.5, Gemini 2.5 Pro
- 벤치마크: DeepResearch Bench (PhD급 연구 과제 100개, 22개 분야)
- 에이전트 프레임워크: Deep Agents (LangChain)
- 시스템 프롬프트: 10,000 토큰 / 500+ 에이전트 세션

## 함께 측정된 메트릭

1. API 비용 (USD per session, 모든 호출 합산)
2. Time-to-first-token (TTFT) – 스트리밍 응답 기준

## 방법론

- 조건당 40개 독립 세션 (n=40)
- UUID로 정확한 prefix cache 경계 통제
- 4개 cache 조건: No Cache, Full Context, System Prompt Only, Exclude Tool Results
- warmup call + 조건 간 24시간 이상 대기로 캐시 오염 차단
- 독립 표본 t-test (α=0.05)

## 핵심 결과

**비용 절감 (대체로 일관)**
| 모델 | 최적 전략 | 비용 절감 |
|---|---|---|
| GPT-5.2 | Exclude Tool Results | 79.6% |
| Claude Sonnet 4.5 | System Prompt | 78.5% |
| GPT-4o | System Prompt | 45.9% |
| Gemini 2.5 Pro | System Prompt | 41.4% |

**지연 (TTFT) 개선 (변동 큼)**
- 범위 6.1%–30.9%
- GPT-4o Full Context는 −8.8% 회귀
- GPT-5.2는 Exclude Tool Results에서 13.0%
- Claude Sonnet 4.5는 20–23% 일관

**Ablation**
- 프롬프트 크기 500 → 50,000 토큰에서 비용 절감이 10–45% → 54–89%로 선형 확장
- 도구 호출 3–50회 범위에서 GPT-5.2의 비용 절감은 77–81%로 안정

## 핵심 권고

1. naive 풀-컨텍스트 캐싱보다 전략적 경계 통제가 우수
2. 동적 콘텐츠 (timestamp, user info)는 system prompt 말미에 배치
3. 동적 도구 결과는 캐시에서 제외해 낭비적 cache write 회피
4. 제공자 최소 임계치 (1,024–4,096 토큰) 미만에서는 캐싱이 작동하지 않음
5. System Prompt Only 캐싱이 비용+지연 양쪽에서 가장 안정적

## 다중 메트릭 통합 발견

> 비용 최적 전략과 지연 최적 전략이 일치하지 않음 – 예컨대 GPT-5.2는 지연은 Exclude Tool Results, 비용은 System Prompt. naive 풀-컨텍스트 캐싱은 동적 도구 결과가 불필요한 cache write를 유발해 지연을 역설적으로 늘릴 수 있음.

# 우리 프로젝트와의 연결

> (5) 다중 메트릭(품질·토큰·지연·캐시)+노출 평가의 가장 직접적인 한 사례. 캐시 hit ratio만 보지 않고 비용-지연 두 축을 패러미터로 다루며, 동적 콘텐츠가 캐시 효율을 깎는 메커니즘을 정량화함. 우리 "흐름 압축과 캐시·민감정보 노출을 함께 측정" 요구에 가장 가까운 인용 사례.

# 추후 검증 필요

> DeepResearch Bench 자체 품질 점수와의 동시 측정(quality × cache × latency)이 명시되어 있지 않음. 본문 직접 재확인 시 본문 결과 표 전체와 ablation 절의 p-value 보강 필요.
