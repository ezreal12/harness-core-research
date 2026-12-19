---
id: src-003
fetched_at: 2026-08-24T11:20:00Z
url: https://github.com/Arize-ai/openinference/blob/main/spec/semantic_conventions.md
canonical_url: https://github.com/Arize-ai/openinference/blob/main/spec/semantic_conventions.md
source_type: oss-code
title: OpenInference Semantic Conventions — Span Attributes for AI Observability
authors: []
organization: Arize AI
published_or_released: 2025 (active)
relevance_axes: ["04"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "Arize AI 공식 사양 파일 발췌. span kind, llm.*, tool.*, retrieval.*, agent.* 표 전체 발췌."
---

# 원문 발� / 본문

## Span Kinds — `openinference.span.kind` 필수

| Kind | 설명 |
|------|------|
| `LLM` | LLM 호출 (OpenAI, Llama 등 chat completion / text generation) |
| `EMBEDDING` | 임베딩 서비스 호출 |
| `CHAIN` | LLM 애플리케이션 단계의 시작 또는 링크 |
| `RETRIEVER` | 데이터 검색 단계 (벡터 스토어, DB) |
| `RERANKER` | 입력 문서 집합 rerank |
| `TOOL` | 외부 도구 호출 (계산기, API, 함수 실행) |
| `AGENT` | LLM과 도구 호출을 포함하는 추론 블록 |
| `GUARDRAIL` | jailbreak / 부적절 응답 차단 컴포넌트 |
| `EVALUATOR` | LLM 출력 평가 함수/프로세스 호출 |
| `PROMPT` | 프롬프트 템플릿 렌더링 |

## LLM 속성 (발췌)

| 속성 | Type | 설명 |
|---|---|---|
| `llm.system` | String | 클라이언트/서버가 식별한 AI 제품. well-known: `anthropic`, `openai`, `vertexai`, `cohere`, `mistralai`, `xai`, `deepseek`, `amazon`, `meta`, `ai21` |
| `llm.provider` | String | 호스팅 제공자: `anthropic`, `openai`, `cohere`, `mistralai`, `azure`, `google`, `aws`, `xai`, `deepseek`, `groq`, `fireworks`, `moonshot`, `cerebras`, `perplexity`, `together`, `ollama` |
| `llm.model_name` | String | 사용된 모델명 (response.model_name 우선, fallback to request.model_name) |
| `llm.request.model_name` | String | 호출자가 보낸 요청 모델 (라우팅 시 response와 다를 수 있음) |
| `llm.response.model_name` | String | 응답을 실제로 생성한 모델 |
| `llm.invocation_parameters` | JSON String | 호출 시 사용된 파라미터 |
| `llm.finish_reason` | String | 정지 이유: `"stop"`, `"length"` 등 |
| `llm.input_messages` | List | 채팅 입력 메시지 (인덱스 평탄화: `llm.input_messages.0.message.role`) |
| `llm.output_messages` | List | 응답 메시지 |
| `llm.function_call` | JSON String | 함수 호출 상세 |
| `llm.prompt_template.template` | String | `{variable}` 플레이스홀더 템플릿 |
| `llm.prompt_template.variables` | JSON String | key-value 매핑 |
| `llm.prompt_template.version` | String | 템플릿 버전 |
| `llm.token_count.prompt` | Integer | 프롬프트 토큰 |
| `llm.token_count.completion` | Integer | 응답 토큰 |
| `llm.token_count.total` | Integer | 합계 |
| `llm.token_count.prompt_details.cache_read` | Integer | 캐시 적중 (OpenAI cached_tokens 매핑) |
| `llm.token_count.prompt_details.cache_write` | Integer | 캐시 미스 중 기록 (Anthropic 특화) |
| `llm.token_count.prompt_details.audio` | Integer | 오디오 입력 토큰 |
| `llm.token_count.completion_details.reasoning` | Integer | 추론 토큰 |
| `llm.token_count.completion_details.audio` | Integer | 오디오 출력 토큰 |
| `llm.cost.prompt` / `.completion` / `.total` | Float | USD 비용 |
| `llm.cost.prompt_details.input` / `.cache_input` / `.cache_read` / `.cache_write` / `.audio` | Float | 세부 비용 |
| `llm.cost.completion_details.output` / `.reasoning` / `.audio` | Float | 출력 세부 비용 |
| `llm.tools` | List | 모델에 노출된 도구 목록 |

## Message 속성

| 속성 | Type | 설명 |
|---|---|---|
| `message.role` | String | `"user"`, `"system"` 등 |
| `message.content` | String | 채팅 메시지 본문 |
| `message.contents` | List | 다중 콘텐츠 아이템 (텍스트+이미지 등) |
| `message.name` | String | tool/function 메시지 생성자 |
| `message.tool_call_id` | String | `tool_call.id` 매핑 |
| `message.tool_calls` | List | LLM이 생성한 도구 호출 |
| `message.function_call_arguments_json` | JSON String | 함수 호출 인자 |
| `message.function_call_name` | String | 함수 이름 |

## Message Content 속성 (멀티모달)

- `message_content.type`: `"text"`, `"image"`, `"audio"`, `"reasoning"`, `"tool_use"`
- `message_content.text`: 텍스트/추론 타입
- `message_content.image`: 이미지 객체
- `message_content.id`: 제공자 할당 식별자
- `message_content.signature`: 제공자 발행 opaque signature
- `message_content.data`: Anthropic `redacted_thinking.data` 매핑
- `message_content.encrypted_content`: OpenAI `encrypted_content`

## Tool 속성

- `tool.name`, `tool.description`, `tool.json_schema`, `tool.parameters`
- `tool.id` (결과 식별자)
- `tool_call.id`, `tool_call.function.name`, `tool_call.function.arguments`
- `tool_call.reasoning_signature` (Gemini)

## Retrieval 속성

- `retrieval.documents`: 검색 문서 리스트
- `document.id` (String/Integer)
- `document.content`
- `document.score` (Float)
- `document.metadata` (JSON String)

## Reranker 속성

- `reranker.input_documents`, `reranker.output_documents`
- `reranker.query`, `reranker.model_name`, `reranker.top_k`

## Agent 속성

- `agent.name`: 에이전트 span 이름
- `graph.node.id`: 실행 그래프 노드 ID
- `graph.node.name`: 사람이 읽을 수 있는 노드 이름
- `graph.node.parent_id`: 부모 노드 ID 참조 (root는 unset/빈 문자열)

## I/O 속성

- `input.value` (String), `input.mime_type`
- `output.value`, `output.mime_type`
- `metadata` (JSON String)

## 핵심 인용

> "`llm.model_name` keeps its existing meaning and remains required where applicable: it should equal `llm.response.model_name` when known, falling back to `llm.request.model_name` otherwise."

> List-based attributes use zero-based indexing with flattened names: `<prefix>.<index>.<suffix>`. 예: `llm.input_messages.0.message.role`, `llm.tools.0.tool.json_schema`.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 (6) 블랙박스 관측과 (2) lineage에 직접 매핑. `llm.token_count.prompt_details.cache_read/write`는 (5) 다중 메트릭의 캐시 노출 측정에 즉시 사용. `graph.node.id/parent_id`는 lineage atlas의 부모-자식 노드 키로 활용 가능.

# 추후 검증 필요

- 실제 구현은 `python/openinference-instrumentation-*`에서 attribute 자동 주입 확인.
- AGENT span이 LLM+TOOL을 포함할 때 child span 연결 규칙 코드 확인.
