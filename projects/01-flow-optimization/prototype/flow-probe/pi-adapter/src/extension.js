/*
 * extension.ts — FlowProbeExtension implements Pi's ExtensionRunner hook
 * surface (pi_types.ts::PiExtensionHooks) and emits the 14-event format
 * to a JSONL sink.
 *
 * Read-only attach (DECISIONS_v1 D3, references/round-1/02-pi-recon.md §8):
 * every hook handler returns the original input unchanged. The extension
 * observes context composition, provider payloads, and tool calls; it
 * never mutates Pi state.
 *
 * Wiring:
 *
 *   import { FlowProbeExtension } from "flow-probe-pi-adapter";
 *   const ext = new FlowProbeExtension({
 *     runsDir: process.env.FLOWPROBE_RUNS_DIR!,
 *     sessionId: "01HZX…",            // optional; auto-generated ULID if absent
 *     harnessVersion: "0.42.1",
 *     recipe: {
 *       name: "pi-coding-agent",
 *       commit: "a1f955e9f47fd3379b44f4aace65ab916c80519a",
 *       source: "https://github.com/earendil-works/pi/tree/a1f955e9…",
 *     },
 *   });
 *   agent.use(ext);
 */
import { ManifestWriter } from "../../common/src/manifest_writer.js";
import { ulid } from "../../common/src/hash.js";
import { mapAgentContextToSegments } from "./context_mapper.js";
import { PiEventEmitter, } from "./event_emitter.js";
const PI_RECIPE_NAME = "pi-coding-agent";
const PI_RECIPE_COMMIT = "a1f955e9f47fd3379b44f4aace65ab916c80519a";
const PI_RECIPE_SOURCE = "https://github.com/earendil-works/pi/tree/a1f955e9f47fd3379b44f4aace65ab916c80519a";
const FLOWPROBE_VERSION = "0.1.0";
export class FlowProbeExtension {
    name = "flowprobe";
    opts;
    state = null;
    constructor(opts) {
        if (!opts.runsDir || typeof opts.runsDir !== "string") {
            throw new Error("FlowProbeExtension: `runsDir` is required");
        }
        this.opts = {
            ...opts,
            runsDir: opts.runsDir,
        };
    }
    /** Absolute path of the JSONL file this extension writes to. Only valid
     *  once `onSessionStart` has been called (a ManifestWriter exists). */
    jsonlPath() {
        return this.state ? this.state.writer.path() : null;
    }
    /** Active session id (the one baked into the writer + every event_id). */
    sessionId() {
        return this.state?.emitter.getSessionId() ?? this.opts.sessionId ?? "";
    }
    ensureState(ctx) {
        if (this.state)
            return this.state;
        const sessionId = this.opts.sessionId ?? ctx.sessionId ?? ulid();
        const writer = new ManifestWriter({
            runsDir: this.opts.runsDir,
            harness: "pi",
            sessionId,
        });
        const emitter = new PiEventEmitter({
            writer,
            sessionId,
            harnessVersion: this.opts.harnessVersion ?? "0.42.1",
            recipeName: this.opts.recipe?.name ?? PI_RECIPE_NAME,
            recipeCommit: this.opts.recipe?.commit ?? PI_RECIPE_COMMIT,
            recipeSource: this.opts.recipe?.source ?? PI_RECIPE_SOURCE,
            flowProbeVersion: this.opts.flowProbeVersion ?? FLOWPROBE_VERSION,
        });
        this.state = {
            writer,
            emitter,
            segments: [],
            requestIdByTurn: new Map(),
            pendingToolCalls: new Map(),
            lastModelRequestedAtNs: null,
            totalUsage: {
                inputTokens: 0,
                outputTokens: 0,
                cachedReadTokens: 0,
                cachedWriteTokens: 0,
                reasoningTokens: 0,
                toolCalls: 0,
                subAgentCalls: 0,
            },
            totalCostUsd: 0,
            finished: false,
        };
        void this.opts.onWrite?.(writer.path());
        return this.state;
    }
    async onSessionStart(ctx) {
        const state = this.ensureState(ctx);
        if (state.finished) {
            // Defensive: a resumed session should not re-emit run_started.
            return;
        }
        const userInput = this.opts.userInput ??
            extractUserInputText(ctx.messages) ??
            "";
        const input = {
            taskId: this.opts.taskId ?? `task-${state.emitter.getSessionId().slice(-6)}`,
            userInput,
            environment: ctx.model
                ? { model: ctx.model.id, provider: ctx.model.provider }
                : undefined,
            harnessConfig: ctx.model
                ? {
                    maxTokens: ctx.model.maxTokens,
                }
                : undefined,
        };
        await state.emitter.emitRunStarted(input, ctx);
    }
    before_provider_request(payload, ctx) {
        // Synchronous-friendly but we need to await inside. Pi's runner
        // accepts Promise return values from extension hooks (per the JSDoc
        // at `packages/coding-agent/src/core/extensions/types.ts`), so we
        // fire-and-forget the await via .then() — but tests need determinism,
        // so we expose both an async variant and a sync one. The sync path
        // schedules the emit on the next microtask and returns the payload
        // immediately (pass-through semantics preserved).
        const state = this.ensureState(ctx);
        const segments = state.segments.length > 0
            ? state.segments
            : mapAgentContextToSegments(ctx);
        void state.emitter
            .emitModelRequested(payload, ctx, segments)
            .then((ev) => {
            state.requestIdByTurn.set(1, ev.payload.request_id);
            state.lastModelRequestedAtNs = state.emitter.nextTsNs();
            return this.opts.onWrite?.(state.writer.path());
        })
            .catch((err) => {
            // Swallow emission errors; we must never let the adapter fault
            // the host agent. Surface in stdout for debugging only.
            // eslint-disable-next-line no-console
            console.error("[flowprobe] emitModelRequested failed:", err);
        });
        return payload;
    }
    async before_provider_request_async(payload, ctx) {
        const state = this.ensureState(ctx);
        const segments = state.segments.length > 0
            ? state.segments
            : mapAgentContextToSegments(ctx);
        const ev = await state.emitter.emitModelRequested(payload, ctx, segments);
        state.requestIdByTurn.set(1, ev.payload.request_id);
        state.lastModelRequestedAtNs = state.emitter.nextTsNs();
        return payload;
    }
    before_provider_headers(headers, _ctx) {
        // Per task spec: read-only pass-through. We do NOT observe headers
        // here (the wire payload in `before_provider_request` already
        // captures the relevant signal without exposing auth tokens).
        return headers;
    }
    async onContextChange(messages, ctx) {
        const state = this.ensureState(ctx);
        // Refresh the cached segment list — Pi mutates the system prompt and
        // AGENTS.md content across turns (tool activations trigger a rebuild,
        // per pi-recon §5.1). The mapper is pure, so calling it again on every
        // hook gives us the latest provenance + hashes.
        const segments = mapAgentContextToSegments(ctx);
        state.segments = segments;
        await state.emitter.emitContextDiscovered(segments);
        // Read-only: return messages unchanged.
        return messages;
    }
    onToolCall(call, ctx) {
        const state = this.ensureState(ctx);
        const parentRequestId = state.requestIdByTurn.get(1) ?? `req-${Date.now().toString(16)}`;
        const ts = state.emitter.nextTsNs();
        state.pendingToolCalls.set(call.toolCallId, {
            toolName: call.toolName,
            startedAtNs: ts,
        });
        void state.emitter
            .emitToolPlanned(call, parentRequestId)
            .then(() => this.opts.onWrite?.(state.writer.path()))
            .catch((err) => {
            // eslint-disable-next-line no-console
            console.error("[flowprobe] emitToolPlanned failed:", err);
        });
        state.totalUsage.toolCalls += 1;
        return call;
    }
    async onToolCall_async(call, ctx) {
        const state = this.ensureState(ctx);
        const parentRequestId = state.requestIdByTurn.get(1) ?? `req-${Date.now().toString(16)}`;
        await state.emitter.emitToolPlanned(call, parentRequestId);
        state.pendingToolCalls.set(call.toolCallId, {
            toolName: call.toolName,
            startedAtNs: state.emitter.nextTsNs(),
        });
        state.totalUsage.toolCalls += 1;
        return call;
    }
    onToolResult(result, ctx) {
        const state = this.ensureState(ctx);
        const pending = state.pendingToolCalls.get(result.toolCallId);
        const latencyMs = pending
            ? Number(state.emitter.nextTsNs() - pending.startedAtNs) / 1_000_000
            : 0;
        void state.emitter
            .emitToolCompleted({
            ...result,
            latencyMs: result.latencyMs ?? latencyMs,
        })
            .then(() => this.opts.onWrite?.(state.writer.path()))
            .catch((err) => {
            // eslint-disable-next-line no-console
            console.error("[flowprobe] emitToolCompleted failed:", err);
        });
        state.pendingToolCalls.delete(result.toolCallId);
        return result;
    }
    async onToolResult_async(result, ctx) {
        const state = this.ensureState(ctx);
        const pending = state.pendingToolCalls.get(result.toolCallId);
        const latencyMs = pending
            ? Number(state.emitter.nextTsNs() - pending.startedAtNs) / 1_000_000
            : 0;
        await state.emitter.emitToolCompleted({
            ...result,
            latencyMs: result.latencyMs ?? latencyMs,
        });
        state.pendingToolCalls.delete(result.toolCallId);
        return result;
    }
    async onSessionEnd(ctx) {
        const state = this.ensureState(ctx);
        if (state.finished)
            return;
        state.finished = true;
        const lastAssistant = [...(ctx.messages ?? [])]
            .reverse()
            .find((m) => m.role === "assistant");
        if (lastAssistant && lastAssistant.role === "assistant") {
            const u = lastAssistant.usage;
            if (u) {
                state.totalUsage.inputTokens += u.input ?? 0;
                state.totalUsage.outputTokens += u.output ?? 0;
                state.totalUsage.cachedReadTokens += u.cacheRead ?? 0;
                state.totalUsage.cachedWriteTokens += u.cacheWrite ?? 0;
                state.totalUsage.reasoningTokens += u.reasoning ?? 0;
            }
        }
        const summary = {
            status: "success",
            exitReason: "task_complete",
            totalUsage: state.totalUsage,
            totalCostUsd: state.totalCostUsd,
        };
        await state.emitter.emitRunFinished(summary);
        await state.writer.close();
    }
    // ---------------------------------------------------------------------
    // D2: streaming-message hooks (Pi fires message_start / message_update /
    // message_end / after_provider_response in addition to the 7 hooks above).
    // ---------------------------------------------------------------------
    /** Fires when a Pi message begins streaming. The 14-event schema has no
     *  dedicated streaming-start event; we treat the call as a no-op and rely
     *  on `before_provider_request` for `model_requested`. */
    onMessageStart(_message, _ctx) {
        /* no-op by default */
    }
    /** Fires during assistant-message streaming. The 14-event schema has no
     *  streaming-update event type, so the default implementation is a no-op.
     *  Subclasses may override to capture token-level signals. */
    onMessageUpdate(_message, _update, _ctx) {
        /* no-op by default */
    }
    /** Fires when an assistant message finishes streaming. We map it to
     *  `model_completed`. For non-assistant messages (user / toolResult) the
     *  default implementation is a no-op since the schema's `model_completed`
     *  requires an LLM response payload. */
    async onMessageEnd(message, ctx) {
        const state = this.ensureState(ctx);
        if (!isAssistantLikeMessage(message)) {
            return;
        }
        const requestId = currentRequestId(state);
        const response = extractAssistantResponse(message);
        const latencyMs = state.lastModelRequestedAtNs
            ? Number(state.emitter.nextTsNs() - state.lastModelRequestedAtNs) / 1_000_000
            : 0;
        await state.emitter.emitModelCompleted(response, requestId, latencyMs);
        state.totalUsage = mergeUsage(state.totalUsage, response.usage);
        state.lastModelRequestedAtNs = null;
    }
    /** Fires after Pi receives the provider HTTP response. Payload is
      *  `{status, headers}` only — no response body. Default implementation is
      *  a no-op because `onMessageEnd` already emits `model_completed` with the
      *  full response payload. Subclasses may override to capture HTTP-layer
      *  status codes / headers for observability. */
    onAfterProviderResponse(_status, _headers, _ctx) {
        /* no-op by default */
    }
}
function currentRequestId(state) {
    for (let t = state.requestIdByTurn.size; t >= 1; t--) {
        const id = state.requestIdByTurn.get(t);
        if (id)
            return id;
    }
    return `req-${Date.now().toString(16)}`;
}
function isAssistantLikeMessage(message) {
    if (!message || typeof message !== "object")
        return false;
    const role = message.role;
    return role === "assistant";
}
function extractAssistantResponse(message) {
    if (!message || typeof message !== "object")
        return {};
    const m = message;
    return {
        ...(typeof m.id === "string" ? { id: m.id } : {}),
        ...(typeof m.model === "string" ? { model: m.model } : {}),
        ...(typeof m.stopReason === "string" ? { stopReason: m.stopReason } : {}),
        ...(m.usage && typeof m.usage === "object"
            ? { usage: m.usage }
            : {}),
        ...(Array.isArray(m.content)
            ? { content: m.content }
            : {}),
    };
}
function mergeUsage(total, usage) {
    if (!usage)
        return total;
    return {
        ...total,
        inputTokens: total.inputTokens + (usage.input ?? 0),
        outputTokens: total.outputTokens + (usage.output ?? 0),
        cachedReadTokens: total.cachedReadTokens + (usage.cacheRead ?? 0),
        cachedWriteTokens: total.cachedWriteTokens + (usage.cacheWrite ?? 0),
        reasoningTokens: total.reasoningTokens + (usage.reasoning ?? 0),
    };
}
function extractUserInputText(messages) {
    if (!messages)
        return undefined;
    for (const m of messages) {
        if (m.role !== "user")
            continue;
        if (typeof m.content === "string")
            return m.content;
        const text = m.content
            .filter((b) => b.type === "text")
            .map((b) => (b.type === "text" ? b.text : ""))
            .join("\n");
        if (text.length > 0)
            return text;
    }
    return undefined;
}
/** Convenience factory that pulls `runsDir` from `FLOWPROBE_RUNS_DIR`
 *  via `common/env.getEnv()`. Throws if the env var is empty. */
export function createFlowProbeExtension(partial = {}) {
    const env = getEnv();
    const runsDir = partial.runsDir ?? env.RUNS_DIR;
    if (!runsDir) {
        throw new Error("createFlowProbeExtension: FLOWPROBE_RUNS_DIR is not set and no `runsDir` was provided");
    }
    return new FlowProbeExtension(partial.runsDir ? partial : { ...partial, runsDir });
}
//# sourceMappingURL=extension.js.map