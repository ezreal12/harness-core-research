# Q1 Reuse Inventory — counterfactual replay 가능성 입증

> 범위: 4가지 context-composition variant (`context_full`, `compaction_on`, `no_compression`, `tool_result_truncated`)를 동일 task에 대해 reproducible trace로 실행하고, 토큰/정확도/캐시 적중/지연을 측정하기 위해 차용 가능한 외부 도구·스키마·계약.
> 작성 기준: `research/03-observability`, `research/10-evaluation-benchmarks`, `research/12-session-state-management` 노트 + 직접 fetch한 raw 7건.

---

## 1. Reuse Inventory Table

| tool / format | URL | what we reuse | license / terms | effort (low/med/high) |
|---|---|---|---|---|
| **NIAH v2 — recipe+JSONL** | https://github.com/gkamradt/needle-in-a-haystack | "각 결과 row가 recipe를 들고 다닌다 → `niah reconstruct`가 byte-identical context를 재생" 패턴. JSONL 1-row-per-cell 스키마(`recipe, score, usage, cost_usd, duration_seconds`). v2의 synthetic-needle은 버리고 recipe-replay 컨셉만 차용. | MIT (attribution 필수) | low (스키마 차용) / med (harness recipe로 확장) |
| **OpenInference semantic conventions** | https://arize-ai.github.io/openinference/spec/semantic_conventions.html | `openinference.span.kind` 10종(LLM/AGENT/CHAIN/TOOL/RETRIEVER/RERANKER/EMBEDDING/GUARDRAIL/EVALUATOR/PROMPT) + 인덱싱된 message/tool/document attributes + `llm.token_count.{prompt_details.cache_read, prompt_details.cache_write, completion_details.reasoning}` 1급 토큰 분류 + `agent.name`, `graph.node.{id,name,parent_id}` + 3-scope annotation (span/trace/session). 우리 trace schema가 OpenInference와 1:1 호환되도록 직접 매핑. | Apache-2.0 | low |
| **OpenInference Specification (motivation)** | https://arize-ai.github.io/openinference/spec/ | 5대 motivation 문장 — Structured I/O, Token economics, Agentic control flow, Privacy, **Nondeterminism** ("traces must carry enough context to reproduce — or at least explain"). 우리 design의 정당화 근거로 인용. | Apache-2.0 | low |
| **OpenTelemetry GenAI semconv** | https://github.com/open-telemetry/semantic-conventions-genai | `gen_ai.*` 표준 attribute 네임스페이스. status: Development(2026-08). `mcp.*` attribute로 MCP 도구 호출 1급 지원. OpenInference가 답하지 못하는 cross-provider wire-format 호환성을 보완. | Apache-2.0 (OTel) | low (attribute만 차용) / med (OTel exporter 직접 통합 시) |
| **LangSmith run/trace/thread/trajectory 4-layer** | https://docs.langchain.com/langsmith/observability-concepts | (a) Run=span, (b) Trace=tree(≤25k runs), (c) Thread=metadata-keyed trace 묶음, (d) Trajectory=flat ordered message list (중복 제거). 우리 trace schema가 "tree 보존 + flat projection 동시 제공"하는 4-계층 구조를 갖도록 직접 차용. trajectory는 Q1의 context-composition 비교 검토에 핵심. | SaaS vendor docs (no license stated); 개념 차용은 patent-free | low |
| **OpenAI Conversations API + `previous_response_id`** | https://platform.openai.com/docs/guides/conversation_state | durable `conversation_id` + `items`(messages/tool calls/outputs) + `previous_response_id` 체이닝 + WebSocket `stream_id` lane 분기. ZDR 모드(`store=false`) 명시. 우리 Q1의 (a) `compaction_on` variant를 OpenAI 서버 컴팩션에 위임해 동일 입력으로 재현 가능하게 함, (b) `no_compression` variant에서 client-side recipe로 수동 재구성. | OpenAI docs (vendor) | med (Responses API 통합 코드 필요) |
| **OpenAI Compaction (`context_management.compact_threshold`)** | https://developers.openai.com/api/docs/guides/compaction | `compact_20260112`-style `compact_threshold` trigger + 결과가 encrypted opaque item + ZDR 친화 + `/responses/compact` standalone 엔드포인트. 우리 `compaction_on` variant가 OpenAI의 자동 trigger에 정확히 일치하도록 align. opaque item은 lineage 비교 시 "black box"로 표시. | OpenAI docs (vendor) | med |
| **Helicone session-path header tree** | https://docs.helicone.ai/features/sessions | `Helicone-Session-Id` + `Helicone-Session-Path`(`/parent/child/grandchild`, conceptual grouping) + `Helicone-Session-Name`. sub-agent 호출을 명시적 트리 path로 표현하는 표준 idiom — 우리 `subagent_spawn` event의 `agent_path` 필드 설계에 직접 차용. | Helicone docs (vendor) | low |
| **Anthropic Memory tool (storage/retrieval contract)** | https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool | `memory_20250818` schema — client-side file ops, `/memories` prefix, 6 command (view/create/str_replace/delete/insert/rename). 시스템 프롬프트에 "ALWAYS VIEW MEMORY DIRECTORY" auto-inject. 우리 `memory_read`/`memory_write` event가 정확히 이 storage shape를 모델링. | Anthropic docs (vendor) | low (interface 차용) |
| **Anthropic `compact_20260112` (compaction contract)** | https://www.anthropic.com/news/context-management | server-side `compact_20260112` beta; default 150k input tokens, min 50k; 결과를 `compaction` block(plain-text in assistant turn)으로 반환 → OpenAI의 opaque item과 대비. 우리 schema의 `summary_block`(Anthropic) vs `compacted_item_ref`(OpenAI) 분기 필드 정당화. | Anthropic docs (vendor) | low |
| **Anthropic `clear_tool_uses_20250919`** | https://www.anthropic.com/docs/en/build-with-claude/context-editing | 가장 가벼운 컴팩션 — oldest-first clear with `keep.last_N`(default 3) + `exclude=[tool_name]` whitelist. 우리 `tool_result_truncated` variant가 OpenAI의 `clear_tool_uses` 동작을 그대로 모델링하도록 align. | Anthropic docs (vendor) | low |
| **Letta `conversations.fork` endpoint** | https://docs.letta.com/concepts/stateful-agents | 명시적 branch primitive. branch 시 full message log + memory block attachment 보존. 우리 schema의 `parent_session_id` + `fork_turn_id` 필드 정당화. | Letta docs (OSS Apache-2.0 letta-code) | low |
| **LangGraph checkpointer + state schema migration rules** | https://docs.langchain.com/oss/python/langgraph/memory | thread-scoped checkpoint + JSON Store + "renamed state keys lose data" 라는 migration 규칙. 우리 `harness_version` 필드가 session-resume compatibility의 ground truth. | LangGraph docs (MIT) | low |

