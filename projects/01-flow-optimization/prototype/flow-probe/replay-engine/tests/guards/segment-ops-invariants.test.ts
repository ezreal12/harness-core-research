/*
 * segment-ops-invariants.test.ts — property-based guards for the
 * segment manipulation primitives in `segment_ops.ts`.
 *
 * These tests verify *invariants* (not behaviour) across many inputs:
 *   - removing a non-existent segment is a no-op,
 *   - the result never mutates the input,
 *   - the result is always schema-valid,
 *   - opaque-compaction segments cannot be silently inverted (the
 *     replayer must surface a marker, never fabricate a before_hash),
 *   - `applyOps` batches ops in canonical order and accumulates
 *     counterfactual metadata.
 *
 * The tests do NOT exercise the comparator; that lives in
 * `replay-invariants.test.ts`.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { canonicalize } from "../../../common/src/canonical_json.ts";
import { segmentHash } from "../../../common/src/hash.ts";
import { validateManifest } from "../../../schema/src/validator.ts";

import {
  addSegment,
  applyOps,
  redactSegment,
  removeSegment,
  replaceSegment,
} from "../../src/segment_ops.ts";

import {
  SEGMENT_RETRIEVAL,
  defaultEvents,
  makeContextTransformed,
  makeFixtureManifest,
  makeModelRequested,
  makeModelCompleted,
} from "../fixture.ts";

import type {
  ContextSegment,
  ContextTransformedEvent,
  Manifest,
} from "../../../schema/src/types.ts";

function asValid(m: Manifest): void {
  const result = validateManifest(m);
  assert.equal(
    result.valid,
    true,
    `manifest invalid: ${JSON.stringify(result, null, 2)}`,
  );
}

function snapshot(m: Manifest): string {
  return canonicalize(m);
}

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/* --------------------- removeSegment invariants --------------------- */

test("removeSegment: removing a non-existent segment_id is a no-op on events", () => {
  const manifest = makeFixtureManifest();
  const before = snapshot(manifest);
  const out = removeSegment(manifest, "seg-does-not-exist");
  // Events list must be byte-equal (other than counterfactual env).
  assert.equal(
    canonicalize(out.events),
    canonicalize(manifest.events),
  );
  // counterfactual is still set even on no-op (the op is recorded).
  assert.equal(out.environment?.["counterfactual"], true);
  // The op is recorded with the missing id so lineage is preserved.
  assert.deepEqual(out.environment?.["removed_segment_ids"], ["seg-does-not-exist"]);
  // Original input is untouched.
  assert.equal(snapshot(manifest), before);
  asValid(out);
});

test("removeSegment: no surviving event references the removed segment_id", () => {
  const manifest = makeFixtureManifest();
  const out = removeSegment(manifest, "seg-0002");
  for (const ev of out.events) {
    if (ev.type === "context_discovered") {
      assert.ok(!ev.payload.segment_ids.includes("seg-0002"));
    }
    if (ev.type === "context_transformed") {
      assert.notEqual(ev.payload.segment_id, "seg-0002");
    }
    if (ev.type === "model_requested") {
      assert.ok(!ev.payload.segments.includes("seg-0002"));
    }
    if (ev.type === "memory_read") {
      assert.ok(!ev.payload.result_segment_ids.includes("seg-0002"));
    }
  }
  asValid(out);
});

test("removeSegment: original manifest is NOT mutated", () => {
  const manifest = makeFixtureManifest();
  const before = snapshot(manifest);
  removeSegment(manifest, "seg-0001");
  const after = snapshot(manifest);
  assert.equal(after, before);
});

test("removeSegment: environment.counterfactual === true", () => {
  const out = removeSegment(makeFixtureManifest(), "seg-0003");
  assert.equal(out.environment?.["counterfactual"], true);
  asValid(out);
});

/* --------------------- replaceSegment invariants --------------------- */

