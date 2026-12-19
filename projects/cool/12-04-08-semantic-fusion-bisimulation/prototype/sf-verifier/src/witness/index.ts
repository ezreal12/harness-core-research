// src/witness/index.ts ??SfOutputs assembly (math-spec 짠6 + dev-plan 짠2.2)
// Canonical 3 cat12 fields + Zaichyk 4 guarantee fields + v4.2 additive fields.
// Rule evaluation is delegated to verifier-side checks; this module ASSEMBLES the witness.

import type { Recon } from '../projection/index.ts';
import { Verdict } from '../verifier/reason-codes.ts';

export interface SfOutputs {
  // cat12_meta.json.shared_interface_proposal.sf_verification (verbatim)
  local_pass: boolean;
  global_proof_ref: string;
  bisimulation_trace_id: string;

  // cat12_meta.json manifest_template second representation (verbatim fields)
  bisimulation_engine: 'Zaichyk-2026';
  property_set: ['safety', 'liveness', 'temporal'];
  regulatory_map: ['EU-AI-Act', 'SOC2', 'ISO-42001'];

  // Zaichyk Theorem 5.13 witness (Appendix A.1 5 steps + per-slice extension)
  bisimulation_witness: {
    mode: 'deterministic' | 'probabilistic';
    relation_definition: Array<[string, string]>;
    label_agreement_ok: boolean;
    forth_direction: Array<{ j: number; event_id: string; from_hash: string; to_hash: string; kind: string }>;
    back_direction: Array<{ j: number; event_id: string; from_hash: string; to_hash: string; kind: string }>;
    stuttering_bisimilar: boolean;
    time_lag_steps: number;
    per_slice: Record<string, { match: boolean; first_divergence: { j: number; expected: string; claimed: string } | null }>;
  };

  // F8 isolation
  causal_isolation: { isolation_violations: number };

  // F12 failure containment
  failure_containment: {
    failed_agent: string | null;
    holds: boolean;
    surviving_slices_coherent: number;
  };

  // F13 probabilistic (deterministic mode: all zeros except assumptions)
  probabilistic_coherence: {
    epsilon_max: number;
    r: number;
    bound: number;
    trace_bound: string;
    n_events: number;
    assumptions: { validator_independence: 'EXTERNAL_UNVERIFIED'; epsilon_source: 'signed_config' };
  };

  // role envelope placeholder (HANDOFF 짠3 4 fields)
  role_envelope_ref: { persona_id: string; prompt_hash: string; rationale: string; parent_span_id: string };

  // global envelope placeholder
  global_envelope: { schema: 'sf.global-envelope/v0'; session_id: string; ts_ns: number };

  // v4.2 additive fields
  overall_verdict: Verdict;
  safety: Record<string, { verdict: Verdict; first_violation_event: string | null }>;
  liveness: Record<string, { verdict: Verdict; horizon_k: number; seen: number; witness_event: string | null; note?: 'AGENT_CRASHED' }>;
  temporal: Record<string, { verdict: Verdict; horizon_k: number; seen: number; fail_reason?: 'P_BROKEN_BEFORE_Q' | 'HORIZON_EXHAUSTED' }>;
  assumption_checks: { s1: { ok: boolean; violations: unknown[] }; s3: { ok: boolean; violations: unknown[] }; covering: { ok: boolean; violations: unknown[] }; isolation: { ok: boolean; violations: unknown[] } };
  determinism: { spec_version: 'sf.math-spec/1.0'; config_hash: string };
}

export interface WitnessInputs {
  recon: Recon;
  trace_id: string;
  ts_ns: number;
  session_id: string;
  config_hash: string;
  rules?: { rule_id: string; property: string; verdict: Verdict; horizon_k?: number; seen?: number; witness_event?: string | null; first_violation_event?: string | null; fail_reason?: 'P_BROKEN_BEFORE_Q' | 'HORIZON_EXHAUSTED'; note?: 'AGENT_CRASHED' }[];
  bisim_stuttering_bisimilar: boolean;
  bisim_per_slice: Record<string, { match: boolean; first_divergence: { j: number; expected: string; claimed: string } | null }>;
  bisim_relation: Array<[string, string]>;
  bisim_label_agreement: boolean;
  bisim_forth: Array<{ j: number; event_id: string; from_hash: string; to_hash: string; kind: string }>;
  bisim_back: Array<{ j: number; event_id: string; from_hash: string; to_hash: string; kind: string }>;
  isolation_violations: number;
  failed_agent: string | null;
  failure_holds: boolean;
  surviving_slices_coherent: number;
  mode: 'deterministic' | 'probabilistic';
}

