/*
 * index.ts — barrel export for the FlowProbe replay engine.
 *
 * Public surface (stable, eval-runner + downstream consumers):
 *   - ManifestLoader            : read JSONL → validated Manifest
 *   - Replayer                  : orchestrator (apply ops + replay + diff)
 *   - removeSegment             : drop a segment + every event referencing it
 *   - replaceSegment            : swap segment content + emit context_transformed
 *   - addSegment                : append a brand-new segment + context_discovered
 *   - redactSegment             : local-only redaction shortcut
 *   - applyOps                  : batch redact/replace/add/remove in order
 *   - compareManifests          : produce a ReplayComparison
 *   - canonicalizeComparison    : canonical-JSON for snapshot tests
 *
 * Anything not re-exported here is considered package-internal.
 */

export {
  ManifestLoader,
  ManifestValidationError,
} from "./manifest_loader.js";
export type { ManifestLoaderOptions } from "./manifest_loader.js";

export {
  removeSegment,
  replaceSegment,
  addSegment,
  redactSegment,
  applyOps,
  updateProvenanceHash,
  tokensFor,
  segmentKey,
} from "./segment_ops.js";
export type { CounterfactualEnvironment } from "./segment_ops.js";

export { compareManifests, canonicalizeComparison } from "./comparator.js";

export { Replayer } from "./replayer.js";
export type { ReplayerConfig } from "./replayer.js";

export type {
  ReplayOptions,
  ReplayResult,
  ReplayComparison,
  SegmentDiff,
  AppliedOps,
  VariantLabel,
} from "./types.js";
