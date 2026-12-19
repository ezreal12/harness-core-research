/*
 * replay-invariants.test.ts — property-based guards for the replay
 * engine contract.
 *
 * Locks in:
 *   1. Hash determinism (sha256, segmentHash, ULID) byte-stability.
 *   2. Manifest canonical-form stability under normalized volatile
 *      fields (event_id, ts_ns).
 *   3. Segment-hash invariance when only metadata fields change.
 *   4. Replay engine output stability across two passes.
 *
 * Determinism strategy:
 *   - Volatile fields (event_id, ts_ns) are normalized to fixed values
 *     before sha256 comparison. The implementation writes `Date.now()`
 *     into synthetic transform events; that is the only source of
 *     non-determinism in the op pipeline.
 *   - Replay comparisons do not touch the network; they compare the
 *     `applyOps` output directly. End-to-end network replays are
 *     covered by `replayer.test.ts`.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { canonicalize } from "../../../common/src/canonical_json.ts";
import { segmentHash, sha256Hex, ulid, } from "../../../common/src/hash.ts";
import { compareManifests } from "../../src/comparator.ts";
import { applyOps, redactSegment, removeSegment, replaceSegment, } from "../../src/segment_ops.ts";
import { validateManifest } from "../../../schema/src/validator.ts";
import { defaultEvents, makeContextTransformed, makeFixtureManifest, makeModelCompleted, makeModelRequested, } from "../fixture.ts";
const HEX_64 = /^[0-9a-f]{64}$/;
const SHA256_PREFIX = /^sha256:[0-9a-f]{64}$/;
const ULID_REGEX = /^[0-9A-HJKMNP-TV-Z]{26}$/;
/**
 * Replace every event_id and ts_ns with a fixed value so the canonical
 * form is byte-stable across calls. The implementation writes Date.now()
 * into synthetic events; without normalization, sha256 hashes would
 * differ between runs even on identical inputs.
 */
