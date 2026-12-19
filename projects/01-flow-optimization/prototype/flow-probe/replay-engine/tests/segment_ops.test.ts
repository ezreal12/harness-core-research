/*
 * segment_ops.test.ts — exercises removeSegment / replaceSegment /
 * addSegment / redactSegment / applyOps.
 *
 * Verifies:
 *   - the result is a NEW Manifest (no in-place mutation),
 *   - environment.counterfactual === true,
 *   - the modified event stream stays schema-valid
 *     (we re-run validateManifest on the output),
 *   - affected segments are tracked in environment.removed_segment_ids
 *     / transformed_segment_ids / added_segment_ids,
 *   - segment hashes are recomputed via canonical_json + sha256.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { segmentHash } from "../../common/src/hash.ts";
import { canonicalize } from "../../common/src/canonical_json.ts";
import { validateManifest } from "../../schema/src/validator.ts";

import {
  addSegment,
  applyOps,
  redactSegment,
  removeSegment,
  replaceSegment,
} from "../src/segment_ops.ts";
import type {
  ContextDiscoveredEvent,
  ContextTransformedEvent,
  Manifest,
  ModelRequestedEvent,
} from "../../schema/src/types.ts";

import {
  SEGMENT_RETRIEVAL,
  defaultEvents,
  makeContextDiscovered,
  makeContextTransformed,
  makeFixtureManifest,
  makeModelRequested,
} from "./fixture.ts";

function asValid(m: Manifest): void {
  const result = validateManifest(m);
  assert.equal(
    result.valid,
    true,
    `manifest invalid: ${JSON.stringify(result, null, 2)}`,
  );
}

function modelRequestIds(events: readonly { type: string; payload?: { request_id?: string } }[]): string[] {
  return events
    .filter((e) => e.type === "model_requested")
    .map((e) => (e.payload as { request_id: string }).request_id);
}

test("removeSegment: drops events referencing the segment", () => {
  const manifest = makeFixtureManifest();
  const removed = removeSegment(manifest, "seg-0002");
  // No event should reference seg-0002 anymore.
  for (const ev of removed.events) {
    if (ev.type === "context_discovered") {
      assert.ok(!ev.payload.segment_ids.includes("seg-0002"));
    }
    if (ev.type === "context_transformed") {
      assert.notEqual(ev.payload.segment_id, "seg-0002");
    }
    if (ev.type === "model_requested") {
      assert.ok(!ev.payload.segments.includes("seg-0002"));
    }
  }
  assert.equal(removed.environment?.["counterfactual"], true);
  assert.deepEqual(removed.environment?.["removed_segment_ids"], ["seg-0002"]);
  asValid(removed);
});

test("removeSegment: drops model_requested whose segments become empty", () => {
  const events = defaultEvents();
  // Add a single-segment request that becomes orphan after removal.
  const onlySeg = makeModelRequested({
    requestId: "req-only-seg2",
    segments: ["seg-0002"],
    includedTokens: 18,
  });
  const manifest = makeFixtureManifest([...events, onlySeg]);
  const removed = removeSegment(manifest, "seg-0002");
  assert.ok(!modelRequestIds(removed.events).includes("req-only-seg2"));
  asValid(removed);
});

test("replaceSegment: emits context_transformed with re_encode + recomputed hashes", () => {
  const manifest = makeFixtureManifest();
  // Add a pre-existing context_transformed for seg-0002 so the replace
  // op finds it and appends a transform instead of synthesising one.
  const eventsWithTransform = [
    ...defaultEvents(),
    makeContextTransformed(
      "seg-0002",
      "sha256:2222222222222222222222222222222222222222222222222222222222222222",
      "sha256:2222222222222222222222222222222222222222222222222222222222222222",
      18,
      18,
    ),
  ];
  const out = replaceSegment(
    makeFixtureManifest(eventsWithTransform),
    "seg-0002",
    "Hello, world!",
  );
  const transform = out.events.find(
    (e): e is ContextTransformedEvent =>
      e.type === "context_transformed" && e.payload.segment_id === "seg-0002",
  );
  assert.ok(transform, "expected a context_transformed event");
  const lastTransform = transform!.payload.applied_transforms.at(-1);
  assert.ok(lastTransform);
  assert.equal(lastTransform!.kind, "re_encode");
  assert.equal(lastTransform!.reason, "replay.replace_segment");
  // Hashes are recomputed via sha256.
  assert.match(lastTransform!.after_hash, /^sha256:[0-9a-f]{64}$/);
  // Sanity: replacing the same content twice gives the same after_hash.
  const expected = segmentHash("Hello, world!", "replay:seg-0002");
  assert.equal(lastTransform!.after_hash, expected);
  // pii_policy is preserved on the transform payload.
  assert.equal(transform!.payload.pii_policy, "unrestricted");
  assert.equal(out.environment?.["counterfactual"], true);
  assert.deepEqual(out.environment?.["transformed_segment_ids"], ["seg-0002"]);
  asValid(out);
});

test("replaceSegment: synthetic transform when segment is unknown", () => {
  const manifest = makeFixtureManifest();
  const out = replaceSegment(manifest, "seg-unknown", "stub content");
  const transform = out.events.find(
    (e) => e.type === "context_transformed" && e.payload.segment_id === "seg-unknown",
  );
  assert.ok(transform);
  // reason should mention synthetic
  const lastTransform = (transform as ContextTransformedEvent).payload.applied_transforms.at(-1);
  assert.match(lastTransform!.reason, /synthetic/);
  asValid(out);
});

test("addSegment: appends context_discovered event for the new segment", () => {
  const manifest = makeFixtureManifest();
  const out = addSegment(manifest, SEGMENT_RETRIEVAL);
  const discovered = out.events.find(
    (e) =>
      e.type === "context_discovered" &&
      (e as ContextDiscoveredEvent).payload.segment_ids.includes("seg-0003"),
  );
  assert.ok(discovered);
  assert.deepEqual(out.environment?.["added_segment_ids"], ["seg-0003"]);
  assert.equal(out.environment?.["counterfactual"], true);
  asValid(out);
});

test("redactSegment: replaces content with [redacted] and sets local-only policy", () => {
  const manifest = makeFixtureManifest();
  const out = redactSegment(manifest, "seg-0002");
  const transform = out.events.find(
    (e): e is ContextTransformedEvent =>
      e.type === "context_transformed" && e.payload.segment_id === "seg-0002",
  );
  assert.ok(transform);
  assert.equal(transform!.payload.pii_policy, "local-only");
  // The after_hash should match sha256("[redacted]").
  const expected = segmentHash("[redacted]", "replay:seg-0002");
  const last = transform!.payload.applied_transforms.at(-1);
  assert.equal(last!.after_hash, expected);
  asValid(out);
});

test("applyOps: batched redact→replace→add→remove produces consistent result", () => {
  const manifest = makeFixtureManifest();
  const out = applyOps(
    manifest,
    {
      remove: new Set(["seg-0003"]),
      redact: new Set(["seg-0002"]),
      replace: new Map([["seg-0001", "stub"]]),
      add: [SEGMENT_RETRIEVAL],
    },
    "test",
  );
  assert.equal(out.environment?.["counterfactual"], true);
  assert.deepEqual(out.environment?.["removed_segment_ids"], ["seg-0003"]);
  assert.deepEqual(out.environment?.["transformed_segment_ids"], ["seg-0002", "seg-0001"]);
  assert.deepEqual(out.environment?.["added_segment_ids"], ["seg-0003"]);
  assert.equal(out.environment?.["variant"], "test");
  // No event should reference seg-0002 (redact strips it via
  // replaceSegment's transform) - actually the redact transform still
  // records segment_id, so seg-0002 transform is still present. The
  // remove op is what drops events for seg-0003.
  const refsToSeg3 = out.events.filter((e) => {
    if (e.type === "model_requested")
      return (e as ModelRequestedEvent).payload.segments.includes("seg-0003");
    if (e.type === "context_discovered")
      return (e as ContextDiscoveredEvent).payload.segment_ids.includes("seg-0003");
    return false;
  });
  // Original seg-0003 references should be gone, but the synthetic
  // addSegment event reintroduces one context_discovered entry.
  assert.equal(refsToSeg3.length, 1);
  assert.equal(refsToSeg3[0]!.type, "context_discovered");
  asValid(out);
});

test("applyOps: result does not mutate the original manifest", () => {
  const manifest = makeFixtureManifest();
  const before = canonicalize(manifest);
  applyOps(
    manifest,
    {
      remove: new Set(["seg-0001"]),
      redact: new Set(),
      replace: new Map(),
      add: [],
    },
    "x",
  );
  const after = canonicalize(manifest);
  assert.equal(after, before);
});

test("removeSegment: drops context_transformed for the removed segment", () => {
  const events = [
    ...defaultEvents(),
    makeContextTransformed(
      "seg-0003",
      "sha256:3333333333333333333333333333333333333333333333333333333333333333",
      "sha256:9999999999999999999999999999999999999999999999999999999999999999",
      96,
      96,
    ),
  ];
  const manifest = makeFixtureManifest(events);
  const out = removeSegment(manifest, "seg-0003");
  const transformsForSeg3 = out.events.filter(
    (e) =>
      e.type === "context_transformed" &&
      e.payload.segment_id === "seg-0003",
  );
  assert.equal(transformsForSeg3.length, 0);
  asValid(out);
});
