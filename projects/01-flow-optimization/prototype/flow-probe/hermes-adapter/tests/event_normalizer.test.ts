// tests/event_normalizer.test.ts — one test per hook name plus the
// envelope-shape contract (ULID, ts_ns conversion, turn passthrough).

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  HOOK_NAMES,
  HOOK_TO_EVENT_TYPE,
  isHookName,
  normalizeObserverLine,
} from "../src/event_normalizer.ts";

const VALID_SHA = "sha256:" + "0".repeat(64);

const FIXTURES: Record<(typeof HOOK_NAMES)[number], Record<string, unknown>> = {
  on_run_start: {
    task_id: "task-001",
    user_input: { redacted: true, hash: VALID_SHA, token_estimate: 12 },
    recipe: { name: "hermes-agent", commit: "530028c213ae9eed5d7f1a826451e0edf24a11d2" },
    environment: { model: "claude-haiku-4-5" },
    harness_config: { max_tokens: 4096 },
    pii_policy: "local-only",
  },
  select_context: {
    source: "system",
    count: 1,
    candidate_tokens: 412,
    segment_ids: ["seg-001"],
  },
  transform_context: {
    segment_id: "seg-001",
    source_before: "system",
    source_after: "system",
    applied_transforms: [
      {
        kind: "passthrough",
        before_hash: VALID_SHA,
        after_hash: VALID_SHA,
        before_tokens: 412,
        after_tokens: 412,
        reason: "stable.passthrough",
        opaque: false,
      },
    ],
    before_hash: VALID_SHA,
    after_hash: VALID_SHA,
    pii_policy: "hash-only",
  },
  pre_api_request: {
    request_id: "req-001",
    model_requested: "claude-haiku-4-5",
    operation: "chat",
    messages_count: 2,
    tools_count: 0,
    segments: ["seg-001"],
    system_prompt_hash: VALID_SHA,
    included_tokens: 430,
    excluded_tokens: 0,
    cacheable_tokens: 412,
    estimated_cost_usd: 0.00043,
    pii_policy: "aggregate-only",
  },
  post_api_response: {
    request_id: "req-001",
    response_id: "msg_01HZX",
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
  },
  tool_planned: {
    tool_call_id: "tc-001",
    tool_name: "read_file",
    arguments_redacted: { hash: VALID_SHA, size_bytes: 32, arg_keys: ["path"] },
    parent_request_id: "req-001",
    risk_class: "read",
  },
  tool_started: {
    tool_call_id: "tc-001",
    started_at_ns: 1_734_567_426_150_000_000,
  },
  tool_completed: {
    tool_call_id: "tc-001",
    status: "ok",
    result_redacted: { hash: VALID_SHA, size_bytes: 1024, truncated: false },
    latency_ms: 50,
    effect_summary: "ok",
  },
  state_changed: {
    key: "system_prompt",
    before_hash: VALID_SHA,
    after_hash: VALID_SHA,
    scope: "session",
    reason: "compression",
  },
  memory_read: {
    memory_id: "mem-001",
    kind: "user_preference",
    result_segment_ids: ["seg-001"],
    cache_hit: false,
    query_redacted: { hash: VALID_SHA },
    pii_policy: "local-only",
  },
  memory_written: {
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
  action_committed: {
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
  action_recovered: {
    action_id: "act-001",
    recovery_kind: "retry",
    outcome: "success",
    recovered_effect_summary: "retry_ok",
  },
  on_run_end: {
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
};

test("HOOK_NAMES has exactly 14 entries and each maps to a distinct event type", () => {
  assert.equal(HOOK_NAMES.length, 14);
  const types = new Set<string>();
  for (const h of HOOK_NAMES) {
    const t = HOOK_TO_EVENT_TYPE[h];
    assert.ok(typeof t === "string" && t.length > 0, `hook ${h} has no type`);
    types.add(t);
  }
  assert.equal(types.size, 14, "expected 14 distinct event types");
});

test("isHookName returns true for known hooks, false otherwise", () => {
  for (const h of HOOK_NAMES) {
    assert.ok(isHookName(h), `expected ${h} to be a known hook`);
  }
  assert.equal(isHookName("not_a_hook"), false);
  assert.equal(isHookName(""), false);
});

for (const hook of HOOK_NAMES) {
  test(`normalize: ${hook} → ${HOOK_TO_EVENT_TYPE[hook]} builds a typed envelope`, () => {
    const payload = FIXTURES[hook];
    const out = normalizeObserverLine({ hook, ts: 1_734_567_425.678, turn: 1, payload });
    assert.equal(out.ok, true, `expected ok, got ${JSON.stringify(out)}`);
    if (!out.ok) return;
    const ev = out.result.event;
    assert.match(ev.event_id, /^[0-9A-HJKMNP-TV-Z]{26}$/);
    assert.equal(ev.type, HOOK_TO_EVENT_TYPE[hook]);
    assert.equal(typeof ev.ts_ns, "number");
    assert.ok(ev.ts_ns > 0, `expected ts_ns > 0, got ${ev.ts_ns}`);
    assert.equal(ev.turn, 1);
    assert.ok(ev.payload && typeof ev.payload === "object");
  });
}

test("normalize: ts is converted from float seconds to integer nanoseconds", () => {
  const out = normalizeObserverLine({ hook: "on_run_start", ts: 1.5, payload: FIXTURES.on_run_start });
  assert.equal(out.ok, true);
  if (!out.ok) return;
  assert.equal(out.result.event.ts_ns, 1_500_000_000);
});

test("normalize: missing ts → normalize-error", () => {
  const out = normalizeObserverLine({ hook: "on_run_start", payload: FIXTURES.on_run_start });
  assert.equal(out.ok, false);
  if (out.ok) return;
  assert.equal(out.error.hook, "on_run_start");
  assert.match(out.error.reason, /ts/);
});

test("normalize: unknown hook → normalize-error", () => {
  const out = normalizeObserverLine({ hook: "not_a_hook", ts: 1.0 });
  assert.equal(out.ok, false);
  if (out.ok) return;
  assert.equal(out.error.hook, "not_a_hook");
});

test("normalize: missing hook → normalize-error", () => {
  const out = normalizeObserverLine({ ts: 1.0 });
  assert.equal(out.ok, false);
  if (out.ok) return;
  assert.equal(out.error.hook, "<unknown>");
});

test("normalize: line is not an object → normalize-error", () => {
  const out = normalizeObserverLine("garbage");
  assert.equal(out.ok, false);
});

test("normalize: defaults applied when payload field missing (model_requested)", () => {
  const out = normalizeObserverLine({ hook: "pre_api_request", ts: 1.0 });
  assert.equal(out.ok, true);
  if (!out.ok) return;
  const p = out.result.event.payload as { model_requested: string; request_id: string };
  assert.equal(p.model_requested, "unknown");
  assert.equal(p.request_id, "req-unknown");
});

test("normalize: defaults applied when payload field missing (tool_planned risk_class)", () => {
  const out = normalizeObserverLine({ hook: "tool_planned", ts: 1.0 });
  assert.equal(out.ok, true);
  if (!out.ok) return;
  const p = out.result.event.payload as { risk_class: string };
  assert.equal(p.risk_class, "read");
});
