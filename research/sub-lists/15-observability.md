# 15 관측 하위 리스트

> 1차 카테고리 15 관측의 2차 주제들에 대한 3단계 하위 항목입니다.
> 모든 항목은 2024-2026 자료에 기반하며 출처를 인용합니다.

## 15.01 전체 실행 흐름 추적
- LangSmith의 run / trace / thread / trajectory 4단 데이터 모델은 다중 턴 에이전트 흐름을 가장 표준화된 형태로 분해한다. 자동 계측과 `@traceable`, `trace` 컨텍스트 매니저, RunTree API의 세 가지 수동 계측 경로로 어떤 프레임워크에서도 동일한 trace 구조를 얻을 수 있다. [s1, s2]
- OpenTelemetry GenAI Semantic Conventions는 inference / embeddings / retrievals / memory / execute_tool span의 표준 attribute(`gen_ai.operation.name`, `gen_ai.provider.name`, `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`, `gen_ai.request.model`, `gen_ai.conversation.id`, `gen_ai.tool.definitions` 등)를 정의해 vendor/framework 중립 trace의 표준을 제시한다. [s3, s4]
- Arize Phoenix는 OpenTelemetry(OTLP) 위에 LlamaIndex / LangChain / DSPy / OpenAI / Bedrock / Anthropic / Vertex / Python / TypeScript 자동 계측을 얹은 OSS 트레이싱 백엔드다. Project / Session / Annotations / Metrics를 trace 한 화면에서 결합해 본다. [s5]
- Helicone의 Session 헤더(Helicone-Session-Id, Helicone-Session-Path, Helicone-Session-Name)는 gateway/proxy 방식으로 OpenAI·Anthropic·Azure 등 호출을 자동으로 묶어 lightweight 트레이싱을 제공한다. [s6]
- OTel AI Agent Observability 표준화 흐름은 OpenTelemetry GenAI SIG가 "에이전트 application"과 "에이전트 framework" 두 축의 semantic convention을 각각 발전시키는 과정으로, CrewAI/AutoGen/LangGraph/PydanticAI/Semantic Kernel 같은 프레임워크가 baked-in 또는 contrib instrumentation으로 통합되는 경로를 정리한다. [s12]

### 인용
- [s1] LangSmith Observability — https://docs.langchain.com/langsmith/observability
- [s2] Observability concepts (LangSmith) — https://docs.langchain.com/langsmith/observability-concepts
- [s3] OpenTelemetry GenAI Semantic Conventions (repo) — https://github.com/open-telemetry/semantic-conventions-genai
- [s4] Semantic conventions for generative client AI spans — https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-spans.md
- [s5] Overview: Tracing (Arize Phoenix) — https://docs.arize.com/phoenix/tracing/llm-traces
- [s6] Helicone Documentation Introduction — https://docs.helicone.ai/introduction
- [s12] AI Agent Observability - Evolving Standards and Best Practices (OTel) — https://opentelemetry.io/blog/2025/ai-agent-observability/

---

## 15.02 병목과 낭비 탐지
- Helicone Sessions는 다중 단계 에이전트 워크플로에서 단계별 요청-응답 묶음, 비정상 노드 식별, cascade error 추적을 위한 Sessions 탭·Playground 디버깅 루프를 제공한다. [s7]
- LangSmith 대시보드는 trace/llm/tool 단위 latency·error rate·token·cost 사전 정의 메트릭과 사용자 정의 차트(템플릿: Error rate over time, Average latency by model, Token usage over time, Most expensive models 등)를 결합한다. tree filter + run name filter로 특정 노드의 의사결정 분포를 시각화한다. [s8]
- Arize Phoenix의 메트릭 대시보드는 latency p-percentile, top 모델별 cost/token, prompt/completion token 분해(cache_read, cache_write, audio, reasoning 등), LLM span vs Tool span의 에러율·카운트를 자동 집계한다. [s9]
- Phoenix Cost Tracking은 token 단위에서 cache_read/cache_write/reasoning/audio까지 분리해 비용을 계산하고, 이를 trace/span/session/experiment/project 레벨로 roll-up 한다. "비싼 호출"이 아니라 "비싼 원인(cache miss, reasoning token 폭증 등)"을 분리해 보여준다. [s10]
- Helicone의 Session Replay는 동일 입력을 prompt/model 변경만 바꿔 재생해 비용·정확도·응답 시간을 정량 비교한다. prompt versioning 카르테시안 곱으로 다중 조합을 자동 재생하는 패턴도 함께 사용된다. [s11]
- OpenTelemetry blog의 "AI Agent Observability"는 baked-in instrumentation(CrewAI 등)과 contrib instrumentation(Traceloop, Langtrace, opentelemetry-python-contrib의 instrumentation-genai) 두 옵션을 정리하고, vendor lock-in 회피를 위해 표준 semantic convention 준수를 강조한다. [s12]

