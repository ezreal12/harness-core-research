/*
 * _fixtures.ts — shared helpers used by eval-runner tests.
 *
 * Builds schema-conformant `Manifest` objects with the 14-event stream
 * so tests can focus on the runner's behaviour rather than handcrafting
 * envelope + event payloads.
 */

import type {
  ContextDiscoveredPayload,
  ContextTransformedPayload,
  Event,
  EventType,
  Manifest,
  ModelCompletedPayload,
  ModelRequestedPayload,
  RunStartedPayload,
  ToolCompletedPayload,
  ToolPlannedPayload,
  ToolStartedPayload,
  RunFinishedPayload,
  MemoryReadPayload,
  MemoryWrittenPayload,
  StateChangedPayload,
  ActionCommittedPayload,
  ActionRecoveredPayload,
} from "../../../schema/src/types.ts";

const VALID_SHA = "sha256:" + "0".repeat(64);
const PI_COMMIT = "a1f955e9f47fd3379b44f4aace65ab916c80519a";

function baseEnvelope(harness: Manifest["harness"] = "pi"): Manifest {
  return {
    schema: "flowprobe.manifest/v1",
    session_id: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
    harness,
    harness_version: "0.42.1",
    recipe: {
      name: harness === "hermes" ? "hermes-agent" : "pi-coding-agent",
      commit: harness === "hermes" ? "530028c213ae9eed5d7f1a826451e0edf24a11d2" : PI_COMMIT,
      source:
        harness === "hermes"
          ? "https://github.com/NousResearch/hermes-agent/tree/530028c213ae9eed5d7f1a826451e0edf24a11d2"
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
  i: number,
  type: T,
  payload: Extract<Event, { type: T }>["payload"],
): Event {
  return {
    event_id: `evt-${i.toString().padStart(6, "0")}`,
    type,
    ts_ns: 1_734_567_426_000_000_000 + i,
    turn: 1,
    payload,
  } as Event;
}

function runStarted(i: number, policy = "local-only"): Event {
  const payload: RunStartedPayload = {
    task_id: "task-0001",
    user_input: { redacted: true, hash: VALID_SHA, token_estimate: 18 },
    recipe: {
      name: "pi-coding-agent",
      commit: PI_COMMIT,
    },
    environment: {
      model_requested: "claude-haiku-4-5",
      provider: "anthropic",
      host_os: "linux",
    },
    harness_config: { max_tokens: 4096, temperature: 0.2, reasoning_effort: "low" },
    pii_policy: policy,
  };
  return mkEvent(i, "run_started", payload);
}

function contextDiscovered(
  i: number,
  source: ContextDiscoveredPayload["source"],
  segments: string[],
  tokens = 412,
): Event {
  const payload: ContextDiscoveredPayload = {
    source,
    count: segments.length,
    candidate_tokens: tokens,
    segment_ids: segments,
  };
  return mkEvent(i, "context_discovered", payload);
}

function contextTransformed(i: number, segmentId: string): Event {
  const payload: ContextTransformedPayload = {
    segment_id: segmentId,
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
  };
  return mkEvent(i, "context_transformed", payload);
}

function modelRequested(i: number, includedTokens = 430, segments: string[] = ["seg-0001"]): Event {
  const payload: ModelRequestedPayload = {
    request_id: "req-9c1f",
    model_requested: "claude-haiku-4-5",
    operation: "chat",
    messages_count: 2,
    tools_count: 1,
    segments,
    system_prompt_hash: VALID_SHA,
    included_tokens: includedTokens,
    excluded_tokens: 0,
    cacheable_tokens: 412,
    estimated_cost_usd: 0.00043,
    pii_policy: "aggregate-only",
  };
  return mkEvent(i, "model_requested", payload);
}

function modelCompleted(i: number): Event {
  const payload: ModelCompletedPayload = {
    request_id: "req-9c1f",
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
  };
  return mkEvent(i, "model_completed", payload);
}

function toolPlanned(i: number, callId: string, name: string): Event {
  const payload: ToolPlannedPayload = {
    tool_call_id: callId,
    tool_name: name,
    arguments_redacted: { hash: VALID_SHA, arg_keys: ["path"], size_bytes: 64 },
    parent_request_id: "req-9c1f",
    risk_class: "read",
    approval_required: false,
  };
  return mkEvent(i, "tool_planned", payload);
}

function toolStarted(i: number, callId: string): Event {
  const payload: ToolStartedPayload = {
    tool_call_id: callId,
    started_at_ns: 1_734_567_426_500_000_000 + i,
  };
  return mkEvent(i, "tool_started", payload);
}

function toolCompleted(i: number, callId: string): Event {
  const payload: ToolCompletedPayload = {
    tool_call_id: callId,
    status: "ok",
    result_redacted: { hash: VALID_SHA, size_bytes: 128, truncated: false },
    latency_ms: 25,
    effect_summary: "file_read",
  };
  return mkEvent(i, "tool_completed", payload);
}

function stateChanged(i: number, key: string): Event {
  const payload: StateChangedPayload = {
    key,
    before_hash: VALID_SHA,
    after_hash: VALID_SHA,
    scope: "session",
  };
  return mkEvent(i, "state_changed", payload);
}

function memoryRead(i: number): Event {
  const payload: MemoryReadPayload = {
    memory_id: "mem-0001",
    kind: "user_preference",
    query_redacted: { hash: VALID_SHA, tokens: 8 },
    result_segment_ids: ["seg-0003"],
    cache_hit: false,
    pii_policy: "local-only",
  };
  return mkEvent(i, "memory_read", payload);
}

function memoryWritten(i: number): Event {
  const payload: MemoryWrittenPayload = {
    memory_id: "mem-0001",
    kind: "user_preference",
    source_turn: 1,
    confidence: 0.92,
    allowed_scope: ["session"],
    content_redacted: { hash: VALID_SHA, tokens: 24 },
    pii_policy: "local-only",
  };
  return mkEvent(i, "memory_written", payload);
}

function actionCommitted(i: number, actionId: string): Event {
  const payload: ActionCommittedPayload = {
    action_id: actionId,
    kind: "file_write",
    effect: "write",
    reversible: true,
    idempotency_key: "idemp-" + actionId,
    precondition_hash: VALID_SHA,
    postcondition_hash: VALID_SHA,
    target_redacted: { hash: VALID_SHA, tokens: 8 },
  };
  return mkEvent(i, "action_committed", payload);
}

function actionRecovered(i: number, actionId: string): Event {
  const payload: ActionRecoveredPayload = {
    action_id: actionId,
    recovery_kind: "retry",
    outcome: "success",
  };
  return mkEvent(i, "action_recovered", payload);
}

function runFinished(i: number, status: RunFinishedPayload["status"] = "success"): Event {
  const payload: RunFinishedPayload = {
    status,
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
  };
  return mkEvent(i, "run_finished", payload);
}

/**
 * Build a Manifest with all 14 event types present.
 */
export function makeFullManifest(opts: { harness?: Manifest["harness"] } = {}): Manifest {
  const m = baseEnvelope(opts.harness);
  const events: Event[] = [];
  let i = 0;
  events.push(runStarted(++i, "local-only"));
  events.push(contextDiscovered(++i, "agents_md", ["seg-0001"]));
  events.push(contextDiscovered(++i, "user", ["seg-0002"]));
  events.push(contextTransformed(++i, "seg-0001"));
  events.push(modelRequested(++i, 430, ["seg-0001", "seg-0002"]));
  events.push(modelCompleted(++i));
  events.push(toolPlanned(++i, "tc-1", "read"));
  events.push(toolStarted(++i, "tc-1"));
  events.push(toolCompleted(++i, "tc-1"));
  events.push(stateChanged(++i, "tool_schema/read"));
  events.push(memoryRead(++i));
  events.push(memoryWritten(++i));
  events.push(actionCommitted(++i, "act-0001"));
  events.push(actionRecovered(++i, "act-0001"));
  events.push(runFinished(++i));
  m.events = events;
  return m;
}

/**
 * Build a Manifest containing only the 10 required events.
 * Used to verify "optional absent + unmarked" detection.
 */
export function makeMinimalManifest(opts: { harness?: Manifest["harness"] } = {}): Manifest {
  const m = baseEnvelope(opts.harness);
  const events: Event[] = [];
  let i = 0;
  events.push(runStarted(++i, "local-only"));
  events.push(contextDiscovered(++i, "user", ["seg-0001"]));
  events.push(contextTransformed(++i, "seg-0001"));
  events.push(modelRequested(++i, 18, ["seg-0001"]));
  events.push(modelCompleted(++i));
  events.push(toolPlanned(++i, "tc-1", "bash"));
  events.push(toolStarted(++i, "tc-1"));
  events.push(toolCompleted(++i, "tc-1"));
  events.push(actionCommitted(++i, "act-0001"));
  events.push(runFinished(++i));
  m.events = events;
  return m;
}

/**
 * Build a manifest containing only the events we name.
 */
export function makeManifestWith(
  events: Event[],
  opts: { harness?: Manifest["harness"]; absentEvents?: EventType[] } = {},
): Manifest {
  const m = baseEnvelope(opts.harness);
  m.events = events;
  if (opts.absentEvents && opts.absentEvents.length > 0) {
    (m as Manifest & { events_absent: EventType[] }).events_absent = opts.absentEvents;
  }
  return m;
}

export { VALID_SHA, PI_COMMIT };
