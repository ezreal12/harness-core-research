import type { ContextDiscoveredEvent, ContextSegment, ContextTransformedEvent, Event, Manifest, ModelCompletedEvent, ModelRequestedEvent, RunStartedEvent } from "../../schema/src/types.js";
export declare const SESSION_ID = "01HZX3R7K0Q3F4W2M8YJBDX5PE";
export declare const RECIPE_COMMIT = "a1f955e9f47fd3379b44f4aace65ab916c80519a";
export declare const SEGMENT_AGENTS_MD: ContextSegment;
export declare const SEGMENT_USER: ContextSegment;
export declare const SEGMENT_RETRIEVAL: ContextSegment;
export declare const SEGMENT_TOOL_SCHEMA: ContextSegment;
export declare function makeRunStartedEvent(turn?: number): RunStartedEvent;
export declare function makeContextDiscovered(source: ContextSegment["source"], segmentIds: string[], candidateTokens: number): ContextDiscoveredEvent;
export declare function makeContextTransformed(segmentId: string, beforeHash: `sha256:${string}`, afterHash: `sha256:${string}`, beforeTokens: number, afterTokens: number): ContextTransformedEvent;
export declare function makeModelRequested(opts: {
    requestId: string;
    segments: string[];
    includedTokens: number;
    ts_ns?: number;
}): ModelRequestedEvent;
export declare function makeModelCompleted(opts: {
    requestId: string;
    inputTokens: number;
    outputTokens: number;
    cachedReadTokens?: number;
    latencyMs?: number;
    costUsd?: number;
    ts_ns?: number;
}): ModelCompletedEvent;
export declare function makeFixtureManifest(events?: Event[]): Manifest;
export declare function defaultEvents(): Event[];
export declare function toJsonl(events: readonly Event[]): string;
//# sourceMappingURL=fixture.d.ts.map