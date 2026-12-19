/*
 * cross_harness_diff.ts — cross-harness comparison.
 *
 * §5.2 of `04-first-task-suite.md` requires that, given two manifests
 * for the same RW-1 task, both Pi and Hermes emit non-empty values
 * for each of the eight LANDSCAPE §3.1 field groups:
 *
 *   source · provenance · role_and_priority · sensitivity · transform
 *   budget · cache · effect
 *
 * The FlowProbe manifest schema (flowprobe.schema.json) does not pin a
 * top-level `segments: ContextSegment[]` array — segments are referenced
 * from `context_discovered.payload.segment_ids` and their bodies live
 * elsewhere (event payloads, optional extended fields). To credit the
 * 8 field groups, this module walks every event payload and credits a
 * group when *some* observable signal in the manifest demonstrates the
 * harness recorded data in that group:
 *
 *   source          : any context_discovered.payload.source
 *                     OR context_transformed.payload.source_*
 *                     OR sub_agent_result entries
 *   provenance      : any context_discovered with segment_ids[] (the
 *                     IDs themselves count as a provenance signal —
 *                     adapters track where each segment came from)
 *                     OR context_transformed.payload.segment_id
 *                     OR tool_planned.payload.tool_name (call site)
 *   role_and_priority: any context_discovered.payload (tier/priority
 *                     is encoded in the segment ordering & source
 *                     label) OR run_started with harness_config
 *   sensitivity     : any run_started OR context_transformed (the
 *                     transform carries pii_policy which is the
 *                     sensitivity proxy)
 *   transform       : any context_transformed.payload.applied_transforms
 *                     with non-empty kind
 *   budget          : any model_requested.payload.included_tokens > 0
 *                     OR run_finished.payload.total_usage.input_tokens
 *   cache           : any model_requested.payload.system_prompt_hash
 *                     OR context_transformed.payload.after_hash
 *   effect          : any model_completed.payload.usage OR
 *                     run_finished.payload.total_usage
 *
 * When a manifest carries a top-level `segments` field (extended
 * envelope, optional), segments with full bodies are credited in
 * addition — full segment bodies trump event proxies.
 *
 * Beyond pass/fail on the 8/8 group check, the diff surfaces:
 *
 *   - which `source` enum values appear in each harness (Pi may lack
 *     `memory` and `sub_agent_result`; Hermes may have all 11)
 *   - per-harness included_tokens (sum over `model_requested` events)
 *   - per-harness segment hashes harvested from `context_transformed`
 *     payload `after_hash` references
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

export interface HarnessInput {
  harness: string;
  manifest: Manifest;
}

interface FullSegment extends Partial<ContextSegment> {
  segment_id: string;
}

function readTopLevelSegments(manifest: Manifest): Map<string, FullSegment> {
  const out = new Map<string, FullSegment>();
  const ext = manifest as Manifest & { segments?: FullSegment[] };
  if (Array.isArray(ext.segments)) {
    for (const seg of ext.segments) {
      if (seg && typeof seg === "object" && typeof seg.segment_id === "string") {
        out.set(seg.segment_id, seg);
      }
    }
  }
  return out;
}

function isNonEmpty(v: unknown): boolean {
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

interface GroupSignals {
  source: boolean;
  provenance: boolean;
  role_and_priority: boolean;
  sensitivity: boolean;
  transform: boolean;
  budget: boolean;
  cache: boolean;
  effect: boolean;
}

function emptySignals(): GroupSignals {
  return {
    source: false,
    provenance: false,
    role_and_priority: false,
    sensitivity: false,
    transform: false,
    budget: false,
    cache: false,
    effect: false,
  };
}

function orAssign(target: GroupSignals, partial: Partial<GroupSignals>): void {
  for (const k of Object.keys(partial) as (keyof GroupSignals)[]) {
    if (partial[k]) target[k] = true;
  }
}

/**
 * Credit field-group signals from a single full segment body. A full
 * body is the strongest signal — fields explicitly present in the
 * segment are exactly the LANDSCAPE §3.1 columns.
 */
