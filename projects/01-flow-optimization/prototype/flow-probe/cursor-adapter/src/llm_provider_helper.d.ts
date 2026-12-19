import { type LLMProvider, type LlmConfig, type ProviderName } from "../../common/src/llm-provider/index.ts";
export type { LLMProvider, LlmConfig, ProviderName };
/** Detect provider config from `process.env`. Pure w.r.t. env. */
export declare function detectConfigFromEnv(): LlmConfig;
/** Build an LLMProvider from an explicit or env-derived config. */
export declare function getLLMProvider(config?: Partial<LlmConfig>): LLMProvider;
/** Force the mock provider. Useful in replay tests. */
export declare function getMockProvider(): LLMProvider;
/** Resolve a named preset into a partial config (no API key). */
export declare function presetConfig(name: "minimax" | "openrouter" | "openai" | "mock" | string): Partial<LlmConfig> | undefined;
/**
 * Build the MiniMax config, sourcing the key from `process.env`.
 * Throws if the env var is empty so callers fail loudly rather than
 * silently hitting the API unauthenticated.
 */
export declare function minimaxConfigFromEnv(): LlmConfig;
//# sourceMappingURL=llm_provider_helper.d.ts.map