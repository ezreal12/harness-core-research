/*
 * cross_harness_diff.test.ts — cross-harness comparison tests.
 *
 * §5.2 of `04-first-task-suite.md` requires that Pi and Hermes both
 * emit non-empty values for all 8 P0 field groups
 * (`source`, `provenance`, `role_and_priority`, `sensitivity`,
 * `transform`, `budget`, `cache`, `effect`).
 *
 * Tests construct minimal manifests that exercise each group and
 * verify the diff surfaces both coverage and source-enum differences.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { diffManifests } from "../src/cross_harness_diff.ts";
import { FIELD_GROUPS } from "../src/types.ts";
import { makeFullManifest } from "./_fixtures.ts";
const VALID_SHA = "sha256:" + "0".repeat(64);
function segment(group, source) {
    const base = {
        segment_id: "seg-x",
        source,
        provenance: { uri: "memory://x", content_hash: VALID_SHA, acquired_at: "2026-08-26T01:23:45.678Z" },
        role_and_priority: { tier: 5, trust: "system", label: "x" },
        sensitivity: "public",
        transforms: [],
        budget: { candidate_tokens: 10, selected_tokens: 10, omitted_tokens: 0, tool_schema_tokens: 0 },
        pii_policy: "unrestricted",
    };
    // Set the requested group to a non-empty value.
    if (group === "cache") {
        base.cache = { segment_hash: VALID_SHA, breakpoint_after: false, hit: "hit" };
    }
    else if (group === "effect") {
        base.effect = { included: true, downstream_token_count: 10 };
    }
    return base;
}
function segWithGroup(group, source) {
    return segment(group, source);
}
test("field group set is exactly the 8 P0 columns from §5.2", () => {
    assert.deepEqual([...FIELD_GROUPS].sort(), [
        "budget",
        "cache",
        "effect",
        "provenance",
        "role_and_priority",
        "sensitivity",
        "source",
        "transform",
    ].sort());
});
test("two full manifests (pi, hermes) → diff passes", () => {
    const inputs = [
        { harness: "pi", manifest: makeFullManifest({ harness: "pi" }) },
        { harness: "hermes", manifest: makeFullManifest({ harness: "hermes" }) },
    ];
    const diff = diffManifests(inputs);
    assert.equal(diff.passed, true);
    assert.deepEqual(diff.harnesses, ["pi", "hermes"]);
    for (const group of FIELD_GROUPS) {
        const row = diff.fieldGroupCoverage[group];
        assert.ok(row);
        for (const h of diff.harnesses) {
            assert.equal(row[h]?.covered, true, `expected ${group} covered by ${h}`);
        }
    }
});
test("manifest missing one group in one harness → diff fails and notes the gap", () => {
    const piManifest = makeFullManifest();
    const hermesManifest = makeFullManifest();
    // Drop the only event that has source enum 'memory' from pi.
    piManifest.events = piManifest.events.filter((e) => !(e.type === "context_discovered" && e.payload.source === "memory"));
    // Even with no 'memory' source, all field groups still need to be
    // covered through other segments. Construct a hermes variant that's
    // missing the `effect` field group entirely by zeroing every
    // segment's effect.
    for (const evt of hermesManifest.events) {
        if (evt.type === "context_discovered") {
            // No way to drop effect here directly; instead we make a custom
            // segment with empty cache + effect.
            evt.payload.segment_ids = ["seg-empty"];
        }
    }
    // Replace hermes' context_transformed events with no cache implications.
    hermesManifest.events = hermesManifest.events.filter((e) => e.type !== "context_transformed");
    // Also strip budget / cache from model_requested payloads.
    for (const evt of hermesManifest.events) {
        if (evt.type === "model_requested") {
            delete evt.payload["system_prompt_hash"];
            evt.payload["included_tokens"] = 0;
        }
    }
    // We still expect "effect" to be uncovered by hermes now; but the
    // test fixture puts effect into segments (which we never embed as
    // full segments — only as IDs). The reference diff handles this
    // gracefully by noting that no segment is provided.
    const diff = diffManifests([
        { harness: "pi", manifest: piManifest },
        { harness: "hermes", manifest: hermesManifest },
    ]);
    // Hermes will fail effect / cache coverage. Notes mention the gap.
    const hasGapNote = diff.notes.some((n) => /not covered by harness "hermes"/.test(n));
    assert.ok(hasGapNote, `expected gap note; got ${JSON.stringify(diff.notes)}`);
    assert.equal(diff.passed, false);
});
test("diffManifests: two harnesses with different sources → matrix shows divergence", () => {
    const piManifest = makeFullManifest({ harness: "pi" });
    const hermesManifest = makeFullManifest({ harness: "hermes" });
    // Force a divergence: hermes strips every context_discovered for
    // "user" while pi keeps it. Source-enum coverage matrix should
    // show users=yes for pi, users=no for hermes.
    hermesManifest.events = hermesManifest.events.filter((e) => !(e.type === "context_discovered" && e.payload.source === "user"));
    const diff = diffManifests([
        { harness: "pi", manifest: piManifest },
        { harness: "hermes", manifest: hermesManifest },
    ]);
    assert.equal(diff.sourceEnumCoverage["user"]?.["pi"], true);
    assert.equal(diff.sourceEnumCoverage["user"]?.["hermes"], false);
});
test("diffManifests: included_tokens summed across model_requested events", () => {
    const pi = makeFullManifest();
    // Bump included_tokens on a model_requested to verify summing.
    for (const evt of pi.events) {
        if (evt.type === "model_requested") {
            evt.payload.included_tokens = 9999;
        }
    }
    const diff = diffManifests([
        { harness: "pi", manifest: pi },
        { harness: "hermes", manifest: makeFullManifest({ harness: "hermes" }) },
    ]);
    // Pi has 1 model_requested with 9999 tokens; hermes has 1 with 430.
    assert.equal(diff.tokens["pi"], 9999);
    assert.equal(diff.tokens["hermes"], 430);
});
test("diffManifests: fewer than two harnesses → notes 'skipped'", () => {
    const diff = diffManifests([{ harness: "pi", manifest: makeFullManifest() }]);
    assert.ok(diff.notes.some((n) => n.includes("fewer than two harnesses")));
    // Per-harness coverage is still computed, so passed is true for pi alone.
    assert.equal(diff.passed, true);
});
test("diffManifests: segment hashes harvested from context_transformed after_hash", () => {
    const m = makeFullManifest();
    const diff = diffManifests([{ harness: "pi", manifest: m }]);
    // makeFullManifest includes a context_transformed for "seg-0001"
    // with after_hash = VALID_SHA.
    assert.equal(diff.segmentHashes["pi"]["seg-0001"], VALID_SHA);
});
test("diffManifests: empty manifests across two harnesses → fails for all groups", () => {
    const empty = {
        schema: "flowprobe.manifest/v1",
        session_id: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
        harness: "pi",
        harness_version: "0.42.1",
        recipe: { name: "pi-coding-agent", commit: "a1f955e9f47fd3379b44f4aace65ab916c80519a" },
        started_at: "2026-08-26T01:23:45.678Z",
        flow_probe_version: "0.1.0",
        events: [],
    };
    const hermesEmpty = { ...empty, harness: "hermes" };
    const diff = diffManifests([
        { harness: "pi", manifest: empty },
        { harness: "hermes", manifest: hermesEmpty },
    ]);
    assert.equal(diff.passed, false);
    // Every group should have a note about being uncovered.
    for (const group of FIELD_GROUPS) {
        assert.ok(diff.notes.some((n) => n.includes(`"${group}"`)), `expected note for ${group}; got ${JSON.stringify(diff.notes)}`);
    }
});
test("diffManifests: cross-segment group coverage from a single full segment", () => {
    // One context_discovered with full segment body exposes all 8 groups.
    const seg = segWithGroup("source", "agents_md");
    const events = [
        {
            event_id: "evt-001",
            type: "context_discovered",
            ts_ns: 1_734_567_425_800_000_000,
            turn: 1,
            payload: {
                source: "agents_md",
                count: 1,
                candidate_tokens: 10,
                segment_ids: ["seg-x"],
            },
        },
        {
            event_id: "evt-002",
            type: "context_transformed",
            ts_ns: 1_734_567_425_900_000_000,
            turn: 1,
            payload: {
                segment_id: "seg-x",
                source_before: "agents_md",
                source_after: "agents_md",
                applied_transforms: [
                    {
                        kind: "passthrough",
                        before_hash: VALID_SHA,
                        after_hash: VALID_SHA,
                        before_tokens: 10,
                        after_tokens: 10,
                        reason: "x",
                        opaque: false,
                    },
                ],
                before_hash: VALID_SHA,
                after_hash: VALID_SHA,
                pii_policy: "hash-only",
            },
        },
        {
            event_id: "evt-003",
            type: "model_requested",
            ts_ns: 1_734_567_426_000_000_000,
            turn: 1,
            payload: {
                request_id: "r",
                model_requested: "claude-haiku-4-5",
                operation: "chat",
                messages_count: 1,
                tools_count: 0,
                segments: ["seg-x"],
                included_tokens: 10,
                excluded_tokens: 0,
                cacheable_tokens: 10,
                pii_policy: "aggregate-only",
            },
        },
    ];
    const manifest = {
        schema: "flowprobe.manifest/v1",
        session_id: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
        harness: "pi",
        harness_version: "0.42.1",
        recipe: { name: "pi-coding-agent", commit: "a1f955e9f47fd3379b44f4aace65ab916c80519a" },
        started_at: "2026-08-26T01:23:45.678Z",
        flow_probe_version: "0.1.0",
        events,
    };
    void seg;
    const diff = diffManifests([{ harness: "pi", manifest }]);
    // Without the segment body attached, the diff cannot credit groups
    // that are only on the segment — only the context_transformed cache
    // and model_requested budget are credited. We expect pass=false.
    assert.equal(diff.passed, false);
});
//# sourceMappingURL=cross_harness_diff.test.js.map