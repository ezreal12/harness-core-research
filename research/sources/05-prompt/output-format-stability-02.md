---
url: https://github.com/dottxt-ai/outlines
title: Outlines — Structured Outputs (GitHub README)
fetched_at: 2026-08-31
source_type: github
relevance: output-format-stability
authors: Brandon T. Willard, Rémi Louf and the .txt team
year: 2023–2026 (active)
venue: github.com/dottxt-ai/outlines
---

# Outlines — Structured Outputs (GitHub README)

## Overview

Outlines is an open-source Python library for **structured text generation**. Rather than parsing JSON from a free-form response, it constrains the LLM's token sampler so the output *must* follow a target grammar, regex, JSON schema, or Python type. The README's claim:

> "LLMs are powerful but their outputs are unpredictable. Most solutions attempt to fix bad outputs after generation using parsing, regex, or fragile code that breaks easily. Outlines guarantees structured outputs during generation — directly from any LLM."

## Key Features (from README)

- **Multiple Choices** — `Literal["Yes", "No"]`로 가능한 답만 허용
- **Function Calls** — Python 함수 시그니처에서 자동 스키마 추론
- **JSON / Pydantic** — Pydantic 모델을 출력 타입으로 직접 사용
- **Regular Expressions** — `model(prompt, regex_pattern)` 식으로 패턴 제약
- **Context-Free Grammars** — 임의 문법(예: SQL, 함수 호출, FHIR) 제약
- **Prompt templates** — Jinja 기반의 재사용 프롬프트 템플릿
- **Model integrations** — Transformers, llama.cpp, vLLM, Ollama, OpenAI, Gemini, dottxt

## Cite

```
@article{willard2023efficient,
  title={Efficient Guided Generation for Large Language Models},
  author={Willard, Brandon T and Louf, Rémi},
  journal={arXiv preprint arXiv:2307.09702},
  year={2023}
}
```

## Metrics

- 15.7k stars, 870 forks on GitHub.
- Trusted by NVIDIA, Cohere, HuggingFace, vLLM 등.

## 이 출처가 "출력 형식 안정화"와 관련된 이유

Outlines는 위 학술 논문(arXiv:2307.09702)의 **실 구현체**이며, 본 카테고리 "출력 형식 안정화"에서 "후처리 파싱이 아니라 토큰 샘플링 단계에서 제약을 거는" 접근의 사실상 표준 라이브러리로 자리 잡았다. harness 관점에서 정규식·JSON Schema·CFG로 LLM 출력을 한 번에 묶어 안정화할 때 직접 인용할 만한 사이다.
