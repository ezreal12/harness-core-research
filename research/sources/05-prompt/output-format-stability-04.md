---
url: https://platform.claude.com/docs/en/build-with-claude/structured-outputs
title: Anthropic Structured outputs (Claude Docs)
fetched_at: 2026-08-31
source_type: docs
relevance: output-format-stability
authors: Anthropic
year: 2025
venue: Claude Platform Documentation
---

# Anthropic Structured outputs (Claude Docs)

## Summary

Claude의 Structured outputs는 `output_config.format`을 통해 모델의 텍스트 응답을 **사용자 지정 JSON 스키마에 맞춘 유효 JSON**으로 강제하고, `strict: true` 옵션으로 **도구 호출의 도구 이름·인자**까지 스키마 검증을 받게 하는 두 가지 결합 가능한 기능이다. 파싱 실패·필드 누락·타입 오류가 발생하지 않도록 constrained decoding을 모델 차원에서 수행한다.

## Key Points

- **두 가지 결합 기능**
  - JSON outputs (`output_config.format`) — 자유 텍스트 대신 JSON
  - Strict tool use (`strict: true`) — 도구 호출 인자 검증
- **API 파라미터:** `output_config: { format: { type: "json_schema", schema: {...} } }` (구 `output_format`은 호환용으로 유지)
- **SDK helper:**
  - Python: `client.messages.parse(model, output_format=PydanticBaseModel)` → `response.parsed_output`
  - TypeScript: `zodOutputFormat(ZodSchema)` 또는 `jsonSchemaOutputFormat({...})`
  - Java: `outputConfig(Class<T>)`로 자바 클래스에서 자동 스키마 생성
  - Ruby: `Anthropic::BaseModel` 서브클래스
- **JSON Schema 부분 지원** — description, format, const, minItems(0/1) 등 wire로 전송되며, minimum/maximum 등은 description으로 합쳐 응답 검증을 SDK가 수행
- **적용 모델:** Claude Opus 4.x, Sonnet 4.x/5, Haiku 4.5 등 최신 세대
- **ZDR 호환** (Zero Data Retention)

## 이 출처가 "출력 형식 안정화"와 관련된 이유

Anthropic Structured Outputs는 OpenAI와 함께 **상용 API에서 constrained decoding으로 출력 형식을 강제하는 표준 사례**다. Python Pydantic, TypeScript Zod, Java 클래스 등 다양한 스키마 정의와 통합되어 harness에서 타입 안전한 데이터 추출 파이프라인을 구성할 때 직접 인용할 만하다. 본 카테고리의 "공급자 차원의 형식 안정화" 하위 항목에 함께 포함된다.
