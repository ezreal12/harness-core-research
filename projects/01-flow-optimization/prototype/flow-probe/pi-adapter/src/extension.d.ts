import type { PiAgentContext, PiAgentMessage, PiExtensionHooks, PiToolCall, PiToolResult } from "./pi_types.js";
import type { PiiPolicy } from "../../schema/src/types.js";
export interface FlowProbeExtensionRecipe {
    readonly name?: string;
    readonly commit?: string;
    readonly source?: string;
}
export interface FlowProbeExtensionOptions {
    readonly runsDir: string;
    readonly sessionId?: string;
    readonly harnessVersion?: string;
    readonly recipe?: FlowProbeExtensionRecipe;
    readonly taskId?: string;
    readonly userInput?: string;
    readonly flowProbeVersion?: string;
    /** Optional callback invoked after each hook with the JSONL path. Useful
     *  for tests that need to wait until a write is durable. */
    readonly onWrite?: (path: string) => void | Promise<void>;
}
export declare class FlowProbeExtension implements PiExtensionHooks {
    readonly name: "flowprobe";
    private readonly opts;
    private state;
    constructor(opts: FlowProbeExtensionOptions);
    /** Absolute path of the JSONL file this extension writes to. Only valid
     *  once `onSessionStart` has been called (a ManifestWriter exists). */
    jsonlPath(): string | null;
    /** Active session id (the one baked into the writer + every event_id). */
    sessionId(): string;
    private ensureState;
    onSessionStart(ctx: PiAgentContext): Promise<void>;
    before_provider_request(payload: unknown, ctx: PiAgentContext): unknown;
    before_provider_request_async(payload: unknown, ctx: PiAgentContext): Promise<unknown>;
    before_provider_headers(headers: Record<string, string>, _ctx: PiAgentContext): Record<string, string>;
    onContextChange(messages: readonly PiAgentMessage[], ctx: PiAgentContext): Promise<readonly PiAgentMessage[]>;
    onToolCall(call: PiToolCall, ctx: PiAgentContext): PiToolCall;
    onToolCall_async(call: PiToolCall, ctx: PiAgentContext): Promise<PiToolCall>;
    onToolResult(result: PiToolResult, ctx: PiAgentContext): PiToolResult;
    onToolResult_async(result: PiToolResult, ctx: PiAgentContext): Promise<PiToolResult>;
    onSessionEnd(ctx: PiAgentContext): Promise<void>;
    /** Fires when a Pi message begins streaming. The 14-event schema has no
     *  dedicated streaming-start event; we treat the call as a no-op and rely
     *  on `before_provider_request` for `model_requested`. */
    onMessageStart(_message: unknown, _ctx: PiAgentContext): void;
    /** Fires during assistant-message streaming. The 14-event schema has no
     *  streaming-update event type, so the default implementation is a no-op.
     *  Subclasses may override to capture token-level signals. */
    onMessageUpdate(_message: unknown, _update: unknown, _ctx: PiAgentContext): void;
    /** Fires when an assistant message finishes streaming. We map it to
     *  `model_completed`. For non-assistant messages (user / toolResult) the
     *  default implementation is a no-op since the schema's `model_completed`
     *  requires an LLM response payload. */
    onMessageEnd(message: unknown, ctx: PiAgentContext): Promise<void>;
    /** Fires after Pi receives the provider HTTP response. Payload is
      *  `{status, headers}` only — no response body. Default implementation is
      *  a no-op because `onMessageEnd` already emits `model_completed` with the
      *  full response payload. Subclasses may override to capture HTTP-layer
      *  status codes / headers for observability. */
    onAfterProviderResponse(_status: number, _headers: Record<string, string>, _ctx: PiAgentContext): void;
}
/** Convenience factory that pulls `runsDir` from `FLOWPROBE_RUNS_DIR`
 *  via `common/env.getEnv()`. Throws if the env var is empty. */
export declare function createFlowProbeExtension(partial?: Omit<FlowProbeExtensionOptions, "runsDir"> & {
    runsDir?: string;
}): FlowProbeExtension;
export type { PiiPolicy };
//# sourceMappingURL=extension.d.ts.map