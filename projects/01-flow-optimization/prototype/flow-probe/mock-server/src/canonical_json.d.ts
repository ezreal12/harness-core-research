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
export declare function canonicalJson(value: unknown): string;
//# sourceMappingURL=canonical_json.d.ts.map