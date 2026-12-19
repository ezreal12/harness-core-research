# 통합 합성 (Synthesis) — 2026-08-24 flow-optimization 통합 라운드

> 대상: `research/2026-08-24-flow-optimization-research/` 10개 축, 129개 src.
> 이 문서는 축별 발췌를 1차로 읽지 않고도 전체 방향을 잡을 수 있도록 통합·요약한다. 각 src의 본문 발췌는 동일 폴더의 `XX-<slug>/src-XXX-*.md`를 직접 참조할 것.

## 0. 전체 그림

이번 라운드는 기존 LANDSCAPE_AND_SOURCES.md(2026-08-23 시점)가 짚은 6개 연구 공백 — (1) cross-harness atlas, (2) lineage, (3) 포함/제외 사유, (4) counterfactual replay, (5) 다중 메트릭+노출, (6) 블랙박스 관측 — 을 **이론적 근거 + 도구 + 1차 사양 + 학술 정량 결과**의 네 모서리에서 동시에 채우는 작업을 의도했다. 결과는 10개 축(01, 02, 03, 04, 05, 06, 07, 08, 09, 12, 13)에서 129개 src가 수집되었고, URL 실패 3건·cross-axis 중복 2건은 `_internal/verification-summary.md`에 기록되었다. 아래 축별 요약은 각 축이 6개 공백 중 어느 것을 가장 전진시켰는지를 명시한다.

## 1. 축별 요약

### 축 01 — OSS 하네스 internals (12 src, 전부 primary)
핵심 발견: Pi·Hermes·DeepAgents·OpenHands·AutoGen·CrewAI가 모두 "시스템 프롬프트 = base + 외부 컨텍스트 + 동적 layer"의 결정적 사슬을 가지지만, **각 사슬의 위치·게이팅·동적 변형 규칙이 모두 다르다**. Pi는 `buildSystemPrompt`가 옵션 인자 단위로 분기를 노출하고, Hermes는 "캐시 prefix 보호"라는 1차 불변식 때문에 skills를 system이 아닌 user message로 강제 주입하며, DeepAgents는 8단계 조립 순서를 문서로 명시하고, OpenHands는 event → LLMConvertibleEvent filter → group → role mapping의 파이프라인을 코드 차원에서 공개한다. 가장 가치 있는 자료: `01/src-003-hermes-agents-md.md`(footprint ladder 0~5로 모델-도구 노출 표면 등급화), `01/src-009-openhands-events-arch.md`(Source vs LLM role의 의도적 분리 — Internal Events가 자동 제외되는 이유가 코드 한 줄 단위로 추적 가능).

### 축 02 — 제공자 런타임 컨텍스트 (11 src, 전부 primary)
핵심 발견: 4개 제공자(Anthropic, OpenAI, Google, AWS)가 모두 "고유 압축·캐싱·도구 검색" 메커니즘을 노출하지만, **누가 무엇을 opaque로 만드는지**의 정책이 갈린다. Anthropic PTC는 컨텍스트를 43,588→27,297 토큰으로 줄이면서도 결과는 code execution 안에서만 흐르게 하고 컨텍스트에는 최종 출력만 진입시킨다(37% 절감, 19+ 추론 패스 제거). OpenAI Compaction은 결과를 **encrypted opaque item**으로 반환해 호출자도 보존/제외 사유를 알 수 없게 만든다(`compact_threshold=200000`). Google Memory Bank은 RetrieveMemories가 similarity search 기반이라 "왜 이 조각이 들어왔는가"의 lineage 추적이 외부에서 단언 불가능하다는 반증 사례다. 가장 가치 있는 자료: `02/src-001-anthropic-advanced-tool-use.md`(도구 정의 비대화의 1차 정량 사례), `02/src-003-openai-responses-compaction.md`(opaque compaction이 (3) 포함/제외 사유 공백에 주는 음의 단서).

