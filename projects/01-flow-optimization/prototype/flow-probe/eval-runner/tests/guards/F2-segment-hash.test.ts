/*
 * F2-segment-hash.test.ts — guard tests for failure mode F2.
 *
 * F2 (per `references/round-1/04-first-task-suite.md` §6):
 *   Segment hash fluctuation. Same seed → same segment hashes across
 *   replays. If hashes fluctuate, byte-stable replay fails and cache
 *   measurements become meaningless.
 *
 * The eval-runner does not yet ship a dedicated `checkSegmentHashes`
 * function (segment hash stability is currently harvested indirectly
 * via `cross_harness_diff.ts` → `segmentHashes` from
 * `context_transformed.payload.after_hash`). For these guard tests we
 * embed a minimal inline check that walks segments attached to the
 * extended manifest envelope (the same channel `cross_harness_diff`
 * already uses). The check validates:
 *
 *   - hashes are stable across equivalent manifests (same seed)
 *   - different seeds → different hashes (per-segment)
 *   - format invariant: `sha256:[0-9a-f]{64}`
 *   - deterministic ordering: hashes sort to a stable sequence
 *
 * The inline check is documented so a future eval-runner release can
 * lift it into `src/segment_hash_check.ts` without behaviour drift.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  makeFullManifest,
} from "../_fixtures.ts";
import type {
  ContextSegment,
  Manifest,
} from "../../../schema/src/types.ts";

const VALID_SHA_A = "sha256:" + "a".repeat(64);
const VALID_SHA_B = "sha256:" + "b".repeat(64);

const HASH_PATTERN = /^sha256:[0-9a-f]{64}$/;

interface SegmentHashCheckResult {
  hashes: Record<string, string>;
  sorted: string[];
  formatViolations: string[];
  duplicateMismatches: string[];
  stable: boolean;
  passed: boolean;
}

interface ExtendedManifest extends Manifest {
  segments?: ContextSegment[];
}

/**
 * Minimal inline segment-hash check. Walks `manifest.segments` (the
 * extended envelope channel `cross_harness_diff.ts` already tolerates)
 * and produces a stable hash map keyed by segment_id.
 *
 * The check is intentionally narrow: segment_hash lives on
 * `ContextSegment.cache.segment_hash`. Adapters that don't attach full
 * segment bodies get a degraded (empty) result rather than a failure,
 * because the alternate path through `context_transformed.after_hash`
 * is already covered by the byte-stable replay check.
 */
function checkSegmentHashes(manifest: Manifest): SegmentHashCheckResult {
  const ext = manifest as ExtendedManifest;
  const segments: ContextSegment[] = Array.isArray(ext.segments)
    ? ext.segments
    : [];
  const hashes: Record<string, string> = {};
  const formatViolations: string[] = [];
  const duplicateMismatches: string[] = [];

  for (const seg of segments) {
    const cache = seg.cache;
    if (!cache) continue;
    const id = seg.segment_id;
    const hash = cache.segment_hash;
    if (!HASH_PATTERN.test(hash)) {
      formatViolations.push(`${id}: malformed hash '${hash.slice(0, 32)}…'`);
      continue;
    }
    const prev = hashes[id];
    if (prev !== undefined && prev !== hash) {
      duplicateMismatches.push(id);
    }
    hashes[id] = hash;
  }

  const sorted = Object.values(hashes).slice().sort();
  const passed =
    formatViolations.length === 0 && duplicateMismatches.length === 0;

  return {
    hashes,
    sorted,
    formatViolations,
    duplicateMismatches,
    stable: duplicateMismatches.length === 0,
    passed,
  };
}

function mkSegment(
  segmentId: string,
  hash: string,
): ContextSegment {
  return {
    segment_id: segmentId,
    source: "agents_md",
    provenance: {
      uri: "memory://x",
      content_hash: VALID_SHA_A,
      acquired_at: "2026-08-26T01:23:45.678Z",
    },
    role_and_priority: { tier: 5, trust: "system", label: segmentId },
    sensitivity: "public",
    transforms: [],
    budget: {
      candidate_tokens: 10,
      selected_tokens: 10,
      omitted_tokens: 0,
      tool_schema_tokens: 0,
    },
    pii_policy: "unrestricted",
    cache: {
      segment_hash: hash as `sha256:${string}`,
      breakpoint_after: false,
      hit: "hit",
    },
  };
}

