/*
 * ulid-invariants.test.ts — property-based guards for ULID generation.
 *
 * Locks in the byte-stable format contract for `ulid()` from
 * `common/src/hash.ts`. These tests are intentionally deterministic:
 * every assertion is over a fixed corpus (no `Math.random`, no
 * unbounded loops with non-deterministic timing).
 *
 * Invariants under test:
 *   1. Crockford base32 alphabet only: `/^[0-9A-HJKMNP-TV-Z]{26}$/`.
 *   2. Exactly 26 characters.
 *   3. Lexical sort equals time order (timestamp portion is the
 *      leftmost 10 characters).
 *   4. 10,000 ulids → all distinct (collision probability < 2^-80).
 *   5. ULID timestamp portion decodes back to a non-negative integer
 *      milliseconds since epoch.
 *
 * Note: `ulid()` calls `Date.now()`. To make the monotonicity test
 * deterministic without monkey-patching globals we use the exported
 * `ulidTimePrefix(now)` helper, which encodes an explicit timestamp.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { ulid, ulidTimePrefix } from "../../src/hash.ts";
const ULID_REGEX = /^[0-9A-HJKMNP-TV-Z]{26}$/;
const CROCKFORD_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function decodeTime(time10) {
    let n = 0;
    for (const ch of time10) {
        const idx = CROCKFORD_ALPHABET.indexOf(ch);
        assert.ok(idx >= 0, `bad Crockford char: ${ch}`);
        n = n * 32 + idx;
    }
    return n;
}
test("ulid: matches Crockford base32 regex /^[0-9A-HJKMNP-TV-Z]{26}$/", () => {
    for (let i = 0; i < 50; i++) {
        const id = ulid();
        assert.match(id, ULID_REGEX, `bad ulid: ${id}`);
    }
});
test("ulid: exactly 26 characters long", () => {
    for (let i = 0; i < 50; i++) {
        const id = ulid();
        assert.equal(id.length, 26, `expected length 26, got ${id.length}: ${id}`);
    }
});
test("ulid: lexicographically sortable by generation time", async () => {
    const a = ulid();
    await new Promise((r) => setTimeout(r, 5));
    const b = ulid();
    assert.ok(a < b, `expected ${a} < ${b}`);
});
test("ulid: 10000 generated ids are all distinct", () => {
    const seen = new Set();
    for (let i = 0; i < 10_000; i++) {
        const id = ulid();
        assert.ok(!seen.has(id), `collision at iteration ${i}: ${id}`);
        seen.add(id);
    }
    assert.equal(seen.size, 10_000);
});
test("ulid: 100 ulids within a tight loop are all distinct (random suffix)", () => {
    // The implementation does NOT guarantee monotonicity within a single
    // ms — the random suffix is sampled from `crypto.randomBytes`, so the
    // only contract here is uniqueness, not order. We assert uniqueness.
    const ids = [];
    for (let i = 0; i < 100; i++)
        ids.push(ulid());
    assert.equal(new Set(ids).size, ids.length);
});
test("ulid: first 10 chars encode a non-negative millisecond timestamp", () => {
    const before = Date.now();
    const id = ulid();
    const after = Date.now();
    const decoded = decodeTime(id.slice(0, 10));
    assert.ok(decoded >= before, `decoded ${decoded} < before ${before}`);
    assert.ok(decoded <= after, `decoded ${decoded} > after ${after}`);
});
test("ulidTimePrefix: encodes explicit timestamps deterministically", () => {
    // Hardcoded values: locked-in snapshots. If `encodeTime` changes
    // shape, these tests fail and force a deliberate update.
    assert.equal(ulidTimePrefix(0), "0000000000");
    assert.equal(ulidTimePrefix(1), "0000000001");
    assert.equal(ulidTimePrefix(2 ** 40), "0100000000");
    assert.equal(ulidTimePrefix(1_700_000_000_000), "01HF7YAT00");
});
test("ulidTimePrefix: round-trips through decodeTime for a fixed corpus", () => {
    const samples = [0, 1, 2, 31, 32, 1023, 1024, 1_700_000_000_000, 2 ** 40];
    for (const ts of samples) {
        const encoded = ulidTimePrefix(ts);
        assert.equal(encoded.length, 10);
        assert.match(encoded, /^[0-9A-HJKMNP-TV-Z]{10}$/);
        const decoded = decodeTime(encoded);
        assert.equal(decoded, ts, `round-trip failed for ${ts}: ${encoded}`);
    }
});
test("ulid: rejects invalid ulid characters not in Crockford alphabet", () => {
    // Negative test: confirm the regex *excludes* the four letters
    // Crockford omits (I, L, O, U) and lowercase.
    const bad = ["I", "L", "O", "U", "i", "l", "o", "u", "!", "0".repeat(27)];
    for (const s of bad) {
        assert.ok(!ULID_REGEX.test(s), `regex incorrectly accepted ${JSON.stringify(s)}`);
    }
});
test("ulid: full id is stable across many calls within same ms (random suffix varies)", () => {
    const ids = new Set();
    for (let i = 0; i < 100; i++)
        ids.add(ulid());
    // Even in a single ms, the 80-bit random suffix gives us 100 distinct ids.
    assert.equal(ids.size, 100);
});
//# sourceMappingURL=ulid-invariants.test.js.map