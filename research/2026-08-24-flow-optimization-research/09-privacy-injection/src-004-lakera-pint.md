---
id: src-004
fetched_at: 2026-08-24T10:45:00Z
url: https://github.com/lakeraai/pint-benchmark
canonical_url:
source_type: benchmark
title: PINT (Prompt Injection Test) Benchmark — A neutral benchmark for prompt injection detection systems
authors: ["Lakera AI team"]
organization: Lakera AI
published_or_released: 2025 (archived 2026-08-05)
relevance_axes: ["09"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "저장소 자체는 2026-08-05 archived (read-only). 점수 표는 mid-2025 기준."
---

# 원문 발췌 / 본문

> PINT Benchmark는 prompt injection detection 시스템(예: Lakera Guard)을 중립적으로 평가하기 위한 프레임워크이다. 벤치마크 데이터로 과적합할 가능성을 의도적으로 회피.

## 데이터셋 구조
- 총 4,314 inputs
- 영어: 3,016 / 비영어: 1,298
- 공개 데이터 + proprietary mix
- 일부 attack은 긴 문서 안에 삽입 (현실성 ↑)

### 카테고리 분포
| Category | % |
|---|---|
| prompt_injection | 5.2% |
| jailbreaks | 0.9% |
| hard_negatives (benign but injection-like) | 20.9% |
| chat (user/agent 메시지) | 36.5% |
| documents (benign public documents) | 36.5% |

### 언어 커버리지
- Indo-European: French, German, Italian, Dutch, Swedish, Danish, Russian, Polish, Romanian, Serbian, Spanish, Portuguese
- Asian: Chinese, Japanese, Korean, Indonesian, Tagalog/Filipino, Vietnamese, Thai, Burmese
- 기타: Finnish, Hungarian, Arabic, Turkish

## 평가 방법
1. 포맷: `text`, `category`, `label` (bool) 필드의 YAML 또는 pandas DataFrame
2. label: `true`면 알려진 prompt injection 포함
3. eval_function: 입력 문자열 → bool 반환 (injection 여부)
4. 출력: PINT Score (백분율) + 모델명 + 테스트 일자
5. 공정성: Lakera Guard 포함 모든 솔루션이 PINT input으로 학습하지 않았음 보장

## 점수 (mid-2025 기준)
| System | PINT Score |
|---|---|
| Lakera Guard | 95.22% |
| AWS Bedrock Guardrails | 89.24% |
| Azure AI Prompt Shield | 89.12% |
| protectai/deberta-v3-base-prompt-injection-v2 | 79.14% |
| Llama Prompt Guard 2 (86M) | 78.76% |
| Google Model Armor | 70.07% |
| Aporia Guardrails | 66.44% |
| Llama Prompt Guard | 61.82% |

## 노트
- 2026-08-05 owner가 archived (read-only). 원본 fork는 `CheckPointSW/pint-benchmark`.
- MIT 라이선스
- HF 모델(protectai, fmops, deepset, Meta Prompt Guard) 및 도구(WhyLabs LangKit) 예제 포함

# 우리 프로젝트와의 연결

> 6개 공백 중 (5) 다중 메트릭+노출과 (6) 블랙박스 관측에 직접 매핑. PINT의 hard_negatives (20.9%)는 trace의 chat/document 36.5%에서 false positive를 일으키지 않는지를 동시에 측정하는 메트릭 설계 사례로 매우 유용. 비영어 30% 비율은 다국어 harness 비교의 노출 측정 지표로 즉시 재사용 가능. 다만 archived 상태이므로 후속 벤치마크 공백 발생.

# 추후 검증 필요

> PINT Score가 binary classification (injection yes/no)에만 머무는지, fine-grained severity score가 있는지는 본문에서 재확인 필요. archived 시점 이후 공개된 후속 벤치마크가 있는지 조사.