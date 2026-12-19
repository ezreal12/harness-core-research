// src/bisimulation/coherence.ts — F10 Theorem 5.2 (Monotonic Semantic Coherence).
import { evalDomainPred, type Ontology } from "../ontology/minimal.ts";

export interface F10_Result {
  holds: boolean;
  violations_count: number;
  violation_times: number[];
  violations: Array<{ j: number; key: string; value: unknown }>;
}

export function verifyTheorem_5_2_incremental(events: Array<{ slice_id: string; payload: { op: { writes: Record<string, number | string | boolean> } } }>, ont: Ontology): F10_Result {
  const violations: Array<{ j: number; key: string; value: unknown }> = [];
  const violationTimes = new Set<number>();
  const sigma: Record<string, number | string | boolean> = { ...ont.init };
  for (const k of Object.keys(ont.keys)) {
    const v = sigma[k];
    const kinfo = ont.keys[k];
    if (!kinfo) continue;
    if (v === undefined || !evalDomainPred(kinfo.domain, v)) {
      violations.push({ j: 0, key: k, value: v });
      violationTimes.add(0);
    }
  }
  for (let j = 0; j < events.length; j++) {
    const e = events[j];
    if (!e) continue;
    const writeKeys = Object.keys(e.payload.op.writes).sort();
    for (const k of writeKeys) {
      const v = e.payload.op.writes[k];
      if (v === undefined) continue;
      sigma[k] = v;
      const kinfo = ont.keys[k];
      if (!kinfo) continue;
      if (!evalDomainPred(kinfo.domain, v)) {
        violations.push({ j: j + 1, key: k, value: v });
        violationTimes.add(j + 1);
      }
    }
  }
  return {
    holds: violations.length === 0,
    violations_count: violations.length,
    violation_times: [...violationTimes].sort((a, b) => a - b),
    violations
  };
}