---

## 2. Code Snippets to Borrow

### 2-A. NIAH v2 recipe-shaped JSONL row (per cell)

> 차용 형식 — 각 평가 run을 recipe로 저장해 byte-identical 재생.

```
RecipeRow {
  cell_id:        string         // (variant × task × seed) tuple ID
  variant:        'context_full'|'compaction_on'|'no_compression'|'tool_result_truncated'
  task_id:        string         // e.g. SWE-bench Lite instance
  model:          { provider, name, invocation_params }
  context_recipe: {              // NOT the rendered text — the recipe
    system_prompt_ref:    string // pointer to canonical system prompt blob
    tools_schema_ref:     string // pointer to frozen tool spec JSON
    messages:             Array<{
        role:     'user'|'assistant'|'tool'
        content_ref: string     // pointer to canonical content blob
        tool_call_id?: string
        position_in_window: number   // 0..N for "lost in middle" analysis
      }>
    compaction_policy?:   { trigger: 'token_threshold'|'tool_age', threshold: number, keep: number }
    memory_initial?:      Array<{ path: string, content_ref: string }>
    truncation_policy?:   { kind: 'oldest_first'|'by_age', keep_last: number }
  }
  run: { start_ts, end_ts, status }
  score: { kind: 'pass_rate'|'judge_score'|'exact_match', value: number, judge?: { model, prompt_ref } }
  usage: { input_tokens, output_tokens, cache_read_tokens, cache_write_tokens, reasoning_tokens }
  cost_usd: number
  duration_seconds: number
  trace_spans_ref?: string       // pointer to OTel-compatible spans JSONL
}
```

### 2-B. OpenInference attribute mapping (cache lineage + agent graph)

