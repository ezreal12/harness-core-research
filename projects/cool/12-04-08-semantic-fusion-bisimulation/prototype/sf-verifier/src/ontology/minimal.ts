// src/ontology/minimal.ts — D2 Ontology DomainPred, 7 predicates (math-spec §0.3)
// Each predicate is a TOTAL FUNCTION returning boolean — never throws on valid input.

export class DomainPredError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainPredError';
  }
}

export type Value = number | string | boolean;

export type DomainPred =
  | { pred: 'int_range'; min: number; max: number }
  | { pred: 'enum'; values: ReadonlyArray<Value> }
  | { pred: 'bool' }
  | { pred: 'string_maxlen'; n: number }
  | { pred: 'nonneg' }
  | { pred: 'any' }
  | { pred: 'const'; value: Value };

/**
 * Evaluate a DomainPred against a JSON value. Total function — never throws on valid inputs.
 * Unknown predicate names throw DomainPredError (caller's bug, not data).
 */
export function evalDomainPred(p: DomainPred, v: unknown): boolean {
  switch (p.pred) {
    case 'int_range': {
      if (typeof v !== 'number' || !Number.isInteger(v)) return false;
      return v >= p.min && v <= p.max;
    }
    case 'enum': {
      if (typeof v !== 'number' && typeof v !== 'string' && typeof v !== 'boolean') return false;
      return p.values.includes(v as Value);
    }
    case 'bool': {
      return typeof v === 'boolean';
    }
    case 'string_maxlen': {
      if (typeof v !== 'string') return false;
      return v.length <= p.n;
    }
    case 'nonneg': {
      if (typeof v !== 'number' || !Number.isInteger(v)) return false;
      return v >= 0;
    }
    case 'any': {
      // Accept any non-null, defined value (math-spec D1 forbids null but defensively allow).
      return v !== null && v !== undefined;
    }
    case 'const': {
      return v === p.value;
    }
    default: {
      // Exhaustiveness check — TypeScript should ensure all cases handled.
      const _exhaustive: never = p;
      throw new DomainPredError(`unknown predicate: ${JSON.stringify(_exhaustive)}`);
    }
  }
}

/** Ontology types — D2 + D3 wire surface. */
export interface OntologyKey {
  slice: string;
  type: 'int' | 'string' | 'bool';
  domain: DomainPred;
}

export interface OntologySlice {
  owner_agent: string;
}

export interface Ontology {
  version: 'sf.ontology/1';
  keys: Record<string, OntologyKey>;
  slices: Record<string, OntologySlice>;
  imports: ReadonlyArray<{ from_key: string; to_key: string }>;
  init: Record<string, Value>;
}

/** D2 disjoint-slice invariant: keys form a partition by slice. */
export function slicesAreDisjoint(ont: Ontology): { ok: boolean; duplicates: string[] } {
  const seen = new Set<string>();
  const duplicates: string[] = [];
  for (const [k, kinfo] of Object.entries(ont.keys)) {
    if (seen.has(k)) duplicates.push(k);
    seen.add(k);
    // Disjoint check: each key's `slice` must be consistent (no two slices claim same key)
    // Already implicit if each key has one slice; we check init coverage below.
    void kinfo;
  }
  // Disjoint across slices: a key is in exactly one slice — the `slice` field per key.
  // We verify no two slices share a key.
  const byKey: Record<string, string> = {};
  for (const [k, kinfo] of Object.entries(ont.keys)) {
    if (byKey[k] !== undefined && byKey[k] !== kinfo.slice) {
      duplicates.push(k);
    }
    byKey[k] = kinfo.slice;
  }
  return { ok: duplicates.length === 0, duplicates };
}

/** F4 covering: every key declared in init, and init only contains declared keys. */
export function initCoversKeys(ont: Ontology): { ok: boolean; missing: string[]; extra: string[] } {
  const declared = new Set(Object.keys(ont.keys));
  const inited = new Set(Object.keys(ont.init));
  const missing: string[] = [];
  const extra: string[] = [];
  for (const k of declared) if (!inited.has(k)) missing.push(k);
  for (const k of inited) if (!declared.has(k)) extra.push(k);
  return { ok: missing.length === 0 && extra.length === 0, missing, extra };
}