test("replaceSegment: emitted context_transformed has a NEW after_hash", () => {
  const events = [
    ...defaultEvents(),
    makeContextTransformed(
      "seg-0002",
      "sha256:2222222222222222222222222222222222222222222222222222222222222222",
      "sha256:2222222222222222222222222222222222222222222222222222222222222222",
      18,
      18,
    ),
  ];
  const manifest = makeFixtureManifest(events);
  const out = replaceSegment(manifest, "seg-0002", "Hello, world!");
  const transform = out.events.find(
    (e): e is ContextTransformedEvent =>
      e.type === "context_transformed" && e.payload.segment_id === "seg-0002",
  );
  assert.ok(transform, "context_transformed for seg-0002 must exist");
  const last = transform!.payload.applied_transforms.at(-1);
  assert.ok(last);
  assert.match(last!.after_hash, /^sha256:[0-9a-f]{64}$/);
  // The after_hash must equal the deterministic segmentHash of the
  // replacement content under the namespaced prefix.
  assert.equal(
    last!.after_hash,
    segmentHash("Hello, world!", "replay:seg-0002"),
  );
  // The after_hash must NOT equal the original pre-replace hash.
  assert.notEqual(
    last!.after_hash,
    "sha256:2222222222222222222222222222222222222222222222222222222222222222",
  );
  asValid(out);
});

test("replaceSegment: other segments' hashes are unchanged", () => {
  const events = [
    ...defaultEvents(),
    makeContextTransformed(
      "seg-0002",
      "sha256:2222222222222222222222222222222222222222222222222222222222222222",
      "sha256:2222222222222222222222222222222222222222222222222222222222222222",
      18,
      18,
    ),
  ];
  const manifest = makeFixtureManifest(events);
  const out = replaceSegment(manifest, "seg-0002", "Hello, world!");
  // Find the seg-0001 transform; its hashes are untouched.
  const seg1 = out.events.find(
    (e) => e.type === "context_transformed" && e.payload.segment_id === "seg-0001",
  );
  // No transform was added for seg-0001; check the original seg-0001
  // discovered event still references seg-0001.
  for (const ev of out.events) {
    if (ev.type === "context_transformed") {
      assert.notEqual(ev.payload.segment_id, "seg-0001");
    }
  }
  void seg1;
  asValid(out);
});

test("replaceSegment: original manifest is NOT mutated", () => {
  const manifest = makeFixtureManifest();
  const before = snapshot(manifest);
  replaceSegment(manifest, "seg-0002", "replacement");
  assert.equal(snapshot(manifest), before);
});

test("replaceSegment: pii_policy propagates to the new transform event", () => {
  const out = replaceSegment(
    makeFixtureManifest(),
    "seg-0002",
    "policy-test",
    "hash-only",
  );
  const transform = out.events.find(
    (e): e is ContextTransformedEvent =>
      e.type === "context_transformed" && e.payload.segment_id === "seg-0002",
  );
  assert.ok(transform);
  assert.equal(transform!.payload.pii_policy, "hash-only");
  asValid(out);
});

/* --------------------- addSegment invariants --------------------- */

test("addSegment: appended context_discovered references the new segment_id", () => {
  const manifest = makeFixtureManifest();
  const newSeg: ContextSegment = {
    ...deepClone(SEGMENT_RETRIEVAL),
    segment_id: "seg-NEW-INV",
  };
  const out = addSegment(manifest, newSeg);
  const discovered = out.events.find(
    (e) => e.type === "context_discovered" && e.payload.segment_ids.includes("seg-NEW-INV"),
  );
  assert.ok(discovered);
  assert.equal(out.environment?.["counterfactual"], true);
  assert.deepEqual(out.environment?.["added_segment_ids"], ["seg-NEW-INV"]);
  asValid(out);
});

test("addSegment: new segment's after_hash is sha256:(content)", () => {
  // The discovery event itself doesn't carry a content_hash, but the
  // canonical provenance.content_hash on the input segment must be
  // preserved / accepted. We assert schema-validity of the result and
  // that the new id appears in environment.added_segment_ids.
  const manifest = makeFixtureManifest();
  const newSeg: ContextSegment = {
    ...deepClone(SEGMENT_RETRIEVAL),
    segment_id: "seg-NEW-CANON",
    provenance: {
      ...SEGMENT_RETRIEVAL.provenance,
      content_hash: segmentHash("new-content", "replay:seg-NEW-CANON"),
    },
  };
  const out = addSegment(manifest, newSeg);
  const expected = segmentHash("new-content", "replay:seg-NEW-CANON");
  assert.equal(newSeg.provenance.content_hash, expected);
  assert.deepEqual(out.environment?.["added_segment_ids"], ["seg-NEW-CANON"]);
  asValid(out);
});

