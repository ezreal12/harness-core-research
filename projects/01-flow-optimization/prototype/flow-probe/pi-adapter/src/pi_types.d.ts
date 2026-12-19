import type { JsonValue } from "../../common/src/canonical_json.js";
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
export type PiContentBlock = PiTextBlock | PiThinkingBlock | PiImageBlock | PiToolUseBlock | PiToolResultBlock;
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
export type PiAgentMessage = PiUserMessage | PiAssistantMessage | PiToolResultMessage | PiCustomMessage;
export interface PiUsage {
    readonly input?: number;
    readonly output?: number;
    readonly cacheRead?: number;
    readonly cacheWrite?: number;
    readonly reasoning?: number;
    readonly totalTokens?: number;
}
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
export interface PiProviderRequestPayload {
    readonly model?: string;
    readonly messages?: readonly {
        role: string;
        content: JsonValue;
    }[];
    readonly system?: string | readonly {
        type: string;
        text?: string;
    }[];
    readonly tools?: readonly {
        name: string;
        description?: string;
    }[];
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
    readonly availablePromptTemplates?: readonly {
        name: string;
        content: string;
    }[];
}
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
export interface PiExtensionHookContext {
    readonly agentContext: PiAgentContext;
    readonly [extra: string]: unknown;
}
export interface PiExtensionHooks {
    readonly name: string;
    onSessionStart?(ctx: PiAgentContext): Promise<void> | void;
    before_provider_request?(payload: unknown, ctx: PiAgentContext): Promise<unknown> | unknown;
    before_provider_headers?(headers: Record<string, string>, ctx: PiAgentContext): Promise<Record<string, string>> | Record<string, string>;
    onContextChange?(messages: readonly PiAgentMessage[], ctx: PiAgentContext): Promise<readonly PiAgentMessage[]> | readonly PiAgentMessage[];
    onToolCall?(call: PiToolCall, ctx: PiAgentContext): Promise<PiToolCall> | PiToolCall;
    onToolResult?(result: PiToolResult, ctx: PiAgentContext): Promise<PiToolResult> | PiToolResult;
    onSessionEnd?(ctx: PiAgentContext): Promise<void> | void;
    onMessageStart?(message: unknown, ctx: PiAgentContext): Promise<void> | void;
    onMessageUpdate?(message: unknown, update: unknown, ctx: PiAgentContext): Promise<void> | void;
    onMessageEnd?(message: unknown, ctx: PiAgentContext): Promise<void> | void;
}
//# sourceMappingURL=pi_types.d.ts.map