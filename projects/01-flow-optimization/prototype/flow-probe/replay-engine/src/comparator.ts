/*
 * comparator.ts — produce a `ReplayComparison` from two manifests.
 *
 * Inputs are the original manifest (counterfactual:false) and the
 * replayed manifest (counterfactual:true, possibly with ops applied).
 * The output is a per-segment diff plus aggregate counters suitable for
 * downstream eval-runner to assert on.
 *
 * Diff strategy:
 *   - Segment inclusion: union of segment_ids referenced by either
 *     manifest's `model_requested.payload.segments`. For each id we
 *     attribute the parent event's `included_tokens` to that segment
 *     (proportional split when multiple segments are bundled into one
 *     request — keeps the math stable when a single segment is removed).
 *   - Cache-hit attribution: take the request's `cacheable_tokens` and
 *     report `hit` iff the request's cacheable tokens equal the
 *     included tokens; otherwise `miss` or `write` based on whichever
 *     event is present. (The mock-server exposes cache state through
 *     `model_completed.usage.cached_read_tokens`.)
 *   - Jaccard similarity on the segment_id sets: 1.0 == identical,
 *     0.0 == disjoint. Used by eval-runner to flag "removed too much"
 *     regressions in counterfactual replay tests.
 */

import { canonicalize } from "../../common/src/canonical_json.js";
import type {
  Event,
  Manifest,
  ModelCompletedEvent,
  ModelRequestedEvent,
  Usage,
} from "../../schema/src/types.js";
import type {
  ReplayComparison,
  SegmentDiff,
} from "./types.js";

/**
 * Compare two manifests and return the per-segment + aggregate diff.
 *
 * Both manifests must satisfy `flowprobe.manifest/v1` schema; the
 * comparator does not re-validate them — callers (replayer, CLI) are
 * responsible for that.
 */
export function compareManifests(
  original: Manifest,
  replay: Manifest,
): ReplayComparison {
  const originalByReq = indexByRequest(original.events);
  const replayByReq = indexByRequest(replay.events);

  const originalIds = collectSegmentIds(original.events);
  const replayIds = collectSegmentIds(replay.events);

  const allIds = new Set<string>([...originalIds, ...replayIds]);
  const segments: SegmentDiff[] = [];
  const removed_segment_ids: string[] = [];
  const added_segment_ids: string[] = [];

  for (const id of allIds) {
    const origReq = findFirstRequest(originalByReq, id);
    const newReq = findFirstRequest(replayByReq, id);
    const replacedOps = collectReplaceOps(replay);
    const redactedOps = collectRedactOps(replay);
    const op: SegmentDiff["op"] = !origReq
      ? "added"
      : !newReq
        ? "removed"
        : redactedOps?.has(id)
          ? "redacted"
          : replacedOps?.has(id)
            ? "replaced"
            : "unchanged";
    if (op === "removed") removed_segment_ids.push(id);
    if (op === "added") added_segment_ids.push(id);

    const origTokens = origReq ? attributeTokens(origReq, id) : 0;
    const newTokens = newReq ? attributeTokens(newReq, id) : 0;
    const origHit = origReq ? deriveCacheHit(origReq, original.events) : null;
    const newHit = newReq ? deriveCacheHit(newReq, replay.events) : null;
    const origCost = origReq ? deriveCostUsd(origReq, original.events) : 0;
    const newCost = newReq ? deriveCostUsd(newReq, replay.events) : 0;

    segments.push({
      segment_id: id,
      op,
      original_tokens: origReq ? origTokens : null,
      new_tokens: newReq ? newTokens : null,
      delta_tokens: origTokens - newTokens,
      original_cache_hit: origHit,
      new_cache_hit: newHit,
      original_cost_usd: origCost,
      new_cost_usd: newCost,
      delta_cost_usd: origCost - newCost,
      provenance_uri: origReq ? origReq.payload.otel_attrs?.["provenance.uri"] as string ?? null : null,
      source: origReq ? origReq.payload.otel_attrs?.["source"] as string ?? null : null,
    });
  }

  // Stable ordering: by op (added last), then by segment_id lexicographic.
  segments.sort((a, b) => {
    if (a.op !== b.op) {
      const order: Record<SegmentDiff["op"], number> = {
        unchanged: 0,
        removed: 1,
        replaced: 2,
        redacted: 2,
        added: 3,
      };
      return order[a.op] - order[b.op];
    }
    return (a.segment_id ?? "").localeCompare(b.segment_id ?? "");
  });

  const origUsage = aggregateUsage(original.events);
  const newUsage = aggregateUsage(replay.events);
  const origLat = aggregateLatency(original.events);
  const newLat = aggregateLatency(replay.events);

  const jaccard = jaccardSimilarity(originalIds, replayIds);

  return {
    segments,
    removed_segment_ids,
    added_segment_ids,
    segment_jaccard: jaccard,
    total_input_tokens_original: origUsage.input_tokens,
    total_input_tokens_new: newUsage.input_tokens,
    total_output_tokens_original: origUsage.output_tokens,
    total_output_tokens_new: newUsage.output_tokens,
    total_cost_usd_original: origUsage.cost_usd,
    total_cost_usd_new: newUsage.cost_usd,
    delta_cost_usd: origUsage.cost_usd - newUsage.cost_usd,
    latency_p50_ms_original: origLat.p50,
    latency_p50_ms_new: newLat.p50,
    latency_p95_ms_original: origLat.p95,
    latency_p95_ms_new: newLat.p95,
    model_calls_original: originalByReq.size,
    model_calls_new: replayByReq.size,
  };
}

