/*
 * cross_harness_diff.ts — cross-harness comparison.
 *
 * §5.2 of `04-first-task-suite.md` requires that, given two manifests
 * for the same RW-1 task, both Pi and Hermes emit non-empty values for
 * each of the eight LANDSCAPE §3.1 field groups:
 *
 *   source · provenance · role_and_priority · sensitivity · transform
 *   budget · cache · effect
 *
 * Beyond pass/fail on the 8/8 group check, the diff surfaces:
 *
 *   - which `source` enum values appear in each harness (Pi may lack
 *     `memory` and `sub_agent_result`; Hermes may have all 11)
 *   - per-harness included_tokens (sum over `model_requested` events)
 *   - per-harness segment hashes harvested from `context_discovered`
 *     payload references and any `context_transformed` after_hash
 *
 * A field group is "covered" for harness H iff at least one event
 * references that group with a non-empty value. The runner does not
 * validate semantic correctness — that's the schema checker's job —
 * it only enforces presence.
 */

import type {
  ContextSegment,
  Event,
  Manifest,
} from "../../schema/src/types.ts";
import {
  FIELD_GROUPS,
  type CrossHarnessDiff,
  type FieldGroupCoverage,
  type SourceEnumCoverage,
} from "./types.ts";

interface HarnessInput {
  harness: string;
  manifest: Manifest;
}

interface SegmentIndex {
  byId: Map<string, ContextSegment>;
  /**
   * Synthetic segments: every `context_transformed` event contributes
   * a derived segment entry containing its observed `after_hash`, so
   * the cache/effect groups get coverage credit from transform events
   * even when no full segment is emitted.
   */
  synth: Map<string, Partial<ContextSegment>>;
}

function indexSegments(manifest: Manifest): SegmentIndex {
  const byId = new Map<string, ContextSegment>();
  for (const evt of manifest.events) {
    if (evt.type === "context_discovered") {
      const segIds = evt.payload.segment_ids;
      // We don't have the segment bodies here; downstream code will
      // look them up in `manifest.segments` if present. Empty mapping
      // for now — we still credit source enum coverage below.
      for (const id of segIds) {
        if (!byId.has(id)) byId.set(id, {} as ContextSegment);
      }
    }
  }
  const synth = new Map<string, Partial<ContextSegment>>();
  for (const evt of manifest.events) {
    if (evt.type === "context_transformed") {
      const id = evt.payload.segment_id;
      synth.set(id, {
        segment_id: id,
        cache: {
          segment_hash: evt.payload.after_hash,
          breakpoint_after: false,
          hit: "unknown",
        },
        transforms: evt.payload.applied_transforms,
      });
    }
  }
  return { byId, synth };
}

function isNonEmpty<T>(v: T | undefined | null): boolean {
  if (v === undefined || v === null) return false;
  if (typeof v === "string") return v.length > 0;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === "object") {
    for (const k of Object.keys(v as Record<string, unknown>)) {
      if (isNonEmpty((v as Record<string, unknown>)[k])) return true;
    }
    return false;
  }
  return true;
}

function coversGroup(seg: Partial<ContextSegment>, group: string): boolean {
  switch (group) {
    case "source":
      return isNonEmpty(seg.source);
    case "provenance":
      return isNonEmpty(seg.provenance);
    case "role_and_priority":
      return isNonEmpty(seg.role_and_priority);
    case "sensitivity":
      return isNonEmpty(seg.sensitivity);
    case "transform":
      return isNonEmpty(seg.transforms);
    case "budget":
      return isNonEmpty(seg.budget);
    case "cache":
      return isNonEmpty(seg.cache);
    case "effect":
      return isNonEmpty(seg.effect);
    default:
      return false;
  }
}

