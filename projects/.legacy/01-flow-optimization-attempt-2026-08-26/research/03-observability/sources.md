# 03 — Observability (sources)

> 조사 범위: 2024~2026 OSS/벤더 LLM·에이전트 옵저버빌리티 도구의 capture 단위, replay/lineage 기능, sub-agent 모델링.
> URL 필수, raw 스냅샷 필수, 1줄 요약 필수. 메타 미상은 `unknown` 명시.

## [1] Traceloop/openllmetry (OSS repo)
- URL: https://github.com/traceloop/openllmetry
- source_type: oss-repo
- recency: 2026 (active, 1,415 commits, v0.49.2+)
- license: Apache-2.0
- axis: observability
- one_line: OTel 기반 LLM 옵저버빌리티 SDK; 14개 provider, 7개 vector DB, 12개 framework, MCP 자동 계측.
- raw: ./raw/2026-08-25_openllmetry_repo.md
- quote_for_axis: "Open-source observability for your LLM application, based on OpenTelemetry. Because it uses OpenTelemetry under the hood, it can be connected to your existing observability solutions — Datadog, Honeycomb, and others."

## [2] langfuse/langfuse (OSS repo)
- URL: https://github.com/langfuse/langfuse
- source_type: oss-repo
- recency: 2026 (active, 8,771 commits; ClickHouse 자회사)
- license: MIT (`ee/` 별도)
- axis: observability
- one_line: OSS LLM 엔지니어링 플랫폼; 트레이싱 + 프롬프트 관리 + 평가 + 데이터셋 + Playground, OTel 네이티브.
- raw: ./raw/2026-08-25_langfuse_repo.md
- quote_for_axis: "Instrument your app and start ingesting traces to Langfuse, thereby tracking LLM calls and other relevant logic in your app such as retrieval, embedding, or agent actions."

## [3] Arize-ai/phoenix (OSS repo)
- URL: https://github.com/Arize-ai/phoenix
- source_type: oss-repo
- recency: 2026 (active, 9,741 commits)
- license: Apache-2.0 (assumed from OpenInference sibling)
- axis: observability
- one_line: OpenTelemetry·OpenInference 기반 AI 옵저버빌리티+평가 플랫폼; Playground에서 trace 재실행 지원; Remote MCP 서버 내장.
- raw: ./raw/2026-08-25_phoenix_repo.md
- quote_for_axis: "Playground — Optimize prompts, compare models, adjust parameters, and replay traced LLM calls."

## [4] Arize-ai/openinference (OSS repo)
- URL: https://github.com/Arize-ai/openinference
- source_type: oss-repo
- recency: 2026 (active, 2,110 commits)
- license: Apache-2.0
- axis: observability
- one_line: OTel 위 LLM/agent 시맨틱 컨벤션 + 30+ 자동 계측 패키지. 사실상 2026 LLM 트레이싱 표준.
- raw: ./raw/2026-08-25_openinference_repo.md
- quote_for_axis: "OpenInference is a set of conventions and plugins that is complimentary to OpenTelemetry to enable tracing of AI applications. OpenInference is natively supported by Arize Phoenix and Arize AX, but can be used with any OpenTelemetry-compatible backend as well."

## [5] Helicone/helicone (OSS repo)
- URL: https://github.com/Helicone/helicone
- source_type: oss-repo
- recency: 2026 (active, 5,479 commits)
- license: Apache-2.0
- axis: observability
- one_line: LLM 옵저버빌리티 + AI Gateway (100+ 모델) + agent 트레이싱; 헤더 기반 session path 명시적 트리.
- raw: ./raw/2026-08-25_helicone_repo.md
- quote_for_axis: "Inspect and debug traces & sessions for agents, chatbots, document processing pipelines, and more."

## [6] OpenTelemetry GenAI semantic conventions — official registry
- URL: https://opentelemetry.io/docs/specs/semconv/registry/attributes/gen-ai/
- source_type: vendor-docs
- recency: 2026 (status: deprecated/moved)
- license: Apache-2.0 (OTel)
- axis: observability
- one_line: OTel 정식 `gen_ai.*` attribute 레지스트리 (이전 위치); agent, input/output messages, tool, retrieval, token, cost 표준화.
- raw: ./raw/2026-08-25_otel_genai_registry.md (combined with moved page)
- quote_for_axis: "`gen_ai.conversation.id` — The unique identifier for a conversation (session, thread), used to store and correlate messages within this conversation."

## [7] open-telemetry/semantic-conventions-genai (OSS repo, new home)
- URL: https://github.com/open-telemetry/semantic-conventions-genai
- source_type: oss-repo
- recency: 2026 (active, 621 commits; status: Development)
- license: Apache-2.0
- axis: observability
- one_line: OTel 정식 GenAI semantic conventions의 새 거점; agent spans, MCP, Anthropic/Azure/Bedrock/OpenAI별 사양 포함.
- raw: ./raw/2026-08-25_otel_semconv_genai_repo.md
- quote_for_axis: "Semantic Conventions for Generative AI (GenAI), including spans, metrics, and events for GenAI clients, MCP (Model Context Protocol), and provider-specific conventions (OpenAI, etc.)."

