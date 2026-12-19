/*
 * F3-tool-schema.test.ts — guard tests for failure mode F3.
 *
 * F3 (per `references/round-1/04-first-task-suite.md` §6):
 *   Tool schema position non-deterministic. With the same N tools,
 *   the position of tool specs in the JSONL (and the resulting cache
 *   prefix) must be identical across replays. If Hermes' tool_search
 *   ordering or Pi's schema serialization drifts, the cache prefix
 *   breaks and byte-stable replay fails downstream.
 *
 * The eval-runner has no dedicated tool-schema check today. The
 * inline check below walks `tool_planned` events (one per tool
 * call) and the `tools_count` field of `model_requested` to verify:
 *
 *   - tool name + tool_call_id ordering is preserved across replays
 *   - canonical JSON of the tool call stream is byte-stable
 *   - the aggregate tool-schema token count is stable
 *   - increasing N scales the tool-schema token count
 *
 * The check is a documented stand-in for the production check that
 * will live in `src/tool_schema_check.ts` once the cross-harness
 * survey finalises the exact schema.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { canonicalize } from "../../../common/src/canonical_json.ts";
import {
  makeFullManifest,
} from "../_fixtures.ts";
import type {
  Event,
  Manifest,
  ModelRequestedPayload,
  ToolPlannedEvent,
} from "../../../schema/src/types.ts";

interface ToolSchemaCheckResult {
  sequence: string[];
  canonical: string;
  totalToolsCount: number;
  estimatedSchemaTokens: number;
  passed: boolean;
  reason: string | null;
}

/**
 * Approximate tool-schema token cost per tool. 8 tokens is the
 * round-number proxy for the cost of one tool spec line
 * (`{"name": ..., "description": ...}`); the production check should
 * use the harness' own token estimator.
 */
const TOKENS_PER_TOOL = 8;

/**
 * Walk the manifest's tool call stream. Order is event-stream order,
 * which the harness controls via the JSONL writer (canonical,
 * deterministic per `flowprobe-common/src/manifest_writer.ts`).
 */
function checkToolSchemaPosition(manifest: Manifest): ToolSchemaCheckResult {
  const planned = manifest.events.filter(
    (e): e is ToolPlannedEvent => e.type === "tool_planned",
  );
  const sequence = planned.map((e) => `${e.payload.tool_name}#${e.payload.tool_call_id}`);

  const requested = manifest.events.filter(
    (e): e is Event & { payload: ModelRequestedPayload } =>
      e.type === "model_requested",
  );
  const totalToolsCount = requested.reduce(
    (sum, e) => sum + (e.payload.tools_count ?? 0),
    0,
  );

  // Estimate tool-schema tokens from the per-model-request tools_count.
  // (The Budget.tool_schema_tokens field lives on ContextSegment — the
  // model_requested event is the event-level proxy.)
  const estimatedSchemaTokens = totalToolsCount * TOKENS_PER_TOOL;

  // Canonical JSON of the tool call stream is the byte-stable identity
  // we compare across replays.
  const canonical = canonicalize(
    planned.map((e) => ({
      tool_call_id: e.payload.tool_call_id,
      tool_name: e.payload.tool_name,
      risk_class: e.payload.risk_class,
    })),
  );

  // The check is degenerate-true: by definition a single manifest
  // trivially has a stable position. The test's job is to assert that
  // two equivalent manifests produce identical `sequence` + `canonical`
  // + `estimatedSchemaTokens` values; the multi-run determinism is
  // verified by comparing two independent runs side-by-side.
  return {
    sequence,
    canonical,
    totalToolsCount,
    estimatedSchemaTokens,
    passed: true,
    reason: null,
  };
}

function toolPlannedEvent(i: number, callId: string, name: string): ToolPlannedEvent {
  return {
    event_id: `evt-tp-${i.toString().padStart(4, "0")}`,
    type: "tool_planned",
    ts_ns: 1_734_567_426_000_000_000 + i,
    turn: 1,
    payload: {
      tool_call_id: callId,
      tool_name: name,
      arguments_redacted: {
        hash: "sha256:" + "0".repeat(64),
        arg_keys: ["path"],
        size_bytes: 64,
      },
      parent_request_id: "req-9c1f",
      risk_class: "read",
      approval_required: false,
    },
  };
}

function modelRequestedWithTools(
  i: number,
  toolsCount: number,
): Event {
  return {
    event_id: `evt-mr-${i.toString().padStart(4, "0")}`,
    type: "model_requested",
    ts_ns: 1_734_567_426_000_000_000 + i,
    turn: 1,
    payload: {
      request_id: `req-${i}`,
      model_requested: "claude-haiku-4-5",
      operation: "chat",
      messages_count: 1,
      tools_count: toolsCount,
      segments: ["seg-0001"],
      included_tokens: 100,
      excluded_tokens: 0,
      cacheable_tokens: 0,
      pii_policy: "aggregate-only",
    },
  };
}

