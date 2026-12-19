---
id: src-007
fetched_at: 2026-08-24T11:36:00Z
url: https://opentelemetry.io/docs/specs/semconv/attributes-registry/gen-ai/
canonical_url: https://opentelemetry.io/docs/specs/semconv/attributes-registry/gen-ai/
source_type: documentation
title: OpenTelemetry GenAI Attributes Registry — attribute keys & enumerated values
authors: []
organization: OpenTelemetry (CNCF)
published_or_released: "moved notice — current spec at open-telemetry/semantic-conventions-genai"
relevance_axes: ["07"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "Public attributes registry page; all listed `gen_ai.*` attributes marked Deprecated with link to semantic-conventions-genai repo"
---

# 원문 발췌 / 본문

> All `gen_ai.*` attributes listed in the main table are marked Deprecated and have moved to a separate repository at `open-telemetry/semantic-conventions-genai`.

**Attribute groups (excerpt of namespaced keys)**

- **Agent**: `gen_ai.agent.description`, `gen_ai.agent.id`, `gen_ai.agent.name`, `gen_ai.agent.version`
- **Conversation**: `gen_ai.conversation.id`
- **Embeddings**: `gen_ai.embeddings.dimension.count`
- **Evaluation**: `gen_ai.evaluation.explanation`, `gen_ai.evaluation.name`, `gen_ai.evaluation.score.label`, `gen_ai.evaluation.score.value`
- **Messages**: `gen_ai.input.messages`, `gen_ai.output.messages`, `gen_ai.system_instructions`
- **Operation**: `gen_ai.operation.name`
- **Output**: `gen_ai.output.type`
- **Prompts**: `gen_ai.prompt.name`
- **Provider**: `gen_ai.provider.name`
- **Request parameters**: `gen_ai.request.choice.count`, `gen_ai.request.encoding_formats`, `gen_ai.request.frequency_penalty`, `gen_ai.request.max_tokens`, `gen_ai.request.model`, `gen_ai.request.presence_penalty`, `gen_ai.request.seed`, `gen_ai.request.stop_sequences`, `gen_ai.request.stream`, `gen_ai.request.temperature`, `gen_ai.request.top_k`, `gen_ai.request.top_p`
- **Response**: `gen_ai.response.finish_reasons`, `gen_ai.response.id`, `gen_ai.response.model`, `gen_ai.response.time_to_first_chunk`
- **Retrieval**: `gen_ai.retrieval.documents`, `gen_ai.retrieval.query.text`
- **Tools**: `gen_ai.tool.call.arguments`, `gen_ai.tool.call.id`, `gen_ai.tool.call.result`, `gen_ai.tool.definitions`, `gen_ai.tool.description`, `gen_ai.tool.name`, `gen_ai.tool.type`
- **Usage**: `gen_ai.usage.cache_creation.input_tokens`, `gen_ai.usage.cache_read.input_tokens`, `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`, `gen_ai.usage.reasoning.output_tokens`
- **Workflow**: `gen_ai.workflow.name`

**Well-Known Value Enums**

- `gen_ai.operation.name`: `chat`, `create_agent`, `embeddings`, `execute_tool`, `generate_content`, `invoke_agent`, `invoke_workflow`, `retrieval`, `text_completion`
- `gen_ai.output.type`: `image`, `json`, `speech`, `text`
- `gen_ai.provider.name`: `anthropic`, `aws.bedrock`, `azure.ai.inference`, `azure.ai.openai`, `cohere`, `deepseek`, `gcp.gemini`, `gcp.gen_ai`, `gcp.vertex_ai`, `groq`, `ibm.watsonx.ai`, `mistral_ai`, `openai`, `perplexity`, `x_ai`
- `gen_ai.token.type`: `input`, `output`

**Stability**

All enumerated values for `gen_ai.operation.name`, `gen_ai.output.type`, `gen_ai.provider.name`, `gen_ai.token.type` are marked as Development stability.

**Deprecated Attributes**

- `gen_ai.completion`, `gen_ai.prompt`, `gen_ai.system` (replaced by `gen_ai.provider.name`)
- `gen_ai.usage.completion_tokens` (replaced by `gen_ai.usage.output_tokens`)
- `gen_ai.usage.prompt_tokens` (replaced by `gen_ai.usage.input_tokens`)

**Span conventions**

> The provided page does not define events such as `gen_ai.choice` or `gen_ai.content`, nor does it contain span-naming conventions.

# 우리 프로젝트와의 연결

> 본 프로젝트가 (5) 다중 메트릭+노출과 (6) 블랙박스 관측을 같은 평가로 묶으려면, 모든 하네스가 공통으로 노출하는 OTLP attribute 셋이 필요하다. `gen_ai.provider.name`의 15개 well-known 값과 `gen_ai.operation.name`의 9개 값(특히 `invoke_agent`/`execute_tool`/`chat`)은 본 프로젝트의 lineage 노드 타입을 정의하는 데 직접적인 어휘를 제공한다. cache_read.input_tokens / cache_creation.input_tokens의 존재는 (13) KV-cache 효율 축과 자연스럽게 연결된다.

# 추후 검증 필요

> 페이지에 "Development" stability 배지 부착. 즉 표준이 stable로 졸업하지 않았으므로 본 프로젝트가 이 attribute 셋을 atlas의 정식 키로 채택하면 후속 호환성 변경에 대비한 version pinning 전략이 필요. raw spec 본문(span kind 정의, event 정의)은 별도 fetch 필요.
