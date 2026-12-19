# Manifest Schema v1 — `FlowProbe` session envelope

- Author: sub-agent `manifest-schema-v1`
- Project: `01-flow-optimization` (round 1, option A)
- Date: 2026-08-26
- Companion JSON Schema: [`./manifest.schema.json`](./manifest.schema.json)
- Status: design draft, not yet implemented

This document defines the v1 schema that Pi (TypeScript) and Hermes (Python) adapters will emit per session. It binds the parent `FlowProbe` JSON shape from the 2026-08-23 briefing to a typed, language-neutral envelope that maps to OpenInference and OpenTelemetry GenAI semantic conventions.

## §1 Schema goals

The schema exists because the parent `PROJECT_STRATEGY.md` declares **P0 as "공통 trace schema + replay corpus"** and forbids claiming token, memory, or prompt-optimizer results without it:

> "P0은 공통 trace schema와 replay corpus다. P0 없이 token 절감, memory 또는 prompt optimizer를 주장하지 않는다." — `PROJECT_STRATEGY.md` §우선순위

`flow-optimization-landscape.md` §3.1 P0 lists the eight required context-piece fields: `source · provenance · role_and_priority · sensitivity · transform · budget · cache · effect`. The 2026-08-23 briefing §프로젝트 1 fixes the `FlowProbe` output JSON (`final_prompt_manifest`, `included_tokens`, `excluded_tokens`, `cacheable_tokens`, `transformations`, `estimated_cost`) that this schema lifts into a typed envelope.

The schema also honours parent `README.md` §90일 0~30일 ("read-only adapter… raw context, 요약, retrieval, eager/deferred tools, 공급자 캐시 등 기존 방식을 baseline으로 기록… 민감 원문은 기본적으로 로컬에 두고 hash·label·집계값만 관측 계층으로 보낸다") and the 14-event common observation format from briefing §공통 연구 방식. It is harness-neutral so the same envelope works for Pi (`a1f955e9…`), Hermes (`530028c2…`), and (eventually) Microsoft Agent Framework / AWS AgentCore adapter targets.

