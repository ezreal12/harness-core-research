import type { ProviderChatRequest, ProviderChatResponse, ProviderChatChunk } from "./types.ts";
export interface LLMProvider {
    readonly name: string;
    chat(request: ProviderChatRequest): Promise<ProviderChatResponse>;
    stream?(request: ProviderChatRequest): AsyncIterable<ProviderChatChunk>;
}
//# sourceMappingURL=interface.d.ts.map