import { ManifestWriter } from "../../common/src/manifest_writer.js";
import type { ContextDiscoveredEvent, ContextSegment, ContextTransformedEvent, Event, ModelCompletedEvent, ModelRequestedEvent, RunFinishedEvent, RunStartedEvent, ToolCompletedEvent, ToolPlannedEvent } from "../../schema/src/types.js";
import type { PiAgentContext, PiProviderRequestPayload, PiProviderResponse, PiToolCall, PiToolResult } from "./pi_types.js";
export interface PiEventEmitterOptions {
    readonly writer: ManifestWriter;
    readonly sessionId: string;
    readonly harnessVersion: string;
    readonly recipeName: string;
    readonly recipeCommit: string;
    readonly recipeSource?: string;
    readonly flowProbeVersion?: string;
}
export interface RunStartedInput {
    readonly taskId: string;
    readonly userInput: string;
    readonly environment?: Record<string, unknown>;
    readonly harnessConfig?: {
        readonly maxTokens?: number;
        readonly temperature?: number;
        readonly reasoningEffort?: string;
        readonly [extra: string]: unknown;
    };
}
export interface RunFinishedInput {
    readonly status: "success" | "error" | "timeout" | "aborted";
    readonly exitReason: string;
    readonly summaryText?: string;
    readonly totalUsage: {
        readonly inputTokens: number;
        readonly outputTokens: number;
        readonly cachedReadTokens?: number;
        readonly cachedWriteTokens?: number;
        readonly reasoningTokens?: number;
        readonly toolCalls?: number;
        readonly subAgentCalls?: number;
    };
    readonly totalCostUsd?: number;
}
export interface ContextTransformedInput {
    readonly segmentId: string;
    readonly sourceBefore: ContextSegment["source"];
    readonly sourceAfter: ContextSegment["source"];
    readonly beforeContent: string;
    readonly afterContent: string;
    readonly reason: string;
    readonly kind?: ContextTransformedEvent["payload"]["applied_transforms"][number]["kind"];
}
export declare class PiEventEmitter {
    private readonly opts;
    private readonly writer;
    private monotonicPrevNs;
    private epochNs;
    private turnCounter;
    constructor(opts: PiEventEmitterOptions);
    /** Nanoseconds since epoch, strictly non-decreasing across calls. */
    nextTsNs(): bigint;
    private bumpTurn;
    private writeEvent;
    emitRunStarted(input: RunStartedInput, ctx: PiAgentContext): Promise<RunStartedEvent>;
    emitContextDiscovered(segments: readonly ContextSegment[], turn?: number): Promise<ContextDiscoveredEvent[]>;
    emitContextTransformed(input: ContextTransformedInput): Promise<ContextTransformedEvent>;
    emitModelRequested(payload: PiProviderRequestPayload | unknown, ctx: PiAgentContext, segments: readonly ContextSegment[]): Promise<ModelRequestedEvent>;
    emitModelCompleted(response: PiProviderResponse, requestId: string, latencyMs: number): Promise<ModelCompletedEvent>;
    emitToolPlanned(call: PiToolCall, parentRequestId: string): Promise<ToolPlannedEvent>;
    emitToolCompleted(result: PiToolResult): Promise<ToolCompletedEvent>;
    emitRunFinished(input: RunFinishedInput): Promise<RunFinishedEvent>;
    /** Append an event whose envelope was constructed elsewhere. Used by
     *  tests and by the extension for any 14-event type not covered by the
     *  explicit emit methods above (e.g. memory_written, action_committed). */
    emitRaw<E extends Event>(event: E): Promise<E>;
    getWriter(): ManifestWriter;
    getSessionId(): string;
}
//# sourceMappingURL=event_emitter.d.ts.map