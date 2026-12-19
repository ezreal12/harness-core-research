import { test } from "node:test";
import assert from "node:assert/strict";
import { countTokens } from "../src/token_counter.ts";
test("countTokens: empty string returns 0", () => {
    assert.equal(countTokens(""), 0);
});
test("countTokens: ASCII text uses length/4 heuristic", () => {
    const t = "the quick brown fox jumps over the lazy dog";
    assert.equal(countTokens(t), Math.ceil(t.length / 4));
});
test("countTokens: idempotent (same input → same output)", () => {
    const t = "agent loop, transformContext, convertToLlm";
    const a = countTokens(t);
    const b = countTokens(t);
    assert.equal(a, b);
});
test("countTokens: non-ASCII uses length/2 heuristic", () => {
    const t = "안녕하세요 세계";
    assert.equal(countTokens(t), Math.ceil(t.length / 2));
});
test("countTokens: single character returns at least 1", () => {
    assert.equal(countTokens("a"), 1);
    assert.equal(countTokens("안"), 1);
});
test("countTokens: model argument is accepted but does not change behaviour", () => {
    const t = "hello world";
    assert.equal(countTokens(t, "cl100k_base"), countTokens(t));
    assert.equal(countTokens(t, "o200k_base"), countTokens(t));
    assert.equal(countTokens(t, undefined), countTokens(t));
});
test("countTokens: stable counts for known strings", () => {
    const fixture = [
        ["", 0],
        ["a", 1],
        ["abcd", 1],
        ["abcde", 2],
        ["hello world", 3],
    ];
    for (const [s, expected] of fixture) {
        assert.equal(countTokens(s), expected, `for ${JSON.stringify(s)}`);
    }
});
//# sourceMappingURL=token_counter.test.js.map