import type { LLMProvider } from "./interface.ts";
import type { LlmConfig, ProviderName } from "./config.ts";
export declare function isProviderName(s: string): s is ProviderName;
/**
 * Build a provider from a partial config. Missing fields fall back to
 * sensible defaults (baseURL per provider, 30s timeout, 2 retries).
 * When `config` is undefined we behave as if `{ provider: "mock" }`.
 */
export declare function createProvider(config?: Partial<LlmConfig>): LLMProvider;
//# sourceMappingURL=registry.d.ts.map