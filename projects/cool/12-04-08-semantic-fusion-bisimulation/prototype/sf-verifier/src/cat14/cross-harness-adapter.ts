// src/cat14/cross-harness-adapter.ts ??cat14 (cross-harness bisim) typed event vocab bridge.
// math-spec 짠D3 vocab: scoped_event / local_rule / signature (Pi/Hermes ?숈씪 schema).

import type { SfInputsRecord } from '../schema/validator.ts';

/**
 * Pi-format event row -> SfInputsRecord. Stub for v1 ??when cat14 standard stabilizes,
 * this becomes the canonical Pi/Hermes bridge. For now we accept the same JSON shape
 * (scoped_event / local_rule / signature at top level).
 */
export function piEventToSfInputs(row: Record<string, unknown>): SfInputsRecord {
  // Pi/Hermes use the same wire shape per cat14 design intent (math-spec D3 + standard-document 짠3).
  return row as SfInputsRecord;
}

/** Hermes-format event row -> SfInputsRecord. Same stub as Pi. */
export function hermesEventToSfInputs(row: Record<string, unknown>): SfInputsRecord {
  return row as SfInputsRecord;
}

/**
 * Adapt a cross-harness envelope's sfInputs to verifier-acceptable shape.
 * Per scope.md 짠2.1 / standard-document 짠2.2: inputs MUST be {scoped_event, signature[, local_rule]}.
 */
export function adaptToSfInputs(foreignRow: Record<string, unknown>): SfInputsRecord {
  // Defensive: if foreign uses alternate keys, remap.
  const eventId = (foreignRow['event_id'] ?? foreignRow['id']) as string | undefined;
  const payload = (foreignRow['payload'] ?? foreignRow['data']) as Record<string, unknown> | undefined;
  const sliceId = (foreignRow['slice_id'] ?? foreignRow['topic']) as string | undefined;
  const sig = (foreignRow['signature'] ?? foreignRow['sig']) as Record<string, string> | undefined;
  if (!eventId || !payload || !sliceId || !sig) {
    return foreignRow as SfInputsRecord;
  }
  return {
    scoped_event: { event_id: eventId, slice_id: sliceId, payload, ts_ns: 0 },
    signature: sig
  };
}

export type CrossHarnessFormat = 'pi' | 'hermes' | 'sf-native';
export function detectFormat(rows: Array<Record<string, unknown>>): CrossHarnessFormat {
  if (rows.length === 0) return 'sf-native';
  const r = rows[0];
  if (!r) return 'sf-native';
  if ('data' in r) return 'pi';
  if ('topic' in r) return 'hermes';
  return 'sf-native';
}