> 차용 형식 — 우리 LLM span의 attributes가 OpenInference key를 그대로 사용해 즉시 Phoenix/Langfuse/Datadog으로 export 가능.

```
SpanAttrs {
  "openinference.span.kind": "LLM" | "AGENT" | "TOOL" | "CHAIN" | ...
  "llm.model_name":          string
  "llm.system":              "openai" | "anthropic" | ...
  "llm.input_messages.0.message.role":   "system"|"user"|"assistant"|"tool"
  "llm.input_messages.0.message.content": string
  "llm.input_messages.1.message.tool_call_id": string        // tool result back-ref
  "llm.output_messages.0.message.tool_calls.0.tool_call.id": string
  "llm.output_messages.0.message.tool_calls.0.tool_call.function.name": string
  "llm.output_messages.0.message.tool_calls.0.tool_call.function.arguments": string
  "llm.token_count.prompt":                     number
  "llm.token_count.completion":                 number
  "llm.token_count.prompt_details.cache_read":  number    // ← variant (a)(b)(d)에서 핵심
  "llm.token_count.prompt_details.cache_write": number    // ← variant (a)(b)에서 핵심
  "llm.token_count.completion_details.reasoning": number
  "agent.name":           string
  "graph.node.id":        string
  "graph.node.name":      string
  "graph.node.parent_id": string                   // ← Helicone path와 중복 인코딩
  "session.id":           string
  "user.id":              string
}
```

### 2-C. Helicone Session-Path semantics → our `agent_path`

> 차용 형식 — sub-agent lineage를 path string으로 표현할 때의 규약.

```
agent_path grammar:
  "/" segment ("/" segment)*
  segment = [a-z0-9_-]+                  // lowercase, hyphen, underscore
  semantics: "conceptual grouping, not chronological order"
  reserved roots: "/root" | "/task" | "/session"

examples:
  "/task"                                  // root agent
  "/task/research"                         // research sub-agent
  "/task/research/web_search"              // tool-as-subagent
  "/task/research/web_search/retry"        // retry lane (branch, not separate task)
```

---

## 3. Trace Schema Recommendation

> OpenInference-compatible, JSON-serializable, turn-level + session-level 동시 지원.

