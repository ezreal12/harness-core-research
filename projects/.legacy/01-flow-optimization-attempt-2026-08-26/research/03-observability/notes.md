# 03 — Observability (notes)

## 1. 핵심 발견 (3개)

### 발견 1 — Capture 단위는 2024~2026 사이에 "OTel span × LLM-specific attribute"로 수렴
조사한 12개 OSS/벤더 도구(OpenLLMetry, Langfuse, Phoenix, OpenInference, Helicone, Maxim AI, LangSmith, PromptLayer, Lunary, Datadog, Portkey, OTel GenAI semconv)는 모두 **OpenTelemetry span**을 기본 단위로 채택했다. span의 attribute는 **OpenInference** 또는 **OpenTelemetry GenAI semantic conventions**(`gen_ai.*`) 두 표준 중 하나로 인코딩된다. Langfuse는 자체 10-type 분류(event/span/generation/agent/tool/chain/retriever/evaluator/embedding/guardrail)를 OpenInference의 10 kind(LLM/EMBEDDING/CHAIN/RETRIEVER/RERANKER/TOOL/AGENT/GUARDRAIL/EVALUATOR/PROMPT)와 사실상 1:1 매핑한다. Phoenix는 OpenInference를 1급 시민으로 사용하고, OpenLLMetry는 자체 attribute를 쓰지만 OpenInference로 변환하는 span processor를 별도 패키지(`openinference-instrumentation-openllmetry`)로 제공한다. 따라서 2026년의 사실상 표준은 **"OTel trace tree + OpenInference span kind + `gen_ai.*` attribute namespace"** 의 3-축이다. 이 합의는 FlowProbe가 자체 attribute 체계를 만들지 않고 OpenInference/`gen_ai.*`를 채택하면 즉시 Phoenix/Langfuse/Datadog의 백엔드로 보낼 수 있다는 강한 근거가 된다.

### 발견 2 — Replay는 "단일 LLM 호출"과 "session 전체" 두 가지로 갈라진다
조사 결과 **counterfactual replay**를 1급 기능으로 노출하는 OSS는 발견되지 않았다. 대신 두 가지 형태의 replay가 존재한다. (a) **단일 LLM 호출 replay**는 Phoenix Playground("replay traced LLM calls")·Langfuse Playground·Datadog·PromptLayer 등 거의 모든 도구가 지원한다. (b) **Session-level replay**는 Langfuse("session replay")·Phoenix("chatbot-like UI")·Helicone("session UI")·LangSmith의 "trajectory" view가 해당한다. 특히 LangSmith의 run/trace/thread/trajectory 4-계층 데이터 모델은 "tree of runs" 와 "flat ordered list of messages" 를 분리한 점이 인상적이다 — 즉 트리 구조는 디버깅용, 평탄 메시지 리스트는 컨텍스트 합성 검토용. FlowProbe가 lineage 비교 실험을 하려면 (a) 트리 그대로 보존 + (b) 평탄 projection을 동시에 제공하는 이 4-계층 모델이 좋은 출발점이지만, **counterfactual** ("이 메시지 블록을 제거했다면") replay는 모든 도구에서 누락된 기능이다.

### 발견 3 — Sub-agent 모델링은 "parent_id 트리" 와 "sessionId/path 트리" 두 패턴
조사 결과 sub-agent를 모델링하는 두 가지 관용 패턴이 있다. (a) **OpenInference/Phoenix/Langfuse 패턴**: `AGENT` span kind + parent_id 링크. 이 경우 sub-agent는 OpenTelemetry의 표준 분산 트레이싱 메커니즘을 그대로 쓴다. OpenInference는 추가로 `agent.name`, `graph.node.id`, `graph.node.name`, `graph.node.parent_id` attribute로 실행 그래프 시각화를 명시적으로 지원한다. (b) **Helicone 패턴**: HTTP 헤더 3종(`Helicone-Session-Id`, `Helicone-Session-Path` `/parent/child/grandchild`, `Helicone-Session-Name`)로 명시적 트리 경로를 표현. 이 패턴은 gateway proxy가 모든 LLM 호출에 일관된 header를 강제할 수 있을 때 매우 효과적이지만, 단일 SDK 호출 안에서 끝나는 sub-agent에는 적용이 어렵다. Lunary는 `wrapAgent()` 데코레이터로 자동 부모-자식 연결을, LangSmith는 `thread_id` metadata로 multi-turn session을 묶는다. 결론적으로 FlowProbe는 **(a) OTel parent_id 트리**를 기본으로 채택하고, harness의 multi-agent 부분이 gateway를 거친다면 (b) Helicone path 스타일도 optional attribute로 허용하는 게 호환성 측면에서 가장 안전하다.

