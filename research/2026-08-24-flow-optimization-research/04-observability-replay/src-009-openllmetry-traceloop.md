---
id: src-009
fetched_at: 2026-08-24T11:55:00Z
url: https://github.com/traceloop/openllmetry
canonical_url: https://github.com/traceloop/openllmetry
source_type: oss-code
title: OpenLLMetry (Traceloop SDK) — OpenTelemetry-based LLM/GenAI Observability
authors: []
organization: Traceloop
published_or_released: 2025 (active)
relevance_axes: ["04"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "Traceloop 공식 README 발췌. 인스트루먼트 대상 프레임워크·제공자·벡터 DB 리스트와 시작 코드 발췌."
---

# 원문 발췌 / 본문

## 목적
LLM·GenAI 애플리케이션의 오픈소스 관측, OpenTelemetry 기반. 표준 OTel 데이터를 emit하고 기존 관측 백엔드에 연결 가능.

## 시작
```bash
pip install traceloop-sdk
```
```python
from traceloop.sdk import Traceloop

Traceloop.init()
```
즉시 로컬 트레이스 가시화:
```python
Traceloop.init(disable_batch=True)
```

## 인스트루먼트·테스트된 프레임워크
- Agno
- AWS Strands
- CrewAI
- Haystack
- LangChain
- Langflow
- LangGraph
- LiteLLM
- LlamaIndex
- OpenAI Agents
- **MCP**

## 인스트루먼트된 LLM/AI 제공자·서비스
Aleph Alpha, Anthropic, AWS Bedrock, Cohere, Gemini, Groq, Hugging Face, IBM Watsonx AI, Mistral AI, Ollama, OpenAI/Azure OpenAI, Replicate, SageMaker, Together AI, Vertex AI, WRITER.

## 인스트루먼트된 벡터 DB
Chroma, LanceDB, Marqo, Milvus, Pinecone, Qdrant, Weaviate.

## 관측 가능 대상
OpenTelemetry가 이미 지원하는 모든 것을 인스트루먼트 가능 — DB, API 호출, 애플리케이션 코드. 여기에 LLM·벡터 DB 특화 인스트루먼테이션 추가.

## OTel GenAI 컨벤션
"프로젝트의 시맨틱 컨벤션이 OpenTelemetry의 일부가 �". 정확한 필드별 속성 리스트는 본 README에 없음.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 (6) 블랙박스 관측에 직접 매핑. MCP 인스트루먼트가 포함된다는 점은 우리 atlas가 MCP 도구 호출 트레이스를 그대로 흡수할 수 있음을 의미. OpenTelemetry 표준 emit은 Phoenix, LangSmith 등 다양한 백엔드로 같은 트레이스를 라우팅 가능함을 시사.

# 추후 검증 필요

- 실제 SDK 코드에서 어떤 속성 키로 캡처하는지 — `gen_ai.*` 네임스페이스 사용하는지, 자체 `llm.*` 네임스페이스 사용하는지 소스 코드 검증.
- 디폴트 OTLP endpoint가 어디인지(Grafana/Tempo, Jaeger, Phoenix 모두 호환되는지).
