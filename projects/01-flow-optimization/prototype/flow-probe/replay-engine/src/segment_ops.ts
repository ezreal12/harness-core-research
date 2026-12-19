/*
 * segment_ops.ts — pure functions that mutate a `Manifest` to apply
 * counterfactual segment operations.
 *
 * Each op returns a NEW manifest (no in-place mutation). The original
 * event ordering is preserved; affected events are dropped or rewritten
 * and a synthetic `context_transformed` / `context_discovered` event is
 * appended to record the operation. Hashes are recomputed through the
 * shared `canonical_json` + sha256 helpers in the common package so
 * byte-stable replay tests still pass downstream.
 *
 * Counterfactual marking: every op sets `environment.counterfactual = true`
 * and appends `transformed_segment_ids` to the environment so downstream
 * eval-runner can identify replay manifests without a separate metadata
 * side-channel. We do NOT touch the schema-declared top-level fields
 * (recipe, session_id, harness) — replay must look like a normal
 * manifest to schema consumers.
 */

import { canonicalize } from "../../common/src/canonical_json.js";
import { segmentHash } from "../../common/src/hash.js";
import { countTokens } from "../../common/src/token_counter.js";
import type {
  ContextDiscoveredEvent,
  ContextSegment,
  ContextTransformedEvent,
  Event,
  Manifest,
  PiiPolicy,
  Provenance,
  TransformKind,
  TransformRecord,
  Usage,
} from "../../schema/src/types.js";
import type { AppliedOps } from "./types.js";

export interface CounterfactualEnvironment {
  counterfactual: true;
  transformed_segment_ids: string[];
  added_segment_ids: string[];
  removed_segment_ids: string[];
  redacted_segment_ids: string[];
  variant?: string;
  [key: string]: unknown;
}

/**
 * Known counterfactual array-bucket keys. `finalizeManifest` merges these
 * plus any environment key ending in `_segment_ids` so that future
 * counterfactual-related buckets (e.g. `modified_segment_ids`) are
 * accumulated automatically rather than silently dropped. See Issue 9.
 */
const COUNTERFACTUAL_KEYS: ReadonlySet<string> = new Set([
  "transformed_segment_ids",
  "added_segment_ids",
  "removed_segment_ids",
  "redacted_segment_ids",
]);

function isCounterfactualArrayKey(key: string): boolean {
  return COUNTERFACTUAL_KEYS.has(key) || key.endsWith("_segment_ids");
}

/* --------------------------- Public API --------------------------- */

/**
 * Remove `segmentId` and every event that references it.
 *
 * Concretely:
 *   - drop every `context_discovered` whose `segment_ids` includes it
 *     (decrementing `count` and `candidate_tokens` accordingly);
 *   - drop every `context_transformed` whose `segment_id` matches;
 *   - keep `model_requested` / `model_completed` events but strip the
 *     segment from `payload.segments`; if the resulting array is empty,
 *     drop the request too (and its completion);
 *   - update `memory_read.result_segment_ids` analogously;
 *   - drop `model_completed` orphans whose `request_id` no longer
 *     matches any surviving `model_requested`.
 *
 * The removed segment's id is recorded under `environment.removed_segment_ids`.
 */
export function removeSegment(
  manifest: Manifest,
  segmentId: string,
  variant?: string,
): Manifest {
  const events = filterEventsReferencingSegment(manifest.events, segmentId);
  return finalizeManifest(manifest, events, {
    counterfactual: true,
    transformed_segment_ids: [],
    added_segment_ids: [],
    removed_segment_ids: [segmentId],
    variant,
  });
}

/**
 * Replace segment content with `newContent`. Emits a fresh
 * `context_transformed` event capturing the before/after hashes and
 * token counts. Hashes are recomputed via canonical_json + sha256.
 *
 * If the segment is unknown (no `context_transformed` and no
 * `context_discovered` referencing it), it is treated as an addition —
 * see `addSegment`. To avoid this ambiguity, callers SHOULD ensure the
 * segment exists in the manifest.
 */
