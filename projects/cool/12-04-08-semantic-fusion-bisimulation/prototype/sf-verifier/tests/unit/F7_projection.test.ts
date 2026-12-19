// F7 projection tests.
import { test } from "node:test";
import assert from "node:assert/strict";
import { reconstruct, assertCovering, checkIsolation, verifyBisimulation } from "../../src/projection/index.ts";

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

test("F4 covering: well-formed passes", () => { assertCovering(ONT); });
test("F4 covering: uncovered key rejected", () => {
  const bad = { ...ONT, keys: { ...ONT.keys, w: { slice: "sNone", type: "int" as const, domain: { pred: "int_range" as const, min: 0, max: 100 } } } };
  assert.throws(() => assertCovering(bad as typeof ONT), /undeclared slice/);
});
test("F4 covering: key missing from init rejected", () => {
  const bad = { ...ONT, init: { x: 0 } };
  assert.throws(() => assertCovering(bad as typeof ONT), /missing from init/);
});
test("F4 covering: in-slice import edge rejected", () => {
  const bad2 = { ...ONT, keys: { ...ONT.keys, x2: { slice: "sA", type: "int" as const, domain: { pred: "int_range" as const, min: 0, max: 100 } } }, imports: [{ from_key: "x", to_key: "x2" }], init: { ...ONT.init, x2: 0 } };
  assert.throws(() => assertCovering(bad2 as typeof ONT), /same-slice/);
});
test("F7 reconstruct: deterministic", () => {
  const events = [ev("e1", "sA", "A", 1, 1, { x: 1 }, "a".repeat(64)), ev("e2", "sB", "B", 1, 2, { y: 5 }, "b".repeat(64))];
  const header = { schema: "sf-trace/1" as const, trace_id: "t1", mode: "deterministic" as const, ontology: ONT, agent_pubkeys: {}, rules: [], role_envelope_ref: { persona_id: "p", prompt_hash: "h", rationale: "r", parent_span_id: "s" } };
  const r1 = reconstruct(header, events);
  const r2 = reconstruct(header, events);
  assert.equal(r1.gh.length, 3);
  for (let i = 0; i < r1.gh.length; i++) assert.equal(r1.gh[i], r2.gh[i]);
});
test("F7 reconstruct: kappa-sorted", () => {
  const e1 = ev("e1", "sA", "A", 1, 1, { x: 1 }, "a".repeat(64));
  const e2 = ev("e2", "sB", "B", 1, 2, { y: 5 }, "b".repeat(64));
  const header = { schema: "sf-trace/1" as const, trace_id: "t1", mode: "deterministic" as const, ontology: ONT, agent_pubkeys: {}, rules: [], role_envelope_ref: { persona_id: "p", prompt_hash: "h", rationale: "r", parent_span_id: "s" } };
  const r1 = reconstruct(header, [e1, e2]);
  const r2 = reconstruct(header, [e2, e1]);
  for (let i = 0; i < r1.gh.length; i++) assert.equal(r1.gh[i], r2.gh[i]);
});
test("F8 isolation: clean run", () => {
  const events = [ev("e1", "sA", "A", 1, 1, { x: 1 }, "a".repeat(64)), ev("e2", "sB", "B", 1, 2, { y: 5 }, "b".repeat(64))];
  const header = { schema: "sf-trace/1" as const, trace_id: "t1", mode: "deterministic" as const, ontology: ONT, agent_pubkeys: {}, rules: [], role_envelope_ref: { persona_id: "p", prompt_hash: "h", rationale: "r", parent_span_id: "s" } };
  const r = reconstruct(header, events);
  assert.equal(checkIsolation(r).ok, true);
});
test("F9 bisimulation: matching claims pass", () => {
  const e1 = ev("e1", "sA", "A", 1, 1, { x: 1 }, "X");
  const e2 = ev("e2", "sB", "B", 1, 2, { y: 5 }, "Y");
  const header = { schema: "sf-trace/1" as const, trace_id: "t1", mode: "deterministic" as const, ontology: ONT, agent_pubkeys: {}, rules: [], role_envelope_ref: { persona_id: "p", prompt_hash: "h", rationale: "r", parent_span_id: "s" } };
  const r = reconstruct(header, [e1, e2]);
  // For e1 (sA): ph.sA[1] is the post-e1 hash.
  // For e2 (sB): ph.sB[2] is the post-e2 hash.
  r.claimedHashes["e1"] = r.ph.sA[1] ?? "";
  r.claimedHashes["e2"] = r.ph.sB[2] ?? "";
  const sliceToEvents = { sA: [e1], sB: [e2] };
  const bisim = verifyBisimulation(r, sliceToEvents);
  assert.equal(bisim.stuttering_bisimilar, true);
  assert.equal(bisim.per_slice.sA?.match, true);
  assert.equal(bisim.per_slice.sB?.match, true);
});
