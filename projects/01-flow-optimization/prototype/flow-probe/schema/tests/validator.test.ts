// FlowProbe schema validator tests.
// Run with one of:
//   node --import tsx --test tests/validator.test.ts   (development)
//   npx tsc -p . && node --test tests/validator.test.js   (post-build; not used here since we ship src directly)
//
// Tests use only node:test and node:assert per project constraint.

import { test } from "node:test";
import assert from "node:assert/strict";

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

import Ajv2020 from "ajv/dist/2020.js";

import { validateManifest } from "../src/validator.js";
import { registerCustomFormats } from "../src/validator.js";
import type {
  ActionCommittedPayload,
  ActionRecoveredPayload,
  ContextDiscoveredPayload,
  ContextTransformedPayload,
  Event,
  Manifest,
  MemoryReadPayload,
  MemoryWrittenPayload,
  ModelCompletedPayload,
  ModelRequestedPayload,
  RunFinishedPayload,
  RunStartedPayload,
  StateChangedPayload,
  ToolCompletedPayload,
  ToolPlannedPayload,
  ToolStartedPayload,
} from "../src/types.js";

function baseRecipe() {
  return {
    name: "pi-coding-agent",
    commit: "a1f955e9f47fd3379b44f4aace65ab916c80519a",
  };
}

function baseEnv() {
  return {
    model_requested: "claude-haiku-4-5",
    provider: "anthropic",
    host_os: "linux",
  };
}

function makeManifest(events: Event[]): Manifest {
  return {
    schema: "flowprobe.manifest/v1",
    session_id: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
    harness: "pi",
    harness_version: "0.42.1",
    recipe: baseRecipe(),
    started_at: "2026-08-26T01:23:45.678Z",
    flow_probe_version: "0.1.0",
    environment: baseEnv(),
    events,
  };
}

function mkEventId(i: number): string {
  return `evt-${i.toString().padStart(6, "0")}`;
}

function makeEvent<T extends Event["type"]>(
  i: number,
  type: T,
  extra: Omit<Extract<Event, { type: T }>, "event_id" | "type" | "ts_ns" | "turn">,
): Event {
  return {
    event_id: mkEventId(i),
    type,
    ts_ns: 1_734_567_426_000_000_000 + i,
    turn: 1,
    ...extra,
  } as Event;
}

const VALID_SHA = "sha256:" + "0".repeat(64);

function runStartedPayload(): RunStartedPayload {
  return {
    task_id: "task-0001",
    user_input: { redacted: true, hash: VALID_SHA, token_estimate: 18 },
    recipe: baseRecipe(),
    environment: baseEnv(),
    harness_config: { max_tokens: 4096, temperature: 0.2, reasoning_effort: "low" },
    pii_policy: "local-only",
  };
}

function contextDiscoveredPayload(): ContextDiscoveredPayload {
  return { source: "agents_md", count: 1, candidate_tokens: 412, segment_ids: ["seg-0001"] };
}

