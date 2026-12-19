---
id: src-005
fetched_at: 2026-08-24T10:50:00Z
url: https://platform.openai.com/docs/api-reference/chat
canonical_url: https://developers.openai.com/api/docs/guides/reasoning
source_type: documentation
title: "Reasoning effort parameter (OpenAI Responses API)"
authors: ["OpenAI"]
organization: OpenAI
published_or_released: 2026
relevance_axes: ["02"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "공식 OpenAI 문서. 직접 reference 페이지가 403을 반환하여 developers.openai.com reasoning 가이드를 WebFetch로 발�."
---

# 원문 발췌 / 본문

## 지원 값
`reasoning.effort` 파라미터는 `none`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max` 값을 받는다. 지원 값은 모델 의존적이므로 선택 전 모델 페이지 확인.

## Effort별 가이드

| Effort | 최적 용도 |
|--------|-----------|
| `none` | 추론 이점이 없는 latency-critical 작업 (음성, 빠른 retrieval, 분류) |
| `low` | 도구 사용·planning·search·다단계 결정의 효율적 추론 |
| `medium` | 복잡한 추론의 품질·신뢰성; 대부분의 workload 기본값 |
| `high` | 어려운 디버깅, 깊은 planning, 복잡한 워크플로우 |
| `xhigh` | 깊은 리서치·장기 실행 agentic 작업 |
| `max` | 가장 복잡한 작업을 위한 최대 추론 |

## 모델과 기본값
- 대부분의 추론 workload는 `gpt-5.6`으로 시작.
- 지능 우선(latency 허용): `reasoning.mode: "pro"`와 함께 `gpt-5.6-sol`.
- 저비용: `gpt-5.6-terra` 또는 `gpt-5.6-luna` (최저 cost/latency).
- `gpt-5.5`는 기본 `medium` reasoning effort.
- GPT-5.6에서 `reasoning.effort`가 생략되면 standard/pro 모드 모두 `medium`이 기본.

## Reasoning Mode
GPT-5.6은 Responses API에서 `standard`(기본)와 `pro` 모드 지원. 모드는 실행 경로를 선택하고, `reasoning.effort`는 그 모드 내 추론 깊이를 제어. Pro 모드는 모델 작업을 aggregate하고 모델의 표준 토큰 rate로 과금하지만 토큰 사용량·비용 증가.

## Tool Calling
Responses API에서 reasoning 모델로 function calling 사용 시, 마지막 function call과 함께 반환된 reasoning item과 마지막 user message 이후 모든 function call item·출력을 다시 전달. 이는 모델이 더 좋고 토큰 효율적인 결과를 위해 추론을 계속할 수 있게 함. `previous_response_id`를 사용하거나 다음 요청에 output item 전달.

## 토큰 사용·비용
Reasoning 모델은 input/output 토큰 외에 reasoning 토큰을 생성. API로 보이지 않지만 컨텍스트 창 공간을 차지하고 output 토큰으로 과금. 비용 제어를 위해 `max_output_tokens`로 총 생성량(reasoning + visible output + formatting) 상한 설정.

## 컨텍스트 창 관리
정확한 reasoning 토큰 수는 usage 객체의 `output_tokens_details` 아래에 나타남. 모델은 복잡도에 따라 수백에서 수만 reasoning 토큰 사용 가능. OpenAI는 reasoning과 output을 위해 최소 25,000 토큰 reserve를 권장.

토큰이 컨텍스트 창이나 `max_output_tokens` 한계에 도달하면 응답은 `status: "incomplete"`와 `incomplete_details.reason: "max_output_tokens"`를 반환하며, visible output 생성 전에 발생할 수 있음. 이 status를 확인하고 부분 출력을 처리.

## 호출 간 Reasoning 보존
`reasoning.context`로 reasoning 보존 제어:
- `auto`: 모델 기본 동작
- `current_turn`: 활성 턴의 reasoning만 (이전 모델의 기본)
- `all_turns`: 이전 턴의 호환 reasoning 렌더 (GPT-5.6 기본)

GPT-5.6은 `all_turns`를 지원하고 기본으로 사용. 응답의 `reasoning.context` 필드가 사용된 effective mode를 보여줌. `all_turns`는 `previous_response_id`, conversation attachment, replayed history로 이전 response item에 접근 가능한 요청에서만 동작.

## Reasoning Summary
`reasoning.summary` 설정(예: `"auto"`)으로 모델 reasoning의 summary를 받음. 다른 모델은 다른 summarizer(`concise`, `detailed`, `auto`) 지원. Summary 출력은 reasoning output item의 `summary` 배열에 나타나고 명시적 opt-in 필요. 조직 verification 필요할 수 있음.

## Phase 파라미터
GPT-5.5·GPT-5.4에서 장기 실행·도구 많은 flow에 대해 assistant message `phase` 필드 사용: 중간 update(preamble 등)는 `"commentary"`, 완성된 응답은 `"final_answer"`. User message에 `phase` 추가 금지. `previous_response_id` 사용이 가장 간단; 수동 replay 시 원본 `phase` 값 보존.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 첫 번째 행("OpenAI reasoning effort")의 핵심 1차 출처. `reasoning.effort`가 토큰 사용량·지연·답 품질을 동시에 결정한다는 사실은 우리 평가의 "다중 메트릭+노출" 공백을 직접 다룬다. `reasoning.context=all_turns`가 `previous_response_id` 기반 chaining에서만 동작한다는 점은 우리 atlas가 OpenAI 컨텍스트 흐름을 재구성할 때 "이전 응답이 보존되는가"의 분기를 만든다. `max_output_tokens` 초과 시 `incomplete` status가 visible output 전에 발생할 수 있다는 점은 카운터팩추얼 리플레이에서 "정답이 없다"고 단정할 수 없는 사각지대를 정의한다.

# 추후 검증 필요

- `gpt-5.6-sol`, `gpt-5.6-terra`, `gpt-5.6-luna` 등 모델명의 정확한 catalog 위치는 별도 OpenAI 모델 페이지 확인 필요.
- `reasoning.summary`의 `concise` vs `detailed` summarizer가 동일 모델에서 출력 길이를 어떻게 바꾸는지 정량 데이터 부재.
- `phase` 파라미터가 GPT-5.6에서도 여전히 유효한지 확인 필요.
