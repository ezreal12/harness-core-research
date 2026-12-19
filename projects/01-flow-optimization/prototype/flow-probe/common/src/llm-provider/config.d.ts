/**
 * Identifier of the wire protocol a provider speaks. Known values are
 * passed through `LLMProvider` factory functions; arbitrary strings are
 * allowed so users can plug in custom adapters.
 */
export type ProviderName = "anthropic-messages" | "openai-chat" | "openai-responses" | "mock" | (string & {});
/** Type-guard for `ProviderName`. Unknown values are rejected. */
export declare function isProviderName(s: string): s is ProviderName;
/**
 * Runtime configuration for an `LLMProvider`. `provider` selects the
 * wire protocol; everything else is optional and falls back to preset
 * or hard-coded defaults. `apiKey` is intentionally never logged or
 * echoed — adapters must redact it in error messages.
 *
 * Optional fields are typed with `| undefined` so callers may assign
 * values that come directly from `process.env` (which is typed
 * `string | undefined`) without an intermediate conditional.
 */
export interface LlmConfig {
    provider: ProviderName;
    baseURL?: string | undefined;
    apiKey?: string | undefined;
    defaultModel?: string | undefined;
    timeoutMs?: number | undefined;
    maxRetries?: number | undefined;
}
/**
 * Build an `LlmConfig` by inspecting `FLOWPROBE_LLM_*` and provider-specific
 * environment variables. The order of precedence is:
 *
 *   1. Explicit override (`FLOWPROBE_LLM_PROVIDER`).
 *   2. Auto-detect: MiniMax > OpenRouter > OpenAI > mock.
 *
 * Provider-specific env vars recognised at auto-detect time:
 *
 *   - `MINIMAX_API_KEY`     — Anthropic-compatible endpoint
 *   - `OPENROUTER_API_KEY`  — OpenAI-compatible endpoint
 *   - `OPENAI_API_KEY`      — OpenAI direct
 *
 * This function does not perform any I/O; it is pure with respect to
 * `process.env`. Callers may invoke it on every event hook or memoize
 * the result at startup.
 */
export declare function detectConfigFromEnv(): LlmConfig;
//# sourceMappingURL=config.d.ts.map