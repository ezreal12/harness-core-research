---
url: https://arxiv.org/abs/2311.12983
title: "GAIA: a benchmark for General AI Assistants"
fetched_at: 2026-08-31
source_type: arxiv
relevance: long-horizon-benchmarks
authors: Grégoire Mialon, Clémentine Fourrier, Craig Swift, Thomas Wolf, Yann LeCun, Thomas Scialom
year: 2023
venue: arXiv cs.CL
---

# GAIA: a benchmark for General AI Assistants

**arXiv:2311.12983** (cs.CL) — 2023-11-21 제출

## 핵심 아이디어

GAIA는 **General AI Assistants**를 위한 벤치마크로, 해결된다면 AI 연구의 이정표를 대표할 것이다. GAIA는 추론, 다중 모달리티 처리, 웹 브라우징, 그리고 일반적으로 도구 사용 능숙도를 요구하는 **실세계 질문**을 제안한다.

## 인적 vs AI 성능 격차

- **인간 응답자**: 92%
- **GPT-4 (플러그인 장착)**: 15%
- 이 주목할 만한 성능 격차는 법학이나 화학 같은 전문 기술을 요구하는 작업에서 LLM이 인간을 능가하는 최근 추세와 대조된다.

## 철학적 입장

GAIA의 철학은 AI 벤치마크가 인간에게 점점 더 어려운 작업을 대상으로 해야 한다고 제안하는 현재 추세에서 출발한다. 저자들은 **AGI의 출현**이 그러한 질문에서 평균 인간과 유사한 강건성을 보여주는 시스템의 역량에 달려 있다고 주장한다.

## 작업 설계

- **466개 질문과 그 답**을 GAIA 방법론으로 설계
- 300개에 대한 답을 보유하고 나머지는 리더보드를 위해 비공개
- **개념적으로는 인간에게 단순하지만 대부분의 고급 AI에게는 도전적**인 작업들로 구성
- 추론, 다중 모달리티 처리, 웹 브라우징, 도구 사용 능력을 종합적으로 요구

## 본 주제와의 관련성: 장기 작업 벤치마크

GAIA는 **장기적이고 다단계적인 추론**을 요구하는 벤치마크의 대표 사례다:

### 다단계 도구 사용
- 단일 API 호출이 아닌 여러 단계의 도구 사용 필요
- 웹 브라우징 + 추론 + 다중 모달리티 처리의 결합
- 실제 인간의 일상적 작업과 유사한 다단계 구조

### 자동 채점 가능성
- 답이 단순한 사실 또는 숫자이므로 **자동 채점 가능**
- 이는 인간 채점 없이 대규모 평가 가능
- 에이전트 평가의 실용성을 크게 향상

### 인간-AI 성능 격차의 활용
- 인간에게 너무 쉽고 AI에게 어려운 작업이 AGI의 본질적 특징
- 이는 장기 작업 벤치마크의 **난이도 설계 원칙**을 제시

## 에이전트 능력 평가에의 영향

- Hugging Face에 GAIA 리더보드 운영
- 다수의 에이전트 시스템의 표준 평가 도구로 자리잡음
- h2oGPT, AutoGPT 등 다수 에이전트의 표준 평가 도구
- MetaGPT, GPT Researcher 등 다수 프레임워크에서 GAIA를 평가

## 이 출처가 "장기 작업 벤치마크"와 관련된 이유

GAIA는 **장기적이고 다단계적인 추론을 요구하는 작업을 자동 채점 가능한 형태로 제공**하는 표준 사례다. 본 주제에서 다루는 "장기 작업의 벤치마크를 어떻게 설계할 것인가"에 대해, 인간과 AI의 격차를 측정할 수 있는 설계 원칙을 제시한다. 466개라는 비교적 작은 문제 수로도 강력한 차별력을 보인 점은 **다단계 작업의 자동 채점 가능성**이 벤치마크 실용성의 핵심임을 보여준다.

## 인용

BibTeX:
```
@article{mialon2023gaia,
  title={GAIA: a benchmark for General AI Assistants},
  author={Mialon, Gr{\'e}goire and Fourrier, Cl{\'e}mentine and Swift, Craig and Wolf, Thomas and LeCun, Yann and Scialom, Thomas},
  journal={arXiv preprint arXiv:2311.12983},
  year={2023}
}
```
