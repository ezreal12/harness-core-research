// tests/context_mapper.test.ts — verifies the stable/context/volatile
// tier mapping per recon §4 (stable=1, context=5, volatile=9), the
// Hermes-specific "profile" source extension, and the segment shape.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mapHermesContext,
  type HermesLayer,
  type HermesLayers,
  type HermesSource,
} from "../src/context_mapper.ts";

test("mapHermesContext: empty layers → no segments", () => {
  const segs = mapHermesContext({ stable: [], context: [], volatile: [] });
  assert.equal(segs.length, 0);
});

test("mapHermesContext: bare arrays → tier 1/5/9 in stable/context/volatile order", () => {
  const segs = mapHermesContext({
    stable: ["system" as HermesSource],
    context: ["agents_md" as HermesSource, "claude_md" as HermesSource],
    volatile: ["skill" as HermesSource, "memory" as HermesSource, "retrieval" as HermesSource],
  });
  assert.equal(segs.length, 6);
  assert.equal(segs[0]?.role_and_priority.tier, 1);
  assert.equal(segs[1]?.role_and_priority.tier, 5);
  assert.equal(segs[2]?.role_and_priority.tier, 5);
  assert.equal(segs[3]?.role_and_priority.tier, 9);
  assert.equal(segs[4]?.role_and_priority.tier, 9);
  assert.equal(segs[5]?.role_and_priority.tier, 9);
});

test("mapHermesContext: layer object shape ({sources: [...]}) works too", () => {
  const layers: HermesLayers = {
    stable: { sources: ["system" as HermesSource] },
    context: { sources: ["agents_md" as HermesSource] },
    volatile: { sources: ["memory" as HermesSource] },
  };
  const segs = mapHermesContext(layers);
  assert.equal(segs.length, 3);
  assert.equal(segs[0]?.role_and_priority.tier, 1);
  assert.equal(segs[1]?.role_and_priority.tier, 5);
  assert.equal(segs[2]?.role_and_priority.tier, 9);
});

test("mapHermesContext: 'profile' source maps to canonical 'system' with tier 1", () => {
  const segs = mapHermesContext({
    stable: ["profile" as HermesSource],
    context: [],
    volatile: [],
  });
  assert.equal(segs.length, 1);
  const s = segs[0];
  assert.ok(s);
  assert.equal(s.source, "system", "profile should map to canonical 'system' source");
  assert.equal(s.role_and_priority.tier, 1);
  assert.match(s.role_and_priority.label, /^hermes\//);
});

test("mapHermesContext: provenance content_hash follows sha256:<64-hex> pattern", () => {
  const segs = mapHermesContext({
    stable: ["system" as HermesSource],
    context: ["agents_md" as HermesSource],
    volatile: ["memory" as HermesSource],
  });
  for (const seg of segs) {
    assert.match(
      seg.provenance.content_hash,
      /^sha256:[0-9a-f]{64}$/,
      `bad content_hash on ${seg.segment_id}: ${seg.provenance.content_hash}`,
    );
  }
});

test("mapHermesContext: each segment carries exactly one passthrough transform", () => {
  const segs = mapHermesContext({
    stable: ["system" as HermesSource],
    context: [],
    volatile: ["memory" as HermesSource],
  });
  for (const seg of segs) {
    assert.equal(seg.transforms.length, 1);
    assert.equal(seg.transforms[0]?.kind, "passthrough");
    assert.equal(seg.transforms[0]?.opaque, false);
  }
});

test("mapHermesContext: order across layers is stable → context → volatile", () => {
  const segs = mapHermesContext({
    stable: ["system" as HermesSource],
    context: ["agents_md" as HermesSource],
    volatile: ["memory" as HermesSource],
  });
  // First segment must come from stable tier.
  assert.equal(segs[0]?.role_and_priority.tier, 1);
  // Last segment must come from volatile tier.
  assert.equal(segs[segs.length - 1]?.role_and_priority.tier, 9);
});

test("mapHermesContext: layer missing or malformed → treated as empty", () => {
  const weird = { stable: null, context: undefined, volatile: {} as Partial<HermesLayer> } as unknown as HermesLayers;
  const segs = mapHermesContext(weird);
  assert.equal(segs.length, 0);
});

test("mapHermesContext: each segment carries a unique segment_id", () => {
  const segs = mapHermesContext({
    stable: ["system" as HermesSource, "developer" as HermesSource],
    context: ["agents_md" as HermesSource],
    volatile: ["memory" as HermesSource, "skill" as HermesSource, "retrieval" as HermesSource],
  });
  const ids = new Set(segs.map((s) => s.segment_id));
  assert.equal(ids.size, segs.length, "expected unique segment_ids");
});

test("mapHermesContext: sensitivity follows HermesSource sensitivity map", () => {
  const segs = mapHermesContext({
    stable: ["user" as HermesSource, "developer" as HermesSource, "memory" as HermesSource],
    context: [],
    volatile: [],
  });
  assert.equal(segs[0]?.sensitivity, "personal");
  assert.equal(segs[1]?.sensitivity, "secret");
  assert.equal(segs[2]?.sensitivity, "personal");
});
