/*
 * registry.ts — factory that turns an LlmConfig into a concrete LLMProvider.
 *
 * Single switch on `config.provider`. Adding a new provider is exactly:
 *   1. Implement the class in `providers/<name>.ts`.
 *   2. Add a `case` here.
 *   3. (Optional) Add an entry to `presets.ts`.
 */
import { MockProvider } from "./providers/mock.ts";
import { OpenAIChatProvider } from "./providers/openai-chat.ts";
import { OpenAIResponsesProvider } from "./providers/openai-responses.ts";
import { AnthropicMessagesProvider } from "./providers/anthropic-messages.ts";
import { LLMError } from "./errors.ts";
const PROVIDER_NAMES = [
    "mock",
    "openai-chat",
    "openai-responses",
    "anthropic-messages",
];
export function isProviderName(s) {
    return PROVIDER_NAMES.includes(s);
}
/**
 * Build a provider from a partial config. Missing fields fall back to
 * sensible defaults (baseURL per provider, 30s timeout, 2 retries).
 * When `config` is undefined we behave as if `{ provider: "mock" }`.
 */
export function createProvider(config) {
    const cfg = {
        provider: config?.provider ?? "mock",
        baseURL: config?.baseURL,
        apiKey: config?.apiKey,
        defaultModel: config?.defaultModel,
        timeoutMs: config?.timeoutMs ?? 30000,
        maxRetries: config?.maxRetries ?? 2,
    };
    switch (cfg.provider) {
        case "mock":
            return new MockProvider(cfg.defaultModel);
        case "openai-chat":
            return new OpenAIChatProvider({
                baseURL: cfg.baseURL ?? "https://api.openai.com/v1",
                apiKey: cfg.apiKey,
                defaultModel: cfg.defaultModel,
                timeoutMs: cfg.timeoutMs,
                maxRetries: cfg.maxRetries,
            });
        case "openai-responses":
            return new OpenAIResponsesProvider({
                baseURL: cfg.baseURL ?? "https://api.openai.com/v1",
                apiKey: cfg.apiKey,
                defaultModel: cfg.defaultModel,
                timeoutMs: cfg.timeoutMs,
                maxRetries: cfg.maxRetries,
            });
        case "anthropic-messages":
            return new AnthropicMessagesProvider({
                baseURL: cfg.baseURL ?? "https://api.anthropic.com/v1",
                apiKey: cfg.apiKey,
                defaultModel: cfg.defaultModel,
                timeoutMs: cfg.timeoutMs,
                maxRetries: cfg.maxRetries,
            });
        default: {
            const exhaustive = cfg.provider;
            throw new LLMError(`createProvider: unknown provider ${String(exhaustive)}`);
        }
    }
}
//# sourceMappingURL=registry.js.map