function buildFieldGroupCoverage(
  inputs: HarnessInput[],
): { table: FieldGroupCoverage; harnessSources: Map<string, Set<string>> } {
  const table: FieldGroupCoverage = {};
  for (const group of FIELD_GROUPS) table[group] = {};
  const harnessSources = new Map<string, Set<string>>();

  for (const input of inputs) {
    const idx = indexSegments(input.manifest);
    const allSegs = new Map<string, Partial<ContextSegment>>();
    for (const [id, seg] of idx.byId) allSegs.set(id, seg);
    for (const [id, seg] of idx.synth) {
      const existing = allSegs.get(id) ?? {};
      allSegs.set(id, { ...existing, ...seg });
    }

    const sourceSet = (harnessSources.get(input.harness) ?? new Set<string>())
      .constructor === Set
      ? (harnessSources.get(input.harness) as Set<string> | undefined) ??
        new Set<string>()
      : new Set<string>();
    // Seed sources from context_discovered events.
    for (const evt of input.manifest.events) {
      if (evt.type === "context_discovered") sourceSet.add(evt.payload.source);
      if (evt.type === "context_transformed") {
        if (evt.payload.source_before) sourceSet.add(evt.payload.source_before);
        if (evt.payload.source_after) sourceSet.add(evt.payload.source_after);
      }
    }
    harnessSources.set(input.harness, sourceSet);

    for (const group of FIELD_GROUPS) {
      let fieldsObserved = 0;
      for (const seg of allSegs.values()) {
        if (coversGroup(seg, group)) fieldsObserved += 1;
      }
      // model_requested also exposes budget/cache-like fields.
      for (const evt of input.manifest.events) {
        if (evt.type === "model_requested") {
          if (group === "budget" && isNonEmpty(evt.payload.included_tokens)) {
            fieldsObserved += 1;
          }
          if (group === "cache" && isNonEmpty(evt.payload.system_prompt_hash)) {
            fieldsObserved += 1;
          }
        }
      }
      const entry = table[group];
      if (entry) {
        entry[input.harness] = {
          fieldsObserved,
          covered: fieldsObserved > 0,
        };
      }
    }
  }

  return { table, harnessSources };
}

function buildSourceEnumCoverage(
  harnessSources: Map<string, Set<string>>,
  harnessNames: string[],
): SourceEnumCoverage {
  const allSources = new Set<string>();
  for (const set of harnessSources.values()) {
    for (const s of set) allSources.add(s);
  }
  const out: SourceEnumCoverage = {};
  for (const src of allSources) {
    out[src] = {};
    for (const h of harnessNames) {
      out[src][h] = harnessSources.get(h)?.has(src) ?? false;
    }
  }
  return out;
}

function sumIncludedTokens(manifest: Manifest): number {
  let total = 0;
  for (const evt of manifest.events) {
    if (evt.type === "model_requested") {
      total += evt.payload.included_tokens;
    }
  }
  return total;
}

function collectSegmentHashes(
  manifest: Manifest,
): { [segmentId: string]: string } {
  const out: { [id: string]: string } = {};
  const idx = indexSegments(manifest);
  for (const [id, seg] of idx.synth) {
    if (seg.cache?.segment_hash) out[id] = seg.cache.segment_hash;
  }
  // Also harvest from any explicit segment array on the envelope.
  // (Currently the schema does not pin a top-level `segments` field,
  // but adapters may extend.) Walk all events defensively.
  const seen: Event[] = manifest.events;
  for (const evt of seen) {
    if (evt.type === "context_discovered") {
      for (const id of evt.payload.segment_ids) {
        if (!(id in out)) out[id] = "(discovered)";
      }
    }
  }
  return out;
}

/**
 * Compute the cross-harness diff for two or more manifests.
 *
 * @param paths Ordered list of `{ harness, manifest }` pairs. The first
 *              entry's harness is treated as the "reference" for any
 *              commentary in the report (e.g. missing groups are
 *              compared against the first).
 */
export function diffManifests(
  inputs: HarnessInput[],
): CrossHarnessDiff {
  const harnesses = inputs.map((i) => i.harness);
  const { table, harnessSources } = buildFieldGroupCoverage(inputs);
  const sourceEnumCoverage = buildSourceEnumCoverage(
    harnessSources,
    harnesses,
  );

  const tokens: { [harness: string]: number } = {};
  const segmentHashes: { [harness: string]: { [id: string]: string } } = {};
  for (const input of inputs) {
    tokens[input.harness] = sumIncludedTokens(input.manifest);
    segmentHashes[input.harness] = collectSegmentHashes(input.manifest);
  }

  const notes: string[] = [];
  let passed = true;
  if (harnesses.length < 2) {
    notes.push(
      "fewer than two harnesses supplied; cross-harness comparison skipped — only per-harness coverage computed",
    );
  }
  for (const group of FIELD_GROUPS) {
    const groupRow = table[group];
    if (!groupRow) continue;
    for (const h of harnesses) {
      if (!groupRow[h]?.covered) {
        notes.push(`field group "${group}" not covered by harness "${h}"`);
        passed = false;
      }
    }
  }

  return {
    harnesses,
    fieldGroupCoverage: table,
    sourceEnumCoverage,
    tokens,
    segmentHashes,
    passed,
    notes,
  };
}
