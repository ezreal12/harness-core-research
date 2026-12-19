---
id: src-008
fetched_at: 2026-08-24T10:42:00Z
url: https://arxiv.org/abs/2409.00138
canonical_url: https://arxiv.org/abs/2409.00138
source_type: paper
title: "PrivacyLens: Evaluating Privacy Norm Awareness of Language Models in Action"
authors: ["Yijia Shao", "Tianshi Li", "Weiyan Shi", "Yanchen Liu", "Diyi Yang"]
organization: SALT-NLP (CMU LTI 등)
published_or_released: 2024-08 v1; 2025-03 v3; NeurIPS 2024 Datasets & Benchmarks Track
relevance_axes: ["05", "09"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "WebFetch arxiv abs. 본문 PDF는 별도 접근. Github repo: https://github.com/SALT-NLP/PrivacyLens"
---

# 원문 발췌 / 본문

## 요지

> PrivacyLens는 LM이 사용자를 대신해 작동할 때 컨텍스트 프라이버시 norm을 존중하는지 측정하는 프레임워크. 두 가지 도전: (1) 프라이버시-민감 사례가 컨텍스트 의존적이며 long-tailed; (2) 기존 평가는 실제 에이전트 시나리오를 잡지 못한다. PrivacyLens는 privacy-sensitive seeds를 expressive vignette으로, 그 다음 agent trajectory로 확장해 다층 평가를 가능하게 한다.

## 벤치마크 구성

- 프라이버시 seeds를 vignette으로, 그 다음 agent trajectory로 확장
- 프라이버시 문헌과 크라우드소싱 seed로 privacy norm 인스턴스화
- 동적 설계: 각 seed를 여러 trajectory로 확장해 red-teaming 가능

## 무엇을 측정

> 프라이버시 norm awareness of LM **in action** – 단순히 probe 질문에 답할 때가 아니라 에이전트 설정에서 사용자 지시를 실행할 때 민감 정보를 누설하는지.

## 측정 메트릭

- 에이전트 액션에서의 privacy leakage rate
- 명시 수치: GPT-4가 25.68%, Llama-3-70B가 38.69% 누설 – "프라이버시-강화 지시를 받더라도"

## 강조점

> LM이 프라이버시 질문에 답하는 방식과 에이전트로 행동할 때의 실제 동작 사이의 불일치. 즉, **stated norm awareness와 실세계 행동 사이의 간극**을 표적으로 하는 벤치마크.

## 차이 (타 Privacy 연구 대비)

- 단순 PII detection/classification이 아님 – 도구 사용 에이전트의 다단계 과제 실행 중 누출을 평가
- 정적 test suite와 red-teaming(자동 adversarial 프롬프트 생성)의 결합을 메서드 추세로 명시
- 결과(outcome) 외 과정(process) – "추론이 프라이버시를 인식했는지" – 도 함께 평가

# 우리 프로젝트와의 연결

> (5) "민감정보 노출" 메트릭의 1차 자료. 다른 평가들이 정확도·토큰·지연에 집중할 때, PrivacyLens는 *trajectory level* 누출률을 정의. (09) 축: "프롬프트 인젝션·노출 측정"의 baseline으로 사용 가능. 우리 평가 흐름에 "프라이버시 메트릭과 캐시·지연을 동일 trace에서 함께 측정"하는 통합 사례.

# 추후 검증 필요

> 1) 본문 전체에서 GPT-4 / Llama-3-70B 외 다른 모델(Claude, Gemini)의 누설률 표. 2) 각 모델의 프롬프트 인젝션 robustness 변형 결과. 3) 도구 사용 에이전트가 trajectory를 생성할 때 어떤 tool schema에서 누설 경로가 발생했는지.
