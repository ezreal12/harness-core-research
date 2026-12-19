/**
 * Minimal JSON Canonicalization Scheme (RFC 8785 subset).
 *
 * Enough to derive a byte-stable SHA-256 prefix hash for the mock cache.
 * Differs from RFC 8785 in that we do NOT apply Unicode normalization
 * (NFC) — adapters are expected to feed already-normalized UTF-8. The
 * mock server only relies on key-sort + whitespace-free serialization,
 * which is the invariant most relevant for cache-key stability.
 *
 * When the canonical_json helper from `common/` becomes available, this
 * module can shrink to a one-line re-export.
 */
export function canonicalJson(value) {
    return stringify(value);
}
function stringify(value) {
    if (value === null || value === undefined)
        return "null";
    const t = typeof value;
    if (t === "boolean")
        return value ? "true" : "false";
    if (t === "number") {
        if (!Number.isFinite(value)) {
            throw new TypeError("canonicalJson: non-finite numbers are not supported");
        }
        return JSON.stringify(value);
    }
    if (t === "string")
        return JSON.stringify(value);
    if (Array.isArray(value)) {
        const parts = [];
        for (const item of value) {
            parts.push(stringify(item));
        }
        return "[" + parts.join(",") + "]";
    }
    if (t === "object") {
        const obj = value;
        const keys = Object.keys(obj).sort();
        const parts = [];
        for (const k of keys) {
            const v = obj[k];
            if (v === undefined)
                continue; // JSON.stringify omits undefined keys
            parts.push(JSON.stringify(k) + ":" + stringify(v));
        }
        return "{" + parts.join(",") + "}";
    }
    // functions / symbols have no JSON representation; treat as null so we
    // still produce a deterministic string.
    return "null";
}
//# sourceMappingURL=canonical_json.js.map