export function replaceSegment(
  manifest: Manifest,
  segmentId: string,
  newContent: string,
  piiPolicy: PiiPolicy = "unrestricted",
  variant?: string,
): Manifest {
  const beforeText = findExistingContent(manifest, segmentId);
  const events: Event[] = [];
  let emittedTransform = false;

  for (const ev of manifest.events) {
    if (ev.type === "context_transformed" && ev.payload.segment_id === segmentId) {
      const beforeHash = ev.payload.before_hash;
      const afterHash = segmentHash(newContent, `replay:${segmentId}`);
      const beforeTokens = ev.payload.applied_transforms.at(-1)?.after_tokens ?? 0;
      const afterTokens = countTokens(newContent);
      // Issue 7: propagate `opaque: true` from the prior transform chain.
      // Per spec §7, opaque_compaction cannot be inverted, so any
      // replacement performed on top of an opaque prior transform must
      // itself be marked opaque — otherwise downstream consumers would
      // silently treat a vendor-compacted segment as fully transparent.
      const priorOpaque = ev.payload.applied_transforms.some(
        (tr) => tr.opaque === true,
      );
      const transformRecord: TransformRecord = {
        kind: "re_encode",
        before_hash: beforeHash,
        after_hash: afterHash,
        before_tokens: beforeTokens,
        after_tokens: afterTokens,
        reason: "replay.replace_segment",
        rule: "replay-engine",
        opaque: priorOpaque,
      };
      const next: ContextTransformedEvent = {
        ...ev,
        payload: {
          ...ev.payload,
          applied_transforms: [...ev.payload.applied_transforms, transformRecord],
          before_hash: beforeHash,
          after_hash: afterHash,
          pii_policy: piiPolicy,
        },
      };
      events.push(next);
      emittedTransform = true;
      continue;
    }
    events.push(ev);
  }

  if (!emittedTransform) {
    const beforeHash = beforeText
      ? segmentHash(beforeText, `orig:${segmentId}`)
      : ("null" as const);
    const afterHash = segmentHash(newContent, `replay:${segmentId}`);
    const transformRecord: TransformRecord = {
      kind: "re_encode",
      before_hash: beforeHash,
      after_hash: afterHash,
      before_tokens: beforeText ? countTokens(beforeText) : 0,
      after_tokens: countTokens(newContent),
      reason: "replay.replace_segment (synthetic)",
      rule: "replay-engine",
      opaque: false,
    };
    const synthetic: ContextTransformedEvent = {
      event_id: `evt-replay-replace-${segmentId}`,
      type: "context_transformed",
      ts_ns: Date.now(),
      turn: 0,
      payload: {
        segment_id: segmentId,
        applied_transforms: [transformRecord],
        before_hash: beforeHash === "null" ? sha256Null() : beforeHash,
        after_hash: afterHash,
        pii_policy: piiPolicy,
      },
    };
    events.push(synthetic);
  }

  return finalizeManifest(manifest, events, {
    counterfactual: true,
    transformed_segment_ids: [segmentId],
    added_segment_ids: [],
    removed_segment_ids: [],
    variant,
  });
}

/**
 * Append a brand-new segment to the manifest. Emits a synthetic
 * `context_discovered` event referencing the new id.
 *
 * The caller is responsible for ensuring `segment.segment_id` does NOT
 * collide with any existing segment id; the function does NOT enforce
 * uniqueness but downstream consumers (replayer, comparator) will treat
 * the collision as duplicate counting.
 */
export function addSegment(
  manifest: Manifest,
  segment: ContextSegment,
  variant?: string,
): Manifest {
  const discovered: ContextDiscoveredEvent = {
    event_id: `evt-replay-discover-${segment.segment_id}`,
    type: "context_discovered",
    ts_ns: Date.now(),
    turn: 0,
    payload: {
      source: segment.source,
      count: 1,
      candidate_tokens:
        segment.budget.candidate_tokens || countTokens(""),
      segment_ids: [segment.segment_id],
    },
  };
  const events: Event[] = [...manifest.events, discovered];
  return finalizeManifest(manifest, events, {
    counterfactual: true,
    transformed_segment_ids: [],
    added_segment_ids: [segment.segment_id],
    removed_segment_ids: [],
    variant,
  });
}

/**
 * Convenience: redact segment content. Equivalent to
 * `replaceSegment(manifest, segmentId, "[redacted]", "local-only")`.
 *
 * The original content is replaced with the literal string `[redacted]`
 * — that is, the local-only policy's marker. This is the same string
 * `pi_scrubber.redactText(..., "local-only")` produces. We intentionally
 * avoid importing `pii_scrubber` here to keep `segment_ops` free of
 * cross-package coupling; the string is a public constant.
 */
