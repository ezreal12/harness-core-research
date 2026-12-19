---
url: https://arxiv.org/abs/2307.13854
title: "WebArena: A Realistic Web Environment for Building Autonomous Agents"
fetched_at: 2026-08-31
source_type: arxiv
relevance: long-horizon-benchmarks
authors: Shuyan Zhou, Frank F. Xu, Hao Zhu, Xuhui Zhou, Robert Lo, Abishek Sridhar, Xianyi Cheng, Tianyue Ou, Yonatan Bisk, Daniel Fried, Uri Alon, Graham Neubig
year: 2023
venue: arXiv cs.AI (NeurIPS 2023)
---

# WebArena: A Realistic Web Environment for Building Autonomous Agents

**arXiv:2307.13854** (cs.AI) — 2023-07-25 제출, v4 2024-04-16

## 핵심 동기

생성 AI의 발전으로, 자율 에이전트가 자연어 명령을 통해 일상 작업을 관리할 가능성이 생겼다. 그러나 현재 에이전트는 주로 단순화된 합성 환경에서 생성되고 테스트되어, 실제 시나리오와의 단절이 발생한다.

## WebArena의 구성

언어 가이드 에이전트를 위한 **고도로 현실적이고 재현 가능한 환경**을 구축한다. 구체적으로, 웹에서 작업을 수행하는 에이전트에 초점을 맞추고, 네 가지 공통 도메인의 완전 기능 웹사이트로 환경을 만든다:
1. **전자 상거래 (e-commerce)**
2. **소셜 포럼 토론 (social forum discussions)**
3. **협업 소프트웨어 개발 (collaborative software development)**
4. **콘텐츠 관리 (content management)**

이 환경은 도구(예: 지도)와 외부 지식 베이스(예: 사용자 매뉴얼)로 풍부하게 구성되어 인간과 유사한 문제 해결을 장려한다.

## 평가 작업

이 환경을 기반으로 **작업 완료의 기능적 정확성을 평가**하는 데 초점을 맞� 벤치마크 작업 세트를 공개한다. 벤치마크의 작업은 다양하고 **장기적인(long-horizon)** 작업이며, 인간이 일상적으로 인터넷에서 수행하는 작업을 에뮬레이트하도록 설계되었다.

## 실험 결과

여러 베이스라인 에이전트를 실험하여, 작전 전 추론과 같은 최근 기술을 통합했다. **복잡한 작업을 해결하는 것은 도전적**임이 밝혀졌다:
- **GPT-4 기반 최고 에이전트**는 종단간 작업 성공률 **14.41%**만 달성
- 이는 인간 성능 **78.24%**보다 **상당히 낮다**

## 본 주제와의 관련성: 장기 작업 벤치마크

WebArena는 **장기 작업 벤치마크** 설계의 핵심 사례다:

### 1. 실제 웹사이트 사용
- 단순화된 합성 환경이 아닌 실제와 유사한 웹사이트 사용
- 이는 **현실적인 장기 작업의 정의**: 다수의 웹사이트, 도구, 외부 자원에 걸친 작업

### 2. 기능적 정확성 평가
- 단순한 출력 비교가 아닌 **외부 상태 변화**로 성공 측정
- 이는 SWE-bench, tau-bench와 일관된 평가 철학

### 3. 장기 작업의 의도적 구성
- "복잡한 작업을 해결하는 것은 도전적"이라는 사실을 강조
- 인간의 일상 인터넷 작업을 에뮬레이트
- 14.41% vs 78.24%라는 큰 격차는 **장기 작업의 어려운 본질**을 보여줌

### 4. 재현 가능성
- 환경을 공개하여 모든 연구자가 동일 조건에서 평가 가능
- 이는 **벤치마크의 실용성**을 크게 향상

## 에이전트 평가에의 영향

- Hugging Face에 리더보드 운영
- 다수의 후속 벤치마크의 기반 (예: VisualWebArena, Mind2Web)
- 에이전트의 실제 환경 적응 능력 평가의 표준

## 이 출처가 "장기 작업 벤치마크"와 관련된 이유

WebArena는 **장기 작업의 벤치마크가 가져야 할 조건**을 명확히 제시한다:
1. **현실성**: 단순화된 환경이 아닌 실제와 유사한 환경
2. **다단계성**: 단일 단계가 아닌 다단계 작업
3. **기능적 정확성**: 외부 상태 변화로 성공 측정
4. **재현성**: 표준화된 환경에서 평가 가능

본 주제에서 다루는 "장기 작업 벤치마크를 어떻게 설계할 것인가"의 핵심 사례다.

## 인용

BibTeX:
```
@inproceedings{zhou2023webarena,
  title={WebArena: A Realistic Web Environment for Building Autonomous Agents},
  author={Zhou, Shuyan and Xu, Frank F and Zhu, Hao and Zhou, Xuhui and Lo, Robert and Sridhar, Abishek and Cheng, Xianyi and Ou, Tianyue and Bisk, Yonatan and Fried, Daniel and Alon, Uri and Neubig, Graham},
  booktitle={NeurIPS},
  year={2023}
}
```
