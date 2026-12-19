---
id: src-010
fetched_at: 2026-08-24T10:44:00Z
url: https://redis.io/blog/ai-agent-benchmarks/
canonical_url:
source_type: blog
title: "AI agent benchmarks: Where they fall short & why your infrastructure matters"
authors: ["Jim Allen Wallace"]
organization: Redis
published_or_released: 2026-03-23 (updated 2026-03-24)
relevance_axes: ["05"]
already_in_landscape: no
duplicate_of:
reliability: secondary
access_notes: "WebFetch HTML 본문 발췌. 본문에 인용된 arxiv ID 2601.11044, 2502.18836, 2602.22442, 2602.16763, 2512.04123 등은 별도 1차 검증 권장."
---

# 원문 발췌 / 본문

## 핵심 질문

> LLM이 추론 벤치마크에서 90%를 받았어도, 그 위에 만든 에이전트가 실제로 항공권을 예매하고, 중간에 API 오류에서 복구하고, 세 번째 턴에서 고객이 뭐라 했는지 기억할 수 있는가?

## 모델 벤치마크 vs 에이전트 벤치마크 (4 차원)

1. **다단계 과제 완성 vs 단일 턴 응답**: AgencyBench (arxiv 2601.11044)에서는 워크플로 평균 ~100만 토큰, 90 도구 호출
2. **도구 사용 & 환경 상호작용**: HumanEval은 unit test 통과 여부만 체크; 에이전트 벤치는 실제 환경에서 도구 선택·순서·실행
3. **시간 계획 vs 정적 지식 검색**: REALM-Bench (arxiv 2502.18836)는 병렬 처리·자원 제약·예상치 못한 중단까지 테스트
4. **과정 평가 vs 결과만 점수**: tool success rate, context retention, multi-turn coherence 같은 process 메트릭이 production에서 중요하지만 static 모델 벤치에는 거의 없음

## 평가 차원 4종

### Task completion & outcome
- success rate, task goal completion, pass@k

### Agent capabilities
- tool use, planning quality, memory / context retention
- 인프라에 영향 받음 (retrieve 컨텍스트가 빠른 에이전트 vs 회당 수백 ms 기다리는 에이전트)

### Reliability, safety, & efficiency
- reliability: 입력 변동 시 일관성
- safety: 환각 방지, 정책 준수, 적대적 저항성
- efficiency: latency, token 사용, throughput, memory footprint
- **efficiency 메트릭은 survey 23편 중 14편에만 등장** (arxiv 2602.22442)
- fairness/calibration 메트릭은 23편 중 1편만 등장

## 현재 에이전트 벤치마크 landscape

| 종류 | 예시 | 비고 |
|---|---|---|
| SWE-bench | Verified는 curated, Live는 19.25% 보고 | curated가 점수를 부풀릴 수 있음 |
| WebArena | 실제 웹 과제 | safety/policy를 1급 메트릭으로 다루지 않음 |
| GAIA | 3단계 난이도 | 다중 도구 조율 평가는 최고 난이도에서만 |
| τ-bench | tool-agent-user | trial reliability 강조 |
| TheAgentCompany | enterprise-style | cross-app 조율 |
| CORE-Bench | scientific reproducibility | 절차 정확도 |

> 어느 것도 production stack의 latency, cost, reliability 제약을 반영하지 않는다.

## public benchmark이 모두 답해주지 않는 이유

- 75% 팀이 벤치마크 자체를 우회해 A/B test·user feedback·production monitoring 사용 (arxiv 2512.04123)
- 3가지 갭:
  1. seeds·split·eval detail 변화가 측정 변동 유발 (arxiv 2602.16763)
  2. latency·cost 인프라 메트릭 거의 미보고 (같은 study에서 66% 에이전트가 분 단위 지연, 17%는 지연 목표 없음)
  3. coarse end-to-end 메트릭은 어느 단계가 깨졌는지 알려주지 못함

## 인프라·데이터 선택이 결과에 미치는 영향

- RAG 평가 (TriviaQA, MuSiQue, PubHealth, ARC-Challenge): 최적화 framework로 정확도 +12.97%, 지연 −51% (arxiv 2412.05838)
- 금융 RAG: 정확도 54.12% → 62.35%, 하지만 지연 0.79s → 5.02s (arxiv 2510.25518) – 정확도와 인프라 압력 동시 증가
- semantic caching voice 에이전트: 110ms → 0.35ms (arxiv 2603.02206)
- plan caching: 비용 −50.31%, 지연 −27.28% (arxiv 2506.14852)
- **RAGPerf** (arxiv 2603.10765)는 인프라 선택이 RAG 결과에 미치는 영향을 측정하기 시작한 몇 안된 시도

## 실용 권장

- trace 기반 observability부터 시작 (LangSmith / Inspect AI)
- trace를 eval로 변환 (버전 관리된 eval script + LLM judge + programmatic check + CI/CD)
- 4-층 scoring: deterministic check → heuristic → LLM-as-judge → human review
- 컴포넌트와 결과를 분리 (RAGAS로 retrieval 품질만 따로 평가)
- production 메트릭 추적: first-token time, total response time, token 사용, tool failure rate + 다회전 메트릭

# 우리 프로젝트와의 연결

> (5) (6) 공개 벤치마크가 latency·cost·cache hit rate를 거의 보고하지 않는 갭을 정량화. 우리 atlas가 채워야 할 공백의 외부 진단. 또한 trace 기반 observability와 4-층 scoring 제안은 우리 평가 파이프라인 설계의 직접 레퍼런스.

# 추후 검증 필요

> 본문에 인용된 arxiv 2601.11044 (AgencyBench), 2502.18836 (REALM-Bench), 2602.22442, 2602.16763, 2412.05838, 2510.25518, 2603.02206, 2506.14852, 2603.10765 등 1차 출처를 별도 검증 후 우리 출처 목록에 추가.