function contextTransformedPayload(): ContextTransformedPayload {
  return {
    segment_id: "seg-0001",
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
}

function modelRequestedPayload(): ModelRequestedPayload {
  return {
    request_id: "req-9c1f",
    model_requested: "claude-haiku-4-5",
    operation: "chat",
    messages_count: 2,
    tools_count: 0,
    segments: ["seg-0001"],
    system_prompt_hash: VALID_SHA,
    included_tokens: 430,
    excluded_tokens: 0,
    cacheable_tokens: 412,
    estimated_cost_usd: 0.00043,
    pii_policy: "aggregate-only",
  };
}

function modelCompletedPayload(): ModelCompletedPayload {
  return {
    request_id: "req-9c1f",
    response_id: "msg_01HZX0000",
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
}

function toolPlannedPayload(): ToolPlannedPayload {
  return {
    tool_call_id: "tc-1",
    tool_name: "read_file",
    arguments_redacted: { hash: VALID_SHA, size_bytes: 0, arg_keys: [] },
    parent_request_id: "req-9c1f",
    risk_class: "read",
  };
}

function toolStartedPayload(): ToolStartedPayload {
  return { tool_call_id: "tc-1", started_at_ns: 1_734_567_426_100_000_000 };
}

function toolCompletedPayload(): ToolCompletedPayload {
  return {
    tool_call_id: "tc-1",
    status: "ok",
    result_redacted: { hash: VALID_SHA, size_bytes: 1024, truncated: false },
    latency_ms: 12,
    effect_summary: "ok",
  };
}

function stateChangedPayload(): StateChangedPayload {
  return {
    key: "tool_schema/read_file",
    before_hash: VALID_SHA,
    after_hash: VALID_SHA,
    reason: "schema_rewrite",
    scope: "session",
  };
}

function memoryReadPayload(): MemoryReadPayload {
  return {
    memory_id: "mem-1",
    kind: "user_preference",
    result_segment_ids: ["seg-0001"],
    cache_hit: false,
    query_redacted: { hash: VALID_SHA },
    pii_policy: "local-only",
  };
}

function memoryWrittenPayload(): MemoryWrittenPayload {
  return {
    memory_id: "mem-1",
    kind: "decision",
    source_turn: 1,
    confidence: 0.9,
    allowed_scope: ["session"],
    content_redacted: { hash: VALID_SHA },
    valid_until: "2026-09-01T00:00:00.000Z",
    supersedes: null,
    pii_policy: "hash-only",
  };
}

function actionCommittedPayload(): ActionCommittedPayload {
  return {
    action_id: "act-1",
    kind: "file_write",
    target_redacted: { hash: VALID_SHA, size_bytes: 256 },
    effect: "write",
    reversible: true,
    idempotency_key: "idem-1",
    precondition_hash: VALID_SHA,
    postcondition_hash: VALID_SHA,
    approval: { verdict: "not_required" },
    harness_confirmation: "tool_call_id:tc-1",
  };
}

function actionRecoveredPayload(): ActionRecoveredPayload {
  return {
    action_id: "act-1",
    recovery_kind: "retry",
    outcome: "success",
    recovered_effect_summary: "retry_ok",
  };
}

function runFinishedPayload(): RunFinishedPayload {
  return {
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
  };
}

function manifestWithEvent(type: Event["type"]): Manifest {
  const payloadTable: Record<Event["type"], () => object> = {
    run_started: runStartedPayload,
    context_discovered: contextDiscoveredPayload,
    context_transformed: contextTransformedPayload,
    model_requested: modelRequestedPayload,
    model_completed: modelCompletedPayload,
    tool_planned: toolPlannedPayload,
    tool_started: toolStartedPayload,
    tool_completed: toolCompletedPayload,
    state_changed: stateChangedPayload,
    memory_read: memoryReadPayload,
    memory_written: memoryWrittenPayload,
    action_committed: actionCommittedPayload,
    action_recovered: actionRecoveredPayload,
    run_finished: runFinishedPayload,
  };

  const payloadOf = payloadTable[type];
  const event = makeEvent(1, type, {
    payload: payloadOf() as never,
  } as Omit<Extract<Event, { type: typeof type }>, "event_id" | "type" | "ts_ns" | "turn">);

  return makeManifest([event]);
}

test("valid minimal manifest (run_started → context_discovered → model_requested → model_completed → run_finished)", () => {
  const events: Event[] = [
    makeEvent(1, "run_started", { payload: runStartedPayload() } as Omit<Extract<Event, { type: "run_started" }>, "event_id" | "type" | "ts_ns" | "turn">),
    makeEvent(2, "context_discovered", { payload: contextDiscoveredPayload() } as Omit<Extract<Event, { type: "context_discovered" }>, "event_id" | "type" | "ts_ns" | "turn">),
    makeEvent(3, "model_requested", { payload: modelRequestedPayload() } as Omit<Extract<Event, { type: "model_requested" }>, "event_id" | "type" | "ts_ns" | "turn">),
    makeEvent(4, "model_completed", { payload: modelCompletedPayload() } as Omit<Extract<Event, { type: "model_completed" }>, "event_id" | "type" | "ts_ns" | "turn">),
    makeEvent(5, "run_finished", { payload: runFinishedPayload() } as Omit<Extract<Event, { type: "run_finished" }>, "event_id" | "type" | "ts_ns" | "turn">),
  ];
  const result = validateManifest(makeManifest(events));
  assert.equal(result.valid, true, `expected valid, got: ${JSON.stringify(result, null, 2)}`);
});

test("manifest missing session_id is invalid with proper error path", () => {
  const events: Event[] = [
    makeEvent(1, "run_started", { payload: runStartedPayload() } as Omit<Extract<Event, { type: "run_started" }>, "event_id" | "type" | "ts_ns" | "turn">),
  ];
  const m = makeManifest(events);
  const bad = { ...m };
  // @ts-expect-error — we are deliberately deleting a required field.
  delete bad.session_id;
  const result = validateManifest(bad);
  assert.equal(result.valid, false);
  if (!result.valid) {
    const e = result.errors.find((x) => x.keyword === "required");
    assert.ok(e, `expected a "required" error, got: ${JSON.stringify(result.errors)}`);
    assert.ok(
      // instancePath is "" (root) for top-level required, params.missingProperty is "session_id".
      (e.instancePath === "" || e.instancePath === undefined) &&
        e.params &&
        (e.params as { missingProperty?: string }).missingProperty === "session_id",
      `expected required violation at root with missing=session_id, got ${JSON.stringify(e)}`,
    );
  }
});

test("event with invented type name is invalid", () => {
  const ev = makeEvent(1, "run_started", { payload: runStartedPayload() } as Omit<Extract<Event, { type: "run_started" }>, "event_id" | "type" | "ts_ns" | "turn">);
  const badEvent = { ...ev, type: "made_up" };
  const m = makeManifest([badEvent as unknown as Event]);
  const result = validateManifest(m);
  assert.equal(result.valid, false);
  if (!result.valid) {
    assert.ok(
      result.errors.some((x) => x.keyword === "enum"),
      `expected an "enum" violation for invented event type, got: ${JSON.stringify(result.errors)}`,
    );
  }
});

test("tool_planned risk_class rejects value outside its enum (enum enforcement analog)", () => {
  // ContextSegment.sensitivity (the only field with the $ref to the Sensitivity
  // enum) is structurally orphan in the current schema revision — no event
  // payload references it. We exercise the same enum-rejection code path on
  // tool_planned.risk_class, which IS on the manifest payload graph.
  const badPayload = {
    ...toolPlannedPayload(),
    risk_class: "TOP_SECRET" as unknown as ToolPlannedPayload["risk_class"],
  };
  const events: Event[] = [
    makeEvent(1, "tool_planned", { payload: badPayload } as Omit<Extract<Event, { type: "tool_planned" }>, "event_id" | "type" | "ts_ns" | "turn">),
  ];
  const result = validateManifest(makeManifest(events));
  assert.equal(result.valid, false);
  if (!result.valid) {
    const enumErr = result.errors.find(
      (x) => x.keyword === "enum" && /risk_class/.test(x.instancePath),
    );
    assert.ok(enumErr, `expected enum error on risk_class, got: ${JSON.stringify(result.errors)}`);
  }
});

test("ContextSegment.sensitivity rejects 'TOP_SECRET' (sensitivity enum enforcement via sub-schema)", () => {
  // Sub-validator: exercises the orphan sensitivity field by compiling the
  // ContextSegment $def against a freshly-prepared ajv with our custom formats
  // registered.
  const here = dirname(fileURLToPath(import.meta.url));
  const fullSchema = JSON.parse(
    readFileSync(resolve(here, "..", "flowprobe.schema.json"), "utf8"),
  ) as Record<string, unknown>;

  const ajv = new Ajv2020({ allErrors: true, strict: false });
  registerCustomFormats(ajv);
  const ctxId = "https://harness-core-research.local/schemas/flowprobe/manifest/v1.json#/$defs/ContextSegment";
  ajv.addSchema(fullSchema, fullSchema.$id as string);
  const validate = ajv.getSchema(ctxId) as
    | ((data: unknown) => boolean)
    | undefined;
  assert.ok(validate, "expected sub-schema for ContextSegment to be registered");

  const badSegment = {
    segment_id: "seg-x",
    source: "user",
    provenance: {
      uri: "memory://x",
      content_hash: VALID_SHA,
      acquired_at: "2026-08-26T01:23:45.678Z",
    },
    role_and_priority: { tier: 5, trust: "system", label: "test" },
    sensitivity: "TOP_SECRET",
    transforms: [],
    budget: { candidate_tokens: 0, selected_tokens: 0, omitted_tokens: 0, tool_schema_tokens: 0 },
    pii_policy: "hash-only",
  };
  const ok = validate(badSegment);
  assert.equal(ok, false, "expected ContextSegment with sensitivity=TOP_SECRET to be rejected");
});

test("pii_policy field is structurally optional; pii_policy='local-only' with raw payload text is accepted by schema (runtime scrubbing is export-time)", () => {
  // The schema cannot statically prevent raw text under pii_policy=local-only
  // because fields are typed as object/array with arbitrary inner properties
  // (e.g. tool description, user_input fields). The runner/exporter (project 02)
  // is responsible for scrubbing. Verify the schema does NOT block this.
  const rawPayload: RunStartedPayload = {
    task_id: "task-0001",
    // user_input requires { redacted: true, hash: sha256:... } — so the schema
    // requires redaction at the type level. Demonstrate that a hypothetically
    // non-redacted user_input.environment block (additionalProperties: true) is
    // accepted even with pii_policy=local-only.
    user_input: { redacted: true, hash: VALID_SHA, token_estimate: 5 },
    recipe: baseRecipe(),
    environment: { cwd: "/home/user/secrets", raw_prompt: "tell me a secret" },
    pii_policy: "local-only",
  };
  const events: Event[] = [
    makeEvent(1, "run_started", { payload: rawPayload } as Omit<Extract<Event, { type: "run_started" }>, "event_id" | "type" | "ts_ns" | "turn">),
  ];
  const result = validateManifest(makeManifest(events));
  // TODO(project-02): runtime PII enforcement must drop or hash encode fields
  // whose effective pii_policy != "unrestricted". The schema is structural.
  assert.equal(result.valid, true, `expected schema to accept; runtime check is out of scope here: ${JSON.stringify(result)}`);
});

const FOURTEEN_EVENT_TYPES: Event["type"][] = [
  "run_started",
  "context_discovered",
  "context_transformed",
  "model_requested",
  "model_completed",
  "tool_planned",
  "tool_started",
  "tool_completed",
  "state_changed",
  "memory_read",
  "memory_written",
  "action_committed",
  "action_recovered",
  "run_finished",
];

for (const t of FOURTEEN_EVENT_TYPES) {
  test(`14-event coverage: ${t} minimal manifest validates`, () => {
    const result = validateManifest(manifestWithEvent(t));
    assert.equal(
      result.valid,
      true,
      `expected valid for ${t}, got: ${JSON.stringify(result, null, 2)}`,
    );
  });
}

test("round-trip: Pi adapter example from 01-manifest-schema-v1.md §9 parses and validates", () => {
  const piSnippet = `{
  "schema":"flowprobe.manifest/v1",
  "session_id":"01HZX3R7K0Q3F4W2M8YJBDX5PE",
  "harness":"pi","harness_version":"0.42.1",
  "recipe":{"name":"pi-coding-agent","commit":"a1f955e9f47fd3379b44f4aace65ab916c80519a",
            "source":"https://github.com/earendil-works/pi/tree/a1f955e9f47fd3379b44f4aace65ab916c80519a"},
  "started_at":"2026-08-26T01:23:45.678Z","flow_probe_version":"0.1.0",
  "events":[
    {"event_id":"evt-001","type":"run_started","ts_ns":1734567425678000000,"turn":0,
     "payload":{"task_id":"task-0001",
                "user_input":{"redacted":true,"hash":"sha256:` + "a".repeat(64) + `","token_estimate":18},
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
                "system_prompt_hash":"sha256:` + "0".repeat(64) + `","included_tokens":430,"excluded_tokens":0,
                "cacheable_tokens":412,"estimated_cost_usd":0.00043,"pii_policy":"aggregate-only"}},
    {"event_id":"evt-005","type":"model_completed","ts_ns":1734567425980000000,"turn":1,
     "payload":{"request_id":"req-9c1f","response_id":"msg_01HZX","model_actual":"claude-haiku-4-5",
                "finish_reason":"end_turn",
                "usage":{"input_tokens":430,"output_tokens":62,"cached_read_tokens":412,"cached_write_tokens":18,"reasoning_tokens":0},
                "latency_ms":170,"cost_usd":0.00041}},
    {"event_id":"evt-006","type":"run_finished","ts_ns":1734567425990000000,"turn":0,
     "payload":{"status":"success",
                "summary_redacted":{"hash":"sha256:` + "c".repeat(64) + `","tokens":18},
                "total_usage":{"input_tokens":430,"output_tokens":62,"cached_read_tokens":412,"cached_write_tokens":18,"tool_calls":0,"sub_agent_calls":0},
                "total_cost_usd":0.00041,"exit_reason":"task_complete"}}
  ]
}`;
  const parsed = JSON.parse(piSnippet);
  const result = validateManifest(parsed);
  assert.equal(
    result.valid,
    true,
    `Pi snippet from §9 should validate; got ${JSON.stringify(result, null, 2)}`,
  );
});
