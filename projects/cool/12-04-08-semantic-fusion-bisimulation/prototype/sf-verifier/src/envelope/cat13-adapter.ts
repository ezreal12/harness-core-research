// src/envelope/cat13-adapter.ts — sf.global-envelope/v0 placeholder (scope §2.3, dev-plan §6.2 exit 53).
// This is NOT a cat13 implementation — it only embeds the v0 schema identifier per the placeholder contract.
// When cat13 is standardized, this adapter swaps to the real envelope shape.

export const CAT13_SCHEMA_ID = 'sf.global-envelope/v0' as const;

/** Wrap an existing envelope document in the cat13 placeholder. */
export function wrapAsCat13Placeholder<T>(doc: T): T & { schema: typeof CAT13_SCHEMA_ID } {
  return { ...doc, schema: CAT13_SCHEMA_ID };
}

/** Build the header_digest object (math-spec F14). */
export interface HeaderDigest {
  trace_id: string;
  mode: 'deterministic' | 'probabilistic';
  ontology_hash: string;
  ruleset_hash: string;
  config_hash: string;
  spec: 'sf.math-spec/1.0';
}

export function makeHeaderDigest(
  trace_id: string,
  mode: 'deterministic' | 'probabilistic',
  ontology_hash: string,
  ruleset_hash: string,
  config_hash: string
): HeaderDigest {
  return {
    trace_id,
    mode,
    ontology_hash,
    ruleset_hash,
    config_hash,
    spec: 'sf.math-spec/1.0'
  };
}