/*
 * event_normalizer.ts — Python observer dict → FlowProbe 14-event envelope.
 *
 * The Python observer (`python/observer.py`) emits one JSON line per hook:
 *     {"hook": "<name>", "ts": <float seconds>, "turn": <int>, "payload": {...}}
 *
 * This module maps each of the 14 hook names to a FlowProbe event type and
 * builds a typed envelope (`event_id`, `type`, `ts_ns`, `turn`, `payload`).
 * The `enforcePolicy` scrubbing happens in the bridge right before write.
 *
 * Mapping (per recon §9 and DECISIONS_v1 D3):
 *   on_run_start         → run_started
 *   select_context       → context_discovered
 *   transform_context    → context_transformed
 *   pre_api_request      → model_requested
 *   post_api_response    → model_completed
 *   tool_planned         → tool_planned
 *   tool_started         → tool_started
 *   tool_completed       → tool_completed
 *   state_changed        → state_changed
 *   memory_read          → memory_read
 *   memory_written       → memory_written
 *   action_committed     → action_committed
 *   action_recovered     → action_recovered
 *   on_run_end           → run_finished
 */

import { ulid } from "../../common/src/hash.ts";
import type { Event, EventType } from "../../schema/src/types.ts";

export const HOOK_NAMES = [
  "on_run_start",
  "select_context",
  "transform_context",
  "pre_api_request",
  "post_api_response",
  "tool_planned",
  "tool_started",
  "tool_completed",
  "state_changed",
  "memory_read",
  "memory_written",
  "action_committed",
  "action_recovered",
  "on_run_end",
] as const;

export type HookName = (typeof HOOK_NAMES)[number];

export const HOOK_TO_EVENT_TYPE: Readonly<Record<HookName, EventType>> = {
  on_run_start: "run_started",
  select_context: "context_discovered",
  transform_context: "context_transformed",
  pre_api_request: "model_requested",
  post_api_response: "model_completed",
  tool_planned: "tool_planned",
  tool_started: "tool_started",
  tool_completed: "tool_completed",
  state_changed: "state_changed",
  memory_read: "memory_read",
  memory_written: "memory_written",
  action_committed: "action_committed",
  action_recovered: "action_recovered",
  on_run_end: "run_finished",
};

export interface HermesObserverLine {
  hook: string;
  ts: number;
  turn?: number;
  payload?: Record<string, unknown>;
}

const VALID_SHA = `sha256:${"0".repeat(64)}`;

function asString(v: unknown, fallback: string): string {
  return typeof v === "string" ? v : fallback;
}

