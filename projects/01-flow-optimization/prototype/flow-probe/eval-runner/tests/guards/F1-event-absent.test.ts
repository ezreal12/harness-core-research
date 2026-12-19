/*
 * F1-event-absent.test.ts — guard tests for failure mode F1.
 *
 * F1 (per `references/round-1/04-first-task-suite.md` §6):
 *   An expected event is missing from the manifest but the absence
 *   is not recorded in the `events_absent` envelope meta-field →
 *   silent failure. The eval-runner should flag this in
 *   `optionalAbsentUnmarked`. When the absence IS recorded, the
 *   runner must NOT flag (per §5.3).
 *
 *   Required events (run_started, …) missing entirely → ALWAYS a
 *   hard failure, regardless of `events_absent`.
 *
 * These tests lock in the contract so that a future regression in
 * `checkEventCoverage` that loses the silent-failure branch is
 * caught.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { checkEventCoverage } from "../../src/event_coverage.ts";
import {
  makeFullManifest,
  makeMinimalManifest,
} from "../_fixtures.ts";
import type { EventType, Manifest } from "../../../schema/src/types.ts";

function deriveReason(result: ReturnType<typeof checkEventCoverage>): string | null {
  if (result.requiredAbsent.length > 0) {
    const e = result.requiredAbsent[0];
    return e ? `${e} absent (required, not optional)` : "required event absent";
  }
  if (result.optionalAbsentUnmarked.length > 0) {
    const e = result.optionalAbsentUnmarked[0];
    return e ? `${e} absent and not marked` : "optional event silently absent";
  }
  return null;
}

test("F1: manifest missing memory_read but events_absent=['memory_read'] → passed=true", () => {
  const m = makeMinimalManifest();
  const absent: EventType[] = [
    "memory_read",
    "memory_written",
    "state_changed",
    "action_recovered",
  ];
  (m as unknown as { events_absent: EventType[] }).events_absent = absent;
  const result = checkEventCoverage(m);
  assert.equal(result.passed, true, `expected pass; got ${JSON.stringify(result)}`);
  assert.ok(result.optionalAbsentMarked.includes("memory_read"));
  assert.equal(result.optionalAbsentUnmarked.length, 0);
  assert.equal(deriveReason(result), null);
});

test("F1: manifest missing memory_read WITHOUT events_absent → passed=false; reason 'memory_read absent and not marked'", () => {
  const m = makeMinimalManifest();
  const result = checkEventCoverage(m);
  assert.equal(result.passed, false);
  assert.ok(
    result.optionalAbsentUnmarked.includes("memory_read"),
    `expected memory_read in optionalAbsentUnmarked; got ${JSON.stringify(result.optionalAbsentUnmarked)}`,
  );
  // The runner returns the *classification* (which array the event landed in);
  // the human-readable reason is derived from that classification.
  const reason = deriveReason(result);
  assert.ok(reason, "expected a derived reason for the unmarked absence");
  assert.match(reason, /memory_read absent and not marked/);
});

test("F1: full 14-event manifest → passed=true; absent=[]; covered.length=14", () => {
  const m = makeFullManifest();
  const result = checkEventCoverage(m);
  assert.equal(result.passed, true);
  assert.deepEqual(result.absent, []);
  assert.equal(result.covered.length, 14);
  assert.equal(deriveReason(result), null);
});

test("F1: missing required run_started → passed=false (critical, not optional)", () => {
  const m = makeFullManifest();
  m.events = m.events.filter((e) => e.type !== "run_started");
  const result = checkEventCoverage(m);
  assert.equal(result.passed, false);
  assert.ok(
    result.requiredAbsent.includes("run_started"),
    `expected run_started in requiredAbsent; got ${JSON.stringify(result.requiredAbsent)}`,
  );
  // Critically: events_absent cannot rescue a missing required event.
  (m as unknown as { events_absent: EventType[] }).events_absent = [
    "run_started",
  ];
  const result2 = checkEventCoverage(m);
  assert.equal(
    result2.passed,
    false,
    "events_absent must NOT excuse a missing required event",
  );
  assert.ok(result2.requiredAbsent.includes("run_started"));
  const reason = deriveReason(result2);
  assert.ok(reason);
  assert.match(reason, /run_started absent \(required/);
});
