import type { LLMProvider } from "../interface.ts";
import type { ProviderChatRequest, ProviderChatResponse } from "../types.ts";
export interface AnthropicMessagesProviderOptions {
    baseURL: string;
    apiKey?: string;
    defaultModel?: string;
    timeoutMs?: number;
    maxRetries?: number;
    /** Override the Anthropic API version header. */
    apiVersion?: string;
}
interface AnthropicMessage {
    role: "user" | "assistant";
    content: string | Array<Record<string, unknown>>;
}
interface AnthropicTool {
    name: string;
    description?: string;
    input_schema: Record<string, unknown>;
}
interface AnthropicRequest {
    model: string;
    messages: AnthropicMessage[];
    system?: string;
    tools?: AnthropicTool[];
    max_tokens: number;
    temperature?: number;
    stream?: boolean;
}
interface AnthropicResponse {
    id: string;
    type: "message";
    role: "assistant";
    content: Array<{
        type: string;
        text?: string;
        id?: string;
        name?: string;
        input?: unknown;
    }>;
    stop_reason: string | null;
    usage: {
        input_tokens: number;
        output_tokens: number;
        cache_read_input_tokens?: number;
        cache_creation_input_tokens?: number;
    };
    model: string;
}
export declare class AnthropicMessagesProvider implements LLMProvider {
    readonly name = "anthropic-messages";
    readonly baseURL: string;
    readonly apiKey?: string;
    readonly defaultModel: string;
    readonly timeoutMs: number;
    readonly maxRetries: number;
    readonly apiVersion: string;
    constructor(opts: AnthropicMessagesProviderOptions);
    chat(request: ProviderChatRequest): Promise<ProviderChatResponse>;
}
/**
 * Convert a ProviderChatRequest to the Anthropic Messages wire format.
 *
 * Exported (not just a private helper) because the test suite asserts
 * the exact shape.
 */
export declare function toAnthropicRequest(request: ProviderChatRequest, model: string): AnthropicRequest;
/**
 * Convert an Anthropic response to the provider-neutral shape.
 *
 * Exported because the test suite asserts the exact mapping
 * (tool_use → toolCalls, end_turn → "end_turn", etc.).
 */
export declare function fromAnthropicResponse(raw: AnthropicResponse): ProviderChatResponse;
export {};
//# sourceMappingURL=anthropic-messages.d.ts.map