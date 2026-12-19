// F9 theorem-5-13 wrapper tests.
import { test } from "node:test";
import assert from "node:assert/strict";
import { verifyTheorem_5_13 } from "../../src/bisimulation/theorem-5-13.ts";
import { reconstruct } from "../../src/projection/index.ts";

const ONT = {
  version: "sf.ontology/1" as const,
  keys: {
    x: { slice: "sA", type: "int" as const, domain: { pred: "int_range" as const, min: 0, max: 100 } },
    y: { slice: "sB", type: "int" as const, domain: { pred: "int_range" as const, min: 0, max: 100 } }
  },
  slices: { sA: { owner_agent: "A" }, sB: { owner_agent: "B" } },
  imports: [],
  init: { x: 0, y: 0 }
};

function ev(eid: string, sid: string, aid: string, seq: number, lam: number, writes: Record<string, number>, sah: string) {
  return { scoped_event: { event_id: eid, slice_id: sid, payload: { agent_id: aid, seq, lamport: lam, op: { kind: "write" as const, writes }, state_after_hash: sah }, ts_ns: lam * 1000 }, signature: { algorithm: "ed25519" as const, pubkey_id: aid, signature_b64: "stub" } };
}

function makeHeader() {
  return { schema: "sf-trace/1" as const, trace_id: "t1", mode: "deterministic" as const, ontology: ONT, agent_pubkeys: {}, rules: [], role_envelope_ref: { persona_id: "p", prompt_hash: "h", rationale: "r", parent_span_id: "s" } };
}

test("F9 theorem-5-13: matching claims produce stuttering_bisimilar=true", () => {
  const e1 = ev("e1", "sA", "A", 1, 1, { x: 1 }, "X");
  const e2 = ev("e2", "sB", "B", 1, 2, { y: 5 }, "Y");
  const header = makeHeader();
  const allEvents = [e1, e2];
  const recon = reconstruct(header, allEvents);
  e1.scoped_event.payload.state_after_hash = recon.ph.sA?.[1] ?? "";
  e2.scoped_event.payload.state_after_hash = recon.ph.sB?.[2] ?? "";
  const result = verifyTheorem_5_13(header, { sA: [e1], sB: [e2] });
  assert.equal(result.witness.bisimulation_witness.stuttering_bisimilar, true);
  assert.equal(result.witness.bisimulation_witness.label_agreement_ok, true);
  assert.equal(result.witness.bisimulation_witness.mode, "deterministic");
  assert.equal(result.witness.bisimulation_witness.relation_definition.length > 0, true);
  assert.equal(result.witness.bisimulation_witness.forth_direction.length, 2);
  assert.equal(result.witness.bisimulation_witness.back_direction.length, 2);
});

test("F9 theorem-5-13: covering violation throws", () => {
  const header = makeHeader();
  const badOnt = { ...ONT, keys: { ...ONT.keys, w: { slice: "sX", type: "int" as const, domain: { pred: "int_range" as const, min: 0, max: 100 } } } };
  const badHeader = { ...header, ontology: badOnt };
  assert.throws(() => verifyTheorem_5_13(badHeader as typeof header, {}), /undeclared slice/);
});

test("F9 theorem-5-13: divergent claims produce first_divergence", () => {
  const e1 = ev("e1", "sA", "A", 1, 1, { x: 1 }, "WRONG_HASH");
  const header = makeHeader();
  const result = verifyTheorem_5_13(header, { sA: [e1] });
  assert.equal(result.witness.bisimulation_witness.stuttering_bisimilar, false);
  assert.equal(result.witness.bisimulation_witness.per_slice.sA?.match, false);
  assert.notEqual(result.witness.bisimulation_witness.per_slice.sA?.first_divergence, null);
});