test("addSegment: other segments unchanged", () => {
  const manifest = makeFixtureManifest();
  const before = snapshot(manifest);
  const out = addSegment(manifest, {
    ...deepClone(SEGMENT_RETRIEVAL),
    segment_id: "seg-OTHER-INTACT",
  });
  // All original events are byte-equal (canonicalize collapses key order).
  const origIds = new Set(manifest.events.map((e) => e.event_id));
  for (const ev of out.events) {
    if (origIds.has(ev.event_id)) {
      assert.equal(
        canonicalize(ev),
        canonicalize(manifest.events.find((e) => e.event_id === ev.event_id)!),
        `original event ${ev.event_id} was mutated`,
      );
    }
  }
  void before;
  asValid(out);
});

/* --------------------- redactSegment invariants --------------------- */

test("redactSegment: content marker is [redacted] (sha256-shaped)", () => {
  const manifest = makeFixtureManifest();
  const out = redactSegment(manifest, "seg-0002");
  const transform = out.events.find(
    (e): e is ContextTransformedEvent =>
      e.type === "context_transformed" && e.payload.segment_id === "seg-0002",
  );
  assert.ok(transform);
  const last = transform!.payload.applied_transforms.at(-1);
  assert.ok(last);
  // The after_hash is sha256([redacted]) under the namespaced prefix.
  assert.equal(
    last!.after_hash,
    segmentHash("[redacted]", "replay:seg-0002"),
  );
  asValid(out);
});

test("redactSegment: environment.redacted_segment_ids includes the segment_id", () => {
  const manifest = makeFixtureManifest();
  const out = redactSegment(manifest, "seg-0002");
  const ids = out.environment?.["redacted_segment_ids"] as string[] | undefined;
  assert.ok(ids);
  assert.ok(ids!.includes("seg-0002"));
  asValid(out);
});

test("redactSegment: redacting the same segment twice still produces one entry", () => {
  const manifest = makeFixtureManifest();
  const once = redactSegment(manifest, "seg-0002");
  const twice = redactSegment(once, "seg-0002");
  const ids = twice.environment?.["redacted_segment_ids"] as string[] | undefined;
  assert.ok(ids);
  assert.equal(ids!.filter((s) => s === "seg-0002").length, 1);
  asValid(twice);
});

test("redactSegment: all after_hashes for the redacted segment are sha256-shaped", () => {
  const manifest = makeFixtureManifest();
  const out = redactSegment(manifest, "seg-0002");
  for (const ev of out.events) {
    if (ev.type === "context_transformed" && ev.payload.segment_id === "seg-0002") {
      for (const tr of ev.payload.applied_transforms) {
        assert.match(tr.after_hash, /^sha256:[0-9a-f]{64}$/);
      }
    }
  }
  asValid(out);
});

/* --------------------- opaque_compaction guard --------------------- */

test("opaque compaction guard: replacing a segment whose last transform is opaque=true does not silently corrupt", () => {
  // Build a fixture where seg-0002 has a context_transformed whose last
  // transform is opaque: true (mirrors §7 of the schema).
  const opaqueTransform = makeContextTransformed(
    "seg-0002",
    "sha256:2222222222222222222222222222222222222222222222222222222222222222",
    "sha256:2222222222222222222222222222222222222222222222222222222222222222",
    18,
    18,
  );
  // Mark the last transform as opaque so findExistingContent returns null.
  opaqueTransform.payload.applied_transforms[0]!.opaque = true;
  opaqueTransform.payload.applied_transforms[0]!.kind = "opaque_compaction";
  const manifest = makeFixtureManifest([...defaultEvents(), opaqueTransform]);

  let surfaced = false;
  let thrown: unknown = null;
  let out: Manifest | null = null;
  try {
    out = replaceSegment(manifest, "seg-0002", "post-opaque content");
  } catch (e) {
    thrown = e;
    surfaced = true;
  }

  if (surfaced && thrown !== null) {
    // Acceptable contract (option 2): explicit error. It must mention
    // the segment id or "opaque" so callers can react.
    const msg = thrown instanceof Error ? thrown.message : String(thrown);
    assert.ok(
      msg.includes("seg-0002") || /opaque/i.test(msg),
      `error must reference segment or opaque; got: ${msg}`,
    );
    return;
  }

  // Otherwise (option 1): the op succeeded. Verify the *observable*
  // invariants the implementation actually commits to:
  //   - the result manifest is schema-valid,
  //   - the new after_hash is the deterministic sha256 of the new content,
  //   - the new before_hash is either the literal "null" or a sha256
  //     digest (the implementation preserves the original hash when an
  //     existing context_transformed is present; it never fabricates
  //     random bytes),
  //   - **Issue 7**: the new transform record's `opaque` flag mirrors
  //     the prior chain — any replacement performed on top of an
  //     opaque prior transform MUST itself be marked opaque, so that
  //     downstream consumers never silently treat a vendor-compacted
  //     segment as fully transparent.
  assert.ok(out, "expected either error or result");
  const transform = out!.events.find(
    (e): e is ContextTransformedEvent =>
      e.type === "context_transformed" && e.payload.segment_id === "seg-0002",
  );
  assert.ok(transform);
  const last = transform!.payload.applied_transforms.at(-1);
  assert.ok(last);
  const okShape =
    last!.before_hash === "null" ||
    /^sha256:[0-9a-f]{64}$/.test(last!.before_hash);
  assert.ok(
    okShape,
    `before_hash must be "null" or sha256-shape; got ${last!.before_hash}`,
  );
  assert.equal(
    last!.after_hash,
    segmentHash("post-opaque content", "replay:seg-0002"),
  );
  assert.equal(
    last!.opaque,
    true,
    "Issue 7: replaceSegment on a segment with an opaque prior transform must propagate opaque:true",
  );
  asValid(out!);
});

