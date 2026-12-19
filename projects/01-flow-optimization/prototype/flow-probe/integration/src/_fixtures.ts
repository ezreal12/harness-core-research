/*
 * _fixtures.ts — programmatic recipe / harness manifests.
 *
 * The round-1 task suite (04-first-task-suite.md §3 SB-1 + §2 RW-1) is
 * meant to be loaded from `recipes/*.jsonl`. Until those fixtures exist
 * on disk, the integration tests build them in-memory with the same
 * shape: one manifest per harness, all schema-conformant, all event
 * lines canonical-JSON.
 *
 * Pi fixture
 *   - mirrors the real adapter output: 7 events (run_started, two
 *     context_discovered buckets, model_requested, tool_planned,
 *     tool_completed, run_finished) plus a paired tool_started so
 *     coverage passes.
 *
 * Hermes fixture
 *   - same task but the harness emits memory_read and memory_written
 *     (Hermes has a memory module) and uses `claude_md` as a source
 *     label instead of `agents_md`.
 *
 * Both fixtures cover all 8 LANDSCAPE §3.1 field groups
 * (source / provenance / role_and_priority / sensitivity / transform /
 * budget / cache / effect).
 */

import type {
  ContextDiscoveredPayload,
  Event,
  Manifest,
  ModelRequestedPayload,
  ToolCompletedPayload,
  ToolPlannedPayload,
} from "../../schema/src/types.ts";

const PI_COMMIT = "a1f955e9f47fd3379b44f4aace65ab916c80519a";
const HERMES_COMMIT = "530028c213ae9eed5d7f1a826451e0edf24a11d2";
const VALID_SHA = "sha256:" + "0".repeat(64);

let counter = 0;
function nextEventId(prefix: string): string {
  counter = (counter + 1) >>> 0;
  return `${prefix}-${counter.toString(36).padStart(6, "0")}`;
}

function baseEnvelope(harness: Manifest["harness"]): Manifest {
  return {
    schema: "flowprobe.manifest/v1",
    session_id: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
    harness,
    harness_version: harness === "hermes" ? "0.13.2" : "0.42.1",
    recipe: {
      name: harness === "hermes" ? "hermes-agent" : "pi-coding-agent",
      commit: harness === "hermes" ? HERMES_COMMIT : PI_COMMIT,
      source:
        harness === "hermes"
          ? `https://github.com/NousResearch/hermes-agent/tree/${HERMES_COMMIT}`
          : `https://github.com/earendil-works/pi/tree/${PI_COMMIT}`,
    },
    started_at: "2026-08-26T01:23:45.678Z",
    flow_probe_version: "0.1.0",
    environment: {
      model_requested: "claude-haiku-4-5",
      provider: "anthropic",
      host_os: "linux",
    },
    events: [],
  };
}

function mkEvent<T extends Event["type"]>(
  type: T,
  payload: Extract<Event, { type: T }>["payload"],
  turn = 1,
  tsNs = 1_734_567_426_000_000_000 + counter,
): Event {
  return {
    event_id: nextEventId("evt"),
    type,
    ts_ns: tsNs,
    turn,
    payload,
  } as Event;
}

/**
 * Build a Pi manifest for a single-turn "edit README" task. Mirrors the
 * JSONL produced by `pi-adapter/tests/extension.test.ts` first case but
 * as a fully-resolved `Manifest` (not a JSONL). Covers all 8 field
 * groups; coverage check should pass (10 required + 4 optional marked).
 */
