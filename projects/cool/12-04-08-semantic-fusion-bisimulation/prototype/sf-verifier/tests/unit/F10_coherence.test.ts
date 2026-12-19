// WU-21 coherence tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verifyTheorem_5_2_incremental } from '../../src/bisimulation/coherence.ts';

const ONT = {
  version: 'sf.ontology/1' as const,
  keys: {
    x: { slice: 'sA', type: 'int' as const, domain: { pred: 'int_range' as const, min: 0, max: 100 } }
  },
  slices: { sA: { owner_agent: 'A' } },
  imports: [],
  init: { x: 0 }
};

test('F10: clean run holds=true', () => {
  const events = [{ slice_id: 'sA', payload: { op: { writes: { x: 5 } } } }];
  const r = verifyTheorem_5_2_incremental(events, ONT);
  assert.equal(r.holds, true);
  assert.equal(r.violations_count, 0);
});

test('F10: out-of-domain value FAIL at violation_times=[j]', () => {
  const events = [{ slice_id: 'sA', payload: { op: { writes: { x: 999 } } } }];
  const r = verifyTheorem_5_2_incremental(events, ONT);
  assert.equal(r.holds, false);
  assert.deepEqual(r.violation_times, [1]);
});

test('F10: init out-of-domain FAIL at j=0', () => {
  const badOnt = { ...ONT, init: { x: 999 } };
  const r = verifyTheorem_5_2_incremental([], badOnt);
  assert.equal(r.holds, false);
  assert.deepEqual(r.violation_times, [0]);
});