export function redactSegment(
  manifest: Manifest,
  segmentId: string,
  variant?: string,
): Manifest {
  const before = manifest.environment;
  const prevRedacted = Array.isArray(before?.["redacted_segment_ids"])
    ? (before!["redacted_segment_ids"] as string[])
    : [];
  const nextRedacted = [...new Set([...prevRedacted, segmentId])];
  return replaceSegment(
    {
      ...manifest,
      environment: {
        ...(manifest.environment ?? {}),
        redacted_segment_ids: nextRedacted,
      },
    },
    segmentId,
    "[redacted]",
    "local-only",
    variant,
  );
}

/**
 * Apply a batch of operations in canonical order:
 *   remove → add → redact → replace.
 *
 * Removing first drops the unwanted segments before any content
 * mutation; adding next appends the new ones; redact/replace last
 * mutate the survivors. This order keeps `applyOps` deterministic
 * regardless of the order the caller passes the four sets — the only
 * way to get a different result is to use a different *content* for
 * one of the ops, never a different *order*.
 *
 * Each sub-op accumulates its effect into `environment.counterfactual`
 * metadata so downstream eval-runner can audit the lineage.
 */
export function applyOps(
  manifest: Manifest,
  opts: AppliedOps,
  variant?: string,
): Manifest {
  // Issue 8: even an "empty" replay attempt is a counterfactual and must
  // be distinguishable from the original manifest. Downstream consumers
  // (eval-runner, comparator) rely on `environment.counterfactual = true`
  // as the marker for "this came out of the replay engine". Returning the
  // input by reference would silently lose that marker and make an empty
  // replay indistinguishable from a fresh capture. Clone the manifest and
  // stamp the marker before any sub-op runs.
  const removeCount = opts.remove?.size ?? 0;
  const addCount = opts.add?.length ?? 0;
  const redactCount = opts.redact?.size ?? 0;
  const replaceCount = opts.replace?.size ?? 0;
  const isEmpty =
    removeCount === 0 &&
    addCount === 0 &&
    redactCount === 0 &&
    replaceCount === 0;
  if (isEmpty) {
    return finalizeManifest(manifest, manifest.events, {
      counterfactual: true,
      transformed_segment_ids: [],
      added_segment_ids: [],
      removed_segment_ids: [],
      redacted_segment_ids: [],
    });
  }
  let m = manifest;
  for (const id of opts.remove) {
    m = removeSegment(m, id, variant);
  }
  for (const seg of opts.add ?? []) {
    m = addSegment(m, seg, variant);
  }
  for (const id of opts.redact) {
    m = redactSegment(m, id, variant);
  }
  for (const [id, content] of opts.replace) {
    m = replaceSegment(m, id, content, "unrestricted", variant);
  }
  return m;
}

/* -------------------------- Internals -------------------------- */

function filterEventsReferencingSegment(
  events: readonly Event[],
  segmentId: string,
): Event[] {
  const liveRequests = new Set<string>();
  const out: Event[] = [];
  // First pass: collect surviving model_requested request_ids.
  for (const ev of events) {
    if (ev.type === "model_requested") {
      const surviving = ev.payload.segments.filter((s) => s !== segmentId);
      if (surviving.length > 0) {
        liveRequests.add(ev.payload.request_id);
      }
    }
  }
  // Second pass: drop or rewrite each event.
  for (const ev of events) {
    if (
      ev.type === "context_transformed" &&
      ev.payload.segment_id === segmentId
    ) {
      continue;
    }
    if (ev.type === "context_discovered") {
      const remaining = ev.payload.segment_ids.filter((s) => s !== segmentId);
      if (remaining.length === 0) continue;
      const dropped = ev.payload.segment_ids.length - remaining.length;
      out.push({
        ...ev,
        payload: {
          ...ev.payload,
          count: Math.max(0, ev.payload.count - dropped),
          candidate_tokens: Math.max(
            0,
            ev.payload.candidate_tokens - estimateCandidateTokens(ev, dropped),
          ),
          segment_ids: remaining,
        },
      });
      continue;
    }
    if (ev.type === "model_requested") {
      const remaining = ev.payload.segments.filter((s) => s !== segmentId);
      if (remaining.length === 0) continue;
      const dropped = ev.payload.segments.length - remaining.length;
      out.push({
        ...ev,
        payload: {
          ...ev.payload,
          segments: remaining,
          included_tokens: Math.max(0, ev.payload.included_tokens - dropped),
          excluded_tokens: ev.payload.excluded_tokens + dropped,
        },
      });
      continue;
    }
    if (ev.type === "model_completed") {
      if (!liveRequests.has(ev.payload.request_id)) continue;
      out.push(ev);
      continue;
    }
    if (ev.type === "memory_read") {
      const remaining = ev.payload.result_segment_ids.filter(
        (s) => s !== segmentId,
      );
      if (remaining.length === 0) continue;
      out.push({
        ...ev,
        payload: {
          ...ev.payload,
          result_segment_ids: remaining,
        },
      });
      continue;
    }
    out.push(ev);
  }
  return out;
}

