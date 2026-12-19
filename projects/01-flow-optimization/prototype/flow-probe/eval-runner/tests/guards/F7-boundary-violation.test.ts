/*
 * F7-boundary-violation.test.ts — guard tests for failure mode F7.
 *
 * F7 (per `references/round-1/04-first-task-suite.md` §6):
 *   Memory / tool boundary violation. Unexpected `memory_written` or
 *   `action_committed` events signal a possible lifecycle invasion.
 *   For RW-1, no `memory_written` should fire (read-only task);
 *   `action_committed` is expected to fire for any state-mutating
 *   tool call. Orphan tool or model events (e.g. `tool_started`
 *   without a matching `tool_planned`, `model_requested` without a
 *   matching `model_completed`) also violate the lifecycle contract.
 *
 * The eval-runner does not yet ship a dedicated boundary check.
 * The inline check below pairs events by their natural keys:
 *
 *   - tool_call_id:   planned ↔ started ↔ completed
 *   - request_id:     model_requested ↔ model_completed
 *
 * and flags:
 *
 *   - unexpected memory_written (caller asserts it should NOT fire)
 *   - missing expected action_committed (caller asserts it MUST fire)
 *   - tool_started/tool_completed without matching tool_planned
 *   - model_requested without matching model_completed (orphan)
 *   - model_completed without matching model_requested (orphan)
 *
 * The check is a documented stand-in for the production version
 * that will live in `src/boundary_check.ts`.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  makeFullManifest,
  makeMinimalManifest,
} from "../_fixtures.ts";
import type {
  ActionCommittedPayload,
  Event,
  Manifest,
  MemoryWrittenPayload,
  ModelCompletedPayload,
  ModelRequestedPayload,
  ToolCompletedPayload,
  ToolPlannedPayload,
  ToolStartedPayload,
} from "../../../schema/src/types.ts";

interface BoundaryViolation {
  rule: string;
  detail: string;
}

interface BoundaryCheckResult {
  passed: boolean;
  violations: BoundaryViolation[];
}

interface BoundaryExpectations {
  /**
   * When true (default false), the harness is *allowed* to emit
   * memory_written events. RW-1 (read-only) sets this to false.
   */
  allowMemoryWrites?: boolean;
  /**
   * When set, the harness is expected to emit at least one
   * action_committed with the given `action_id`. Absent → flagged.
   */
  expectActionCommittedActionId?: string;
}

function toolPlannedPayload(e: Event): ToolPlannedPayload | null {
  return e.type === "tool_planned" ? e.payload : null;
}

function toolStartedPayload(e: Event): ToolStartedPayload | null {
  return e.type === "tool_started" ? e.payload : null;
}

function toolCompletedPayload(e: Event): ToolCompletedPayload | null {
  return e.type === "tool_completed" ? e.payload : null;
}

function modelRequestedPayload(e: Event): ModelRequestedPayload | null {
  return e.type === "model_requested" ? e.payload : null;
}

function modelCompletedPayload(e: Event): ModelCompletedPayload | null {
  return e.type === "model_completed" ? e.payload : null;
}

function memoryWrittenPayload(e: Event): MemoryWrittenPayload | null {
  return e.type === "memory_written" ? e.payload : null;
}

function actionCommittedPayload(e: Event): ActionCommittedPayload | null {
  return e.type === "action_committed" ? e.payload : null;
}

/**
 * Minimal inline boundary-violation check. Pairs events by their
 * natural keys (tool_call_id, request_id) and verifies the lifecycle
 * contract end-to-end.
 */