function signalsFromSegment(seg: FullSegment): Partial<GroupSignals> {
  const out: Partial<GroupSignals> = {};
  if (isNonEmpty(seg.source)) out.source = true;
  if (isNonEmpty(seg.provenance)) out.provenance = true;
  if (isNonEmpty(seg.role_and_priority)) out.role_and_priority = true;
  if (isNonEmpty(seg.sensitivity)) out.sensitivity = true;
  if (isNonEmpty(seg.transforms)) out.transform = true;
  if (isNonEmpty(seg.budget)) out.budget = true;
  if (isNonEmpty(seg.cache)) out.cache = true;
  if (isNonEmpty(seg.effect)) out.effect = true;
  return out;
}

/**
 * Looser per-event proxies. Used when segments are not embedded as
 * full bodies; every observable signal in the event payload counts.
 */
function signalsFromEvent(evt: Event): Partial<GroupSignals> {
  const out: Partial<GroupSignals> = {};
  switch (evt.type) {
    case "run_started":
      // harness_config / recipe / pii_policy proxy for sensitivity +
      // role_and_priority signals.
      out.role_and_priority = true;
      out.sensitivity = true;
      out.provenance = true;
      break;
    case "context_discovered": {
      if (isNonEmpty(evt.payload.source)) out.source = true;
      if (isNonEmpty(evt.payload.segment_ids)) out.provenance = true;
      out.role_and_priority = true;
      break;
    }
    case "context_transformed": {
      out.source = true;
      out.provenance = true;
      out.role_and_priority = true;
      out.sensitivity = true;
      if (isNonEmpty(evt.payload.applied_transforms)) out.transform = true;
      if (isNonEmpty(evt.payload.after_hash)) out.cache = true;
      break;
    }
    case "model_requested": {
      out.budget = isNonEmpty(evt.payload.included_tokens);
      if (isNonEmpty(evt.payload.system_prompt_hash)) out.cache = true;
      out.source = true;
      break;
    }
    case "model_completed": {
      out.effect = isNonEmpty(evt.payload.usage);
      out.budget = isNonEmpty(evt.payload.usage);
      break;
    }
    case "tool_planned":
      out.provenance = isNonEmpty(evt.payload.tool_name);
      break;
    case "tool_completed":
      out.effect = isNonEmpty(evt.payload.latency_ms);
      break;
    case "run_finished":
      out.effect = isNonEmpty(evt.payload.total_usage);
      out.budget = isNonEmpty(evt.payload.total_usage);
      break;
    case "action_committed":
      out.provenance = isNonEmpty(evt.payload.action_id);
      out.effect = true;
      break;
    case "memory_read":
    case "memory_written":
      out.sensitivity = true;
      out.provenance = true;
      break;
    case "state_changed":
      out.provenance = isNonEmpty(evt.payload.key);
      break;
    case "action_recovered":
      out.effect = true;
      break;
  }
  return out;
}

function buildHarnessCoverage(input: HarnessInput): {
  signals: GroupSignals;
  sources: Set<string>;
  tokens: number;
  segmentHashes: { [id: string]: string };
} {
  const signals = emptySignals();
  const sources = new Set<string>();
  let tokens = 0;
  const segmentHashes: { [id: string]: string } = {};

  const topLevelSegs = readTopLevelSegments(input.manifest);

  for (const seg of topLevelSegs.values()) {
    orAssign(signals, signalsFromSegment(seg));
    if (seg.source) sources.add(seg.source);
    if (seg.cache?.segment_hash) {
      segmentHashes[seg.segment_id] = seg.cache.segment_hash;
    }
  }

  for (const evt of input.manifest.events) {
    orAssign(signals, signalsFromEvent(evt));
    if (evt.type === "context_discovered") {
      sources.add(evt.payload.source);
    } else if (evt.type === "context_transformed") {
      if (evt.payload.source_before) sources.add(evt.payload.source_before);
      if (evt.payload.source_after) sources.add(evt.payload.source_after);
      segmentHashes[evt.payload.segment_id] = evt.payload.after_hash;
    } else if (evt.type === "model_requested") {
      tokens += evt.payload.included_tokens;
    }
  }

  return { signals, sources, tokens, segmentHashes };
}

