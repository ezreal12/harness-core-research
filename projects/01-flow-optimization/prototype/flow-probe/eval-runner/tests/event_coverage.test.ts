/*
 * event_coverage.test.ts — 14-event coverage tests.
 *
 * The runner splits the 14 events into:
 *   - required (must appear in any complete run)
 *   - optional (may be absent, but absence must be explicit via the
 *     `events_absent` meta-field per §5.3)
 *
 * The two important cases:
 *
 *   1. full 14-event manifest → all required covered, no silent absences
 *   2. minimal manifest       → required covered, optional absent + UNmarked → fail
 *   3. minimal + events_absent metadata → required covered, optional absent + marked → pass
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { checkEventCoverage } from "../src/event_coverage.ts";
import { OPTIONAL_EVENTS, REQUIRED_EVENTS } from "../src/types.ts";
import {
  makeFullManifest,
  makeManifestWith,
  makeMinimalManifest,
} from "./_fixtures.ts";
import type {
  ContextDiscoveredEvent,
  Event,
} from "../../schema/src/types.ts";

test("required event set is exactly the 10 listed in §5.3", () => {
  assert.deepEqual(
    [...REQUIRED_EVENTS].sort(),
    [
      "action_committed",
      "context_discovered",
      "context_transformed",
      "model_completed",
      "model_requested",
      "run_finished",
      "run_started",
      "tool_completed",
      "tool_planned",
      "tool_started",
    ].sort(),
  );
});

test("optional event set is memory_read/memory_written/state_changed/action_recovered", () => {
  assert.deepEqual(
    [...OPTIONAL_EVENTS].sort(),
    ["action_recovered", "memory_read", "memory_written", "state_changed"].sort(),
  );
});

test("full 14-event manifest passes with every event covered", () => {
  const m = makeFullManifest();
  const result = checkEventCoverage(m);
  assert.deepEqual(result.requiredAbsent, []);
  assert.deepEqual(result.optionalAbsent, []);
  assert.deepEqual(result.optionalAbsentUnmarked, []);
  assert.equal(result.passed, true);
  assert.equal(result.covered.length, 14);
});

test("minimal manifest: required present, optional absent (unmarked) → fail", () => {
  const m = makeMinimalManifest();
  const result = checkEventCoverage(m);
  assert.deepEqual(result.requiredAbsent, []);
  assert.equal(result.optionalAbsentUnmarked.length, 4);
  assert.equal(result.passed, false);
});

test("minimal manifest + events_absent meta-field → pass", () => {
  const m = makeMinimalManifest();
  (m as unknown as { events_absent: string[] }).events_absent = [
    "memory_read",
    "memory_written",
    "state_changed",
    "action_recovered",
  ];
  const result = checkEventCoverage(m);
  assert.equal(result.passed, true);
  assert.equal(result.optionalAbsentMarked.length, 4);
  assert.equal(result.optionalAbsentUnmarked.length, 0);
});

test("missing required event surfaces in requiredAbsent", () => {
  const m = makeFullManifest();
  m.events = m.events.filter((e) => e.type !== "action_committed");
  void m.events satisfies Event[];
  const result = checkEventCoverage(m);
  assert.deepEqual(result.requiredAbsent, ["action_committed"]);
  assert.equal(result.passed, false);
});

test("partial events_absent (one optional unmarked) → fail", () => {
  const m = makeMinimalManifest();
  (m as unknown as { events_absent: string[] }).events_absent = [
    "memory_read",
    "memory_written",
    "state_changed",
  ];
  const result = checkEventCoverage(m);
  assert.equal(result.optionalAbsentUnmarked.length, 1);
  assert.equal(result.optionalAbsentUnmarked[0], "action_recovered");
  assert.equal(result.passed, false);
});

test("absent_events (alternative spelling) is also honoured", () => {
  const m = makeMinimalManifest();
  (m as unknown as { absent_events: string[] }).absent_events = [
    "memory_read",
    "memory_written",
    "state_changed",
    "action_recovered",
  ];
  const result = checkEventCoverage(m);
  assert.equal(result.passed, true);
});

test("empty manifest: all required absent, all optional unmarked", () => {
  const m = makeFullManifest();
  m.events = [];
  const result = checkEventCoverage(m);
  assert.equal(result.requiredAbsent.length, REQUIRED_EVENTS.length);
  assert.equal(result.optionalAbsentUnmarked.length, OPTIONAL_EVENTS.length);
  assert.equal(result.passed, false);
});

test("context_discovered events count toward coverage even with 0 tokens", () => {
  const m = makeMinimalManifest();
  // Drop everything that isn't a required event, then add a synthetic
  // zero-token context_discovered to ensure presence detection works
  // for empty payloads.
  const requiredEvents = m.events.filter((e) =>
    REQUIRED_EVENTS.includes(e.type as (typeof REQUIRED_EVENTS)[number]),
  );
  const zeroDiscovered: ContextDiscoveredEvent = {
    event_id: "evt-zero",
    type: "context_discovered",
    ts_ns: 1_734_567_426_999_000_000,
    turn: 0,
    payload: { source: "user", count: 0, candidate_tokens: 0, segment_ids: [] },
  };
  const result = checkEventCoverage(
    makeManifestWith([...requiredEvents, zeroDiscovered]),
  );
  assert.equal(result.passed, false);
  assert.ok(result.requiredCovered.includes("context_discovered"));
});
