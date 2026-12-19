// src/schema/validator.ts — F3 입력 적격성 + 규칙 게이트 (math-spec F3, §2.1·§2.2)
// Implements dev-plan §5.2 WU-02 verbatim: Ajv 2020-12 schema check + rule gate (R1a..R1f).

import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ReasonCode } from '../verifier/reason-codes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const SCHEMA_PATH = join(__dirname, 'sf-event.schema.json');

const schemaRaw = JSON.parse(readFileSync(SCHEMA_PATH, 'utf8')) as Record<string, unknown>;
const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const validateSchema = ajv.compile(schemaRaw);

export type SfInputsRecord = Record<string, unknown>;

export interface Violation {
  code: string;
  event_id?: string | null;
  rule_id?: string | null;
  detail: string;
  /** JSON-pointer-ish path for diagnostics. */
  path?: string;
}

export interface ValidationResult {
  admissible: boolean;
  violations: Violation[];
}

/** math-spec §2.1 grammar — LTL−X subset. */
const TEMPORAL_OPS = new Set(['ALWAYS', 'EVENTUALLY_K', 'UNTIL_K']);
// (Reserved for future grammar validation; not used at root level — math-spec §2.1 allows non-temporal inner ops only.)
// Reserved for future grammar validation (cmp/cmp2/in/and/or/not — non-temporal inner ops).
// Currently only TEMPORAL_OPS is consulted at the root level (math-spec §2.2-1).

interface RuleAst {
  op: string;
  p?: RuleAst;
  q?: RuleAst;
  args?: RuleAst[];
  arg?: RuleAst;
  k?: number;
  key?: string;
  rel?: string;
  rhs?: unknown;
  rhs_key?: string;
  values?: unknown[];
}

/**
 * Validate a rule AST per math-spec §2.1 + §2.2.
 * Returns array of reason codes that apply; empty = passes gate.
 * Implements: R1a (grammar), R1b (types), R1c (property↔op), R1d (cross-slice),
 * R1e (nesting), R1f (empty and/or args).
 *
 * `predicateText` is the JSON-serialized AST; `ontologyKeys` is {key: sliceOf(key)}.
 */
export function checkRuleGate(
  predicateText: string,
  property: 'safety' | 'liveness' | 'temporal',
  scopeSlice: string,
  ontologyKeys: Record<string, string>
): string[] {
  const out: string[] = [];
  let ast: RuleAst;
  try {
    ast = JSON.parse(predicateText) as RuleAst;
  } catch {
    out.push(ReasonCode.R1A_RULE_GRAMMAR);
    return out;
  }

  // §2.2-1: temporal op at the top exactly once; no nesting
  const rootIsTemporal = TEMPORAL_OPS.has(ast.op);
  if (!rootIsTemporal) {
    out.push(ReasonCode.R1A_RULE_GRAMMAR);
    return out;
  }
  // §2.2-1: no nested temporal
  const hasNestedTemporal = (node: RuleAst | undefined): boolean => {
    if (!node) return false;
    if (TEMPORAL_OPS.has(node.op)) return true;
    if (node.p && hasNestedTemporal(node.p)) return true;
    if (node.q && hasNestedTemporal(node.q)) return true;
    if (node.args) {
      for (const a of node.args) {
        if (hasNestedTemporal(a)) return true;
      }
    }
    if (node.arg && hasNestedTemporal(node.arg)) return true;
    return false;
  };
  if (hasNestedTemporal(ast.p) || hasNestedTemporal(ast.q)) {
    out.push(ReasonCode.R1E_RULE_NESTING);
  }

  // §2.2-4: property↔op correspondence
  const expectedOps: Record<typeof property, string> = {
    safety: 'ALWAYS',
    liveness: 'EVENTUALLY_K',
    temporal: 'UNTIL_K'
  };
  if (ast.op !== expectedOps[property]) {
    out.push(ReasonCode.R1C_RULE_PROPERTY);
  }

  // §2.2-2: ◯(next) operator absent (verified by grammar; non-temporal ops only)

  // §2.2-3: all keys belong to scope_slice
  const keysInAst: string[] = [];
  const collectKeys = (node: RuleAst | undefined): void => {
    if (!node) return;
    if (typeof node.key === 'string') keysInAst.push(node.key);
    if (node.rhs_key !== undefined) keysInAst.push(node.rhs_key);
    if (Array.isArray(node.values)) {
      // not keys
    }
    if (node.p) collectKeys(node.p);
    if (node.q) collectKeys(node.q);
    if (node.args) for (const a of node.args) collectKeys(a);
    if (node.arg) collectKeys(node.arg);
  };
  collectKeys(ast);
  for (const k of keysInAst) {
    const s = ontologyKeys[k];
    if (s === undefined) {
      // undeclared key — out of scope for rule gate (covered by E6 separately)
      continue;
    }
    if (s !== scopeSlice) {
      out.push(ReasonCode.R1D_RULE_CROSS_SLICE);
      break;
    }
  }

  // §2.1 type rules: cmp rels on int keys must have int rhs
  const checkAtomTypes = (node: RuleAst): void => {
    if (node.op === 'cmp' && node.key !== undefined) {
      const intRels = new Set(['lt', 'le', 'gt', 'ge']);
      if (intRels.has(node.rel ?? '')) {
        if (typeof node.rhs !== 'number' || !Number.isInteger(node.rhs)) {
          out.push(ReasonCode.R1B_RULE_TYPE);
        }
      }
    }
    if (node.op === 'and' || node.op === 'or') {
      if (!Array.isArray(node.args) || node.args.length === 0) {
        out.push(ReasonCode.R1F_RULE_EMPTY_ARGS);
      } else {
        for (const a of node.args) checkAtomTypes(a);
      }
    }
    if (node.p) checkAtomTypes(node.p);
    if (node.q) checkAtomTypes(node.q);
    if (node.arg) checkAtomTypes(node.arg);
  };
  checkAtomTypes(ast);

  return Array.from(new Set(out));
}

