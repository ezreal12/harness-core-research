// src/bisimulation/isolation.ts ??F6 (S1쨌異⑹떎?? A1/A2/A3) + F8 (Theorem 5.7)
// math-spec F6 + F8 verbatim.

import { evalDomainPred, type Ontology } from '../ontology/minimal.ts';
import type { SfEventRow, TraceHeader } from '../projection/index.ts';

export interface F6_Violation {
  code: 'A1' | 'A2' | 'A3';
  event_id: string;
  key?: string;
  detail: string;
}

/**
 * F6 (A1 ?먭린?щ씪?댁뒪쨌A2 ?꾨찓?맞텮3 異⑹떎?? event-by-event check.
 * Pre-condition: events are 觀-sorted.
 */
export function checkS1_Fidelity(events: SfEventRow[], ont: Ontology, citations: Map<string, SfEventRow>): { ok: boolean; violations: F6_Violation[] } {
  const violations: F6_Violation[] = [];
  const seen = new Set<string>();
  for (const e of events) {
    const sliceId = e.scoped_event.slice_id;
    const agentId = e.scoped_event.payload.agent_id;
    const declaredOwner = ont.slices[sliceId]?.owner_agent;
    if (declaredOwner && declaredOwner !== agentId) {
      violations.push({ code: 'A1', event_id: e.scoped_event.event_id, detail: `slice ${sliceId} owned by ${declaredOwner}, event from ${agentId}` });
    }
    const writes = e.scoped_event.payload.op.writes;
    const writeKeys = Object.keys(writes).sort();
    for (const k of writeKeys) {
      const kinfo = ont.keys[k];
      if (!kinfo) {
        violations.push({ code: 'A1', event_id: e.scoped_event.event_id, key: k, detail: `undeclared key ${k}` });
        continue;
      }
      if (kinfo.slice !== sliceId) {
        violations.push({ code: 'A1', event_id: e.scoped_event.event_id, key: k, detail: `foreign write ${k} in slice ${sliceId} (belongs to ${kinfo.slice})` });
      }
      const v = writes[k];
      if (v === undefined) continue;
      if (!evalDomainPred(kinfo.domain, v)) {
        violations.push({ code: 'A2', event_id: e.scoped_event.event_id, key: k, detail: `domain violation for ${k}=${v}` });
      }
    }
    // A3 fidelity for kind=import (cite object required, value must match cited source).
    if (e.scoped_event.payload.op.kind === 'import') {
      const cite = (e.scoped_event.payload.op as { cite?: { src_event_id: string; src_key: string; src_content_hash: string } }).cite;
      if (!cite) {
        violations.push({ code: 'A3', event_id: e.scoped_event.event_id, detail: 'import missing cite' });
      } else {
        const source = citations.get(cite.src_event_id);
        if (!source) {
          violations.push({ code: 'A3', event_id: e.scoped_event.event_id, detail: `cited source ${cite.src_event_id} not found` });
        } else {
          const contentHash = source.scoped_event.payload.state_after_hash;
          if (contentHash !== cite.src_content_hash) {
            violations.push({ code: 'A3', event_id: e.scoped_event.event_id, detail: 'content_hash mismatch' });
          }
          const srcVal = source.scoped_event.payload.op.writes[cite.src_key];
          const dstKey = Object.keys(writes)[0];
          const dstVal = dstKey ? writes[dstKey] : undefined;
          if (srcVal !== dstVal) {
            violations.push({ code: 'A3', event_id: e.scoped_event.event_id, detail: 'import value != source value' });
          }
        }
      }
    }
    // (event_id, agent_id, seq) uniqueness.
    const uid = `${agentId}:${e.scoped_event.payload.seq}`;
    if (seen.has(uid)) {
      violations.push({ code: 'A1', event_id: e.scoped_event.event_id, detail: `duplicate (agent, seq) ${uid}` });
    }
    seen.add(uid);
    void e;
  }
  return { ok: violations.length === 0, violations };
}

/**
 * F5 (S3) order/clock check ??O1쨌O2쨌O3.
 */
export function checkS3_Order(events: SfEventRow[]): { ok: boolean; violations: Array<{ code: 'O1' | 'O2' | 'O3'; event_id: string; detail: string }> } {
  const violations: Array<{ code: 'O1' | 'O2' | 'O3'; event_id: string; detail: string }> = [];
  const lastLamportByAgent = new Map<string, number>();
  const citations = new Map<string, SfEventRow>();
  // First pass: build citations map + crash markers.
  const crashAgents = new Map<string, SfEventRow>();
  for (const e of events) {
    citations.set(e.scoped_event.event_id, e);
    if (e.scoped_event.payload.op.kind === 'crash') {
      crashAgents.set(e.scoped_event.payload.agent_id, e);
    }
  }
  // Second pass: check order.
  for (const e of events) {
    const aid = e.scoped_event.payload.agent_id;
    const lam = e.scoped_event.payload.lamport;
    const prev = lastLamportByAgent.get(aid);
    if (prev !== undefined && lam < prev) {
      violations.push({ code: 'O1', event_id: e.scoped_event.event_id, detail: `lamport regression for ${aid}: ${prev} -> ${lam}` });
    }
    lastLamportByAgent.set(aid, Math.max(prev ?? 0, lam));
    // O2: import kappa order.
    if (e.scoped_event.payload.op.kind === 'import') {
      const cite = (e.scoped_event.payload.op as { cite?: { src_event_id: string } }).cite;
      if (cite) {
        const src = citations.get(cite.src_event_id);
        if (src) {
          const srcLam = src.scoped_event.payload.lamport;
          if (srcLam >= lam) {
            violations.push({ code: 'O2', event_id: e.scoped_event.event_id, detail: `cited source lamport ${srcLam} not < event lamport ${lam}` });
          }
        }
      }
    }
    // O3: posthumous event (crash + later event same agent).
    const crash = crashAgents.get(aid);
    if (crash) {
      const crashLam = crash.scoped_event.payload.lamport;
      if (crash !== e && lam > crashLam && e.scoped_event.payload.seq > crash.scoped_event.payload.seq) {
        violations.push({ code: 'O3', event_id: e.scoped_event.event_id, detail: `posthumous event after crash (crash_lam=${crashLam}, this_lam=${lam})` });
      }
    }
  }
  return { ok: violations.length === 0, violations };
}

/**
 * F8 Theorem 5.7 ???S_b ??O_a = ????M_a(t+1) = M_a(t).
 * For each slice a, each non-authoring event should NOT change ?_a.
 * This is a state-level (merge-bug) check, additional to F6.
 */
export function checkCausalIsolation(phBefore: Record<string, string[]>, phAfter: Record<string, string[]>, eventSlices: string[]): { ok: boolean; violations: Array<{ j: number; victim_slice: string }> } {
  const violations: Array<{ j: number; victim_slice: string }> = [];
  for (let j = 1; j < eventSlices.length; j++) {
    const changing = eventSlices[j - 1];
    if (changing === undefined) continue;
    for (const s of Object.keys(phAfter)) {
      if (s === changing) continue;
      if (phBefore[s]?.[j - 1] !== phAfter[s]?.[j]) {
        violations.push({ j, victim_slice: s });
      }
    }
  }
  return { ok: violations.length === 0, violations };
}

export function buildCitationsMap(events: SfEventRow[]): Map<string, SfEventRow> {
  const m = new Map<string, SfEventRow>();
  for (const e of events) m.set(e.scoped_event.event_id, e);
  return m;
}

export function _headerForOntology(header: TraceHeader): Ontology {
  return header.ontology;
}