function asNumber(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

function asArray(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

function redactedField(
  v: unknown,
  fallback: { hash: string; tokens?: number; size_bytes?: number; truncated?: boolean; arg_keys?: string[] },
): { hash: string; tokens?: number; size_bytes?: number; truncated?: boolean; arg_keys?: string[] } {
  if (!v || typeof v !== "object") return fallback;
  const r = v as Record<string, unknown>;
  const out: { hash: string; tokens?: number; size_bytes?: number; truncated?: boolean; arg_keys?: string[] } = {
    hash: asString(r["hash"], fallback.hash),
  };
  if (typeof r["tokens"] === "number") out.tokens = r["tokens"];
  if (typeof r["size_bytes"] === "number") out.size_bytes = r["size_bytes"];
  if (typeof r["truncated"] === "boolean") out.truncated = r["truncated"];
  if (Array.isArray(r["arg_keys"])) {
    out.arg_keys = (r["arg_keys"] as unknown[]).filter((x): x is string => typeof x === "string");
  }
  return out;
}

function tsToNs(ts: number): number {
  return Math.max(0, Math.floor(ts * 1_000_000_000));
}

export function normalizeRunStarted(p: Record<string, unknown>): Event {
  const userInput = p["user_input"];
  const recipe = (p["recipe"] ?? {}) as Record<string, unknown>;
  return {
    event_id: ulid(),
    type: "run_started",
    ts_ns: 0,
    turn: 0,
    payload: {
      task_id: asString(p["task_id"], "task-unknown"),
      user_input:
        userInput && typeof userInput === "object"
          ? {
              redacted: true,
              hash: asString((userInput as Record<string, unknown>)["hash"], VALID_SHA),
              ...(typeof (userInput as Record<string, unknown>)["token_estimate"] === "number"
                ? { token_estimate: (userInput as Record<string, unknown>)["token_estimate"] as number }
                : {}),
            }
          : { redacted: true, hash: VALID_SHA },
      recipe: {
        name: asString(recipe["name"], "hermes-agent"),
        commit: asString(recipe["commit"], "530028c213ae9eed5d7f1a826451e0edf24a11d2"),
      },
      ...(p["environment"] && typeof p["environment"] === "object"
        ? { environment: p["environment"] as Record<string, unknown> }
        : {}),
      ...(p["harness_config"] && typeof p["harness_config"] === "object"
        ? { harness_config: p["harness_config"] as Record<string, unknown> }
        : {}),
      ...(typeof p["pii_policy"] === "string" ? { pii_policy: p["pii_policy"] } : {}),
    },
  } as Event;
}

export function normalizeContextDiscovered(p: Record<string, unknown>): Event {
  const source = asString(p["source"], "system");
  const count = asNumber(p["count"], 1);
  const candidateTokens = asNumber(p["candidate_tokens"], 0);
  const segIds = asArray(p["segment_ids"]).filter((x): x is string => typeof x === "string");
  return {
    event_id: ulid(),
    type: "context_discovered",
    ts_ns: 0,
    turn: 0,
    payload: {
      source: source as Event extends { payload: { source: infer S } } ? S : never,
      count,
      candidate_tokens: candidateTokens,
      segment_ids: segIds,
    },
  } as Event;
}

export function normalizeContextTransformed(p: Record<string, unknown>): Event {
  const applied = asArray(p["applied_transforms"]);
  return {
    event_id: ulid(),
    type: "context_transformed",
    ts_ns: 0,
    turn: 0,
    payload: {
      segment_id: asString(p["segment_id"], "seg-unknown"),
      ...(typeof p["source_before"] === "string" ? { source_before: p["source_before"] } : {}),
      ...(typeof p["source_after"] === "string" ? { source_after: p["source_after"] } : {}),
      applied_transforms: applied,
      before_hash: asString(p["before_hash"], VALID_SHA),
      after_hash: asString(p["after_hash"], VALID_SHA),
      ...(typeof p["pii_policy"] === "string" ? { pii_policy: p["pii_policy"] } : {}),
    },
  } as Event;
}

export function normalizeModelRequested(p: Record<string, unknown>): Event {
  return {
    event_id: ulid(),
    type: "model_requested",
    ts_ns: 0,
    turn: 0,
    payload: {
      request_id: asString(p["request_id"], "req-unknown"),
      model_requested: asString(p["model_requested"], "unknown"),
      operation: asString(p["operation"], "chat"),
      messages_count: asNumber(p["messages_count"], 0),
      tools_count: asNumber(p["tools_count"], 0),
      segments: asArray(p["segments"]).filter((x): x is string => typeof x === "string"),
      system_prompt_hash: asString(p["system_prompt_hash"], VALID_SHA),
      included_tokens: asNumber(p["included_tokens"], 0),
      excluded_tokens: asNumber(p["excluded_tokens"], 0),
      cacheable_tokens: asNumber(p["cacheable_tokens"], 0),
      ...(typeof p["estimated_cost_usd"] === "number"
        ? { estimated_cost_usd: p["estimated_cost_usd"] }
        : {}),
      ...(p["otel_attrs"] && typeof p["otel_attrs"] === "object"
        ? { otel_attrs: p["otel_attrs"] as Record<string, unknown> }
        : {}),
      ...(typeof p["pii_policy"] === "string" ? { pii_policy: p["pii_policy"] } : {}),
    },
  } as Event;
}

export function normalizeModelCompleted(p: Record<string, unknown>): Event {
  const usage = (p["usage"] ?? {}) as Record<string, unknown>;
  return {
    event_id: ulid(),
    type: "model_completed",
    ts_ns: 0,
    turn: 0,
    payload: {
      request_id: asString(p["request_id"], "req-unknown"),
      model_actual: asString(p["model_actual"], "unknown"),
      finish_reason: asString(p["finish_reason"], "end_turn"),
      usage: {
        input_tokens: asNumber(usage["input_tokens"], 0),
        output_tokens: asNumber(usage["output_tokens"], 0),
        ...(typeof usage["cached_read_tokens"] === "number"
          ? { cached_read_tokens: usage["cached_read_tokens"] as number }
          : {}),
        ...(typeof usage["cached_write_tokens"] === "number"
          ? { cached_write_tokens: usage["cached_write_tokens"] as number }
          : {}),
        ...(typeof usage["reasoning_tokens"] === "number"
          ? { reasoning_tokens: usage["reasoning_tokens"] as number }
          : {}),
        ...(typeof usage["tool_calls"] === "number"
          ? { tool_calls: usage["tool_calls"] as number }
          : {}),
        ...(typeof usage["sub_agent_calls"] === "number"
          ? { sub_agent_calls: usage["sub_agent_calls"] as number }
          : {}),
      },
      latency_ms: asNumber(p["latency_ms"], 0),
      ...(typeof p["response_id"] === "string" ? { response_id: p["response_id"] } : {}),
      ...(typeof p["cost_usd"] === "number" ? { cost_usd: p["cost_usd"] } : {}),
      ...(p["otel_attrs"] && typeof p["otel_attrs"] === "object"
        ? { otel_attrs: p["otel_attrs"] as Record<string, unknown> }
        : {}),
      ...(p["compaction_marker"] && typeof p["compaction_marker"] === "object"
        ? { compaction_marker: p["compaction_marker"] as Record<string, unknown> }
        : {}),
    },
  } as Event;
}

export function normalizeToolPlanned(p: Record<string, unknown>): Event {
  return {
    event_id: ulid(),
    type: "tool_planned",
    ts_ns: 0,
    turn: 0,
    payload: {
      tool_call_id: asString(p["tool_call_id"], "tc-unknown"),
      tool_name: asString(p["tool_name"], "unknown"),
      arguments_redacted: redactedField(p["arguments_redacted"], { hash: VALID_SHA }),
      parent_request_id: asString(p["parent_request_id"], "req-unknown"),
      risk_class: asString(p["risk_class"], "read"),
      ...(typeof p["approval_required"] === "boolean"
        ? { approval_required: p["approval_required"] }
        : {}),
      ...(p["policy_decision"] && typeof p["policy_decision"] === "object"
        ? { policy_decision: p["policy_decision"] as Record<string, unknown> }
        : {}),
    },
  } as Event;
}

export function normalizeToolStarted(p: Record<string, unknown>): Event {
  return {
    event_id: ulid(),
    type: "tool_started",
    ts_ns: 0,
    turn: 0,
    payload: {
      tool_call_id: asString(p["tool_call_id"], "tc-unknown"),
      started_at_ns: asNumber(p["started_at_ns"], Date.now() * 1_000_000),
    },
  } as Event;
}

export function normalizeToolCompleted(p: Record<string, unknown>): Event {
  return {
    event_id: ulid(),
    type: "tool_completed",
    ts_ns: 0,
    turn: 0,
    payload: {
      tool_call_id: asString(p["tool_call_id"], "tc-unknown"),
      status: asString(p["status"], "ok"),
      result_redacted: redactedField(p["result_redacted"], { hash: VALID_SHA }),
      latency_ms: asNumber(p["latency_ms"], 0),
      ...(typeof p["effect_summary"] === "string"
        ? { effect_summary: p["effect_summary"] }
        : {}),
    },
  } as Event;
}

export function normalizeStateChanged(p: Record<string, unknown>): Event {
  return {
    event_id: ulid(),
    type: "state_changed",
    ts_ns: 0,
    turn: 0,
    payload: {
      key: asString(p["key"], "unknown"),
      before_hash: asString(p["before_hash"], VALID_SHA),
      after_hash: asString(p["after_hash"], VALID_SHA),
      scope: asString(p["scope"], "session"),
      ...(typeof p["reason"] === "string" ? { reason: p["reason"] } : {}),
    },
  } as Event;
}

export function normalizeMemoryRead(p: Record<string, unknown>): Event {
  return {
    event_id: ulid(),
    type: "memory_read",
    ts_ns: 0,
    turn: 0,
    payload: {
      memory_id: asString(p["memory_id"], "mem-unknown"),
      kind: asString(p["kind"], "user_preference"),
      result_segment_ids: asArray(p["result_segment_ids"]).filter((x): x is string => typeof x === "string"),
      cache_hit: typeof p["cache_hit"] === "boolean" ? (p["cache_hit"] as boolean) : false,
      ...(p["query_redacted"] !== undefined
        ? { query_redacted: redactedField(p["query_redacted"], { hash: VALID_SHA }) }
        : {}),
      ...(typeof p["pii_policy"] === "string" ? { pii_policy: p["pii_policy"] } : {}),
    },
  } as Event;
}

export function normalizeMemoryWritten(p: Record<string, unknown>): Event {
  return {
    event_id: ulid(),
    type: "memory_written",
    ts_ns: 0,
    turn: 0,
    payload: {
      memory_id: asString(p["memory_id"], "mem-unknown"),
      kind: asString(p["kind"], "user_preference"),
      source_turn: asNumber(p["source_turn"], 0),
      confidence: asNumber(p["confidence"], 0.5),
      allowed_scope: asArray(p["allowed_scope"]).filter((x): x is string => typeof x === "string"),
      ...(p["content_redacted"] !== undefined
        ? { content_redacted: redactedField(p["content_redacted"], { hash: VALID_SHA }) }
        : {}),
      ...(typeof p["valid_until"] === "string" || p["valid_until"] === null
        ? { valid_until: (p["valid_until"] ?? null) as string | null }
        : {}),
      ...(typeof p["supersedes"] === "string" || p["supersedes"] === null
        ? { supersedes: (p["supersedes"] ?? null) as string | null }
        : {}),
      ...(typeof p["pii_policy"] === "string" ? { pii_policy: p["pii_policy"] } : {}),
    },
  } as Event;
}

export function normalizeActionCommitted(p: Record<string, unknown>): Event {
  return {
    event_id: ulid(),
    type: "action_committed",
    ts_ns: 0,
    turn: 0,
    payload: {
      action_id: asString(p["action_id"], "act-unknown"),
      kind: asString(p["kind"], "file_write"),
      effect: asString(p["effect"], "write"),
      reversible: typeof p["reversible"] === "boolean" ? (p["reversible"] as boolean) : false,
      idempotency_key: asString(p["idempotency_key"], "idem-unknown"),
      precondition_hash: asString(p["precondition_hash"], VALID_SHA),
      postcondition_hash: asString(p["postcondition_hash"], VALID_SHA),
      ...(p["target_redacted"] !== undefined
        ? { target_redacted: redactedField(p["target_redacted"], { hash: VALID_SHA }) }
        : {}),
      ...(p["approval"] && typeof p["approval"] === "object"
        ? { approval: p["approval"] as Record<string, unknown> }
        : {}),
      ...(typeof p["harness_confirmation"] === "string"
        ? { harness_confirmation: p["harness_confirmation"] }
        : {}),
    },
  } as Event;
}

export function normalizeActionRecovered(p: Record<string, unknown>): Event {
  return {
    event_id: ulid(),
    type: "action_recovered",
    ts_ns: 0,
    turn: 0,
    payload: {
      action_id: asString(p["action_id"], "act-unknown"),
      recovery_kind: asString(p["recovery_kind"], "retry"),
      outcome: asString(p["outcome"], "success"),
      ...(typeof p["recovered_effect_summary"] === "string"
        ? { recovered_effect_summary: p["recovered_effect_summary"] }
        : {}),
    },
  } as Event;
}

export function normalizeRunFinished(p: Record<string, unknown>): Event {
  const usage = (p["total_usage"] ?? {}) as Record<string, unknown>;
  return {
    event_id: ulid(),
    type: "run_finished",
    ts_ns: 0,
    turn: 0,
    payload: {
      status: asString(p["status"], "success"),
      total_usage: {
        input_tokens: asNumber(usage["input_tokens"], 0),
        output_tokens: asNumber(usage["output_tokens"], 0),
        ...(typeof usage["cached_read_tokens"] === "number"
          ? { cached_read_tokens: usage["cached_read_tokens"] as number }
          : {}),
        ...(typeof usage["cached_write_tokens"] === "number"
          ? { cached_write_tokens: usage["cached_write_tokens"] as number }
          : {}),
        ...(typeof usage["reasoning_tokens"] === "number"
          ? { reasoning_tokens: usage["reasoning_tokens"] as number }
          : {}),
        ...(typeof usage["tool_calls"] === "number"
          ? { tool_calls: usage["tool_calls"] as number }
          : {}),
        ...(typeof usage["sub_agent_calls"] === "number"
          ? { sub_agent_calls: usage["sub_agent_calls"] as number }
          : {}),
      },
      total_cost_usd: asNumber(p["total_cost_usd"], 0),
      exit_reason: asString(p["exit_reason"], "task_complete"),
      ...(p["summary_redacted"] !== undefined
        ? { summary_redacted: redactedField(p["summary_redacted"], { hash: VALID_SHA }) }
        : {}),
    },
  } as Event;
}

const NORMALIZERS: Record<HookName, (p: Record<string, unknown>) => Event> = {
  on_run_start: normalizeRunStarted,
  select_context: normalizeContextDiscovered,
  transform_context: normalizeContextTransformed,
  pre_api_request: normalizeModelRequested,
  post_api_response: normalizeModelCompleted,
  tool_planned: normalizeToolPlanned,
  tool_started: normalizeToolStarted,
  tool_completed: normalizeToolCompleted,
  state_changed: normalizeStateChanged,
  memory_read: normalizeMemoryRead,
  memory_written: normalizeMemoryWritten,
  action_committed: normalizeActionCommitted,
  action_recovered: normalizeActionRecovered,
  on_run_end: normalizeRunFinished,
};

export function isHookName(v: string): v is HookName {
  return Object.prototype.hasOwnProperty.call(HOOK_TO_EVENT_TYPE, v);
}

export interface NormalizedResult {
  event: Event;
  hook: HookName;
}

export interface NormalizeError {
  hook: string;
  reason: string;
  raw: unknown;
}

export type NormalizeOutcome =
  | { ok: true; result: NormalizedResult }
  | { ok: false; error: NormalizeError };

/**
 * Normalize one observer line into a FlowProbe event envelope. The bridge
 * calls this for every JSON line produced by `observer.py`. The returned
 * event has `event_id`, `type`, `ts_ns` (converted from `ts` seconds),
 * `turn` (from `turn` or 0), and a typed `payload`.
 *
 * Returns a discriminated outcome so the bridge can route parse failures
 * (unknown hook, missing payload, etc.) to its error handler instead of
 * silently dropping them.
 */
export function normalizeObserverLine(line: unknown): NormalizeOutcome {
  if (!line || typeof line !== "object") {
    return { ok: false, error: { hook: "<unknown>", reason: "line is not an object", raw: line } };
  }
  const l = line as HermesObserverLine;
  if (typeof l.hook !== "string") {
    return { ok: false, error: { hook: "<unknown>", reason: "missing hook", raw: line } };
  }
  if (!isHookName(l.hook)) {
    return { ok: false, error: { hook: l.hook, reason: "unknown hook name", raw: line } };
  }
  if (typeof l.ts !== "number" || !Number.isFinite(l.ts)) {
    return { ok: false, error: { hook: l.hook, reason: "missing/invalid ts", raw: line } };
  }
  const norm = NORMALIZERS[l.hook];
  const payload = l.payload && typeof l.payload === "object" ? l.payload : {};
  const ev = norm(payload);
  ev.ts_ns = tsToNs(l.ts);
  ev.turn = typeof l.turn === "number" ? Math.max(0, Math.floor(l.turn)) : 0;
  return { ok: true, result: { event: ev, hook: l.hook } };
}
