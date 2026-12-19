/*
 * config.ts — typed configuration object for LLM providers and the
 * environment-detection helper that builds one from `process.env`.
 *
 * Used by adapters to wire up `LLMProvider` instances without each
 * adapter needing to know about every provider. The preset catalogue
 * lives in `./presets.ts` and is intentionally not imported here so the
 * two files do not form a runtime circular dependency under
 * `--experimental-strip-types`.
 */

/**
 * Identifier of the wire protocol a provider speaks. Known values are
 * passed through `LLMProvider` factory functions; arbitrary strings are
 * allowed so users can plug in custom adapters.
 */
export type ProviderName =
  | "anthropic-messages"
  | "openai-chat"
  | "openai-responses"
  | "mock"
  | (string & {});

/** Type-guard for `ProviderName`. Unknown values are rejected. */
export function isProviderName(s: string): s is ProviderName {
  return (
    s === "anthropic-messages" ||
    s === "openai-chat" ||
    s === "openai-responses" ||
    s === "mock"
  );
}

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

const BASE_URL_ENV = "FLOWPROBE_LLM_BASE_URL";
const API_KEY_ENV = "FLOWPROBE_LLM_API_KEY";
const MODEL_ENV = "FLOWPROBE_LLM_MODEL";
const PROVIDER_ENV = "FLOWPROBE_LLM_PROVIDER";

const MINIMAX_BASE_URL = "https://api.minimax.io/anthropic/v1";
const MINIMAX_DEFAULT_MODEL = "MiniMax-M3";
const ANTHROPIC_BASE_URL = "https://api.anthropic.com";
const ANTHROPIC_DEFAULT_MODEL = "claude-sonnet-4-5";
const BEDROCK_BASE_URL = "https://bedrock-runtime.us-east-1.amazonaws.com";
const BEDROCK_DEFAULT_MODEL = "anthropic.claude-sonnet-4-5-20250929-v1:0";
const VERTEX_BASE_URL = "https://aiplatform.googleapis.com/v1";
const VERTEX_DEFAULT_MODEL = "claude-sonnet-4-5@20250929";
const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";
const OPENROUTER_DEFAULT_MODEL = "anthropic/claude-sonnet-4-5";
const OPENAI_BASE_URL = "https://api.openai.com/v1";
const OPENAI_DEFAULT_MODEL = "gpt-4o-mini";
const MOCK_DEFAULT_MODEL = "mock-model-v1";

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
export function detectConfigFromEnv(): LlmConfig {
  // Explicit override wins (only if it's a known provider name).
  const explicitProvider = process.env[PROVIDER_ENV];
  if (explicitProvider && isProviderName(explicitProvider)) {
    // Presets are resolved by name in the registry; here we just pass
    // the explicit provider name through and let the caller decide.
    return {
      provider: explicitProvider,
      baseURL: process.env[BASE_URL_ENV],
      apiKey: process.env[API_KEY_ENV],
      defaultModel: process.env[MODEL_ENV],
      timeoutMs: 30000,
      maxRetries: 2,
    };
  }
  // Auto-detect: MiniMax (Anthropic-compatible) > OpenRouter > OpenAI > mock
  if (process.env["MINIMAX_API_KEY"]) {
    return {
      provider: "anthropic-messages",
      baseURL: MINIMAX_BASE_URL,
      apiKey: process.env["MINIMAX_API_KEY"],
      defaultModel: process.env[MODEL_ENV] ?? MINIMAX_DEFAULT_MODEL,
      timeoutMs: 30000,
      maxRetries: 2,
    };
  }
  if (process.env["ANTHROPIC_API_KEY"]) {
    return {
      provider: "anthropic-messages",
      baseURL: ANTHROPIC_BASE_URL,
      apiKey: process.env["ANTHROPIC_API_KEY"],
      defaultModel: process.env[MODEL_ENV] ?? ANTHROPIC_DEFAULT_MODEL,
      timeoutMs: 30000,
      maxRetries: 2,
    };
  }
  if (process.env["AWS_BEDROCK_API_KEY"] || process.env["BEDROCK_API_KEY"]) {
    return {
      provider: "anthropic-messages",
      baseURL: BEDROCK_BASE_URL,
      apiKey: process.env["AWS_BEDROCK_API_KEY"] ?? process.env["BEDROCK_API_KEY"],
      defaultModel: process.env[MODEL_ENV] ?? BEDROCK_DEFAULT_MODEL,
      timeoutMs: 30000,
      maxRetries: 2,
    };
  }
  if (process.env["ANTHROPIC_VERTEX_API_KEY"] || process.env["VERTEX_API_KEY"]) {
    return {
      provider: "anthropic-messages",
      baseURL: VERTEX_BASE_URL,
      apiKey: process.env["ANTHROPIC_VERTEX_API_KEY"] ?? process.env["VERTEX_API_KEY"],
      defaultModel: process.env[MODEL_ENV] ?? VERTEX_DEFAULT_MODEL,
      timeoutMs: 30000,
      maxRetries: 2,
    };
  }
  if (process.env["OPENROUTER_API_KEY"]) {
    return {
      provider: "openai-chat",
      baseURL: OPENROUTER_BASE_URL,
      apiKey: process.env["OPENROUTER_API_KEY"],
      defaultModel: process.env[MODEL_ENV] ?? OPENROUTER_DEFAULT_MODEL,
      timeoutMs: 30000,
      maxRetries: 2,
    };
  }
  if (process.env["OPENAI_API_KEY"]) {
    return {
      provider: "openai-chat",
      baseURL: OPENAI_BASE_URL,
      apiKey: process.env["OPENAI_API_KEY"],
      defaultModel: process.env[MODEL_ENV] ?? OPENAI_DEFAULT_MODEL,
      timeoutMs: 30000,
      maxRetries: 2,
    };
  }
  return {
    provider: "mock",
    defaultModel: MOCK_DEFAULT_MODEL,
    timeoutMs: 5000,
    maxRetries: 0,
  };
}
