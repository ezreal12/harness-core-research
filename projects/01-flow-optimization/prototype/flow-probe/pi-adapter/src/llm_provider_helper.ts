/*
 * llm_provider_helper.ts — provider access for pi-adapter consumers.
 *
 * FlowProbe's pi-adapter itself is read-only (DECISIONS_v1 D3) and
 * never makes outbound LLM calls. The helper exists so downstream
 * tool surfaces (replay scripts, eval-time LLM judges, ad-hoc
 * debugging) can compose pi-adapter output with the shared
 * `LLMProvider` abstraction without re-implementing env detection or
 * hard-coding any base URL.
 *
 * Anti-coupling: this module does NOT import anything from the
 * extension or event_emitter code paths, so a regression here can
 * never change the read-only contract.
 *
 * API key safety: this module never hard-codes or logs any key. It
 * forwards whatever is on `process.env` at call time and redacts the
 * key in error messages.
 */

import {
  createProvider as createProviderShared,
  detectConfigFromEnv as detectConfigFromEnvShared,
  type LLMProvider,
  type LlmConfig,
  type ProviderName,
} from "../../common/src/llm-provider/index.ts";

export type { LLMProvider, LlmConfig, ProviderName };

/**
 * Detect provider config from `process.env` (priority:
 * FLOWPROBE_LLM_PROVIDER → MINIMAX_API_KEY → OPENROUTER_API_KEY →
 * OPENAI_API_KEY → mock).
 *
 * Pure with respect to `process.env`. Never throws.
 */
export function detectConfigFromEnv(): LlmConfig {
  return detectConfigFromEnvShared();
}

/**
 * Construct an `LLMProvider` instance from an explicit or env-derived
 * config. When `config` is omitted the helper behaves like
 * `createProvider(detectConfigFromEnv())`.
 *
 * Typical use:
 *   const provider = getLLMProvider();
 *   const r = await provider.chat({ model: "...", messages: [...] });
 */
export function getLLMProvider(config?: Partial<LlmConfig>): LLMProvider {
  if (config === undefined) return createProviderShared(detectConfigFromEnvShared());
  return createProviderShared(config);
}

// Internal: same as `getLLMProvider({ ...presetConfig("mock")! })`. Exported
// here for replay tests that must not reach a real network; intentionally
// NOT re-exported from `./index.ts`. External consumers should use
// `getLLMProvider({ provider: "mock", defaultModel: "mock-model-v1" })`.
export function getMockProvider(): LLMProvider {
  return createProviderShared({ provider: "mock" });
}
/**
 * Resolve a named preset (e.g. "minimax", "openai") into a partial
 * config. The caller still owns the API key — pass it explicitly to
 * `getLLMProvider({ ...preset, apiKey: process.env.MINIMAX_API_KEY })`.
 *
 * Falls back to `undefined` if the preset name is unknown.
 */
export function presetConfig(
  name: "minimax" | "openrouter" | "openai" | "mock" | string,
): Partial<LlmConfig> | undefined {
  const map: Record<string, Partial<LlmConfig>> = {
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
 * Build the canonical config for talking to MiniMax's
 * Anthropic-compatible endpoint. API key is ALWAYS sourced from
 * `process.env.MINIMAX_API_KEY` and is NOT cached. Throws if the env
 * var is empty so callers fail loudly rather than silently hitting
 * the API unauthenticated.
 */
export function minimaxConfigFromEnv(): LlmConfig {
  const apiKey = process.env["MINIMAX_API_KEY"];
  if (!apiKey) {
    throw new Error(
      "minimaxConfigFromEnv: MINIMAX_API_KEY is required (never hard-coded)",
    );
  }
  const cfg: LlmConfig = {
    ...(presetConfig("minimax") as LlmConfig),
    apiKey,
  };
  return cfg;
}
