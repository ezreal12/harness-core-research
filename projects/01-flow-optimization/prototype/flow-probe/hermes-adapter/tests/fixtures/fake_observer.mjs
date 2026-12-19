// tests/fixtures/fake_observer.mjs — drop-in replacement for python/observer.py
// used by the bridge test. Writes 14 canonical observer lines (one per
// HookName) to stdout, then exits. Each line matches the JSON shape
// python/observer.py emits; the bridge normalizes them into 14 typed
// FlowProbe events.
//
// We use a Node script (not a Python script) because the test environment
// has no Python interpreter. The shape contract — `{"hook","ts","turn","payload"}`
// — is the only thing the bridge cares about; the bridge never inspects
// the interpreter that produced the bytes.

import process from "node:process";

const VALID_SHA = "sha256:" + "0".repeat(64);

const startMs = 1_734_567_425_678;
const step = 30; // ms between successive events

function at(i) {
  return (startMs + i * step) / 1000;
}

const events = [
  {
    hook: "on_run_start",
    ts: at(0),
    turn: 0,
    payload: {
      task_id: "task-001",
      user_input: { redacted: true, hash: VALID_SHA, token_estimate: 18 },
      recipe: { name: "hermes-agent", commit: "530028c213ae9eed5d7f1a826451e0edf24a11d2" },
      environment: { model: "claude-haiku-4-5", provider: "anthropic", cwd: "/tmp/hermes" },
      harness_config: { max_tokens: 4096, temperature: 0.2, reasoning_effort: "low" },
      pii_policy: "local-only",
    },
  },
  {
    hook: "select_context",
    ts: at(1),
    turn: 1,
    payload: {
      source: "system",
      count: 3,
      candidate_tokens: 412,
      segment_ids: ["seg-stable", "seg-context", "seg-volatile"],
    },
  },
  {
    hook: "transform_context",
    ts: at(2),
    turn: 1,
    payload: {
      segment_id: "seg-stable",
      source_before: "system",
      source_after: "system",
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
    },
  },
  {
    hook: "pre_api_request",
    ts: at(3),
    turn: 1,
    payload: {
      request_id: "req-001",
      model_requested: "claude-haiku-4-5",
      operation: "chat",
      messages_count: 2,
      tools_count: 1,
      segments: ["seg-stable"],
      system_prompt_hash: VALID_SHA,
      included_tokens: 430,
      excluded_tokens: 0,
      cacheable_tokens: 412,
      estimated_cost_usd: 0.00043,
      pii_policy: "aggregate-only",
    },
  },
  {
    hook: "post_api_response",
    ts: at(4),
    turn: 1,
    payload: {
      request_id: "req-001",
      response_id: "msg_01HZX",
      model_actual: "claude-haiku-4-5",
      finish_reason: "tool_use",
      usage: {
        input_tokens: 430,
        output_tokens: 62,
        cached_read_tokens: 412,
        cached_write_tokens: 18,
        reasoning_tokens: 0,
        tool_calls: 1,
        sub_agent_calls: 0,
      },
      latency_ms: 170,
      cost_usd: 0.00041,
    },
  },
  {
    hook: "tool_planned",
    ts: at(5),
    turn: 1,
    payload: {
      tool_call_id: "tc-001",
      tool_name: "read_file",
      arguments_redacted: { hash: VALID_SHA, size_bytes: 32, arg_keys: ["path"] },
      parent_request_id: "req-001",
      risk_class: "read",
      approval_required: false,
    },
  },
  {
    hook: "tool_started",
    ts: at(6),
    turn: 1,
    payload: { tool_call_id: "tc-001", started_at_ns: 1_734_567_426_150_000_000 },
  },
  {
    hook: "tool_completed",
    ts: at(7),
    turn: 1,
    payload: {
      tool_call_id: "tc-001",
      status: "ok",
      result_redacted: { hash: VALID_SHA, size_bytes: 1024, truncated: false },
      latency_ms: 50,
      effect_summary: "read 1024 bytes",
    },
  },
  {
    hook: "state_changed",
    ts: at(8),
    turn: 1,
    payload: {
      key: "system_prompt",
      before_hash: VALID_SHA,
      after_hash: VALID_SHA,
      scope: "session",
      reason: "compression",
    },
  },
  {
    hook: "memory_read",
    ts: at(9),
    turn: 1,
    payload: {
      memory_id: "mem-001",
      kind: "user_preference",
      result_segment_ids: ["seg-mem-001"],
      cache_hit: false,
      query_redacted: { hash: VALID_SHA },
      pii_policy: "local-only",
    },
  },
  {
    hook: "memory_written",
    ts: at(10),
    turn: 1,
    payload: {
      memory_id: "mem-002",
      kind: "project_fact",
      source_turn: 1,
      confidence: 0.9,
      allowed_scope: ["session"],
      content_redacted: { hash: VALID_SHA },
      valid_until: null,
      supersedes: null,
      pii_policy: "hash-only",
    },
  },
  {
    hook: "action_committed",
    ts: at(11),
    turn: 1,
    payload: {
      action_id: "act-001",
      kind: "file_write",
      effect: "write",
      reversible: true,
      idempotency_key: "tc-001",
      precondition_hash: VALID_SHA,
      postcondition_hash: VALID_SHA,
      approval: { verdict: "not_required" },
      harness_confirmation: "tool_call_id:tc-001",
    },
  },
  {
    hook: "action_recovered",
    ts: at(12),
    turn: 1,
    payload: {
      action_id: "act-001",
      recovery_kind: "retry",
      outcome: "success",
      recovered_effect_summary: "retry_ok",
    },
  },
  {
    hook: "on_run_end",
    ts: at(13),
    turn: 0,
    payload: {
      status: "success",
      summary_redacted: { hash: VALID_SHA, tokens: 18 },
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
    },
  },
];

for (const e of events) {
  process.stdout.write(JSON.stringify(e) + "\n");
}

// Stay alive briefly so the bridge has time to flush stdout. Exit on
// SIGTERM so the bridge's stop() can clean up.
process.on("SIGTERM", () => process.exit(0));
process.on("SIGINT", () => process.exit(0));
setTimeout(() => process.exit(0), 200);