## [8] Maxim AI — Platform overview (vendor docs)
- URL: https://www.getmaxim.ai/docs/
- source_type: vendor-docs
- recency: 2026
- license: unknown (proprietary SaaS; Bifrost 별도 Apache-2.0)
- axis: observability
- one_line: Maxim AI = experiment + evaluation + observability + data engine 통합 플랫폼; production log 분산 트레이싱.
- raw: ./raw/2026-08-25_maxim_ai_overview.md
- quote_for_axis: "Create multiple repositories for multiple apps for your production data that can be logged and analyzed using distributed tracing."

## [9] LangSmith Observability — concepts (vendor docs)
- URL: https://docs.langchain.com/langsmith/observability-concepts
- source_type: vendor-docs
- recency: 2026
- license: unknown (proprietary vendor)
- axis: observability
- one_line: LangChain 사의 LLM 옵저버빌리티; run/trace/thread/trajectory 4계층 데이터 모델 명시.
- raw: ./raw/2026-08-25_langsmith_observability_concepts.md
- quote_for_axis: "A run represents a single unit of work executed by an agent, such as calling an LLM, formatting a prompt, or retrieving documents. If you are familiar with OpenTelemetry, you can think of a run as a span."

## [10] PromptLayer — Documentation (vendor docs)
- URL: https://docs.promptlayer.com/
- source_type: vendor-docs
- recency: 2026
- license: unknown (proprietary SaaS)
- axis: observability
- one_line: PromptLayer = prompt management + observability + tables + workflows; OpenTelemetry 연결 명시.
- raw: ./raw/2026-08-25_promptlayer_overview.md
- quote_for_axis: "Capture requests, responses, metadata, cost, latency, and feedback in one timeline."

## [11] Lunary — Observability (vendor docs)
- URL: https://docs.lunary.ai/features/observability
- source_type: vendor-docs
- recency: 2026
- license: unknown (proprietary SaaS, MIT SDK)
- axis: observability
- one_line: Lunary analytics + logs + tracing 3-축 옵저버빌리티; wrapAgent/wrapChain/wrapTool 데코레이터로 자동 부모-자식 연결.
- raw: ./raw/2026-08-25_lunary_observability.md
- quote_for_axis: "If a wrapped tool is executed inside a wrapped agent, the tool will be automatically tied to the agent without the need to manually reconcile them."

## [12] Datadog Agent Observability (vendor docs)
- URL: https://www.datadoghq.com/products/ai/agent-observability/
- source_type: vendor-docs
- recency: 2026
- license: unknown (proprietary SaaS)
- axis: observability
- one_line: Datadog APM과 통합된 agent 옵저버빌리티; LLM span만 과금, tool/agent/retrieval 무료; MCP 설치.
- raw: ./raw/2026-08-25_datadog_agent_observability.md
- quote_for_axis: "An LLM span is a single call to an LLM provider. It's the only span we bill on. Tool, workflow, agent, embedding, and retrieval spans are all free."

## [13] Portkey AI Gateway (vendor docs)
- URL: https://docs.portkey.ai/
- source_type: vendor-docs
- recency: 2026
- license: unknown (proprietary managed; gateway 자체 OSS)
- axis: observability
- one_line: 250+ 모델 AI gateway + 옵저버빌리티 (요청/응답 로그); 2026 Palo Alto Networks에 인수되어 Prisma AIRS AI Gateway로 리브랜드.
- raw: ./raw/2026-08-25_portkey_overview.md
- quote_for_axis: "It takes 2 mins to integrate and with that, it starts monitoring all of your LLM requests and makes your app resilient, secure, performant, and more accurate at the same time."

## [14] Arize Phoenix — What are Traces (vendor docs)
- URL: https://arize.com/docs/phoenix/tracing/concepts-tracing/what-are-traces
- source_type: vendor-docs
- recency: 2026
- license: unknown (Arize vendor)
- axis: observability
- one_line: Phoenix의 span kind taxonomy (CHAIN/RETRIEVER/RERANKER/LLM/EMBEDDING/TOOL/AGENT) 및 attribute 예시.
- raw: ./raw/2026-08-25_phoenix_what_are_traces.md
- quote_for_axis: "An AGENT is a span that encompasses calls to LLMs and Tools. An agent describes a reasoning block that acts on tools using the guidance of an LLM."

## [15] OpenInference Specification (vendor docs)
- URL: https://arize-ai.github.io/openinference/spec/
- source_type: vendor-docs
- recency: 2026
- license: Apache-2.0 (Arize-ai)
- axis: observability
- one_line: OpenInference 명세서 — 10개 span kind + OTel attribute 모델 + privacy masking + token economics.
- raw: ./raw/2026-08-25_openinference_spec.md
- quote_for_axis: "Agentic control flow — Modern AI systems route through reasoning loops, delegate to sub-agents, invoke tools, and query retrieval systems. Each hop needs a consistent identity and span-kind taxonomy for the trace to be interpretable."