### 축 03 — 흐름 최적화·lineage 논문 (12 src, 12개 프리프린트)
핵심 발견: 2026년 상반기 학술 출판이 "harness가 model보다 결정적일 수 있다"는 주장을 통계·정량으로 뒷받침하기 시작했다. **Harness-Bench**는 106 sandboxed task와 5,194 trajectory로 "Agent capability should be reported at the model-harness configuration level"을 명시했고, **AutoHarness**는 작은 모델 + 큰 harness가 큰 모델을 능가하는 사례를 TextArena 145 게임으로 실증했다. **HarnessFix**의 HTIR은 raw trace를 harness-aware IR로 정규화하는 우리 atlas IR의 가장 정교한 1차 사례이고, **MemoHarness**는 6 editable dimensions로 harness 분해 후보 풀을 제공한다. **CHILL-Harness**는 advantage 추정 모듈이 counterfactual reward estimator와 호환 가능함을 보여준다. **AgentLeak**은 multi-agent 구성에서 internal channel(68.8%) vs final output(27.2%)의 노출 격차를 측정했고, output-only audit이 41.7%의 위반을 놓친다고 보고했다. 가장 가치 있는 자료: `03/src-002-harness-bench-atlas.md`(atlas의 평가 지표 후보군), `03/src-011-agentleak-internal-channel.md`(다중 메트릭+노출의 multi-agent baseline).

### 축 04 — 관측·counterfactual replay 도구 (13 src, 12 primary + 1 community)
핵심 발견: OpenTelemetry GenAI, OpenInference, Helicone, OpenLLMetry가 모두 **OTLP 호환**으로 단일 백엔드 통합이 가능하다. OTel `gen_ai.*` 속성표가 lineage 노드 카탈로그의 1차 소스이고, OpenInference의 `llm./tool./retrieval./agent.` 분류가 span type 카탈로그를 채운다. OTel `gen_ai-agent-spans`의 5종 span(create_agent, invoke_agent client/internal, invoke_workflow, plan)이 다중 에이전트 오케스트레이션의 부모/자식 키를 결정하고, `plan` span이 (3) "왜 이 작업이 분해되거나 누락되었는가"의 단서가 된다. LangSmith의 `rerun_run` API와 Phoenix의 **Span Replay**, LangGraph의 time travel이 서로 다른 granularity의 동일 개념(특정 span을 다른 입력으로 재실행)으로 모두 통합될 수 있다. **Barclays SAE 논문**(Beyond the Black Box)은 GPT-OSS 20B에서 held-out Nemotron replay 760 episodes를 돌리고, top-5/10/20 SAE feature zeroing 시 10개 예측 중 3~4개가 flip(평균 |Δp_tool| 최대 0.43)하는 counterfactual 학술 정당화를 제공했다. 가장 가치 있는 자료: `04/src-006-otel-genai-agent-spans.md`(lineage 노드 키), `04/src-013-beyond-black-box-interpretability.md`(counterfactual 학술 사례).

### 축 05 — 평가 벤치마크 (12 src, 8 primary + 4 secondary)
핵심 발견: 캐시·지연·비용을 한 실험에서 함께 본 학술 사례가 이번 라운드에서 가장 크게 늘었다. **Don't Break the Cache**(PwC, DeepResearch Bench)는 4개 모델에 대해 "비용 최적 전략 ≠ 지연 최적 전략"을 정량화했다(GPT-5.2 비용은 System Prompt, 지연은 Exclude Tool Results; GPT-5.2 Exclude Tool Results로 79.6% 비용 절감, TTFT는 13.0% 개선). **Notation Matters**(Graz)는 TOON/TRON이 도구 스키마·호출·결과 세 지점에서 의미 있는 절감을 내는지 평가하면서 풀 압축이 multi-turn에서 +8~11% 토큰을 늘리는 역효과도 보였다. **AgentX**(SemiAnalysis)는 다중 메트릭 동시 측정 프레임워크로 per-chip throughput, P90 interactivity, cache-source distribution, queue depth를 함께 보고하며, AgentX v1.0 = 393 세션(median 142K input / 444 output 토큰)의 표준 데이터셋을 제시한다. 가장 가치 있는 자료: `05/src-001-dont-break-the-cache.md`(5개 메트릭 동시 측정 사례), `05/src-003-agentic-benchmark-inferencex.md`(재현성 통제 + AgentX v1.0 데이터셋).

### 축 06 — 메모리 시스템 (11 src, 6 primary + 5 secondary)
핵심 발견: **Memory in the Age of AI Agents** survey(47 저자)가 기존 long/short-term 분류를 거부하고 Forms(Token-level / Parametric / Latent) × Functions(Factual / Experiential / Working) × Dynamics 3-lens 분류를 제시했다. **MemGPT**는 virtual context management라는 OS paging 메타포를 LLM에 들이왔고, MemoHarness는 메모리 차원의 harness 책임 흡수 사례로 "memory 프로젝트 vs context engineering vs RAG"의 경계를 다시 그었다. 가장 가치 있는 자료: `06/src-005-memory-age-of-ai-agents.md`(3-lens 분류), `06/src-002-memoharness-paper.md`(memory 책임 흡수 사례 — 03축과 의도적 cross-reference).

