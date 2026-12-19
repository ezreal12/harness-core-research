import type { ContextSegment, Manifest, PiiPolicy, Provenance, TransformKind, Usage } from "../../schema/src/types.js";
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
export declare function removeSegment(manifest: Manifest, segmentId: string, variant?: string): Manifest;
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
export declare function replaceSegment(manifest: Manifest, segmentId: string, newContent: string, piiPolicy?: PiiPolicy, variant?: string): Manifest;
/**
 * Append a brand-new segment to the manifest. Emits a synthetic
 * `context_discovered` event referencing the new id.
 *
 * The caller is responsible for ensuring `segment.segment_id` does NOT
 * collide with any existing segment id; the function does NOT enforce
 * uniqueness but downstream consumers (replayer, comparator) will treat
 * the collision as duplicate counting.
 */
export declare function addSegment(manifest: Manifest, segment: ContextSegment, variant?: string): Manifest;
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
export declare function redactSegment(manifest: Manifest, segmentId: string, variant?: string): Manifest;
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
export declare function applyOps(manifest: Manifest, opts: AppliedOps, variant?: string): Manifest;
/**
 * Public helpers (used by replayer + comparator). These are kept here so
 * segment_ops remains the single place that knows how to touch a
 * ContextSegment.
 */
export declare function updateProvenanceHash(p: Provenance, content: string, prefix: string): Provenance;
export declare function tokensFor(content: string): number;
/**
 * Stable key used by comparator to attribute tokens to a segment across
 * original + replay. Hashes the canonical form so order-insensitive
 * callers still match the same segment on both sides.
 */
export declare function segmentKey(seg: ContextSegment | {
    segment_id: string;
}): string;
export type { AppliedOps, TransformKind, Usage };
//# sourceMappingURL=segment_ops.d.ts.map