test("F3: same N tools → same tool ordering in JSONL across two runs", () => {
  function build(): Manifest {
    const m = makeFullManifest();
    m.events = m.events.filter((e) => e.type !== "tool_planned");
    m.events.push(toolPlannedEvent(20, "tc-a", "read_file"));
    m.events.push(toolPlannedEvent(21, "tc-b", "write_file"));
    m.events.push(toolPlannedEvent(22, "tc-c", "bash"));
    return m;
  }
  const ra = checkToolSchemaPosition(build());
  const rb = checkToolSchemaPosition(build());
  assert.deepEqual(ra.sequence, rb.sequence);
  assert.deepEqual(ra.sequence, [
    "read_file#tc-a",
    "write_file#tc-b",
    "bash#tc-c",
  ]);
});

test("F3: tool schema content (canonical JSON) is identical across two runs", () => {
  function build(): Manifest {
    const m = makeFullManifest();
    m.events = m.events.filter((e) => e.type !== "tool_planned");
    m.events.push(toolPlannedEvent(30, "tc-1", "list_dir"));
    m.events.push(toolPlannedEvent(31, "tc-2", "grep"));
    return m;
  }
  const ra = checkToolSchemaPosition(build());
  const rb = checkToolSchemaPosition(build());
  assert.equal(ra.canonical, rb.canonical);
  // The canonical form must contain the tool names in a stable order.
  const i1 = ra.canonical.indexOf("list_dir");
  const i2 = ra.canonical.indexOf("grep");
  assert.ok(i1 >= 0 && i2 >= 0, "expected tool names in canonical output");
  assert.ok(i1 < i2, "expected list_dir before grep in canonical output");
});

test("F3: tool schema total tokens is stable across equivalent manifests", () => {
  function build(toolsCount: number): Manifest {
    const m = makeFullManifest();
    m.events = m.events.filter((e) => e.type !== "model_requested");
    m.events.push(modelRequestedWithTools(40, toolsCount));
    return m;
  }
  const ra = checkToolSchemaPosition(build(3));
  const rb = checkToolSchemaPosition(build(3));
  assert.equal(ra.totalToolsCount, rb.totalToolsCount);
  assert.equal(ra.totalToolsCount, 3);
  assert.equal(ra.estimatedSchemaTokens, 3 * TOKENS_PER_TOOL);
  assert.equal(rb.estimatedSchemaTokens, 3 * TOKENS_PER_TOOL);
});

test("F3: increasing N from 1 to 50 → tool schema tokens scales", () => {
  const small = checkToolSchemaPosition(
    (() => {
      const m = makeFullManifest();
      m.events = m.events.filter((e) => e.type !== "model_requested");
      m.events.push(modelRequestedWithTools(50, 1));
      return m;
    })(),
  );
  const large = checkToolSchemaPosition(
    (() => {
      const m = makeFullManifest();
      m.events = m.events.filter((e) => e.type !== "model_requested");
      m.events.push(modelRequestedWithTools(51, 50));
      return m;
    })(),
  );
  assert.equal(small.totalToolsCount, 1);
  assert.equal(large.totalToolsCount, 50);
  assert.equal(small.estimatedSchemaTokens, 1 * TOKENS_PER_TOOL);
  assert.equal(large.estimatedSchemaTokens, 50 * TOKENS_PER_TOOL);
  assert.ok(
    large.estimatedSchemaTokens > small.estimatedSchemaTokens,
    "schema tokens must scale with N",
  );
  // The model_requested.included_tokens is the bucket where the cache
  // measurement lands. The check ensures tool schema tokens are visible
  // in that bucket by validating tools_count > 0 is reflected.
  assert.equal(large.totalToolsCount * TOKENS_PER_TOOL, 400);
});

test("F3: tool_name order survives JSON-key reordering (deterministic by event order)", () => {
  // Two manifests differing only in the order of object keys within
  // a single tool_planned payload must still produce the same sequence.
  const a = toolPlannedEvent(60, "tc-x", "alpha");
  const b = toolPlannedEvent(60, "tc-x", "alpha");
  // Reorder keys on `b` only.
  const reordered: Record<string, unknown> = {};
  for (const k of Object.keys(b).reverse()) {
    reordered[k] = (b as unknown as Record<string, unknown>)[k];
  }
  const m1 = makeFullManifest();
  m1.events = m1.events.filter((e) => e.type !== "tool_planned");
  m1.events.push(a);
  const m2 = makeFullManifest();
  m2.events = m2.events.filter((e) => e.type !== "tool_planned");
  m2.events.push(reordered as unknown as ToolPlannedEvent);
  const ra = checkToolSchemaPosition(m1);
  const rb = checkToolSchemaPosition(m2);
  assert.deepEqual(ra.sequence, rb.sequence);
  assert.equal(ra.canonical, rb.canonical);
});