### 축 07 — 표준화·상호운용 (10 src, 전부 primary)
핵심 발견: 1차 사양이 빠르게 변동 중이라는 점이 가장 큰 신호다. **MCP 2025-06-18 spec**이 Resource/Prompt/Tool/Sampling/Roots/Elicitation 6-feature를 정의하고, 2026-07-28 revision에서 sampling이 deprecated되고 OTel로 로깅이 이관될 예정이라고 architecture 페이지가 언급한다. **A2A**는 Google 주도로 시작되어 ACP(IBM Research, 2025-03 시작)와 2025-08-29 합병했고, 통합된 TSC에 Google·IBM·Microsoft·AWS·Cisco·Salesforce·ServiceNow·SAP 8사가 참여한다. OpenTelemetry GenAI 속성 레지스트리는 deprecated 표시 후 새 저장소(`open-telemetry/semantic-conventions-genai`)로 이동했고, **mcp.\*** 속성 4종 + well-known method 22종이 별도 정의된다. 가장 가치 있는 자료: `07/src-001-mcp-spec-2025-06-18.md`(도구·리소스 분리), `07/src-006-a2a-lf-acp-merger.md`(거버넌스 안정성 신호).

### 축 08 — subagent 위임 (12 src, 10 primary + 2 community)
핵심 발견: 5개 프레임워크(AutoGen Core, AutoGen Swarm, OpenAI Agents SDK, LangGraph Subgraphs, OpenHands SDK)가 모두 "위임 = 도구 한 개"라는 좁은 정의에 수렴하지만, **부모→자식 컨텍스트 전파 규칙은 모두 다르다**. AutoGen Core는 `UserTask.context: List[LLMMessage]`를 그대로 복사하고 function-call/result 한 쌍을 추가한다; LangGraph Subgraphs는 shared state keys(직접 노드) vs wrapper function(다른 schema) 두 모드와 per-thread/per-invocation/stateless 세 가지 persistence 모드를 노출한다; OpenHands SDK는 model configuration + workspace 두 축만 자식에게 상속하고 blocking parallel만 지원한다고 명시한다. 가장 가치 있는 자료: `08/src-001-autogen-handoffs.md`(lineage가 코드 한 줄 단위로 보존되는 사례), `08/src-005-langgraph-subgraphs.md`(parent↔sub state 채널 표준).

### 축 09 — 민감정보·프롬프트 인젝션·노출 측정 (12 src, 10 primary + 2 secondary)
핵심 발견: 노출 통제의 표준 인프라가 이제 OSS로 갖춰져 있다. **Presidio**(Microsoft → Data Privacy Stack)는 Analyzer/Anonymizer/Image Redactor/Structured 4모듈을 가진 사실상 표준 PII 엔진이고, LiteLLM proxy로 LLM 호출을 가로채는 마스킹 패턴을 제공한다. **AgentDojo**(ETH Zürich)는 97 tasks / 629 security test cases의 extensible 환경으로 attack과 defense 모두에 challenging하다. **OWASP LLM Top 10 2026**의 LLM01(Prompt Injection)·LLM02(Sensitive Information Disclosure)가 평가 메트릭의 자연스러운 태그다. 가장 가치 있는 자료: `09/src-003-presidio.md`(trace 단계 PII 마스킹의 사실상 표준), `09/src-002-agentdojo.md`(harness-agnostic attack/defense 평가 환경).

### 축 12 — 컨텍스트 압축 알고리즘 (12 src, 11 primary + 1 secondary)
핵심 발견: "왜 압축이 실패하는가"의 표준 메커니즘이 두 축으로 정리된다. **Lost in the Middle**(Stanford)는 관련 정보가 컨텍스트 중간에 있을 때 U자형으로 성능이 떨어지는 위치 편향을 보였고, 이는 압축·재정렬 정책 평가에서 "중간 위치 정보 보존"을 1차 지표로 채택해야 함을 정당화한다. **RULER**(NVIDIA)는 17개 모델을 13개 작업·4개 카테고리에서 평가하며 "광고 윈도우 vs effective context"의 분리를 표준화했다. **ACON**(Microsoft Research, ICML 2026 채택)은 환경 observation과 interaction history를 자연어로 압축하면서 peak token을 26~54% 줄이고 task success를 유지/개선했다. 가장 가치 있는 자료: `12/src-001-lost-in-the-middle.md`(압축 후 중간 위치 보존 지표의 정당화), `12/src-011-ruler-nvidia.md`(13 task 평가 프로토콜).

