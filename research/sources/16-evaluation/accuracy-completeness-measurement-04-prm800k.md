---
url: https://arxiv.org/abs/2305.20050
title: "Let's Verify Step by Step"
fetched_at: 2026-08-31
source_type: arxiv
relevance: accuracy-completeness-measurement
authors: Hunter Lightman, Vineet Kosaraju, Yura Burda, Harri Edwards, Bowen Baker, Teddy Lee, Jan Leike, John Schulman, Ilya Sutskever, Karl Cobbe
year: 2023
venue: arXiv cs.LG (OpenAI)
---

# Let's Verify Step by Step

**arXiv:2305.20050** (cs.LG) — 2023-05-31 제출

## 핵심 문제

최근 몇 년간 대규모 언어 모델은 복잡한 다단계 추론을 수행하는 능력이 크게 향상되었다. 그러나 최첨단 모델조차도 여전히 정기적으로 논리적 오류를 범한다. 더 신뢰할 수 있는 모델을 학습시키기 위해 두 가지 방법을 선택할 수 있다:
1. **결과 감독 (Outcome Supervision)**: 최종 결과에 대한 피드백 제공
2. **과정 감독 (Process Supervision)**: 각 중간 추론 단계에 대한 피드백 제공

신뢰할 수 있는 모델 학습의 중요성과 인간 피드백의 높은 비용을 고려할 때, 두 방법을 신중하게 비교하는 것이 중요하다.

## 주요 발견

### 과정 감독이 결과 감독을 크게 능가한다
- 저자들의 조사 결과, **과정 감독이 MATH 데이터셋의 문제를 해결하도록 모델을 학습시키는 데 있어 결과 감독을 유의미하게 능가**한다.
- 과정 감독 모델은 MATH 테스트 세트의 대표 하위 집합에서 **78%의 문제를 해결**했다.

### 능동 학습(Active Learning)의 효과
- 능동 학습이 과정 감독의 효능을 **유의미하게 향상**시킴을 보였다.

## PRM800K 데이터셋 공개

관련 연구를 지원하기 위해 **PRM800K**라는 80만 개의 단계 수준 인간 피드백 라벨로 구성된 완전한 데이터셋을 공개했다. 이 데이터셋은 최고의 보상 모델을 학습시키는 데 사용되었다.

## 본 주제와의 관련성: 정확성·완결성 측정

이 논문은 **에이전트의 정확성을 어떻게 측정할 것인가**에 대한 핵심 통찰을 제공한다:
1. **단순한 정답/오답 이분법**의 한계를 지적
2. **단계별 정확성**을 측정하는 과정 감독의 우월성을 입증
3. 이는 LLM이 단순히 "맞는 답을 맞추는지"뿐 아니라 **올바른 추론 경로를 따랐는지**를 측정하는 도구의 필요성을 보여줌

특히 LLM 에이전트 평가에서 단순 정확도(success rate)가 아니라 **"왜 성공했는가"**를 측정하려는 시도(예: PRM, 단계별 검증)의 기초를 마련했다.

## 후속 영향

- OpenAI의 o-series 모델 학습에 과정적 보상 모델 활용
- Hugging Face, Allen AI 등 여러 기관에서 후속 연구 진행
- PRM800K는 다수의 후속 보상 모델 연구의 기초 데이터셋

## 이 출처가 "정확성·완결성 측정"과 관련된 이유

이 논문은 **"에이전트가 정확히 맞췄는가"와 "올바르게 추론했는가"를 분리**해야 한다는 정당성을 제시한다. 단순한 결과 정확성 측정만으로는 모델의 일반화 가능성과 신뢰성을 알 수 없기 때문이다. 이는 에이전트 평가에서 "완결성"을 결과의 정확성뿐 아니라 과정의 정당성까지 포함해야 한다는 본 주제 사상의 핵심 사례다.

## 인용

BibTeX:
```
@article{lightman2023verify,
  title={Let's Verify Step by Step},
  author={Lightman, Hunter and Kosaraju, Vineet and Burda, Yura and Edwards, Harri and Baker, Bowen and Lee, Teddy and Leike, Jan and Schulman, John and Sutskever, Ilya and Cobbe, Karl},
  journal={arXiv preprint arXiv:2305.20050},
  year={2023}
}
```