export function buildPiFixture(): Manifest {
  const m = baseEnvelope("pi");
  const events: Event[] = [];

  events.push(
    mkEvent("run_started", {
      task_id: "task-pi-001",
      user_input: { redacted: true, hash: VALID_SHA, token_estimate: 18 },
      recipe: { name: "pi-coding-agent", commit: PI_COMMIT },
      environment: {
        model_requested: "claude-haiku-4-5",
        provider: "anthropic",
        host_os: "linux",
      },
      harness_config: { max_tokens: 4096, temperature: 0.2 },
      pii_policy: "local-only",
    }),
  );

  const cdAgents: ContextDiscoveredPayload = {
    source: "agents_md",
    count: 1,
    candidate_tokens: 412,
    segment_ids: ["seg-agents"],
  };
  events.push(mkEvent("context_discovered", cdAgents));

  const cdUser: ContextDiscoveredPayload = {
    source: "user",
    count: 1,
    candidate_tokens: 18,
    segment_ids: ["seg-user"],
  };
  events.push(mkEvent("context_discovered", cdUser));

  events.push(
    mkEvent("context_transformed", {
      segment_id: "seg-agents",
      source_before: "agents_md",
      source_after: "agents_md",
      applied_transforms: [
        {
          kind: "passthrough",
          before_hash: VALID_SHA,
          after_hash: VALID_SHA,
          before_tokens: 412,
          after_tokens: 412,
          reason: "stable_layer.passthrough",
          opaque: false,
        },
      ],
      before_hash: VALID_SHA,
      after_hash: VALID_SHA,
      pii_policy: "hash-only",
    }),
  );

  const modelReq: ModelRequestedPayload = {
    request_id: "req-pi-1",
    model_requested: "claude-haiku-4-5",
    operation: "chat",
    messages_count: 1,
    tools_count: 1,
    segments: ["seg-agents", "seg-user"],
    system_prompt_hash: VALID_SHA,
    included_tokens: 430,
    excluded_tokens: 0,
    cacheable_tokens: 412,
    estimated_cost_usd: 0.00043,
    pii_policy: "aggregate-only",
  };
  events.push(mkEvent("model_requested", modelReq));

  events.push(
    mkEvent("model_completed", {
      request_id: "req-pi-1",
      response_id: "msg_pi_01HZX",
      model_actual: "claude-haiku-4-5",
      finish_reason: "end_turn",
      usage: {
        input_tokens: 430,
        output_tokens: 62,
        cached_read_tokens: 412,
        cached_write_tokens: 18,
        reasoning_tokens: 0,
      },
      latency_ms: 170,
      cost_usd: 0.00041,
    }),
  );

  const tp: ToolPlannedPayload = {
    tool_call_id: "tc-pi-1",
    tool_name: "read_file",
    arguments_redacted: { hash: VALID_SHA, arg_keys: ["path"], size_bytes: 64 },
    parent_request_id: "req-pi-1",
    risk_class: "read",
    approval_required: false,
  };
  events.push(mkEvent("tool_planned", tp));

  events.push(
    mkEvent("tool_started", {
      tool_call_id: "tc-pi-1",
      started_at_ns: 1_734_567_426_500_000_000,
    }),
  );

  const tc: ToolCompletedPayload = {
    tool_call_id: "tc-pi-1",
    status: "ok",
    result_redacted: { hash: VALID_SHA, size_bytes: 128, truncated: false },
    latency_ms: 25,
    effect_summary: "file_read",
  };
  events.push(mkEvent("tool_completed", tc));

  events.push(
    mkEvent("action_committed", {
      action_id: "act-pi-1",
      kind: "file_write",
      effect: "write",
      reversible: true,
      idempotency_key: "idemp-pi-1",
      precondition_hash: VALID_SHA,
      postcondition_hash: VALID_SHA,
      target_redacted: { hash: VALID_SHA, tokens: 8 },
    }),
  );

  // Optional events explicitly absent (Pi has no memory module).
  (m as Manifest & { events_absent: string[] }).events_absent = [
    "memory_read",
    "memory_written",
    "state_changed",
    "action_recovered",
  ];

  events.push(
    mkEvent("run_finished", {
      status: "success",
      total_usage: {
        input_tokens: 430,
        output_tokens: 62,
        cached_read_tokens: 412,
        cached_write_tokens: 18,
        tool_calls: 1,
        sub_agent_calls: 0,
      },
      total_cost_usd: 0.00041,
      exit_reason: "task_complete",
      summary_redacted: { hash: VALID_SHA, tokens: 18 },
    }),
  );

  m.events = events;
  return m;
}

/**
 * Build a Hermes manifest for the same task. Differences vs Pi:
 *   - uses `claude_md` as the project-rules source label
 *   - emits `memory_read` / `memory_written` (Hermes has a memory module)
 *   - emits `state_changed`
 *   - `harness_version` is Hermes', not Pi's
 *
 * This fixture exists so `cross_harness_diff` has at least 2 inputs.
 */
