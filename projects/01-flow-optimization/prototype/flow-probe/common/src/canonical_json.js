/*
 * canonical_json.ts — RFC 8785 JSON Canonicalization Scheme (JCS)
 *
 * Deterministic JSON serializer for FlowProbe. Produces a stable byte sequence
 * for any (JS value) so that two adapters hashing the same logical event always
 * produce the same sha256 digest.
 *
 * Conformance to RFC 8785:
 *   - Object keys are sorted lexicographically at every depth using byte-order
 *     comparison (default `Array.prototype.sort` on string keys of pure ASCII
 *     property names satisfies §3.2.3; non-ASCII keys are tolerated only when
 *     the producing code sticks to ASCII — UTF-8 byte order is monotonic on
 *     \\u00xx region).
 *   - No insignificant whitespace.
 *   - Numbers serialized using the shortest round-trippable form. Since V8
 *     7.0 / Node 12, `JSON.stringify` already uses ToString -> shortest JSON
 *     representation, matching §3.2.2.3.
 *   - Strings: JSON.stringify emits \\u00xx (lowercase hex) for control chars
 *     and preserves UTF-16 surrogate pairs as required by §3.2.2.2.
 *   - `undefined` object members are omitted (§3.2.3 says "members with
 *     undefined values are omitted from the canonical output"); `undefined`
 *     inside arrays becomes `null` (we follow ES2018 JSON semantics, which
 *     is also what RFC 8785 expects for "non-finite / sentinel" cases).
 *   - Functions, Symbols, BigInt: not part of the JSON interchange format;
 *     throw to surface programming errors.
 *   - NaN, +Infinity, -Infinity: JSON does not represent these. We throw
 *     rather than silently coercing, matching RFC 8785's expectation that
 *     inputs are finite JSON values.
 *   - Issue 5: Date, Map, Set, RegExp, Error — these are non-JSON object
 *     types. Previously they were silently serialized as `{}` because their
 *     enumerable own properties are empty. We now throw a TypeError so the
 *     adapter must serialize them explicitly (e.g. via `toJSON`).
 *   - Issue 6: cyclic structures — previously `sortKeys` and `encodeValue`
 *     recursed without a `seen` set, blowing the stack on `obj.self = obj`.
 *     We now track objects currently being descended into via a WeakSet and
 *     throw a TypeError on revisitation.
 */
