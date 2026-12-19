/*
 * comparator.test.ts — exercises compareManifests across the
 * counterfactual-replay scenarios.
 *
 * Coverage:
 *   - identical manifests → zero deltas, jaccard = 1.0
 *   - one segment removed → only that segment's tokens diff
 *   - one segment added → only that segment appears as added
 *   - cache-hit attribution: hit when cached_read_tokens ≥ cacheable_tokens
 *   - aggregate latency p50/p95 from model_completed events
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { compareManifests } from "../src/comparator.ts";
import { defaultEvents, makeFixtureManifest, makeModelCompleted, makeModelRequested, } from "./fixture.ts";
import { redactSegment, removeSegment, addSegment } from "../src/segment_ops.ts";
import { SEGMENT_RETRIEVAL } from "./fixture.ts";
test("compareManifests: identical inputs produce zero deltas", () => {
    const m = makeFixtureManifest();
    const out = compareManifests(m, m);
    assert.equal(out.segments.length, 3);
    for (const row of out.segments) {
        assert.equal(row.delta_tokens, 0);
        assert.equal(row.delta_cost_usd, 0);
        assert.equal(row.op, "unchanged");
    }
    assert.equal(out.segment_jaccard, 1.0);
    assert.equal(out.delta_cost_usd, 0);
    assert.equal(out.model_calls_original, 1);
    assert.equal(out.model_calls_new, 1);
});
test("compareManifests: removing one segment diffs that segment", () => {
    const orig = makeFixtureManifest();
    const replay = removeSegment(orig, "seg-0002");
    const replayWithCompletion = makeFixtureManifest([
        ...replay.events.filter((e) => e.type !== "model_completed"),
        makeModelCompleted({
            requestId: "req-9c1f",
            inputTokens: 526 - 18,
            outputTokens: 62,
            cachedReadTokens: 412,
            latencyMs: 170,
            costUsd: 0.00041,
        }),
    ]);
    const out = compareManifests(orig, replayWithCompletion);
    const removedRow = out.segments.find((s) => s.segment_id === "seg-0002");
    assert.ok(removedRow);
    assert.equal(removedRow.op, "removed");
    assert.equal(removedRow.new_tokens, null);
    // The comparator attributes included_tokens proportionally across
    // segments in the request. included_tokens=526, segments=3 → 175 each
    // on the original side. After removing seg-0002, the remaining
    // request has 2 segments and 508 included tokens → 254 each.
    assert.equal(removedRow.original_tokens, 175);
    // Surviving rows show a positive delta because the same 508 included
    // tokens are now split across fewer segments.
    for (const s of out.segments.filter((s) => s.op === "unchanged")) {
        assert.notEqual(s.delta_tokens, 0);
        assert.ok(s.new_tokens > s.original_tokens);
    }
    assert.equal(out.removed_segment_ids.length, 1);
    assert.equal(out.added_segment_ids.length, 0);
});
test("compareManifests: added segment appears as op=added", () => {
    // Build a manifest whose model_requested references seg-A only, then
    // add a *brand-new* segment seg-NEW that has never been referenced.
    const origEvents = [
        makeModelRequested({
            requestId: "req-A",
            segments: ["seg-EXISTING"],
            includedTokens: 100,
        }),
        makeModelCompleted({
            requestId: "req-A",
            inputTokens: 100,
            outputTokens: 10,
            cachedReadTokens: 0,
            latencyMs: 50,
            costUsd: 0.0001,
        }),
    ];
    const orig = makeFixtureManifest(origEvents);
    // Add a fresh segment that the original manifest does not mention.
    const newSeg = {
        ...SEGMENT_RETRIEVAL,
        segment_id: "seg-NEW",
        provenance: {
            ...SEGMENT_RETRIEVAL.provenance,
            uri: "retrieval://docs/new.txt",
            content_hash: "sha256:ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
        },
    };
    const replay = addSegment(orig, newSeg);
    const out = compareManifests(orig, replay);
    const addedRow = out.segments.find((s) => s.segment_id === "seg-NEW");
    assert.ok(addedRow);
    assert.equal(addedRow.op, "added");
    assert.equal(out.added_segment_ids.length, 1);
});
test("compareManifests: jaccard similarity reflects removal", () => {
    const orig = makeFixtureManifest();
    const replay = removeSegment(orig, "seg-0001");
    const replayWithCompletion = makeFixtureManifest([
        ...replay.events.filter((e) => e.type !== "model_completed"),
        makeModelCompleted({
            requestId: "req-9c1f",
            inputTokens: 526 - 412,
            outputTokens: 62,
            cachedReadTokens: 0,
            latencyMs: 170,
            costUsd: 0.00041,
        }),
    ]);
    const out = compareManifests(orig, replayWithCompletion);
    // Original: 3 segments (seg-0001, seg-0002, seg-0003 from model_requested)
    // Replay:    2 segments (seg-0002, seg-0003 — seg-0001 removed)
    // jaccard = 2 / (3 + 2 - 2) = 2/3
    assert.ok(Math.abs(out.segment_jaccard - 2 / 3) < 1e-9);
});
test("compareManifests: cache hit when cached_read ≥ cacheable", () => {
    // Build a custom manifest where the model_completed has cached_read =
    // cacheable_tokens. Both sides use the same model_completed.
    const baseEvents = [
        makeModelRequested({
            requestId: "req-cache",
            segments: ["seg-A"],
            includedTokens: 100,
        }),
        makeModelCompleted({
            requestId: "req-cache",
            inputTokens: 100,
            outputTokens: 10,
            cachedReadTokens: 100,
            latencyMs: 100,
            costUsd: 0.0001,
        }),
    ];
    const orig = makeFixtureManifest(baseEvents);
    const replay = makeFixtureManifest(baseEvents);
    const out = compareManifests(orig, replay);
    for (const row of out.segments) {
        assert.equal(row.original_cache_hit, "hit");
        assert.equal(row.new_cache_hit, "hit");
    }
});
test("compareManifests: cache miss when cached_read = 0", () => {
    const orig = makeFixtureManifest();
    const replayEvents = [
        ...defaultEvents().filter((e) => e.type !== "model_completed"),
        makeModelCompleted({
            requestId: "req-9c1f",
            inputTokens: 526,
            outputTokens: 62,
            cachedReadTokens: 0,
            latencyMs: 200,
            costUsd: 0.00041,
        }),
    ];
    const replay = makeFixtureManifest(replayEvents);
    const out = compareManifests(orig, replay);
    for (const row of out.segments) {
        assert.equal(row.new_cache_hit, "miss");
    }
});
test("compareManifests: latency p50/p95 aggregated across completions", () => {
    const orig = makeFixtureManifest();
    // Inject a second model_requested + completion with distinct latency.
    const events = [
        ...defaultEvents(),
        makeModelRequested({
            requestId: "req-2",
            segments: ["seg-0001"],
            includedTokens: 412,
            ts_ns: 1734567426000000000,
        }),
        makeModelCompleted({
            requestId: "req-2",
            inputTokens: 412,
            outputTokens: 50,
            cachedReadTokens: 0,
            latencyMs: 100,
            costUsd: 0.0002,
            ts_ns: 1734567426100000000,
        }),
    ];
    const replay = makeFixtureManifest(events);
    const out = compareManifests(orig, replay);
    assert.equal(out.model_calls_original, 1);
    assert.equal(out.model_calls_new, 2);
    // Two samples sorted: [100, 170]. p50 → ceil(0.5 * 2) - 1 = 0 → 100.
    // p95 → ceil(0.95 * 2) - 1 = 1 → 170.
    assert.equal(out.latency_p50_ms_new, 100);
    assert.equal(out.latency_p95_ms_new, 170);
});
test("compareManifests: redacted segment shows as 'redacted' op", () => {
    const orig = makeFixtureManifest();
    const replay = redactSegment(orig, "seg-0002");
    const out = compareManifests(orig, replay);
    const row = out.segments.find((s) => s.segment_id === "seg-0002");
    assert.ok(row);
    // redactSegment records segment_id under environment.redacted_segment_ids;
    // comparator checks that set first, then transformed_segment_ids.
    assert.equal(row.op, "redacted");
});
//# sourceMappingURL=comparator.test.js.map