### 축 13 — KV-cache workflow (12 src, 7 primary + 5 secondary)
핵심 발견: vLLM의 prefix cache가 **블록 단위(현재 4 또는 14 토큰)**로 동작하고, sha256/cbor/xxhash 4가지 알고리즘을 노출하며 `cache_salt`로 멀티테넌트 격리를 강제한다. **KVFlow**(NeurIPS 2025)는 workflow-aware KV cache 관리로 Agent Step Graph를 도입해 SGLang hierarchical radix 대비 single workflow에서 1.83×, 동시 workflow에서 2.19× speedup을 보고했다. **llm-d** 블로그는 precise prefix-cache scheduling이 approximate 대비 **57×**, random 대비 **170×** 빠르다고 보고하면서 hit rate·P90 TTFT·mean wait queue·tokens/s·cost/MTok 5개 메트릭을 한 실험에서 본 거의 유일한 공개 자료다. 가장 가치 있는 자료: `13/src-002-vllm-prefix-caching-design.md`(블록 해시 + cache salt = 관측 가능한 캐시 동작의 기본 단위), `13/src-005-llmd-kvcache-wins.md`(정량 비교 anchor).

## 2. 6개 연구 공백의 진행 상태 (이전 → 이후)

| 공백 (LANDSCAPE 원문) | 2026-08-23 시점 | 2026-08-24 시점 |
|---|---|---|
| (1) 서로 다른 OSS·폐쇄형 하네스의 최종 데이터·프롬프트 흐름을 같은 스키마로 비교하는 공개 atlas | "아무도 하지 않음" 단언, position paper도 없음 | Harness-Bench 106 task/5,194 trajectory 데이터셋, "Stop Comparing Without Disclosing the Harness" position paper, MemoHarness 6 editable dimensions, Orchard Env가 harness-agnostic substrate로 5개 harness 동시 preinstall — **데이터 + position + substrate가 동시에 등장** |
| (2) 컨텍스트 조각이 원본에서 요약·재작성·도구 변환을 거쳐 모델 입력에 도달한 경로 | lineage IR 자체가 없음 | OTel `gen_ai.*` + `mcp.*` 속성표, OpenInference span type, AutoGen Core `UserTask.context` 코드, LangGraph subgraph 두 모드, Hermes cache-invariant "user slot 강제 주입" 규칙, HarnessFix HTIR, OpenHands Source vs LLM role 분리 — **schema 후보 7개 + 코드 사례 다수** |
| (3) 포함된 이유뿐 아니라 제외되거나 잘린 이유의 기록 | "흔히 빠지는 기록" | Hermes의 protect_first_n=3 / protect_last_n=20 명시, Pi의 tool snippet 게이팅, DeepAgents의 20,000 토큰 offload, OpenHands Internal Events 자동 제외, OTel `plan` span이 누락 결정 단서 — **이유 기록이 코드·사양 단위로 가시화**되나, OpenAI Compaction의 opaque item처럼 사유가 의도적으로 숨겨지는 케이스도 병존 |
| (4) 특정 조각을 제거·대체해 동일 작업을 다시 실행하는 counterfactual replay | 표준 프로토콜 부재 | LangSmith `rerun_run`, Phoenix Span Replay, LangGraph time travel, agrepl(MITM proxy, fidelity F=1.0), Barclays SAE feature ablation(760 episodes, 3~4/10 prediction flips), CHILL advantage-guided workflow adaptation — **도구·사양·학술 사례 모두 등장**, 통합 표준은 미정 |
| (5) 답 품질, 토큰, 첫 응답·전체 지연, 캐시, 민감정보 노출을 한 실험에서 함께 보는 평가 | 단일 메트릭 위주 평가만 존재 | Don't Break the Cache(4 model × 4 condition × cost+TTFT), Notation Matters(token+accuracy×4 benchmark×5 model), AgentX(per-chip throughput+P90 ITL+cache-source+queue+cost/MTok), llm-d(5 metric), AgentLeak(inter-agent 68.8% vs final 27.2%) — **5개 메트릭 동시 측정 사례가 학술·산업 양쪽에서 정례화**, 단 통합 표준은 아직 부재 |
| (6) 내부 코드를 볼 수 없는 하네스에 대한 반복 가능한 black-box 관측 프로토콜 | 사양 부재 | OTel GenAI 속성 레지스트리 + OpenInference 호환 OTLP, mcp.\* 속성, Phoenix/LangSmith/Traceloop OpenLLMetry SDK, Helmicane Session-Id/Path/Name 헤더, Presidio PII masking — **OTLP 단일 사실이 사실상 표준**으로 수렴, 단 OTel이 OpenInference의 LLM/TOOL/AGENT/CHAIN/RETRIEVER 세분 span type을 따라잡는 속도는 별도 추적 필요 |

