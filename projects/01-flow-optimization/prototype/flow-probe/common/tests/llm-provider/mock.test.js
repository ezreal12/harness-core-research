/*
 * mock.test.ts — MockProvider is deterministic and side-effect-free.
 *
 * Same input → same output, twice in a row. Output contains the
 * last user message so callers can assert echo behaviour. Tool
 * calls fire when tools are provided.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { MockProvider } from "../../src/llm-provider/providers/mock.ts";
import { createProvider } from "../../src/llm-provider/registry.ts";
const baseReq = {
    model: "mock-model-v1",
    messages: [
        { role: "system", content: "be terse" },
        { role: "user", content: "say hi" },
    ],
};
test("mock: provider name is 'mock'", () => {
    const p = new MockProvider();
    assert.equal(p.name, "mock");
});
test("mock: default model is 'mock-model-v1'", () => {
    const p = new MockProvider();
    assert.equal(p.defaultModel, "mock-model-v1");
});
test("mock: chat returns deterministic response for same input", async () => {
    const p = new MockProvider();
    const a = await p.chat(baseReq);
    const b = await p.chat(baseReq);
    assert.equal(a.id, b.id);
    assert.equal(a.content, b.content);
    assert.equal(a.finishReason, b.finishReason);
    assert.deepEqual(a.usage, b.usage);
});
test("mock: content echoes last user message", async () => {
    const p = new MockProvider();
    const r = await p.chat(baseReq);
    assert.match(r.content, /say hi/);
});
test("mock: response has usage with inputTokens + outputTokens", async () => {
    const p = new MockProvider();
    const r = await p.chat(baseReq);
    assert.ok(r.usage.inputTokens > 0);
    assert.ok(r.usage.outputTokens > 0);
});
test("mock: tools provided → finishReason tool_use + one tool call", async () => {
    const p = new MockProvider();
    const r = await p.chat({
        ...baseReq,
        tools: [{ name: "get_weather", parameters: {} }],
    });
    assert.equal(r.finishReason, "tool_use");
    assert.equal(r.toolCalls?.length, 1);
    assert.equal(r.toolCalls?.[0]?.name, "get_weather");
});
test("mock: no tools → finishReason stop, no toolCalls", async () => {
    const p = new MockProvider();
    const r = await p.chat(baseReq);
    assert.equal(r.finishReason, "stop");
    assert.equal(r.toolCalls, undefined);
});
test("mock: empty model falls back to defaultModel", async () => {
    const p = new MockProvider();
    const r = await p.chat({ ...baseReq, model: "" });
    assert.equal(r.model, "mock-model-v1");
});
test("mock: different requests produce different content (not stuck)", async () => {
    const p = new MockProvider();
    const a = await p.chat({
        ...baseReq,
        messages: [{ role: "user", content: "alpha" }],
    });
    const b = await p.chat({
        ...baseReq,
        messages: [{ role: "user", content: "beta" }],
    });
    assert.notEqual(a.content, b.content);
});
test("mock: createProvider({ provider: 'mock' }) returns a MockProvider", () => {
    const p = createProvider({ provider: "mock" });
    assert.equal(p.name, "mock");
});
test("mock: raw payload contains provider tag", async () => {
    const p = new MockProvider();
    const r = await p.chat(baseReq);
    assert.ok(r.raw !== undefined);
    const raw = r.raw;
    assert.equal(raw.provider, "mock");
});
//# sourceMappingURL=mock.test.js.map