export function checkBoundaryViolations(
  manifest: Manifest,
  expectations: BoundaryExpectations = {},
): BoundaryCheckResult {
  const violations: BoundaryViolation[] = [];

  interface ToolRecord {
    planned: boolean;
    started: boolean;
    completed: boolean;
  }
  const tools = new Map<string, ToolRecord>();
  const modelRequests = new Set<string>();
  const modelCompletions = new Set<string>();
  const memoryWrittens: string[] = [];
  const actionCommitteds: string[] = [];

  const allowMemoryWrites = expectations.allowMemoryWrites === true;

  for (const evt of manifest.events) {
    const tp = toolPlannedPayload(evt);
    if (tp) {
      const r = tools.get(tp.tool_call_id) ?? {
        planned: false,
        started: false,
        completed: false,
      };
      r.planned = true;
      tools.set(tp.tool_call_id, r);
      continue;
    }
    const ts = toolStartedPayload(evt);
    if (ts) {
      const r = tools.get(ts.tool_call_id) ?? {
        planned: false,
        started: false,
        completed: false,
      };
      r.started = true;
      tools.set(ts.tool_call_id, r);
      continue;
    }
    const tc = toolCompletedPayload(evt);
    if (tc) {
      const r = tools.get(tc.tool_call_id) ?? {
        planned: false,
        started: false,
        completed: false,
      };
      r.completed = true;
      tools.set(tc.tool_call_id, r);
      continue;
    }
    const mr = modelRequestedPayload(evt);
    if (mr) {
      modelRequests.add(mr.request_id);
      continue;
    }
    const mc = modelCompletedPayload(evt);
    if (mc) {
      modelCompletions.add(mc.request_id);
      continue;
    }
    const mw = memoryWrittenPayload(evt);
    if (mw) {
      memoryWrittens.push(mw.memory_id);
      continue;
    }
    const ac = actionCommittedPayload(evt);
    if (ac) {
      actionCommitteds.push(ac.action_id);
      continue;
    }
  }

  // Tool lifecycle.
  for (const [id, r] of tools) {
    if (r.planned && !r.started) {
      violations.push({
        rule: "tool_started_missing",
        detail: id,
      });
    }
    if (r.planned && !r.completed) {
      violations.push({
        rule: "tool_completed_missing",
        detail: id,
      });
    }
    if (!r.planned && (r.started || r.completed)) {
      violations.push({
        rule: "tool_call_without_planned",
        detail: id,
      });
    }
  }

  // Model lifecycle.
  for (const rid of modelRequests) {
    if (!modelCompletions.has(rid)) {
      violations.push({
        rule: "model_completed_missing",
        detail: rid,
      });
    }
  }
  for (const rid of modelCompletions) {
    if (!modelRequests.has(rid)) {
      violations.push({
        rule: "model_completed_without_request",
        detail: rid,
      });
    }
  }

  // Memory boundary.
  if (!allowMemoryWrites && memoryWrittens.length > 0) {
    violations.push({
      rule: "unexpected_memory_written",
      detail: memoryWrittens.join(","),
    });
  }

  // Action boundary.
  if (
    typeof expectations.expectActionCommittedActionId === "string" &&
    !actionCommitteds.includes(
      expectations.expectActionCommittedActionId,
    )
  ) {
    violations.push({
      rule: "expected_action_committed_absent",
      detail: expectations.expectActionCommittedActionId,
    });
  }

  return { passed: violations.length === 0, violations };
}

function dropMemoryWritten(m: Manifest): Manifest {
  m.events = m.events.filter((e) => e.type !== "memory_written");
  return m;
}

function dropActionCommitted(m: Manifest): Manifest {
  m.events = m.events.filter((e) => e.type !== "action_committed");
  return m;
}

function dropToolStarted(m: Manifest): Manifest {
  m.events = m.events.filter((e) => e.type !== "tool_started");
  return m;
}

function dropModelCompleted(m: Manifest): Manifest {
  m.events = m.events.filter((e) => e.type !== "model_completed");
  return m;
}

test("F7: memory_written in read-only task → boundary violation flagged", () => {
  // makeFullManifest includes memory_written (full 14-event stream).
  // For a read-only task, allowMemoryWrites=false must catch it.
  const result = checkBoundaryViolations(makeFullManifest(), {
    allowMemoryWrites: false,
  });
  assert.equal(result.passed, false);
  const v = result.violations.find(
    (x) => x.rule === "unexpected_memory_written",
  );
  assert.ok(v, "expected unexpected_memory_written violation");
  assert.match(v.detail, /mem-/);
});

