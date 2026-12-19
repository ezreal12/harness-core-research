---
url: https://github.com/open-telemetry/semantic-conventions-genai
title: OpenTelemetry GenAI Semantic Conventions (repository)
fetched_at: 2026-08-31
source_type: github
relevance: execution-tracing
authors: OpenTelemetry SIG
year: 2026
venue: OpenTelemetry
---

# OpenTelemetry GenAI Semantic Conventions

Semantic Conventions for Generative AI (GenAI), including spans, metrics, and events for GenAI clients, MCP (Model Context Protocol), and provider-specific conventions (OpenAI, etc.).

This repository extends the OpenTelemetry Semantic Conventions with GenAI-specific conventions, using Weaver to manage dependencies on the core semantic conventions.

## Schema URL

TODO

## Read the docs

The human-readable version of the semantic conventions resides in the docs folder. Major parts of these Markdown documents are generated from the YAML definitions located in the model folder.

Reference implementations and their tooling live under reference. For the Python reference compliance matrix and per-signal support reports, see reference/README.md.

## Repository structure

- docs/: human-readable semantic convention documentation, including spans, metrics, events, MCP, and provider-specific conventions (OpenAI, Anthropic, AWS Bedrock, Azure AI Inference).
- model/: YAML definitions that are used to generate the docs.
- reference/: reference implementations and tooling (e.g. Python reference compliance matrix).
- policies/, templates/registry/: tooling for registry validation and templates.
- AGENTS.md / CLAUDE.md: agent-oriented documentation.

## Status

Status: Development per OpenTelemetry document-status. Several signals (spans for Inference/Embeddings/Retrievals/Memory/Execute tool) are documented. Provider-specific spans exist for OpenAI, Anthropic, AWS Bedrock, Azure AI Inference.

## Related moved pages (now in this repo)

- /docs/specs/semconv/gen-ai/gen-ai-agent-spans/
- /docs/specs/semconv/gen-ai/anthropic/
- /docs/specs/semconv/gen-ai/aws-bedrock/
- /docs/specs/semconv/gen-ai/azure-ai-inference/
- /docs/specs/semconv/gen-ai/gen-ai-events/
- /docs/specs/semconv/gen-ai/gen-ai-exceptions/
- /docs/specs/semconv/gen-ai/gen-ai-metrics/
- /docs/specs/semconv/gen-ai/mcp/
- /docs/specs/semconv/gen-ai/non-normative/examples-llm-calls/
- /docs/specs/semconv/gen-ai/openai/
- /docs/specs/semconv/gen-ai/gen-ai-spans/

## 출처가 "전체 실행 흐름 추적"과 관련된 이유

이 저장소는 GenAI 클라이언트, MCP, 그리고 OpenAI/Anthropic/Bedrock/Azure 같은 공급자별 semantic convention의 공식 출처다. "전체 실행 흐름 추적"의 표준 attribute 명세(`gen_ai.*`, `server.address`, `error.type`)와 공급자별 차이점을 단일 진실 공급원으로 참조할 수 있다. 2024년 OpenTelemetry semantic-conventions 저장소에서 분리되어 발전 중이며, 현재 status는 Development 단계다.