// RED test for WU-03: src/ontology/minimal.ts — D2 DomainPred 7 predicates.
// Each predicate is a TOTAL FUNCTION: dom_k(v) ∈ {true,false}. (math-spec D2)

import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as ont from '../../src/ontology/minimal.ts';
const { evalDomainPred, DomainPredError } = ont;
type DomainPred = ont.DomainPred;

test('D2 int_range: total function on edge cases', () => {
  const p: DomainPred = { pred: 'int_range', min: 0, max: 10 };
  assert.equal(evalDomainPred(p, 0), true);
  assert.equal(evalDomainPred(p, 10), true);
  assert.equal(evalDomainPred(p, -1), false);
  assert.equal(evalDomainPred(p, 11), false);
  assert.equal(evalDomainPred(p, 5), true);
});

test('D2 enum: only declared values accepted', () => {
  const p: DomainPred = { pred: 'enum', values: ['low', 'mid', 'high'] };
  assert.equal(evalDomainPred(p, 'low'), true);
  assert.equal(evalDomainPred(p, 'mid'), true);
  assert.equal(evalDomainPred(p, 'high'), true);
  assert.equal(evalDomainPred(p, 'extra'), false);
  assert.equal(evalDomainPred(p, ''), false);
});

test('D2 bool: only true|false accepted', () => {
  assert.equal(evalDomainPred({ pred: 'bool' }, true), true);
  assert.equal(evalDomainPred({ pred: 'bool' }, false), true);
  assert.equal(evalDomainPred({ pred: 'bool' }, 'true'), false);
  assert.equal(evalDomainPred({ pred: 'bool' }, 1), false);
});

test('D2 string_maxlen: enforces length cap', () => {
  const p: DomainPred = { pred: 'string_maxlen', n: 5 };
  assert.equal(evalDomainPred(p, ''), true);
  assert.equal(evalDomainPred(p, 'abc'), true);
  assert.equal(evalDomainPred(p, 'abcde'), true);
  assert.equal(evalDomainPred(p, 'abcdef'), false);
});

test('D2 nonneg: integer >= 0', () => {
  assert.equal(evalDomainPred({ pred: 'nonneg' }, 0), true);
  assert.equal(evalDomainPred({ pred: 'nonneg' }, 1), true);
  assert.equal(evalDomainPred({ pred: 'nonneg' }, -1), false);
  assert.equal(evalDomainPred({ pred: 'nonneg' }, 1.5), false);
});

test('D2 any: any defined value passes (null/undefined excluded — math-spec D1)', () => {
  assert.equal(evalDomainPred({ pred: 'any' }, 42), true);
  assert.equal(evalDomainPred({ pred: 'any' }, 'x'), true);
  assert.equal(evalDomainPred({ pred: 'any' }, true), true);
  assert.equal(evalDomainPred({ pred: 'any' }, null), false);
  assert.equal(evalDomainPred({ pred: 'any' }, undefined), false);
});

test('D2 const: only the declared constant accepted', () => {
  assert.equal(evalDomainPred({ pred: 'const', value: 42 }, 42), true);
  assert.equal(evalDomainPred({ pred: 'const', value: 42 }, 43), false);
  assert.equal(evalDomainPred({ pred: 'const', value: 'on' }, 'on'), true);
  assert.equal(evalDomainPred({ pred: 'const', value: 'on' }, 'off'), false);
});

test('D2 total function: every predicate handles unexpected value without throwing', () => {
  const preds: DomainPred[] = [
    { pred: 'int_range', min: 0, max: 10 },
    { pred: 'enum', values: ['a'] },
    { pred: 'bool' },
    { pred: 'string_maxlen', n: 3 },
    { pred: 'nonneg' },
    { pred: 'any' },
    { pred: 'const', value: 0 }
  ];
  for (const p of preds) {
    for (const v of [null, undefined, {}, [], true, false, 0, 'x', 1.5]) {
      try {
        const r = evalDomainPred(p, v as unknown);
        assert.equal(typeof r, 'boolean', `predicate ${p.pred} must return boolean`);
      } catch (e) {
        assert.fail(`predicate ${p.pred} threw on value ${JSON.stringify(v)}: ${e}`);
      }
    }
  }
});

test('D2 error: unknown predicate name throws DomainPredError', () => {
  assert.throws(
    () => evalDomainPred({ pred: 'unknown_pred' as 'int_range' } as DomainPred, 0),
    DomainPredError
  );
});