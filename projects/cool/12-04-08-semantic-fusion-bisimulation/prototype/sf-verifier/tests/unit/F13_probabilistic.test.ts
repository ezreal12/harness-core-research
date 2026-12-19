// WU-23 probabilistic tests (F13 Theorem 5.21 + 5.25).
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseEpsilon, mulRat, roundUpDecimal, verifyTheorem_5_25, checkProbabilisticPreconditions, verifyProbabilistic } from "../../src/bisimulation/probabilistic.ts";

test("F13 epsilon parsing: 0.02 -> 2/100", () => {
  const r = parseEpsilon("0.02");
  assert.equal(r.num, 2n);
  assert.equal(r.den, 100n);
});

test("F13 epsilon parsing: 6 digits 0.123456 -> 123456/1000000", () => {
  const r = parseEpsilon("0.123456");
  assert.equal(r.num, 123456n);
  assert.equal(r.den, 1000000n);
});

test("F13 rational multiplication: 0.02 x 0.02 x 0.02 = 8x10^-6 (Example 5.26)", () => {
  let r = { num: 1n, den: 1n };
  for (let i = 0; i < 3; i++) r = mulRat(r, parseEpsilon("0.02"));
  assert.equal(r.num, 8n);
  assert.equal(r.den, 1000000n);
});

test("F13 roundUpDecimal: 8/10^6 -> 12-digit decimal", () => {
  const s = roundUpDecimal({ num: 8n, den: 1000000n });
  // 8/10^6 = 0.0000080...; after round-up at 12 sig digits -> 0.000008 (with trailing zeros stripped).
  assert.ok(s.startsWith("0.000008"), `got ${s}`);
});

test("F13 Example 5.26: eps=0.02, r=3 -> bound = 8x10^-6", () => {
  const r = verifyTheorem_5_25(0.02, 3);
  assert.equal(r.epsilon_max, 0.02);
  assert.equal(r.r, 3);
  assert.ok(r.bound > 0 && r.bound < 0.00001);
});

test("F13 V1: insufficient validator count", () => {
  const config = { r: 3, validators: { v1: { pubkey: "p1", epsilon: "0.02" }, v2: { pubkey: "p2", epsilon: "0.02" } } };
  const events = [{ event_id: "e1", agent_id: "A", validators: [{ validator_id: "v1", sig_b64: "" }, { validator_id: "v2", sig_b64: "" }] }];
  const v = checkProbabilisticPreconditions(events, config);
  assert.ok(v.some((x) => x.code === "PROB1"));
});

test("F13 V2: duplicate validator_id", () => {
  const config = { r: 3, validators: { v1: { pubkey: "p1", epsilon: "0.02" }, v2: { pubkey: "p2", epsilon: "0.02" }, v3: { pubkey: "p3", epsilon: "0.02" } } };
  const events = [{ event_id: "e1", agent_id: "A", validators: [{ validator_id: "v1", sig_b64: "" }, { validator_id: "v1", sig_b64: "" }, { validator_id: "v2", sig_b64: "" }] }];
  const v = checkProbabilisticPreconditions(events, config);
  assert.ok(v.some((x) => x.code === "PROB2"));
});

test("F13 V3: self-validation", () => {
  const config = { r: 1, validators: { A: { pubkey: "pkA", epsilon: "0.02" }, v2: { pubkey: "p2", epsilon: "0.02" } } };
  const events = [{ event_id: "e1", agent_id: "A", validators: [{ validator_id: "A", sig_b64: "" }] }];
  const v = checkProbabilisticPreconditions(events, config);
  assert.ok(v.some((x) => x.code === "PROB3"));
});

test("F13 V4: validator not in config", () => {
  const config = { r: 1, validators: { v1: { pubkey: "p1", epsilon: "0.02" } } };
  const events = [{ event_id: "e1", agent_id: "A", validators: [{ validator_id: "unknown", sig_b64: "" }] }];
  const v = checkProbabilisticPreconditions(events, config);
  assert.ok(v.some((x) => x.code === "PROB4"));
});

test("F13 V5: missing epsilon", () => {
  const config = { r: 1, validators: { v1: { pubkey: "p1", epsilon: "" } } };
  const events = [{ event_id: "e1", agent_id: "A", validators: [{ validator_id: "v1", sig_b64: "" }] }];
  const v = checkProbabilisticPreconditions(events, config);
  assert.ok(v.some((x) => x.code === "PROB5"));
});

test("F13 full pipeline: Example 5.26 (3 validators x 0.02 -> 8e-6)", () => {
  const config = { r: 3, validators: { v1: { pubkey: "p1", epsilon: "0.02" }, v2: { pubkey: "p2", epsilon: "0.02" }, v3: { pubkey: "p3", epsilon: "0.02" } } };
  const events = [{ event_id: "e1", agent_id: "A", validators: [{ validator_id: "v1", sig_b64: "" }, { validator_id: "v2", sig_b64: "" }, { validator_id: "v3", sig_b64: "" }] }];
  const r = verifyProbabilistic(events, config);
  assert.equal(r.epsilon_max, 0.02);
  assert.equal(r.r, 3);
  assert.ok(r.bound > 0 && r.bound < 1e-5);
  assert.equal(r.prob1_violations.length, 0);
  assert.equal(r.assumptions.validator_independence, "EXTERNAL_UNVERIFIED");
});
