// WU-20 proposition-5-4 tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verifyProposition_5_4 } from '../../src/bisimulation/proposition-5-4.ts';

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

test('F12 clean crash: holds=true', () => {
  const events = [
    { agent_id: 'A', lamport: 1, op_kind: 'write' as const, writes: { x: 1 } },
    { agent_id: 'B', lamport: 2, op_kind: 'write' as const, writes: { y: 5 } },
    { agent_id: 'A', lamport: 3, op_kind: 'crash' as const, writes: {} }
  ];
  const r = verifyProposition_5_4(events, ONT);
  assert.equal(r.failed_agent, 'A');
  assert.equal(r.holds, true);
});

test('F12 posthumous event after crash: holds=false', () => {
  const events = [
    { agent_id: 'A', lamport: 1, op_kind: 'write' as const, writes: { x: 1 } },
    { agent_id: 'A', lamport: 3, op_kind: 'crash' as const, writes: {} },
    { agent_id: 'A', lamport: 5, op_kind: 'write' as const, writes: { x: 99 } }
  ];
  const r = verifyProposition_5_4(events, ONT);
  assert.equal(r.failed_agent, 'A');
  assert.equal(r.holds, false);
});

test('F12 no crash: holds=true trivially', () => {
  const events = [
    { agent_id: 'A', lamport: 1, op_kind: 'write' as const, writes: { x: 1 } }
  ];
  const r = verifyProposition_5_4(events, ONT);
  assert.equal(r.failed_agent, null);
  assert.equal(r.holds, true);
});