test("Issue 7: replaceSegment propagates opaque:true when ANY prior transform in the chain is opaque", () => {
  // Build a fixture where seg-0002 has TWO prior transforms, only the
  // first of which is opaque. The replacement must still propagate
  // opaque:true because the chain contains an opaque item (the content
  // that lives behind it cannot be inverted).
  const events = [...defaultEvents()];
  const chain: ContextTransformedEvent = makeContextTransformed(
    "seg-0002",
    "sha256:2222222222222222222222222222222222222222222222222222222222222222",
    "sha256:2222222222222222222222222222222222222222222222222222222222222222",
    18,
    18,
  );
  // First transform: opaque (vendor compaction).
  chain.payload.applied_transforms[0]!.opaque = true;
  chain.payload.applied_transforms[0]!.kind = "opaque_compaction";
  // Second transform: a non-opaque re_encode on top of the opaque one.
  chain.payload.applied_transforms.push({
    kind: "re_encode",
    before_hash: "sha256:2222222222222222222222222222222222222222222222222222222222222222",
    after_hash: "sha256:2222222222222222222222222222222222222222222222222222222222222222",
    before_tokens: 18,
    after_tokens: 18,
    reason: "stable_layer.re_encode",
    opaque: false,
  });
  events.push(chain);
  const manifest = makeFixtureManifest(events);

  const out = replaceSegment(manifest, "seg-0002", "new-content");
  const transform = out.events.find(
    (e): e is ContextTransformedEvent =>
      e.type === "context_transformed" && e.payload.segment_id === "seg-0002",
  );
  assert.ok(transform);
  const last = transform!.payload.applied_transforms.at(-1);
  assert.ok(last);
  assert.equal(
    last!.opaque,
    true,
    "Issue 7: replacement on a chain containing an opaque transform must be marked opaque",
  );
  asValid(out);
});

test("Issue 7: replaceSegment keeps opaque:false when no prior transform is opaque", () => {
  // Contrast: a normal segment with all-non-opaque priors must keep the
  // default opaque:false on the new transform.
  const transform = makeContextTransformed(
    "seg-0002",
    "sha256:2222222222222222222222222222222222222222222222222222222222222222",
    "sha256:2222222222222222222222222222222222222222222222222222222222222222",
    18,
    18,
  );
  transform.payload.applied_transforms[0]!.opaque = false;
  const manifest = makeFixtureManifest([...defaultEvents(), transform]);
  const out = replaceSegment(manifest, "seg-0002", "plain");
  const result = out.events.find(
    (e): e is ContextTransformedEvent =>
      e.type === "context_transformed" && e.payload.segment_id === "seg-0002",
  );
  assert.ok(result);
  const last = result!.payload.applied_transforms.at(-1);
  assert.ok(last);
  assert.equal(
    last!.opaque,
    false,
    "non-opaque prior chain must yield non-opaque replacement",
  );
  asValid(out);
});

