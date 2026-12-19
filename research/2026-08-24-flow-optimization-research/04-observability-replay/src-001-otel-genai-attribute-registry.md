---
id: src-001
fetched_at: 2026-08-24T11:05:00Z
url: https://opentelemetry.io/docs/specs/semconv/registry/attributes/gen-ai/
canonical_url: https://opentelemetry.io/docs/specs/semconv/registry/attributes/gen-ai/
source_type: documentation
title: GenAI Attributes — OpenTelemetry Semantic Conventions Registry
authors: []
organization: OpenTelemetry / CNCF
published_or_released: 2025-09 (v1.37 with gen_ai.agent promotion)
relevance_axes: ["04"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "공식 레지스트리 페이지. 핵심 gen_ai.* 속성 표 전체 발췌."
---

# 원문 발췌 / 본문

> OpenTelemetry GenAI 시맨틱 컨벤션 레지스트리. 모든 속성은 새 저장소로 이동되었으며 본 페이지에서는 deprecated 마크. 본문 표에서 핵심 속성 발췌.

## 핵심 GenAI 속성 (일부)

| Attribute | Type | 정의 |
|---|---|---|
| `gen_ai.agent.id` | string | GenAI 에이전트의 고유 식별자 |
| `gen_ai.agent.name` | string | 애플리케이션이 제공하는 사람이 읽을 수 있는 에이전트 이름 |
| `gen_ai.agent.description` | string | 에이전트 자유 설명 |
| `gen_ai.agent.version` | string | 에이전트 버전 |
| `gen_ai.conversation.id` | string | 대화(세션, 스레드) 고유 식별자 |
| `gen_ai.data_source.id` | string | 에이전트/RAG 그라운딩 데이터 소스 식별자 |
| `gen_ai.evaluation.name` | string | 평가 지표 이름 |
| `gen_ai.evaluation.score.value` | double | 평가 점수 |
| `gen_ai.evaluation.score.label` | string | 사람용 라벨 (low cardinality) |
| `gen_ai.input.messages` | any | 모델 입력 채팅 히스토리 (PII 가능) |
| `gen_ai.output.messages` | any | 모델 응답 메시지 (PII 가능) |
| `gen_ai.output.type` | string | 클라이언트가 요청한 콘텐츠 타입: `image`, `json`, `speech`, `text` |
| `gen_ai.prompt.name` | string | 프롬프트 식별 이름 |
| `gen_ai.operation.name` | string | 수행 중인 작업. well-known: `chat`, `create_agent`, `embeddings`, `execute_tool`, `generate_content`, `invoke_agent`, `invoke_workflow`, `retrieval`, `text_completion` |
| `gen_ai.provider.name` | string | GenAI 제공자. well-known: `anthropic`, `aws.bedrock`, `azure.ai.inference`, `azure.ai.openai`, `cohere`, `deepseek`, `gcp.gemini`, `gcp.gen_ai`, `gcp.vertex_ai`, `groq`, `ibm.watsonx.ai`, `mistral_ai`, `openai`, `perplexity`, `x_ai` |
| `gen_ai.request.choice.count` | int | 후보 생성 수 |
| `gen_ai.request.frequency_penalty` | double | frequency penalty 설정 |
| `gen_ai.request.max_tokens` | int | 최대 생성 토큰 |
| `gen_ai.request.model` | string | 요청 모델 |
| `gen_ai.request.presence_penalty` | double | presence penalty 설정 |
| `gen_ai.request.seed` | int | 동일 시드면 동일 결과 가능성 ↑ |
| `gen_ai.request.stop_sequences` | string[] | stop 시퀀스 목록 |
| `gen_ai.request.stream` | boolean | 스트리밍 모드 여부 |
| `gen_ai.request.temperature` | double | temperature |
| `gen_ai.request.top_k` | double | top_k |
| `gen_ai.request.top_p` | double | top_p |
| `gen_ai.response.finish_reasons` | string[] | 모델 정지 이유 배열 |
| `gen_ai.response.id` | string | completion 고유 ID |
| `gen_ai.response.model` | string | 응답 생성 모델 |
| `gen_ai.response.time_to_first_chunk` | double | 스트리밍 첫 청크까지 시간(초) |
| `gen_ai.retrieval.documents` | any | 검색된 문서 (`id`, `score` 포함 권장) |
| `gen_ai.retrieval.query.text` | string | 검색 쿼리 (민감정보 가능) |
| `gen_ai.system_instructions` | any | 시스템 메시지/지시 (민감정보 가능) |
| `gen_ai.token.type` | string | `input`, `output` |
| `gen_ai.tool.definitions` | any | 에이전트/모델에 노출된 도구 정의 목록 |
| `gen_ai.tool.description` | string | 도구 설명 |
| `gen_ai.tool.name` | string | 사용된 도구 이름 |
| `gen_ai.tool.type` | string | `function`, `extension`, `datastore` |
| `gen_ai.tool.call.arguments` | any | 도구 호출 파라미터 (민감정보 가능) |
| `gen_ai.tool.call.id` | string | 도구 호출 식별자 |
| `gen_ai.tool.call.result` | any | 도구 호출 결과 (성공 시, 민감정보 가능) |
| `gen_ai.usage.cache_creation.input_tokens` | int | 제공자 캐시에 기록된 입력 토큰 (`input_tokens`에 포함 권장) |
| `gen_ai.usage.cache_read.input_tokens` | int | 제공자 캐시에서 읽은 입력 토큰 |
| `gen_ai.usage.input_tokens` | int | 입력 토큰 (캐시 포함 권장) |
| `gen_ai.usage.output_tokens` | int | 출력 토큰 |
| `gen_ai.usage.reasoning.output_tokens` | int | 추론에 사용된 출력 토큰 (`output_tokens`에 포함 권장) |
| `gen_ai.workflow.name` | string | 사람이 읽을 수 있는 워크플로 이름 |

## Deprecated 속성

| Attribute | Replacement |
|---|---|
| `gen_ai.completion` | Event API 사용 |
| `gen_ai.prompt` | Event API 사용 |
| `gen_ai.system` | `gen_ai.provider.name` |
| `gen_ai.usage.completion_tokens` | `gen_ai.usage.output_tokens` |
| `gen_ai.usage.prompt_tokens` | `gen_ai.usage.input_tokens` |

## DepOpenAI

| Attribute | Replacement |
|---|---|
| `gen_ai.openai.request.response_format` | `gen_ai.output.type` |
| `gen_ai.openai.request.seed` | `gen_ai.request.seed` |
| `gen_ai.openai.request.service_tier` | `openai.request.service_tier` |
| `gen_ai.openai.response.service_tier` | `openai.response.service_tier` |
| `gen_ai.openai.response.system_fingerprint` | `openai.response.system_fingerprint` |

## 핵심 인용

> "All attributes below have been moved to the OpenTelemetry GenAI semantic conventions repository and are marked deprecated in the source."

> "MCP (Model Context Protocol) attributes are not present in this content." — 본 페이지에는 MCP 속성 미수록, 별도 저장소로 이동

# 우리 프로젝트와의 연결

이 자료는 LANDSCAPE_AND_SOURCES.md의 6개 공백 중 (6) 블랙박스 관측과 (2) lineage의 표준 스키마 직접 매핑에 사용. `gen_ai.operation.name`의 `invoke_agent`, `execute_tool` 워크넘과 `gen_ai.tool.call.id`/`arguments`/`result` 3종은 counterfactual replay에서 동일 입력 복원·대체 도구 호출 시 1차 키.

# 추후 검증 필요

- 본 페이지의 모든 속성은 새 저장소로 이동되어 deprecated. 실제 최신 정의는 https://github.com/open-telemetry/semantic-conventions-genai 의 `model/` 폴더 YAML로 재확인 필요.
- MCP 속성(`mcp.*`) 본 페이지에 없음, 별도 페이지 검증 필요.