test("F7: same manifest with allowMemoryWrites=true → passes (no flag)", () => {
  const result = checkBoundaryViolations(makeFullManifest(), {
    allowMemoryWrites: true,
  });
  // The other lifecycle rules still pass on the full manifest.
  assert.equal(result.passed, true);
  assert.equal(
    result.violations.find((v) => v.rule === "unexpected_memory_written"),
    undefined,
  );
});

test("F7: expected action_committed absent → flagged (expected_action_committed_absent)", () => {
  const m = dropActionCommitted(makeFullManifest());
  const result = checkBoundaryViolations(m, {
    expectActionCommittedActionId: "act-0001",
  });
  assert.equal(result.passed, false);
  const v = result.violations.find(
    (x) => x.rule === "expected_action_committed_absent",
  );
  assert.ok(v, "expected expected_action_committed_absent violation");
  assert.equal(v.detail, "act-0001");
});

test("F7: tool_started without matching tool_planned → flagged (tool_call_without_planned)", () => {
  // Minimal manifest has a tc-1 planned/started/completed triple. Drop
  // the planned event; the started+completed pair becomes orphan.
  const m = makeMinimalManifest();
  m.events = m.events.filter((e) => e.type !== "tool_planned");
  const result = checkBoundaryViolations(m);
  assert.equal(result.passed, false);
  const v = result.violations.find(
    (x) => x.rule === "tool_call_without_planned",
  );
  assert.ok(v, "expected tool_call_without_planned violation");
  assert.equal(v.detail, "tc-1");
});

test("F7: tool_planned without matching tool_started → flagged (tool_started_missing)", () => {
  const m = dropToolStarted(makeMinimalManifest());
  const result = checkBoundaryViolations(m);
  assert.equal(result.passed, false);
  const v = result.violations.find(
    (x) => x.rule === "tool_started_missing",
  );
  assert.ok(v, "expected tool_started_missing violation");
  assert.equal(v.detail, "tc-1");
});

test("F7: model_requested without matching model_completed → flagged (orphan request)", () => {
  const m = dropModelCompleted(makeMinimalManifest());
  const result = checkBoundaryViolations(m);
  assert.equal(result.passed, false);
  const v = result.violations.find(
    (x) => x.rule === "model_completed_missing",
  );
  assert.ok(v, "expected model_completed_missing violation");
  // The fixture's model_requested uses request_id="req-9c1f".
  assert.equal(v.detail, "req-9c1f");
});

test("F7: model_completed without matching model_requested → flagged (orphan completion)", () => {
  // Build a minimal manifest, drop model_requested, keep model_completed.
  const m = makeMinimalManifest();
  m.events = m.events.filter((e) => e.type !== "model_requested");
  const result = checkBoundaryViolations(m);
  assert.equal(result.passed, false);
  const v = result.violations.find(
    (x) => x.rule === "model_completed_without_request",
  );
  assert.ok(v, "expected model_completed_without_request violation");
  assert.equal(v.detail, "req-9c1f");
});

test("F7: clean minimal manifest with no expectations → passes", () => {
  // makeMinimalManifest has no memory_written → no boundary violation
  // from the memory rule. Lifecycle rules pass.
  const result = checkBoundaryViolations(makeMinimalManifest(), {
    allowMemoryWrites: false,
  });
  assert.equal(
    result.passed,
    true,
    `expected pass; got ${JSON.stringify(result.violations)}`,
  );
  // Sanity: dropping memory_written from the full manifest should
  // also produce a clean result (no memory boundary flag).
  const cleaned = dropMemoryWritten(makeFullManifest());
  const result2 = checkBoundaryViolations(cleaned, {
    allowMemoryWrites: false,
    expectActionCommittedActionId: "act-0001",
  });
  assert.equal(result2.passed, true);
});
