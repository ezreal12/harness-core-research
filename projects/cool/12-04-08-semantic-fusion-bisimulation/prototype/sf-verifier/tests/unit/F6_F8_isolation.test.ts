// WU-22 isolation tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkS1_Fidelity, checkS3_Order, checkCausalIsolation, buildCitationsMap } from '../../src/bisimulation/isolation.ts';

const ONT = {
  version: 'sf.ontology/1' as const,
  keys: {
    x: { slice: 'sA', type: 'int' as const, domain: { pred: 'int_range' as const, min: 0, max: 100 } },
    y: { slice: 'sB', type: 'int' as const, domain: { pred: 'int_range' as const, min: 0, max: 100 } }
  },
  slices: { sA: { owner_agent: 'A' }, sB: { owner_agent: 'B' } },
  imports: [],
  init: { x: 0, y: 0 }
};

function ev(eid: string, sid: string, aid: string, seq: number, lam: number, writes: Record<string, number> = {}, kind: 'write' | 'import' | 'crash' = 'write', cite?: { src_event_id: string; src_key: string; src_content_hash: string }) {
  return { scoped_event: { event_id: eid, slice_id: sid, payload: { agent_id: aid, seq, lamport: lam, op: { kind, writes, ...(cite ? { cite } : {}) }, state_after_hash: 'hash_' + eid }, ts_ns: lam * 1000 }, signature: { algorithm: 'ed25519' as const, pubkey_id: aid, signature_b64: 'stub' } };
}

test('F6 A1: foreign write rejected', () => {
  const events = [ev('e1', 'sA', 'A', 1, 1, { y: 5 })];
  const cits = buildCitationsMap(events);
  const r = checkS1_Fidelity(events, ONT, cits);
  assert.equal(r.ok, false);
  assert.ok(r.violations.some((v) => v.code === 'A1' && v.detail.includes('foreign write')));
});

test('F6 A2: domain violation rejected', () => {
  const events = [ev('e1', 'sA', 'A', 1, 1, { x: 999 })];
  const cits = buildCitationsMap(events);
  const r = checkS1_Fidelity(events, ONT, cits);
  assert.equal(r.ok, false);
  assert.ok(r.violations.some((v) => v.code === 'A2'));
});

test('F6 A3: import cite missing source rejected', () => {
  const events = [ev('e2', 'sB', 'B', 1, 2, { y: 5 }, 'import', { src_event_id: 'nonexistent', src_key: 'y', src_content_hash: 'h' })];
  const cits = buildCitationsMap(events);
  const r = checkS1_Fidelity(events, ONT, cits);
  assert.equal(r.ok, false);
  assert.ok(r.violations.some((v) => v.code === 'A3'));
});

test('F6 A3: import value mismatch rejected', () => {
  const events = [
    ev('e1', 'sA', 'A', 1, 1, { x: 5 }),
    ev('e2', 'sB', 'B', 1, 2, { y: 99 }, 'import', { src_event_id: 'e1', src_key: 'x', src_content_hash: 'hash_e1' })
  ];
  const cits = buildCitationsMap(events);
  const r = checkS1_Fidelity(events, ONT, cits);
  assert.equal(r.ok, false);
  assert.ok(r.violations.some((v) => v.code === 'A3' && v.detail.includes('value')));
});

test('F5 O1: lamport regression rejected', () => {
  const events = [ev('e1', 'sA', 'A', 1, 5, { x: 1 }), ev('e2', 'sA', 'A', 2, 3, { x: 2 })];
  const r = checkS3_Order(events);
  assert.equal(r.ok, false);
  assert.ok(r.violations.some((v) => v.code === 'O1'));
});

test('F5 O3: posthumous event after crash rejected', () => {
  const events = [
    ev('e1', 'sA', 'A', 1, 5, { x: 1 }),
    ev('e2', 'sA', 'A', 2, 10, {}, 'crash'),
    ev('e3', 'sA', 'A', 3, 15, { x: 99 })
  ];
  const r = checkS3_Order(events);
  assert.equal(r.ok, false);
  assert.ok(r.violations.some((v) => v.code === 'O3'));
});

test('F8 isolation: clean run no violations', () => {
  const ph = { sA: ['init', 'sa1', 'sa1'], sB: ['init', 'init', 'sb1'] };
  const eventSlices = ['sA', 'sB'];
  const r = checkCausalIsolation(ph, ph, eventSlices);
  assert.equal(r.ok, true);
});

test('F8 isolation: merge bug detected', () => {
  const phBefore = { sA: ['init', 'sa1', 'sa1'], sB: ['init', 'init', 'sb1'] };
  const phAfter = { sA: ['init', 'sa1', 'sa1'], sB: ['init', 'CORRUPTED', 'sb1'] };
  const eventSlices = ['sA', 'sB'];
  const r = checkCausalIsolation(phBefore, phAfter, eventSlices);
  assert.equal(r.ok, false);
  assert.equal(r.violations[0]?.j, 1);
  assert.equal(r.violations[0]?.victim_slice, 'sB');
});
