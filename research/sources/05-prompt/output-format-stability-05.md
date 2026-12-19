---
url: https://github.com/567-labs/instructor
title: Instructor — Structured Outputs for LLMs (GitHub README)
fetched_at: 2026-08-31
source_type: github
relevance: output-format-stability
authors: Jason Liu (jxnl) and 1000+ contributors
year: 2023–2026 (active)
venue: github.com/567-labs/instructor
---

# Instructor — Structured Outputs for LLMs (GitHub README)

## Overview

Instructor is an open-source Python (and TypeScript / Ruby / Go / Elixir / Rust) library that wraps LLM SDKs so that `client.chat.completions.create(response_model=MyPydanticModel, ...)` returns a **validated Pydantic instance**. 자동 재시도, 스트리밍 부분 객체, nested 객체 추출을 제공한다.

## Key Code Pattern

```python
import instructor
from pydantic import BaseModel

class User(BaseModel):
    name: str
    age: int

client = instructor.from_provider("openai/gpt-4o-mini")
user = client.chat.completions.create(
    response_model=User,
    messages=[{"role": "user", "content": "John is 25 years old"}],
)
print(user)  # User(name='John', age=25)
```

## Production Features

- **Automatic retries** with validation error feedback (`max_retries=3`)
- **Streaming** of partial objects via `Partial[User]`
- **Nested objects** (composition, List[Address])
- **Works with every major provider** — OpenAI, Anthropic, Google, Ollama, Groq
- **Validated against schema** before returning — no manual JSON parsing

## Production Footprint (from README)

- 13.8k GitHub stars, 1.2k forks
- 3M+ monthly downloads
- Used at OpenAI, Google, Microsoft, AWS 등

## Distinction from PydanticAI

> "Use Instructor for fast extraction, reach for PydanticAI when you need agents. Instructor keeps schema-first flows simple and cheap. If your app needs richer agent runs, built-in observability, or shareable traces, try PydanticAI."

## 이 출처가 "출력 형식 안정화"와 관련된 이유

Instructor는 **Pydantic 기반 response_model + 자동 재시도** 패턴으로, OpenAI·Anthropic·Google 등 어떤 공급자를 쓰든 동일한 코드로 형식 안정 출력을 얻을 수 있게 해 준다. 본 카테고리 "출력 형식 안정화"에서 "다중 공급자 호환 형식 강제" 사례의 사실상 표준으로 인용된다. 본 harness가 모델 라우팅을 하더라도 출력 형식은 단일 Pydantic 스키마로 묶을 수 있다는 점을 보여 준다.