Standards used (URLs in §10): [OpenInference spec](https://arize-ai.github.io/openinference/spec/), [OpenInference semconv](https://arize-ai.github.io/openinference/spec/semantic_conventions.html), [OTel GenAI repo](https://github.com/open-telemetry/semantic-conventions-genai) (schema URL `TODO`), [OTel GenAI OpenAI semconv](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/openai.md), [OTel GenAI moved notice](https://opentelemetry.io/docs/specs/semconv/gen-ai/).

## §2 Top-level shape

```jsonc
{
  "schema": "flowprobe.manifest/v1",
  "session_id": "01HZX3R…",          // ULID/UUIDv7
  "harness": "pi",                     // enum: pi | hermes | other
  "harness_version": "0.42.1",         // semver or upstream short commit
  "recipe": {                          // pinned harness+commit under test
    "name": "pi-coding-agent",
    "commit": "a1f955e9f47fd3379b44f4aace65ab916c80519a",  // 40-char SHA-1
    "source": "https://github.com/earendil-works/pi/tree/a1f955e9f47fd3379b44f4aace65ab916c80519a"
  },
  "started_at": "2026-08-26T01:23:45.678Z",
  "ended_at":   "2026-08-26T01:24:11.012Z",
  "flow_probe_version": "0.1.0",
  "otel_mapping_version": "1.27.0",
  "openinference_mapping_version": "0.1.13",
  "environment": { "model_requested": "claude-opus-4-7", "provider": "anthropic", "host_os": "linux" },
  "spans":  [ SpanRef, … ],            // OTel-shaped span tree (optional)
  "events": [ Event, … ],              // 14-event stream, ordered by ts_ns
  "trajectory": [ TrajectoryStep, … ]  // denormalized per-call summary
}
```

Required: `schema, session_id, harness, harness_version, recipe, started_at, flow_probe_version, events` (per `PROJECT_STRATEGY.md` — no reproducible baseline without pinned commit). `recipe.commit` is the 40-char SHA-1, matching `a1f955e9…` (Pi) and `530028c2…` (Hermes) from [`pi-hermes-baseline.md`](../../research/pi-hermes-baseline.md). `ended_at` is optional (crash-recovery probe is still a valid manifest). `trajectory` is denormalized; always derivable from `events + segments`. `spans` is RECOMMENDED — every `Event.span_id` MUST refer to a `SpanRef` when present.

## §3 Context-piece fields (the 8 P0 columns)

A `ContextSegment` is the atomic unit recorded by `context_discovered` / `context_transformed` / `model_requested`. Pi's `transformContext → convertToLlm` ([source](https://github.com/earendil-works/pi/blob/a1f955e9f47fd3379b44f4aace65ab916c80519a/packages/agent/src/agent-loop.ts)) and Hermes' `select_context()` / `pre_api_request()` ([source](https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/agent/context_engine.py)) each emit one segment per logical chunk.

```jsonc
{
  "segment_id": "seg-0007",
  "source": "memory",            // enum: user | system | skill | agents_md | claude_md | memory | retrieval | tool_result | plugin | sub_agent_result | developer
  "provenance": {
    "uri": "memory://user/preferences#ko-language",
    "content_hash": "sha256:9b2f…",        // of original content
    "version": "2026-08-12T03:11:00Z",
    "acquired_at": "2026-08-26T01:23:46.221Z",
    "harness_path": "pi.resource_loader.AGENTS.md#0"
  },
  "role_and_priority": {
    "tier": 3,                              // 1=system root, 10=volatile tail
    "trust": "system",                      // system | developer | user | tool | untrusted
    "label": "AGENTS.md rule #3"
  },
  "sensitivity": "personal",                // public | personal | org_internal | secret | regulated
  "transforms": [ TransformRecord, … ],      // 0..N, in applied order
  "budget": {
    "candidate_tokens": 312, "selected_tokens": 312,
    "omitted_tokens": 0, "tool_schema_tokens": 0
  },
  "cache": {                                // optional; absent if not cacheable
    "segment_hash": "sha256:1f44…",
    "provider_cache_key": "anthropic:cache_1",
    "breakpoint_after": false,
    "ttl_seconds": 300,
    "hit": "hit",                           // unknown | hit | miss | write
    "miss_reason": null                     // null | prefix_changed | expired | evicted | below_min
  },
  "effect": {
    "included": true,
    "excluded_reason": null,                // if excluded: budget | policy | sensitivity | tool_discovery | dup
    "downstream_token_count": 312,
    "downstream_hash": "sha256:7c91…"
  },
  "pii_policy": "hash-only"
}
```

| Field | Landscape §3.1 origin | OpenInference attribute key | Required | Notes |
|---|---|---|---|---|
| `segment_id` | new | (internal) | yes | Stable id for replay refs |
| `source` | P0 + FlowProbe JSON | `tag.tags` + `metadata.flowprobe.source` | yes | Enum mirrors briefing inputs `{instructions, history, memories, retrieval, tools}` |
| `provenance.uri` | P0 | `metadata` | yes | Distinguishes equal-hash segments |
| `provenance.content_hash` | P0 | `metadata` | yes | sha256 hex of original |
| `provenance.acquired_at` | P0 | `metadata` | yes | ISO8601 |
| `provenance.harness_path` | new | `metadata` | optional | Adapter breadcrumb, never raw text |
| `role_and_priority.tier` | P0 | `metadata` | yes | 1–10. Hermes `stable→1, context→5, volatile→9`; Pi derived from filename depth |
| `role_and_priority.trust` | new | `metadata` | yes | Required so P1 invariant checker can refuse untrusted-tool override |
| `role_and_priority.label` | new | `tag.tags` | yes | Short human label, never raw text |
| `sensitivity` | P0 | `metadata.flowprobe.sensitivity` | yes | See §8 default rule |
| `transforms[]` | P0 | chain of `openinference.span.kind=CHAIN` spans | yes | See TransformRecord below |
| `budget.*` | P0 | `llm.token_count.prompt` (aggregated) | yes | Required for "context 출처별 token 계산" (briefing §프로젝트 1) |
| `cache.*` | P0 | `llm.token_count.prompt_details.cache_read` | optional | `breakpoint_after` lets replay rebuild the same cache key |
| `effect.*` | P0 | (derived) | optional | Closes the loop on whether segment reached model |
| `pii_policy` | new | n/a | yes | Per-segment override; default rule in §8 |

### TransformRecord

```jsonc
{
  "kind": "summarize",                  // passthrough | select | exclude | dedup | summarize | compress | redact | serialize | opaque_compaction | re_encode | tool_discover
  "before_hash": "sha256:9b2f…", "after_hash": "sha256:1f44…",
  "before_tokens": 312, "after_tokens": 84,
  "reason": "budget.summarize.above_threshold",
  "rule": "policy.context.summarize-ratio-0.27",
  "parameters": { "ratio": 0.27, "model": "claude-haiku-4-5" },
  "opaque": false,                      // true iff vendor compaction item (OpenAI opaque, Anthropic redacted_thinking)
  "vendor_metadata": { "vendor": "openai", "compaction_kind": "encrypted" }
}
```

## §4 The 14-event discriminated union

`type` values come exactly from briefing §공통 연구 방식 (no additions, no omissions in v1):
`run_started · context_discovered · context_transformed · model_requested · model_completed · tool_planned · tool_started · tool_completed · state_changed · memory_read · memory_written · action_committed · action_recovered · run_finished`

Common envelope:
```jsonc
{ "event_id":"evt-000123", "type":"context_transformed",
  "ts_ns":1734567426123456789, "turn":4,
  "span_id":"0a1b…", "parent_event_id":"evt-000118",
  "payload": { … } }
```

Per-type payload contracts. `pii_policy` is repeated where the payload contains raw text.

- **`run_started`**: `task_id, user_input{redacted,hash,token_estimate}, recipe{name,commit}, environment, harness_config{max_tokens,temperature,reasoning_effort}, pii_policy`
- **`context_discovered`**: `source, count, candidate_tokens, segment_ids[]` (refs to `ContextSegment`)
- **`context_transformed`**: `segment_id, source_before, source_after, applied_transforms[], before_hash, after_hash, pii_policy` — emits one per actual transformation
- **`model_requested`** (the briefing §FlowProbe `final_prompt_manifest`): `request_id, model_requested, operation, messages_count, tools_count, segments[], system_prompt_hash, included_tokens, excluded_tokens, cacheable_tokens, estimated_cost_usd, otel_attrs, pii_policy` — `otel_attrs` carries the OTel `gen_ai.*` subset actually sent to provider
- **`model_completed`**: `request_id, response_id, model_actual, finish_reason, usage{input_tokens, output_tokens, cached_read_tokens, cached_write_tokens, reasoning_tokens}, latency_ms, cost_usd, otel_attrs, compaction_marker{compacted, kind=vendor-opaque|client-summary, vendor_item_hash}` — `compaction_marker` present iff `gen_ai.conversation.compacted`
- **`tool_planned`**: `tool_call_id, tool_name, arguments_redacted{hash,arg_keys,size_bytes}, parent_request_id, risk_class, approval_required, policy_decision` — `risk_class ∈ {read, write, send, purchase, delete, execute, network_egress}`
- **`tool_started`**: `tool_call_id, started_at_ns`
- **`tool_completed`**: `tool_call_id, status ∈ {ok, error, timeout, denied}, result_redacted{hash,size_bytes,truncated}, latency_ms, effect_summary` — `effect_summary` is a short symbolic string, never raw content
- **`state_changed`**: `key, before_hash, after_hash, reason, scope ∈ {session, working_dir, repo, global}` — emits on tool spec edits and other harness-state changes (not LLM errors)
- **`memory_read`**: `memory_id, kind ∈ {user_preference, project_fact, decision, experience, inference}, query_redacted, result_segment_ids[], cache_hit, pii_policy`
- **`memory_written`**: `memory_id, kind, content_redacted, source_turn, confidence, allowed_scope[], valid_until, supersedes, pii_policy`
- **`action_committed`** (feeds sibling project 03 effect ledger): `action_id, kind ∈ {external_send, file_write, shell_exec, git_commit, git_push, db_write, deployment, purchase, permission_change, sub_agent_spawn, external_api_call}, target_redacted, effect, reversible, idempotency_key, precondition_hash, postcondition_hash, approval{verdict, approver, at_ns, rule}, harness_confirmation`
- **`action_recovered`**: `action_id, recovery_kind ∈ {retry, resume, rollback, compensate, abandon}, outcome ∈ {success, failed, partial}, recovered_effect_summary`
- **`run_finished`**: `status ∈ {success, error, timeout, aborted}, summary_redacted, total_usage, total_cost_usd, exit_reason`

## §5 OpenInference + OpenTelemetry GenAI mapping

Two standards are mapped: OpenInference (`llm.*`, `tool.*`, `retrieval.*` — used by Phoenix/Langfuse/Agenta) and OpenTelemetry GenAI semconv (`gen_ai.*`). Per `flow-optimization-landscape.md` §4.6: "OpenTelemetry GenAI 규격조차 2026년 현재 별도 저장소로 이동 중이고 저장소의 Schema URL이 TODO인 상태". The canonical schema is OTel-attribute-shaped but stable; an OTel exporter MAY rewrite to `gen_ai.*` at export time.

| FlowProbe field | OpenInference | OTel GenAI | Notes |
|---|---|---|---|
| `session_id` | `session.id` | `gen_ai.conversation.id` | OTel: only set when harness already provides one ([source](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/openai.md)) |
| `recipe.commit` | `metadata` | `metadata` | Not yet in OTel semconv |
| `model_requested.payload.model_requested` | `llm.request.model_name` | `gen_ai.request.model` | |
| `model_completed.model_actual` | `llm.response.model_name` | `gen_ai.response.model` | May differ from requested |
| `model_completed.finish_reason` | `llm.output_messages.0.message.finish_reason` | `gen_ai.response.finish_reasons` | |
| `model_completed.usage.input_tokens` | `llm.token_count.prompt` | `gen_ai.usage.input_tokens` | |
| `model_completed.usage.output_tokens` | `llm.token_count.completion` | `gen_ai.usage.output_tokens` | |
| `model_completed.usage.cached_read_tokens` | `llm.token_count.prompt_details.cache_read` | `gen_ai.usage.cache_read.input_tokens` | OpenAI `cached_tokens`, Anthropic `cache_read_input_tokens` |
| `model_completed.usage.cached_write_tokens` | `llm.token_count.prompt_details.cache_write` | `gen_ai.usage.cache_write.input_tokens` | Anthropic-only |
| `model_completed.usage.reasoning_tokens` | `llm.token_count.completion_details.reasoning` | `gen_ai.usage.reasoning.output_tokens` | |
| `model_completed.compaction_marker.compacted` | `metadata.flowprobe.compacted` | `gen_ai.conversation.compacted` | OTel: only `true` when reliably known |
| `model_requested.system_prompt_hash` | `metadata.flowprobe.system_prompt_hash` | `gen_ai.system_instructions` (opt-in, hash only) | OTel warns this attr MAY carry PII |
| `tool_*` events | `openinference.span.kind=TOOL`, `tool.name`, `tool.id` | `gen_ai.operation.name=execute_tool` | Tool schema → `llm.tools.<i>.tool.json_schema` or `gen_ai.tool.definitions` |
| `context_discovered` | `openinference.span.kind=RETRIEVER`, `retrieval.documents` | `gen_ai.operation.name=retrieval` | |
| `context_transformed` | `openinference.span.kind=CHAIN` | n/a (not in OTel yet) | Compression pipeline is CHAIN, not LLM |
| `memory_read` | `openinference.span.kind=RETRIEVER` | `gen_ai.operation.name=search_memory` | |
| `memory_written` | `openinference.span.kind=CHAIN` | `gen_ai.operation.name=upsert_memory` | |
| `action_committed` / `action_recovered` | `openinference.span.kind=AGENT` | n/a (effect ledger is FlowProbe-specific) | Sibling project 03 owns schema |
| `run_started` | `openinference.span.kind=CHAIN` (root) | `gen_ai.conversation.id` | |
| `state_changed` | `openinference.span.kind=CHAIN` | n/a | |

OTel attribute registry is at [`open-telemetry/semantic-conventions-genai/docs/gen-ai/`](https://github.com/open-telemetry/semantic-conventions-genai/tree/main/docs/gen-ai); most attrs are `Development` status as of 2026-08-26.

## §6 Cross-harness fields and reconciliation

| Field | Pi shape | Hermes shape | Canonical rule |
|---|---|---|---|
| `role_and_priority.tier` | adapter-derived from filename depth (no native hierarchy) | native `stable / context / volatile` (3 tiers) | Mapping table in §3; Pi marks only AGENTS.md-derived segments |
| `source = agents_md` | `"agents_md"` | `"agents_md"` (Hermes also discovers AGENTS, Pi has `AGENTS.override.md` priority) | Same enum; Pi-specific override goes into `provenance.harness_path` |
| `source = sub_agent_result` | never emitted (Pi has no native sub-agent) | emitted with `parent_event_id` → delegation `tool_planned` | Allowed for both; Pi adapter simply never emits |
| `cache.breakpoint_after` | `true` only for explicitly-stable segments | `true` for last segment of each `stable/context/volatile` layer | Pi conservatively marks only AGENTS.md-derived |
| `cache.provider_cache_key` | absent (Pi does not surface keys) | `anthropic:cache_xxx` (Hermes wraps upstream) | Optional; absent iff unknown |
| `transforms[].kind = opaque_compaction` | rarely (Pi compresses client-side) | common (Hermes supports server-side compaction) | `opaque: true` is the discriminator |
| `action_committed.harness_confirmation` | `tool_call_id` from Pi's `tool.execute` | `mcp_request_id` or vendor message id | Both reduce to `{ kind: "vendor_id", value: "..." }` |
| `events` ordering | `(ts_ns, event_id)` | identical | Same |

Pi emits `openinference.span.kind = CHAIN` for `transformContext` and `TOOL` for tool execution; Hermes emits `CHAIN` for stable-prompt assembly and `RETRIEVER` for `select_context()`. Adapter normalises to `Event.type`; OpenInference span kind is preserved inside `SpanRef.kind` for downstream exporters.

## §7 Edge cases

**Opaque vendor compaction** — `transforms[].kind = "opaque_compaction"`, `opaque: true`, `after_hash = sha256(opaque_blob)`. `model_requested` lists the segment; `model_completed.compaction_marker.kind = "vendor-opaque"`. `cache.hit = "write"` for the segment that triggered the write; `hit = "hit"` for sessions where the same opaque id is reused. Replay never tries to invert `opaque: true` segments.

**Sub-agent result** — `source = "sub_agent_result"`, `provenance.uri = "subagent://<id>/<step>"`, `parent_event_id` → delegation `tool_planned`. The sub-agent's own segments nest under a separate `trajectory` entry sharing parent `session_id` and adding `parent_session_id`.

**Tool spec change mid-session** — adapter emits `state_changed` (`key = "tool_schema/<tool_name>"`, `before/after_hash` of canonicalised JSON Schema) plus a `context_transformed` with `kind = "tool_discover"`. If the rename coincides with a `model_requested`, prior segments keep `breakpoint_after = true` and the new tool schema lives in a `cacheable_tokens` increment — the diff is what tells replay "cache break was a schema edit, not a memory change".

**Memory read returning partial content** — `memory_read.result_segment_ids` lists exactly the inserted segments; candidates not selected emit as separate `context_discovered` events with `effect.included = false, excluded_reason = "memory.top_k_filter" | "memory.budget"`. `cache.cache_hit = false` means the candidate set was a fresh retrieval, not that the memory store was unreachable.

**Provider refusal / error** — `model_completed.finish_reason = "error"` with `usage.input_tokens` still recorded. No `state_changed` is emitted (no harness state changed). `run_finished.status = "error"` only if the harness aborts.

**Streaming responses** — v1 emits a single `model_completed` at end of stream with accumulated `usage`; intermediate delta token counts are not separate events. `model_streaming_chunk` is intentionally omitted to keep the 14-event contract stable.

**Multiple parallel tool calls in one turn** — one `tool_planned` per call (identical `parent_request_id`); matching `tool_started` / `tool_completed` by `tool_call_id`; ordering by `ts_ns` matches the LLM output.

## §8 Privacy rules

`README.md` §기록 원칙 forbids recording API keys, tokens, passwords, customer raw text. The schema attaches `pii_policy` to every field that can carry raw content. Four values, strictest to loosest:

- **`local-only`** — raw bytes stay on local disk; never exported (no remote exporter, no signed envelope).
- **`hash-only`** — only the `sha256` hash may be exported; raw bytes stay local.
- **`aggregate-only`** — only counters, histograms, sums, min/max may be exported; per-segment raw values + identities stay local.
- **`unrestricted`** — may be exported in full. Reserved for structurally non-sensitive fields (model names, role names, finish reasons, time deltas).

Default rule: `secret` / `regulated` → `local-only`; `personal` → `hash-only`; `org_internal` → `aggregate-only`; `public` → `unrestricted`. Segments may override via `pii_policy` field.

| Field group | Default | Justification |
|---|---|---|
| `transforms[].before/after_hash` | `hash-only` | Hashes leak no content; allow export for replay diff |
| `cache.segment_hash` | `unrestricted` | Already a hash |
| `budget.*` | `aggregate-only` | Token counts alone can re-identify rare prompts |
| `provenance.uri` | `unrestricted` (path-only) / `hash-only` (with query) | Pi/Hermes store paths, not queries |
| `role_and_priority.*` | `unrestricted` | Tier + trust carry no PII |
| `model_requested.user_input` | `local-only` | Raw user text never leaves local |
| `model_requested.messages[*].content` | `local-only` | Counts and hashes only |
| `model_requested.tools[*].json_schema` | `aggregate-only` | 36.9% of 2,344 tool specs leak through free-text `description` ([PrivateNLP 2026](https://aclanthology.org/2026.privatenlp-main.1/)) |
| `model_completed.usage.*` | `unrestricted` | Numeric, non-identifying |
| `tool_planned.arguments_redacted` | `hash-only` | Arg keys may include paths; values never exported |
| `tool_completed.result_redacted` | `hash-only` | Same |
| `memory_read.query_redacted` | `local-only` | Query text reveals intent |
| `memory_written.content_redacted` | `local-only` | Memory is the most PII-heavy store |
| `action_committed.target_redacted` | `hash-only` | Endpoints can leak org structure |
| `run_started.user_input` | `local-only` | Same as `model_requested` |

Exporter MUST drop or hash-encode any field whose `pii_policy ≠ unrestricted`. Schema does not enforce at parse time; runtime enforcement is the exporter's responsibility (sibling project 02 will own signed envelope).

## §9 Example manifest snippets (same task, Pi vs Hermes)

Both process *"Add a `flowProbeVersion` field to the README."* with model `claude-haiku-4-5`, 4096 max tokens. Abbreviated — only divergent fields shown in full.

**Pi adapter (TypeScript)**
```jsonc
{
  "schema":"flowprobe.manifest/v1",
  "session_id":"01HZX3R7K0Q3F4W2M8YJBDX5PE",
  "harness":"pi","harness_version":"0.42.1",
  "recipe":{"name":"pi-coding-agent","commit":"a1f955e9f47fd3379b44f4aace65ab916c80519a",
            "source":"https://github.com/earendil-works/pi/tree/a1f955e9f47fd3379b44f4aace65ab916c80519a"},
  "started_at":"2026-08-26T01:23:45.678Z","flow_probe_version":"0.1.0",
  "events":[
    {"event_id":"evt-001","type":"run_started","ts_ns":1734567425678000000,"turn":0,
     "payload":{"task_id":"task-0001",
                "user_input":{"redacted":true,"hash":"sha256:aa01…","token_estimate":18},
                "recipe":{"name":"pi-coding-agent","commit":"a1f955e9f47fd3379b44f4aace65ab916c80519a"},
                "environment":{"model":"claude-haiku-4-5","provider":"anthropic","cwd_redacted":true},
                "harness_config":{"max_tokens":4096,"temperature":0.2,"reasoning_effort":"low"},
                "pii_policy":"local-only"}},
    {"event_id":"evt-002","type":"context_discovered","ts_ns":1734567425800000000,"turn":1,
     "payload":{"source":"agents_md","count":1,"candidate_tokens":412,"segment_ids":["seg-0001"]}},
    {"event_id":"evt-003","type":"context_discovered","ts_ns":1734567425801000000,"turn":1,
     "payload":{"source":"user","count":1,"candidate_tokens":18,"segment_ids":["seg-0002"]}},
    {"event_id":"evt-004","type":"model_requested","ts_ns":1734567425810000000,"turn":1,
     "payload":{"request_id":"req-9c1f","model_requested":"claude-haiku-4-5","operation":"chat",
                "messages_count":2,"tools_count":0,"segments":["seg-0001","seg-0002"],
                "system_prompt_hash":"sha256:00fa…","included_tokens":430,"excluded_tokens":0,
                "cacheable_tokens":412,"estimated_cost_usd":0.00043,"pii_policy":"aggregate-only"}},
    {"event_id":"evt-005","type":"model_completed","ts_ns":1734567425980000000,"turn":1,
     "payload":{"request_id":"req-9c1f","response_id":"msg_01HZX…","model_actual":"claude-haiku-4-5",
                "finish_reason":"end_turn",
                "usage":{"input_tokens":430,"output_tokens":62,"cached_read_tokens":412,"cached_write_tokens":18,"reasoning_tokens":0},
                "latency_ms":170,"cost_usd":0.00041}},
    {"event_id":"evt-006","type":"run_finished","ts_ns":1734567425990000000,"turn":0,
     "payload":{"status":"success",
                "summary_redacted":{"hash":"sha256:ff00…","tokens":18},
                "total_usage":{"input_tokens":430,"output_tokens":62,"cached_read_tokens":412,"cached_write_tokens":18,"tool_calls":0,"sub_agent_calls":0},
                "total_cost_usd":0.00041,"exit_reason":"task_complete"}}
  ]
}
```

**Hermes adapter (Python) — same task, divergences**
```jsonc
{
  "schema":"flowprobe.manifest/v1",
  "session_id":"01HZX3R9C5T8H2N4V6XQZPKMJW",
  "harness":"hermes","harness_version":"0.7.2",
  "recipe":{"name":"hermes-agent","commit":"530028c213ae9eed5d7f1a826451e0edf24a11d2",
            "source":"https://github.com/NousResearch/hermes-agent/tree/530028c213ae9eed5d7f1a826451e0edf24a11d2"},
  "started_at":"2026-08-26T01:23:45.681Z","flow_probe_version":"0.1.0",
  "events":[
    {"event_id":"evt-001","type":"run_started","ts_ns":1734567425681000000,"turn":0,
     "payload":{"task_id":"task-0001",
                "user_input":{"redacted":true,"hash":"sha256:aa01…","token_estimate":18},
                "recipe":{"name":"hermes-agent","commit":"530028c213ae9eed5d7f1a826451e0edf24a11d2"},
                "environment":{"model":"claude-haiku-4-5","provider":"anthropic","cwd_redacted":true,"profile":"coding"},
                "harness_config":{"max_tokens":4096,"temperature":0.2,"reasoning_effort":"low"},
                "pii_policy":"local-only"}},
    {"event_id":"evt-002","type":"context_discovered","ts_ns":1734567425900000000,"turn":1,
     "payload":{"source":"agents_md","count":2,"candidate_tokens":780,"segment_ids":["seg-0001","seg-0002"]}},
    {"event_id":"evt-003","type":"context_discovered","ts_ns":1734567425901000000,"turn":1,
     "payload":{"source":"user","count":1,"candidate_tokens":18,"segment_ids":["seg-0003"]}},
    {"event_id":"evt-004","type":"context_transformed","ts_ns":1734567425910000000,"turn":1,
     "payload":{"segment_id":"seg-0001","source_before":"agents_md","source_after":"agents_md",
                "applied_transforms":[{"kind":"passthrough","before_hash":"sha256:9b2f…","after_hash":"sha256:9b2f…","before_tokens":412,"after_tokens":412,"reason":"stable_layer.passthrough","opaque":false}],
                "before_hash":"sha256:9b2f…","after_hash":"sha256:9b2f…","pii_policy":"hash-only"}},
    {"event_id":"evt-005","type":"model_requested","ts_ns":1734567425920000000,"turn":1,
     "payload":{"request_id":"req-9c1f","model_requested":"claude-haiku-4-5","operation":"chat",
                "messages_count":3,"tools_count":0,"segments":["seg-0001","seg-0002","seg-0003"],
                "system_prompt_hash":"sha256:11bb…","included_tokens":798,"excluded_tokens":0,
                "cacheable_tokens":780,"estimated_cost_usd":0.00078,"pii_policy":"aggregate-only"}},
    {"event_id":"evt-006","type":"model_completed","ts_ns":1734567426140000000,"turn":1,
     "payload":{"request_id":"req-9c1f","response_id":"msg_01HZX…","model_actual":"claude-haiku-4-5",
                "finish_reason":"end_turn",
                "usage":{"input_tokens":798,"output_tokens":61,"cached_read_tokens":780,"cached_write_tokens":18,"reasoning_tokens":0},
                "latency_ms":217,"cost_usd":0.00076}},
    {"event_id":"evt-007","type":"run_finished","ts_ns":1734567426150000000,"turn":0,
     "payload":{"status":"success",
                "summary_redacted":{"hash":"sha256:ff01…","tokens":18},
                "total_usage":{"input_tokens":798,"output_tokens":61,"cached_read_tokens":780,"cached_write_tokens":18,"tool_calls":0,"sub_agent_calls":0},
                "total_cost_usd":0.00076,"exit_reason":"task_complete"}}
  ]
}
```

Observable divergences matching §6: `recipe.commit` differs (`a1f955e9…` vs `530028c2…`); Hermes emits an explicit `context_transformed` (`passthrough`) per `stable` segment while Pi emits only on actual transformation; Hermes `cacheable_tokens` includes both `stable` AGENTS.md layers, Pi emits a single AGENTS.md layer; latency/cost differ because Hermes traverses more code paths. Schema makes divergences explicit and per-field, so cross-harness comparison is a numeric comparison rather than a structural diff.

## §10 Authoritative sources

- Briefing §프로젝트 1 + §공통 연구 방식: `../../research/2026-08-23-last-briefing.md`
- Parent strategy: `../../PROJECT_STRATEGY.md`, `../../README.md`
- Baseline commits: `../../research/pi-hermes-baseline.md`
- Landscape §3.1 P0 + §4.6 OTel status: `../../research/flow-optimization-landscape.md`
- Pi hook surface: <https://github.com/earendil-works/pi/blob/a1f955e9f47fd3379b44f4aace65ab916c80519a/packages/agent/src/agent-loop.ts>
- Hermes hook surface: <https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/agent/context_engine.py>
- Hermes prompt layers: <https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/agent/system_prompt.py>
- OpenInference spec: <https://arize-ai.github.io/openinference/spec/>
- OpenInference semantic conventions: <https://arize-ai.github.io/openinference/spec/semantic_conventions.html>
- OpenTelemetry GenAI repository: <https://github.com/open-telemetry/semantic-conventions-genai>
- OpenTelemetry GenAI OpenAI client semconv: <https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/openai.md>
- OpenTelemetry GenAI moved notice: <https://opentelemetry.io/docs/specs/semconv/gen-ai/>
- OpenAI compaction (opaque items): <https://developers.openai.com/api/docs/guides/compaction>
- Anthropic context management: <https://platform.claude.com/docs/en/agents-and-tools/tool-use/manage-tool-context>
- PrivateNLP 2026 tool schema disclosure: <https://aclanthology.org/2026.privatenlp-main.1/>
