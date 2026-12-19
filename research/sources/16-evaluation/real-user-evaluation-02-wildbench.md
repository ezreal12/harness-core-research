---
url: https://arxiv.org/abs/2406.04770
title: "WildBench: Benchmarking LLMs with Challenging Tasks from Real Users in the Wild"
fetched_at: 2026-08-31
source_type: arxiv
relevance: real-user-evaluation
authors: Bill Yuchen Lin, Yuntian Deng, Khyathi Chandu, Faeze Brahman, Abhilasha Ravichander, Valentina Pyatkin, Nouha Dziri, Ronan Le Bras, Yejin Choi
year: 2024
venue: arXiv cs.CL (Allen Institute / AI2)
---

# WildBench: Benchmarking LLMs with Challenging Tasks from Real Users in the Wild

**arXiv:2406.04770** (cs.CL) — 2024-06-07 제출, v2 2024-10-05

## 핵심 아이디어

WildBench는 **실제 사용자의 도전적인 작업**으로 LLM을 벤치마킹하기 위해 설계된 **자동 평가 프레임워크**다. 100만 개 이상의 인간-챗봇 대화 로그에서 신중하게 선택된 **1,024개 작업**으로 구성된다.

## 평가 메트릭

자동 평가를 위해 두 가지 메트릭을 개발했다:

### WB-Reward (쌍대 비교 기반)
- **미세한 쌍대 비교**를 통해 다섯 가지 잠재적 결과 생성:
  - much better
  - slightly better
  - slightly worse
  - much worse
  - tie
- 이전 평가들이 단일 베이스라인 모델을 사용한 것과 달리, **다양한 성능 수준의 세 가지 베이스라인 모델**을 선택하여 포괄적인 쌍대 평가를 보장
- **길이 편향 완화**: 승자 응답이 패자 응답보다 K자 이상 길면 "slightly better/worse" 결과를 "tie"로 변환하는 간단한 방법 제안

### WB-Score (절대 평가 기반)
- 모델 출력의 품질을 **개별적으로** 평가
- 빠르고 비용 효율적인 평가 메트릭

## 평가의 신뢰성

WildBench 결과는 **Chatbot Arena의 인간 투표 Elo 레이팅과 강력한 상관관계**를 보인다:
- **WB-Reward**는 상위 랭킹 모델에서 **Pearson 상관 0.98**
- **WB-Score**는 **0.95**에 도달
  - ArenaHard의 0.91을 능가
  - AlpacaEval2.0의 길이 통제 승률 0.89와 일반 승률 0.87을 능가

## 작업 설계

### 1. 실제 사용자 대화에서 추출
- 100만 개 이상의 인간-�봇 대화 로그
- 1,024개 작업 신중하게 선택
- 실제 사용자의 작업 분포 반영

### 2. 작업별 체크리스트
- 각 작업에 대해 **작업별 체크리스트**로 모델 출력을 체계적으로 평가
- 점수와 비교를 정당화하는 **구조화된 설명** 제공
- 더 신뢰할 수 있고 해석 가능한 자동 판단

### 3. 도전적 작업의 선별
- 단순한 작업이 아닌 **도전적인 작업**에 초점
- 모델 간 차별력이 큰 영역에 집중

## 본 주제와의 관련성: 실제 사용자 작업 평가

WildBench는 **실제 사용자 작업 평가**의 자동화 측면에서 중요한 사례다:

### 1. 실제 사용자 작업의 사용
- 인위적으로 생성된 작업이 아닌 **실제 인간-챗봇 대화에서 추출**
- 이는 사용자의 실제 작업 분포를 반영

### 2. 자동 평가의 신뢰성
- 자동 메트릭이 인간 평가와 0.98의 상관관계를 보임
- 이는 **자동 평가가 인간 평가를 대체할 수 있음**을 시사
- 대규모 평가가 가능해짐

### 3. 길이 편향의 통제
- 자동 메트릭의 흔한 함정인 **길이 편향**을 명시적으로 처리
- 더 공정한 평가

### 4. 체크리스트 기반의 해석 가능성
- 단순 점수가 아닌 **구조화된 설명** 제공
- 왜 이 점수가 매겨졌는지를 이해 가능
- 평가의 투명성 확보

## 에이전트 평가에의 의의

- Allen Institute의 Hugging Face Space에서 운영
- 다수의 에이전트 시스템의 표준 평가 도구
- 인간 평가의 확장 불가능성을 자동화로 해결

## 이 출처가 "실제 사용자 작업 평가"와 관련된 이유

WildBench는 **실제 사용자 작업**을 자동 평가 가능한 형태로 변환하는 데 성공한 사례다. 본 주제에서 다루는 "실제 사용자의 작업을 어떻게 신뢰할 수 있게 평가할 것인가"라는 질문에 대해:
1. **실제 사용자 대화의 사용**: 인공적 작업이 아닌 실제 사용자 분포
2. **자동-인간 상관관계의 정량화**: 자동 평가의 신뢰성 입증
3. **편향의 명시적 처리**: 길이 편향 등 자동 메트릭의 함정 인식
4. **해석 가능성**: 점수가 아닌 이유까지 제공

이는 단순한 응답 품질 점수를 넘어 **사용자 가치에 부합하는 신뢰할 수 있는 자동 평가**를 가능하게 한다.

## 인용

BibTeX:
```
@article{lin2024wildbench,
  title={WildBench: Benchmarking LLMs with Challenging Tasks from Real Users in the Wild},
  author={Lin, Bill Yuchen and Deng, Yuntian and Chandu, Khyathi and Brahman, Faeze and Ravichander, Abhilasha and Pyatkin, Valentina and Dziri, Nouha and Le Bras, Ronan and Choi, Yejin},
  journal={arXiv preprint arXiv:2406.04770},
  year={2024}
}
```
