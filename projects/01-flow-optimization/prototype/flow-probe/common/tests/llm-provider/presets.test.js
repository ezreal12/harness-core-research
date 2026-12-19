/*
 * presets.test.ts — provider presets are stable references; their
 * URLs and default models are part of the public contract that
 * downstream adapters rely on.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { PRESETS, getPreset } from "../../src/llm-provider/presets.ts";
import { createProvider } from "../../src/llm-provider/registry.ts";
test("presets: minimax → anthropic-messages @ api.minimax.io, model MiniMax-M3", () => {
    const p = PRESETS["minimax"];
    assert.ok(p);
    assert.equal(p.provider, "anthropic-messages");
    assert.equal(p.baseURL, "https://api.minimax.io/anthropic/v1");
    assert.equal(p.defaultModel, "MiniMax-M3");
    assert.equal(p.apiKey, undefined, "presets must never carry API keys");
});
test("presets: openrouter → openai-chat @ openrouter.ai", () => {
    const p = PRESETS["openrouter"];
    assert.ok(p);
    assert.equal(p.provider, "openai-chat");
    assert.equal(p.baseURL, "https://openrouter.ai/api/v1");
    assert.equal(p.defaultModel, "anthropic/claude-sonnet-4-5");
});
test("presets: openai → openai-chat @ api.openai.com", () => {
    const p = PRESETS["openai"];
    assert.ok(p);
    assert.equal(p.provider, "openai-chat");
    assert.equal(p.baseURL, "https://api.openai.com/v1");
    assert.equal(p.defaultModel, "gpt-4o-mini");
});
test("presets: mock → mock provider", () => {
    const p = PRESETS["mock"];
    assert.ok(p);
    assert.equal(p.provider, "mock");
    assert.equal(p.defaultModel, "mock-model-v1");
    assert.equal(p.baseURL, undefined);
});
test("presets: required keys exist", () => {
    for (const k of ["minimax", "openrouter", "openai", "mock"]) {
        assert.ok(PRESETS[k], `missing preset ${k}`);
    }
});
test("presets: spread into createProvider() yields the right concrete type", () => {
    const m = createProvider({ ...PRESETS["minimax"], apiKey: "env-key" });
    assert.equal(m.name, "anthropic-messages");
    const o = createProvider({ ...PRESETS["openai"], apiKey: "env-key" });
    assert.equal(o.name, "openai-chat");
    const r = createProvider({ ...PRESETS["openrouter"], apiKey: "env-key" });
    assert.equal(r.name, "openai-chat");
    const k = createProvider(PRESETS["mock"] ?? { provider: "mock" });
    assert.equal(k.name, "mock");
});
test("presets: getPreset is case-insensitive on the name", () => {
    const canonical = PRESETS["minimax"];
    assert.ok(canonical, "sanity: 'minimax' must exist");
    const upper = getPreset("MiniMax");
    const mixed = getPreset("MINIMAX");
    const weird = getPreset("MiniMax");
    assert.deepEqual(upper, canonical);
    assert.deepEqual(mixed, canonical);
    assert.deepEqual(weird, canonical);
});
test("presets: getPreset returns null for unknown names", () => {
    assert.equal(getPreset("nope"), null);
    assert.equal(getPreset(""), null);
    assert.equal(getPreset("minimax-does-not-exist"), null);
});
test("presets: every MiniMax model ID has a dedicated preset entry", () => {
    const minimaxModels = [
        ["minimax", "MiniMax-M3"],
        ["minimax-m2.7", "MiniMax-M2.7"],
        ["minimax-m2.7-highspeed", "MiniMax-M2.7-highspeed"],
        ["minimax-m2.1", "MiniMax-M2.1"],
        ["minimax_m2", "MiniMax-M2"],
    ];
    for (const [presetName, expectedModel] of minimaxModels) {
        const p = PRESETS[presetName];
        assert.ok(p, `MiniMax preset missing: ${presetName}`);
        assert.equal(p.provider, "anthropic-messages");
        assert.equal(p.baseURL, "https://api.minimax.io/anthropic/v1");
        assert.equal(p.defaultModel, expectedModel);
        assert.equal(p.apiKey, undefined, `MiniMax preset ${presetName} must not carry an API key`);
    }
});
//# sourceMappingURL=presets.test.js.map