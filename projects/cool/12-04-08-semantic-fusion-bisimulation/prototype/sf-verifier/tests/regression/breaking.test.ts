// tests/regression/breaking.test.ts — Breaking regression test (gate exit 81).
// Verifies the verifier detects adversarial inputs from recipes/*.adv*.jsonl (mutation-kill protocol).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { verify } from '../../src/verifier/orchestrator.ts';

const RECIPES = resolve('<REPO_ROOT>/projects/cool/12-04-08-semantic-fusion-bisimulation/prototype/sf-verifier/recipes');

test('breaking: adv1 (cross-slice write) → REJECT (signature tamper detection)', async () => {
  const path = resolve(RECIPES, 'sf-det-search-rescue.adv1.jsonl');
  const text = readFileSync(path, 'utf8');
  const r = await verify(text);
  // adv1 mutates slice_id without re-signing — signature check rejects.
  assert.notEqual(r.overall_verdict, 'PASS');
});

test('breaking: adv2 (state hash tamper) → REJECT', async () => {
  const path = resolve(RECIPES, 'sf-det-search-rescue.adv2.jsonl');
  const text = readFileSync(path, 'utf8');
  const r = await verify(text);
  assert.notEqual(r.overall_verdict, 'PASS');
});

test('breaking: adv3 (lamport regression) → REJECT', async () => {
  const path = resolve(RECIPES, 'sf-det-search-rescue.adv3.jsonl');
  const text = readFileSync(path, 'utf8');
  const r = await verify(text);
  assert.notEqual(r.overall_verdict, 'PASS');
});

test('breaking: main fixture stays PASS (no false-positive)', async () => {
  const path = resolve(RECIPES, 'sf-det-search-rescue.jsonl');
  const text = readFileSync(path, 'utf8');
  const r = await verify(text);
  assert.equal(r.overall_verdict, 'PASS');
});

test('breaking: malformed JSON → REJECT (catch early)', async () => {
  const r = await verify('not json');
  assert.equal(r.overall_verdict, 'REJECT');
});

test('breaking: missing signature → REJECT', async () => {
  const text = [
    JSON.stringify({ schema: 'sf-trace/1', trace_id: 't', mode: 'deterministic', ontology: { version: 'sf.ontology/1', keys: {}, slices: {}, imports: [], init: {} }, agent_pubkeys: {}, rules: [], role_envelope_ref: { persona_id: 'p', prompt_hash: 'a'.repeat(64), rationale: 'r', parent_span_id: 's' } }),
    JSON.stringify({ scoped_event: { event_id: 'e1', slice_id: 'sA', payload: { agent_id: 'A', seq: 1, lamport: 1, op: { kind: 'write', writes: { x: 1 } }, state_after_hash: 'a'.repeat(64) }, ts_ns: 1000 } })
  ].join('\n');
  const r = await verify(text);
  assert.equal(r.overall_verdict, 'REJECT');
});