### 인용
- [s7] Debugging RAG Chatbots and AI Agents with Sessions (Helicone) — https://www.helicone.ai/blog/debugging-chatbots-and-ai-agents-with-sessions
- [s8] Monitor projects with dashboards (LangSmith) — https://docs.langchain.com/langsmith/dashboards
- [s9] Metrics Dashboard (Arize Phoenix) — https://docs.arize.com/phoenix/tracing/llm-traces/metrics
- [s10] Cost Tracking (Arize Phoenix) — https://docs.arize.com/phoenix/tracing/how-to-tracing/cost-tracking
- [s11] Optimizing AI Agents: Replaying LLM Sessions (Helicone) — https://www.helicone.ai/blog/replaying-llm-sessions
- [s12] AI Agent Observability - Evolving Standards and Best Practices (OTel) — https://opentelemetry.io/blog/2025/ai-agent-observability/

---

## 15.03 정확도 저하 원인 분석
- LangSmith 멀티턴 온라인 평가자는 thread 단위로 idle time(기본 10분, 최소 2분) 경과 후 LLM-as-a-judge로 Semantic Intent / Semantic Outcome / Trajectory를 자동 채점한다. long-context 모델(GPT-5.4 mini, Gemini 2.5 Flash 등)을 권장한다. [s13]
- LangSmith run-level LLM-as-a-judge 온라인 평가는 모든 production trace에 점수를 매기거나 sampling·filter로 부분 점수를 매긴다. 평가 점수는 자동 alert/webhook으로 회귀 감지 신호가 된다. multimodal trace는 base64·attachment 변수로 evaluator prompt에 전달된다. [s14]
- LangSmith Annotation Queue는 단일 run 또는 thread 단위로 rubric feedback을 받고, pairwise A/B 비교 큐로 모델/프롬프트 회귀를 빠르게 탐지한다. review 결과는 dataset에 자동 추가되어 ground-truth를 누적한다. automation rule로 error/낮은 점수 run만 queue에 보내 사람 검수를 강제할 수 있다. [s15]
- Arize Phoenix 평가는 (1) deterministic code-based evaluator와 (2) LLM-as-a-judge evaluator를 결합해 production trace·experiment·dataset에 대해 정확도를 측정한다. 모든 evaluator 호출이 OpenTelemetry로 추적되어 "어떤 judge prompt가 어떤 점수를 매겼는지"까지 따라갈 수 있다. [s16]
- Arize AX Experiment API는 dataset과 task/evaluator로 실험을 정의하고 dry_run/sampling으로 빠른 회귀 테스트를 수행한다. Python/TypeScript/CLI/REST로 외부 환경 실험 업로드와 OpenTelemetry tracing을 결합하고, "winner tagging"으로 baseline을 넘는 prompt/model을 production에 승격한다. CI/CD regression gate으로 자동화하는 패턴이 표준이다. [s17]

### 인용
- [s13] Set up multi-turn online evaluators (LangSmith) — https://docs.langchain.com/langsmith/online-evaluations-multi-turn
- [s14] Set up LLM-as-a-judge online evaluators (LangSmith) — https://docs.langchain.com/langsmith/online-evaluations-llm-as-judge
- [s15] Use annotation queues (LangSmith) — https://docs.langchain.com/langsmith/annotation-queues
- [s16] Evaluation (Arize Phoenix) — https://docs.arize.com/phoenix/evaluation/llm-evals
- [s17] Experiment in code (Arize AX) — https://arize.ai/docs/ax/improve/experiment-in-code

---