/* -------------------------- Helpers -------------------------- */

function indexByRequest(events: readonly Event[]): Map<string, ModelRequestedEvent> {
  const out = new Map<string, ModelRequestedEvent>();
  for (const ev of events) {
    if (ev.type === "model_requested") {
      if (!out.has(ev.payload.request_id)) {
        out.set(ev.payload.request_id, ev);
      }
    }
  }
  return out;
}

function collectSegmentIds(events: readonly Event[]): Set<string> {
  const out = new Set<string>();
  for (const ev of events) {
    if (ev.type === "model_requested") {
      for (const id of ev.payload.segments) out.add(id);
    }
    if (ev.type === "context_discovered") {
      for (const id of ev.payload.segment_ids) out.add(id);
    }
    if (ev.type === "context_transformed") {
      out.add(ev.payload.segment_id);
    }
  }
  return out;
}

function findFirstRequest(
  byReq: Map<string, ModelRequestedEvent>,
  segmentId: string,
): ModelRequestedEvent | undefined {
  for (const req of byReq.values()) {
    if (req.payload.segments.includes(segmentId)) return req;
  }
  return undefined;
}

function attributeTokens(
  req: ModelRequestedEvent,
  segmentId: string,
): number {
  const segCount = req.payload.segments.length || 1;
  // Round to integer; the comparator reports tokens as integers.
  return Math.max(0, Math.round(req.payload.included_tokens / segCount));
}

function deriveCacheHit(
  req: ModelRequestedEvent,
  events: readonly Event[],
): SegmentDiff["original_cache_hit"] {
  const completion = findCompletion(req.payload.request_id, events);
  if (!completion) return "unknown";
  const usage = completion.payload.usage as {
    cached_read_tokens?: number;
  };
  const cachedRead = usage.cached_read_tokens ?? 0;
  if (cachedRead === 0) return "miss";
  if (cachedRead >= req.payload.cacheable_tokens) return "hit";
  return "write";
}

function deriveCostUsd(
  req: ModelRequestedEvent,
  events: readonly Event[],
): number {
  const completion = findCompletion(req.payload.request_id, events);
  if (!completion) return req.payload.estimated_cost_usd ?? 0;
  return completion.payload.cost_usd ?? req.payload.estimated_cost_usd ?? 0;
}

function findCompletion(
  requestId: string,
  events: readonly Event[],
): ModelCompletedEvent | undefined {
  for (const ev of events) {
    if (ev.type === "model_completed" && ev.payload.request_id === requestId) {
      return ev;
    }
  }
  return undefined;
}

function aggregateUsage(events: readonly Event[]): {
  input_tokens: number;
  output_tokens: number;
  cost_usd: number;
} {
  let input = 0;
  let output = 0;
  let cost = 0;
  for (const ev of events) {
    if (ev.type === "model_completed") {
      input += ev.payload.usage.input_tokens;
      output += ev.payload.usage.output_tokens;
      cost += ev.payload.cost_usd ?? 0;
    }
  }
  return { input_tokens: input, output_tokens: output, cost_usd: cost };
}

function aggregateLatency(events: readonly Event[]): {
  p50: number;
  p95: number;
} {
  const samples: number[] = [];
  for (const ev of events) {
    if (ev.type === "model_completed") {
      samples.push(ev.payload.latency_ms);
    }
  }
  if (samples.length === 0) return { p50: 0, p95: 0 };
  samples.sort((a, b) => a - b);
  return {
    p50: percentile(samples, 0.5),
    p95: percentile(samples, 0.95),
  };
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  if (sorted.length === 1) return sorted[0]!;
  // Nearest-rank percentile: ceil(p * n) - 1, clamped to the last index.
  // For [100, 170] with p=0.5: ceil(1) - 1 = 0 → 100. With p=0.95:
  // ceil(1.9) - 1 = 1 → 170. Linear interpolation is overkill for the
  // tiny samples (≤ 2 completions per replay) we see in practice.
  const idx = Math.min(
    sorted.length - 1,
    Math.max(0, Math.ceil(p * sorted.length) - 1),
  );
  return sorted[idx]!;
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 1;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  const union = a.size + b.size - inter;
  if (union === 0) return 1;
  return inter / union;
}

/**
 * Best-effort: detect which segment_ids were transformed by re_encode
 * or redacted. Reads `environment.transformed_segment_ids` set by
 * `segment_ops`. The comparator treats every transformed id as a
 * "replaced" row; we cannot distinguish replace-vs-redact from the
 * counterfactual metadata alone (the policy lives on the transform
 * event, not in the environment).
 */
function collectReplaceOps(m: Manifest): Set<string> | null {
  return readIdSet(m, "transformed_segment_ids");
}

function collectRedactOps(m: Manifest): Set<string> | null {
  return readIdSet(m, "redacted_segment_ids");
}

function readIdSet(m: Manifest, key: string): Set<string> | null {
  const env = m.environment;
  if (!env) return null;
  const ids = env[key];
  if (!Array.isArray(ids)) return null;
  return new Set(ids as string[]);
}

/**
 * Cheap JSON helper used by tests to canonicalize a comparison before
 * snapshotting. Public so eval-runner can reuse it.
 */
export function canonicalizeComparison(c: ReplayComparison): string {
  return canonicalize(c);
}

/* -------------------------- Re-exports -------------------------- */

export type { ReplayComparison, SegmentDiff };
