import { test } from "node:test";
import assert from "node:assert/strict";
import { canonicalJson } from "../src/canonical_json.ts";

test("canonicalJson emits primitive values", () => {
  assert.equal(canonicalJson(null), "null");
  assert.equal(canonicalJson(true), "true");
  assert.equal(canonicalJson(false), "false");
  assert.equal(canonicalJson(0), "0");
  assert.equal(canonicalJson(42), "42");
  assert.equal(canonicalJson("hi"), '"hi"');
  assert.equal(canonicalJson(""), '""');
});

test("canonicalJson sorts object keys lexicographically", () => {
  const a = canonicalJson({ b: 1, a: 2, c: 3 });
  const b = canonicalJson({ c: 3, a: 2, b: 1 });
  assert.equal(a, b);
  assert.equal(a, '{"a":2,"b":1,"c":3}');
});

test("canonicalJson handles nested objects and arrays deterministically", () => {
  const a = canonicalJson({ messages: [{ role: "user", content: "hi" }] });
  const b = canonicalJson({ messages: [{ role: "user", content: "hi" }] });
  assert.equal(a, b);
  // Keys inside nested objects are also lexicographically sorted.
  assert.equal(a, '{"messages":[{"content":"hi","role":"user"}]}');
});

test("canonicalJson array order is preserved", () => {
  const a = canonicalJson([1, 2, 3]);
  const b = canonicalJson([3, 2, 1]);
  assert.notEqual(a, b);
  assert.equal(a, "[1,2,3]");
  assert.equal(b, "[3,2,1]");
});

test("canonicalJson escapes strings like JSON.stringify", () => {
  const a = canonicalJson("a\"b\\c\nd");
  const b = JSON.stringify("a\"b\\c\nd");
  assert.equal(a, b);
});

test("canonicalJson rejects non-finite numbers", () => {
  assert.throws(() => canonicalJson(Number.NaN), /non-finite/);
  assert.throws(() => canonicalJson(Infinity), /non-finite/);
  assert.throws(() => canonicalJson(-Infinity), /non-finite/);
});

test("canonicalJson handles empty containers", () => {
  assert.equal(canonicalJson({}), "{}");
  assert.equal(canonicalJson([]), "[]");
});

test("canonicalJson treats undefined as null in arrays", () => {
  // JSON.stringify converts undefined → null inside arrays; we mirror that.
  assert.equal(canonicalJson([1, undefined, 3]), "[1,null,3]");
});

test("canonicalJson omits undefined-valued keys from objects", () => {
  assert.equal(
    canonicalJson({ a: 1, b: undefined, c: 3 }),
    '{"a":1,"c":3}',
  );
});
