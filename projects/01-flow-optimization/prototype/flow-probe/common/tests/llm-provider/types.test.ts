/*
 * types.test.ts — smoke test that the public types are importable
 * and structurally well-formed. Mostly exists so refactors that
 * accidentally rename or remove a type fail loudly.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import type {
  ProviderMessage,
  ProviderTool,
  ProviderToolCall,
  ProviderChatRequest,
  ProviderChatResponse,
  ProviderChatChunk,
  ProviderUsage,
  ProviderFinishReason,
} from "../../src/llm-provider/types.ts";

test("types: ProviderMessage accepts all four roles", () => {
  const sys: ProviderMessage = { role: "system", content: "sys" };
  const usr: ProviderMessage = { role: "user", content: "hi" };
  const ast: ProviderMessage = {
    role: "assistant",
    content: "hello",
    tool_calls: [{ id: "c1", name: "f", arguments: {} }],
  };
  const tlm: ProviderMessage = { role: "tool", content: "result", tool_call_id: "c1" };
  assert.equal(sys.role, "system");
  assert.equal(usr.role, "user");
  assert.equal(ast.role, "assistant");
  assert.equal(tlm.role, "tool");
  assert.equal(tlm.tool_call_id, "c1");
  assert.equal(ast.tool_calls?.[0]?.name, "f");
});

test("types: ProviderTool carries name + parameters JSON Schema", () => {
  const t: ProviderTool = {
    name: "get_weather",
    description: "Get the weather",
    parameters: {
      type: "object",
      properties: { city: { type: "string" } },
      required: ["city"],
    },
  };
  assert.equal(t.name, "get_weather");
  assert.ok(t.parameters && typeof t.parameters === "object");
});

test("types: ProviderToolCall has id, name, arguments", () => {
  const tc: ProviderToolCall = {
    id: "call_1",
    name: "f",
    arguments: { x: 1, y: "z" },
  };
  assert.equal(tc.id, "call_1");
  assert.deepEqual(tc.arguments, { x: 1, y: "z" });
});

test("types: ProviderChatRequest composes messages + tools + extras", () => {
  const req: ProviderChatRequest = {
    model: "m",
    messages: [{ role: "user", content: "hi" }],
    tools: [{ name: "t", parameters: {} }],
    temperature: 0.7,
    maxTokens: 256,
    stream: false,
    extra: { top_k: 50 },
  };
  assert.equal(req.temperature, 0.7);
  assert.equal(req.maxTokens, 256);
  assert.deepEqual(req.extra, { top_k: 50 });
});

test("types: ProviderUsage is structural", () => {
  const u: ProviderUsage = {
    inputTokens: 10,
    outputTokens: 20,
    cacheReadTokens: 5,
    cacheWriteTokens: 3,
    reasoningTokens: 2,
    totalTokens: 30,
  };
  assert.equal(u.inputTokens, 10);
  assert.equal(u.cacheReadTokens, 5);
  assert.equal(u.totalTokens, 30);
});

test("types: ProviderChatResponse has the canonical shape", () => {
  const r: ProviderChatResponse = {
    id: "x",
    model: "m",
    content: "hi",
    toolCalls: [{ id: "c", name: "f", arguments: {} }],
    finishReason: "end_turn",
    usage: { inputTokens: 1, outputTokens: 2 },
  };
  assert.equal(r.finishReason, "end_turn");
  assert.equal(r.toolCalls?.length, 1);
});

test("types: ProviderFinishReason is open-ended string", () => {
  const known: ProviderFinishReason[] = [
    "end_turn",
    "tool_use",
    "max_tokens",
    "stop",
    "error",
  ];
  assert.equal(known.length, 5);
});

test("types: ProviderChatChunk has delta + optional finishReason/usage", () => {
  const c: ProviderChatChunk = {
    delta: { content: "hello" },
  };
  assert.equal(c.delta.content, "hello");
  const c2: ProviderChatChunk = {
    delta: { toolCalls: [{ id: "c", name: "f", arguments: {} }] },
    finishReason: "tool_use",
    usage: { inputTokens: 1, outputTokens: 1 },
  };
  assert.equal(c2.finishReason, "tool_use");
});
