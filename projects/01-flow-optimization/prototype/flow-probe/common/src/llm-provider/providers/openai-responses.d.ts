import type { LLMProvider } from "../interface.ts";
import type { ProviderChatRequest, ProviderChatResponse } from "../types.ts";
export interface OpenAIResponsesProviderOptions {
    baseURL: string;
    apiKey?: string;
    defaultModel?: string;
    timeoutMs?: number;
    maxRetries?: number;
}
interface ResponsesRequest {
    model: string;
    input: unknown;
    instructions?: string;
    tools?: Array<Record<string, unknown>>;
    temperature?: number;
    max_output_tokens?: number;
    stream?: boolean;
}
interface ResponsesOutputItem {
    type: string;
    id?: string;
    call_id?: string;
    name?: string;
    arguments?: string;
    content?: Array<{
        type: string;
        text?: string;
    }>;
    role?: string;
    status?: string;
}
interface ResponsesResponse {
    id: string;
    model: string;
    status?: string;
    output?: ResponsesOutputItem[];
    usage?: {
        input_tokens?: number;
        output_tokens?: number;
        total_tokens?: number;
        input_tokens_details?: {
            cached_tokens?: number;
        };
        output_tokens_details?: {
            reasoning_tokens?: number;
        };
    };
}
export declare class OpenAIResponsesProvider implements LLMProvider {
    readonly name = "openai-responses";
    readonly baseURL: string;
    readonly apiKey?: string;
    readonly defaultModel: string;
    readonly timeoutMs: number;
    readonly maxRetries: number;
    constructor(opts: OpenAIResponsesProviderOptions);
    chat(request: ProviderChatRequest): Promise<ProviderChatResponse>;
}
export declare function toResponsesRequest(request: ProviderChatRequest, model: string): ResponsesRequest;
export declare function fromResponsesResponse(raw: ResponsesResponse): ProviderChatResponse;
export {};
//# sourceMappingURL=openai-responses.d.ts.map