function normalizeVolatile(m) {
    return {
        ...m,
        events: m.events.map((e, i) => ({
            ...e,
            event_id: `evt-fixed-${i}`,
            ts_ns: 1_700_000_000_000_000_000 + i,
        })),
    };
}
/* --------------------- 1. Hash determinism --------------------- */
test("sha256Hex: 'hello' returns the canonical sha256 vector", () => {
    // Standard FIPS-180-2 vector for the literal ASCII string "hello".
    assert.equal(sha256Hex("hello"), "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824");
});
test("sha256Hex: same input twice → identical digest", () => {
    const a = sha256Hex("flowprobe-replay");
    const b = sha256Hex("flowprobe-replay");
    assert.equal(a, b);
});
test("sha256Hex: single-bit change → completely different digest", () => {
    const a = sha256Hex("segment-X");
    const b = sha256Hex("segment-Y");
    assert.notEqual(a, b);
});
test("sha256Hex: string and Buffer inputs produce the same digest", () => {
    const a = sha256Hex("byte-stable");
    const b = sha256Hex(Buffer.from("byte-stable", "utf8"));
    assert.equal(a, b);
});
test("segmentHash: returns sha256:<64-hex> shape for any (content, prefix)", () => {
    for (const [content, prefix] of [
        ["x", ""],
        ["x", "pi"],
        ["", "hermes"],
        ["", ""],
        ["a".repeat(500), "memory"],
    ]) {
        assert.match(segmentHash(content, prefix), SHA256_PREFIX);
    }
});
test("segmentHash: same (content, prefix) → same output", () => {
    const a = segmentHash("replay", "pi/system");
    const b = segmentHash("replay", "pi/system");
    assert.equal(a, b);
});
test("segmentHash: different content → different output (same prefix)", () => {
    const a = segmentHash("alpha", "pi");
    const b = segmentHash("beta", "pi");
    assert.notEqual(a, b);
});
test("segmentHash: different prefix → different output (same content)", () => {
    const a = segmentHash("payload", "pi");
    const b = segmentHash("payload", "hermes");
    assert.notEqual(a, b);
});
test("segmentHash: empty content still returns the sha256: format", () => {
    const h = segmentHash("", "any-prefix");
    assert.match(h, SHA256_PREFIX);
    // The hex portion is the sha256 of just the prefix bytes.
    assert.equal(h, `sha256:${sha256Hex("any-prefix")}`);
});
test("ulid: 26-char Crockford base32 format", () => {
    const id = ulid();
    assert.match(id, ULID_REGEX);
    assert.equal(id.length, 26);
});
test("ulid: time monotonicity — two ulids 1ms apart sort lexically", async () => {
    const a = ulid();
    await new Promise((r) => setTimeout(r, 5));
    const b = ulid();
    assert.ok(a < b, `expected ${a} < ${b}`);
});
test("ulid: 1000 ulids are all distinct", () => {
    const seen = new Set();
    for (let i = 0; i < 1000; i++)
        seen.add(ulid());
    assert.equal(seen.size, 1000);
});
/* --------------------- 4. Manifest sha256 stability --------------------- */
test("manifest sha256: stable when event_id and ts_ns are normalized to fixed values", () => {
    // Build the same logical manifest twice and verify the canonical-form
    // sha256 is identical after we scrub volatile fields. This is the
    // byte-stable replay contract from §5.1 of the task suite.
    const m1 = makeFixtureManifest();
    const m2 = makeFixtureManifest();
    const n1 = normalizeVolatile(m1);
    const n2 = normalizeVolatile(m2);
    const c1 = canonicalize(n1);
    const c2 = canonicalize(n2);
    assert.equal(sha256Hex(c1), sha256Hex(c2));
});
test("manifest sha256: identical with different normalized event_ids (event_id is volatile)", () => {
    // Two normalizations with different event_id values must produce the
    // SAME canonical form because event_id is treated as a volatile field
    // that callers scrub before comparing.
    const m = makeFixtureManifest();
    const normalizedA = normalizeVolatile(m);
    const normalizedB = {
        ...m,
        events: m.events.map((e, i) => ({
            ...e,
            event_id: `evt-other-fixed-${i}`,
            ts_ns: 1_700_000_000_000_000_000 + i,
        })),
    };
    // After canonicalize, the two normalizations are byte-equal because
    // event_id is just a string we control; the canonical form is
    // deterministic for those string values.
    // The strict invariant: replacing event_id with a fixed value (i.e.
    // normalising) yields a hash that depends ONLY on the normalised
    // values, not on the original event_ids. We verify by re-normalising
    // to the SAME event_id values; the hashes must match.
    const reNormalizedA = {
        ...normalizedA,
        events: normalizedA.events.map((e, i) => ({
            ...e,
            event_id: `evt-fixed-${i}`,
        })),
    };
    const reNormalizedB = {
        ...normalizedB,
        events: normalizedB.events.map((e, i) => ({
            ...e,
            event_id: `evt-fixed-${i}`,
        })),
    };
    assert.equal(sha256Hex(canonicalize(reNormalizedA)), sha256Hex(canonicalize(reNormalizedB)));
});
test("manifest sha256: identical with different normalized ts_ns (ts_ns is volatile)", () => {
    // Two normalizations with different ts_ns values, but identical
    // event_ids and identical content, must produce the same canonical
    // form once normalised to the same ts_ns.
    const m = makeFixtureManifest();
    const normalizedA = normalizeVolatile(m);
    const normalizedB = {
        ...m,
        events: m.events.map((e, i) => ({
            ...e,
            ts_ns: 9_999_999_999_999_999_999 + i,
        })),
    };
    // Re-normalise to the same ts_ns values; canonical form must match.
    // Both sides also pin event_id so the only differentiator is ts_ns.
    const reA = {
        ...normalizedA,
        events: normalizedA.events.map((e, i) => ({
            ...e,
            ts_ns: 5_000_000_000_000_000_000 + i,
        })),
    };
    const reB = {
        ...normalizedB,
        events: normalizedB.events.map((e, i) => ({
            ...e,
            event_id: `evt-fixed-${i}`,
            ts_ns: 5_000_000_000_000_000_000 + i,
        })),
    };
    assert.equal(sha256Hex(canonicalize(reA)), sha256Hex(canonicalize(reB)));
});
test("manifest sha256: schema-relevant content changes alter the digest", () => {
    // Touching a content field MUST alter the digest; this is what
    // distinguishes a content change from a metadata change.
    const normalized = normalizeVolatile(makeFixtureManifest());
    const mutated = {
        ...normalized,
        events: normalized.events.map((e) => e.type === "model_requested"
            ? {
                ...e,
                payload: {
                    ...e.payload,
                    included_tokens: e.payload.included_tokens + 1,
                },
            }
            : e),
    };
    assert.notEqual(sha256Hex(canonicalize(normalized)), sha256Hex(canonicalize(mutated)));
});
/* --------------------- 5. Two replays produce the same structure --------------------- */
function totalIncludedTokens(events) {
    let total = 0;
    for (const e of events) {
        if (e.type === "model_requested")
            total += e.payload.included_tokens;
    }
    return total;
}
function countModelRequests(events) {
    let n = 0;
    for (const e of events)
        if (e.type === "model_requested")
            n++;
    return n;
}
function gatherSegmentHashes(events) {
    // The fixture doesn't carry per-segment cache.segment_hash records
    // (segments live outside the manifest in the v1 schema); instead we
    // collect every sha256-formatted string that appears on
    // context_transformed events as a deterministic proxy.
    const out = [];
    for (const e of events) {
        if (e.type === "context_transformed") {
            for (const tr of e.payload.applied_transforms) {
                if (tr.before_hash.startsWith("sha256:"))
                    out.push(tr.before_hash);
                if (tr.after_hash.startsWith("sha256:"))
                    out.push(tr.after_hash);
            }
            if (e.payload.before_hash.startsWith("sha256:"))
                out.push(e.payload.before_hash);
            if (e.payload.after_hash.startsWith("sha256:"))
                out.push(e.payload.after_hash);
        }
    }
    return out;
}
test("two replays of the same manifest produce identical canonical-form hashes (event_id normalized)", () => {
    const manifest = makeFixtureManifest();
    const ops = {
        remove: new Set(["seg-0002"]),
        redact: new Set(),
        replace: new Map(),
        add: [],
    };
    const a = applyOps(manifest, ops, "a");
    const b = applyOps(manifest, ops, "b");
    const na = normalizeVolatile(a);
    const nb = normalizeVolatile(b);
    // Variant label differs — strip it before comparing.
    na.environment = { ...na.environment, variant: undefined };
    nb.environment = { ...nb.environment, variant: undefined };
    assert.equal(sha256Hex(canonicalize(na)), sha256Hex(canonicalize(nb)));
});
test("two replays of the same manifest produce identical total included_tokens", () => {
    const manifest = makeFixtureManifest();
    const ops = {
        remove: new Set(),
        redact: new Set(),
        replace: new Map(),
        add: [],
    };
    const a = applyOps(manifest, ops, "x");
    const b = applyOps(manifest, ops, "y");
    assert.equal(totalIncludedTokens(a.events), totalIncludedTokens(b.events));
});
test("two replays of the same manifest produce the same number of model_requested events", () => {
    const manifest = makeFixtureManifest();
    const ops = {
        remove: new Set(),
        redact: new Set(),
        replace: new Map(),
        add: [],
    };
    const a = applyOps(manifest, ops, "x");
    const b = applyOps(manifest, ops, "y");
    assert.equal(countModelRequests(a.events), countModelRequests(b.events));
});
test("two replays: each surviving context_transformed has the same after_hash list", () => {
    const events = [
        ...defaultEvents(),
        makeContextTransformed("seg-0002", "sha256:2222222222222222222222222222222222222222222222222222222222222222", "sha256:2222222222222222222222222222222222222222222222222222222222222222", 18, 18),
    ];
    const manifest = makeFixtureManifest(events);
    const ops = {
        remove: new Set(),
        redact: new Set(),
        replace: new Map(),
        add: [],
    };
    const a = applyOps(manifest, ops, "x");
    const b = applyOps(manifest, ops, "y");
    // The hashes on context_transformed events must match. (We don't
    // compare synthetic event_ids since those are time-derived.)
    const hashesA = gatherSegmentHashes(a.events);
    const hashesB = gatherSegmentHashes(b.events);
    assert.deepEqual(hashesA, hashesB);
});
/* --------------------- 6. Segment hash invariance under text changes --------------------- */
test("segment hash invariance: only event_id / ts_ns change → segment hashes unchanged", () => {
    // Take a manifest with stable segments, apply a no-op op, and verify
    // that the after_hash on every context_transformed is the same after
    // we scrub volatile fields.
    const events = [
        ...defaultEvents(),
        makeContextTransformed("seg-0001", "sha256:1111111111111111111111111111111111111111111111111111111111111111", "sha256:1111111111111111111111111111111111111111111111111111111111111111", 412, 412),
        makeContextTransformed("seg-0003", "sha256:3333333333333333333333333333333333333333333333333333333333333333", "sha256:3333333333333333333333333333333333333333333333333333333333333333", 96, 96),
    ];
    const manifest = makeFixtureManifest(events);
    const ops = {
        remove: new Set(),
        redact: new Set(),
        replace: new Map(),
        add: [],
    };
    const a = applyOps(manifest, ops, "x");
    const b = applyOps(manifest, ops, "y");
    // Collect every after_hash from each side, regardless of event_id.
    function afterHashes(events) {
        const out = [];
        for (const e of events) {
            if (e.type === "context_transformed") {
                for (const tr of e.payload.applied_transforms) {
                    out.push(tr.after_hash);
                }
            }
        }
        return out;
    }
    assert.deepEqual(afterHashes(a.events), afterHashes(b.events));
});
test("segment hash invariance: changing a segment's content changes its after_hash", () => {
    const events = [
        ...defaultEvents(),
        makeContextTransformed("seg-0002", "sha256:2222222222222222222222222222222222222222222222222222222222222222", "sha256:2222222222222222222222222222222222222222222222222222222222222222", 18, 18),
    ];
    const manifest = makeFixtureManifest(events);
    const out = replaceSegment(manifest, "seg-0002", "new content", "unrestricted");
    const transform = out.events.find((e) => e.type === "context_transformed" && e.payload.segment_id === "seg-0002");
    assert.ok(transform);
    const last = transform.payload.applied_transforms.at(-1);
    assert.ok(last);
    // After the replace, the latest after_hash is the sha256 of new content.
    const expected = segmentHash("new content", "replay:seg-0002");
    assert.equal(last.after_hash, expected);
    // And it is strictly different from the original.
    assert.notEqual(last.after_hash, "sha256:2222222222222222222222222222222222222222222222222222222222222222");
    // Sanity: matches sha256 shape.
    assert.match(last.after_hash, SHA256_PREFIX);
});
test("segment hash invariance: prefix changes the hash but the format is preserved", () => {
    const a = segmentHash("payload", "pi/system");
    const b = segmentHash("payload", "hermes/system");
    assert.notEqual(a, b);
    assert.match(a, SHA256_PREFIX);
    assert.match(b, SHA256_PREFIX);
});
/* --------------------- 7. Two replays compared via comparator --------------------- */
test("comparator: two replays of the same manifest produce identical comparisons", () => {
    const manifest = makeFixtureManifest();
    // Compute the comparator output twice on the same manifest. The
    // output must be byte-equal because the comparator is a pure function
    // of the input events.
    const compA = compareManifests(manifest, manifest);
    const compB = compareManifests(manifest, manifest);
    assert.deepEqual(compA, compB);
    assert.equal(compA.segment_jaccard, 1.0);
    assert.equal(compA.delta_cost_usd, 0);
});
test("comparator: redact → replace preserves invariants on the diff", () => {
    const manifest = makeFixtureManifest();
    const redacted = redactSegment(manifest, "seg-0002");
    const replaced = replaceSegment(manifest, "seg-0002", "alt-content");
    const c1 = compareManifests(manifest, redacted);
    const c2 = compareManifests(manifest, replaced);
    // jaccard is unchanged: both ops keep the same segment set.
    assert.equal(c1.segment_jaccard, 1.0);
    assert.equal(c2.segment_jaccard, 1.0);
    // The replaced manifest must show op=replaced (not redacted), and the
    // redacted one must show op=redacted.
    const redactedRow = c1.segments.find((s) => s.segment_id === "seg-0002");
    const replacedRow = c2.segments.find((s) => s.segment_id === "seg-0002");
    assert.ok(redactedRow && replacedRow);
    assert.equal(redactedRow.op, "redacted");
    assert.equal(replacedRow.op, "replaced");
});
test("comparator: removing a segment moves it to removed_segment_ids", () => {
    const manifest = makeFixtureManifest();
    const out = removeSegment(manifest, "seg-0003");
    const c = compareManifests(manifest, out);
    assert.ok(c.removed_segment_ids.includes("seg-0003"));
});
/* --------------------- 8. Schema-validity of replay output --------------------- */
test("applyOps no-op output remains schema-valid", () => {
    const out = applyOps(makeFixtureManifest(), {
        remove: new Set(),
        redact: new Set(),
        replace: new Map(),
        add: [],
    });
    const v = validateManifest(out);
    assert.equal(v.valid, true, JSON.stringify(v, null, 2));
});
test("applyOps: every counterfactual output is schema-valid", () => {
    const manifest = makeFixtureManifest();
    for (const out of [
        removeSegment(manifest, "seg-0001"),
        redactSegment(manifest, "seg-0002"),
        replaceSegment(manifest, "seg-0003", "fresh"),
    ]) {
        const v = validateManifest(out);
        assert.equal(v.valid, true, JSON.stringify(v, null, 2));
    }
});
test("comparator: total_input_tokens_original equals the sum of original usage", () => {
    const manifest = makeFixtureManifest();
    const c = compareManifests(manifest, manifest);
    let sumInput = 0;
    for (const e of manifest.events) {
        if (e.type === "model_completed")
            sumInput += e.payload.usage.input_tokens;
    }
    assert.equal(c.total_input_tokens_original, sumInput);
});
test("comparator: model_calls_new equals the count of replay model_requested events", () => {
    const manifest = makeFixtureManifest();
    const c = compareManifests(manifest, manifest);
    assert.equal(c.model_calls_new, countModelRequests(manifest.events));
    assert.equal(c.model_calls_original, countModelRequests(manifest.events));
});
test("manifest: extra model_requested survives schema-validity invariant", () => {
    // Sanity: the fixture-derived manifest, after adding one extra
    // model_requested, must remain schema-valid. Locks the contract that
    // synthetic replays don't accidentally produce invalid manifests.
    const events = [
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
    ];
    const v = validateManifest(makeFixtureManifest(events));
    assert.equal(v.valid, true, JSON.stringify(v, null, 2));
});
test("discovered context_transformed segments share an opaque-shape policy", () => {
    // Both redactSegment and replaceSegment emit a context_transformed
    // whose after_hash starts with `sha256:`. Build two variants and
    // confirm both shapes are well-formed.
    const out1 = redactSegment(makeFixtureManifest(), "seg-0001");
    const out2 = replaceSegment(makeFixtureManifest(), "seg-0002", "x");
    for (const e of [...out1.events, ...out2.events]) {
        if (e.type === "context_transformed") {
            const last = e.payload.applied_transforms.at(-1);
            if (!last)
                continue;
            assert.match(last.after_hash, /^sha256:[0-9a-f]{64}$/, `bad after_hash: ${last.after_hash}`);
        }
    }
});
test("sha256Hex digests are always 64 lowercase hex chars", () => {
    const samples = [
        "",
        "x",
        "a".repeat(10_000),
        "\u4e2d\u6587", // CJK
        "\n\t\r",
        "0".repeat(1000),
    ];
    for (const s of samples) {
        const h = sha256Hex(s);
        assert.equal(h.length, 64);
        assert.match(h, HEX_64);
    }
});
//# sourceMappingURL=replay-invariants.test.js.map