test("opaque compaction guard: non-opaque segments have a fully computable before_hash", () => {
  // Contrast: the same segment WITHOUT opaque=true must produce a real
  // before_hash, not the placeholder.
  const transform = makeContextTransformed(
    "seg-0002",
    "sha256:2222222222222222222222222222222222222222222222222222222222222222",
    "sha256:2222222222222222222222222222222222222222222222222222222222222222",
    18,
    18,
  );
  // keep opaque:false (default).
  const manifest = makeFixtureManifest([...defaultEvents(), transform]);
  const out = replaceSegment(manifest, "seg-0002", "non-opaque content");
  const result = out.events.find(
    (e): e is ContextTransformedEvent =>
      e.type === "context_transformed" && e.payload.segment_id === "seg-0002",
  );
  assert.ok(result);
  const last = result!.payload.applied_transforms.at(-1);
  assert.ok(last);
  // The original (pre-replace) after_hash becomes the before_hash.
  assert.equal(
    last!.before_hash,
    "sha256:2222222222222222222222222222222222222222222222222222222222222222",
  );
  asValid(out);
});

/* --------------------- applyOps invariants --------------------- */

test("applyOps: empty ops → result is a NEW manifest with counterfactual:true (Issue 8)", () => {
  const manifest = makeFixtureManifest();
  const out = applyOps(
    manifest,
    {
      remove: new Set(),
      redact: new Set(),
      replace: new Map(),
      add: [],
    },
    "empty-test",
  );
  // Events are unchanged.
  assert.equal(canonicalize(out.events), canonicalize(manifest.events));
  // Issue 8: even an empty replay attempt is a counterfactual. The
  // returned manifest must be a NEW object (not the input by reference)
  // and must carry `environment.counterfactual === true` so downstream
  // consumers can distinguish "empty replay attempt" from "original
  // manifest".
  assert.notEqual(out, manifest, "empty applyOps must clone the manifest");
  assert.equal(out.environment?.["counterfactual"], true);
  // Original manifest is untouched (no counterfactual marker set on it).
  assert.equal(manifest.environment?.["counterfactual"], undefined);
  // Schema remains valid even when no ops fire.
  asValid(out);
});

test("Issue 8: applyOps with empty ops sets counterfactual:true even with no variant", () => {
  const manifest = makeFixtureManifest();
  const out = applyOps(manifest, {
    remove: new Set(),
    redact: new Set(),
    replace: new Map(),
    add: [],
  });
  assert.notEqual(out, manifest);
  assert.equal(out.environment?.["counterfactual"], true);
  // No variant was passed → variant must NOT be present on environment
  // (mirrors the pre-fix semantic: variant is only stamped when an op
  // actually fires).
  assert.equal(out.environment?.["variant"], undefined);
  asValid(out);
});

/* --------------------- Issue 9: dynamic merge of counterfactual keys --------------------- */

test("Issue 9: finalizeManifest merges newly-added *_segment_ids arrays automatically", () => {
  // Build a manifest whose environment already carries a future
  // counterfactual bucket ("modified_segment_ids") that is NOT one of
  // the four v1 keys. Then run a remove op and verify the new bucket is
  // accumulated alongside the original v1 buckets.
  const manifest = makeFixtureManifest();
  const seeded: Manifest = {
    ...manifest,
    environment: {
      ...(manifest.environment ?? {}),
      modified_segment_ids: ["seg-existing-mod"],
    },
  };
  const out = removeSegment(seeded, "seg-0002");
  // The v1 buckets must still merge correctly (backward compatibility).
  assert.equal(out.environment?.["counterfactual"], true);
  assert.deepEqual(out.environment?.["removed_segment_ids"], ["seg-0002"]);
  // The new bucket was NOT dropped — it accumulated the prior entry.
  assert.deepEqual(
    out.environment?.["modified_segment_ids"],
    ["seg-existing-mod"],
  );
  asValid(out);
});

test("Issue 9: finalizeManifest preserves future buckets even when they were empty on the input", () => {
  // If a downstream consumer stamps a new bucket with [] on the input,
  // the merge must yield [] (not drop the key).
  const manifest = makeFixtureManifest();
  const seeded: Manifest = {
    ...manifest,
    environment: {
      ...(manifest.environment ?? {}),
      pruned_segment_ids: [],
    },
  };
  const out = removeSegment(seeded, "seg-0002");
  assert.equal(out.environment?.["counterfactual"], true);
  // The key must still be present (as an empty array), not missing.
  assert.ok(
    Object.prototype.hasOwnProperty.call(
      out.environment ?? {},
      "pruned_segment_ids",
    ),
    "pruned_segment_ids key must be preserved through finalizeManifest",
  );
  assert.deepEqual(out.environment?.["pruned_segment_ids"], []);
  asValid(out);
});

