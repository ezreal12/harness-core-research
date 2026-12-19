/*
 * hash.ts — sha256 hashing and ULID id generation for FlowProbe.
 *
 * All identifiers and content hashes in the v1 manifest follow the
 * `sha256:<64-hex>` pattern (see references/round-1/manifest.schema.json
 * §RedactedField, §Provenance, §TransformRecord, etc.). This module is the
 * single place those strings are produced.
 *
 * ULIDs are used for session_id (per §2 of 01-manifest-schema-v1.md).
 * The 26-character Crockford base32 layout makes them sortable by creation
 * time, which is essential for replay ordering.
 */
import { createHash, randomBytes } from "node:crypto";
const ENCODING_HEX = "hex";
export function sha256Hex(input) {
    const h = createHash("sha256");
    h.update(input);
    return h.digest(ENCODING_HEX);
}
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
export function segmentHash(content, prefix = "") {
    const h = createHash("sha256");
    if (prefix.length > 0)
        h.update(prefix);
    h.update(content);
    return `sha256:${h.digest(ENCODING_HEX)}`;
}
const CROCKFORD_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function encodeTime(now) {
    if (!Number.isFinite(now) || now < 0) {
        throw new RangeError(`ulid: invalid timestamp ${now}`);
    }
    let out = "";
    let n = Math.floor(now);
    for (let i = 9; i >= 0; i--) {
        const mod = n % 32;
        out = (CROCKFORD_ALPHABET[mod] ?? "0") + out;
        n = (n - mod) / 32;
        if (n === 0 && i <= 4) {
            for (let j = i - 1; j >= 0; j--)
                out = "0" + out;
            break;
        }
    }
    return out.slice(0, 10);
}
function encodeRandom() {
    const buf = randomBytes(16);
    let out = "";
    for (let i = 0; i < 16; i++) {
        const b = buf[i] ?? 0;
        out += CROCKFORD_ALPHABET[b % 32];
    }
    return out.slice(0, 16);
}
/**
 * Generate a Crockford-base32 ULID (26 chars). Time portion is 48 bits
 * (ms since epoch); randomness is 80 bits from `crypto.randomBytes`. ULIDs
 * generated within the same millisecond are still strictly monotonically
 * comparable after sorting by lexical order on the 26-char string because
 * the random suffix contributes distinguishing bytes after the time prefix.
 */
export function ulid() {
    return encodeTime(Date.now()) + encodeRandom();
}
/**
 * Encode a timestamp into the 10-character ULID time prefix. Exposed for
 * replay tooling that needs to synthesise a ULID for a known timestamp.
 */
export function ulidTimePrefix(now = Date.now()) {
    return encodeTime(now);
}
//# sourceMappingURL=hash.js.map