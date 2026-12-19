/*
 * pi_types.ts — local minimal mirrors of Pi's runtime types.
 *
 * FlowProbe's pi-adapter is a read-only attach (DECISIONS_v1 D3): we do
 * NOT install `@earendil-works/pi-agent-core` or `@earendil-works/pi-coding-agent`
 * as runtime dependencies. The adapter is consumed by user code that already
 * has Pi installed; at the wiring boundary the user passes us a Pi `AgentContext`
 * and we treat it structurally against the shapes pinned in
 * `references/round-1/02-pi-recon.md` at commit `a1f955e9f47fd3379b44f4aace65ab916c80519a`.
 *
 * These types are intentionally permissive (lots of `?` and `unknown`) — the
 * Pi side has more fields than we care about, and `transformContext` /
 * `convertToLlm` may surface custom message kinds (bashExecution, branchSummary,
 * compactionSummary) that we only need to hash, not inspect. The fields
 * documented in `pi-recon.md` §2–§5 are the ones we actually read.
 */

import type { JsonValue } from "../../common/src/canonical_json.js";

// ---------------------------------------------------------------------------
// Model / tools
// ---------------------------------------------------------------------------

export interface PiModel {
  readonly id: string;
  readonly name?: string;
  readonly provider?: string;
  readonly contextWindow?: number;
  readonly maxTokens?: number;
}

export interface PiAgentTool<TParameters = unknown> {
  readonly name: string;
  readonly label?: string;
  readonly description?: string;
  readonly parameters: TParameters;
}

// ---------------------------------------------------------------------------
// Content blocks (Pi's per-message content model)
// ---------------------------------------------------------------------------

export interface PiTextBlock {
  readonly type: "text";
  readonly text: string;
}

export interface PiThinkingBlock {
  readonly type: "thinking";
  readonly thinking: string;
}

export interface PiImageBlock {
  readonly type: "image";
  readonly data: string;
  readonly mimeType?: string;
}

export interface PiToolUseBlock {
  readonly type: "tool_use";
  readonly id: string;
  readonly name: string;
  readonly input: JsonValue;
}

export interface PiToolResultBlock {
  readonly type: "tool_result";
  readonly toolUseId: string;
  readonly content: string | PiContentBlock[];
  readonly isError?: boolean;
}

export type PiContentBlock =
  | PiTextBlock
  | PiThinkingBlock
  | PiImageBlock
  | PiToolUseBlock
  | PiToolResultBlock;

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

export interface PiUserMessage {
  readonly role: "user";
  readonly content: string | PiContentBlock[];
  readonly timestamp?: string;
}

export interface PiAssistantMessage {
  readonly role: "assistant";
  readonly content: PiContentBlock[];
  readonly model?: string;
  readonly stopReason?: string;
  readonly usage?: PiUsage;
  readonly timestamp?: string;
}

export interface PiToolResultMessage {
  readonly role: "toolResult";
  readonly toolCallId: string;
  readonly toolName: string;
  readonly content: string | PiContentBlock[];
  readonly isError?: boolean;
  readonly timestamp?: string;
}

/**
 * `transformContext` may also surface Pi's custom message kinds
 * (`bashExecution`, `branchSummary`, `compactionSummary`, `custom`). They
 * are handled opaquely — we treat their JSON as an opaque blob for hashing.
 */
export interface PiCustomMessage {
  readonly role: "custom" | "bashExecution" | "branchSummary" | "compactionSummary";
  readonly content: JsonValue;
  readonly timestamp?: string;
  readonly [extra: string]: unknown;
}

export type PiAgentMessage =
  | PiUserMessage
  | PiAssistantMessage
  | PiToolResultMessage
  | PiCustomMessage;

export interface PiUsage {
  readonly input?: number;
  readonly output?: number;
  readonly cacheRead?: number;
  readonly cacheWrite?: number;
  readonly reasoning?: number;
  readonly totalTokens?: number;
}

// ---------------------------------------------------------------------------
// System prompt options (forwarded into before_agent_start per pi-recon §4)
// ---------------------------------------------------------------------------

export interface PiContextFile {
  readonly path: string;
  readonly content: string;
  readonly trust?: "trusted" | "untrusted";
}

export interface PiSkill {
  readonly name: string;
  readonly description?: string;
  readonly content: string;
}

export interface PiSystemPromptOptions {
  readonly customPrompt?: string;
  readonly appendSystemPrompt?: string;
  readonly contextFiles?: readonly PiContextFile[];
  readonly skills?: readonly PiSkill[];
  readonly selectedTools?: readonly string[];
  readonly cwd?: string;
  readonly promptGuidelines?: readonly string[];
}

// ---------------------------------------------------------------------------
// Provider payload (the `unknown` that flows through before_provider_request)
// ---------------------------------------------------------------------------

