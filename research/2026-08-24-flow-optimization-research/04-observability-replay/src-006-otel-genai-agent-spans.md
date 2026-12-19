---
id: src-006
fetched_at: 2026-08-24T11:40:00Z
url: https://raw.githubusercontent.com/open-telemetry/semantic-conventions-genai/main/docs/gen-ai/gen-ai-agent-spans.md
canonical_url: https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-agent-spans.md
source_type: documentation
title: GenAI Agent Spans Specification — OpenTelemetry GenAI Semantic Conventions
authors: []
organization: OpenTelemetry GenAI SIG / CNCF
published_or_released: 2025 (active)
relevance_axes: ["04"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "GitHub raw markdown 발췌. 5개 span 정의(create_agent, invoke_agent client/internal, invoke_workflow, plan) 전체 + JSON 예시 1건."
---

# 원문 발췌 / 본문

## 개요
GenAI 에이전트는 추론·로직·외부 도구 접근을 생성 AI 모델과 결합. 시맨틱 컨벤션은 일반 GenAI span을 확장/오버라이드하며 로컬 GenAI 프레임워크 작업에 적용.

## Spans

### Create Agent Span
원격 에이전트 서비스에서의 에이전트 생성 기술.

- `gen_ai.operation.name`: `create_agent`
- Span name: `create_agent {gen_ai.agent.name}`
- Span kind: `CLIENT`
- Requirement level: Recommended

핵심 속성:
- Required: `gen_ai.operation.name`, `gen_ai.provider.name`
- Conditionally Required: `error.type`, `gen_ai.agent.description`, `gen_ai.agent.id`, `gen_ai.agent.name`, `gen_ai.agent.version`, `gen_ai.request.model`, `server.port`
- Recommended: `server.address`
- Opt-In: `gen_ai.system_instructions`

Sampling-critical 속성: `gen_ai.agent.name`, `gen_ai.operation.name`, `gen_ai.provider.name`, `gen_ai.request.model`, `server.address`, `server.port`

---

### Invoke Agent Client Span
원격 서비스 에이전트 호출 (OpenAI Assistants API, AWS Bedrock Agents).

- `gen_ai.operation.name`: `invoke_agent`
- Span name: `invoke_agent {gen_ai.agent.name}`
- Span kind: `CLIENT`

핵심 속성:
- Required: `gen_ai.operation.name`, `gen_ai.provider.name`
- Conditionally Required: `error.type`, `gen_ai.agent.description`, `gen_ai.agent.id`, `gen_ai.agent.name`, `gen_ai.agent.version`, `gen_ai.conversation.id`, `gen_ai.data_source.id`, `gen_ai.output.type`, `gen_ai.request.choice.count`, `gen_ai.request.seed`, `server.port`
- Recommended: `gen_ai.request.frequency_penalty`, `gen_ai.request.max_tokens`, `gen_ai.request.model`, `gen_ai.request.presence_penalty`, `gen_ai.request.previous_response.id`, `gen_ai.request.stop_sequences`, `gen_ai.request.temperature`, `gen_ai.request.top_p`, `gen_ai.response.finish_reasons`, `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`
- Opt-In: `gen_ai.input.messages`, `gen_ai.output.messages`, `gen_ai.system_instructions`, `gen_ai.tool.definitions`

`gen_ai.input.messages` 예시:
```json
[
  {"role": "user", "parts": [{"type": "text", "content": "Weather in Paris?"}]},
  {"role": "assistant", "parts": [{"type": "tool_call", "id": "call_VSPygqKTWdrhaFErNvMV18Yl", "name": "get_weather", "arguments": {"location": "Paris"}}]},
  {"role": "tool", "parts": [{"type": "tool_call_response", "id": "call_VSPygqKTWdrhaFErNvMV18Yl", "response": "rainy, 57°F"}]}
]
```

---

### Invoke Agent Internal Span
동일 프로세스 내 에이전트 호출 (LangChain agents, CrewAI).

- `gen_ai.operation.name`: `invoke_agent`
- Span kind: `INTERNAL`

Client span과 동일 속성, 단 `gen_ai.provider.name`, `server.address`, `server.port`, `gen_ai.request.previous_response.id` 제외. Sampling-critical: `gen_ai.agent.name`, `gen_ai.operation.name`, `gen_ai.request.model`.

---

### Invoke Workflow Span
여러 에이전트/GenAI 작업을 조율하는 워크플로 실행 표현.

- `gen_ai.operation.name`: `invoke_workflow`
- Span name: `invoke_workflow {gen_ai.workflow.name}`
- Span kind: `INTERNAL`

**다른 작업 내부 호출에는 보고하지 말 것**, 사용자 진입점에서만 보고.

프레임워크별 예시:
- ADK: `Runner.run(...)` (multi-agent 또는 graph workflow)
- CrewAI: `Crew.kickoff()`
- LangChain/LangGraph: `*Graph*.invoke(...)`
- Microsoft Agent Framework: `Workflow*.run(...)`
- OpenAI Agents: `Runner.run(starting_agent=...)` (handoff 또는 sub-agents)

워크플로 이름은 low cardinality 유지. 인스트루먼트 시점 상수 `"StateGraph"` 등 사용 금지.

---

### Plan Span
에이전트 계획/작업 분해 단계 표현.

- `gen_ai.operation.name`: `plan`
- Span name: `plan {gen_ai.agent.name}` 또는 `plan`
- Span kind: `INTERNAL`

계획 생성 LLM 호출은 plan span의 child. 계획에서 생성된 tool/task span은 동일 `invoke_agent` span 아래 sibling.

---

## Enumerated Values

**`gen_ai.operation.name` well-known**: `chat`, `create_agent`, `create_memory`, `create_memory_store`, `delete_memory`, `delete_memory_store`, `embeddings`, `execute_tool`, `fetch_response`, `generate_content`, `invoke_agent`, `invoke_workflow`, `plan`, `retrieval`, `search_memory`, `text_completion`, `update_memory`, `upsert_memory`

**`gen_ai.provider.name` well-known**: `anthropic`, `aws.bedrock`, `azure.ai.inference`, `azure.ai.openai`, `cohere`, `deepseek`, `gcp.gemini`, `gcp.gen_ai`, `gcp.vertex_ai`, `groq`, `ibm.watsonx.ai`, `mistral_ai`, `moonshot_ai`, `openai`, `perplexity`, `x_ai`

**`gen_ai.output.type` well-known**: `image`, `json`, `speech`, `text`

**`error.type` well-known**: `_OTHER`

## 핵심 인용

> "`gen_ai.agent.id` should be a provider-assigned stable identifier (e.g., AWS Bedrock ARN, GCP Agent Registry ID), NOT in-memory instance IDs."

> "`gen_ai.conversation.id` should only be populated when readily available; do not use UUIDs, trace IDs, or content hashes as fallbacks."

> "`gen_ai.input.messages`, `gen_ai.output.messages`, and `gen_ai.tool.definitions` may contain sensitive information including PII."

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 (6) 블랙박스 관측·(2) lineage에 직접 매핑. `invoke_workflow` vs `invoke_agent` 구분은 atlas에서 다중 에이전트 오케스트레이션의 부모/자식 노드 키. `plan` span은 (2) lineage의 "포함된 이유뿐 아니라 제외되거나 잘린 이유" 추적에 사용 가능 — 계획 단계에서 어떤 작업이 분해되어 어떤 작업이 의도적으로 누락되었는지 기록 가능. PII 경고 표기는 (9) 민감정보 노출 통제의 1차 마스킹 대상.

# 추후 검증 필요

- `execute_tool` span의 정식 정의는 본 페이지에서 별도 섹션 링크 — 별도 발췌 필요.
- `create_memory`/`search_memory` 등 메모리 작업 span 정의 검증.
