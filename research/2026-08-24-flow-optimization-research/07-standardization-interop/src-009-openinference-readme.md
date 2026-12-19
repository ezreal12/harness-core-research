---
id: src-009
fetched_at: 2026-08-24T11:42:00Z
url: https://raw.githubusercontent.com/Arize-ai/openinference/main/README.md
canonical_url: https://github.com/Arize-ai/openinference
source_type: oss-code
title: OpenInference specification overview — README
authors: []
organization: Arize AI
published_or_released: access only — active repository
relevance_axes: ["07"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "Raw README from main branch; specification itself is in spec/ markdown subdirectory"
---

# 원문 발췌 / 본문

> OpenInference is a set of conventions and plugins that complements OpenTelemetry to enable tracing of AI applications. It is natively supported by Arize Phoenix and Arize AX, but works with any OpenTelemetry-compatible backend.

> The OpenInference specification is defined in markdown files under the `spec/` directory. It provides insight into LLM invocations and surrounding context such as vector store retrieval and external tool usage. The spec is transport and file-format agnostic, designed to work with JSON, ProtoBuf, and DataFrames.

**Span Kinds (semantic conventions for span types)**

- **LLM** — Model invocations and completions
- **CHAIN** — Sequential application logic
- **RETRIEVER** — Vector store and document retrieval
- **TOOL** — External tool/API calls
- **EMBEDDING** — Embedding generation calls
- **AGENT** — Autonomous agent operations
- **GUARDRAIL** — Safety/validation checks
- **EVALUATOR** — Evaluation operations
- **RERANKER** — Result reranking operations

**Attribute Conventions (standardized across spans)**

- `input.value` / `output.value` — Captured payloads
- `llm.model_name` — Model identification
- `llm.token_count` — Token usage metrics
- `tool.name` — Tool identification
- `retriever.query` — Retrieval queries

**Instrumentation Packages**

- Python: OpenAI, OpenAI Agents, Claude Agent SDK, LlamaIndex, LangChain, DSPy, AWS Bedrock, MCP, MistralAI, VertexAI, CrewAI, Haystack, LiteLLM, Groq, Anthropic, Google GenAI/ADK, Autogen AgentChat, PydanticAI, smolagents, Pipecat, Together, Ollama, Cohere
- JavaScript: Bedrock, Bedrock Agent Runtime, LangChain.js, MCP, OpenAI, Anthropic, Claude Agent SDK
- Java: LangChain4j, Spring AI, annotation-based manual tracing
- Go: Anthropic Go SDK, official OpenAI Go SDK (Go 1.25+)

**Supported Destinations**

- Arize Phoenix
- Arize AX
- Any OTEL-compatible collector

# 우리 프로젝트와의 연결

> 본 프로젝트의 (6) 블랙박스 관측은 "vendor 무관 OTLP 백엔드로 보낼 수 있는 span"이 실용적 최소 요건이며, OpenInference는 이미 30+ instrumentation 패키지로 이 조건을 만족한다. 9개의 span kind는 lineage 그래프의 노드 타입 분류에 직접 사용할 수 있다(특히 AGENT / TOOL / RETRIEVER / CHAIN 분리는 MCP와 A2A를 함께 쓸 때의 호출 그래프를 자연스럽게 표현한다). 다만 `input.value`/`output.value`처럼 PII 위험이 큰 attribute는 (9) 민감정보 노출 축과 충돌하므로 opt-out 정책이 필요.

# 추후 검증 필요

> 1) attribute 전체 셋과 stability(특히 LLM span의 `llm.invocation_parameters`, `llm.input_messages`, `llm.output_messages`)는 spec/ 디렉터리 원문으로 확인. 2) MCP instrumentation 패키지가 OpenInference 스키마에서 어떤 span kind를 emit하는지 코드로 확인 — 본 프로젝트의 lineage가 MCP 호출을 정확히 잡으려면 필요.