## [16] Langfuse — Core Concepts (vendor docs)
- URL: https://langfuse.com/docs/observability/data-model
- source_type: vendor-docs
- recency: 2026
- license: MIT (Langfuse)
- axis: observability
- one_line: Langfuse 데이터 모델 — Observations / Traces / Sessions 3계층; OTel 위에서 비동기 배치 export.
- raw: ./raw/2026-08-25_langfuse_data_model.md
- quote_for_axis: "Observations are the individual steps of your application: LLM calls, tool calls, retrieval steps, and so on. They can be nested to reflect the structure of your application."

## [17] Langfuse — Sessions (vendor docs)
- URL: https://langfuse.com/docs/observability/features/sessions
- source_type: vendor-docs
- recency: 2026
- license: MIT (Langfuse)
- axis: observability
- one_line: Langfuse session = trace group via sessionId + session replay 기능 (UI에서 전체 interaction 재생).
- raw: ./raw/2026-08-25_langfuse_sessions.md
- quote_for_axis: "Many interactions with LLM applications span multiple traces and observations. Sessions in Langfuse are a special way to group these observations across traces together and see a simple session replay of the entire interaction."

## [18] Langfuse — Observation Types (vendor docs)
- URL: https://langfuse.com/docs/observability/features/observation-types
- source_type: vendor-docs
- recency: 2026
- license: MIT (Langfuse)
- axis: observability
- one_line: 10개 observation type 명세 (event/span/generation/agent/tool/chain/retriever/evaluator/embedding/guardrail).
- raw: ./raw/2026-08-25_langfuse_observation_types.md
- quote_for_axis: "`agent` decides on the application flow and can for example use tools with the guidance of a LLM."

## [19] OpenInference — Semantic Conventions reference (vendor docs)
- URL: https://arize-ai.github.io/openinference/spec/semantic_conventions.html
- source_type: vendor-docs
- recency: 2026
- license: Apache-2.0 (Arize-ai)
- axis: observability
- one_line: OpenInference 전체 attribute 레퍼런스 — message/tool/tool_call/LLM/token_count(include cache_read/write)/cost/retrieval/reranker/embedding/agent/graph.node.
- raw: ./raw/2026-08-25_openinference_semantic_conventions.md
- quote_for_axis: "`graph.node.id` / `graph.node.name` / `graph.node.parent_id` — The id of the node in the execution graph. This along with graph.node.parent_id are used to visualize the execution graph."

## [20] Helicone — Sessions (vendor docs)
- URL: https://docs.helicone.ai/features/sessions
- source_type: vendor-docs
- recency: 2026
- license: Apache-2.0 (Helicone)
- axis: observability
- one_line: Helicone session = `Helicone-Session-Id` + `Helicone-Session-Path` (/parent/child) + `Helicone-Session-Name` 헤더 트리플; 트리 형태 sub-agent 모델링.
- raw: ./raw/2026-08-25_helicone_sessions.md
- quote_for_axis: "Think of session paths as conceptual groupings rather than chronological order. Requests with the same path represent the same 'type' of work, even if they happen at different times."

## [21] Arize Phoenix — Sessions (vendor docs)
- URL: https://arize.com/docs/phoenix/tracing/llm-traces/sessions
- source_type: vendor-docs
- recency: 2026
- license: unknown (Arize vendor)
- axis: observability
- one_line: Phoenix의 session = multi-turn conversation grouping; chatbot-like UI에서 토큰 사용량·지연 추적.
- raw: ./raw/2026-08-25_phoenix_sessions.md
- quote_for_axis: "Tag spans with a consistent session ID → creates connected view across turns."

## [22] Maxim Bifrost — Enterprise AI Gateway (vendor docs)
- URL: https://www.getmaxim.ai/
- source_type: vendor-docs
- recency: 2026
- license: Apache-2.0 (Bifrost OSS)
- axis: observability
- one_line: Maxim의 자회사 Bifrost gateway; OTel 옵저버빌리티 내장 + MCP gateway 통합.
- raw: ./raw/2026-08-25_maxim_bifrost_gateway.md
- quote_for_axis: "Built-in Observability — Out-of-the-box OpenTelemetry support for observability."

## [23] PromptLayer — Observability Overview (vendor docs)
- URL: https://docs.promptlayer.com/features/observability/overview
- source_type: vendor-docs
- recency: 2026
- license: unknown (proprietary SaaS)
- axis: observability
- one_line: PromptLayer observability = Request Log (단일 LLM 호출) + Trace (다중 호출 트리) 2-축 아티팩트.
- raw: ./raw/2026-08-25_promptlayer_observability.md
- quote_for_axis: "A trace can contain multiple model calls and therefore link to multiple request logs."
