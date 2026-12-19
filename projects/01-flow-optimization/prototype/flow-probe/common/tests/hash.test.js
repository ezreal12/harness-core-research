import { test } from "node:test";
import assert from "node:assert/strict";
import { sha256Hex, segmentHash, ulid } from "../src/hash.ts";
test("sha256Hex: deterministic for strings", () => {
    const a = sha256Hex("hello world");
    const b = sha256Hex("hello world");
    assert.equal(a, b);
    assert.equal(a.length, 64);
    assert.match(a, /^[0-9a-f]{64}$/);
});
test("sha256Hex: deterministic for buffers", () => {
    const a = sha256Hex(Buffer.from("hello", "utf8"));
    const b = sha256Hex("hello");
    assert.equal(a, b);
});
test("sha256Hex: different inputs → different hashes", () => {
    assert.notEqual(sha256Hex("a"), sha256Hex("b"));
});
test("sha256Hex: known vector (empty string)", () => {
    assert.equal(sha256Hex(""), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
});
test("sha256Hex: known vector ('abc')", () => {
    assert.equal(sha256Hex("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});
test("segmentHash: matches sha256:hex format", () => {
    const h = segmentHash("hello");
    assert.match(h, /^sha256:[0-9a-f]{64}$/);
    const [, hex] = h.split(":", 2);
    assert.equal(hex, sha256Hex("hello"));
});
test("segmentHash: prefix changes output (namespace)", () => {
    const a = segmentHash("hello");
    const b = segmentHash("hello", "pi/system");
    assert.notEqual(a, b);
});
test("segmentHash: empty prefix matches sha256 of content", () => {
    const h = segmentHash("payload");
    assert.equal(h, `sha256:${sha256Hex("payload")}`);
});
test("ulid: format is 26 Crockford base32 chars", () => {
    const id = ulid();
    assert.equal(id.length, 26);
    assert.match(id, /^[0-9A-HJKMNP-TV-Z]{26}$/);
});
test("ulid: two ulids 1ms apart sort lexically", async () => {
    const a = ulid();
    await new Promise((r) => setTimeout(r, 5));
    const b = ulid();
    assert.ok(a < b, `expected ${a} < ${b}`);
});
test("ulid: many ids are unique", () => {
    const ids = new Set();
    for (let i = 0; i < 1000; i++)
        ids.add(ulid());
    assert.equal(ids.size, 1000);
});
//# sourceMappingURL=hash.test.js.map