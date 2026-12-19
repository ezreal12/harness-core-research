import type { LLMProvider } from "../interface.ts";
import type { ProviderChatRequest, ProviderChatResponse } from "../types.ts";
export declare class MockProvider implements LLMProvider {
    readonly name = "mock";
    readonly defaultModel: string;
    constructor(defaultModel?: string);
    chat(request: ProviderChatRequest): Promise<ProviderChatResponse>;
}
//# sourceMappingURL=mock.d.ts.map