/*
 * config.test.ts — exhaustively exercise `detectConfigFromEnv()`
 * across all four scenarios.
 *
 * Every test snapshots + restores process.env so they can run in
 * any order without leaking state.
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { detectConfigFromEnv } from "../../src/llm-provider/config.ts";
const ENV_KEYS = [
    "FLOWPROBE_LLM_PROVIDER",
    "FLOWPROBE_LLM_BASE_URL",
    "FLOWPROBE_LLM_API_KEY",
    "FLOWPROBE_LLM_MODEL",
    "MINIMAX_API_KEY",
    "OPENROUTER_API_KEY",
    "OPENAI_API_KEY",
];
let saved = {};
before(() => {
    for (const k of ENV_KEYS)
        saved[k] = process.env[k];
});
after(() => {
    for (const k of ENV_KEYS) {
        if (saved[k] === undefined)
            delete process.env[k];
        else
            process.env[k] = saved[k];
    }
});
function clear() {
    for (const k of ENV_KEYS)
        delete process.env[k];
}
test("config: no env at all → mock", () => {
    clear();
    const cfg = detectConfigFromEnv();
    assert.equal(cfg.provider, "mock");
    assert.equal(cfg.apiKey, undefined);
    assert.equal(cfg.baseURL, undefined);
});
test("config: MINIMAX_API_KEY → anthropic-messages @ api.minimax.io", () => {
    clear();
    process.env["MINIMAX_API_KEY"] = "test-minimax-key";
    const cfg = detectConfigFromEnv();
    assert.equal(cfg.provider, "anthropic-messages");
    assert.equal(cfg.baseURL, "https://api.minimax.io/anthropic/v1");
    assert.equal(cfg.apiKey, "test-minimax-key");
    assert.equal(cfg.defaultModel, "MiniMax-M3");
});
test("config: OPENROUTER_API_KEY → openai-chat @ openrouter.ai", () => {
    clear();
    process.env["OPENROUTER_API_KEY"] = "test-openrouter-key";
    const cfg = detectConfigFromEnv();
    assert.equal(cfg.provider, "openai-chat");
    assert.equal(cfg.baseURL, "https://openrouter.ai/api/v1");
    assert.equal(cfg.apiKey, "test-openrouter-key");
    assert.equal(cfg.defaultModel, "anthropic/claude-sonnet-4-5");
});
test("config: OPENAI_API_KEY → openai-chat @ api.openai.com", () => {
    clear();
    process.env["OPENAI_API_KEY"] = "test-openai-key";
    const cfg = detectConfigFromEnv();
    assert.equal(cfg.provider, "openai-chat");
    assert.equal(cfg.baseURL, "https://api.openai.com/v1");
    assert.equal(cfg.apiKey, "test-openai-key");
    assert.equal(cfg.defaultModel, "gpt-4o-mini");
});
test("config: MINIMAX_API_KEY beats OPENROUTER_API_KEY beats OPENAI_API_KEY", () => {
    clear();
    process.env["OPENAI_API_KEY"] = "k1";
    process.env["OPENROUTER_API_KEY"] = "k2";
    process.env["MINIMAX_API_KEY"] = "k3";
    const cfg = detectConfigFromEnv();
    assert.equal(cfg.provider, "anthropic-messages");
    assert.equal(cfg.apiKey, "k3");
});
test("config: FLOWPROBE_LLM_PROVIDER explicit override beats key-based detection", () => {
    clear();
    process.env["OPENAI_API_KEY"] = "k1";
    process.env["FLOWPROBE_LLM_PROVIDER"] = "anthropic-messages";
    const cfg = detectConfigFromEnv();
    assert.equal(cfg.provider, "anthropic-messages");
    // explicit provider path does not auto-fill baseURL/apiKey from env unless explicitly set
    assert.equal(cfg.apiKey, undefined);
});
test("config: FLOWPROBE_LLM_PROVIDER=mock overrides any keys", () => {
    clear();
    process.env["OPENAI_API_KEY"] = "k1";
    process.env["FLOWPROBE_LLM_PROVIDER"] = "mock";
    const cfg = detectConfigFromEnv();
    assert.equal(cfg.provider, "mock");
});
test("config: FLOWPROBE_LLM_MODEL overrides default model for any provider", () => {
    clear();
    process.env["OPENAI_API_KEY"] = "k";
    process.env["FLOWPROBE_LLM_MODEL"] = "gpt-4o";
    const cfg = detectConfigFromEnv();
    assert.equal(cfg.defaultModel, "gpt-4o");
});
test("config: invalid FLOWPROBE_LLM_PROVIDER value falls through to key detection", () => {
    clear();
    process.env["FLOWPROBE_LLM_PROVIDER"] = "bogus-provider";
    process.env["OPENAI_API_KEY"] = "k";
    const cfg = detectConfigFromEnv();
    assert.equal(cfg.provider, "openai-chat");
    assert.equal(cfg.apiKey, "k");
});
test("config: empty-string env var is treated as unset", () => {
    clear();
    process.env["OPENAI_API_KEY"] = "";
    const cfg = detectConfigFromEnv();
    assert.equal(cfg.provider, "mock");
});
//# sourceMappingURL=config.test.js.map