## 3. 축간 교차 관찰

- **⑦ 표준화 ↔ ④ 관측의 연결**: OTel GenAI 속성표(04축 src-001)와 MCP 속성표(07축 src-005)가 모두 OTLP 위에서 동작한다. mcp.\* 속성이 OpenInference의 TOOL span 안에서 표준 1차 시민으로 채택되면서, **atlas가 도구 호출을 별도 layer로 격상하지 않고도 lineage를 흡수**할 수 있게 됐다(arthur.ai 비교 글 04/src-007이 두 사양을 OTLP 호환으로 명시). 단, OTel은 LLM/TOOL/AGENT/CHAIN/RETRIEVER 같은 세분 span type을 아직 따라잡지 못해 Arthur AI가 "프로덕션은 OpenInference, 단순 스택은 OTel"이라고 갈라 탄다.

- **⑫ 압축 ↔ ③ lineage의 연결**: Lost in the Middle(12축 src-001)가 압축·재정렬 정책의 실패 모드를 표준화했고, ACON(03축 src-001)이 압축 가이드를 자연어로 적어 (3) 제외 사유 기록의 reference 사례가 됐다. Hermes(01축 src-004)는 head/middle/tail 분할 + tool pair sanitize의 4단계가 결정적이며 boundary 보호 규칙(`protect_first_n=3`, `protect_last_n=20`)을 코드와 함께 노출한다 — **압축 시점에 어디서 잘렸는가가 lineage 노드의 1차 후보**.

- **⑬ KV-cache ↔ ③ lineage ↔ ⑤ 다중 메트릭의 연결**: vLLM의 블록 해시(13축 src-002)가 "어떤 prefix 블록이 캐시에 들어갔는가"의 단위이고, llm-d(13축 src-005)의 5개 메트릭 보고가 (5) 공백의 정량 anchor다. KVFlow의 Agent Step Graph(13축 src-001)는 워크플로 분기/반복이 KV-cache에 미치는 영향을 그래프로 모델링해 counterfactual의 워크플로우 단위 시뮬레이션을 가능케 한다 — **KV-cache 자체가 lineage의 한 layer**로 흡수 가능.

- **② 제공자 ↔ ⑫ 압축의 연결**: Anthropic의 system_and_3 cache 전략(02축에서 01/src-004로 cross-link)은 "안정 system prompt + 끝에서 rolling 3-message window"으로 결정적인데, 이 4 breakpoint가 (2) lineage에서 캐시 친화 layer의 정형 패턴이다. 반대로 OpenAI Compaction의 encrypted opaque item은 (2) lineage가 외부에서 복원 불가능한 사각지대를 정의한다 — **같은 "압축"이라도 lineage 친화도가 공급자 정책에 따라 갈림**.

- **⑧ 위임 ↔ ④ counterfactual ↔ ⑨ 노출의 연결**: 5개 프레임워크(08축)가 모두 "위임 = 도구"로 수렴했지만 컨텍스트 전파 규칙은 모두 다르다. AutoGen의 `UserTask.context`와 LangGraph의 subgraph 두 모드는 lineage가 코드 한 줄 단위로 추적되는 양호 사례지만, OpenHands의 blocking parallel이 명시한 한계는 counterfactual에서 비동기 케이스를 추가 비교 변수로 두어야 함을 의미한다. AgentLeak(03축 src-011)의 internal-channel 노출 68.9%는 **multi-agent 위임이 곧 내부 채널 노출 통제의 대상**임을 보여준다.

