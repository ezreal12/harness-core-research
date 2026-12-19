// src/projection/index.ts — F7 + F4 + F8 + F9.
import type { Ontology } from "../ontology/minimal.ts";
import { Hstate } from "../envelope/canonical.ts";

export interface SfEventRow {
  scoped_event: { event_id: string; slice_id: string; payload: { agent_id: string; seq: number; lamport: number; op: { kind: "write" | "import" | "crash" | "noop"; writes: Record<string, number | string | boolean>; cite?: unknown }; state_after_hash: string; validators?: Array<{ validator_id: string; sig_b64: string }> }; ts_ns: number };
  signature: { algorithm: "ed25519"; pubkey_id: string; signature_b64: string };
}

export interface TraceHeader {
  schema: "sf-trace/1"; trace_id: string; mode: "deterministic" | "probabilistic"; ontology: Ontology;
  agent_pubkeys: Record<string, string>;
  validator_config?: { r: number; validators: Record<string, { pubkey: string; epsilon: string }> };
  rules: Array<{ rule_id: string; property: string; scope_slice: string; predicate: string }>;
  role_envelope_ref: { persona_id: string; prompt_hash: string; rationale: string; parent_span_id: string };
}

export interface Recon {
  gh: string[];
  ph: Record<string, string[]>;
  finalState: Record<string, number | string | boolean>;
  claimedHashes: Record<string, string>;
  /** For each j (1..N), the slice_id of the event applied at index j. */
  eventSlices: string[];
}

export function sortByKappa(events: SfEventRow[]): SfEventRow[] {
  return [...events].sort((a, b) => {
    const la = a.scoped_event.payload.lamport;
    const lb = b.scoped_event.payload.lamport;
    if (la !== lb) return la - lb;
    const aid = a.scoped_event.payload.agent_id;
    const bid = b.scoped_event.payload.agent_id;
    if (aid !== bid) return aid < bid ? -1 : 1;
    return a.scoped_event.payload.seq - b.scoped_event.payload.seq;
  });
}

export function projectState(sigma: Record<string, number | string | boolean>, ont: Ontology, sliceId: string): Record<string, number | string | boolean> {
  const out: Record<string, number | string | boolean> = {};
  for (const [k, v] of Object.entries(sigma)) {
    if (ont.keys[k]?.slice === sliceId) out[k] = v;
  }
  return out;
}

export function reconstruct(header: TraceHeader, events: SfEventRow[]): Recon {
  const ont = header.ontology;
  const sorted = sortByKappa(events);
  let sigma: Record<string, number | string | boolean> = { ...ont.init };
  const gh: string[] = [Hstate(sigma as Record<string, unknown>)];
  const ph: Record<string, string[]> = {};
  const claimedHashes: Record<string, string> = {};
  const eventSlices: string[] = [];
  const sliceIds = Object.keys(ont.slices);
  for (const s of sliceIds) ph[s] = [Hstate(projectState(sigma, ont, s) as Record<string, unknown>)];

  for (const e of sorted) {
    const { slice_id, payload } = e.scoped_event;
    const writeKeys = Object.keys(payload.op.writes).sort();
    for (const k of writeKeys) {
      const v = payload.op.writes[k];
      if (v === undefined) continue;
      const t = typeof v;
      if (t !== "number" && t !== "string" && t !== "boolean") throw new Error("F7: non-D1 value");
      if (t === "number" && !Number.isInteger(v)) throw new Error("F7: non-integer");
      sigma[k] = v;
    }
    claimedHashes[e.scoped_event.event_id] = payload.state_after_hash;
    gh.push(Hstate(sigma as Record<string, unknown>));
    eventSlices.push(slice_id);
    for (const s of sliceIds) {
      if (s === slice_id) ph[s].push(Hstate(projectState(sigma, ont, s) as Record<string, unknown>));
      else {
        const last = ph[s][ph[s].length - 1];
        if (last !== undefined) ph[s].push(last);
      }
    }
  }
  return { gh, ph, finalState: sigma, claimedHashes, eventSlices };
}