```typescript
// ─────────────── Session envelope (1 file per evaluation run) ───────────────
interface SessionTrace {
  session_id: string;                  // UUIDv7 (sortable, durable)
  parent_session_id?: string;          // branch lineage (Letta fork pattern)
  fork_turn_id?: number;               // where in parent timeline
  harness_version: string;             // for resume compatibility (LangGraph migration rule)
  recipe_version: string;              // this schema's version (e.g. "flowprobe/trace/0.1")

  variant: 'context_full' | 'compaction_on' | 'no_compression' | 'tool_result_truncated';

  task_id: string;                     // SWE-bench / synthetic / custom
  seed: number;
  started_at: string;                  // ISO8601, ns precision
  finished_at?: string;

  spans: OpenInferenceSpan[];          // OTel-compatible, span tree (LangSmith "trace")
  events: TraceEvent[];                // ordered, append-only (turn + session level)
  trajectory: TrajectoryMessage[];     // flat projection (LangSmith "trajectory")
  compactions: CompactionRecord[];     // session-level summary
  memory_reads: MemoryRead[];          // Anthropic memory tool shape
  cache_events: CacheEvent[];
}

// ─────────────── OpenInference span (verbatim key names) ───────────────
interface OpenInferenceSpan {
  trace_id: string;
  span_id: string;
  parent_id?: string;                  // AGENT→TOOL parent-child for sub-agent
  name: string;                        // e.g. "ChatCompletion", "web_search"
  start_time: string;                  // ISO8601 ns
  end_time: string;
  status: 'OK' | 'ERROR' | 'UNSET';
  'openinference.span.kind':
    | 'LLM' | 'AGENT' | 'CHAIN' | 'TOOL' | 'RETRIEVER'
    | 'RERANKER' | 'EMBEDDING' | 'GUARDRAIL' | 'EVALUATOR' | 'PROMPT';
  attributes: Record<string, string | number | boolean | string[] | object>;
  // MANDATORY attributes for our use:
  //   llm.token_count.prompt_details.{cache_read, cache_write}
  //   llm.token_count.completion_details.reasoning
  //   llm.input_messages.<i>.message.{role, content, tool_call_id}
  //   llm.output_messages.<i>.message.tool_calls.<j>.tool_call.{id, function.{name, arguments}}
  //   agent.name, graph.node.{id, name, parent_id}
  //   session.id, user.id
}

// ─────────────── Discriminated union: turn + session events ───────────────
type TraceEvent =
  // ─── turn-level events (per LLM call / tool round-trip) ───
  | { t: 'system_prompt_add';  ts: string; turn: number; prompt_ref: string; tokens: number }
  | { t: 'message_add';        ts: string; turn: number;
                               role: 'user'|'assistant'|'tool';
                               content_ref: string;
                               tool_call_id?: string }
  | { t: 'tool_call';          ts: string; turn: number; span_id: string;
                               tool_call_id: string; function_name: string;
                               arguments: unknown }
  | { t: 'tool_result';        ts: string; turn: number; span_id: string;
                               tool_call_id: string; content_ref: string;
                               truncated: boolean;
                               original_tokens: number;     // pre-truncation
                               retained_tokens: number }    // post-truncation  (key for variant d)
  | { t: 'subagent_spawn';     ts: string; turn: number; span_id: string;
                               parent_span_id: string; child_span_id: string;
                               agent_path: string;          // Helicone path convention
                               agent_name: string;
                               initial_context_strategy: 'full'|'summary'|'pointer' }

  // ─── session-level events (cross-cutting state changes) ───
  | { t: 'compaction';         ts: string; turn: number;
                               trigger: 'token_threshold'|'tool_age'|'model_decided'|'external';
                               threshold?: number;
                               pre_input_tokens: number; post_input_tokens: number;
                               compacted_item_ref?: string;   // OpenAI opaque blob
                               summary_block?: string;        // Anthropic plain text
                               messages_kept?: string[];      // message_id list that survived
                               messages_dropped?: string[];
                               trigger_source: 'server'|'client' }
  | { t: 'memory_read';        ts: string; turn: number; path: string;
                               bytes_read: number; returned_to_context: boolean }
  | { t: 'memory_write';       ts: string; turn: number; path: string;
                               bytes_written: number; triggered_by: 'model_decided'|'external' }
  | { t: 'cache_event';        ts: string; turn: number;
                               kind: 'hit'|'miss'|'evict';
                               cache_key: string; tokens: number;
                               span_id: string }
  | { t: 'branch';             ts: string; from_session_id: string; at_turn: number };

// ─────────────── Projections for cross-variant comparison ───────────────
interface TrajectoryMessage {
  turn: number;
  order: number;                       // position within turn
  role: 'system'|'user'|'assistant'|'tool';
  content_hash: string;                // SHA-256 of canonical content
  tokens: number;
  source: 'recipe'|'compaction'|'memory_read'|'subagent_return'|'tool_result';
  // If source=='compaction': points to compactions[].compacted_item_ref or summary_block
  // If source=='memory_read': points to memory_reads[].path
}

interface CompactionRecord {
  event_id: string;                    // back-link into events[]
  trigger: 'token_threshold'|'tool_age'|'model_decided'|'external';
  threshold?: number;
  pre_input_tokens: number;
  post_input_tokens: number;
  bytes_saved: number;
  trigger_source: 'server'|'client';
  // For OpenAI: opaque item reference
  // For Anthropic: plain-text summary_block captured
  // For client-managed: full diff of kept/dropped messages
}

interface MemoryRead {
  turn: number;
  path: string;                        // mirrors Anthropic /memories/*.md convention
  bytes: number;
  in_context_after: boolean;           // did the read content end up in next LLM call?
}

interface CacheEvent {
  turn: number;
  span_id: string;                     // which LLM span this cache decision affects
  kind: 'hit'|'miss'|'evict';
  cache_key: string;
  tokens: number;
}
```

---

## 4. NIAH v2 Adoption Decision

**Recommendation: adopt NIAH v2의 "recipe + 1-row-per-cell JSONL" 메타 패턴을 차용하되, 그 content는 우리 harness recipe로 100% 교체 (즉 "inspire from, do not fork from").**

