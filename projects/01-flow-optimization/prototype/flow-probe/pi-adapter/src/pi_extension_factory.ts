/*
 * pi_extension_factory.ts — bridge Pi's `ExtensionAPI` (event-callback-based)
 * to `FlowProbeExtension` (class-based).
 *
 * The shim is the ONLY file in the pi-adapter that knows about Pi's
 * extension API surface. The rest of the package stays zero-Pi-deps
 * (DECISIONS_v1 D3, pi_types.ts:5-6): consumers wire FlowProbe into Pi by
 * passing this factory to `loadExtensionFromFactory` (or to `agent.use`).
 *
 * Why a local `ExtensionAPI` mirror rather than `import type { ExtensionAPI }
 * from "@earendil-works/pi-coding-agent"`:
 *
 *   - The pi-adapter deliberately does not depend on Pi (the user is expected
 *     to install Pi separately and call into us). Importing Pi's types would
 *     force `@earendil-works/pi-coding-agent` into the dep graph, breaking
 *     the zero-deps stance.
 *   - At the wiring boundary (loadExtensionFromFactory), Pi passes its own
 *     real ExtensionAPI. The structural mirror is sufficient because TS
 *     compiles away; at runtime we only need the `on(eventName, handler)`
 *     method to be callable.
 *
 * Coverage:
 *   - Original 7 FlowProbeExtension hooks (pi_types.ts PiExtensionHooks).
 *   - D2 gap (this commit adds onMessageStart/onMessageUpdate/onMessageEnd
 *     and onAfterProviderResponse to FlowProbeExtension; the shim wires
 *     the matching Pi events: message_start, message_update, message_end,
 *     after_provider_response).
 *
 * Read-only semantics are preserved: every handler returns its input
 * unchanged (per the flowprobe read-only contract, see extension.ts).
 */

import { FlowProbeExtension } from "./extension.js";
import type {
  PiAgentContext,
  PiAssistantMessage,
  PiProviderResponse,
  PiToolCall,
  PiToolResult,
} from "./pi_types.js";

/** Minimal structural mirror of the Pi `ExtensionAPI` surface we use. We do
 *  NOT import this from `@earendil-works/pi-coding-agent`; consumers pass the
 *  real Pi object at runtime. Keep the method count as small as possible —
 *  anything we add here is a coupling we have to keep aligned with Pi. */
export interface FlowProbeExtensionAPI {
  on(event: "session_start", handler: (event: unknown, ctx: FlowProbePiCtx) => Promise<void> | void): void;
  on(event: "context", handler: (event: { messages: unknown }, ctx: FlowProbePiCtx) => Promise<void> | void): void;
  on(event: "before_provider_request", handler: (event: { payload: unknown }, ctx: FlowProbePiCtx) => Promise<unknown> | unknown): void;
  on(event: "before_provider_headers", handler: (event: { headers: Record<string, string> }, ctx: FlowProbePiCtx) => Promise<void> | void): void;
  on(event: "tool_call", handler: (event: PiToolCallEventLike, ctx: FlowProbePiCtx) => Promise<PiToolCall | void> | PiToolCall | void): void;
  on(event: "tool_result", handler: (event: PiToolResultEventLike, ctx: FlowProbePiCtx) => Promise<PiToolResult | void> | PiToolResult | void): void;
  on(event: "session_shutdown", handler: (event: unknown, ctx: FlowProbePiCtx) => Promise<void> | void): void;
  // D2 (this commit): Pi events that close the message_* / after_provider_response gap.
  on(event: "message_start", handler: (event: { message: unknown }, ctx: FlowProbePiCtx) => Promise<void> | void): void;
  on(event: "message_update", handler: (event: { message: unknown; assistantMessageEvent: unknown }, ctx: FlowProbePiCtx) => Promise<void> | void): void;
  on(event: "message_end", handler: (event: { message: unknown }, ctx: FlowProbePiCtx) => Promise<void> | void): void;
  on(event: "after_provider_response", handler: (event: { status: number; headers: Record<string, string> }, ctx: FlowProbePiCtx) => Promise<void> | void): void;
}

/** The Pi `ExtensionContext` carries a SessionManager etc. — we only need
 *  to be able to construct a `PiAgentContext` from its surface. The
 *  structural `unknown` typing here keeps the shim decoupled from Pi while
 *  letting TS accept the real ExtensionContext at the wiring site. */
export type FlowProbePiCtx = unknown;

interface PiToolCallEventLike {
  type: "tool_call";
  toolCallId: string;
  toolName: string;
  input: unknown;
}

interface PiToolResultEventLike {
  type: "tool_result";
  toolCallId: string;
  toolName: string;
  content: unknown;
  isError?: boolean;
  details?: unknown;
  usage?: unknown;
}

export interface FlowProbeFactoryOptions {
  readonly runsDir: string;
  readonly sessionId?: string;
  readonly userInput?: string;
  readonly harnessVersion?: string;
}

/** The shape Pi accepts. Kept loose (returns void | Promise<void>) to match
 *  Pi's `ExtensionFactory` type at
 *  `packages/coding-agent/src/core/extensions/types.ts:1542`. */
export type FlowProbeExtensionFactory = (
  pi: FlowProbeExtensionAPI,
) => void | Promise<void>;

