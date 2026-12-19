import type { Event, EventType, Manifest } from "../../../schema/src/types.ts";
declare const VALID_SHA: string;
declare const PI_COMMIT = "a1f955e9f47fd3379b44f4aace65ab916c80519a";
/**
 * Build a Manifest with all 14 event types present.
 */
export declare function makeFullManifest(opts?: {
    harness?: Manifest["harness"];
}): Manifest;
/**
 * Build a Manifest containing only the 10 required events.
 * Used to verify "optional absent + unmarked" detection.
 */
export declare function makeMinimalManifest(opts?: {
    harness?: Manifest["harness"];
}): Manifest;
/**
 * Build a manifest containing only the events we name.
 */
export declare function makeManifestWith(events: Event[], opts?: {
    harness?: Manifest["harness"];
    absentEvents?: EventType[];
}): Manifest;
export { VALID_SHA, PI_COMMIT };
//# sourceMappingURL=_fixtures.d.ts.map