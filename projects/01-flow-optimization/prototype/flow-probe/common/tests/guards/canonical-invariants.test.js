/*
 * canonical-invariants.test.ts — regression guards for canonical_json.ts.
 *
 * canonical_json.ts implements RFC 8785 JSON Canonicalization Scheme (JCS).
 * These guards pin the externally observable contract: any future rewrite of
 * the serializer must continue to produce byte-identical canonical output
 * for the same logical value, regardless of how the caller ordered keys,
 * how the caller formatted whitespace, or what numeric type was used.
 *
 * Happy-path coverage lives in canonical_json.test.ts; this file only covers
 * cross-cutting invariants.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { canonicalize } from "../../src/canonical_json.js";
// ---------------------------------------------------------------------------
// Section 1 — idempotence (round-trip)
// ---------------------------------------------------------------------------
test("idempotence: canonicalize(JSON.parse(canonicalize(x))) === canonicalize(x)", () => {
    const samples = [
        { a: 1, b: 2 },
        { z: { y: 2, x: 1 }, a: [{ c: 3, b: 2 }] },
        [3, 1, 2],
        [],
        {},
        "plain string",
        42,
        3.14,
        true,
        null,
        {
            event_id: "evt-001",
            type: "model_requested",
            ts_ns: 1734567425810000000,
            payload: {
                request_id: "req-9c1f",
                messages_count: 2,
                pii_policy: "hash-only",
            },
        },
    ];
    for (const v of samples) {
        const c1 = canonicalize(v);
        // canonicalize takes a parsed value; we round-trip through JSON.parse
        // to assert the *string* output is its own canonical form.
        const reparsed = JSON.parse(c1);
        const c2 = canonicalize(reparsed);
        assert.equal(c2, c1, `not idempotent for ${JSON.stringify(v)}`);
    }
});
// ---------------------------------------------------------------------------
// Section 2 — object key order independence
// ---------------------------------------------------------------------------
test("key order: object with permuted keys produces identical canonical string", () => {
    const variants = [
        { a: 1, b: 2, c: 3 },
        { a: 1, c: 3, b: 2 },
        { b: 2, a: 1, c: 3 },
        { b: 2, c: 3, a: 1 },
        { c: 3, a: 1, b: 2 },
        { c: 3, b: 2, a: 1 },
    ];
    const baseline = canonicalize(variants[0]);
    for (const v of variants) {
        assert.equal(canonicalize(v), baseline, `key-order permutation changed canonical output for ${JSON.stringify(v)}`);
    }
});
// ---------------------------------------------------------------------------
// Section 3 — array order is preserved (NOT sorted)
// ---------------------------------------------------------------------------
test("array order: distinct arrays produce distinct canonical strings", () => {
    const a = canonicalize([1, 2, 3]);
    const b = canonicalize([3, 2, 1]);
    const c = canonicalize([2, 1, 3]);
    assert.notEqual(a, b, "array order must affect canonical output");
    assert.notEqual(a, c, "array permutation must affect canonical output");
    assert.notEqual(b, c);
});
test("array order: arrays of objects do NOT sort their elements by key", () => {
    // JCS sorts keys inside objects but does not reorder array elements.
    const x = canonicalize([{ b: 1, a: 2 }, { a: 1, b: 2 }]);
    assert.equal(x, '[{"a":2,"b":1},{"a":1,"b":2}]');
});
// ---------------------------------------------------------------------------
// Section 4 — nested sort (every level, not just the top)
// ---------------------------------------------------------------------------
test("nested sort: keys are sorted at every depth", () => {
    const v = {
        z: { y: 2, x: 1, w: { t: 4, s: 3 } },
        a: [{ d: 4, c: 3, b: [2, { f: 6, e: 5 }] }],
    };
    assert.equal(canonicalize(v), '{"a":[{"b":[2,{"e":5,"f":6}],"c":3,"d":4}],"z":{"w":{"s":3,"t":4},"x":1,"y":2}}');
});
test("nested sort: deeply nested structures still canonicalize deterministically", () => {
    const a = canonicalize({
        level1: {
            level2: {
                level3: {
                    level4: { z: 1, a: 2 },
                },
            },
        },
    });
    const b = canonicalize({
        level1: {
            level2: {
                level3: {
                    level4: { a: 2, z: 1 },
                },
            },
        },
    });
    assert.equal(a, b);
    // Also: every key appears before its colon, alphabetically.
    assert.ok(a.indexOf('"a":2') < a.indexOf('"z":1'));
});
// ---------------------------------------------------------------------------
// Section 5 — Unicode handling
// ---------------------------------------------------------------------------
test("unicode: BMP characters round-trip correctly", () => {
    // Each of these must survive a parse + canonicalize round-trip with the
    // exact byte sequence preserved.
    const corpus = [
        "café",
        "\u00e9\u00e8\u00ea", // accented Latin
        "\u4e2d\u6587", // Chinese (BMP)
        "\uD83D\uDE00", // supplementary-plane surrogate pair (grinning face)
        "\uD83D\uDC68\u200D\uD83D\uDCBB", // ZWJ sequence (man + laptop)
        "\u00bd \u00bc \u00be", // vulgar fractions
        "with\ttabs\nand\rCRLF\r\nends",
    ];
    for (const s of corpus) {
        const c = canonicalize(s);
        const reparsed = JSON.parse(c);
        assert.equal(reparsed, s, `Unicode corruption for ${s}`);
        // JCS strings MUST be valid JSON strings — verify by re-canonicalizing.
        assert.equal(canonicalize(reparsed), c);
    }
});
test("unicode: keys containing non-ASCII are accepted", () => {
    // Implementation uses Array.prototype.sort which sorts by UTF-16 code units;
    // non-ASCII keys are tolerated. Two orders of the same key set must
    // produce the same canonical string.
    const a = canonicalize({ café: 1, apple: 2, bané: 3 });
    const b = canonicalize({ bané: 3, café: 1, apple: 2 });
    assert.equal(a, b);
});
// ---------------------------------------------------------------------------
// Section 6 — empty containers and edge primitives
// ---------------------------------------------------------------------------
test("empty: {} → '{}', [] → '[]', null → 'null'", () => {
    assert.equal(canonicalize({}), "{}");
    assert.equal(canonicalize([]), "[]");
    assert.equal(canonicalize(null), "null");
});
test("empty: nested empty containers round-trip", () => {
    assert.equal(canonicalize({ a: {} }), '{"a":{}}');
    assert.equal(canonicalize({ a: [] }), '{"a":[]}');
    assert.equal(canonicalize({ a: { b: { c: [] } } }), '{"a":{"b":{"c":[]}}}');
    assert.equal(canonicalize([]), "[]");
});
test("primitives: undefined object members are dropped, arrays become null", () => {
    // Object undefined → key is omitted (RFC 8785 §3.2.3).
    assert.equal(canonicalize({ a: 1, b: undefined, c: 3 }), '{"a":1,"c":3}');
    // Array undefined → element becomes null (ES2018 JSON semantics).
    assert.equal(canonicalize([1, undefined, 3]), "[1,null,3]");
});
test("primitives: numbers, booleans, null canonicalize as JSON tokens", () => {
    for (const [v, expected] of [
        [0, "0"],
        [42, "42"],
        [-1, "-1"],
        [3.14, "3.14"],
        [1e2, "100"],
        [1.5e3, "1500"],
        [-0, "0"],
        [true, "true"],
        [false, "false"],
        [null, "null"],
    ]) {
        assert.equal(canonicalize(v), expected);
    }
});
// ---------------------------------------------------------------------------
// Section 7 — special numeric values throw
// ---------------------------------------------------------------------------
test("non-finite: NaN and Infinity throw (never silently serialise)", () => {
    for (const bad of [NaN, Infinity, -Infinity]) {
        assert.throws(() => canonicalize(bad), /non-finite/, `expected throw for ${String(bad)}`);
    }
});
test("non-finite: NaN/Infinity inside a larger object must still throw", () => {
    assert.throws(() => canonicalize({ a: 1, b: NaN }));
    assert.throws(() => canonicalize([1, Infinity]));
});
test("unsupported: BigInt, Symbol, Function all throw", () => {
    assert.throws(() => canonicalize(1n), /bigint/);
    assert.throws(() => canonicalize(Symbol("x")), /symbol/);
    assert.throws(() => canonicalize(() => 1), /function/);
});
test("root undefined: canonicalize(undefined) throws", () => {
    // The implementation requires a valid JSON root.
    assert.throws(() => canonicalize(undefined));
});
// ---------------------------------------------------------------------------
// Section 7b — non-JSON object types throw (Issue 5)
// ---------------------------------------------------------------------------
test("non-JSON object types: Date throws (Issue 5 fix)", () => {
    // Previously Date was silently serialized as `{}` because its enumerable
    // own properties are empty. Now it throws so adapters must convert to
    // .toISOString() explicitly.
    assert.throws(() => canonicalize(new Date()), /Date/, "Date should throw a TypeError");
    assert.throws(() => canonicalize({ at: new Date() }), /Date/);
    assert.throws(() => canonicalize([new Date(0)]), /Date/);
});
test("non-JSON object types: Map throws (Issue 5 fix)", () => {
    assert.throws(() => canonicalize(new Map([["a", 1]])), /Map/, "Map should throw a TypeError");
    assert.throws(() => canonicalize({ m: new Map() }), /Map/);
});
test("non-JSON object types: Set throws (Issue 5 fix)", () => {
    assert.throws(() => canonicalize(new Set([1, 2, 3])), /Set/, "Set should throw a TypeError");
    assert.throws(() => canonicalize({ s: new Set() }), /Set/);
});
test("non-JSON object types: RegExp throws (Issue 5 fix)", () => {
    assert.throws(() => canonicalize(/abc/), /RegExp/, "RegExp should throw a TypeError");
    assert.throws(() => canonicalize({ pattern: /abc/ }), /RegExp/);
});
test("non-JSON object types: Error throws (Issue 5 fix)", () => {
    assert.throws(() => canonicalize(new Error("boom")), /Error/, "Error should throw a TypeError");
    assert.throws(() => canonicalize({ err: new Error("x") }), /Error/);
});
test("non-JSON object types: plain objects (Object.prototype) still work", () => {
    // Issue 5 fix must not regress plain `{}` literals — those are the
    // canonical happy path.
    assert.equal(canonicalize({ a: 1 }), '{"a":1}');
    assert.equal(canonicalize({ a: { b: 2 } }), '{"a":{"b":2}}');
});
// ---------------------------------------------------------------------------
// Section 7c — cyclic structures throw (Issue 6)
// ---------------------------------------------------------------------------
test("cyclic: self-referential object throws (Issue 6 fix)", () => {
    const obj = { a: 1 };
    obj["self"] = obj;
    assert.throws(() => canonicalize(obj), /cyclic/, "self-referential object should throw a TypeError");
});
test("cyclic: mutual references between two objects throw (Issue 6 fix)", () => {
    const a = { name: "a" };
    const b = { name: "b" };
    a["peer"] = b;
    b["peer"] = a;
    assert.throws(() => canonicalize(a), /cyclic/, "mutual references should throw a TypeError");
});
test("cyclic: self-referential array throws (Issue 6 fix)", () => {
    const arr = [1, 2];
    arr.push(arr);
    assert.throws(() => canonicalize(arr), /cyclic/, "self-referential array should throw a TypeError");
});
test("cyclic: nested cycle through array throws (Issue 6 fix)", () => {
    const obj = { items: [] };
    obj["items"].push(obj);
    assert.throws(() => canonicalize(obj), /cyclic/);
});
test("non-cyclic: shared (diamond) references are allowed", () => {
    // A diamond — same sub-object reached via two paths — is NOT a cycle
    // and must canonicalize successfully. The seen-set uses add/delete to
    // tolerate this case.
    const shared = { x: 1 };
    const v = { left: shared, right: shared };
    assert.equal(canonicalize(v), '{"left":{"x":1},"right":{"x":1}}');
});
test("cyclic: cycle detection message names the cause", () => {
    const obj = {};
    obj["self"] = obj;
    try {
        canonicalize(obj);
        assert.fail("expected canonicalize to throw");
    }
    catch (e) {
        assert.ok(e instanceof TypeError, `expected TypeError, got ${String(e)}`);
        assert.match(e.message, /cyclic structure detected/);
    }
});
// ---------------------------------------------------------------------------
// Section 8 — whitespace independence (input and output)
// ---------------------------------------------------------------------------
test("whitespace: canonical output contains no insignificant whitespace", () => {
    const c = canonicalize({ a: 1, b: [2, 3], c: { d: 4 } });
    // No spaces, tabs, or newlines anywhere in the output.
    assert.ok(!/[ \t\r\n]/.test(c), `canonical output contains whitespace: ${c}`);
});
test("whitespace: whitespace inside string values is preserved as escape sequences", () => {
    const c = canonicalize("hello   world");
    // Three ASCII spaces become \u0020... or stay as raw space chars (JSON
    // preserves printable space). Both round-trip back to the same string.
    assert.equal(JSON.parse(c), "hello   world");
});
test("whitespace: parse-then-canonicalize erases source formatting", () => {
    const pretty = '{\n  "a": 1,\n  "b": 2\n}';
    const tight = '{"a":1,"b":2}';
    const v1 = JSON.parse(pretty);
    const v2 = JSON.parse(tight);
    assert.equal(canonicalize(v1), canonicalize(v2));
});
// ---------------------------------------------------------------------------
// Section 9 — trailing comma / invalid-JSON inputs
// ---------------------------------------------------------------------------
test("JSON.parse rejects trailing commas in objects", () => {
    assert.throws(() => JSON.parse('{"a":1,}'));
    assert.throws(() => JSON.parse('{"a":1,"b":2,}'));
});
test("JSON.parse rejects trailing commas in arrays", () => {
    assert.throws(() => JSON.parse("[1,2,3,]"));
    assert.throws(() => JSON.parse("[1,]"));
});
test("trailing comma: canonicalize operates on parsed values; JSON.parse owns the trailing-comma gate", () => {
    // canonicalize takes a parsed value, not a string. JSON.parse already
    // refuses trailing-comma inputs (asserted above), so by the time
    // canonicalize sees the value it is necessarily well-formed. We pin
    // that contract end-to-end: trailing-comma source → JSON.parse throws →
    // canonicalize is never reached. Any well-formed JSON value reaches
    // canonicalize safely.
    assert.equal(canonicalize({}), "{}");
    assert.equal(canonicalize([]), "[]");
    assert.equal(canonicalize(null), "null");
    // And values that are not JSON at all still throw (see other tests).
    assert.throws(() => canonicalize(() => 1));
    assert.throws(() => canonicalize(Symbol("x")));
});
// ---------------------------------------------------------------------------
// Section 10 — string escaping rules
// ---------------------------------------------------------------------------
test("strings: control characters are escaped as \\uXXXX", () => {
    assert.equal(canonicalize("\u0000"), '"\\u0000"');
    assert.equal(canonicalize("\u0001"), '"\\u0001"');
    assert.equal(canonicalize("\u001f"), '"\\u001f"');
});
test("strings: backslash and quote are escaped", () => {
    assert.equal(canonicalize('a\\b'), '"a\\\\b"');
    assert.equal(canonicalize('a"b'), '"a\\"b"');
});
test("strings: the slash is NOT escaped (JCS keeps it printable)", () => {
    // JCS keeps '/' unescaped (it's a safe JSON character). The output
    // contains a literal '/' character.
    const c = canonicalize("a/b");
    assert.ok(c.includes("/"), `slash was escaped: ${c}`);
});
//# sourceMappingURL=canonical-invariants.test.js.map