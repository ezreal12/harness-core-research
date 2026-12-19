// src/bisimulation/probabilistic.ts ??F13 Theorem 5.21 + 5.25 (Probabilistic mode).
// math-spec F13 verbatim. bigint rational arithmetic for exact reproducibility (math-spec 짠8-4).

export interface F13_Config {
  r: number;
  validators: Record<string, { pubkey: string; epsilon: string }>; // epsilon = decimal string "0.02"
}

export interface F13_Violation {
  code: 'PROB1' | 'PROB2' | 'PROB3' | 'PROB4' | 'PROB5';
  event_id: string;
  detail: string;
}

export interface F13_Result {
  prob1_violations: F13_Violation[];
  epsilon_max: number;
  r: number;
  bound: number; // (epsilon_max)^r
  trace_bound: string; // min(1, sum beta(e))
  n_events: number;
  per_event_max_beta: number;
  assumptions: { validator_independence: 'EXTERNAL_UNVERIFIED'; epsilon_source: 'signed_config' };
}

/** Parse a decimal string "0.02" into exact bigint rational (numerator, denominator). */
export function parseEpsilon(decimal: string): { num: bigint; den: bigint } {
  // Expect "0.XX" form (one or more fractional digits, no exponent).
  const m = /^0?\.(\d+)$/.exec(decimal.trim());
  if (!m) throw new Error(`invalid epsilon: ${decimal}`);
  const frac = m[1] ?? '';
  const den = 10n ** BigInt(frac.length);
  const num = BigInt(frac);
  return { num, den };
}

/** Multiply two exact rationals ??bigint num/den (normalized). */
export function mulRat(a: { num: bigint; den: bigint }, b: { num: bigint; den: bigint }): { num: bigint; den: bigint } {
  return { num: a.num * b.num, den: a.den * b.den };
}

/** Round-up a rational to 12 significant digits ??decimal string. */
export function roundUpDecimal(r: { num: bigint; den: bigint }, sigDigits = 12): string {
  // Round-up: ceil(num * 10^s / den) / 10^s, then format.
  const scale = 10n ** BigInt(sigDigits);
  let scaled = (r.num * scale) / r.den;
  // ceil
  if ((r.num * scale) % r.den !== 0n) scaled = scaled + 1n;
  const s = scaled.toString().padStart(sigDigits + 1, '0');
  const intPart = s.slice(0, s.length - sigDigits);
  const fracPart = s.slice(s.length - sigDigits).replace(/0+$/, '');
  if (fracPart === '') return intPart;
  return `${intPart}.${fracPart}`;
}

export function verifyTheorem_5_25(epsilon_max: number, r: number): { epsilon_max: number; r: number; bound: number } {
  // (epsilon_max)^r with bigint rational arithmetic to avoid IEEE754.
  let eps: { num: bigint; den: bigint } = { num: BigInt(Math.round(epsilon_max * 1000000)), den: 1000000n };
  for (let i = 1; i < r; i++) eps = mulRat(eps, { num: BigInt(Math.round(epsilon_max * 1000000)), den: 1000000n });
  return { epsilon_max, r, bound: Number(roundUpDecimal(eps)) };
}

/**
 * V1-V3 pre-condition check per math-spec F13.
 */
export function checkProbabilisticPreconditions(
  events: Array<{ event_id: string; agent_id: string; validators?: Array<{ validator_id: string; sig_b64?: string }> }>,
  config: F13_Config
): F13_Violation[] {
  const violations: F13_Violation[] = [];
  const validatorIds = new Set(Object.keys(config.validators));
  for (const e of events) {
    const vs = e.validators ?? [];
    if (vs.length < config.r) {
      violations.push({ code: 'PROB1', event_id: e.event_id, detail: `validators ${vs.length} < r ${config.r}` });
    }
    const seenInEvent = new Set<string>();
    for (const v of vs) {
      if (seenInEvent.has(v.validator_id)) {
        violations.push({ code: 'PROB2', event_id: e.event_id, detail: `duplicate validator_id ${v.validator_id}` });
      }
      seenInEvent.add(v.validator_id);
      if (v.validator_id === e.agent_id) {
        violations.push({ code: 'PROB3', event_id: e.event_id, detail: 'self-validation' });
      }
      if (!validatorIds.has(v.validator_id)) {
        violations.push({ code: 'PROB4', event_id: e.event_id, detail: 'validator not in config' });
      }
    }
    for (const v of vs) {
      if (v.validator_id in config.validators) {
        const eps = config.validators[v.validator_id]?.epsilon;
        if (eps === undefined || eps === "") {
          violations.push({ code: 'PROB5', event_id: e.event_id, detail: `epsilon missing for ${v.validator_id}` });
        }
      }
    }
  }
  return violations;
}

/**
 * Per-event 棺(e) = product of top-r 琯 values from validators (sorted desc). Exact rational.
 */
export function perEventBeta(validators: Array<{ validator_id: string }>, config: F13_Config): { num: bigint; den: bigint } {
  const eps: Array<{ num: bigint; den: bigint }> = [];
  for (const v of validators) {
    const cfg = config.validators[v.validator_id];
    if (!cfg) continue;
    eps.push(parseEpsilon(cfg.epsilon));
  }
  eps.sort((a, b) => (b.num * a.den < a.num * b.den ? -1 : 1));
  const top = eps.slice(0, config.r);
  let result: { num: bigint; den: bigint } = { num: 1n, den: 1n };
  for (const e of top) result = mulRat(result, e);
  return result;
}

/** Full F13 result for a trace. */
export function verifyProbabilistic(
  events: Array<{ event_id: string; agent_id: string; validators?: Array<{ validator_id: string }> }>,
  config: F13_Config
): F13_Result {
  const violations = checkProbabilisticPreconditions(events, config);
  const epsValues = Object.values(config.validators).map((v) => Number(parseEpsilon(v.epsilon).num) / Number(parseEpsilon(v.epsilon).den));
  const epsilon_max = epsValues.length > 0 ? Math.max(...epsValues) : 0;
  const t25 = verifyTheorem_5_25(epsilon_max, config.r);
  // Per-event betas + trace_bound.
  let traceNum = 0n;
  let traceDen = 1n;
  let perEventMax = 0;
  for (const e of events) {
    const beta = perEventBeta(e.validators ?? [], config);
    // Convert beta to a number (just for reporting max).
    const betaNum = Number(beta.num) / Number(beta.den);
    if (betaNum > perEventMax) perEventMax = betaNum;
    // Accumulate trace_bound.
    traceNum = traceNum * beta.den + beta.num * traceDen;
    traceDen = traceDen * beta.den;
  }
  // Round-up to 12 sig digits, then min(1, ...).
  let traceBoundStr = roundUpDecimal({ num: traceNum, den: traceDen });
  if (Number(traceBoundStr) > 1) traceBoundStr = '1';
  return {
    prob1_violations: violations,
    epsilon_max,
    r: config.r,
    bound: t25.bound,
    trace_bound: traceBoundStr,
    n_events: events.length,
    per_event_max_beta: perEventMax,
    assumptions: { validator_independence: 'EXTERNAL_UNVERIFIED', epsilon_source: 'signed_config' }
  };
}



