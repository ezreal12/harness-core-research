// src/envelope/ed25519.ts — F2 이벤트 서명 검증 (math-spec D3 + F2)
// Uses @noble/ed25519 v2 (sync API).

import * as ed from '@noble/ed25519';
import { createHash } from 'node:crypto';
import { enc, JCS } from './canonical.ts';

/** sha512 sync (required by @noble/ed25519 v2). */
ed.etc.sha512Sync = (...m: Uint8Array[]): Uint8Array => {
  // Node crypto's sha512 is deterministic and RFC-compliant.

  const h = createHash('sha512');
  for (const part of m) h.update(Buffer.from(part));
  return new Uint8Array(h.digest());
};

export interface SignatureInput {
  pubkey_b64: string;
  signature_b64: string;
}

/** Compute the message bytes for event signature: enc("("sf-event/1")") ∥ enc(JCS(scoped_event)). */
export function eventSignatureMessage(scopedEvent: unknown): Uint8Array {
  const partA = enc('sf-event/1');
  const partB = enc(JCS(scopedEvent));
  return new Uint8Array(Buffer.concat([partA, partB]));
}

/** Verify an event signature. Returns true iff valid. */
export async function verifyEventSignature(
  scopedEvent: unknown,
  sig: SignatureInput
): Promise<boolean> {
  try {
    const msg = eventSignatureMessage(scopedEvent);
    const sigBytes = Buffer.from(sig.signature_b64, 'base64');
    const pkBytes = Buffer.from(sig.pubkey_b64, 'base64');
    return await ed.verify(sigBytes, msg, pkBytes);
  } catch {
    return false;
  }
}

/** Compute validator signature message: enc("("sf-validation/1")") ∥ enc(content_hash). */
export function validatorSignatureMessage(contentHashHex: string): Uint8Array {
  const partA = enc('sf-validation/1');
  const partB = enc(contentHashHex);
  return new Uint8Array(Buffer.concat([partA, partB]));
}

/** Verify a validator signature. */
export async function verifyValidatorSignature(
  contentHashHex: string,
  sig_b64: string,
  pubkey_b64: string
): Promise<boolean> {
  try {
    const msg = validatorSignatureMessage(contentHashHex);
    const sigBytes = Buffer.from(sig_b64, 'base64');
    const pkBytes = Buffer.from(pubkey_b64, 'base64');
    return await ed.verify(sigBytes, msg, pkBytes);
  } catch {
    return false;
  }
}

/** Generate a keypair deterministically from a 32-byte seed (math-spec §8-1 determinism). */
export async function generateDeterministicKeypair(seed: Uint8Array): Promise<{ publicKey: string; secretKey: string }> {
  if (seed.length !== 32) throw new Error('seed must be 32 bytes');
  const pk = await ed.getPublicKeyAsync(seed);
  return {
    publicKey: Buffer.from(pk).toString('base64'),
    secretKey: Buffer.from(seed).toString('base64')
  };
}
export async function generateKeypair(): Promise<{ publicKey: string; secretKey: string }> {
  const sk = ed.utils.randomPrivateKey();
  const pk = await ed.getPublicKeyAsync(sk);
  return {
    publicKey: Buffer.from(pk).toString('base64'),
    secretKey: Buffer.from(sk).toString('base64')
  };
}

/** Sign an event synchronously (test-only). */
export function signEventSync(scopedEvent: unknown, secretKeyB64: string): string {
  const msg = eventSignatureMessage(scopedEvent);
  const skBytes = Buffer.from(secretKeyB64, 'base64');
  const sig = ed.sign(msg, skBytes);
  return Buffer.from(sig).toString('base64');
}