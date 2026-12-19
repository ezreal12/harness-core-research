// src/verifier/reason-codes.ts
// math-spec.md의 명명을 코드 상수로 고정 (implementation-guide §4 verbatim)
// 문자열 리터럴을 코드에 직접 쓰지 말고 이 상수를 import할 것.

export const ReasonCode = {
  // ── REJECT 계열 (E-class: 증거 부적격 — math-spec F3·F4·F2, P7 행 1–4) ──
  E1_SCHEMA: 'E1',
  E2_ID_DUP: 'E2',
  E3_SEQ_GAP: 'E3',
  E4_SLICE_OWNER: 'E4',
  E5_KIND_SHAPE: 'E5',
  E6_VALUE_DOMAIN_TYPE: 'E6',
  E7_MODE_MISMATCH: 'E7',
  R1A_RULE_GRAMMAR: 'R1a',
  R1B_RULE_TYPE: 'R1b',
  R1C_RULE_PROPERTY: 'R1c',
  R1D_RULE_CROSS_SLICE: 'R1d',
  R1E_RULE_NESTING: 'R1e',
  R1F_RULE_EMPTY_ARGS: 'R1f',
  COV1_UNCOVERED_KEY: 'COV1',
  COV2_DUP_KEY: 'COV2',
  COV3_INIT_INCOMPLETE: 'COV3',
  COV4_BAD_IMPORT_DECL: 'COV4',
  SIG1_EVENT_SIG: 'SIG1',
  SIG2_VALIDATOR_SIG: 'SIG2',

  // ── FAIL 계열 (가정·성질의 확정 위반 — P7 행 5–12) ──
  O1_LAMPORT_MONOTONE: 'O1',
  O2_CITE_CAUSALITY: 'O2',
  O3_POSTHUMOUS: 'O3',
  A1_FOREIGN_WRITE: 'A1',
  A2_DOMAIN_VIOLATION: 'A2',
  A3_IMPORT_FIDELITY: 'A3',
  ISO1_ISOLATION: 'ISO1',
  BISIM1_DIVERGENCE: 'BISIM1',
  COH1_STATE_INVALID: 'COH1',
  CONTAIN1_POSTHUMOUS: 'CONTAIN1',
  CONTAIN2_SURVIVOR: 'CONTAIN2',
  PROB1_COUNT: 'PROB1',
  PROB2_DUP_VALIDATOR: 'PROB2',
  PROB3_SELF_VALIDATE: 'PROB3',
  PROB4_SIG_SHORTFALL: 'PROB4',
  PROB5_EPSILON_MISSING: 'PROB5',
  RULE_SAFETY: 'RULE_SAFETY',
  RULE_PBROKEN: 'RULE_PBROKEN',
  RULE_HORIZON: 'RULE_HORIZON',

  // ── INCONCLUSIVE 계열 (판단 유보 — P7 행 13) ──
  HORIZON_NOT_REACHED: 'HORIZON_NOT_REACHED'
} as const;

export type ReasonCode = (typeof ReasonCode)[keyof typeof ReasonCode];

// ── 판정 어휘 (math-spec §4.2 verbatim) ──
export const Verdict = {
  PASS: 'PASS',
  FAIL: 'FAIL',
  INCONCLUSIVE: 'INCONCLUSIVE',
  NOT_EVALUATED: 'NOT_EVALUATED',
  REJECT: 'REJECT'
} as const;
export type Verdict = (typeof Verdict)[keyof typeof Verdict];