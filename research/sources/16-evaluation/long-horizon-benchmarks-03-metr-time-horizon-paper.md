---
url: https://arxiv.org/abs/2503.14499
title: "Measuring AI Ability to Complete Long Software Tasks"
fetched_at: 2026-08-31
source_type: arxiv
relevance: long-horizon-benchmarks
authors: Thomas Kwa, Ben West, Joel Becker, Amy Deng, Katharyn Garcia, Max Hasin, Sami Jawhar, Megan Kinniment, Nate Rush, Sydney Von Arx, Ryan Bloom, Thomas Broadley, Haoxing Du, Brian Goodrich, Nikola Jurkovic, Luke Harold Miles, Seraphina Nix, Tao Lin, Chris Painter, Neev Parikh, David Rein, Lucas Jun Koba Sato, Hjalmar Wijk, Daniel M. Ziegler, Elizabeth Barnes, Lawrence Chan
year: 2025
venue: NeurIPS 2025 (METR)
---

# Measuring AI Ability to Complete Long Software Tasks

**arXiv:2503.14499** (cs.AI) — 2025-03-18 제출, v4 2026-07-10, NeurIPS 2025

## 핵심 동기

AI 벤치마크의 빠른 진전에도 불구하고, 벤치마크 성능의 실세계 의미는 여전히 불분명하다. 인간 능력 측면에서 AI 시스템의 능력을 정량화하기 위해, 새로운 메트릭을 제안한다: **50%-task-completion time horizon**. 이는 AI 모델이 50% 성공률로 완료할 수 있는 작업의 인간이 일반적으로 완료하는 데 걸리는 시간이다.

## 방법론

### 작업 풀
- **RE-Bench**, **HCAST**, **66개의 새로운 더 짧은 작업**의 조합
- 주로 소프트웨어 엔지니어링, 머신러닝, 사이버보안 작업으로 구성
- 자체 완결적이고 잘 명세된, 자동 평가 가능한 명확한 성공 기준을 갖도록 설계

### 인간 시간 측정
- 관련 도메인 전문 지식을 가진 인간을 컨트랙트하여 작업 완료 시간을 측정
- 성공한 완료 시간의 기하 평균을 사용
- 인간에게 AI 에이전트와 동일한 지시와 자원을 제공
- 작업을 가능한 한 빨리 완료하도록 요청

### 시간 지평 산출
- 각 에이전트에 대해 인간 작업 기간의 함수로서 작업 성공 확률을 예측하는 로지스틱 곡선을 피팅
- 50%-time horizon: 피팅된 곡선이 50% 성공 확률과 교차하는 작업 기간

## 주요 결과

- **Claude 3.7 Sonnet**과 같은 현재 최첨단 AI 모델의 50% 시간 지평은 **약 50분**
- 2019년 이후로 시간 지평이 **약 7개월마다 두 배**씩 증가
- 2024년에 추세가 **가속화**되었을 수 있음
- 시간 지평 증가는 주로 **더 큰 신뢰성, 실수 적응 능력, 논리적 추론, 도구 사용 능력**에 기인

## 함의

만약 이 결과가 실제 소프트웨어 작업에 일반화된다면, 이 추세의 외삽은 **5년 이내에 AI 시스템이 현재 인간에게 한 달이 걸리는 많은 소프트웨어 작업을 자동화**할 수 있을 것이라 예측한다.

## 한계 논의

- 외부 타당성의 정도 포함
- 인간 작업 기간 추정이 실제 전문가의 작업 시간을 과대평가할 수 있음
- 작업 분포가 SWE/ML/보안에 편중되어 있어 다른 도메인에 일반화 어려움

## 본 주제와의 관련성: 장기 작업 벤치마크

METR의 시간 지평 메트릭은 **장기 작업 능력의 정량화**에 핵심 기여를 한다:

### 1. 새로운 메트릭의 제안
- 단순한 "성공률"이 아닌 **시간 측면에서의 능력 측정**
- 이는 인간 작업 기간이라는 **외부 기준**을 도입
- 작업 난이도를 시간으로 정규화하여 비교 가능

### 2. 작업 설계의 표준화
- RE-Bench, HCAST, 66개의 새 작업 등 **자체 완결적이고 잘 명세된** 작업들로 구성
- 자동 평가 가능한 **명확한 성공 기준** (이는 본 주제 16.01 success-criteria와 직접 연결)

### 3. 시간에 따른 진전의 측정
- 2019년 이후의 추세를 추적하여 **장기 능력의 진전 속도** 측정
- 7개월마다 두 배라는 정량적 수치
- 이는 단순한 정확도 비교가 아닌 **시간 축에서의 능력 진화** 측정

### 4. 도메인 일반화 분석
- 후속 연구에서 다른 도메인(과학적 추론, 수학, 로봇공학, 컴퓨터 사용, 자율주행)으로 확장
- 도메인별 시간 지평의 차이를 분석

## 이 출처가 "장기 작업 벤치마크"와 관련된 이유

이 논문은 **장기 작업의 능력을 어떻게 측정할 것인가**에 대한 새로운 표준을 제시한다. 단순한 성공률이 아닌 **시간 지평**이라는 새로운 메트릭을 제안하여, 작업의 난이도를 인간의 작업 시간이라는 절대 기준으로 정규화했다. 이는 본 주제에서 다루는 "장기 작업 벤치마크의 핵심 메트릭은 무엇이어야 하는가"에 대한 가장 영향력 있는 최근 응답 중 하나다. 자동 평가 가능한 잘 명세된 작업 설계라는 본 주제 16.01의 원칙을 실제로 구현한 사례이기도 하다.

## 인용

BibTeX:
```
@article{kwa2025measuring,
  title={Measuring AI Ability to Complete Long Software Tasks},
  author={Kwa, Thomas and West, Ben and Becker, Joel and Deng, Amy and Garcia, Katharyn and Hasin, Max and Jawhar, Sami and Kinniment, Megan and Rush, Nate and Von Arx, Sydney and others},
  journal={arXiv preprint arXiv:2503.14499},
  year={2025}
}
```
