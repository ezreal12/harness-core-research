// cat14 cross-harness adapter tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adaptToSfInputs, detectFormat, piEventToSfInputs, hermesEventToSfInputs } from '../../src/cat14/cross-harness-adapter.ts';
import { validateSfInputs } from '../../src/schema/validator.ts';

test('cat14: pi-format adapts to sf-native (rejected by sf schema)', () => {
  // Pi row uses 'data' instead of 'payload'.
  const piRow = {
    event_id: '0193f8b0-0000-7000-8000-000000000099',
    slice_id: 'sA',
    data: { agent_id: 'A', seq: 1, lamport: 1, op: { kind: 'write', writes: { x: 1 } }, state_after_hash: 'a'.repeat(64) },
    sig: { algorithm: 'ed25519', pubkey_id: 'A', signature_b64: 'AAAA' }
  };
  const adapted = adaptToSfInputs(piRow);
  const r = validateSfInputs(adapted);
  // After adaptation, payload is present and signature is named correctly.
  assert.equal(r.admissible, true);
});

test('cat14: hermes-format adapts to sf-native', () => {
  const hRow = {
    event_id: '0193f8b0-0000-7000-8000-000000000099',
    topic: 'sA',
    payload: { agent_id: 'A', seq: 1, lamport: 1, op: { kind: 'write', writes: { x: 1 } }, state_after_hash: 'a'.repeat(64) },
    signature: { algorithm: 'ed25519', pubkey_id: 'A', signature_b64: 'AAAA' }
  };
  const adapted = adaptToSfInputs(hRow);
  const r = validateSfInputs(adapted);
  assert.equal(r.admissible, true);
});

test('cat14: detectFormat distinguishes pi vs hermes vs sf-native', () => {
  assert.equal(detectFormat([{ data: {} }]), 'pi');
  assert.equal(detectFormat([{ topic: 'x' }]), 'hermes');
  assert.equal(detectFormat([{ scoped_event: {} }]), 'sf-native');
  assert.equal(detectFormat([]), 'sf-native');
});

test('cat14: piEventToSfInputs is identity for sf-native shape', () => {
  const r = piEventToSfInputs({
    scoped_event: {
      event_id: '0193f8b0-0000-7000-8000-000000000099',
      slice_id: 'sA',
      payload: { agent_id: 'A', seq: 1, lamport: 1, op: { kind: 'write', writes: { x: 1 } }, state_after_hash: 'a'.repeat(64) },
      ts_ns: 1000
    },
    signature: { algorithm: 'ed25519', pubkey_id: 'A', signature_b64: 'AAAA' }
  });
  assert.equal(r.scoped_event.slice_id, 'sA');
  assert.equal(r.signature.algorithm, 'ed25519');
});

test('cat14: hermesEventToSfInputs is identity for sf-native shape', () => {
  const r = hermesEventToSfInputs({ scoped_event: {}, signature: {} });
  assert.deepEqual(r.scoped_event, {});
});