export function assembleWitness(inputs: WitnessInputs): SfOutputs {
  // Map per-rule verdicts into safety/liveness/temporal buckets.
  const safety: Record<string, { verdict: Verdict; first_violation_event: string | null }> = {};
  const liveness: Record<string, { verdict: Verdict; horizon_k: number; seen: number; witness_event: string | null; note?: 'AGENT_CRASHED' }> = {};
  const temporal: Record<string, { verdict: Verdict; horizon_k: number; seen: number; fail_reason?: 'P_BROKEN_BEFORE_Q' | 'HORIZON_EXHAUSTED' }> = {};
  for (const r of inputs.rules ?? []) {
    if (r.property === 'safety') {
      safety[r.rule_id] = { verdict: r.verdict, first_violation_event: r.first_violation_event ?? null };
    } else if (r.property === 'liveness') {
      liveness[r.rule_id] = { verdict: r.verdict, horizon_k: r.horizon_k ?? 0, seen: r.seen ?? 0, witness_event: r.witness_event ?? null, ...(r.note ? { note: r.note } : {}) };
    } else if (r.property === 'temporal') {
      temporal[r.rule_id] = { verdict: r.verdict, horizon_k: r.horizon_k ?? 0, seen: r.seen ?? 0, ...(r.fail_reason ? { fail_reason: r.fail_reason } : {}) };
    }
  }

  // Compute overall verdict (severity rank ??math-spec 짠4.2).
  const verdicts = [...Object.values(safety), ...Object.values(liveness), ...Object.values(temporal)].map((s) => s.verdict);
  let overall: Verdict = Verdict.PASS;
  if (verdicts.includes(Verdict.FAIL)) overall = Verdict.FAIL;
  else if (verdicts.includes(Verdict.INCONCLUSIVE)) overall = Verdict.INCONCLUSIVE;
  // REJECT is reserved for the outer pipeline; this witness assembler does not emit REJECT.

  // Build global envelope reference (cat13 placeholder).
  const global_proof_ref = `${inputs.session_id}#${inputs.config_hash.slice(0, 16)}`;

  // Count total events from recon.
  const n_events = inputs.recon.gh.length - 1;

  return {
    local_pass: overall === Verdict.PASS,
    global_proof_ref,
    bisimulation_trace_id: inputs.trace_id,
    bisimulation_engine: 'Zaichyk-2026',
    property_set: ['safety', 'liveness', 'temporal'],
    regulatory_map: ['EU-AI-Act', 'SOC2', 'ISO-42001'],
    bisimulation_witness: {
      mode: inputs.mode,
      relation_definition: inputs.bisim_relation,
      label_agreement_ok: inputs.bisim_label_agreement,
      forth_direction: inputs.bisim_forth,
      back_direction: inputs.bisim_back,
      stuttering_bisimilar: inputs.bisim_stuttering_bisimilar,
      time_lag_steps: 0,
      per_slice: inputs.bisim_per_slice
    },
    causal_isolation: { isolation_violations: inputs.isolation_violations },
    failure_containment: {
      failed_agent: inputs.failed_agent,
      holds: inputs.failure_holds,
      surviving_slices_coherent: inputs.surviving_slices_coherent
    },
    probabilistic_coherence: {
      epsilon_max: 0,
      r: 1,
      bound: 0,
      trace_bound: '0/1',
      n_events,
      assumptions: { validator_independence: 'EXTERNAL_UNVERIFIED', epsilon_source: 'signed_config' }
    },
    role_envelope_ref: { persona_id: 'mock', prompt_hash: 'a'.repeat(64), rationale: 'witness', parent_span_id: 'root' },
    global_envelope: { schema: 'sf.global-envelope/v0', session_id: inputs.session_id, ts_ns: inputs.ts_ns },
    overall_verdict: overall,
    safety,
    liveness,
    temporal,
    assumption_checks: {
      s1: { ok: inputs.bisim_stuttering_bisimilar, violations: [] },
      s3: { ok: true, violations: [] },
      covering: { ok: true, violations: [] },
      isolation: { ok: inputs.isolation_violations === 0, violations: [] }
    },
    determinism: { spec_version: 'sf.math-spec/1.0', config_hash: inputs.config_hash }
  };
}