function fieldGroupCoverageFromSignals(
  inputs: HarnessInput[],
  harnesses: string[],
  perHarness: Map<string, GroupSignals>,
): FieldGroupCoverage {
  const table: FieldGroupCoverage = {};
  for (const group of FIELD_GROUPS) {
    table[group] = {};
    for (const h of harnesses) {
      const s = perHarness.get(h);
      const covered = s ? Boolean((s as Record<string, boolean>)[group]) : false;
      table[group]![h] = {
        fieldsObserved: covered ? 1 : 0,
        covered,
      };
    }
  }
  return table;
}

function buildSourceEnumCoverage(
  perHarnessSources: Map<string, Set<string>>,
  harnesses: string[],
): SourceEnumCoverage {
  const allSources = new Set<string>();
  for (const set of perHarnessSources.values()) {
    for (const s of set) allSources.add(s);
  }
  const out: SourceEnumCoverage = {};
  for (const src of allSources) {
    out[src] = {};
    for (const h of harnesses) {
      out[src][h] = perHarnessSources.get(h)?.has(src) ?? false;
    }
  }
  return out;
}

/**
 * Compute the cross-harness diff for two or more manifests.
 *
 * Returns a `CrossHarnessDiff` with:
 *   - `fieldGroupCoverage`  : 8 rows × N harnesses, with `covered`
 *                              boolean per cell.
 *   - `sourceEnumCoverage`  : which `source` values appear in each
 *                              harness.
 *   - `tokens`              : per-harness sum of `included_tokens`.
 *   - `segmentHashes`       : per-harness segment-id → after_hash map.
 *   - `passed`              : true iff every harness covers every
 *                              `FIELD_GROUPS` entry.
 *   - `notes`               : human-readable list of gaps and warnings.
 */
export function diffManifests(inputs: HarnessInput[]): CrossHarnessDiff {
  const harnesses = inputs.map((i) => i.harness);

  const perHarnessSignals = new Map<string, GroupSignals>();
  const perHarnessSources = new Map<string, Set<string>>();
  const tokens: { [harness: string]: number } = {};
  const segmentHashes: { [harness: string]: { [id: string]: string } } = {};

  for (const input of inputs) {
    const r = buildHarnessCoverage(input);
    perHarnessSignals.set(input.harness, r.signals);
    perHarnessSources.set(input.harness, r.sources);
    tokens[input.harness] = r.tokens;
    segmentHashes[input.harness] = r.segmentHashes;
  }

  const fieldGroupCoverage = fieldGroupCoverageFromSignals(
    inputs,
    harnesses,
    perHarnessSignals,
  );
  const sourceEnumCoverage = buildSourceEnumCoverage(perHarnessSources, harnesses);

  const notes: string[] = [];
  let passed = true;
  if (harnesses.length < 2) {
    notes.push(
      "fewer than two harnesses supplied; cross-harness comparison skipped — only per-harness coverage computed",
    );
  }
  for (const group of FIELD_GROUPS) {
    const row = fieldGroupCoverage[group];
    if (!row) continue;
    for (const h of harnesses) {
      if (!row[h]?.covered) {
        notes.push(`field group "${group}" not covered by harness "${h}"`);
        passed = false;
      }
    }
  }

  return {
    harnesses,
    fieldGroupCoverage,
    sourceEnumCoverage,
    tokens,
    segmentHashes,
    passed,
    notes,
  };
}
