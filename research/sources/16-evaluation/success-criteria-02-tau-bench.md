---
url: https://arxiv.org/abs/2406.12045
title: "τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains"
fetched_at: 2026-08-31
source_type: arxiv
relevance: success-criteria
authors: Shunyu Yao, Noah Shinn, Pedram Razavi, Karthik Narasimhan
year: 2024
venue: arXiv cs.AI
---

# τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains

**arXiv:2406.12045** (cs.AI) — 2024-06-17 제출

## Abstract

기존 벤치마크는 언어 에이전트의 인간 사용자와의 상호작용이나 도메인별 규칙을 따르는 능력을 테스트하지 않는다. 이는 실제 세계 응용 프로그램에 배포하는 데 있어 둘 다 매우 중요하다. 저자들은 도메인별 API 도구와 정책 지침이 제공된 언어 에이전트와 (언어 모델로 시뮬레이션된) 사용자 간의 동적 대화를 에뮬레이트하는 벤치마크인 τ-bench를 제안한다. 효율적이고 충실한 평가 프로세스를 사용하며, 이는 대화 종료 시점의 데이터베이스 상태를 주석 처리된 목표 상태와 비교한다. 또한 다중 시행에 걸쳐 에이전트 행동의 신뢰성을 평가하기 위한 새로운 메트릭(pass^k)도 제안한다. 실험 결과, 최첨단 함수 호출 에이전트(gpt-4o 같은)조차도 작업의 50% 미만을 성공하며, 소매 도메인에서 pass^8 <25%로 매우 일관성이 부족하다. 이러한 결과는 에이전트가 일관되게 행동하고 규칙을 안정적으로 따르는 능력을 향상시키는 방법의 필요성을 가리킨다.

## 핵심 평가 설계 (성공 기준 측면)

### 작업 구조
- **사용자 시뮬레이션**: 사람이 직접 상호작용하지 않고 다른 LLM이 사용자 역할을 시뮬레이션한다. 따라서 "에이전트가 다양한 사용자 요구와 대화 흐름을 처리할 수 있는가"가 핵심 평가 대상이 된다.
- **도메인**: 실제 도메인(소매, 항공 등)의 API 도구와 도메인별 정책 가이드라인이 제공된다.
- **다단계 대화**: 단일 작업이 아니라 여러 번의 대화 교환으로 구성된 작업이 주어진다.

### 성공 판정
- **데이터베이스 상태 비교**: 작업 종료 시점의 데이터베이스 상태를 미리 주석 처리된 목표 상태와 비교한다. 이는 단순한 출력의 형태가 아니라 외부 세계(데이터베이스)에 미친 실제 영향을 성공 기준으로 본다는 점에서 의미가 크다.
- **효율적인 평가자**: 단순히 출력 문자열을 비교하는 것이 아니라 데이터베이스의 최종 상태로 평가하므로 평가가 빠르고 신뢰할 수 있다.

### 핵심 메트릭
- **Pass^k 메트릭**: k번의 독립된 시행 중 k번 모두 성공할 확률을 측정한다. 이는 에이전트의 일관성(reliability)을 측정하는 메트릭이다.
- **Pass@1 (성공률)**: 한 번의 시도로 작업을 완료하는 비율.
- **소매 도메인 실험**: gpt-4o는 50% 미만, pass^8 25% 미만으로 일관성이 크게 부족함을 보였다.

## 관련 데이터

- 코드, 데이터: GitHub의 sierra-research/tau-bench

## 이 출처가 "작업 성공 기준 설계"와 관련된 이유

τ-bench는 "성공"을 두 가지 수준에서 정의한다. 첫째, 외부 상태(데이터베이스) 변화를 기준으로 한 정확한 성공 여부. 둘째, pass^k 메트릭을 통한 행동 일관성. 이는 단순한 정확도를 넘어 도메인 규칙을 안정적으로 따르고 사용자의 변동 요구를 일관되게 처리하는 능력이라는 새로운 차원의 성공 기준을 제시한다. 본 주제에서 "에이전트가 어떤 상황에서 진짜로 성공했다고 볼 것인가"라는 질문에 대한 정교한 사례를 제공한다.

## 인용

BibTeX:
```
@article{yao2024taubench,
  title={$\tau$-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains},
  author={Yao, Shunyu and Shinn, Noah and Razavi, Pedram and Narasimhan, Karthik},
  journal={arXiv preprint arXiv:2406.12045},
  year={2024}
}
```
