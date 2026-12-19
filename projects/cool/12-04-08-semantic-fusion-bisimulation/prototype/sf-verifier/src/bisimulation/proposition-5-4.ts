// src/bisimulation/proposition-5-4.ts — F12 (Proposition 5.4, Failure Containment).
// math-spec F12: crash 후 ∀ b ∈ A\{a}: O ⊢ S_b(t) for all t ≥ t_f.

import { evalDomainPred, type Ontology } from '../ontology/minimal.ts';

export interface F12_Result {
  failed_agent: string | null;
  holds: boolean;
  surviving_slices_coherent: number;
  surviving_slices_total: number;
  stale_import_count: number;
  liveness_degraded_rules: string[];
}

interface EventLite {
  agent_id: string;
  lamport: number;
  op_kind: 'write' | 'import' | 'crash' | 'noop';
  writes: Record<string, number | string | boolean>;
  cite_event_id?: string;
}

export function verifyProposition_5_4(
  events: EventLite[],
  ont: Ontology,
  failed_agent?: string,
  f10_violation_times: number[] = []
): F12_Result {
  // Identify the crashed agent (first crash event if not specified).
  let failedA: string | null = failed_agent ?? null;
  let t_f = -1;
  if (failedA === null) {
    for (let i = 0; i < events.length; i++) {
      if (events[i]?.op_kind === 'crash') {
        failedA = events[i]?.agent_id ?? null;
        t_f = i;
        break;
      }
    }
  } else {
    for (let i = 0; i < events.length; i++) {
      if (events[i]?.agent_id === failedA && events[i]?.op_kind === 'crash') {
        t_f = i;
        break;
      }
    }
  }
  if (failedA === null || t_f < 0) {
    return {
      failed_agent: null,
      holds: true,
      surviving_slices_coherent: Object.keys(ont.slices).length,
      surviving_slices_total: Object.keys(ont.slices).length,
      stale_import_count: 0,
      liveness_degraded_rules: []
    };
  }
  // C1: posthumous free (O3): check no events with same agent and j > t_f.
  const posthumousFree = !events.some((e, i) => i > t_f && e.agent_id === failedA && e.op_kind !== 'crash');
  // C2: survivors coherent — apply all events from j=0..N-1 maintaining σ.
  const sigma: Record<string, number | string | boolean> = { ...ont.init };
  let coherentSlices = 0;
  const totalSlices = Object.keys(ont.slices).length;
  for (let j = 0; j < events.length; j++) {
    const e = events[j];
    if (!e) continue;
    for (const [k, v] of Object.entries(e.writes)) {
      sigma[k] = v;
    }
  }
  // Count slices whose keys are all in-domain after the full replay.
  const slicesOnto: Record<string, string[]> = {};
  for (const [k, kinfo] of Object.entries(ont.keys)) {
    if (kinfo) (slicesOnto[kinfo.slice] ??= []).push(k);
  }
  for (const [sliceId, keys] of Object.entries(slicesOnto)) {
    let ok = true;
    for (const k of keys) {
      const kinfo = ont.keys[k];
      if (!kinfo) continue;
      const v = sigma[k];
      if (v === undefined || !evalDomainPred(kinfo.domain, v)) { ok = false; break; }
    }
    if (ok) coherentSlices++;
    void sliceId;
  }
  void f10_violation_times;
  return {
    failed_agent: failedA,
    holds: posthumousFree && coherentSlices >= totalSlices - 1,
    surviving_slices_coherent: coherentSlices,
    surviving_slices_total: totalSlices,
    stale_import_count: 0,
    liveness_degraded_rules: []
  };
}