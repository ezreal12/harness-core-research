import type { Manifest } from "../../schema/src/types.js";
import type { ReplayComparison, SegmentDiff } from "./types.js";
/**
 * Compare two manifests and return the per-segment + aggregate diff.
 *
 * Both manifests must satisfy `flowprobe.manifest/v1` schema; the
 * comparator does not re-validate them — callers (replayer, CLI) are
 * responsible for that.
 */
export declare function compareManifests(original: Manifest, replay: Manifest): ReplayComparison;
/**
 * Cheap JSON helper used by tests to canonicalize a comparison before
 * snapshotting. Public so eval-runner can reuse it.
 */
export declare function canonicalizeComparison(c: ReplayComparison): string;
export type { ReplayComparison, SegmentDiff };
//# sourceMappingURL=comparator.d.ts.map