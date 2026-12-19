---
url: https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-spans.md
title: Semantic conventions for generative client AI spans
fetched_at: 2026-08-31
source_type: docs
relevance: execution-tracing
authors: OpenTelemetry SIG
year: 2026
venue: OpenTelemetry
---

# Semantic conventions for generative client AI spans

Status: Development.

## Spans

GenAI spans represent logical operations as observed by the caller. They SHOULD cover the duration of the operation, starting when it is initiated and ending when the response is fully received or the operation is terminated due to an error or cancellation. If a transient issue happened and the request was retried automatically, the corresponding span SHOULD cover the duration of the logical operation with all retries.

### Inference

This span represents a client call to Generative AI model or service that generates a response or requests a tool call based on the input prompt.

- Span kind SHOULD be CLIENT and MAY be set to INTERNAL on spans representing call to models running in the same process. It's RECOMMENDED to use CLIENT kind when the GenAI system being instrumented usually runs in a different process than its client or when the GenAI call happens over instrumented protocol such as HTTP.
- Span name SHOULD be `{gen_ai.operation.name} {gen_ai.request.model}`. Semantic conventions for individual GenAI systems and frameworks MAY specify different span name format.
- Span status SHOULD follow the Recording Errors document.

#### Required attributes (Inference span)

- gen_ai.operation.name (string, Required) — chat, generate_content, text_completion
- gen_ai.provider.name (string, Required) — openai, gcp.gen_ai, gcp.vertex_ai, aws.bedrock, etc.

#### Conditionally Required

- error.type — if the operation ended in an error
- gen_ai.conversation.id — conversation/session/thread unique identifier
- gen_ai.output.type — text, json, image (when output format is requested)
- gen_ai.prompt.name — when a named prompt template is used
- gen_ai.prompt.version — when gen_ai.prompt.name is set and version is available
- gen_ai.request.choice.count — target candidate completions
- gen_ai.request.model — name of model requested (e.g. gpt-4)
- gen_ai.request.seed — if the request includes a seed
- gen_ai.request.stream — if the request is streaming
- gen_ai.request.top_k — top-K sampling setting
- server.port — when server.address is set

#### Recommended attributes

- gen_ai.conversation.compacted — whether the effective conversation context used for this operation is a compacted view of a prior conversation
- gen_ai.request.frequency_penalty, presence_penalty, temperature, top_p, max_tokens, stop_sequences
- gen_ai.request.previous_response.id — OpenAI Responses API previous_response_id, Google Interactions API previous_interaction_id
- gen_ai.request.reasoning.level — reasoning/thinking effort level requested
- gen_ai.response.finish_reasons — array of stop reasons
- gen_ai.response.id — unique identifier for the completion
- gen_ai.response.model — name of model that generated the response
- gen_ai.response.time_to_first_chunk — streaming TTFT
- gen_ai.usage.audio.cache_read.input_tokens, audio.input_tokens, audio.output_tokens
- gen_ai.usage.cache_read.input_tokens, cache_write.input_tokens
- gen_ai.usage.image.cache_read.input_tokens, image.input_tokens, image.output_tokens
- gen_ai.usage.input_tokens, output_tokens — total
- gen_ai.usage.reasoning.output_tokens — output tokens used for reasoning
- gen_ai.usage.text.cache_read.input_tokens, text.input_tokens, text.output_tokens
- server.address — GenAI server address

#### Opt-in attributes

- gen_ai.input.messages — chat history provided to the model as input (with role/parts JSON structure)
- gen_ai.output.messages — model responses
- gen_ai.prompt.variable — variables supplied to the prompt template
- gen_ai.system_instructions — system message separately from chat history
- gen_ai.tool.definitions — list of tool definitions available to the agent

### Other GenAI spans

- Embeddings: span for vector embedding calls.
- Retrievals: span for retrieval-augmented steps.
- Fetch response: span for fetch-style completions.
- Memory: span for memory read/write.
- Execute tool span: span for tool invocations.

### Capturing instructions, inputs, and outputs

- Full (buffered) content: attributes can carry full content, or content can be uploaded to external storage with a reference attribute.
- Streaming chunks: spans SHOULD handle streaming events consistently with their buffered counterparts.

## 출처가 "전체 실행 흐름 추적"과 관련된 이유

이 문서는 OpenTelemetry GenAI semantic conventions의 핵심 명세로, LLM 호출(inference), 임베딩, 검색(retrieval), 메모리, 도구 호출(execute_tool) 각각에 대한 span 종류와 표준 attribute를 정의한다. trace 설계 시 span name 포맷(`{operation} {model}`), required vs opt-in 구분, 토큰 사용량·시간·스트리밍·추론 effort 등 핵심 메타데이터 표준이 모두 여기에 정리되어 있다.