/*
 * presets.ts — catalogue of named LLM providers FlowProbe ships with.
 *
 * Each entry is a `Partial<LlmConfig>` that supplies the fields most
 * adapters forget to set (base URL, default model). Adapters look them
 * up by name via `getPreset(name)`. See config.ts for the full shape.
 *
 * MiniMax uses the Anthropic Messages API on its public endpoint, so
 * the wire-protocol provider is `anthropic-messages`. All five current
 * MiniMax model IDs are exposed as separate presets so users can pick
 * by alias (`FLOWPROBE_LLM_PROVIDER=minimax-m2.7`) and skip the model
 * override.
 */
export const PRESETS = {
    /** MiniMax M3 (Anthropic-compatible endpoint) */
    minimax: {
        provider: "anthropic-messages",
        baseURL: "https://api.minimax.io/anthropic/v1",
        defaultModel: "MiniMax-M3",
    },
    /** MiniMax M2.7 */
    "minimax-m2.7": {
        provider: "anthropic-messages",
        baseURL: "https://api.minimax.io/anthropic/v1",
        defaultModel: "MiniMax-M2.7",
    },
    /** MiniMax M2.7 Highspeed */
    "minimax-m2.7-highspeed": {
        provider: "anthropic-messages",
        baseURL: "https://api.minimax.io/anthropic/v1",
        defaultModel: "MiniMax-M2.7-highspeed",
    },
    /** MiniMax M2.1 */
    "minimax-m2.1": {
        provider: "anthropic-messages",
        baseURL: "https://api.minimax.io/anthropic/v1",
        defaultModel: "MiniMax-M2.1",
    },
    /** MiniMax M2 */
    minimax_m2: {
        provider: "anthropic-messages",
        baseURL: "https://api.minimax.io/anthropic/v1",
        defaultModel: "MiniMax-M2",
    },
    /** OpenRouter (OpenAI-compatible) */
    openrouter: {
        provider: "openai-chat",
        baseURL: "https://openrouter.ai/api/v1",
        defaultModel: "anthropic/claude-sonnet-4-5",
    },
    /** OpenAI direct */
    openai: {
        provider: "openai-chat",
        baseURL: "https://api.openai.com/v1",
        defaultModel: "gpt-4o-mini",
    },
    /** Anthropic direct (official API) */
    anthropic: {
        provider: "anthropic-messages",
        baseURL: "https://api.anthropic.com",
        defaultModel: "claude-sonnet-4-5",
    },
    /** AWS Bedrock (Anthropic on Bedrock) */
    bedrock: {
        provider: "anthropic-messages",
        baseURL: "https://bedrock-runtime.us-east-1.amazonaws.com",
        defaultModel: "anthropic.claude-sonnet-4-5-20250929-v1:0",
    },
    /** GCP Vertex AI (Anthropic on Vertex) */
    vertex: {
        provider: "anthropic-messages",
        baseURL: "https://aiplatform.googleapis.com/v1",
        defaultModel: "claude-sonnet-4-5@20250929",
    },
    /** Mock (deterministic, for tests) */
    mock: {
        provider: "mock",
        defaultModel: "mock-model-v1",
    },
};
/** Resolve a preset by name; returns the partial config or null. */
export function getPreset(name) {
    return PRESETS[name.toLowerCase()] ?? null;
}
//# sourceMappingURL=presets.js.map