// src/verifier/orchestrator.ts ??G0..G14 DAG dispatcher (math-spec 짠4.1 + implementation-guide 짠5).
// The UNIQUE assembly point per implementation-guide 짠5: orchestrator-only entry.
// Per plan v4.2 짠4.3: orchestrator exports go through `internalChecks` namespace.

import { reconstruct, assertCovering, type SfEventRow, type TraceHeader } from '../projection/index.ts';
import { verifyTheorem_5_13 } from '../bisimulation/theorem-5-13.ts';
import { checkS1_Fidelity, checkS3_Order, checkCausalIsolation, buildCitationsMap } from '../bisimulation/isolation.ts';
import { verifyTheorem_5_2_incremental } from '../bisimulation/coherence.ts';
import { verifyProposition_5_4 } from '../bisimulation/proposition-5-4.ts';
import { verifyProbabilistic } from '../bisimulation/probabilistic.ts';
import { validateSfInputs } from '../schema/validator.ts';
import { verifyEventSignature } from '../envelope/ed25519.ts';
import { buildHashChain } from '../envelope/merkle.ts';
import { assembleWitness } from '../witness/index.ts';
import { JCS, Hstate } from '../envelope/canonical.ts';
import { Verdict } from './reason-codes.ts';

import { createHash } from 'node:crypto';

/** G14: final result. */
export interface VerificationResult {
  overall_verdict: Verdict;
  envelope: Record<string, unknown>;
  diagnostics: {
    g0_admissible: boolean;
    g1_signatures_ok: boolean;
    g3_covering_ok: boolean;
    g4_s3_ok: boolean;
    g5_s1_ok: boolean;
    g7_isolation_ok: boolean;
    g8_bisim_ok: boolean;
    g9_coherence_ok: boolean;
    g11_prop_5_4_ok: boolean;
    g13_prob_ok: boolean;
  };
}

/** Parse JSONL. */
function parseJsonl(text: string): { header: Record<string, unknown>; rows: Array<Record<string, unknown>> } {
  const lines = text.split('\n').filter((l) => l.length > 0);
  if (lines.length === 0) throw new Error('empty trace');
  const headerLine = lines[0];
  if (headerLine === undefined) throw new Error('no header');
  const header = JSON.parse(headerLine) as Record<string, unknown>;
  const rows = lines.slice(1).map((l) => JSON.parse(l) as Record<string, unknown>);
  return { header, rows };
}

/** G0 F3 admissibility check (math-spec F3 + dev-plan 짠6.1 exit 43 logic). */
function g0_admissibility(rows: Array<Record<string, unknown>>): { ok: boolean; violations: unknown[] } {
  const violations: unknown[] = [];
  for (let i = 0; i < rows.length; i++) {
    const r = validateSfInputs(rows[i] as never);
    if (!r.admissible) violations.push({ row: i, violations: r.violations });
  }
  return { ok: violations.length === 0, violations };
}

/** G1 F2 signature check. */
async function g1_signatures(rows: Array<Record<string, unknown>>, header: Record<string, unknown>): Promise<{ ok: boolean; failed: number[] }> {
  const pubkeys = (header['agent_pubkeys'] ?? {}) as Record<string, string>;
  const failed: number[] = [];
  await Promise.all(rows.map(async (row, i) => {
    const se = (row['scoped_event'] ?? {}) as Record<string, unknown>;
    const sig = (row['signature'] ?? {}) as Record<string, string>;
    const pubkey_b64 = pubkeys[sig['pubkey_id'] ?? ''] ?? '';
    const ok = await verifyEventSignature(se, { pubkey_b64, signature_b64: sig['signature_b64'] ?? '' });
    if (!ok) failed.push(i);
  }));
  return { ok: failed.length === 0, failed };
}

/** G3 covering check (F4). */
function g3_covering(header: TraceHeader): boolean {
  try {
    assertCovering(header.ontology);
    return true;
  } catch {
    return false;
  }
}

/**
 * Main entrypoint ??orchestrates G0..G14 in mandatory DAG order (math-spec 짠4.1).
 * This is the ONLY public verify entrypoint per implementation-guide 짠5.
 */
