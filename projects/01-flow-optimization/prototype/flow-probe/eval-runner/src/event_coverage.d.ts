import type { Manifest } from "../../schema/src/types.ts";
import { type CoverageResult } from "./types.ts";
/**
 * Tally required and optional event types present in `manifest.events`.
 * Optional events absent from `events[]` are split into `marked` (also
 * present in the envelope's `events_absent` list) and `unmarked`
 * (silent absence — flagged by the runner).
 */
export declare function checkEventCoverage(manifest: Manifest): CoverageResult;
//# sourceMappingURL=event_coverage.d.ts.map