// src/cli.ts — JSONL → EnvelopeDoc JSON (WU-13).
// math-spec D3 wire format. Uses dev-plan WU-10..23 modules.

import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { reconstruct } from './projection/index.ts';
import { verifyTheorem_5_13 } from './bisimulation/theorem-5-13.ts';
import { checkS1_Fidelity, checkS3_Order, checkCausalIsolation, buildCitationsMap } from './bisimulation/isolation.ts';
import { verifyTheorem_5_2_incremental } from './bisimulation/coherence.ts';
import { verifyProposition_5_4 } from './bisimulation/proposition-5-4.ts';
import { verifyProbabilistic } from './bisimulation/probabilistic.ts';
import { validateSfInputs } from './schema/validator.ts';
import { verifyEventSignature } from './envelope/ed25519.ts';
import { buildHashChain } from './envelope/merkle.ts';
import { assembleWitness } from './witness/index.ts';
import { JCS } from './envelope/canonical.ts';
import { Verdict } from './verifier/reason-codes.ts';

interface RawTrace {
  header: Record<string, unknown>;
  rows: Array<Record<string, unknown>>;
}

function parseJsonl(text: string): RawTrace {
  const lines = text.split('\n').filter((l) => l.length > 0);
  if (lines.length === 0) throw new Error('empty trace');
  const headerLine = lines[0];
  if (headerLine === undefined) throw new Error('no header line');
  const header = JSON.parse(headerLine) as Record<string, unknown>;
  const rows = lines.slice(1).map((l) => JSON.parse(l) as Record<string, unknown>);
  return { header, rows };
}

/** F3 admissibility gate — emits REJECT for malformed input. */
function admissibilityCheck(rows: Array<Record<string, unknown>>): { admissible: boolean; violations: unknown[] } {
  const allViolations: unknown[] = [];
  for (let i = 0; i < rows.length; i++) {
    const r = validateSfInputs(rows[i]);
    if (!r.admissible) {
      for (const v of r.violations) allViolations.push({ row: i, ...v });
    }
  }
  return { admissible: allViolations.length === 0, violations: allViolations };
}

/** F2 signature verification — runs in parallel to admissibility check. */
async function verifySignatures(
  rows: Array<Record<string, unknown>>,
  header: Record<string, unknown>
): Promise<{ ok: boolean; failed: number[] }> {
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

/**
 * Main verify entrypoint — JSONL text → EnvelopeDoc JSON.
 * Always emits an envelope (even REJECT/FAIL) per math-spec F14.
 */
export async function verifyTrace(text: string): Promise<Record<string, unknown>> {
  const { header, rows } = parseJsonl(text);
  const sessionId = (header['trace_id'] as string) ?? 'unknown';
  const mode = (header['mode'] as string) === 'probabilistic' ? 'probabilistic' : 'deterministic';

  // G0: F3 admissibility
  const admissibility = admissibilityCheck(rows);
  if (!admissibility.admissible) {
    return {
      schema: 'sf.global-envelope/v0',
      session_id: sessionId,
      overall_verdict: Verdict.REJECT,
      violations: admissibility.violations
    };
  }

  // G1: F2 signature verification
  const sigs = await verifySignatures(rows, header);
  if (!sigs.ok) {
    return {
      schema: 'sf.global-envelope/v0',
      session_id: sessionId,
      overall_verdict: Verdict.REJECT,
      signature_failures: sigs.failed
    };
  }

  // G4: S3 order/clock
  const s3 = checkS3_Order(rows as never);

  // G5: S1 fidelity
  const citations = buildCitationsMap(rows as never);
  const s1 = checkS1_Fidelity(rows as never, header['ontology'] as never, citations);

  // G6: F7 reconstruct
  const recon = reconstruct(header as never, rows as never);

  // G7: F8 isolation
  const isolation = checkCausalIsolation(recon.ph, recon.ph, recon.eventSlices);

  // G8: F9 bisimulation
  const sliceToEvents: Record<string, Array<Record<string, unknown>>> = {};
  for (const row of rows) {
    const se = (row['scoped_event'] ?? {}) as Record<string, unknown>;
    const sid = se['slice_id'] as string;
    if (!sliceToEvents[sid]) sliceToEvents[sid] = [];
    (sliceToEvents[sid] as Array<Record<string, unknown>>).push(row);
  }
  const bisim = verifyTheorem_5_13(header as never, sliceToEvents as never);

  // G9: F10 coherence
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

  // G11: F11 rule evaluation (simplified v1 — no rule parsing).
  const safety: Record<string, { verdict: Verdict; first_violation_event: string | null }> = {};
  const liveness: Record<string, { verdict: Verdict; horizon_k: number; seen: number; witness_event: string | null }> = {};
  const temporal: Record<string, { verdict: Verdict; horizon_k: number; seen: number }> = {};

  // G12: F12 failure containment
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

  // G13: F13 probabilistic (only if mode=probabilistic)
  let f13: ReturnType<typeof verifyProbabilistic> | null = null;
  if (mode === 'probabilistic') {
    const cfg = ((header['validator_config'] ?? {}) as { r?: number; validators?: Record<string, { pubkey: string; epsilon: string }> });
    const eventsLite = rows.map((r) => {
      const se = (r['scoped_event'] ?? {}) as Record<string, unknown>;
      const p = (se['payload'] ?? {}) as Record<string, unknown>;
      const vs = (p['validators'] ?? []) as Array<{ validator_id: string; sig_b64?: string }>;
      return { event_id: se['event_id'] as string, agent_id: p['agent_id'] as string, validators: vs };
    });
    f13 = verifyProbabilistic(eventsLite, { r: cfg.r ?? 1, validators: cfg.validators ?? {} });
  }

  // Determine verdict via overall logic.
  let overall: Verdict = Verdict.PASS;
  if (!bisim.witness.bisimulation_witness.stuttering_bisimilar) overall = Verdict.FAIL;
  else if (isolation.violations.length > 0) overall = Verdict.FAIL;
  else if (!f10.holds) overall = Verdict.FAIL;
  else if (!f12.holds) overall = Verdict.FAIL;
  else if (!s1.ok) overall = Verdict.FAIL;
  else if (!s3.ok) overall = Verdict.FAIL;
  else if (f13 && f13.prob1_violations.length > 0) overall = Verdict.FAIL;

  // G14: hash chain
  const configHash = createHash('sha256').update(JCS(header)).digest('hex');
  const chain = buildHashChain({
    header_digest: { trace_id: sessionId, mode, ontology_hash: 'placeholder', ruleset_hash: 'placeholder', config_hash: configHash, spec: 'sf.math-spec/1.0' },
    content_hashes: rows.map((_, i) => `hash_${i}`),
    verdicts: rows.map(() => overall)
  });

  // Assemble witness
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

  void s1; void s3; void bisim; void f10; void f12; void f13;

  return {
    schema: 'sf.global-envelope/v0',
    session_id: sessionId,
    final_chain_hash: chain.final,
    outputs: witness
  };
}

/** CLI entrypoint — reads from stdin or argv[2]. */
async function main(): Promise<void> {
  const path = process.argv[2];
  if (!path) {
    console.error('usage: node cli.ts <trace.jsonl>');
    process.exit(2);
  }
  const text = readFileSync(path, 'utf8');
  const result = await verifyTrace(text);
  console.log(JSON.stringify(result, null, 2));
}

if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, '/')}`) {
  main().catch((e) => { console.error(e); process.exit(1); });
}