- **① atlas ↔ ③ 사유 기록 ↔ ⑥ 관측의 연결**: MemoHarness 6 dimensions(03축 src-005)와 HarnessFix HTIR(03축 src-004)은 atlas의 dimension 후보 + lineage IR의 두 1차 사례다. MemoHarness는 "experience bank에 진단·패턴을 저장"하고 HarnessFix는 "flaw record를 repair operator에 매핑"한다 — 둘 다 (3) 제외/수정 사유를 데이터 구조로 가지며, OTel `plan` span(04축 src-006)이 그 분해·누락 결정의 단서다.

## 4. 미해결 질문과 다음 리서치 사이클 후보

### 미해결 질문

1. **Opaque compaction의 외부 재현**: OpenAI Compaction의 encrypted item처럼 의도적으로 opaque인 경우, 호출자가 lineage를 복원할 수 있는가? 복원 불가능 영역의 경계 정의가 (3) 공백의 미해결 부분.
2. **축 10·11 미커버**: 이번 라운드에서 축 10·11은 0 src로 전체 미커버. dedup-manifest의 coverage_gaps 항목이 지적한 그대로다. 후보: 평가 메트릭 표준화(축 10), 정책·거버넌스(축 11).
3. **소규모 src의 secondary 등급 강등**: 09/src-009(Protect AI blog)는 WebFetch 404로 본문 발췌 실패, secondary 강등. archive.org snapshot 또는 다른 Protect AI 공개 자료로 보완 권장이 verification-summary에 기록됨.
4. **OpenInference ↔ OTel GenAI의 세분 span type 격차**: Arthur AI가 "OpenInference가 표현력으로 앞서지만 OTel이 커뮤니티 디폴트로 따라잡는 중"이라고 평가. 격차 해소 속도는 별도 추적 필요.
5. **다중 메트릭 평가의 표준화 부재**: Don't Break the Cache·Notation Matters·AgentX·llm-d가 각자 다른 메트릭 묶음을 보고한다. 평가 통합 표준은 아직 등장하지 않았다.
6. **MemoHarness "experience bank"의 공개 가용성**: 03축 src-005와 06축 src-002의 cross-reference가 의도된 만큼, 6 editable dimensions의 정확한 이름과 dual-layer experience bank의 두 레이어 구분은 본문 확인이 남아 있다.

### 다음 리서치 사이클 후보

1. **축 10·11 신설 또는 흡수 결정**: 평가 메트릭 표준화(축 10)와 정책·거버넌스(축 11)는 다른 축에 부분적으로 분산되어 있어, 별도 축 신설 vs 기존 축 흡수 결정을 우선 다룰 가치가 있다.
2. **공급자별 lineage 친화도 매트릭스**: 이번 라운드에서 (2) lineage 친화도가 공급자 정책에 따라 갈린다는 점이 드러났다. Anthropic·OpenAI·Google·AWS 각각에 대해 "어떤 lineage 노드가 노출 가능하고 어떤 노드가 opaque인가"의 매트릭스를 별도 src로 정리.
3. **OpenTelemetry agent span revision 추적**: mcp.\* 속성과 OpenInference 호환 부분의 사양 변동 주기가 빨라 2026년 하반기 revision을 별도 src로 후속 수집. dedup-manifest coverage_gaps가 동일 지적.
4. **도구 호출 lineage의 단위 표준화**: 5개 프레임워크의 "위임 = 도구" 정의가 모두 다르다는 점이 08축에서 나왔다. 단일 IR(예: tool_call.id × arguments × result × parent_trace_id)에 5개 프레임워크를 모두 매핑하는 변환 표 작성.
5. **표준 카운터팩추얼 단위 정의**: Phoenix Span Replay, LangSmith rerun_run, agrepl, KVFlow, Barclays SAE feature ablation이 서로 다른 granularity의 counterfactual을 다룬다. "atlas가 counterfactual을 정의할 때의 단위"를 명시적으로 정하는 작업이 다음 사이클의 핵심.
6. **압축 알고리즘의 RULER 점수 동시 측정**: RULER(12축 src-011)는 17 모델 × 13 task 평가 프로토콜을 제공하지만, 압축 알고리즘(SWCC, MESA, RSER, ATB) 적용 후·전의 RULER 점수 차이를 측정한 공개 자료는 이번 라운드에 없다. 후속 사이클의 1차 작업.

---

합성 작성 시각: 2026-08-24. 축별 src 인덱스는 동일 폴더의 `_internal/dedup-manifest.json`, URL 실패·중복 검증은 `_internal/verification-summary.md`, 검색 절차는 `_internal/search-log.md`에 각각 기록되어 있다.