## 2. 검증된 사실 vs 미검증 주장

### 검증된 사실 (URL·문서에서 직접 확인됨)
- OpenInference는 10개 span kind + 30+ 자동 계측 패키지를 가진 Apache-2.0 OSS 프로젝트 (raw `2026-08-25_openinference_repo.md`, `2026-08-25_openinference_spec.md`).
- OpenTelemetry GenAI semantic conventions는 2026년 8월 기준 `Development` status이며, 신규 attribute는 `github.com/open-telemetry/semantic-conventions-genai`로 이동 (raw `2026-08-25_otel_semconv_genai_repo.md`).
- LangSmith는 run/trace/thread/trajectory 4계층 데이터 모델을 정의하고 trace당 25,000 run 한도를 둠 (raw `2026-08-25_langsmith_observability_concepts.md`).
- Langfuse는 `@observe()` decorator와 `propagate_attributes(session_id=...)` 패턴으로 multi-trace session을 묶음 (raw `2026-08-25_langfuse_sessions.md`).
- Helicone은 `Helicone-Session-Path`로 `/parent/child/grandchild` 명시적 path 트리를 정의 (raw `2026-08-25_helicone_sessions.md`).
- Phoenix Playground는 "replay traced LLM calls"를 1급 기능으로 노출 (raw `2026-08-25_phoenix_repo.md`).
- Datadog LLM Observability의 가격 모델: "An LLM span is a single call to an LLM provider. It's the only span we bill on. Tool, workflow, agent, embedding, and retrieval spans are all free." (raw `2026-08-25_datadog_agent_observability.md`).
- Portkey는 2026년 Palo Alto Networks에 인수되어 "PRISMA AIRS AI Gateway"로 리브랜드됨 (raw `2026-08-25_portkey_overview.md`).
- Langfuse는 2026년 1월부터 ClickHouse 자회사 (raw `2026-08-25_langfuse_repo.md`).
- Maxim AI는 자체 옵저버빌리티 제품(`/docs`)과 별개로 Apache-2.0 Bifrost gateway(`/bifrost`)를 운영 — 두 제품 라인이 분리됨 (raw `2026-08-25_maxim_ai_overview.md`, `2026-08-25_maxim_bifrost_gateway.md`).
- OpenInference attribute는 cache lineage를 1급 지원: `llm.token_count.prompt_details.cache_read` (cache hits) + `llm.token_count.prompt_details.cache_write` (cache misses). OpenAI는 `cached_tokens`, Anthropic은 `cache_read_input_tokens`/`cache_write_input_tokens`에 매핑 (raw `2026-08-25_openinference_semantic_conventions.md`).
- OpenInference는 reasoning tokens, audio tokens, multimodal content (text/image/audio/reasoning/tool_use)를 별도 attribute로 명시 (raw `2026-08-25_openinference_semantic_conventions.md`).