export function buildHermesFixture(): Manifest {
  const m = baseEnvelope("hermes");
  const events: Event[] = [];

  events.push(
    mkEvent("run_started", {
      task_id: "task-hermes-001",
      user_input: { redacted: true, hash: VALID_SHA, token_estimate: 18 },
      recipe: { name: "hermes-agent", commit: HERMES_COMMIT },
      environment: {
        model_requested: "claude-haiku-4-5",
        provider: "anthropic",
        host_os: "linux",
      },
      harness_config: { max_tokens: 4096, temperature: 0.2 },
      pii_policy: "local-only",
    }),
  );

  // Hermes surfaces project rules through CLAUDE.md, not AGENTS.md.
  events.push(
    mkEvent("context_discovered", {
      source: "claude_md",
      count: 1,
      candidate_tokens: 412,
      segment_ids: ["seg-claude"],
    } satisfies ContextDiscoveredPayload),
  );

  events.push(
    mkEvent("context_discovered", {
      source: "memory",
      count: 2,
      candidate_tokens: 84,
      segment_ids: ["seg-mem-1", "seg-mem-2"],
    } satisfies ContextDiscoveredPayload),
  );

  events.push(
    mkEvent("context_transformed", {
      segment_id: "seg-claude",
      source_before: "claude_md",
      source_after: "claude_md",
      applied_transforms: [
        {
          kind: "select",
          before_hash: VALID_SHA,
          after_hash: VALID_SHA,
          before_tokens: 412,
          after_tokens: 412,
          reason: "prompt_builder.priority",
          opaque: false,
        },
      ],
      before_hash: VALID_SHA,
      after_hash: VALID_SHA,
      pii_policy: "hash-only",
    }),
  );

  events.push(
    mkEvent("model_requested", {
      request_id: "req-hermes-1",
      model_requested: "claude-haiku-4-5",
      operation: "chat",
      messages_count: 2,
      tools_count: 1,
      segments: ["seg-claude", "seg-mem-1", "seg-mem-2"],
      system_prompt_hash: VALID_SHA,
      included_tokens: 514,
      excluded_tokens: 0,
      cacheable_tokens: 412,
      estimated_cost_usd: 0.00051,
      pii_policy: "aggregate-only",
    } satisfies ModelRequestedPayload),
  );

  events.push(
    mkEvent("model_completed", {
      request_id: "req-hermes-1",
      response_id: "msg_hermes_01HZX",
      model_actual: "claude-haiku-4-5",
      finish_reason: "end_turn",
      usage: {
        input_tokens: 514,
        output_tokens: 58,
        cached_read_tokens: 412,
        cached_write_tokens: 22,
        reasoning_tokens: 0,
      },
      latency_ms: 184,
      cost_usd: 0.00049,
    }),
  );

  events.push(
    mkEvent("memory_read", {
      memory_id: "mem-001",
      kind: "user_preference",
      result_segment_ids: ["seg-mem-1"],
      cache_hit: false,
      query_redacted: { hash: VALID_SHA, tokens: 8 },
      pii_policy: "local-only",
    }),
  );

  events.push(
    mkEvent("memory_written", {
      memory_id: "mem-002",
      kind: "project_fact",
      source_turn: 1,
      confidence: 0.94,
      allowed_scope: ["session"],
      content_redacted: { hash: VALID_SHA, tokens: 24 },
      pii_policy: "local-only",
    }),
  );

  events.push(
    mkEvent("tool_planned", {
      tool_call_id: "tc-hermes-1",
      tool_name: "read_file",
      arguments_redacted: { hash: VALID_SHA, arg_keys: ["path"], size_bytes: 64 },
      parent_request_id: "req-hermes-1",
      risk_class: "read",
      approval_required: false,
    } satisfies ToolPlannedPayload),
  );

  events.push(
    mkEvent("tool_started", {
      tool_call_id: "tc-hermes-1",
      started_at_ns: 1_734_567_426_500_000_000,
    }),
  );

  events.push(
    mkEvent("tool_completed", {
      tool_call_id: "tc-hermes-1",
      status: "ok",
      result_redacted: { hash: VALID_SHA, size_bytes: 128, truncated: false },
      latency_ms: 27,
      effect_summary: "file_read",
    } satisfies ToolCompletedPayload),
  );

  events.push(
    mkEvent("state_changed", {
      key: "tool_schema/read_file",
      before_hash: VALID_SHA,
      after_hash: VALID_SHA,
      scope: "session",
      reason: "tool_discover",
    }),
  );

  events.push(
    mkEvent("action_committed", {
      action_id: "act-hermes-1",
      kind: "file_write",
      effect: "write",
      reversible: true,
      idempotency_key: "idemp-hermes-1",
      precondition_hash: VALID_SHA,
      postcondition_hash: VALID_SHA,
      target_redacted: { hash: VALID_SHA, tokens: 8 },
    }),
  );

  // action_recovered is genuinely optional and not produced.
  (m as Manifest & { events_absent: string[] }).events_absent = [
    "action_recovered",
  ];

  events.push(
    mkEvent("run_finished", {
      status: "success",
      total_usage: {
        input_tokens: 514,
        output_tokens: 58,
        cached_read_tokens: 412,
        cached_write_tokens: 22,
        tool_calls: 1,
        sub_agent_calls: 0,
      },
      total_cost_usd: 0.00049,
      exit_reason: "task_complete",
      summary_redacted: { hash: VALID_SHA, tokens: 22 },
    }),
  );

  m.events = events;
  return m;
}

/** Reset the in-process event_id counter (used by repeat-fixture tests). */
export function resetFixtureCounter(): void {
  counter = 0;
}