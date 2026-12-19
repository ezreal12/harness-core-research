# 성숙 영역과 미해결 공백

확인일: **2026-08-26 (Asia/Seoul)**

이 문서는 이 프로젝트가 **이미 성숙한 building block은 연동하고**, **미해결 공백은 직접 연구하는** 경계를 정한다. landscape의 세부 출처는 부모 프로젝트의 [`../../research/flow-optimization-landscape.md`](../../research/flow-optimization-landscape.md)와 [`../../research/2026-08-24-flow-optimization-research/`](../../research/2026-08-24-flow-optimization-research/)에 있으며, 본 문서는 그 landscape의 발췌 + 01-flow-optimization의 해석을 함께 둔다.

## 1. 한눈에 보는 성숙도

`연구 / 구현 / 배포` 3축 0~4 점수. 정의는 [`../../research/flow-optimization-landscape.md` §2](..%5C..%5Cresearch%5Cflow-optimization-landscape.md)를 따른다.

| 영역 | 대표 | `연구/구현/배포` | 이 프로젝트의 입장 |
|---|---|---|---|
| 공급자 prompt caching | OpenAI·Anthropic·Gemini·Bedrock | 4 / 4 / 4 | **연동**. `cacheable_tokens` 필드를 그대로 활용 |
| 모델·공급자 라우팅 | OpenRouter·LiteLLM·RouteLLM | 3~4 / 4 / 4 | **연동**. `FlowProbe` 자체는 router가 아님 |
| 일반 trace·observability | LangSmith·Braintrust·Langfuse·Phoenix | 3~4 / 4 / 4 | **연동**. OTel transport + Langfuse/Phoenix backend |
| 범용 RAG·vector search | LangChain·LlamaIndex·클라우드 검색 | 4 / 4 / 4 | **연동**. retrieval 결과는 context 조각 중 하나 |
| 컨텍스트 압축·편집 | LLMLingua·ACON·OpenAI/Anthropic compaction | 3 / 3 / 3 | **baseline 측정**. `FlowProbe`로 압축 전후 manifest 비교 |
| 도구 schema 점진 공개 | Hermes tool_search·OpenAI Tool Search·Anthropic Tool Search | 3 / 4 / 3 | **baseline 측정**. `tool spec` 위치·시점 이벤트 |
| 장기 메모리 | MemGPT·Letta·LangGraph·Zep | 3 / 3 / 2~3 | **연동**. memory 이벤트는 manifest에 포함, lifecycle은 04에 위임 |
| cross-harness 학습·평가 | Microsoft Orchard Env | 2~3 / 2 / 1 | **차별화 검증 baseline**. 두 하네스 동시 측정에 차용 |
| 범용/managed agent harness | Microsoft Agent Framework·AWS AgentCore | 3 / 3~4 / 3~4 | **competitor baseline**. 우리 adapter가 여기서도 동작하는지 검증 |
| 하네스 공통 context compiler·replay | (분산·중립 표준 없음) | 2 / 1~2 / 0~1 | **이 프로젝트의 핵심 연구·구현 영역** |

## 2. 이미 성숙한 building block — 직접 만들지 않는다

브리핑 §8의 "구축·구매 판단"과 일치:

- 원시 trace 수집·저장·UI: **OTel + Langfuse/Phoenix 연동 우선**
- 상용 eval 운영 UI: 초기 비교 대상으로 Braintrust·LangSmith만 검토
- LLM gateway/fallback: **LiteLLM·OpenRouter 연동**
- provider prompt caching: **원 API 사용**, layout·breakpoint·hit 분석에 집중
- text compression: LLMLingua·ACON을 baseline으로 사용
- memory storage/retrieval: Letta·LangGraph·Graphiti를 baseline/adapter로 사용

이 항목들은 **FlowProbe가 호출하거나 측정 대상**이 되지만, FlowProbe 자체가 다시 구현하지 않는다.

## 3. 미해결 공백 — 직접 연구한다

부모 README의 90일 계획과 PROJECT_STRATEGY의 P0/P1/P2를 결합해 다음을 **이 프로젝트의 연구·구현 후보**로 둔다. 각 항목은 landscape에 이미 식별된 공백이다.

### 3.1 P0 — 공통 trace schema (FlowProbe manifest)

각 LLM 요청에 대해 다음 필드를 공통 schema로 기록한다.