### 미검증 주장 (추가 검증 필요)
- "counterfactual replay를 표준화한 OSS는 적을 가능성" — 본 조사에서 명시적으로 counterfactual replay를 지원하는 OSS는 발견되지 않았으나, MLflow/LangSmith/Helicone의 private feature에 있을 가능성 있음. 추가 확인 필요.
- OpenLLMetry의 `disable_batch=True` 외 추가 옵션이 replay에 영향을 주는지 (raw `2026-08-25_openllmetry_repo.md`에 명시 없음) — 코드 미확인.
- Datadog의 "400% faster MTTR, 40% lower token usage per task" 사례 수치 — vendor 마케팅 수치 (raw `2026-08-25_datadog_agent_observability.md`).
- "Langfuse SDKs send tracing data asynchronously"의 정확한 지연/메모리 영향 (raw `2026-08-25_langfuse_data_model.md`에서 "non-blocking"만 명시) — 벤치마크 데이터 미확보.
- MLflow Tracing의 capture/replay 기능 — fetch 시도에서 403/404 (mlflow.org/docs/latest/llms/tracing/index). 별도 URL 확인 필요 (https://mlflow.org/docs/latest/llms/tracing/ 시도했지만 빈 응답).

## 3. 후보 측정 대상 (FlowProbe 프로젝트용)

| 측정 대상 | 측정 방법 | 근거 출처 |
|---|---|---|
| **Span kind 분포** | `openinference.span.kind` 별 span 수 / `as_type` 분포 | OpenInference spec [15], Langfuse observation types [18] |
| **Prompt lineage 보존율** | (a) 전체 메시지 트리 vs (b) trace에 기록된 prompt의 차이 | OpenInference input_messages [19], Langfuse data model [16] |
| **Token 계층 분리 정확도** | `llm.token_count.{prompt, completion, prompt_details.{cache_read, cache_write, audio}, completion_details.{reasoning, audio}}` 가 채워지는 비율 | OpenInference semantic conventions [19] |
| **Sub-agent 깊이** | trace tree의 최대 깊이 / agent span kind의 parent_id chain 길이 | LangSmith run tree [9], OpenInference graph.node [15], [19] |
| **Session replay 가능성** | sessionId 기반 trace group이 UI에서 timeline으로 재구성되는지 | Langfuse sessions [17], Helicone sessions [20] |
| **Counterfactual replay 가능성** | 단일 span/observation을 제거하거나 교체했을 때 trace 재생 가능 여부 — **조사에서 발견 안 됨** | (gap) |
| **Cache 적중 가시성** | `cache_read`/`cache_write` 토큰이 trace에 명시되는지 | OpenInference semantic conventions [19], Datadog 무료 tool/workflow span [12] |
| **Cross-harness 비교** | 같은 task를 Claude Code / opencode / Hermes 등에서 수행하고 trace tree를 비교 | 모든 OSS tool, 특히 Langfuse 데모 프로젝트 [2] |

## 4. 교차축 링크 (cross_axis_links)

### 축 01 — harness-implementations
- Langfuse 데모 trace는 Claude Code, opencode, Hermes, Aider 등 OSS 하네스에서 직접 import 가능 (Langfuse README dependents list에 langflow, open-webui, abi/screenshot-to-code, lobehub, ragflow, firecrawl, llama_index, FlowiseAI, quivr, microsoft/ai-agents-for-beginners, Langchain-Chatchat, mindsdb, LibreChat, litellm, onlook, NixOS/nixpkgs, kortix-ai/suna, anthropics/courses, mastra-ai/mastra, Canner/WrenAI, promptfoo, The-Pocket/PocketFlow, OpenPipe/ART, topoteretes/cognee, awslabs/agent-squad, BasedHardware/omi, hatchet-dev/hatchet, zenml-io/zenml, refly-ai/refly, coleam00/ottomator-agents, JoshuaC215/agent-service-toolkit, colanode/colanode, VoltAgent/voltagent, bragai/bRAG-langchain, pingcap/autoflow, sourcebot-dev/sourcebot, open-webui/pipelines 등 등장) — raw `2026-08-25_langfuse_repo.md`.
- OpenInference instrumentation 패키지는 30+ framework 자동 계측 (OpenAI Agents, Claude Agent SDK, LangChain, LangGraph, LlamaIndex, CrewAI, smolagents, AutoGen AgentChat, AG2, PydanticAI, BeeAI, Pipecat, AgentSpec, Strands, MCP, Portkey, Guardrails 등) — raw `2026-08-25_openinference_repo.md`.
- OpenLLMetry도 같은 framework list (Agno, AWS Strands, CrewAI, Haystack, LangChain, Langflow, LangGraph, LiteLLM, LlamaIndex, OpenAI Agents) — raw `2026-08-25_openllmetry_repo.md`.

### 축 02 — context-engineering
- OpenInference는 명시적으로 "Nondeterminism — LLM outputs are stochastic; traces must carry enough context to reproduce — or at least explain — a particular execution"을 설계 motivation으로 선언 — raw `2026-08-25_openinference_spec.md`. 컨텍스트 합성 가시성의 표준화 요구와 직접 연결.
- OpenInference의 message attributes는 role/content/tool_call_id를 모두 별도 필드로 노출 (`message.role`, `message.content`, `message.tool_calls`, `message.tool_call_id`) — 이는 컨텍스트 합성에서 어떤 메시지가 어디서 왔는지 lineage 추적의 핵심 — raw `2026-08-25_openinference_semantic_conventions.md`.
- LangSmith의 trajectory는 "flat ordered list of messages"로 컨텍스트 합성 검토에 최적화 — raw `2026-08-25_langsmith_observability_concepts.md`.
- PromptLayer는 "Prompt Registry"로 prompt 버전 lineage를 별도 관리 — raw `2026-08-25_promptlayer_overview.md`.

### 축 04 — compaction
- OpenInference의 `llm.token_count.prompt_details.{cache_read, cache_write}`는 압축·캐시 lineage를 1급 attribute로 다룸 — 이는 compaction이 trace에 어떻게 기록되어야 하는지의 표준 답안 — raw `2026-08-25_openinference_semantic_conventions.md`.
- Langfuse의 trace tree는 압축 후에도 원본 trace를 session 단위로 묶어 재구성 가능 — raw `2026-08-25_langfuse_sessions.md`.
- Datadog은 LLM span만 과금하고 tool/agent/retrieval span은 무료 — compaction으로 span 수가 폭증해도 비용 영향이 적음 — raw `2026-08-25_datadog_agent_observability.md`.

### 축 06 — tool-and-subagent-loops
- OpenInference의 `tool_call.id` / `tool.id` 매핑은 multi-tool-call turn의 순서 보존을 위한 핵심 — raw `2026-08-25_openinference_semantic_conventions.md`.
- OpenInference의 `graph.node.{id, name, parent_id}` attribute는 sub-agent 실행 그래프 시각화를 표준화 — 이는 축 06의 sub-agent 결과 lineage와 직접 연결 — raw `2026-08-25_openinference_semantic_conventions.md`.
- LangSmith의 run/trace/thread/trajectory 모델은 agent-tool 루프를 트리 + 평탄 projection 두 방식으로 보여줌 — raw `2026-08-25_langsmith_observability_concepts.md`.
- Helicone의 `Helicone-Session-Path` `/parent/child/grandchild`는 sub-agent 호출을 URL path 트리로 표현 — 이는 axis 06의 "sub-agent는 부모 컨텍스트로 어떤 role로 합쳐지는가" 질문에 path 기반 답을 제시 — raw `2026-08-25_helicone_sessions.md`.
- OpenTelemetry GenAI semconv의 `mcp.*` attribute는 Model Context Protocol 도구 호출을 1급 시민으로 표준화 — raw `2026-08-25_otel_semconv_genai_repo.md`.
- Lunary의 `wrapAgent()`/`wrapTool()` 데코레이터는 "wrapped tool is executed inside a wrapped agent → automatically tied to the agent"로 부모-자식 자동 연결 — raw `2026-08-25_lunary_observability.md`.

## 5. 조사 한계와 후속 작업

- MLflow Tracing 본문 미수집 (403/404). 대체 source 필요 (예: https://mlflow.org/docs/latest/llms/tracing/overview/).
- Honeycomb의 LLM Observability 출시 blog 미확인 (404). 별도 blog URL 필요.
- LiteLLM의 OpenTelemetry 통합 docs 미수집 (404). GitHub repo README로 대체 가능.
- counterfactual replay를 1급 feature로 노출하는 OSS는 발견되지 않았으며, 이 프로젝트의 차별화 후보.
