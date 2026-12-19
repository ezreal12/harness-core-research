/*
 * hash-invariants.test.ts — property-based guards for `hash.ts`.
 *
 * Locks in the byte-stable sha256 + segmentHash contracts that the
 * replay engine and downstream consumers rely on. Tests use a fixed
 * corpus — no `Math.random`, no `Date.now()` — so re-runs are
 * deterministic.
 *
 * Invariants under test:
 *   1. sha256Hex of N distinct inputs → N distinct digests (collision-free).
 *   2. sha256Hex of "FlowProbe" → fixed hex (snapshot).
 *   3. sha256Hex matches the canonical sha256 vectors for known inputs.
 *   4. segmentHash always returns the `sha256:<64-hex>` shape.
 *   5. segmentHash prefixes change the digest (namespacing contract).
 *   6. Empty content / empty prefix both produce a valid `sha256:` shape.
 *   7. sha256Hex(string) === sha256Hex(Buffer.from(string)) (string ↔ buffer).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { sha256Hex, segmentHash } from "../../src/hash.ts";
const HEX_64 = /^[0-9a-f]{64}$/;
const SHA256_PREFIX = /^sha256:[0-9a-f]{64}$/;
// Deterministic LCG so the "random" corpus is reproducible across runs.
function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        return s / 0xFFFFFFFF;
    };
}
function generateCorpus(n, seed) {
    const rng = makeRng(seed);
    const out = [];
    for (let i = 0; i < n; i++) {
        // Mix deterministic patterns: short tokens, long tokens, mixed ASCII,
        // non-ASCII bytes (CJK), repeated patterns. The goal is "collision
        // exercise" without non-determinism.
        const len = Math.floor(rng() * 80) + 1;
        let buf = "";
        for (let j = 0; j < len; j++) {
            const r = rng();
            if (r < 0.3)
                buf += String.fromCharCode(0x61 + Math.floor(rng() * 26));
            else if (r < 0.6)
                buf += String.fromCharCode(0x30 + Math.floor(rng() * 10));
            else if (r < 0.8)
                buf += " ";
            else
                buf += String.fromCharCode(0x4e00 + Math.floor(rng() * 0x1000));
        }
        out.push(buf);
    }
    return out;
}
test("sha256Hex: deterministic for the same input string", () => {
    const a = sha256Hex("FlowProbe");
    const b = sha256Hex("FlowProbe");
    assert.equal(a, b);
    assert.match(a, HEX_64);
    assert.equal(a.length, 64);
});
test("sha256Hex: 'FlowProbe' produces a fixed digest", () => {
    // Snapshot: locked-in so accidental changes to the hashing pipeline
    // are caught immediately.
    assert.equal(sha256Hex("FlowProbe"), "d9cfe51c4e2dc5bef4f3a0ad1f136d9ca59b44cdaf3d597012b90bfcde0027d5");
});
test("sha256Hex: known vector for empty string", () => {
    assert.equal(sha256Hex(""), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
});
test("sha256Hex: known vector for 'abc'", () => {
    assert.equal(sha256Hex("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});
test("sha256Hex: string and Buffer inputs produce the same digest", () => {
    const s = "byte-stable-replay";
    const buf = Buffer.from(s, "utf8");
    assert.equal(sha256Hex(s), sha256Hex(buf));
});
test("sha256Hex: 100 distinct inputs → 100 distinct digests", () => {
    const corpus = generateCorpus(100, 42);
    const digests = new Set();
    for (const s of corpus) {
        digests.add(sha256Hex(s));
    }
    assert.equal(digests.size, corpus.length);
});
test("sha256Hex: changing one bit changes the digest (avalanche)", () => {
    const a = sha256Hex("segment-payload-001");
    const b = sha256Hex("segment-payload-002");
    assert.notEqual(a, b);
    // Hamming distance is ~128 on average; we just check they differ.
});
test("sha256Hex: different length strings produce different digests", () => {
    const pairs = [
        ["a", "aa"],
        ["hello", "hello!"],
        ["flow", "flowprobe"],
    ];
    for (const [a, b] of pairs) {
        assert.notEqual(sha256Hex(a), sha256Hex(b), `expected different digests for ${JSON.stringify(a)} and ${JSON.stringify(b)}`);
    }
});
test("sha256Hex: output is lowercase hex only", () => {
    const h = sha256Hex("ANY-CASE-INPUT");
    assert.match(h, /^[0-9a-f]+$/);
    assert.equal(h.toLowerCase(), h);
});
test("segmentHash: matches `sha256:<64-hex>` format", () => {
    for (const s of ["", "x", "FlowProbe", "a".repeat(1000)]) {
        assert.match(segmentHash(s), SHA256_PREFIX, `bad shape for ${JSON.stringify(s)}`);
    }
});
test("segmentHash: empty content still returns `sha256:<64-hex>`", () => {
    const h = segmentHash("", "pi");
    assert.match(h, SHA256_PREFIX);
    assert.equal(h, `sha256:${sha256Hex("pi")}`);
});
test("segmentHash: empty prefix matches sha256Hex of content", () => {
    const content = "byte-stable content";
    const h = segmentHash(content, "");
    assert.equal(h, `sha256:${sha256Hex(content)}`);
});
test("segmentHash: empty prefix defaults to empty string", () => {
    const content = "byte-stable content";
    assert.equal(segmentHash(content), segmentHash(content, ""));
});
test("segmentHash: different prefixes produce different digests", () => {
    const a = segmentHash("content", "pi");
    const b = segmentHash("content", "hermes");
    assert.notEqual(a, b);
    // Both still sha256-shaped.
    assert.match(a, SHA256_PREFIX);
    assert.match(b, SHA256_PREFIX);
});
test("segmentHash: prefix is mixed into the hash input (not the format)", () => {
    // The prefix must contribute to the digest but not appear in the
    // format. Two equal-length prefixes must still produce different
    // digests for the same content.
    assert.notEqual(segmentHash("payload", "pi"), segmentHash("payload", "hermes"));
    assert.notEqual(segmentHash("payload", "a"), segmentHash("payload", "b"));
});
test("segmentHash: same content + same prefix → identical digest", () => {
    const a = segmentHash("hello", "pi/system");
    const b = segmentHash("hello", "pi/system");
    assert.equal(a, b);
});
test("segmentHash: different content → different digest (same prefix)", () => {
    const a = segmentHash("hello", "pi");
    const b = segmentHash("world", "pi");
    assert.notEqual(a, b);
});
test("segmentHash: 100 distinct contents → 100 distinct digests", () => {
    const corpus = generateCorpus(100, 7);
    const digests = new Set();
    for (const s of corpus) {
        digests.add(segmentHash(s, "test/prefix"));
    }
    assert.equal(digests.size, corpus.length);
});
test("segmentHash: 100 distinct prefixes → 100 distinct digests", () => {
    const content = "stable-content";
    const prefixes = generateCorpus(100, 13);
    const digests = new Set();
    for (const p of prefixes) {
        digests.add(segmentHash(content, p));
    }
    assert.equal(digests.size, prefixes.length);
});
test("segmentHash: hex portion equals sha256Hex of prefix + content concatenated", () => {
    // The implementation concatenates prefix + content bytes; verify the
    // exposed digest matches that behaviour.
    const prefix = "pi/system";
    const content = "agent-rules";
    const expected = sha256Hex(prefix + content);
    assert.equal(segmentHash(content, prefix), `sha256:${expected}`);
});
//# sourceMappingURL=hash-invariants.test.js.map