```
source           : user | system | skill | AGENTS.md/CLAUDE.md | memory | retrieval | tool_result | plugin
provenance       : 원본 URI/hash/version/획득 시점
role_and_priority: instruction hierarchy, trust level
sensitivity      : public | personal | org | secret | regulated
transform        : 선택 | 제외 | dedup | 요약 | 압축 | redaction | serialization
budget           : 후보 token | 선택 token | tool-schema token | output reserve
cache            : segment hash | breakpoint | TTL | hit/write/miss + 원인
effect           : 모델 | latency | cost | tool call | side effect | task score | policy violation
```

OpenTelemetry transport와 기존 backend를 이용하되, **OTel GenAI 규격이 이동 중인 점**을 고려해 내부 canonical schema와 OTel mapping을 분리한다. ([OpenTelemetry GenAI repository](https://github.com/open-telemetry/semantic-conventions-genai))

### 3.2 P0 — Counterfactual replay (segment 단위)

동일 trajectory에서 다음 변형을 재생·비교한다.

- 특정 context source 제거
- raw ↔ summary ↔ retrieval ↔ compressed representation 교체
- tool schema eager ↔ deferred 교체
- memory on/off 또는 검색 top-k 변경
- prompt layout·cache breakpoint 변경
- model/router policy 변경

**측정 단위는 응답 유사도가 아니라** task success, tool argument 정확성, 실제 state delta, 승인 준수, 비용, latency다. Phoenix Span Replay·LangSmith rerun_run·LangGraph time travel·agrepl·KVFlow·Barclays SAE·CHILL이 후보 baseline이며 통합 표준은 정해지지 않았다.

### 3.3 P1 — Cache break 원인 분석 (cross-provider diff)

- system prompt, tool schema, skills, AGENTS.md/CLAUDE.md, 메모리, 대화가 각각 얼마나 자주 바뀌는지
- 어느 변경이 cache miss를 만들었는지 — **prefix diff / lineage**로 추적
- 멀티 공급자 전환 시 동일 논리 prompt가 직렬화 차이로 다른 prefix가 되는 문제

### 3.4 P1 — 다목적 정책 최적화 (constraint 만족형)

단기 token 수만 최소화하지 않는다. 동시 objective:

```
task success ↑
critical fact recall ↑
unsafe action rate ↓
input/output/cache-write cost ↓
p50/p95 latency ↓
cache hit rate ↑
context occupancy ↓
tool discovery miss ↓
privacy disclosure ↓
```

압축이 cache를 깨거나, 모델 전환이 cache affinity를 잃거나, tool gating이 필요한 도구를 숨기는 상호작용을 **같은 실험**에서 측정한다.

### 3.5 P2 — Privacy-preserving telemetry (관측 envelope)

`FlowProbe`의 manifest가 02-security의 content-value redaction + signed envelope으로 wrap되기 전 단계까지, **민감 원문은 로컬에만** 두고 hash·label·집계값만 외부로 보낸다. 이 프로젝트는 manifest schema를 제공할 뿐 envelope 자체는 02에 위임한다.

## 4. 기준선 reference 구현

### 4.1 Pi (commit `a1f955e9f47fd3379b44f4aace65ab916c80519a`)

- 호출 경로: `transformContext → convertToLlm → provider` — context 변환과 provider 직렬화가 분리되어 있어 **adapter 삽입점이 명확**하다.
- `AGENTS.override.md`, `AGENTS.md`, `CLAUDE.md`를 조상 경로에서 발견해 시스템 프롬프트에 넣는다 — provenance 추적의 좋은 baseline.
- Pi는 MCP·내장 sub-agent·permission popup을 핵심에서 제공하지 않는다 — **확장 외부 정책**이 필요하다.

### 4.2 Hermes Agent (commit `530028c213ae9eed5d7f1a826451e0edf24a11d2`)

- system prompt를 `stable | context | volatile` 3계층으로 조립, byte-stable prompt를 보존해 upstream cache hit을 유지한다.
- `ContextEngine.select_context()`는 turn마다 request-only context를 교체하는 hook.
- tool definition이 context window의 10%를 넘으면 tool_search/tool_describe/tool_call bridge로 **점진 공개**.
- 세션 간 system prompt verbatim 복원.

따라서 Hermes는 **이미 구현한 것들의 효과를 측정**하는 입장에서 adapter를 붙인다 (그 기능을 이름만 바꿔 구현하지 않는다).

### 4.3 경쟁 baseline

- Microsoft Agent Framework Harness (`HarnessAgent`/`create_harness_agent`): chat pipeline + per-service history + compaction + session-scoped instructions/tools/memory + approval + OTel
- AWS AgentCore Harness (GA): 모델·tools·skills·instructions 선언 → compute/secure tool/memory/identity/networking/observability 관리 + evaluations/optimization + immutable version/named endpoint

→ 이 둘이 2026년 managed harness의 표준 baseline. **우리 adapter가 여기서도 같은 manifest를 뽑을 수 있는지**가 검증 항목이다.

## 5. 출처 (발췌)

본 landscape 발췌의 원문 출처는 부모 landscape의 §10 출처 URL 백업에 모두 있다. 본 프로젝트가 자주 인용하는 1차 자료를 발췌한다.

- LLMLingua — `https://arxiv.org/abs/2310.05736`, `https://github.com/microsoft/LLMLingua`
- ACON (ICML 2026) — `https://arxiv.org/abs/2510.00615`, `https://github.com/microsoft/ACON`
- MemGPT — `https://arxiv.org/abs/2310.08560`
- Lost in the Middle (TACL) — `https://aclanthology.org/2024.tacl-1.9/`
- Context Engineering Survey — `https://arxiv.org/abs/2507.13334`
- OpenAI prompt caching — `https://developers.openai.com/api/docs/guides/prompt-caching`
- OpenAI compaction — `https://developers.openai.com/api/docs/guides/compaction`
- OpenAI Tool Search — `https://developers.openai.com/api/docs/guides/tools-tool-search`
- Anthropic prompt caching — `https://platform.claude.com/docs/en/build-with-claude/prompt-caching`
- Anthropic compaction — `https://platform.claude.com/docs/en/build-with-claude/compaction`
- Anthropic context editing — `https://platform.claude.com/docs/en/build-with-claude/context-editing`
- Anthropic Tool Search — `https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool`
- Anthropic manage tool context — `https://platform.claude.com/docs/en/agents-and-tools/tool-use/manage-tool-context`
- Anthropic memory tool — `https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool`
- vLLM prefix caching design — `https://github.com/vllm-project/vllm/blob/main/docs/design/prefix_caching.md`
- SGLang RadixAttention — `https://openreview.net/forum?id=VqkAKQibpq`
- Microsoft Agent Harness — `https://learn.microsoft.com/en-us/agent-framework/concepts/harness`
- Microsoft Orchard — `https://github.com/microsoft/Orchard`
- AWS AgentCore Harness — `https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness.html`
- OpenTelemetry GenAI semconv — `https://github.com/open-telemetry/semantic-conventions-genai`
- OpenInference spec — `https://arize-ai.github.io/openinference/spec/`
- Pi agent loop — `https://github.com/earendil-works/pi/blob/a1f955e9f47fd3379b44f4aace65ab916c80519a/packages/agent/src/agent-loop.ts`
- Hermes system prompt — `https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/agent/system_prompt.py`
- Hermes context engine — `https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/agent/context_engine.py`
- Hermes model tools (tool search bridge) — `https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/model_tools.py`
- Hermes conversation loop — `https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/agent/conversation_loop.py`

세부 한국어 explainer는 [`../../research/2026-08-24-flow-optimization-research/`](../../research/2026-08-24-flow-optimization-research/)의 13개 하위 폴더에 이미 정리되어 있다. 새 코드를 짜기 전에 그 발췌를 우선 읽는다.

## 6. 다음 라운드 후보 (landscape 갭)

1. **Microsoft Agent Framework / AWS AgentCore manifest 호환** — 우리 schema v1을 이 둘에서도 뽑을 수 있는지 별도 PoC
2. **counterfactual replay 표준 단위** — Phoenix Span Replay·LangSmith rerun_run·LangGraph time travel·agrepl·KVFlow·Barclays SAE·CHILL이 다른 granularity를 쓰므로 "atlas가 counterfactual을 정의할 때의 단위" 명시화
3. **도구 호출 lineage 단위 표준화** — 5개 프레임워크의 "위임 = 도구" 정의를 단일 IR (예: `tool_call.id × arguments × result × parent_trace_id`) 변환 표로
4. **cache break 표준 reason 분류** — OpenAI·Anthropic·Google·AWS 각각의 cache miss reason taxonomy를 한 표로
5. **도메인 workflow corpus** — 90일 31~60일 작업: 각 도메인 30개 workflow, side-effect 단계 포함

이 중 어느 것을 첫 round로 채택할지는 [`OPEN_RESEARCH_OPTIONS.md`](./OPEN_RESEARCH_OPTIONS.md)에서 결정한다.