import type { LLMProvider } from "../interface.ts";
import type { ProviderChatRequest, ProviderChatResponse } from "../types.ts";
export interface OpenAIChatProviderOptions {
    baseURL: string;
    apiKey?: string;
    defaultModel?: string;
    timeoutMs?: number;
    maxRetries?: number;
}
interface OpenAIToolCall {
    id: string;
    type: "function";
    function: {
        name: string;
        arguments: string;
    };
}
interface OpenAIChatRequest {
    model: string;
    messages: Array<Record<string, unknown>>;
    tools?: Array<Record<string, unknown>>;
    tool_choice?: unknown;
    temperature?: number;
    max_tokens?: number;
    stream?: boolean;
}
interface OpenAIChatResponse {
    id: string;
    model: string;
    choices: Array<{
        index: number;
        message: {
            role: "assistant";
            content: string | null;
            tool_calls?: OpenAIToolCall[];
        };
        finish_reason: string;
    }>;
    usage?: {
        prompt_tokens?: number;
        completion_tokens?: number;
        total_tokens?: number;
        prompt_tokens_details?: {
            cached_tokens?: number;
            reasoning_tokens?: number;
        };
        completion_tokens_details?: {
            reasoning_tokens?: number;
        };
    };
}
export declare class OpenAIChatProvider implements LLMProvider {
    readonly name = "openai-chat";
    readonly baseURL: string;
    readonly apiKey?: string;
    readonly defaultModel: string;
    readonly timeoutMs: number;
    readonly maxRetries: number;
    constructor(opts: OpenAIChatProviderOptions);
    chat(request: ProviderChatRequest): Promise<ProviderChatResponse>;
}
export declare function toOpenAIRequest(request: ProviderChatRequest, model: string): OpenAIChatRequest;
export declare function fromOpenAIResponse(raw: OpenAIChatResponse): ProviderChatResponse;
export {};
//# sourceMappingURL=openai-chat.d.ts.map