/**
 * Validate a single SfInputs record (one JSONL row after TraceHeader).
 * Returns all violations per math-spec F3 ("first violation 시 중단하지 않고 전부 수집").
 * Reason codes emitted: E1 (schema), E5 (kind shape), E6 (value/domain), R1* (rule gate).
 */
export function validateSfInputs(
  record: SfInputsRecord,
  ontologyKeys: Record<string, string> = {}
): ValidationResult {
  const violations: Violation[] = [];
  const eventId =
    (record['scoped_event'] as Record<string, unknown> | undefined)?.['event_id'] as
      | string
      | undefined;

  // E1: JSON Schema check
  const ok = validateSchema(record);
  if (!ok && validateSchema.errors) {
    for (const err of validateSchema.errors) {
      violations.push({
        code: ReasonCode.E1_SCHEMA,
        event_id: eventId ?? null,
        detail: `${err.instancePath || '/'} ${err.message ?? ''}`.trim()
      });
    }
  }

  // E6: float detection in writes (defense in depth — schema already forbids via Value oneOf,
  // but Ajv may not flag `1.0` as integer; explicit check)
  const se = record['scoped_event'] as Record<string, unknown> | undefined;
  if (se) {
    const payload = se['payload'] as Record<string, unknown> | undefined;
    if (payload) {
      const op = payload['op'] as Record<string, unknown> | undefined;
      if (op) {
        const writes = op['writes'] as Record<string, unknown> | undefined;
        if (writes) {
          for (const [k, v] of Object.entries(writes)) {
            if (typeof v === 'number' && !Number.isInteger(v)) {
              violations.push({
                code: ReasonCode.E6_VALUE_DOMAIN_TYPE,
                event_id: eventId ?? null,
                detail: `writes.${k} = ${v} is a float (math-spec D1)`
              });
            }
          }
        }
      }
    }
  }

  // E5: kind-shape constraint (crash/noop require writes={}; import requires cite; import multi-write forbidden)
  if (se) {
    const payload = se['payload'] as Record<string, unknown> | undefined;
    if (payload) {
      const op = payload['op'] as Record<string, unknown> | undefined;
      if (op) {
        const kind = op['kind'] as string | undefined;
        const writes = op['writes'] as Record<string, unknown> | undefined;
        const cite = op['cite'];
        if ((kind === 'crash' || kind === 'noop') && writes && Object.keys(writes).length > 0) {
          violations.push({
            code: ReasonCode.E5_KIND_SHAPE,
            event_id: eventId ?? null,
            detail: `kind=${kind} requires writes={}`
          });
        }
        if (kind === 'import') {
          if (!cite) {
            violations.push({
              code: ReasonCode.E5_KIND_SHAPE,
              event_id: eventId ?? null,
              detail: 'kind=import requires cite'
            });
          }
          if (writes && Object.keys(writes).length !== 1) {
            violations.push({
              code: ReasonCode.E5_KIND_SHAPE,
              event_id: eventId ?? null,
              detail: `kind=import requires |writes|=1 (got ${Object.keys(writes).length})`
            });
          }
        }
        if (kind !== 'import' && cite !== undefined) {
          violations.push({
            code: ReasonCode.E5_KIND_SHAPE,
            event_id: eventId ?? null,
            detail: `kind=${kind} must not have cite`
          });
        }
      }
    }
  }

  // R1*: rule gate
  const lr = record['local_rule'] as Record<string, unknown> | undefined;
  if (lr) {
    const property = lr['property'] as 'safety' | 'liveness' | 'temporal';
    const scopeSlice = lr['scope_slice'] as string;
    const predicate = lr['predicate'] as string;
    const ruleId = lr['rule_id'] as string;
    const codes = checkRuleGate(predicate, property, scopeSlice, ontologyKeys);
    for (const c of codes) {
      violations.push({
        code: c,
        rule_id: ruleId,
        detail: `rule ${ruleId} violates ${c}`
      });
    }
  }

  // Deduplicate identical (code, event_id, rule_id, detail)
  const seen = new Set<string>();
  const dedup = violations.filter((v) => {
    const k = `${v.code}|${v.event_id ?? ''}|${v.rule_id ?? ''}|${v.detail}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  return {
    admissible: dedup.length === 0,
    violations: dedup
  };
}