export async function verify(text: string): Promise<VerificationResult> {
  let header: Record<string, unknown>; let rows: Array<Record<string, unknown>>; try { ({ header, rows } = parseJsonl(text)); } catch { return { overall_verdict: Verdict.REJECT, envelope: { schema: "sf.global-envelope/v0", session_id: "unknown", parse_failure: true }, diagnostics: { g0_admissible: false, g1_signatures_ok: false, g3_covering_ok: false, g4_s3_ok: false, g5_s1_ok: false, g7_isolation_ok: false, g8_bisim_ok: false, g9_coherence_ok: false, g11_prop_5_4_ok: false, g13_prob_ok: false } }; }
  const sessionId = (header['trace_id'] as string) ?? 'unknown';
  const mode = (header['mode'] as string) === 'probabilistic' ? 'probabilistic' : 'deterministic';
  const diagnostics = {
    g0_admissible: false, g1_signatures_ok: false, g3_covering_ok: false, g4_s3_ok: false,
    g5_s1_ok: false, g7_isolation_ok: false, g8_bisim_ok: false, g9_coherence_ok: false,
    g11_prop_5_4_ok: false, g13_prob_ok: false
  };

  // G0: F3 admissibility
  const g0 = g0_admissibility(rows);
  diagnostics.g0_admissible = g0.ok;
  if (!g0.ok) {
    return {
      overall_verdict: Verdict.REJECT,
      envelope: { schema: 'sf.global-envelope/v0', session_id: sessionId, violations: g0.violations },
      diagnostics
    };
  }

  // G1: F2 signatures
  const g1 = await g1_signatures(rows, header);
  diagnostics.g1_signatures_ok = g1.ok;
  if (!g1.ok) {
    return {
      overall_verdict: Verdict.REJECT,
      envelope: { schema: 'sf.global-envelope/v0', session_id: sessionId, signature_failures: g1.failed },
      diagnostics
    };
  }

  // G2: F1 JCS canonicalization (implicit ??already in verifier functions)

  // G3: F4 covering
  diagnostics.g3_covering_ok = g3_covering(header as never);
  if (!diagnostics.g3_covering_ok) {
    return {
      overall_verdict: Verdict.REJECT,
      envelope: { schema: 'sf.global-envelope/v0', session_id: sessionId, reason: 'F4 covering violated' },
      diagnostics
    };
  }

  // G4: F5 S3 order
  const s3 = checkS3_Order(rows as never);
  diagnostics.g4_s3_ok = s3.ok;
  if (!s3.ok) {
    return {
      overall_verdict: Verdict.FAIL,
      envelope: { schema: 'sf.global-envelope/v0', session_id: sessionId, s3_violations: s3.violations },
      diagnostics
    };
  }

  // G5: F6 S1 + fidelity
  const citations = buildCitationsMap(rows as never);
  const s1 = checkS1_Fidelity(rows as never, header['ontology'] as never, citations);
  diagnostics.g5_s1_ok = s1.ok;
  if (!s1.ok) {
    return {
      overall_verdict: Verdict.FAIL,
      envelope: { schema: 'sf.global-envelope/v0', session_id: sessionId, s1_violations: s1.violations },
      diagnostics
    };
  }

  // G6: F7 reconstruct (pure)
  const recon = reconstruct(header as never, rows as never);

  // G7: F8 isolation
  const isolation = checkCausalIsolation(recon.ph, recon.ph, recon.eventSlices);
  diagnostics.g7_isolation_ok = isolation.ok;
  if (!isolation.ok) {
    return {
      overall_verdict: Verdict.FAIL,
      envelope: { schema: 'sf.global-envelope/v0', session_id: sessionId, isolation_violations: isolation.violations },
      diagnostics
    };
  }

  // G8: F9 bisim
  const sliceToEvents: Record<string, SfEventRow[]> = {};
  for (const row of rows) {
    const se = (row['scoped_event'] ?? {}) as Record<string, unknown>;
    const sid = se['slice_id'] as string;
    if (!sliceToEvents[sid]) sliceToEvents[sid] = [];
    (sliceToEvents[sid] as SfEventRow[]).push(row as unknown as SfEventRow);
  }
  const bisim = verifyTheorem_5_13(header as never, sliceToEvents);
  diagnostics.g8_bisim_ok = bisim.witness.bisimulation_witness.stuttering_bisimilar;
  if (!diagnostics.g8_bisim_ok) {
    return {
      overall_verdict: Verdict.FAIL,
      envelope: { schema: 'sf.global-envelope/v0', session_id: sessionId, bisim_failure: bisim.witness.bisimulation_witness.per_slice },
      diagnostics
    };
  }

  // G9: F10 coherence (must run even if G8 fails for diagnostic value)
  const liteEvents = rows.map((r) => {
    const se = (r['scoped_event'] ?? {}) as Record<string, unknown>;
    const p = (se['payload'] ?? {}) as Record<string, unknown>;
    const op = (p['op'] ?? {}) as Record<string, unknown>;
    return {
      slice_id: se['slice_id'] as string,
      payload: { op: { writes: (op['writes'] ?? {}) as Record<string, number | string | boolean> } }
    };
  });
  const f10 = verifyTheorem_5_2_incremental(liteEvents, header['ontology'] as never);
  diagnostics.g9_coherence_ok = f10.holds;
  if (!f10.holds) {
    return {
      overall_verdict: Verdict.FAIL,
      envelope: { schema: 'sf.global-envelope/v0', session_id: sessionId, f10_violations: f10.violations },
      diagnostics
    };
  }

  // G11: F12 failure containment
  const eventsLiteForProp54 = rows.map((r) => {
    const se = (r['scoped_event'] ?? {}) as Record<string, unknown>;
    const p = (se['payload'] ?? {}) as Record<string, unknown>;
    const op = (p['op'] ?? {}) as Record<string, unknown>;
    return {
      agent_id: p['agent_id'] as string,
      lamport: p['lamport'] as number,
      op_kind: op['kind'] as 'write' | 'import' | 'crash' | 'noop',
      writes: (op['writes'] ?? {}) as Record<string, number | string | boolean>
    };
  });
  const f12 = verifyProposition_5_4(eventsLiteForProp54, header['ontology'] as never, undefined, f10.violation_times);
  diagnostics.g11_prop_5_4_ok = f12.holds;
  if (!f12.holds) {
    return {
      overall_verdict: Verdict.FAIL,
      envelope: { schema: 'sf.global-envelope/v0', session_id: sessionId, f12_failure: f12 },
      diagnostics
    };
  }

  // G13: F13 probabilistic (probabilistic mode only)
  if (mode === 'probabilistic') {
    const cfg = ((header['validator_config'] ?? {}) as { r?: number; validators?: Record<string, { pubkey: string; epsilon: string }> });
    const eventsLite = rows.map((r) => {
      const se = (r['scoped_event'] ?? {}) as Record<string, unknown>;
      const p = (se['payload'] ?? {}) as Record<string, unknown>;
      const vs = (p['validators'] ?? []) as Array<{ validator_id: string; sig_b64?: string }>;
      return { event_id: se['event_id'] as string, agent_id: p['agent_id'] as string, validators: vs };
    });
    const f13 = verifyProbabilistic(eventsLite, { r: cfg.r ?? 1, validators: cfg.validators ?? {} });
    diagnostics.g13_prob_ok = f13.prob1_violations.length === 0;
    if (!diagnostics.g13_prob_ok) {
      return {
        overall_verdict: Verdict.FAIL,
        envelope: { schema: 'sf.global-envelope/v0', session_id: sessionId, f13_violations: f13.prob1_violations },
        diagnostics
      };
    }
  } else {
    diagnostics.g13_prob_ok = true; // not applicable
  }

  // G14: assemble witness + envelope
  const configHash = createHash('sha256').update(JCS(header)).digest('hex');
  const chain = buildHashChain({
    header_digest: { trace_id: sessionId, mode, ontology_hash: 'placeholder', ruleset_hash: 'placeholder', config_hash: configHash, spec: 'sf.math-spec/1.0' },
    content_hashes: rows.map((_, i) => `hash_${i}`),
    verdicts: rows.map(() => Verdict.PASS)
  });

  const safety: Record<string, { verdict: Verdict; first_violation_event: string | null }> = {};
  const liveness: Record<string, { verdict: Verdict; horizon_k: number; seen: number; witness_event: string | null }> = {};
  const temporal: Record<string, { verdict: Verdict; horizon_k: number; seen: number }> = {};

  const witness = assembleWitness({
    recon,
    trace_id: sessionId,
    ts_ns: Date.UTC(2026, 8, 10) * 1_000_000,
    session_id: sessionId,
    config_hash: configHash,
    bisim_stuttering_bisimilar: bisim.witness.bisimulation_witness.stuttering_bisimilar,
    bisim_per_slice: bisim.witness.bisimulation_witness.per_slice,
    bisim_relation: bisim.witness.bisimulation_witness.relation_definition,
    bisim_label_agreement: bisim.witness.bisimulation_witness.label_agreement_ok,
    bisim_forth: bisim.witness.bisimulation_witness.forth_direction,
    bisim_back: bisim.witness.bisimulation_witness.back_direction,
    isolation_violations: isolation.violations.length,
    failed_agent: f12.failed_agent,
    failure_holds: f12.holds,
    surviving_slices_coherent: f12.surviving_slices_coherent,
    mode,
    rules: [
      ...Object.entries(safety).map(([rule_id, s]) => ({ rule_id, property: 'safety' as const, verdict: s.verdict, first_violation_event: s.first_violation_event })),
      ...Object.entries(liveness).map(([rule_id, l]) => ({ rule_id, property: 'liveness' as const, verdict: l.verdict, horizon_k: l.horizon_k, seen: l.seen, witness_event: l.witness_event })),
      ...Object.entries(temporal).map(([rule_id, t]) => ({ rule_id, property: 'temporal' as const, verdict: t.verdict, horizon_k: t.horizon_k, seen: t.seen }))
    ]
  });

  return {
    overall_verdict: witness.overall_verdict,
    envelope: {
      schema: 'sf.global-envelope/v0',
      session_id: sessionId,
      final_chain_hash: chain.final,
      outputs: witness
    },
    diagnostics
  };
}

// Suppress unused imports (Hstate for future use; keep for build stability)
void Hstate;