Rationale:
- **차용할 것 (low effort, high value):** JSONL row 스키마 골격(`recipe, score, usage, cost_usd, duration_seconds` 필드), recipe-pointer 방식 (rendered text 대신 canonical blob ref), `reconstruct` 개념(우리 구현은 `flowprobe replay --recipe <row>`).
- **버릴 것 (NIAH 한계):** synthetic haystack + planted needle — 우리 Q1은 실제 harness 호출을 다룬다. `EvenSpreadInserter`, `uuid_chain` multi-hop scoring — 우리 task는 SWE-bench Lite 같은 실측이며 multi-hop reasoning 자동 채점은 AlpacaEval 스타일 judge로 대체.
- **추가할 것 (Q1에 필요한, NIAH에 없음):** (a) `variant` 필드 (4 context-composition variants), (b) `compaction_policy` sub-recipe, (c) `memory_initial` sub-recipe (Anthropic memory tool), (d) `truncation_policy` sub-recipe (variant d), (e) OpenInference span tree 별도 JSONL 사이드카, (f) `fork_turn_id` + `parent_session_id` (branch lineage).
- **대안 검토:** (i) "fork NIAH v2 GitHub repo" → synthetic benchmark DNA가 남아 우리 use case와 mismatch. (ii) "build our own from scratch" → 1-row-per-cell + recipe-pointer 패턴 자체는 NIAH가 이미 검증. 재발명 불필요.

결론: **NIAH v2의 schema와 reconstruct 컨셉을 MIT 조건(attribution)하에 차용, content layer는 우리 recipe로 직접 작성.** schema 재사용 코드는 PoC에서 ~100줄로 끝남.

---

## 5. Gaps (Q1 still needs — differentiator 후보)

아래는 surveyed 12개 observability tool + 22개 session-state source에서 **제공되지 않으며** Q1 PoC가 직접 구현해야 하는 capability. 이 자체가 본 프로젝트의 differentiator.

1. **Counterfactual replay (1급 기능).** 모든 도구가 "recorded trace를 그대로 재생"까지만 지원하고 "특정 span/event를 제거·교체한 가상의 trace 재생"은 없음 ([research/03-observability/notes.md](research/03-observability/notes.md) finding 2 명시). Q1 variant (a)↔(b)↔(c)↔(d)의 차이는 정확히 counterfactual의 한 형태 — 이를 1급 기능으로 노출.

2. **Variant diff 시각화.** OpenInference/LangSmith는 trace tree와 flat trajectory를 각각 보여주지만 "같은 task의 4 trace를 나란히 두고 span-level diff + token counterfactual diff"를 보여주는 도구는 없음.

3. **Recipe-level token budget simulator.** NIAH v2 recipe가 "rendered context bytes"는 복원하지만 "이번 variant에서 X messages를 제거하면 input_tokens이 어떻게 변하는가" 시뮬레이션은 없음. 우리 schema의 `messages_kept`/`messages_dropped` 필드가 이 gap의 첫 답.

4. **Compaction trigger cross-vendor audit.** Anthropic은 plain-text summary block, OpenAI는 encrypted opaque item ([research/12-session-state-management/notes.md](research/12-session-state-management/notes.md) finding 1, §5 explicit gap). 같은 trace에 두 vendor의 compaction을 동시 적용하고 "what was hallucinated into the summary"를 비교하는 도구는 없음 — `compaction_record.trigger_source: 'server'|'client'` + 이중 저장 필드가 핵심.

5. **Sub-agent ↔ parent context lineage 표준 schema.** OpenInference `graph.node.parent_id`와 Helicone `Session-Path` 두 패턴이 공존하지만 통합 schema는 없음 ([research/03-observability/notes.md](research/03-observability/notes.md) finding 3). 우리 `agent_path`(Helicone) + `graph.node.parent_id`(OpenInference) 동시 보존이 답.

6. **LLM-as-judge bias reporting 자동화.** AlpacaEval은 "Prob. prefer longer" 같은 bias metric을 노출하지만 ([research/10-evaluation-benchmarks/notes.md](research/10-evaluation-benchmarks/notes.md) finding 2), judge 결과를 trace에 attach하고 bias를 자동 측정하는 OSS는 없음. 우리 Q1 PoC의 judge 리포트가 이 gap의 smallest fill.

---

> 본 문서는 design-only이며 실제 코드는 실행하지 않는다. Q1 PoC 구현 시 §3 schema와 §2-C agent_path grammar를 그대로 사용 권고. §4의 recipe schema는 PoC 첫 sprint에서 ~100줄로 구현 가능.