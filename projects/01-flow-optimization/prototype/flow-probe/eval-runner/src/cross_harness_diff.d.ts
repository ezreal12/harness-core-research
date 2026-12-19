import type { Manifest } from "../../schema/src/types.ts";
import { type CrossHarnessDiff } from "./types.ts";
export interface HarnessInput {
    harness: string;
    manifest: Manifest;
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
export declare function diffManifests(inputs: HarnessInput[]): CrossHarnessDiff;
//# sourceMappingURL=cross_harness_diff.d.ts.map