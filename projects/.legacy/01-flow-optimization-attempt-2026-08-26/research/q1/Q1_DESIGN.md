# Q1_DESIGN — counterfactual replay 가능성 입증

> **Phase 5 통합 문서**. 3개의 prep 서브에이전트 결과를 합친 단일 설계서.
> - [01_reuse_inventory.md](./01_reuse_inventory.md) — 차용 자원·schema
> - [02_variant_design.md](./02_variant_design.md) — 4개 변형의 행동 명세
> - [03_measurement_plan.md](./03_measurement_plan.md) — 17개 측정 항목

---

## 0. Executive summary

**가설**: 동일 task에 대해 4가지 context-composition variant를 동일 입력 위에서 실행하고, 토큰 / 캐시 적중 / 답안 품질 / 지연을 정량 측정해 variant 간 차이를 재현 가능하게 보여줄 수 있다.

**검증 방법**:
1. NIAH v2의 recipe + 1-row-per-cell JSONL 패턴을 차용해 task를 recipe로 직렬화 (실측 LLM 호출 없이도 byte-identical 재생 가능)
2. OpenInference + OpenTelemetry GenAI semconv를 따르는 trace schema로 모든 이벤트를 캡처
3. mock provider + tiktoken + prefix-hash 시뮬레이터로 vendor 비종속 측정
4. 4 variants: `(a) context_full` (append-only baseline), `(b) compaction_on` (sparse event-driven mutation), `(c) no_compression` (immutable, 압축 호출 자체 무시), `(d) tool_result_truncated` (per-tool-call mutation)
5. `context_utilization` 메트릭 (remove-and-compare, 본 프로젝트 고유)을 trace event에서 직접 계산

**차별화**: surveyed 12개 observability tool + 22개 session-state source 어느 것도 "특정 span/event를 제거·교체한 가상의 trace를 1급 기능으로 재생"하지 않는다. Q1 PoC가 이 primitive의 smallest viable fill.

**일정 추정**: schema + harness + measurement + eval ~3주 (Low + Medium stack), `context_utilization`은 별도 1주 (flagship).

---

## 1. 통합된 핵심 결정

### 1.1 Trace schema
- **Verbatim 차용**: OpenInference 10 span kind + `llm.token_count.prompt_details.{cache_read, cache_write}` + `agent.name`/`graph.node.parent_id`
- **Verbatim 차용**: OpenTelemetry GenAI semconv `gen_ai.*` 네임스페이스
- **Verbatim 차용**: LangSmith 4-계층 데이터 모델 (run/trace/thread/trajectory)
- **차용 후 확장**: NIAH v2 recipe-pointer (canonical blob ref) + `compaction_event`/`memory_read`/`cache_event`/`branch` 1급 이벤트
- **차용 후 확장**: Helicone `agent_path` (sub-agent lineage path grammar)

→ 우리 schema는 즉시 Phoenix/Langfuse/Datadog 호환. 1_reuse_inventory §3의 TypeScript-style pseudocode를 그대로 구현.

### 1.2 4개 변형
| 변형 | 행동 | baseline |
|---|---|---|
| (a) `context_full` | append-only, mutation 없음 | **YES (reference)** |
| (b) `compaction_on` | token 임계(50%)에서 whole-conversation summary + tool_result clearing | (a)에서 compaction 추가 |
| (c) `no_compression` | append-only + 압축 호출 자체를 harness가 intercept하여 무시 | (a)에서 cache keepalive만 추가 |
| (d) `tool_result_truncated` | 매 tool_result 삽입 시 head 500 + tail 500 truncation | (a)에서 tool_result mutation 추가 |

- **불변 부분**: model id, tool spec set, task prompt, 초기 system prompt prefix, message ordering, observability schema
- **변동 부분**: cache state, sub-agent internal state, network latency (recorded only)
- **가장 작은 viable task**: ≥30 turns, ≥10 tool calls, ≥50K 누적 input tokens (이 미만이면 (a)≡(c) 위험)