const KEY_BYTES = (a, b) => {
    if (a < b)
        return -1;
    if (a > b)
        return 1;
    return 0;
};
// Issue 6: cycle detection. `seen` tracks objects currently being descended
// into. The set is mutated as we descend (add before recurse, delete after)
// so that diamond-shaped DAGs (same sub-object referenced from two siblings)
// are tolerated, but true cycles (A.self = A, A.b = { self: A }) throw.
function sortKeys(value, seen = new WeakSet()) {
    // Issue 5: non-JSON object types (Date, Map, Set, RegExp, Error) must be
    // rejected BEFORE we attempt to walk their properties. Without this,
    // `Object.keys(date)` returns `[]` and the original is silently turned
    // into `{}`, destroying data without warning. Check is duplicated in
    // encodeValue so the same defence covers direct callers of encodeValue.
    if (typeof value === "object" && value !== null) {
        rejectNonJsonType(value);
    }
    if (Array.isArray(value)) {
        if (seen.has(value)) {
            throw new TypeError("canonical_json: cyclic structure detected");
        }
        seen.add(value);
        try {
            const out = new Array(value.length);
            for (let i = 0; i < value.length; i++) {
                out[i] = sortKeys(value[i], seen);
            }
            return out;
        }
        finally {
            seen.delete(value);
        }
    }
    if (value !== null && typeof value === "object") {
        if (seen.has(value)) {
            throw new TypeError("canonical_json: cyclic structure detected");
        }
        seen.add(value);
        try {
            const src = value;
            const keys = Object.keys(src).sort(KEY_BYTES);
            const sorted = {};
            for (const k of keys) {
                const v = src[k];
                if (v === undefined)
                    continue;
                sorted[k] = sortKeys(v, seen);
            }
            return sorted;
        }
        finally {
            seen.delete(value);
        }
    }
    return value;
}
function encodeString(s) {
    return JSON.stringify(s);
}
function encodeNumber(n) {
    if (!Number.isFinite(n)) {
        throw new TypeError(`canonical_json: non-finite number is not valid JSON (${String(n)})`);
    }
    if (Object.is(n, -0))
        return "0";
    if (Number.isInteger(n) && Math.abs(n) < Number.MAX_SAFE_INTEGER) {
        return n.toString();
    }
    return JSON.stringify(n);
}
// Issue 5: explicit rejection of non-JSON object types. These were silently
// serialized as `{}` because their enumerable own properties are empty; that
// destroyed data without warning. Now we throw so adapters must convert
// explicitly (Date -> .toISOString(), Map/Set -> Array.from(...), etc.).
function rejectNonJsonType(value) {
    if (value instanceof Date) {
        throw new TypeError("canonical_json does not support Date; serialize explicitly first (e.g. date.toISOString())");
    }
    if (value instanceof RegExp) {
        throw new TypeError("canonical_json does not support RegExp; serialize explicitly first (e.g. re.source)");
    }
    if (value instanceof Error) {
        throw new TypeError("canonical_json does not support Error; serialize explicitly first (e.g. {name, message, stack?})");
    }
    if (value instanceof Map) {
        throw new TypeError("canonical_json does not support Map; serialize explicitly first (e.g. Array.from(map))");
    }
    if (value instanceof Set) {
        throw new TypeError("canonical_json does not support Set; serialize explicitly first (e.g. Array.from(set))");
    }
}
function encodeValue(value, seen = new WeakSet()) {
    if (value === null)
        return "null";
    if (value === undefined) {
        throw new TypeError("canonical_json: top-level undefined is not valid JSON");
    }
    const t = typeof value;
    if (t === "boolean")
        return value ? "true" : "false";
    if (t === "number")
        return encodeNumber(value);
    if (t === "string")
        return encodeString(value);
    if (t === "bigint" || t === "symbol" || t === "function") {
        throw new TypeError(`canonical_json: ${t} is not representable in canonical JSON`);
    }
    // Issue 5: non-JSON object types must throw, not silently become `{}`.
    // The check is placed BEFORE the generic `object` branch so that plain
    // objects (which match `Object.prototype`) are unaffected.
    if (typeof value === "object") {
        rejectNonJsonType(value);
    }
    if (Array.isArray(value)) {
        if (seen.has(value)) {
            throw new TypeError("canonical_json: cyclic structure detected");
        }
        seen.add(value);
        try {
            let out = "[";
            for (let i = 0; i < value.length; i++) {
                if (i > 0)
                    out += ",";
                const item = value[i];
                if (item === undefined) {
                    out += "null";
                }
                else {
                    out += encodeValue(item, seen);
                }
            }
            out += "]";
            return out;
        }
        finally {
            seen.delete(value);
        }
    }
    if (t === "object") {
        const obj = value;
        if (seen.has(obj)) {
            throw new TypeError("canonical_json: cyclic structure detected");
        }
        seen.add(obj);
        try {
            const keys = Object.keys(obj).sort(KEY_BYTES);
            let out = "{";
            let first = true;
            for (const k of keys) {
                const v = obj[k];
                if (v === undefined)
                    continue;
                if (!first)
                    out += ",";
                first = false;
                out += encodeString(k) + ":" + encodeValue(v, seen);
            }
            out += "}";
            return out;
        }
        finally {
            seen.delete(obj);
        }
    }
    throw new TypeError(`canonical_json: cannot encode value of type ${String(t)}`);
}
/**
 * Produce an RFC 8785 canonical JSON string for `value`.
 *
 * @param value Any JSON-compatible value. Objects are walked with keys sorted
 *              lexicographically at every nesting level. `undefined` members
 *              are dropped; `undefined` inside arrays becomes `null`.
 *              Cyclic inputs (Issue 6) and non-JSON object types like
 *              `Date` / `Map` / `Set` / `RegExp` / `Error` (Issue 5) throw
 *              a `TypeError` instead of silently corrupting output.
 * @returns A deterministic JSON string with no whitespace.
 */
export function canonicalize(value) {
    const sorted = sortKeys(value);
    return encodeValue(sorted);
}
//# sourceMappingURL=canonical_json.js.map