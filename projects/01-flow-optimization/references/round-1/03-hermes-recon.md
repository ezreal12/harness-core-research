# Hermes Recon — read-only adapter hook points

- Author: sub-agent `hermes-recon`
- Project: `01-flow-optimization` (round 1, option A)
- Pinned Hermes commit: [`530028c213ae9eed5d7f1a826451e0edf24a11d2`](https://github.com/NousResearch/hermes-agent/tree/530028c213ae9eed5d7f1a826451e0edf24a11d2)
- Date: 2026-08-26  ·  Companion: [`01-manifest-schema-v1.md`](./01-manifest-schema-v1.md) (14-event envelope)

All paths/lines are from the pinned commit. Snippets are verbatim from
`raw.githubusercontent.com` (4 fetches; first attempt returned HTTP 429, succeeded
after `Start-Sleep`).

## §1 Repository structure (relevant files)

| File | Role |
|---|---|
| `agent/conversation_loop.py` | Per-turn orchestrator (`run_conversation`, 8418 lines). Request build, provider call, tool dispatch, post-tool compaction, handoff to `finalize_turn`. **Spine of the adapter.** |
| `agent/turn_context.py` | Per-turn prologue (`build_turn_context`, ~1480 lines). Session-row create, idle + preflight compression, `pre_llm_call` plugin hook, memory prefetch, user-message injection. |
| `agent/turn_finalizer.py` | Post-loop seam (`finalize_turn`): `post_llm_call`, `on_turn_complete`, persistence. |
| `agent/context_engine.py` | Abstract `ContextEngine` defining `select_context`/`should_compress`/`compress`/`update_from_response`/`on_turn_complete`/`prune_tool_results_only`. Built-in `ContextCompressor` lives in `agent/context_compressor.py` (not read this round). |
| `agent/system_prompt.py` | Three-tier system-prompt assembly. Cached verbatim per session on `agent._cached_system_prompt`. |
| `agent/prompt_caching.py` | Cache-breakpoint decorator (`build_prompt_cache_plan`). Splits system into `[static, volatile]` when `_use_prompt_caching` is on. |
| `agent/prompt_cache_boundary.py` | Builder-declared skill scaffold boundaries. |
| `model_tools.py` | Tool registry façade. `get_tool_definitions` runs the tool-search bridge; `handle_function_call` is the canonical site of `pre_tool_call`/`post_tool_call`/`transform_tool_result` hooks. |
| `tools/tool_search.py` | Progressive-disclosure bridge (`tool_search`/`tool_describe`/`tool_call`). |

## §2 Conversation loop call path

Entry: `run_conversation()` at `agent/conversation_loop.py:1766`. Setup
delegated to `build_turn_context()` (`agent/turn_context.py:431`); loop body
`conversation_loop.py:1900-8390`; finalization `finalize_turn()`
(`turn_finalizer.py:120`). Per-turn path:

1. **Prologue** (`turn_context.py:431-1320`): `restore_or_build_system_prompt`
   (`conversation_loop.py:809`), idle + token-threshold preflight compression
   (`turn_context.py:795`, `874`), `pre_llm_call` plugin hook (`:1248`),
   memory prefetch.
2. **Per API call**: structural clone of `messages`
   (`conversation_loop.py:2164`), `compose_user_api_content` for ephemeral
   user-message injections (`turn_context.py:54`),
   `_apply_context_engine_selection` (`:2395`), sanitizers
   (`:2407-2437`), `build_prompt_cache_plan` (`:2467`),
   `agent._build_api_kwargs` (`:2890`), `apply_llm_request_middleware`
   (`:2926`), `invoke_hook("pre_api_request")` (`:2981`),
   `run_llm_execution_middleware` (`:3139`) → `relay_llm.execute` →
   provider client; on return: `invoke_hook("post_api_request")` (`:6674`),
   `context_compressor.update_from_response` (`:4101`).
3. **On `tool_calls`**: `agent._execute_tool_calls` (`:7333`) →
   `handle_function_call` (`model_tools.py:1192`) with
   `pre_tool_call`/`post_tool_call`/`transform_tool_result` hooks; post-tool
   compaction (`:7399-7493`).
4. **After loop**: `finalize_turn` (`turn_finalizer.py:120`): `post_llm_call`
   (`:622`), `_notify_context_engine_turn_complete` (`:649` →
   `conversation_loop.py:1715`), persistence, result dict.

Canonical provider-payload site (`conversation_loop.py:3139`):

```python
3139:                    response = run_llm_execution_middleware(
3140:                        api_kwargs, _perform_api_call,
3142:                        original_request=_original_api_kwargs,
3149:                        provider=agent.provider,
3153:                        middleware_trace=list(_llm_middleware_trace))
```

## §3 `ContextEngine.select_context()`

Optional per-turn hook at `agent/context_engine.py:215`. Two orthogonal
verbs (docstring `:223-241`): `compress()` shrinks; `select_context()`
*replaces* the request list. Built-in `ContextCompressor` returns `None`,
so default behaviour is byte-identical. Wire site
(`conversation_loop.py:1630-1712`) is `_apply_context_engine_selection`;
call site `:2395-2401`:

```python
1682:        selected = engine.select_context(
1683:            api_messages,
1684:            conversation_messages=_conv_copy,
1685:            incoming_message=_incoming_copy,
1686:            budget_tokens=getattr(engine, "context_length", 0) or 0,
1687:        )
…
2395:        api_messages = _apply_context_engine_selection(
2396:            agent, api_messages, messages, _sel_incoming, logger=request_logger)
```

**Fail-open** on any exception/empty/invalid return; **request-only** —
engine gets a structural clone (`_clone_message_for_send` at
`:1258`) and may *replace* (never mutate) the request list; **per-call** —
re-runs on every retry. Runs *before* prompt-cache decoration and *before*
every request sanitizer (`:253-266`).

## §4 System-prompt tiers (stable / context / volatile)

Built once per session, cached on `agent._cached_system_prompt`. Contract
documented at `system_prompt.py:1-24`: "Hermes never re-renders parts of
this string mid-session." Three tiers returned by
`build_system_prompt_parts` (`:340`) and joined at `:918`:

| Tier | Source | Examples | Stability |
|---|---|---|---|
| `stable` | `:374-770` | SOUL.md, tool guidance, tool-use enforcement, env hints, coding posture, profile hint, platform hint | Stable for AIAgent lifetime |
| `context` | `:772-801` | `system_message`, `coding_workspace_parts` (git snapshot), AGENTS.md/.cursorrules/… | Mostly session-stable |
| `volatile` | `:803-894` | Skills index, MEMORY.md, USER profile, external memory block, plugin sections, `Conversation started: <date>` | Skills index changes mid-session; date line daily |

Byte-stability guarantees in code: **date-only** timestamp
(`:847-862`); **skills index at front of volatile** (`:805-818`) so
unchanged index stays in the reused prefix on longest-prefix backends;
**cache rebuild on restore** via `reconstruct_static_prefix` (`:944`,
guarded by `stored.startswith(static)`); **plugin sections frozen** via
`_frozen_plugin_prompt_sections` (`:190`, recovered from stored bytes on
resume).

`prompt_caching.py:build_prompt_cache_plan` (`:2467`) splits system into
cache-marked blocks only when `agent._use_prompt_caching` is on
(Anthropic-style). For implicit longest-prefix backends (OpenAI/DeepSeek/
Kimi/OpenRouter), tier ordering is what matters.

## §5 Tool-search bridge

`get_tool_definitions` (`model_tools.py:323`) runs the progressive-disclosure
assembly at session start / tool-refresh time. Activates at `:617-650`
whenever any MCP or plugin (non-core) tool exists — schemas always defer,
the threshold now only controls the listing budget (`tool_search.py:288-308`).
Three bridge names at `:60-64`:

```python
60: TOOL_SEARCH_NAME   = "tool_search"
61: TOOL_DESCRIBE_NAME = "tool_describe"
62: TOOL_CALL_NAME     = "tool_call"
```

Dispatch in `handle_function_call` (`:1261-1347`): `tool_search`/
`tool_describe` are pure catalog reads handled inline; **`tool_call` is
unwrapped to the underlying tool before pre/post-hook dispatch** (`:1303-1347`)
so hooks see the *real* tool name. Adapter should record the original
`tool_call` invocation alongside the resolved real name in `tool_planned`
to recover the bridge path.

## §6 Compaction / auto-compaction

Three entry points, all funnelling through `agent.context_compressor.compress`:

1. **Idle-triggered** (`turn_context.py:795-872`) — fires after a configured
   idle gap (`compression_idle_compact_after_seconds`).
2. **Token-threshold preflight** (`turn_context.py:874-1230`,
   `conversation_loop.py:2577-2720`) — before each provider request when
   rough estimate > `compressor.threshold_tokens` (default 75% of
   `context_length`, `context_engine.py:121`). Gate chain: defer on noisy
   rough → skip on cooldown → `should_compress()`.
3. **Post-tool loop compaction** (`conversation_loop.py:7399-7493`) — after
   a successful tool round, uses provider-reported `last_prompt_tokens`.

Engine API (`context_engine.py:134-211`): `update_from_response(usage)` (134),
`should_compress(prompt_tokens)` (146), `should_compress_preflight(messages)`
(332), `compress(messages, …)` (163), `prune_tool_results_only(messages, current_tokens)`
(194). `usage` carries legacy `prompt/completion/total` plus canonical
`input_tokens`/`output_tokens`/`cache_read_tokens`/`cache_write_tokens`/
`reasoning_tokens`.

## §7 Provider serialization boundary

1. **API-shape build** (`conversation_loop.py:2164-2298`): structural clone,
   pop `api_content`/`display_kind`/etc., inject prefill, copy reasoning,
   sanitize tool-call args.
2. **Sanitizers** (`conversation_loop.py:2407-2437`):
   `_sanitize_api_messages`, `_drop_thinking_only_and_merge_users`,
   whitespace norm, `_canonicalize_api_tool_calls`,
   `_sanitize_messages_surrogates`.
3. **Cache decoration** (`conversation_loop.py:2467-2486`):
   `build_prompt_cache_plan` splits system into `[static, volatile]`.
4. **Final kwargs** (`conversation_loop.py:2890-2895`):
   `agent._build_api_kwargs(api_messages, tools_for_api)`.
5. **Middleware + hook** (`conversation_loop.py:2926, 2981`):
   `apply_llm_request_middleware` then `invoke_hook("pre_api_request")`.
6. **Call** (`conversation_loop.py:3139`): `run_llm_execution_middleware`
   → `_perform_api_call` → `relay_llm.execute` → provider client.

Codex Responses and Anthropic Messages APIs are special-cased
(`conversation_loop.py:2909, 3094`). **`pre_api_request` is the canonical
provider-payload observation site**; the Langfuse plugin consumes it
(comment at `:2962-2971`). Hook payload includes sanitised `request`
body, raw passthroughs for legacy consumers (`request_messages`,
`conversation_history`), `system_prompt`, `message_count`, `tool_count`,
`approx_input_tokens`, `middleware_trace`.

## §8 Prompt snapshot persistence

The full rendered system prompt is persisted verbatim in
`agent._cached_system_prompt` and never re-rendered mid-session:
**build once** at `system_prompt.py:903-929`; **invalidate only on
compression** via `invalidate_system_prompt` (`system_prompt.py:932-941`,
which also reloads `agent._memory_store` from disk); **static-tier
split** at `:918` (`_cached_system_prompt_static = parts["stable"]`,
consumed by `prompt_caching.build_prompt_cache_plan`); **resume from
stored prompt** via `restore_plugin_prompt_sections` (`system_prompt.py:262-264`)
and `reconstruct_static_prefix` (`:944-995`, guarded by
`stored.startswith(static)`); **plugin section byte-recovery** at `:217-259`
parses `## Plugin Context: <id>\n<!-- hermes-plugin-section-chars:N -->\n\n`
frames from persisted bytes — never re-runs plugin code on resume.

**Adapter must treat the stored system prompt as immutable and emit a
`system_prompt_hash` in `model_requested`, never the raw bytes** (per
`01-manifest-schema-v1.md` §4 event 4).

## §9 Recommended adapter hook points

| Hook | File:line / signature | Event | Manifest fields |
|---|---|---|---|
| run_started | `conversation_loop.py:1766` — entry of `run_conversation`. Emit **before** `build_turn_context` at `:1843`. | `run_started` | `session_id`, `harness`, `recipe`, `environment`, `started_at` |
| context_discovered | `turn_context.py:743-801` (`_cached_system_prompt is None` → `restore_or_build_system_prompt` → `build_system_prompt_parts`); also `:660-672` (todo hydration), `:1244-1296` (`pre_llm_call` + memory prefetch). | `context_discovered` | `segments[]` with `source="AGENTS.md"\|"USER.md"\|"MEMORY.md"\|"skills_index"\|...`, `role_and_priority`, `budget`, `provenance`. **Hash the tier; never raw bytes.** |
| ctx-xform (engine) | `conversation_loop.py:2395-2401` — wrap (read-only) around `_apply_context_engine_selection`. | `context_transformed` | `transform.kind="engine_select_context"`, `before_hash`, `after_hash`, `engine.name` |
| ctx-xform (sanitize/cache) | `conversation_loop.py:2407-2431` + `:2467-2486` (`build_prompt_cache_plan`). | `context_transformed` | `transform.kind="sanitize"\|"drop_thinking_only"\|"cache_marker_split"`, `cache.breakpoints[]` |
| model_requested | `conversation_loop.py:2981-3008` — `invoke_hook("pre_api_request")`, **after** `apply_llm_request_middleware` `:2926`, **before** `_perform_api_call` `:3139`. | `model_requested` | `model_requested`, `provider`, `api_mode`, `messages[]` segments with `transform.*`, `cache.breakpoint_after`, `tools[]`, `approx_input_tokens`. **Use sanitised `request` body** (not legacy raw passthrough; `:2971-2972`). |
| model_completed | `conversation_loop.py:6674-6708` — `invoke_hook("post_api_request")`. Carries `usage` (full canonical buckets), `finish_reason`, `api_duration`. | `model_completed` | `usage.*`, `finish_reason` |
| tool_planned | `conversation_loop.py:6916-7147` (after validation/dedup, before `_execute_tool_calls`). Bridge calls return before dispatch — treat as `tool_planned`. | `tool_planned` | `tool_name` (real, post-bridge-unwrap), `tool_call_id`, `args_hash`, `bridge` |
| tool_started | `model_tools.py:1384-1419` — wrap `_dispatch_pre_tool_call_hooks` `:1388`, **after** block-message check. | `tool_started` | `tool_name`, `args_hash`, `modified_args_hash`, `status` |
| tool_completed | `model_tools.py:1136-1189` — `_emit_post_tool_call_hook`, single canonical site (called from `:1247, 1347, 1404, 1428, 1447, 1536, 1597`). | `tool_completed` | `result_hash`, `duration_ms`, `status`, `error_type`, `error_message_hash` |
| state_changed | `prompt_caching.build_prompt_cache_plan` (cache markers); `context_engine.py:194-211` (`prune_tool_results_only`); `:332-347` (preflight defer). | `state_changed` | `key`, `before_hash`, `after_hash`, `reason` |
| memory_read | `turn_context.py:1244-1296` (`pre_llm_call` carries `conversation_history`); built-in: `agent.memory_manager.build_memory_context_block` (imported `:43`, called `:79`). | `memory_read` | `store`, `key`, `result_hash`, `reason` |
| memory_written | **Not directly read this round.** Candidates: `agent.memory_manager` write side; `system_prompt.py:832-838` (external memory block rebuild); per-tool `memory` results. | `memory_written` | `store`, `key`, `value_hash`, `reason`, `origin` |
| action_committed | `conversation_loop.py:7333` (`_execute_tool_calls`) — after `_flush_messages_to_session_db` succeeds `:7285` (sibling 03 will refine). | `action_committed` | `tool_name`, `tool_call_id`, `result_hash`, `persisted=true` |
| action_recovered | Distributed: `turn_context.py:464` (`recover_rotated_compression_session`); interrupt `conversation_loop.py:4331`; API failover `:2837`; Nous rate-limit fallback `:2843`. | `action_recovered` | `reason`, `before_state_hash`, `after_state_hash` |
| run_finished | `conversation_loop.py:8398` — wrap both `finalize_turn` and the `return` so abnormal exits (`:2848, 3402, 3437, …, 6904, 7311, 8398`) are observed. | `run_finished` | `ended_at`, `final_response_hash`, `completed`, `failed`, `turn_exit_reason` |

## §10 Hook points NOT recommended

- **Subclass `ContextEngine`** (swap `ContextCompressor`) — replaces rather
  than observes; round 1 is read-only.
- **Wrap `_compress_context(...)` inside the compressor** — cooldown/
  anti-thrash can short-circuit; observe at call sites
  (`conversation_loop.py:2655, 7443`) where the return value reveals
  whether the call actually changed.
- **Wrap `run_agent._invoke_tool`** — referenced only by a docstring
  (`model_tools.py:1374`); actual dispatch is `model_tools.handle_function_call`.
  Hook `_emit_post_tool_call_hook` + `pre_tool_call` to reach every bridge
  tool uniformly.
- **`prompt_caching._apply_cache_marker` / `_count_cache_markers`** —
  internals; `marker_count` is test-only (`prompt_caching.py:28-34`). Hook
  the cache-decoration outcome via `build_prompt_cache_plan`'s return at
  `conversation_loop.py:2485`.
- **`turn_context.compose_user_api_content`** (`:54`) — composed string
  loses *source* distinction. Emit `memory_read` at the prefetch site
  (`:1244-1296`) and `context_transformed` at the compose site instead.

## §11 Open questions / unknowns

1. **`PromptCachePlan.marker_count` is test-only** (`prompt_caching.py:28-34`).
   Emitting per-segment `cache.breakpoint_after` in `model_requested` without
   walking every message part on the per-request hot path needs either a
   non-lazy `enumerate_breakpoints()` added to `prompt_caching.py` (intrusive)
   or re-deriving from `cache_control` fields on `api_messages` (adds a
   message-list walk per request). **User judgment.**
2. **`memory_written` site**. Memory split between `agent.memory_manager`
   (MEMORY.md/USER.md writes), `agent._memory_store`, and
   `agent.memory_provider` (external). No single canonical "write happened"
   site confirmed — must the adapter observe built-in MEMORY.md only, or
   also external `memory_manager.build_system_prompt` at
   `system_prompt.py:832-838` and per-tool `memory` results? **User judgment.**
3. **`action_committed` boundary for sibling project 03**. Candidates:
   (a) in-memory `messages` post-execution, (b)
   `_flush_messages_to_session_db` return value, (c) first
   `tool_started`/`tool_completed` pair on a side-effecting tool. **User
   judgment**: canonical cross-harness boundary with Pi?
4. **Webfetch reliability**. 4 `raw.githubusercontent.com` fetches returned
   HTTP 429 on first attempt (rate limit); serialised retries with
   `Start-Sleep -Seconds 5-30` succeeded.
5. **Sub-agent / delegation boundaries**. `agent.delegation_context` and
   `agent.subagent_lifecycle` (referenced `model_tools.py:64-82`) not read
   this round — one `run_started` per session or per sub-agent invocation?
   **User judgment.**

---

## Final report

- **Top 3 hook points to attach first**:
  1. **`invoke_hook("pre_api_request", ...)` at
     `agent/conversation_loop.py:2981-3008`** paired with
     `post_api_request` at `:6674` — captures `model_requested` with the
     sanitised `request` body, `system_prompt`, wire `tools[]`,
     `middleware_trace`, `approx_input_tokens`, and `model_completed` with
     full canonical usage. ~80% of the manifest.
  2. **`_emit_post_tool_call_hook` at `agent/model_tools.py:1136-1189`**
     paired with pre-dispatch at `_dispatch_pre_tool_call_hooks` `:1388`
     — single canonical site for `tool_started`/`tool_completed`; reaches
     every bridge tool uniformly because `tool_call` is unwrapped before
     dispatch (`:1303-1347`).
  3. **`_apply_context_engine_selection` at
     `agent/conversation_loop.py:2395-2401`** — captures
     `context_transformed` (engine-replaced request list) and
     `state_changed` for the prompt-cache split at `:2467-2486`.
     Wrapping this line plus the two `invoke_hook` sites gives full
     coverage of the request-only / persisted-history distinction
     (the central cache contract at `context_engine.py:243-266`).

- **1 unknown that prevents confident attachment**:
  `PromptCachePlan.marker_count` is the only public-ish accessor for
  cache breakpoints and is documented as test-only (`prompt_caching.py:28-34`).
  Emitting per-segment `cache.breakpoint_after` in `model_requested`
  without a per-request message-list walk needs either a non-lazy helper
  added to `prompt_caching.py` (intrusive) or re-deriving from
  `cache_control` fields on `api_messages` (adds work). User judgment
  required.

- **Effort estimate** (read-only adapter emitting the 14-event format):
  **1.5–2 person-days** for one engineer familiar with the codebase.
  0.5 d — wrap the three hook sites (`pre_api_request` /
  `post_api_request` / `_emit_post_tool_call_hook`) plus
  `_apply_context_engine_selection`; wire each to a thin observer that
  emits JSON events to a local sink (no network). 0.25 d — run boundary
  (`run_started`/`run_finished`) around `run_conversation`; emit
  `memory_read` from `pre_llm_call` at `turn_context.py:1244-1296`; defer
  `memory_written`/`action_committed` to a follow-up. 0.25 d — hash/length
  utilities for the privacy invariant (only hashes, lengths, labels cross
  the adapter boundary per parent README §90일 0~30일). 0.25 d — local
  manifest v1 writer (one JSON file per session per
  `01-manifest-schema-v1.md` §2). 0.25 d — byte-stable replay smoke test
  (synthetic 1-tool-call scenario, verify manifest deterministic across
  two runs per `04-first-task-suite.md` §5.1). 0.25 d — buffer for the
  breakpoint accessor decision (§11 Q1) and one cross-harness parity
  check against `02-pi-recon.md`. **Total: ~10–16 hours (≈2 calendar
  days with review).**
