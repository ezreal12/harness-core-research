// scripts/verify.mjs — smoke-test for FlowProbe common invariants.
//
// Runs without `npm install`. Inlines the algorithms from `src/*.ts` (which
// have no external dependencies beyond Node built-ins) so we can verify
// correctness of the logic without bringing the TypeScript toolchain online.
//
// For the canonical test suite, see `tests/*.test.ts` (runs once TypeScript
// is installed and the package is built).

import { strict as assert } from "node:assert";
import { createHash, randomBytes } from "node:crypto";

// --- inline canonical_json -------------------------------------------------
const KEY_BYTES = (a, b) => {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
};

function sortKeys(value) {
  if (Array.isArray(value)) {
    const out = new Array(value.length);
    for (let i = 0; i < value.length; i++) out[i] = sortKeys(value[i]);
    return out;
  }
  if (value !== null && typeof value === "object") {
    const src = value;
    const keys = Object.keys(src).sort(KEY_BYTES);
    const sorted = {};
    for (const k of keys) {
      const v = src[k];
      if (v === undefined) continue;
      sorted[k] = sortKeys(v);
    }
    return sorted;
  }
  return value;
}

function encodeNumber(n) {
  if (!Number.isFinite(n)) throw new TypeError("non-finite");
  if (Object.is(n, -0)) return "0";
  if (Number.isInteger(n) && Math.abs(n) < Number.MAX_SAFE_INTEGER) {
    return n.toString();
  }
  return JSON.stringify(n);
}

function encodeValue(value) {
  if (value === null) return "null";
  if (value === undefined) throw new TypeError("top-level undefined");
  const t = typeof value;
  if (t === "boolean") return value ? "true" : "false";
  if (t === "number") return encodeNumber(value);
  if (t === "string") return JSON.stringify(value);
  if (Array.isArray(value)) {
    let out = "[";
    for (let i = 0; i < value.length; i++) {
      if (i > 0) out += ",";
      const item = value[i];
      out += item === undefined ? "null" : encodeValue(item);
    }
    return out + "]";
  }
  if (t === "object") {
    const obj = value;
    const keys = Object.keys(obj).sort(KEY_BYTES);
    let out = "{";
    let first = true;
    for (const k of keys) {
      const v = obj[k];
      if (v === undefined) continue;
      if (!first) out += ",";
      first = false;
      out += JSON.stringify(k) + ":" + encodeValue(v);
    }
    return out + "}";
  }
  throw new TypeError("bad type");
}

function canonicalize(value) {
  return encodeValue(sortKeys(value));
}

// --- inline sha256 + segmentHash + ULID -----------------------------------
function sha256Hex(input) {
  return createHash("sha256").update(input).digest("hex");
}

function segmentHash(content, prefix = "") {
  const h = createHash("sha256");
  if (prefix.length > 0) h.update(prefix);
  h.update(content);
  return `sha256:${h.digest("hex")}`;
}

const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function ulid() {
  let now = Date.now();
  let time = "";
  for (let i = 9; i >= 0; i--) {
    const mod = now % 32;
    time = CROCKFORD[mod] + time;
    now = (now - mod) / 32;
    if (now === 0 && i <= 4) {
      for (let j = i - 1; j >= 0; j--) time = "0" + time;
      break;
    }
  }
  time = time.slice(0, 10);
  const buf = randomBytes(16);
  let rand = "";
  for (let i = 0; i < 16; i++) rand += CROCKFORD[(buf[i] ?? 0) % 32];
  return time + rand;
}

// --- verify canonical_json ------------------------------------------------
const a = canonicalize({ b: 2, a: 1, nested: { z: 1, y: 2 } });
const b = canonicalize({ a: 1, b: 2, nested: { y: 2, z: 1 } });
assert.equal(a, b, "insertion-order independence");
assert.equal(a, '{"a":1,"b":2,"nested":{"y":2,"z":1}}');

assert.equal(canonicalize(1e2), "100");
assert.equal(canonicalize(-0), "0");
assert.equal(canonicalize({ a: 1, b: undefined, c: 3 }), '{"a":1,"c":3}');
assert.equal(canonicalize([1, undefined, 3]), "[1,null,3]");
assert.throws(() => canonicalize(NaN));
assert.throws(() => canonicalize(Infinity));

// --- verify hash -----------------------------------------------------------
assert.equal(
  sha256Hex("abc"),
  "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
);
assert.equal(
  sha256Hex(""),
  "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
);
assert.match(segmentHash("x"), /^sha256:[0-9a-f]{64}$/);
assert.equal(segmentHash("x"), `sha256:${sha256Hex("x")}`);
assert.notEqual(segmentHash("x"), segmentHash("x", "pi/system"));

// --- verify ULID -----------------------------------------------------------
const id = ulid();
assert.match(id, /^[0-9A-HJKMNP-TV-Z]{26}$/);

console.log("OK  canonical_json determinism + sha256 + ulid + segmentHash");
console.log("    canonical(a) =", a);
console.log("    ulid         =", id);