### 1.3 측정 항목 (17개 metric)
모두 mock provider + stdlib + tiktoken으로 측정 가능:

| tier | 메트릭 |
|---|---|
| **Low** (≤1일) | `input_tokens`, `output_tokens`, `stable_prefix_hash`, `cache_breakpoint_positions`, `compaction_event_count`, `memory_read_event_count`, `tool_call_count`, `sub_agent_invocation_count`, `tool_result_truncation_rate`, `wall_clock_latency`, `time_to_first_token`, `tokens_per_second` |
| **Medium** (2~3일) | `stable_prefix_length`, `cache_creation_tokens`, `cache_read_tokens`, `cache_hit_rate`, `answer_quality` (NIAH) |
| **High** (1주+) | `context_utilization` (remove-and-compare, 본 프로젝트 flagship) |

### 1.4 Vendor-neutrality
- PoC 수준: 모든 metric이 vendor 비종속 (mock provider만 사용)
- 실 API 수준: `stable_prefix_hash`는 vLLM 외 vendor에 노출 안 됨, `cache_breakpoint_positions`는 Anthropic/OpenAI만 명시적. Q2에서 vendor API 직접 측정 시 보완.
- **알려진 bound**: OpenAI compaction 결과는 encrypted opaque item → contents 비교 불가. Q1 PoC의 `summary_block` vs `compacted_item_ref` 분기 필드로 lineage 보존.

### 1.5 Reproducibility
- `random.seed(42)` + `PYTHONHASHSEED=42` + mock provider `--deterministic` 플래그
- `env.txt` (Python version + pip freeze + tiktoken version) 매 trace 옆에 저장
- `flowprobe replay --recipe trace.jsonl`로 byte-identical 재생 검증 (sha256 per-turn)
- 모든 metric은 mean ± stddev over 10 re-runs로 보고 (Aider discipline test 패턴)

---

## 2. 핵심 검증 기준 (6개)

OPEN_RESEARCH_OPTIONS.md의 평가 기준을 모두 만족하도록 설계됨:

1. **reproducibility** — recipe + byte-identical replay + seed
2. **measurable** — 17개 metric 전부 정량
3. **counterfactual-friendly** — `flowprobe replay --variant {a,b,c,d}` 한 줄
4. **vendor-neutral** — mock provider, OpenInference schema
5. **answer≠context** — `context_utilization`은 remove-and-compare로 분리
6. **smallest viable** — stdlib + tiktoken + 1 recipe

---

## 3. 알려진 bound / risk

| 위험 | 영향 | mitigation |
|---|---|---|
| Mock vs 실제 vendor cache 5%+ 불일치 | Q1 cache 수치는 "예측"이 됨 | proxy에 lookback depth 설정, hit rate vs lookback 곡선으로 보고 |
| OpenAI opaque item vs Anthropic plain summary | cross-vendor 비교 partial | `summary_block`/`compacted_item_ref` 분기 필드 + lineage log로 양방향 매핑 |
| (a) ≡ (c) collapse 위험 | 짧은 task에서 분기 안 됨 | ≥30 turn + ≥50K input 강제 |
| (b)에 tool_result_clearing 포함 여부 모호 | 변형 의미가 흔들림 | **사인오프 질문 #1** |
| `context_utilization` remove-and-compare의 비용 | trace × block 수만큼 재생 | block granularity를 turn-level로 제한, 1차 PoC는 NIAH-style에서만 검증 |

---

## 4. 구현 분할 (Phase 5.4 — 다음 라운드)

`prototype/q1-counterfactual/`에 4개 모듈을 **병렬로** 구현:

| 모듈 | 책임 | 의존 |
|---|---|---|
| **schema** | OpenInference + NIAH recipe + 우리 event union을 Python dataclass + JSON encoder로 | 없음 (선행) |
| **harness** | 4 variants의 recipe renderer, mock provider, message lifecycle hooks | schema 완성 후 |
| **measure** | 17 metric 계산기, recipe → trace → metric 파이프라인 | schema, harness |
| **eval** | 4-variant diff, `context_utilization` remove-and-compare, judge, 결과 리포트 | schema, harness, measure |

