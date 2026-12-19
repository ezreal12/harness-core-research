// src/envelope/merkle.ts — F14 해시 체인 (math-spec F14 verbatim)

import { enc, H, JCS } from './canonical.ts';

export interface ChainInput {
  header_digest: Record<string, unknown>;
  content_hashes: string[];
  verdicts: string[]; // per-event verdict byte
}

/**
 * Build the deterministic verdict byte encoding (math-spec F14):
 * bit 0 = schema (E) ok, bit 1 = sig ok, bit 2 = S1/A ok, bit 3 = S3/O ok.
 * REJECT/FAIL verdicts set the corresponding bit to 0.
 */
export function verdictByte(ok: { e: boolean; sig: boolean; s1: boolean; s3: boolean }): number {
  let b = 0;
  if (ok.e) b |= 0x01;
  if (ok.sig) b |= 0x02;
  if (ok.s1) b |= 0x04;
  if (ok.s3) b |= 0x08;
  // For PASS verdicts, all bits set; FAIL/REJECT mark non-passing bits.
  return b;
}

/** Build the hash chain c_0..c_N per math-spec F14. Returns the full chain and final hash. */
export function buildHashChain(input: ChainInput): { chain: string[]; final: string } {
  const headerDigest = H(JCS(input.header_digest));
  const c0 = H(Buffer.concat([enc('sf.global-envelope/v0'), enc(headerDigest)]));
  const chain: string[] = [c0];
  for (let i = 0; i < input.content_hashes.length; i++) {
    const prev = chain[i] as string;
    const ch = input.content_hashes[i] as string;
    const vb = input.verdicts[i] ?? 'NOT_EVALUATED';
    const next = H(Buffer.concat([enc(prev), enc(ch), enc(vb)]));
    chain.push(next);
  }
  return { chain, final: chain[chain.length - 1] as string };
}