export function assertCovering(ont: Ontology): void {
  const seen = new Set<string>();
  for (const [k, kinfo] of Object.entries(ont.keys)) {
    if (seen.has(k)) throw new Error("covering violated: duplicate key " + k);
    if (!kinfo.slice || !(kinfo.slice in ont.slices)) throw new Error("covering violated: key " + k + " -> undeclared slice");
    seen.add(k);
  }
  for (const k of Object.keys(ont.init)) if (!seen.has(k)) throw new Error("covering violated: init has undeclared key " + k);
  for (const k of seen) if (!(k in ont.init)) throw new Error("covering violated: key " + k + " missing from init");
  for (const edge of ont.imports) {
    if (!(edge.from_key in ont.keys)) throw new Error("covering violated: import from_key");
    if (!(edge.to_key in ont.keys)) throw new Error("covering violated: import to_key");
    if (ont.keys[edge.from_key]?.slice === ont.keys[edge.to_key]?.slice) throw new Error("covering violated: same-slice import edge");
  }
}

export function checkIsolation(recon: Recon): { ok: boolean; violations: Array<{ j: number; victim_slice: string }> } {
  const violations: Array<{ j: number; victim_slice: string }> = [];
  // For each j (1..N), eventSlices[j-1] is the slice that CHANGED at index j.
  // A violation is when a slice s is the victim at j — i.e., s != eventSlices[j-1] but ph[s][j] != ph[s][j-1].
  for (let j = 1; j < recon.eventSlices.length; j++) {
    const changingSlice = recon.eventSlices[j - 1];
    if (changingSlice === undefined) continue;
    for (const [s, sh] of Object.entries(recon.ph)) {
      if (s === changingSlice) continue;
      const prev = sh[j - 1];
      const cur = sh[j];
      if (prev !== cur) violations.push({ j, victim_slice: s });
    }
  }
  return { ok: violations.length === 0, violations };
}

export function verifyBisimulation(recon: Recon, sliceToEvents: Record<string, SfEventRow[]>): { stuttering_bisimilar: boolean; per_slice: Record<string, { match: boolean; first_divergence: { j: number; expected: string; claimed: string } | null }>; time_lag_steps: number } {
  const per_slice: Record<string, { match: boolean; first_divergence: { j: number; expected: string; claimed: string } | null }> = {};
  let allMatch = true;
  for (const [sliceId, sliceEvents] of Object.entries(sliceToEvents)) {
    const phs = recon.ph[sliceId] ?? [];
    const compressedPh: string[] = [];
    for (const h of phs) if (compressedPh.length === 0 || compressedPh[compressedPh.length - 1] !== h) compressedPh.push(h);
    const claimedSeq: string[] = [phs[0] as string];
    for (const e of sliceEvents) claimedSeq.push(recon.claimedHashes[e.scoped_event.event_id] as string);
    const compressedClaimed: string[] = [];
    for (const h of claimedSeq) if (compressedClaimed.length === 0 || compressedClaimed[compressedClaimed.length - 1] !== h) compressedClaimed.push(h);
    let match = compressedPh.length === compressedClaimed.length;
    if (match) for (let i = 0; i < compressedPh.length; i++) { if (compressedPh[i] !== compressedClaimed[i]) { match = false; break; } }
    if (!match) {
      allMatch = false;
      let j = 0;
      for (; j < Math.min(compressedPh.length, compressedClaimed.length); j++) if (compressedPh[j] !== compressedClaimed[j]) break;
      per_slice[sliceId] = { match: false, first_divergence: { j, expected: compressedPh[j] ?? "", claimed: compressedClaimed[j] ?? "" } };
    } else {
      per_slice[sliceId] = { match: true, first_divergence: null };
    }
  }
  return { stuttering_bisimilar: allMatch, per_slice, time_lag_steps: 0 };
}
