---
url: https://arxiv.org/abs/2408.03314
title: "Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters"
fetched_at: 2026-08-31
source_type: arxiv
relevance: joint-efficiency-accuracy-evaluation
authors: Charlie Snell, Jaehoon Lee, Kelvin Xu, Aviral Kumar
year: 2024
venue: arXiv cs.LG (Google DeepMind)
---

# Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters

**arXiv:2408.03314** (cs.LG) — 2024-08-06 제출

## 핵심 질문

LLM이 고정되지만 적지 않은 양의 추론 시 컴퓨트를 사용할 수 있다면, 도전적인 프롬프트에서 성능을 얼마나 향상시킬 수 있는가? 이 질문은 LLM의 달성 가능한 성능뿐 아니라 LLM 사전 학습의 미래와 추론 시 컴퓨트와 사전 학습 컴퓨트의 트레이드오프에도 함의가 있다.

## 두 가지 주요 메커니즘 분석

저자들은 추론 시 컴퓨트를 확장하는 두 가지 주요 메커니즘을 분석한다:
1. **검색 기반 (Search against dense, process-based verifier reward models)**: dense 보상 모델에 대한 검색
2. **분포 업데이트 (Update the model's distribution adaptively)**: 프롬프트에 적응적으로 응답 분포 업데이트

### 주요 발견
- 두 경우 모두 다양한 추론 시 컴퓨트 확장 접근법의 효과가 **프롬프트의 난이도에 따라 결정적으로 달라진다**
- 이 관찰은 **"compute-optimal" 확장 전략**을 적용하도록 동기를 부여한다. 이는 프롬프트별로 적응적으로 추론 시 컴퓨트를 가장 효과적으로 할당한다.

## 정량적 결과

- 이 **compute-optimal 전략**을 사용하면, best-of-N 베이스라인 대비 **4배 이상** 효율적인 추론 시 컴퓨트 확장이 가능하다
- **FLOPs-matched 평가**에서, 더 작은 기본 모델이 어느 정도 의미 있는 성공률을 달성하는 문제에서, 추론 시 컴퓨트를 사용해 **14배 더 큰 모델을 능가**할 수 있다

## 본 주제와의 관련성: 효율성과 정확성의 동시 평가

이 논문은 정확성과 효율성을 명시적으로 **동시에 측정하고 트레이드오프**하는 방법을 보여준다:

### 정확성-컴퓨트 곡선
- 단순히 "최종 정확도"를 측정하는 것이 아니라
- 다양한 컴퓨트 예산에서의 정확도를 측정하여
- "정확도 대 컴퓨트" 곡선을 그릴 수 있게 함

### 컴퓨트-최적 전략
- 모든 문제에 동일한 컴퓨트를 쓰는 것이 아니라
- 난이도에 따라 컴퓨트를 적응적으로 할당
- 이는 효율성 측면에서 **4배 개선**

### 작은 모델 + 더 많은 컴퓨트 vs 큰 모델 + 적은 컴퓨트
- 14배 작은 모델이 추론 시 컴퓨트를 늘려 14배 큰 모델을 능가
- 이는 **자원 제약 하에서의 에이전트 운영**에 직접적 함의

## 에이전트 효율성 평가에의 함의

이 논문이 제시한 패러다임은 단순 정확도 측정을 넘어:
1. **다양한 컴퓨트 예산에서의 Pareto frontier** 측정
2. **문제 난이도별 최적 전략** 식별
3. **자원-정확성 트레이드오프의 정량화**

이를 통해 효율성과 정확성을 별개로 측정하는 것이 아니라, **두 차원의 함수로 함께 평가**하는 표준을 제시한다.

## 이 출처가 "효율성과 정확성의 동시 평가"와 관련된 이유

이 논문은 LLM 에이전트의 효율성과 정확성을 **단일 곡선(Pareto frontier) 위에서 동시에 평가**하는 방법론을 확립했다. 본 주제에서 다루는 핵심 질문인 "정확성을 유지하면서 어떻게 효율성을 개선할 것인가"에 정량적 답을 제시한다. FLOPs-matched 비교는 사전 학습 비용과 추론 비용의 명시적 트레이드오프를 가능하게 한다.

## 인용

BibTeX:
```
@article{snell2024scaling,
  title={Scaling LLM Test-Time Compute Optimally can be More Effective than Scaling Model Parameters},
  author={Snell, Charlie and Lee, Jaehoon and Xu, Kelvin and Kumar, Aviral},
  journal={arXiv preprint arXiv:2408.03314},
  year={2024}
}
```