## 15.04 재현 가능한 실행 기록
- OpenTelemetry Semantic Convention은 span name을 `{verb} {object}` 형식으로 low-cardinality하게 짓고, 고유 ID는 attribute로 분리한다. 동일 의미의 호출이 같은 이름으로 묶이고 환경·시점에 무관하게 동일 trace 구조로 기록된다. [s22]
- LangSmith trace는 `run_type="llm"`, `ls_provider`, `ls_model_name`, `usage_metadata`(input/output/total tokens + cache_read/creation/audio/reasoning 세부 분해 + input/output cost), 그리고 OpenAI/Anthropic/LangChain 메시지 포맷을 강제해 동일 메타데이터 스키마로 재생 가능 trace를 보장한다. process_inputs/process_outputs로 커스텀 포맷을 정규 형식으로 변환한다. [s20]
- LangSmith Thread는 `session_id` 또는 `thread_id` 메타데이터 한 줄로 모든 run을 묶고, UUID v7 헬퍼(`from langsmith import uuid7`)로 식별자 충돌을 방지한다. child run에 thread_id 전파가 강제되며, Messages/Turns/Details 3-view로 동일 thread를 다양한 시간 해상도로 재생한다. [s21]
- Helicone Session은 (1) UUID 기반 session_id, (2) `/parent/child/grandchild` 형식의 계층적 session_path, (3) 작업 단위 session_name 세 가지 메타데이터로 다중 LLM·vector DB·tool 호출을 동일 그룹으로 재생할 수 있다. 동일한 session_id+path로 동일 입력을 재생하면 비교·재현이 가능하다. [s18]
- Arize Phoenix Session은 span에 일관된 session_id 태깅만으로 동일 대화를 단일 스레드로 복원하고, 검색·token·latency 집계가 가능한 chatbot UI로 turn 단위 입출력을 재생성한다. OpenTelemetry 호환 백엔드에서의 재현 가능한 실행 기록 구현 사례다. [s19]

### 인용
- [s18] Sessions (Helicone) — https://docs.helicone.ai/features/sessions
- [s19] Sessions (Arize Phoenix) — https://docs.arize.com/phoenix/tracing/llm-traces/sessions
- [s20] Log LLM calls (LangSmith) — https://docs.langchain.com/langsmith/log-llm-trace
- [s21] Configure threads (LangSmith) — https://docs.langchain.com/langsmith/threads
- [s22] How to Name Your Spans (OpenTelemetry) — https://opentelemetry.io/blog/2025/how-to-name-your-spans/

---

## 카테고리 전체 출처 인덱스
- [s1] LangSmith Observability — https://docs.langchain.com/langsmith/observability
- [s2] Observability concepts (LangSmith) — https://docs.langchain.com/langsmith/observability-concepts
- [s3] OpenTelemetry GenAI Semantic Conventions (repo) — https://github.com/open-telemetry/semantic-conventions-genai
- [s4] Semantic conventions for generative client AI spans — https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-spans.md
- [s5] Overview: Tracing (Arize Phoenix) — https://docs.arize.com/phoenix/tracing/llm-traces
- [s6] Helicone Documentation Introduction — https://docs.helicone.ai/introduction
- [s7] Debugging RAG Chatbots and AI Agents with Sessions (Helicone) — https://www.helicone.ai/blog/debugging-chatbots-and-ai-agents-with-sessions
- [s8] Monitor projects with dashboards (LangSmith) — https://docs.langchain.com/langsmith/dashboards
- [s9] Metrics Dashboard (Arize Phoenix) — https://docs.arize.com/phoenix/tracing/llm-traces/metrics
- [s10] Cost Tracking (Arize Phoenix) — https://docs.arize.com/phoenix/tracing/how-to-tracing/cost-tracking
- [s11] Optimizing AI Agents: Replaying LLM Sessions (Helicone) — https://www.helicone.ai/blog/replaying-llm-sessions
- [s12] AI Agent Observability - Evolving Standards and Best Practices (OTel) — https://opentelemetry.io/blog/2025/ai-agent-observability/
- [s13] Set up multi-turn online evaluators (LangSmith) — https://docs.langchain.com/langsmith/online-evaluations-multi-turn
- [s14] Set up LLM-as-a-judge online evaluators (LangSmith) — https://docs.langchain.com/langsmith/online-evaluations-llm-as-judge
- [s15] Use annotation queues (LangSmith) — https://docs.langchain.com/langsmith/annotation-queues
- [s16] Evaluation (Arize Phoenix) — https://docs.arize.com/phoenix/evaluation/llm-evals
- [s17] Experiment in code (Arize AX) — https://arize.ai/docs/ax/improve/experiment-in-code
- [s18] Sessions (Helicone) — https://docs.helicone.ai/features/sessions
- [s19] Sessions (Arize Phoenix) — https://docs.arize.com/phoenix/tracing/llm-traces/sessions
- [s20] Log LLM calls (LangSmith) — https://docs.langchain.com/langsmith/log-llm-trace
- [s21] Configure threads (LangSmith) — https://docs.langchain.com/langsmith/threads
- [s22] How to Name Your Spans (OpenTelemetry) — https://opentelemetry.io/blog/2025/how-to-name-your-spans/