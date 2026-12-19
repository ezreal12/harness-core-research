---
id: src-011
fetched_at: 2026-08-24T10:45:00Z
url: https://evalevalai.com/research/2026/04/29/eval-costs-bottleneck/
canonical_url:
source_type: blog
title: "AI evals are becoming the new compute bottleneck"
authors: []
organization: EvalEval
published_or_released: 2026-04-29
relevance_axes: ["05", "12"]
already_in_landscape: no
duplicate_of:
reliability: secondary
access_notes: "WebFetch HTML 본문 발췌. 1차 출처(HAL, GAIA, Exgentic, HELM, PaperBench, The Well 등) 별도 검증."
---

# 원문 발췌 / 본문

## 핵심 명제

> AI 평가는 부수 비용에서 1차 비용으로 이동. 에이전트와 training-in-the-loop 벤치마크에서 평가 비용이 학습 비용과 같거나 초과하며, "accountability barrier"를 만들어 모델을 만드는 frontier lab 외부 검증이 어려워진다.

## 함께 측정되는 메트릭 (3 비용 차원)

1. **USD per evaluation** – 헤드라인 회계 메트릭
   - HAL aggregate: $40,000 (21,730 rollouts × 9 models × 9 benchmarks)
   - PaperBench: ~$9,500
   - The Well: 아키텍처당 ~$2,400
   - frontier 모델로 GAIA 1회: 캐싱 전 $2,829
2. **GPU-hours** – $2.50/H100-hr, $1.50/A10-hr로 정규화 (API 비용 없을 때)
3. **Reliability multiplier (k = pass^k consistency)** – 단일 실행에서 k회 반복 실행으로 갈 때의 통계 비용

추가 축: **정확도 vs 비용 Pareto 효율**
- "정확도-최적 구성은 Pareto 효율 대안보다 4.4–10.8배 비싸다"

## 비용 사례로 본 메트릭 결론

- HAL: $40,000 aggregate – 9 모델 × 9 벤치마크 × 21,730 rollout
- Exgentic: $22,000 sweep, 동일 과제에서 스캐폴드별 33× 비용 스프레드
- HELM aggregate: ~$100,000 (30 models × 42 scenarios)
- Pythia: 2,464 체크포인트, 평가 비용이 pretraining 초과 가능

## 압축 비용 비교

- static benchmarks: 100–200×
- agentic: 2–3.5×
- training-in-the-loop: ~1×

> 즉 정적 벤치용 압축 기법(Flash-HELM, tinyBenchmarks, Anchor Points)이 에이전트/학습 벤치에는 일반화되지 않음.

## 실패 모드

- **cost-blind leaderboard**가 비용 컬럼을 생략해 낭비를 보상
- **subsampling transfer failure** – static-era 압축 도구가 agent/training 벤치에서 실패
- **산업 컴퓨트 집중** – 2020 AI PhD의 70%가 산업으로 (2004년 21% 대비, Ahmed et al. Science 2023) – 평가 컴퓨트 격차로 증폭
- **"do-nothing" 에이전트 validity** – τ-bench airline task의 38% 통과 + 데이터 누출로 스캐폴드 제거 사례
- **재사용 실패** – 인스턴스-레벨 출력을 공유하지 않고 lab·auditor·journalist가 소매값으로 중복 결제

## 대응

> 표준화된 artifact deposition (Every Eval Ever schema) – 또 다른 압축 기법이 아닌 구조적 해법.

# 우리 프로젝트와의 연결

> (5) 평가 비용·reliability multiplier·Pareto 효율을 함께 본 비용-중심 진단. (12) 압축이 agentic에서 2–3.5×로 떨어지는 한계는 우리 흐름-압축 평가에서 직접 인용할 정량 데이터. 우리 atlas가 "무엇을 함께 측정할 것인가" 선정 시 비용 컬럼을 1급으로 둘 근거.

# 추후 검증 필요

> 1) HAL, Exgentic, HELM, PaperBench, The Well, Pythia의 정확한 회계 가정 공개 자료 확인. 2) Exgentic의 33× 스캐폴드 비용 스프레드가 어떤 모델/스캐폴드 조합인지 1차 출처 확인. 3) Every Eval Ever schema의 현황.
