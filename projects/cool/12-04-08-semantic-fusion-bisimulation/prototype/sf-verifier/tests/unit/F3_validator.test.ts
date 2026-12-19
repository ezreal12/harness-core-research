// RED test for WU-02: validator.ts F3 schema rejection with E1 code.
// Per math-spec F3 / P7 row 1: malformed JSON / schema-violating input → REJECT with code E1.
// Imports use explicit .ts extension (Node24 ESM strip-types requires it).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateSfInputs } from '../../src/schema/validator.ts';

test('F3 E1: malformed JSON-shape record rejected with E1', () => {
  const bad = {
    // missing required 'signature' field → E1 (schema mismatch)
    scoped_event: {
      event_id: '0193f8b0-0000-7000-8000-000000000001',
      slice_id: 'sA',
      payload: {
        agent_id: 'A',
        seq: 1,
        lamport: 1,
        op: { kind: 'write', writes: {} },
        state_after_hash: 'a'.repeat(64)
      },
      ts_ns: 1000
    }
  };
  const result = validateSfInputs(bad);
  assert.equal(result.admissible, false, 'must be inadmissible');
  assert.ok(
    result.violations.some((v) => v.code === 'E1'),
    `must emit E1 violation; got ${JSON.stringify(result.violations)}`
  );
});

test('F3 E6: floating-point value in writes rejected with E6', () => {
  const fp = {
    scoped_event: {
      event_id: '0193f8b0-0000-7000-8000-000000000002',
      slice_id: 'sA',
      payload: {
        agent_id: 'A',
        seq: 1,
        lamport: 1,
        op: { kind: 'write', writes: { x: 1.5 } },
        state_after_hash: 'a'.repeat(64)
      },
      ts_ns: 1000
    },
    signature: {
      algorithm: 'ed25519',
      pubkey_id: 'A',
      signature_b64: 'AAAA'
    }
  };
  const result = validateSfInputs(fp);
  assert.equal(result.admissible, false);
  assert.ok(result.violations.some((v) => v.code === 'E6'));
});

test('F3 R1e: nested temporal operator rejected with R1e', () => {
  const ruleRow = {
    scoped_event: {
      event_id: '0193f8b0-0000-7000-8000-000000000003',
      slice_id: 'sA',
      payload: {
        agent_id: 'A',
        seq: 1,
        lamport: 1,
        op: { kind: 'write', writes: { x: 1 } },
        state_after_hash: 'a'.repeat(64)
      },
      ts_ns: 1000
    },
    local_rule: {
      rule_id: 'R-bad',
      property: 'safety',
      scope_slice: 'sA',
      predicate: JSON.stringify({
        op: 'ALWAYS',
        p: {
          op: 'EVENTUALLY_K', // nested temporal — R1e violation per §2.2-1
          p: { op: 'cmp', key: 'x', rel: 'le', rhs: 2 },
          k: 5
        }
      })
    },
    signature: { algorithm: 'ed25519', pubkey_id: 'A', signature_b64: 'AAAA' }
  };
  const result = validateSfInputs(ruleRow);
  assert.equal(result.admissible, false);
  assert.ok(
    result.violations.some((v) => v.code === 'R1e'),
    `must emit R1e; got ${JSON.stringify(result.violations)}`
  );
});

test('F3 R1c: property-op mismatch (safety + EVENTUALLY_K) rejected', () => {
  const row = {
    scoped_event: {
      event_id: '0193f8b0-0000-7000-8000-000000000004',
      slice_id: 'sA',
      payload: {
        agent_id: 'A',
        seq: 1,
        lamport: 1,
        op: { kind: 'write', writes: { x: 1 } },
        state_after_hash: 'a'.repeat(64)
      },
      ts_ns: 1000
    },
    local_rule: {
      rule_id: 'R-bad2',
      property: 'safety',
      scope_slice: 'sA',
      predicate: JSON.stringify({
        op: 'EVENTUALLY_K', // mismatch with property=safety → R1c
        p: { op: 'cmp', key: 'x', rel: 'le', rhs: 2 },
        k: 5
      })
    },
    signature: { algorithm: 'ed25519', pubkey_id: 'A', signature_b64: 'AAAA' }
  };
  const result = validateSfInputs(row);
  assert.equal(result.admissible, false);
  assert.ok(result.violations.some((v) => v.code === 'R1c'));
});

test('F3 admissible: minimal valid record passes', () => {
  const ok = {
    scoped_event: {
      event_id: '0193f8b0-0000-7000-8000-000000000005',
      slice_id: 'sA',
      payload: {
        agent_id: 'A',
        seq: 1,
        lamport: 1,
        op: { kind: 'write', writes: { x: 1 } },
        state_after_hash: 'a'.repeat(64)
      },
      ts_ns: 1000
    },
    signature: { algorithm: 'ed25519', pubkey_id: 'A', signature_b64: 'AAAA' }
  };
  const result = validateSfInputs(ok);
  assert.equal(result.admissible, true, `got ${JSON.stringify(result.violations)}`);
});