function estimateCandidateTokens(
  ev: ContextDiscoveredEvent,
  dropped: number,
): number {
  if (ev.payload.count <= 0 || dropped <= 0) return 0;
  return Math.floor((ev.payload.candidate_tokens / ev.payload.count) * dropped);
}

function finalizeManifest(
  original: Manifest,
  events: Event[],
  cf: CounterfactualEnvironment,
): Manifest {
  const prev = original.environment ?? {};
  const merged: Record<string, unknown> = {
    ...prev,
    counterfactual: true,
  };
  // Issue 9: dynamically merge every counterfactual array bucket.
  //
  // `COUNTERFACTUAL_KEYS` lists the four buckets shipped in v1. Any
  // environment key whose name ends in `_segment_ids` (a structural
  // marker for "counterfactual array of segment ids") is also merged.
  // This means a future `modified_segment_ids` or `pruned_segment_ids`
  // bucket is accumulated automatically rather than silently dropped
  // by a hard-coded four-key merge.
  const seenKeys = new Set<string>();
  for (const key of COUNTERFACTUAL_KEYS) seenKeys.add(key);
  for (const key of Object.keys(prev)) {
    if (isCounterfactualArrayKey(key)) seenKeys.add(key);
  }
  for (const key of Object.keys(cf)) {
    if (isCounterfactualArrayKey(key)) seenKeys.add(key);
  }
  for (const key of seenKeys) {
    const existing = Array.isArray(prev[key])
      ? (prev[key] as string[])
      : [];
    const incoming = Array.isArray(cf[key])
      ? (cf[key] as string[])
      : [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const id of [...existing, ...incoming]) {
      if (typeof id === "string" && !seen.has(id)) {
        seen.add(id);
        out.push(id);
      }
    }
    merged[key] = out;
  }
  if (cf.variant !== undefined) merged["variant"] = cf.variant;
  return {
    ...original,
    environment: merged as Manifest["environment"],
    events,
  };
}

function findExistingContent(manifest: Manifest, segmentId: string): string | null {
  // The schema does not embed segment content directly; we approximate by
  // inspecting context_transformed events for the most recent after_hash
  // and *do not* try to invert opaque_compaction segments. Returning null
  // here means the replace op will emit a `before_hash: "null"` marker,
  // which downstream consumers must treat as "unknown original".
  for (const ev of manifest.events) {
    if (ev.type === "context_transformed" && ev.payload.segment_id === segmentId) {
      const lastTransform = ev.payload.applied_transforms.at(-1);
      if (lastTransform && lastTransform.opaque) return null;
      return lastTransform ? hashToString(lastTransform.after_hash) : null;
    }
  }
  return null;
}

function hashToString(_h: `sha256:${string}` | "null"): string | null {
  // We deliberately do not invert hashes. Returning null signals "no
  // known content" to the caller. The replacement op falls back to
  // before_hash: "null" and the comparator treats this as no original
  // token count.
  void _h;
  return null;
}

function sha256Null(): `sha256:${string}` {
  // The schema requires before_hash to be either sha256:<hex> or the
  // literal string "null"; it forbids undefined. We normalize the
  // literal string back to a valid sha256 digest by hashing the
  // four-byte string "null" — distinct enough to be observable and
  // stable.
  return segmentHash("null", "replay:placeholder");
}

/**
 * Public helpers (used by replayer + comparator). These are kept here so
 * segment_ops remains the single place that knows how to touch a
 * ContextSegment.
 */
export function updateProvenanceHash(
  p: Provenance,
  content: string,
  prefix: string,
): Provenance {
  return { ...p, content_hash: segmentHash(content, prefix) };
}

export function tokensFor(content: string): number {
  return countTokens(content);
}

/**
 * Stable key used by comparator to attribute tokens to a segment across
 * original + replay. Hashes the canonical form so order-insensitive
 * callers still match the same segment on both sides.
 */
export function segmentKey(seg: ContextSegment | { segment_id: string }): string {
  return canonicalize({ id: seg.segment_id });
}

/* -------------------------- Re-exports -------------------------- */

export type { AppliedOps, TransformKind, Usage };
