// RED test for WU-05: src/envelope/{canonical, ed25519, merkle, cat13-adapter}.ts
// F1 (canonicalization), F2 (signature), F14 (hash chain), cat13 placeholder.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JCS, Hstate, enc } from '../../src/envelope/canonical.ts';
import { generateKeypair, signEventSync, verifyEventSignature } from '../../src/envelope/ed25519.ts';
import { buildHashChain, verdictByte } from '../../src/envelope/merkle.ts';
import { CAT13_SCHEMA_ID, wrapAsCat13Placeholder, makeHeaderDigest } from '../../src/envelope/cat13-adapter.ts';

test('F1 JCS: keys sorted regardless of insertion order', () => {
  assert.equal(JCS({ b: 2, a: 1 }), '{"a":1,"b":2}');
  assert.equal(JCS({ x: { c: 3, b: 2, a: 1 } }), '{"x":{"a":1,"b":2,"c":3}}');
});

test('F1 JCS: arrays preserve order', () => {
  assert.equal(JCS([3, 1, 2]), '[3,1,2]');
  assert.equal(JCS([{ b: 2, a: 1 }, { d: 4, c: 3 }]), '[{"a":1,"b":2},{"c":3,"d":4}]');
});

test('F1 JCS: rejects non-integer floats (math-spec D1)', () => {
  assert.throws(() => JCS({ x: 1.5 }), /non-integer/);
  assert.throws(() => JCS([3.14159]), /non-integer/);
  assert.doesNotThrow(() => JCS([1.0]));
});

test('F1 Hstate: identical states produce identical hash regardless of key order', () => {
  const h1 = Hstate({ x: 1, y: 2, z: 3 });
  const h2 = Hstate({ z: 3, y: 2, x: 1 });
  assert.equal(h1, h2);
  assert.match(h1, /^[0-9a-f]{64}$/);
});

test('F1 enc: length prefix is 4-byte big-endian', () => {
  const e = enc('hi');
  assert.equal(e.length, 4 + 2);
  assert.equal(e.readUInt32BE(0), 2);
  assert.equal(e.subarray(4).toString(), 'hi');
});

test('F2: signed event verifies', async () => {
  const kp = await generateKeypair();
  const scopedEvent = {
    event_id: '0193f8b0-0000-7000-8000-000000000099',
    slice_id: 'sA',
    payload: {
      agent_id: 'A',
      seq: 1,
      lamport: 1,
      op: { kind: 'write', writes: { x: 1 } },
      state_after_hash: 'a'.repeat(64)
    },
    ts_ns: 1000
  };
  const sig = signEventSync(scopedEvent, kp.secretKey);
  const ok = await verifyEventSignature(scopedEvent, {
    pubkey_b64: kp.publicKey,
    signature_b64: sig
  });
  assert.equal(ok, true);
});

test('F2: tampered event fails verification', async () => {
  const kp = await generateKeypair();
  const scopedEvent = {
    event_id: '0193f8b0-0000-7000-8000-0000000000aa',
    slice_id: 'sA',
    payload: {
      agent_id: 'A',
      seq: 1,
      lamport: 1,
      op: { kind: 'write', writes: { x: 1 } },
      state_after_hash: 'a'.repeat(64)
    },
    ts_ns: 1000
  };
  const sig = signEventSync(scopedEvent, kp.secretKey);
  const tampered = {
    ...scopedEvent,
    payload: { ...scopedEvent.payload, op: { kind: 'write', writes: { x: 99 } } }
  };
  const ok = await verifyEventSignature(tampered, {
    pubkey_b64: kp.publicKey,
    signature_b64: sig
  });
  assert.equal(ok, false);
});

test('F14: hash chain builds deterministically', () => {
  const hd = makeHeaderDigest('tr-1', 'deterministic', 'a'.repeat(64), 'b'.repeat(64), 'c'.repeat(64));
  const chs = ['d'.repeat(64), 'e'.repeat(64), 'f'.repeat(64)];
  const vs = ['PASS', 'PASS', 'FAIL'];
  const r1 = buildHashChain({ header_digest: hd, content_hashes: chs, verdicts: vs });
  const r2 = buildHashChain({ header_digest: hd, content_hashes: chs, verdicts: vs });
  assert.equal(r1.final, r2.final);
  assert.equal(r1.chain.length, 4);
  assert.match(r1.final, /^[0-9a-f]{64}$/);
});

test('F14: chain changes when any content hash changes', () => {
  const hd = makeHeaderDigest('tr-1', 'deterministic', 'a'.repeat(64), 'b'.repeat(64), 'c'.repeat(64));
  const r1 = buildHashChain({ header_digest: hd, content_hashes: ['d'.repeat(64)], verdicts: ['PASS'] });
  const r2 = buildHashChain({ header_digest: hd, content_hashes: ['e'.repeat(64)], verdicts: ['PASS'] });
  assert.notEqual(r1.final, r2.final);
});

test('F14: verdictByte encodes 4 bits', () => {
  assert.equal(verdictByte({ e: true, sig: true, s1: true, s3: true }), 0x0f);
  assert.equal(verdictByte({ e: true, sig: true, s1: false, s3: true }), 0x0b);
});

test('cat13 placeholder: schema id fixed at v0', () => {
  assert.equal(CAT13_SCHEMA_ID, 'sf.global-envelope/v0');
  const wrapped = wrapAsCat13Placeholder({ trace_id: 'tr-1' });
  assert.equal((wrapped as { schema: string }).schema, 'sf.global-envelope/v0');
});