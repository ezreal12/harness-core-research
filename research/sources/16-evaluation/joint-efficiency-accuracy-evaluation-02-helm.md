---
url: https://arxiv.org/abs/2211.09110
title: "Holistic Evaluation of Language Models (HELM)"
fetched_at: 2026-08-31
source_type: arxiv
relevance: joint-efficiency-accuracy-evaluation
authors: Percy Liang, Rishi Bommasani, Tony Lee, Dimitris Tsipras, Dilara Soylu, Michihiro Yasunaga, Yian Zhang, Deepak Narayanan, Yuhuai Wu, Ananya Kumar, Benjamin Newman, Binhang Yuan, Bobby Yan, Ce Zhang, Christian Cosgrove, Christopher D. Manning, Christopher Ré, Diana Acosta-Navas, Drew A. Hudson, Eric Zelikman, Esin Durmus, Faisal Ladhak, Frieda Rong, Hongyu Ren, Huaxiu Yao, Jue Wang, Keshav Santhanam, Laurel Orr, Lucia Zheng, Mert Yuksekgonul, Mirac Suzgun, Nathan Kim, Neel Guha, Niladri Chatterji, Omar Khattab, Peter Henderson, Qian Huang, Ryan Chi, Sang Michael Xie, Shibani Santurkar, Surya Ganguli, Tatsunori Hashimoto, Thomas Icard, Tianyi Zhang, Vishrav Chaudhary, William Wang, Xuechen Li, Yifan Mai, Yuhui Zhang, Yuta Koreeda
year: 2022
venue: TMLR 2023 (Stanford CRFM/HAI)
---

# Holistic Evaluation of Language Models (HELM)

**arXiv:2211.09110** (cs.CL) — 2022-11-16 제출, v2 2023-10-01

## 동기

언어 모델(LM)은 거의 모든 주요 언어 기술의 기반이 되어 가고 있지만, 그 능력, 한계, 위험은 잘 이해되지 않고 있다. 언어 모델의 투명성을 향상시키기 위해 Holistic Evaluation of Language Models (HELM)를 제시한다.

## 핵심 접근: 7가지 메트릭 × 16개 코어 시나리오

### 다중 메트릭 접근
저자들은 가능한 LM 시나리오(즉, 사용 사례)와 메트릭(즉, 바람직한 속성)의 광대한 공간을 분류한 다음, 적용 범위와 실현 가능성을 기반으로 광범위한 하위 집합을 선택한다. 그 후 각 시나리오에 대해 가능한 경우 **7가지 메트릭**(정확성, 보정, 강건성, 공정성, 편향, 독성, **효율성**)을 측정한다.

이는 정확성 외의 메트릭이 도외시되지 않고, 트레이드오프가 명확히 드러나도록 보장한다.

### 핵심 메트릭 정의
- **Accuracy (정확성)**: 작업의 정답을 맞추는 비율
- **Calibration (보정)**: 모델의 확신도와 실제 정확성의 일치
- **Robustness (강건성)**: 입력 변형에 대한 안정성
- **Fairness (공정성)**: 인구통계학적 하위 그룹 간 성능 차이
- **Bias (편향)**: 사회적 편향의 측정
- **Toxicity (독성)**: 유해한 출력의 비율
- **Efficiency (효율성)**: 컴퓨트 비용, 탄소 발자국 등

## 본 주제와의 관련성: 효율성과 정확성의 동시 평가

HELM은 **정확성과 효율성을 단일 평가 프레임워크에서 함께 측정**하는 최초의 표준화된 시도 중 하나다.

### 7메트릭 패러다임
- 정확성(efficiency)을 명시적으로 7번째 핵심 메트릭으로 포함
- 30개 모델을 42개 시나리오에 걸쳐 동일 조건에서 평가
- 이를 통해 **모든 모델의 정확성-효율성 트레이드오프를 표준화된 조건에서 비교** 가능

### 시나리오 표준화
- HELM 이전: 모델들은 평균 17.9%의 코어 시나리오에서만 평가됨
- HELM 이후: 모든 30개 모델이 96.0%의 코어 시나리오에서 평가됨
- **같은 조건에서의 비교가 효율성 측정의 신뢰성을 보장**

### 정확성-효율성 트레이드오프의 시각화
HELM 리더보드는 정확성만 보여주는 것이 아니라:
- 정확성 × 효율성 점 분포
- 시나리오별 메트릭 트레이드오프
- 모델 간 비교의 다차원적 시각화

## 평가 도구의 의의

### 투명성
- 모든 원시 모델 프롬프트와 완성을 공개적으로 공개
- 추가 분석을 위한 일반 모듈식 툴킷 제공

### 살아있는 벤치마크
- 커뮤니티와 함께 지속적으로 새로운 시나리오, 메트릭, 모델로 업데이트되도록 의도됨

### 25개의 최상위 발견
- 대규모 평가에서 정확성-효율성 트레이드오프를 포함한 25개의 통찰 제시

## 에이전트 평가에의 함의

이 다중 메트릭 접근은 에이전트 평가의 표준으로 자리잡았으며:
1. LLM 리더보드의 다차원화가 HELM 이후 표준이 됨
2. Open LLM Leaderboard, Chatbot Arena 등 후속 리더보드의 설계에 영향
3. 특히 **효율성 메트릭의 정형화**에 기여

## 이 출처가 "효율성과 정확성의 동시 평가"와 관련된 이유

HELM은 **효율성을 정확성과 동등한 위치의 메트릭으로 격상**시킨 표준화된 다차원 평가 패러다임을 제시했다. 본 주제에서 다루는 "효율성과 정확성을 어떻게 동시에 측정할 것인가"라는 질문에 가장 직접적으로 답하는 참조 사례다. 단일 메트릭(예: 정확도만)으로 모델을 비교하던 관행을 깨고, **7개 메트릭 × 16개 시나리오의 표준화된 매트릭스**를 통해 다차원 트레이드오프를 평가하는 표준을 확립했다.

## 인용

BibTeX:
```
@article{liang2022helm,
  title={Holistic Evaluation of Language Models},
  author={Liang, Percy and Bommasani, Rishi and Lee, Tony and Tsipras, Dimitris and Soylu, Dilara and Yasunaga, Michihiro and others},
  journal={Transactions on Machine Learning Research},
  year={2023}
}
```
