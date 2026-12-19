// src/envelope/canonical.ts — F1 정본화·해시 (math-spec D4)
// JCS (RFC 8785) subset: only int | string | bool | null | array | object (no floats — math-spec D1).
// SHA-256 via node:crypto. Length-prefixed encoding `enc()` for unambiguous concatenation.

import { createHash } from 'node:crypto';

/** JCS-canonicalize a JSON value per RFC 8785 (subset for math-spec D1). */
export function JCS(value: unknown): string {
  return canonicalize(value);
}

function canonicalize(v: unknown): string {
  if (v === null) return 'null';
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (typeof v === 'number') {
    if (!Number.isInteger(v) || !Number.isFinite(v)) {
      throw new Error(`JCS: non-integer number forbidden by math-spec D1: ${v}`);
    }
    return String(v);
  }
  if (typeof v === 'string') return JSON.stringify(v);
  if (Array.isArray(v)) {
    const inner = v.map((x) => canonicalize(x)).join(',');
    return `[${inner}]`;
  }
  if (typeof v === 'object') {
    const obj = v as Record<string, unknown>;
    const keys = Object.keys(obj).sort();
    const parts: string[] = [];
    for (const k of keys) {
      parts.push(`${JSON.stringify(k)}:${canonicalize(obj[k])}`);
    }
    return `{${parts.join(',')}}`;
  }
  throw new Error(`JCS: unsupported value type: ${typeof v}`);
}

/** SHA-256 hex digest. */
export function H(bytes: Buffer | string): string {
  return createHash('sha256').update(bytes).digest('hex');
}

/** Length-prefixed encoding: 4-byte big-endian length + raw bytes. */
export function enc(data: Buffer | string): Buffer {
  const buf = typeof data === 'string' ? Buffer.from(data, 'utf8') : Buffer.from(data);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(buf.length, 0);
  return Buffer.concat([len, buf]);
}

/** H_state(σ|_K') — hash of JCS({k: σ(k) | k in K'}). */
export function Hstate(projection: Record<string, unknown>): string {
  return H(JCS(projection));
}

/** content_hash of a scoped_event per math-spec D3. */
export function contentHash(scopedEvent: unknown): string {
  return H(JCS(scopedEvent));
}