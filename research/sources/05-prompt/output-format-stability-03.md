---
url: https://platform.openai.com/docs/guides/structured-outputs
title: OpenAI Structured model outputs (Docs)
fetched_at: 2026-08-31
source_type: docs
relevance: output-format-stability
authors: OpenAI
year: 2024–2026
venue: OpenAI Platform Documentation
---

# OpenAI Structured model outputs

## Summary

OpenAI의 Structured Outputs는 모델 응답이 **사용자가 지정한 JSON Schema를 항상 만족하도록** 강제하는 기능이다. `text.format.type: "json_schema"` 또는 함수 호출 `strict: true` 모드로 활성화하며, **구문·필드 타입·enum·중첩 객체**가 모두 검증된 상태로 반환된다. 프롬프트에서 "절대 형식 어기지 마라"고 강조할 필요가 없도록 제약이 모델 자체에 내장되었다.

## Key Points

- 항상 valid JSON 보장 → `JSON.parse()` 실패 제거
- 타입 안전성(field types / required 필드) 자동 보장
- **명시적 refusal 감지** — 안전 거절을 코드에서 식별 가능
- **프롬프트 단순화** — 형식 강조를 위한 강한 지시문이 필요 없음
- **스키마 호환 모델:** GPT-4o-2024-08-06 이상, gpt-4o-mini, gpt-5.x 등 후속 모델
- **SDK helper:** Python `openai.responses.parse(model=..., text_format=Pydantic)`, TypeScript `openai.responses.parse({ text: { format: zodTextFormat(...) } })`, Java/Go/C#/Ruby 모두 raw JSON Schema 또는 스키마 정의 라이브러리 사용

## Use Case Examples (from docs)

1. Chain of Thought — 단계별 수학 풀이의 steps[] 스키마
2. Structured data extraction — 비정형 텍스트 → 필드 추출
3. UI generation — recursive 스키마로 UI 트리 생성
4. Moderation — 카테고리 enum 기반 분류

## 이 출처가 "출력 형식 안정화"와 관련된 이유

OpenAI Structured Outputs는 **공급자가 자체 추론 엔진 안에서 JSON Schema 제약을 강제하는** 대표 사례다. 외부 가드 없이도 100% 스키마 준수 응답을 보장하므로, 본 카테고리 "출력 형식 안정화"에서 "API 레벨 강제 형식"의 표준 레퍼런스로 인용된다. 본 harness에서 호출 인터페이스를 설계할 때 직접 비교 대상으로 삼을 수 있다.