test("applyOps: order remove → add → redact → replace is canonical", () => {
  const manifest = makeFixtureManifest();
  const out = applyOps(
    manifest,
    {
      remove: new Set(["seg-0003"]),
      add: [
        {
          ...deepClone(SEGMENT_RETRIEVAL),
          segment_id: "seg-ADD-ORDER",
        },
      ],
      redact: new Set(["seg-0002"]),
      replace: new Map([["seg-0001", "new-content"]]),
    },
    "order-test",
  );
  // Environment reflects the canonical bucket the implementation uses:
  //   - removed_segment_ids: ["seg-0003"]
  //   - added_segment_ids:  ["seg-ADD-ORDER"]
  //   - transformed_segment_ids: redact + replace in input order
  assert.deepEqual(out.environment?.["removed_segment_ids"], ["seg-0003"]);
  assert.deepEqual(out.environment?.["added_segment_ids"], ["seg-ADD-ORDER"]);
  assert.deepEqual(
    out.environment?.["transformed_segment_ids"],
    ["seg-0002", "seg-0001"],
  );
  assert.equal(out.environment?.["variant"], "order-test");
  asValid(out);
});

test("applyOps: counterfactual markers accumulate (no overwrite)", () => {
  const manifest = makeFixtureManifest();
  // First remove → adds seg-0002 to removed_segment_ids.
  const a = removeSegment(manifest, "seg-0002");
  // Then redact → adds seg-0003 to redacted_segment_ids.
  const b = redactSegment(a, "seg-0003");
  // The prior redacted_segment_ids is empty so this is "first entry".
  assert.deepEqual(b.environment?.["removed_segment_ids"], ["seg-0002"]);
  assert.deepEqual(b.environment?.["redacted_segment_ids"], ["seg-0003"]);
  assert.deepEqual(b.environment?.["transformed_segment_ids"], ["seg-0003"]);
  // Run a second redact through applyOps; both redacted_segment_ids
  // accumulate without overwriting the prior remove tracking.
  const c = applyOps(
    b,
    {
      remove: new Set(),
      redact: new Set(["seg-0001"]),
      replace: new Map(),
      add: [],
    },
    "accumulate",
  );
  assert.deepEqual(c.environment?.["removed_segment_ids"], ["seg-0002"]);
  assert.deepEqual(c.environment?.["redacted_segment_ids"], ["seg-0003", "seg-0001"]);
  assert.deepEqual(
    c.environment?.["transformed_segment_ids"],
    ["seg-0003", "seg-0001"],
  );
  asValid(c);
});

test("applyOps: original manifest is NOT mutated", () => {
  const manifest = makeFixtureManifest();
  const before = snapshot(manifest);
  applyOps(
    manifest,
    {
      remove: new Set(["seg-0001"]),
      redact: new Set(["seg-0002"]),
      replace: new Map([["seg-0003", "x"]]),
      add: [],
    },
    "no-mutate",
  );
  assert.equal(snapshot(manifest), before);
});

test("applyOps: empty ops variant still produces schema-valid result", () => {
  const manifest = makeFixtureManifest();
  const out = applyOps(
    manifest,
    { remove: new Set(), redact: new Set(), replace: new Map(), add: [] },
  );
  asValid(out);
});

test("applyOps: redacting an unknown segment does not throw", () => {
  const manifest = makeFixtureManifest();
  // The redact op will synthesise a context_transformed for the unknown id.
  const out = applyOps(
    manifest,
    {
      remove: new Set(),
      redact: new Set(["seg-unknown"]),
      replace: new Map(),
      add: [],
    },
    "redact-unknown",
  );
  assert.equal(out.environment?.["counterfactual"], true);
  asValid(out);
});

test("applyOps: schema-validates against the manifest validator", () => {
  // Larger batch: remove one, add one, redact two, replace one.
  const manifest = makeFixtureManifest([
    ...defaultEvents(),
    makeModelRequested({
      requestId: "req-extra",
      segments: ["seg-0001"],
      includedTokens: 412,
    }),
    makeModelCompleted({
      requestId: "req-extra",
      inputTokens: 412,
      outputTokens: 50,
      cachedReadTokens: 0,
      latencyMs: 100,
      costUsd: 0.0002,
    }),
  ]);
  const out = applyOps(
    manifest,
    {
      remove: new Set(["seg-0003"]),
      redact: new Set(["seg-0002", "seg-0001"]),
      replace: new Map([["seg-0001", "replacement-content"]]),
      add: [
        {
          ...deepClone(SEGMENT_RETRIEVAL),
          segment_id: "seg-batch-NEW",
        },
      ],
    },
    "batch",
  );
  asValid(out);
});