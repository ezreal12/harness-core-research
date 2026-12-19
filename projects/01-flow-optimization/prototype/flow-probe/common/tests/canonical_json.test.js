import { test } from "node:test";
import assert from "node:assert/strict";
import { canonicalize } from "../src/canonical_json.ts";
test("canonicalize: primitive scalars", () => {
    assert.equal(canonicalize(null), "null");
    assert.equal(canonicalize(true), "true");
    assert.equal(canonicalize(false), "false");
    assert.equal(canonicalize(0), "0");
    assert.equal(canonicalize(42), "42");
    assert.equal(canonicalize(-1), "-1");
    assert.equal(canonicalize(1.5), "1.5");
    assert.equal(canonicalize(""), '""');
    assert.equal(canonicalize("hello"), '"hello"');
});
test("canonicalize: same input → same output (determinism)", () => {
    const v = { b: 2, a: 1, nested: { z: 3, y: 2, x: 1 } };
    const c1 = canonicalize(v);
    const c2 = canonicalize(v);
    assert.equal(c1, c2);
});
test("canonicalize: object key order does not matter", () => {
    const a = canonicalize({ b: 2, a: 1 });
    const b = canonicalize({ a: 1, b: 2 });
    assert.equal(a, '{"a":1,"b":2}');
    assert.equal(a, b);
});
test("canonicalize: arrays preserve order", () => {
    const a = canonicalize([3, 1, 2]);
    assert.equal(a, "[3,1,2]");
});
test("canonicalize: nested objects sorted at every depth", () => {
    const v = {
        z: { y: 2, x: 1 },
        a: [{ d: 4, c: 3, b: [2, { f: 6, e: 5 }] }],
    };
    const expected = '{"a":[{"b":[2,{"e":5,"f":6}],"c":3,"d":4}],"z":{"x":1,"y":2}}';
    assert.equal(canonicalize(v), expected);
});
test("canonicalize: undefined object members are dropped", () => {
    const v = { a: 1, b: undefined, c: 3 };
    assert.equal(canonicalize(v), '{"a":1,"c":3}');
});
test("canonicalize: undefined inside arrays becomes null", () => {
    const v = [1, undefined, 3];
    assert.equal(canonicalize(v), "[1,null,3]");
});
test("canonicalize: special characters and unicode", () => {
    assert.equal(canonicalize("a\nb"), '"a\\nb"');
    assert.equal(canonicalize('quote"inside'), '"quote\\"inside"');
    assert.equal(canonicalize("\u0000"), '"\\u0000"');
    assert.equal(canonicalize("café"), '"café"');
    assert.equal(canonicalize("\ud83d\ude00"), '"\ud83d\ude00"');
});
test("canonicalize: numbers use shortest round-trip form", () => {
    assert.equal(canonicalize(1e2), "100");
    assert.equal(canonicalize(1.5e3), "1500");
    assert.equal(canonicalize(0.1 + 0.2), "0.30000000000000004");
    assert.equal(canonicalize(-0), "0");
});
test("canonicalize: non-finite numbers throw", () => {
    assert.throws(() => canonicalize(NaN));
    assert.throws(() => canonicalize(Infinity));
    assert.throws(() => canonicalize(-Infinity));
});
test("canonicalize: empty containers", () => {
    assert.equal(canonicalize({}), "{}");
    assert.equal(canonicalize([]), "[]");
    assert.equal(canonicalize({ a: [] }), '{"a":[]}');
    assert.equal(canonicalize({ a: {} }), '{"a":{}}');
});
test("canonicalize: complex realistic event", () => {
    const event = {
        type: "model_requested",
        ts_ns: 1734567425810000000,
        turn: 1,
        payload: {
            request_id: "req-9c1f",
            model_requested: "claude-haiku-4-5",
            tools_count: 0,
            segments: ["seg-1", "seg-2"],
            pii_policy: "aggregate-only",
        },
    };
    const out = canonicalize(event);
    assert.match(out, /^\{"payload":\{"model_requested":"claude-haiku-4-5","pii_policy":"aggregate-only","request_id":"req-9c1f","segments":\["seg-1","seg-2"\],"tools_count":0\},"ts_ns":1734567425810000000,"turn":1,"type":"model_requested"\}$/);
});
//# sourceMappingURL=canonical_json.test.js.map