export declare function sha256Hex(input: string | Buffer): string;
/**
 * Compute the schema-conformant segment hash string `sha256:<hex>`.
 *
 * The optional `prefix` is mixed into the input before hashing so callers can
 * namespace the hash by provenance (e.g. `"pi/system"` vs `"hermes/memory"`)
 * without changing the output format adapters expect to write into manifest
 * fields. When `prefix` is the empty string, the result is identical to
 * `sha256Hex(content)`; when `prefix` is non-empty, prefix bytes and content
 * bytes are concatenated and hashed as a single stream (no separator).
 */
export declare function segmentHash(content: string, prefix?: string): string;
/**
 * Generate a Crockford-base32 ULID (26 chars). Time portion is 48 bits
 * (ms since epoch); randomness is 80 bits from `crypto.randomBytes`. ULIDs
 * generated within the same millisecond are still strictly monotonically
 * comparable after sorting by lexical order on the 26-char string because
 * the random suffix contributes distinguishing bytes after the time prefix.
 */
export declare function ulid(): string;
/**
 * Encode a timestamp into the 10-character ULID time prefix. Exposed for
 * replay tooling that needs to synthesise a ULID for a known timestamp.
 */
export declare function ulidTimePrefix(now?: number): string;
//# sourceMappingURL=hash.d.ts.map