export interface PiProviderRequestPayload {
  readonly model?: string;
  readonly messages?: readonly { role: string; content: JsonValue }[];
  readonly system?: string | readonly { type: string; text?: string }[];
  readonly tools?: readonly { name: string; description?: string }[];
  readonly [extra: string]: unknown;
}

export interface PiProviderResponse {
  readonly id?: string;
  readonly model?: string;
  readonly stopReason?: string;
  readonly usage?: PiUsage;
  readonly content?: PiContentBlock[];
  readonly [extra: string]: unknown;
}

// ---------------------------------------------------------------------------
// Agent context (the single object Pi hands us for every hook)
// ---------------------------------------------------------------------------

export interface PiAgentContext {
  readonly messages?: readonly PiAgentMessage[];
  readonly systemPrompt?: string;
  readonly tools?: readonly PiAgentTool[];
  readonly model?: PiModel;
  readonly cwd?: string;
  readonly agentDir?: string;
  readonly sessionId?: string;
  readonly systemPromptOptions?: PiSystemPromptOptions;
  readonly availableSkills?: readonly PiSkill[];
  readonly availablePromptTemplates?: readonly { name: string; content: string }[];
}

// ---------------------------------------------------------------------------
// Tool call / tool result (consumed by onToolCall / onToolResult)
// ---------------------------------------------------------------------------

export interface PiToolCall {
  readonly toolCallId: string;
  readonly toolName: string;
  readonly input: JsonValue;
  readonly parentRequestId?: string;
}

export interface PiToolResult {
  readonly toolCallId: string;
  readonly toolName: string;
  readonly content: string | PiContentBlock[];
  readonly details?: JsonValue;
  readonly isError?: boolean;
  readonly usage?: PiUsage;
  readonly latencyMs?: number;
}

// ---------------------------------------------------------------------------
// The hook surface our extension implements (pass-through contract).
// Mirrors the names listed in the task; signature comments document what
// Pi passes to each hook per pi-recon §8.
// ---------------------------------------------------------------------------

export interface PiExtensionHookContext {
  readonly agentContext: PiAgentContext;
  readonly [extra: string]: unknown;
}

export interface PiExtensionHooks {
  readonly name: string;
  // fired when an AgentSession is created / resumed. See pi-recon §8 H2.
  onSessionStart?(ctx: PiAgentContext): Promise<void> | void;
  // fired before the serialised wire payload is sent. See pi-recon §8 H5.
  before_provider_request?(
    payload: unknown,
    ctx: PiAgentContext,
  ): Promise<unknown> | unknown;
  // fired before provider headers are applied. See pi-recon §8 H5.
  before_provider_headers?(
    headers: Record<string, string>,
    ctx: PiAgentContext,
  ): Promise<Record<string, string>> | Record<string, string>;
  // fired around transformContext / convertToLlm. See pi-recon §8 H3 / H4.
  onContextChange?(
    messages: readonly PiAgentMessage[],
    ctx: PiAgentContext,
  ): Promise<readonly PiAgentMessage[]> | readonly PiAgentMessage[];
  // fired when a tool call is decided. See pi-recon §8 H9.
  onToolCall?(call: PiToolCall, ctx: PiAgentContext): Promise<PiToolCall> | PiToolCall;
  // fired when a tool result is received. See pi-recon §8 H10.
  onToolResult?(
    result: PiToolResult,
    ctx: PiAgentContext,
  ): Promise<PiToolResult> | PiToolResult;
  // fired when an AgentSession ends. See pi-recon §8 H15.
  onSessionEnd?(ctx: PiAgentContext): Promise<void> | void;
  // fired when a message (user / assistant / toolResult) starts streaming.
  // Closes D2 gap. The payload is Pi's AgentMessage (mirrored as `unknown`).
  onMessageStart?(message: unknown, ctx: PiAgentContext): Promise<void> | void;
  // fired during assistant-message streaming with token-by-token updates.
  // The 14-event schema has no streaming-update event type, so the default
  // implementation is a no-op; the hook exists so callers can attach their own.
  onMessageUpdate?(
    message: unknown,
    update: unknown,
    ctx: PiAgentContext,
  ): Promise<void> | void;
  // fired when a message finishes streaming. Maps to `model_completed`
  // when the message is an assistant turn.
  onMessageEnd?(message: unknown, ctx: PiAgentContext): Promise<void> | void;
  // fired after a provider response is received (HTTP layer). Carries
  // `{status, headers
}` only — no body. Default implementation no-ops; the
  // hook exists so callers can attach their own response-status observers.
  onAfterProviderResponse?(
    status: number,
    headers: Record<string, string>,
    ctx: PiAgentContext,
  ): Promise<void> | void;
}
