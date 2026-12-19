/*
 * llm_provider_helper.ts — provider access for cursor-adapter consumers.
 *
 * FlowProbe's cursor-adapter is read-only; the CLI hook receiver
 * itself never makes outbound LLM calls. The helper exposes the
 * shared `LLMProvider` abstraction so downstream surfaces (replay
 * scripts, eval-time LLM judges, ad-hoc debugging) can compose
 * cursor-adapter output with the provider without hard-coding URLs
 * or duplicating env detection.
 *
 * Anti-coupling: this module does NOT change the read-only CLI
 * contract. Hooks are still -> ManifestWriter, exit 0.
 */
import { createProvider as createProviderShared, detectConfigFromEnv as detectConfigFromEnvShared, } from "../../common/src/llm-provider/index.ts";
/** Detect provider config from `process.env`. Pure w.r.t. env. */
export function detectConfigFromEnv() {
    return detectConfigFromEnvShared();
}
/** Build an LLMProvider from an explicit or env-derived config. */
export function getLLMProvider(config) {
    if (config === undefined)
        return createProviderShared(detectConfigFromEnvShared());
    return createProviderShared(config);
}
/** Force the mock provider. Useful in replay tests. */
export function getMockProvider() {
    return createProviderShared({ provider: "mock" });
}
/** Resolve a named preset into a partial config (no API key). */
export function presetConfig(name) {
    const map = {
        minimax: {
            provider: "anthropic-messages",
            baseURL: "https://api.minimax.io/anthropic/v1",
            defaultModel: "MiniMax-M3",
        },
        openrouter: {
            provider: "openai-chat",
            baseURL: "https://openrouter.ai/api/v1",
            defaultModel: "anthropic/claude-sonnet-4-5",
        },
        openai: {
            provider: "openai-chat",
            baseURL: "https://api.openai.com/v1",
            defaultModel: "gpt-4o-mini",
        },
        mock: { provider: "mock", defaultModel: "mock-model-v1" },
    };
    return map[name];
}
/**
 * Build the MiniMax config, sourcing the key from `process.env`.
 * Throws if the env var is empty so callers fail loudly rather than
 * silently hitting the API unauthenticated.
 */
export function minimaxConfigFromEnv() {
    const apiKey = process.env["MINIMAX_API_KEY"];
    if (!apiKey) {
        throw new Error("minimaxConfigFromEnv: MINIMAX_API_KEY is required (never hard-coded)");
    }
    const cfg = {
        ...presetConfig("minimax"),
        apiKey,
    };
    return cfg;
}
//# sourceMappingURL=llm_provider_helper.js.map