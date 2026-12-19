// WU-12 witness assembly tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assembleWitness } from '../../src/witness/index.ts';
import { Verdict } from '../../src/verifier/reason-codes.ts';
import type { Recon } from '../../src/projection/index.ts';

const RECON: Recon = {
  gh: ['init_hash', 'hash1', 'hash2'],
  ph: { sA: ['sa_init', 'sa_after', 'sa_after'] },
  finalState: { x: 1 },
  claimedHashes: { e1: 'sa_after' },
  eventSlices: ['sA']
};

test('W12: witness contains all 5 cat12 fields + Zaichyk-2026 engine', () => {
  const w = assembleWitness({
    recon: RECON,
    trace_id: 't1',
    ts_ns: 1000,
    session_id: 'sess1',
    config_hash: 'c'.repeat(64),
    bisim_stuttering_bisimilar: true,
    bisim_per_slice: { sA: { match: true, first_divergence: null } },
    bisim_relation: [['sA', 'sa_init']],
    bisim_label_agreement: true,
    bisim_forth: [],
    bisim_back: [],
    isolation_violations: 0,
    failed_agent: null,
    failure_holds: true,
    surviving_slices_coherent: 1,
    mode: 'deterministic'
  });
  assert.equal(w.bisimulation_engine, 'Zaichyk-2026');
  assert.deepEqual(w.property_set, ['safety', 'liveness', 'temporal']);
  assert.deepEqual(w.regulatory_map, ['EU-AI-Act', 'SOC2', 'ISO-42001']);
  assert.equal(w.local_pass, true);
  assert.equal(w.bisimulation_trace_id, 't1');
  assert.ok(w.global_proof_ref.startsWith('sess1#'));
});

test('W12: liveness verdict is 3-valued (PASS/FAIL/INCONCLUSIVE) — not boolean', () => {
  const w = assembleWitness({
    recon: RECON,
    trace_id: 't1',
    ts_ns: 1000,
    session_id: 'sess1',
    config_hash: 'c'.repeat(64),
    bisim_stuttering_bisimilar: true,
    bisim_per_slice: { sA: { match: true, first_divergence: null } },
    bisim_relation: [],
    bisim_label_agreement: true,
    bisim_forth: [],
    bisim_back: [],
    isolation_violations: 0,
    failed_agent: null,
    failure_holds: true,
    surviving_slices_coherent: 1,
    mode: 'deterministic',
    rules: [
      { rule_id: 'R_liveness', property: 'liveness', verdict: Verdict.INCONCLUSIVE, horizon_k: 5, seen: 2 }
    ]
  });
  assert.equal(w.liveness.R_liveness?.verdict, Verdict.INCONCLUSIVE);
  assert.equal(w.liveness.R_liveness?.horizon_k, 5);
  assert.equal(w.liveness.R_liveness?.seen, 2);
  assert.equal(w.overall_verdict, Verdict.INCONCLUSIVE);
  assert.equal(w.local_pass, false); // INCONCLUSIVE != PASS
});

test('W12: safety FAIL raises overall_verdict to FAIL', () => {
  const w = assembleWitness({
    recon: RECON,
    trace_id: 't1',
    ts_ns: 1000,
    session_id: 'sess1',
    config_hash: 'c'.repeat(64),
    bisim_stuttering_bisimilar: true,
    bisim_per_slice: { sA: { match: true, first_divergence: null } },
    bisim_relation: [],
    bisim_label_agreement: true,
    bisim_forth: [],
    bisim_back: [],
    isolation_violations: 0,
    failed_agent: null,
    failure_holds: true,
    surviving_slices_coherent: 1,
    mode: 'deterministic',
    rules: [
      { rule_id: 'R_safety', property: 'safety', verdict: Verdict.FAIL, first_violation_event: 'e1' }
    ]
  });
  assert.equal(w.safety.R_safety?.verdict, Verdict.FAIL);
  assert.equal(w.overall_verdict, Verdict.FAIL);
});

test('W12: probabilistic_coherence assumptions set EXTERNAL_UNVERIFIED', () => {
  const w = assembleWitness({
    recon: RECON,
    trace_id: 't1',
    ts_ns: 1000,
    session_id: 'sess1',
    config_hash: 'c'.repeat(64),
    bisim_stuttering_bisimilar: true,
    bisim_per_slice: {},
    bisim_relation: [],
    bisim_label_agreement: true,
    bisim_forth: [],
    bisim_back: [],
    isolation_violations: 0,
    failed_agent: null,
    failure_holds: true,
    surviving_slices_coherent: 0,
    mode: 'deterministic'
  });
  assert.equal(w.probabilistic_coherence.assumptions.validator_independence, 'EXTERNAL_UNVERIFIED');
  assert.equal(w.probabilistic_coherence.n_events, 2);
});

test('W12: global_envelope schema is sf.global-envelope/v0 (cat13 placeholder)', () => {
  const w = assembleWitness({
    recon: RECON,
    trace_id: 't1',
    ts_ns: 1000,
    session_id: 'sess1',
    config_hash: 'c'.repeat(64),
    bisim_stuttering_bisimilar: true,
    bisim_per_slice: {},
    bisim_relation: [],
    bisim_label_agreement: true,
    bisim_forth: [],
    bisim_back: [],
    isolation_violations: 0,
    failed_agent: null,
    failure_holds: true,
    surviving_slices_coherent: 0,
    mode: 'deterministic'
  });
  assert.equal(w.global_envelope.schema, 'sf.global-envelope/v0');
  assert.equal(w.determinism.spec_version, 'sf.math-spec/1.0');
});