function attachSegments(m: Manifest, segs: ContextSegment[]): Manifest {
  (m as ExtendedManifest).segments = segs;
  return m;
}

test("F2: same fixture input → two equivalent manifests → same segment_hash per segment", () => {
  const segs = [
    mkSegment("seg-0001", VALID_SHA_A),
    mkSegment("seg-0002", VALID_SHA_B),
  ];
  const a = checkSegmentHashes(attachSegments(makeFullManifest(), segs));
  const b = checkSegmentHashes(attachSegments(makeFullManifest(), segs));
  assert.equal(a.passed, true);
  assert.equal(b.passed, true);
  assert.deepEqual(a.hashes, b.hashes);
  assert.deepEqual(a.sorted, b.sorted);
  for (const id of Object.keys(a.hashes)) {
    assert.equal(a.hashes[id], b.hashes[id]);
  }
});

test("F2: changing seed (different hash per segment) → different segment_hash per id", () => {
  const seedA = attachSegments(makeFullManifest(), [
    mkSegment("seg-0001", VALID_SHA_A),
    mkSegment("seg-0002", VALID_SHA_B),
  ]);
  const seedB = attachSegments(makeFullManifest(), [
    mkSegment("seg-0001", VALID_SHA_B),
    mkSegment("seg-0002", VALID_SHA_A),
  ]);
  const ra = checkSegmentHashes(seedA);
  const rb = checkSegmentHashes(seedB);
  assert.notEqual(ra.hashes["seg-0001"], rb.hashes["seg-0001"]);
  assert.notEqual(ra.hashes["seg-0002"], rb.hashes["seg-0002"]);
  // Each run is internally stable (no duplicate ids w/ different hashes).
  assert.equal(ra.stable, true);
  assert.equal(rb.stable, true);
});

test("F2: hash format invariant — `sha256:[0-9a-f]{64}` per segment; malformed → flag", () => {
  const m = attachSegments(makeFullManifest(), [
    mkSegment("seg-good", VALID_SHA_A),
    mkSegment(
      "seg-bad",
      "sha256:" + "z".repeat(64) as `sha256:${string}`,
    ),
    mkSegment("seg-truncated", "sha256:abc123"),
  ]);
  const result = checkSegmentHashes(m);
  assert.equal(result.passed, false);
  assert.equal(result.formatViolations.length, 2);
  assert.ok(
    result.formatViolations.some((v) => v.startsWith("seg-bad:")),
  );
  assert.ok(
    result.formatViolations.some((v) => v.startsWith("seg-truncated:")),
  );
  // Good segment survives the filter and is still hashable.
  assert.match(result.hashes["seg-good"] ?? "", HASH_PATTERN);
});

test("F2: cache.segment_hash list is sorted deterministically", () => {
  // Insert segments out-of-order; the check must return the same
  // sorted sequence regardless of insertion order.
  const segsA = [
    mkSegment("seg-c", VALID_SHA_B),
    mkSegment("seg-a", VALID_SHA_A),
    mkSegment("seg-b", VALID_SHA_B),
  ];
  const segsB = [
    mkSegment("seg-b", VALID_SHA_B),
    mkSegment("seg-a", VALID_SHA_A),
    mkSegment("seg-c", VALID_SHA_B),
  ];
  const rA = checkSegmentHashes(attachSegments(makeFullManifest(), segsA));
  const rB = checkSegmentHashes(attachSegments(makeFullManifest(), segsB));
  assert.deepEqual(rA.sorted, rB.sorted);
  // The sorted sequence must be in non-decreasing lexicographic order.
  for (let i = 1; i < rA.sorted.length; i++) {
    const prev = rA.sorted[i - 1];
    const cur = rA.sorted[i];
    assert.ok(
      prev !== undefined && cur !== undefined && prev <= cur,
      `expected ${prev} <= ${cur}`,
    );
  }
});

test("F2: empty segment list → empty result, no violations", () => {
  const r = checkSegmentHashes(makeFullManifest());
  assert.equal(r.passed, true);
  assert.deepEqual(r.hashes, {});
  assert.deepEqual(r.sorted, []);
  assert.equal(r.formatViolations.length, 0);
});
