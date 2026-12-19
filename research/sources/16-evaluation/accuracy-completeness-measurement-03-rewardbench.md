---
url: https://arxiv.org/abs/2403.13787
title: "RewardBench: Evaluating Reward Models for Language Modeling"
fetched_at: 2026-08-31
source_type: arxiv
relevance: accuracy-completeness-measurement
authors: Nathan Lambert, Valentina Pyatkin, Jacob Morrison, LJ Miranda, Bill Yuchen Lin, Khyathi Chandu, Nouha Dziri, Sachin Kumar, Tom Zick, Yejin Choi, Noah A. Smith, Hannaneh Hajishirzi
year: 2024
venue: arXiv cs.LG
---

# RewardBench: Evaluating Reward Models for Language Modeling

**arXiv:2403.13787** (cs.LG) — 2024-03-20 제출, v2 2024-06-08

## 동기

보상 모델(RM)은 RLHF로 사전 학습된 모델을 인간 선호에 정렬하는 데 핵심이지만, 그 모델의 평가에 상대적으로 연구가 부족했다. 보상 모델을 평가하는 것은 정렬에 사용되는 불투명한 기술을 이해하고 그 안에 내장된 가치를 이해할 기회를 제공한다.

## RewardBench의 구성

- **프롬프트-선택-거부 트리오** 컬렉션으로, chat, reasoning, safety 영역을 아우른다
- 도전적이고 구조적이며 분포 외 쿼리에서 보상 모델의 성능을 벤치마크
- 보상 모델이 미묘하지만 검증 가능한 이유(예: 버그, 부정확한 사실)로 한 답변이 다른 답변보다 선호되어야 하는 비교 데이터셋을 별도로 생성

## 측정 범주

RewardBench는 보상 모델의 다양한 능력을 측정한다:
- **Chat 능력**: 대화 응답의 품질 평가 능력
- **Reasoning 능력**: 추론 작업에서 올바른 응답을 식별하는 능력
- **Safety 능력**: 유해한 응답 거부 능력
- **Refusal propensity**: 다양한 거부 경향 분석

## 방법론적 의의

### 다양한 트레이닝 방법 비교
- 직접 MLE 트레이닝 분류기
- Direct Preference Optimization (DPO)와 같은 암묵적 보상 모델링
- 두 방법을 동일한 벤치마크에서 비교

### 평가 결과로 드러난 한계
- 일부 보상 모델은 거부 경향이 강함
- 추론 능력의 한계
- 명령 따르기의 부족함

## 본 주제와의 관련성: 정확성·완결성 측정

RewardBench는 **보상 모델이라는 메타-요소의 정확성**을 측정한다. 이는 에이전트 평가에서 흔히 간과되는 부분이다:
1. **에이전트의 출력 품질** 평가뿐 아니라
2. **에이전트의 출력을 평가하는 보상 모델 자체의 정확성** 평가

특히 본 주제에서 다루는 **"측정의 측정"** 측면에서 중요한 사례다. RLHF/RL 기반 에이전트를 평가할 때 보상 모델의 품질이 곧 에이전트 품질의 상한을 결정하기 때문이다.

## 이 출처가 "정확성·완결성 측정"과 관련된 이유

RewardBench는 LLM 에이전트 평가의 핵심 메타 과제인 **"어�게 평가자를 평가할 것인가"**에 답한다. 단순한 정확성 측정에서 더 나아가 평가 도구의 신뢰성을 측정하는 메타-평가 체계를 보여준다. 본 주제에서 측정 도구의 품질과 한계를 다룰 때 중요한 참조 사례다.

## 인용

BibTeX:
```
@article{lambert2024rewardbench,
  title={RewardBench: Evaluating Reward Models for Language Modeling},
  author={Lambert, Nathan and Pyatkin, Valentina and Morrison, Jacob and Miranda, LJ and Lin, Bill Yuchen and Chandu, Khyathi and Dziri, Nouha and Kumar, Sachin and Zick, Tom and Choi, Yejin and Smith, Noah A and Hajishirzi, Hannaneh},
  journal={arXiv preprint arXiv:2403.13787},
  year={2024}
}
```