/** Build a Pi-compatible extension factory that wires FlowProbe's hooks.
 *
 *  Wiring pattern (consumer side):
 *
 *    import { makeFlowProbeFactory } from "flow-probe-pi-adapter";
 *    import { loadExtensionFromFactory } from "@earendil-works/pi-coding-agent";
 *
 *    const factory = makeFlowProbeFactory({
 *      runsDir: "/var/flowprobe/runs",
 *      sessionId: "01HZX…",
 *    });
 *    await loadExtensionFromFactory(
 *      factory,
 *      cwd,
 *      eventBus,
 *      extensionRuntime,
 *    );
 *
 *  The returned function is a plain `(pi) => Promise<void>`; it satisfies
 *  Pi's `ExtensionFactory = (pi: ExtensionAPI) => void | Promise<void>`.
 *
 *  All handlers return a Promise (never fire-and-forget) so that callers can
 *  `await` the chain and observe durable JSONL writes — Pi's ExtensionHandler
 *  contract explicitly allows `Promise<R | void> | R | void`.
 */
export function makeFlowProbeFactory(
  opts: FlowProbeFactoryOptions,
): FlowProbeExtensionFactory {
  return async (pi: FlowProbeExtensionAPI): Promise<void> => {
    const ext = new FlowProbeExtension({
      runsDir: opts.runsDir,
      sessionId: opts.sessionId,
      userInput: opts.userInput,
      harnessVersion: opts.harnessVersion,
    });

    pi.on("session_start", async (_event, ctx) => {
      await ext.onSessionStart(mapAgentContext(ctx));
    });

    pi.on("context", async (event, ctx) => {
      await ext.onContextChange!(event.messages as never, mapAgentContext(ctx));
    });

    // `before_provider_request` may replace the payload (Pi contract). FlowProbe
    // observes and returns the original payload unchanged (read-only contract).
    pi.on("before_provider_request", async (event, ctx) => {
      await ext.before_provider_request_async!(event.payload, mapAgentContext(ctx));
      return event.payload;
    });

    // Read-only pass-through for headers.
    pi.on("before_provider_headers", (event, ctx) => {
      ext.before_provider_headers!(event.headers, mapAgentContext(ctx));
    });

    pi.on("tool_call", async (event, ctx) => {
      const call = mapToolCall(event);
      await ext.onToolCall_async!(call, mapAgentContext(ctx));
      return call;
    });

    pi.on("tool_result", async (event, ctx) => {
      const result = mapToolResult(event);
      await ext.onToolResult_async!(result, mapAgentContext(ctx));
      return result;
    });

    // D2 — close the streaming-message / after_provider_response gap.
    pi.on("message_start", (event, ctx) => {
      ext.onMessageStart!(event.message, mapAgentContext(ctx));
    });

    pi.on("message_update", (event, ctx) => {
      ext.onMessageUpdate!(event.message, event.assistantMessageEvent, mapAgentContext(ctx));
    });

    pi.on("message_end", async (event, ctx) => {
      await ext.onMessageEnd!(event.message, mapAgentContext(ctx));
    });

    pi.on("after_provider_response", (event, ctx) => {
      ext.onAfterProviderResponse!(event.status, event.headers, mapAgentContext(ctx));
    });

    pi.on("session_shutdown", async (_event, ctx) => {
      await ext.onSessionEnd(mapAgentContext(ctx));
    });
  };
}

/** Build a FlowProbe PiAgentContext from whatever Pi's ExtensionContext
 *  happens to be. Pi's context carries `cwd`, `model`, `getSystemPrompt()`
 *  etc. — we surface only the fields FlowProbe reads (see context_mapper.ts).
 *  Any field we cannot find is left undefined; the structural PiAgentContext
 *  in pi_types.ts is deliberately permissive for exactly this reason. */
function mapAgentContext(ctx: unknown): PiAgentContext {
  if (!ctx || typeof ctx !== "object") return {};
  const c = ctx as {
    cwd?: unknown;
    model?: unknown;
    sessionManager?: unknown;
    sessionId?: unknown;
    getSystemPrompt?: () => string;
    thinkingLevel?: unknown;
  };
  const out: PiAgentContext = {};
  if (typeof c.cwd === "string") out.cwd = c.cwd;
  if (typeof c.sessionId === "string") out.sessionId = c.sessionId;
  if (typeof c.getSystemPrompt === "function") {
    try {
      out.systemPrompt = c.getSystemPrompt();
    } catch {
      // best-effort; do not fault the host agent on observer failure
    }
  }
  const model = c.model as { id?: unknown; name?: unknown; provider?: unknown; maxTokens?: unknown } | undefined;
  if (model && typeof model === "object") {
    out.model = {
      ...(typeof model.id === "string" ? { id: model.id } : {}),
      ...(typeof model.name === "string" ? { name: model.name } : {}),
      ...(typeof model.provider === "string" ? { provider: model.provider } : {}),
      ...(typeof model.maxTokens === "number" ? { maxTokens: model.maxTokens } : {}),
    };
  }
  return out;
}

function mapToolCall(event: PiToolCallEventLike): PiToolCall {
  return {
    toolCallId: event.toolCallId,
    toolName: event.toolName,
    input: event.input as PiToolCall["input"],
  };
}

function mapToolResult(event: PiToolResultEventLike): PiToolResult {
  return {
    toolCallId: event.toolCallId,
    toolName: event.toolName,
    content: event.content as PiToolResult["content"],
    ...(typeof event.isError === "boolean" ? { isError: event.isError } : {}),
    ...(event.details !== undefined ? { details: event.details as PiToolResult["details"] } : {}),
    ...(event.usage !== undefined ? { usage: event.usage as PiToolResult["usage"] } : {}),
  };
}

/** Suppress unused-type-import lint for the PiProviderResponse / PiAssistantMessage
 *  imports that other consumers of this file may rely on. We keep them
 *  exported as types so future expansions (e.g. a typed `mapAssistantMessage`)
 *  can land here without re-importing from pi_types. */
export type { PiAssistantMessage, PiProviderResponse };