**추천 실행 순서**:
- **Round 1** (sequential): schema 1개만 — 다른 3개가 의존
- **Round 2** (parallel): harness, measure, eval 3개 동시 dispatch

각 모듈은 ≤500 LOC, 외부 의존성은 `tiktoken` + Python stdlib만.

---

## 5. 사인오프 결정 (사용자 응답 필요)

### 5.1 결정 사항 (기본값 있음, OK 시 진행)

| # | 결정 | 기본값 | 대안 |
|---|---|---|---|
| D1 | **언어/스택** | Python 3.11+, tiktoken, pytest | (a) TypeScript/Node (b) 다른 언어 |
| D2 | **모형** | mock provider (실 API 호출 안 함) | (a) Anthropic API 키 직접 사용 (b) OpenAI API 키 |
| D3 | **첫 task** | NIAH v2 스타일 synthetic (planted needle in long context) | (a) SWE-bench Lite subset (b) 직접 정의 |
| D4 | **(b) `compaction_on`의 범위** | whole-conversation summary 만 (도구 결과 clearing은 (d)에 위임) | (a) summary + tool_result_clearing 둘 다 포함 |
| D5 | **첫 sprint 범위** | schema + harness + measure + eval 4 모듈 모두 (Low tier 우선, context_utilization은 후속) | (a) schema + 단일 variant만 우선 |

### 5.2 보류 (자동으로 유지)

- 실 vendor API 호출 (mock 우선, 비용·재현성)
- OSS 코드 clone (백업 규약 동일)
- 다중 task (1개 recipe로 variant 4개 입증 후 확장)
- Multi-provider (Q2 영역)

---

## 6. References

### 외부 도구 / 표준
- OpenInference spec — `https://arize-ai.github.io/openinference/spec/`
- OpenTelemetry GenAI semconv — `https://github.com/open-telemetry/semantic-conventions-genai`
- LangSmith observability concepts — `https://docs.langchain.com/langsmith/observability-concepts`
- NIAH v2 — `https://github.com/gkamradt/needle-in-a-haystack`
- LangGraph checkpointers — `https://docs.langchain.com/oss/python/langgraph/memory`
- OpenAI Conversations API — `https://platform.openai.com/docs/guides/conversation_state`
- OpenAI Compaction — `https://platform.openai.com/docs/guides/compaction`
- Anthropic Memory Tool — `https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool`
- Anthropic Context Management — `https://claude.com/blog/context-management`
- Helicone Sessions — `https://docs.helicone.ai/features/sessions`
- Letta MemFS — `https://docs.letta.com/concepts/memfs`

### 본 프로젝트 내부
- `LANDSCAPE_AND_SOURCES.md` (또는 `research/LANDSCAPE_FINDINGS.md`) — 12축 통합
- `OPEN_RESEARCH_OPTIONS.md` — Q1~Q5 후보
- `research/_meta/RESEARCH_AXES.md` — 축 정의
- `research/03-observability/notes.md` · `research/10-evaluation-benchmarks/notes.md` · `research/12-session-state-management/notes.md` — schema 도출 근거
- `research/01-harness-implementations/notes.md` · `research/04-compaction/notes.md` · `research/06-tool-and-subagent-loops/notes.md` · `research/11-skill-plugin-mcp/notes.md` — variant 도출 근거
- `research/05-prompt-caching/notes.md` · `research/09-cost-latency-optimization/notes.md` · `research/10-evaluation-benchmarks/notes.md` — measurement 도출 근거

---

## 7. 메타

- 작성자: 메인 에이전트
- 일자: 2026-08-26
- 직전: 3 prep 서브에이전트 (Phase 5.1)
- 차기: 사용자 사인오프 → Phase 5.4 구현 서브에이전트 디스패치
- 본 문서는 design-only이며 코드는 실행하지 않는다. 구현은 Phase 5.4에서.