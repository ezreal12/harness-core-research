---
url: https://openai.com/index/introducing-swe-bench-verified/
title: "Introducing SWE-bench Verified"
fetched_at: 2026-08-31
source_type: blog
relevance: success-criteria
authors: Neil Chowdhury, James Aung, Chan Jun Shern, Oliver Jaffe, Dane Sherburn, Giulio Starace, Evan Mays, Rachel Dias, Marwan Aljubeh, Mia Glaese, Carlos E. Jimenez, John Yang, Leyton Ho, Tejal Patwardhan, Kevin Liu, Aleksander Madry
year: 2024
venue: OpenAI Research Blog (2024-08-13)
---

# Introducing SWE-bench Verified

OpenAI의 Preparedness 프레임워크의 일환으로 발표. SWE-bench의 인간 검증된 하위 집합을 도입하여, AI 모델이 실제 소프트웨어 이슈를 해결하는 능력을 더 신뢰성 있게 평가한다.

## OpenAI가 발견한 SWE-bench의 3가지 주요 문제

SWE-bench를 Preparedness 평가로 적용하기 위해 개선이 필요한 세 가지 주요 영역을 식별했다.

### 1. 과도하게 구체적인 단위 테스트
- 단위 테스트가 종종 너무 구체적이며, 어떤 경우에는 이슈와 무관하기까지 하다.
- 이로 인해 올바른 솔루션이 거부될 가능성이 있다.
- **예시**: scikit-learn의 이슈 `scikit-learn__scikit-learn-14520` — 이슈 본문에는 `copy` 인자가 무시된다는 사실만 나와 있지만, 테스트는 DeprecationWarning이 발생해야 함을 요구한다. 이 요구는 이슈 본문에는 없으며 PR 토론에서만 언급된 것이다.

### 2. 모호한 이슈 설명
- 많은 샘플이 이슈 설명이 미흡하여, 문제가 무엇이며 어떻게 해결되어야 하는지에 대한 모호성이 있다.

### 3. 환경 설정 문제
- SWE-bench 개발 환경을 안정적으로 설정하기 어려운 경우가 있어, 단위 테스트가 솔루션과 무관하게 실패하기도 한다.

## 인간 주석 캠페인

- **93명의 Python 경험 있는 소프트웨어 개발자**와 협력하여 SWE-bench 샘플을 수동으로 선별했다.
- 원본 테스트 세트에서 무작위로 추출한 **1,699개 샘플**을 주석 처리했다.
- 각 샘플은 **3명의 개별 주석자**에 의해 라벨링되었다.
- 가장 높은 심각도 라벨을 채택하는 보수적인 앙상블 방식을 사용했다.

## 4단계 라벨 체계

### 문제 설명이 충분히 명시되었는가? (Are the tasks well-specified?)
- **0**: 이슈가 잘 명시되어 있으며, 성공적인 솔루션에 필요한 것이 명확하다.
- **1**: 채워야 할 약간의 빈칸이 있지만, 합리적인 해석이 가능하다.
- **2**: 이슈가 모호하여 성공적인 솔루션의 형태가 불분명하다.
- **3**: 추가 정보 없이는 무엇을 해야 하는지 거의 이해할 수 없다.

### 평가 기준의 타당성은? (How valid are the evaluation criteria?)
- **0**: 테스트가 가능한 모든 솔루션을 완벽히 커버한다.
- **1**: 대부분의 올바른 솔루션을 커버하지만, 일부 특이한 솔루션은 놓칠 수 있다.
- **2**: 테스트는 작동하지만 일부 합리적인 솔루션을 놓친다.
- **3**: 테스트가 너무 좁거나 넓거나 이슈와 다른 것을 찾는다.

### 작업의 난이도는? (How difficult are the tasks?)
- **<15분 수정** (예: 함수에 어설션을 추가하는 사소한 변경)
- **15분-1시간** (예: 약간의 사고가 필요한 작은 변경)
- **1-4시간** (예: 함수를 상당히 다시 작성하거나 여러 파일 편집)
- **>4시간** (예: 100줄 이상의 코드 변경, 상당한 연구가 필요한 매우 난해한 이슈)

## SWE-bench Verified 구성

- **500개 샘플**의 인간 검증된 하위 집합으로 구성
- **원본 1,699개 중 68.3%가 필터링됨**: 38.3%가 미명시 문제로, 61.1%가 부당한 단위 테스트로 플래그됨
- **난이도 분포**: 'easy' 하위 집합은 196개의 <15분 수정 작업, 'hard' 하위 집합은 45개의 >1시간 작업
- 원본 SWE-bench와 SWE-bench Lite를 대체함

## 성능 결과

- GPT-4o는 SWE-bench Verified에서 **33.2%**를 해결 (원본 SWE-bench의 16%에서 두 배 이상 향상)
- 모든 난이도 카테고리에서 성능이 향상됨 — 이는 단순히 쉬운 샘플이 추가된 것이 아니라 모든 난이도에서 불가능한 샘플이 제거되었음을 시사

## 핵심 교훈

- **벤치마크를 깊이 이해하는 데 투자하라**: SWE-bench는 신중하게 설계되었지만 위에서 언급한 문제들로 인해 모델 능력을 과소평가했다.
- **생태계의 진전을 고려하라**: 동일한 모델이라도 스캐폴드에 따라 SWE-bench Lite 성능이 2.7%(조기 RAG 기반)에서 28.3%(CodeR)까지 크게 달라질 수 있다.
- **정적 데이터셋의 한계를 인식하라**: SWE-bench는 공개 GitHub 저장소 스크랩으로 구성되어 인터넷 텍스트로 사전 학습된 모델은 오염되었을 가능성이 크다.

## 이 출처가 "작업 성공 기준 설계"와 관련된 이유

이 글은 **평가 자체의 품질**이 모델 능력을 어떻게 측정하는지를 결정한다는 점을 정면으로 다룬다. SWE-bench Verified는 "성공"이라는 정의를 (1) 문제 명세의 적절성과 (2) 평가 테스트의 타당성이라는 두 축으로 분리하고, 이를 인간 주석으로 체계적으로 검증한 사례다. 본 주제에서 "성공 기준을 어떻게 설계하고 검증할 것인가"라는 절차적 측면의 모범 사례를 제시한다. CriticGPT와 같은 AI 보조 주석 파이프라인의 중요성도 강조한다.

## 인용

```
@online{openai2024swebenchverified,
  title={Introducing SWE-bench Verified},
  author={Chowdhury, Neil and Aung, James and Shern, Chan Jun and Jaffe, Oliver and Sherburn, Dane and Starace, Giulio and Mays, Evan and Dias, Rachel and Aljubeh, Marwan and Glaese, Mia and Jimenez, Carlos E. and Yang, John and Ho, Leyton and Patwardhan, Tejal and Liu, Kevin and Madry, Aleksander},
  year={2024},
  month={08},
  url={https://openai.com/index/introducing-swe-bench-verified/},
  note={Updated February 24, 2025}
}
```
