/*
 * anthropic-messages.test.ts — wire-shape verification for the Anthropic
 * Messages provider.
 *
 * Locks down:
 *   - ProviderChatRequest -> Anthropic request shape (toAnthropicRequest)
 *   - Anthropic response -> ProviderChatResponse (fromAnthropicResponse)
 *   - system prompt extracted to top-level, joined with "\n\n"
 *   - tool_use content blocks -> toolCalls
 *   - cache tokens mapping
 *   - finishReason / stop_reason mapping
 *   - chat() integration via a fake fetch
 *   - auth / version header wiring
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  AnthropicMessagesProvider,
  toAnthropicRequest,
  fromAnthropicResponse,
} from "../../src/llm-provider/providers/anthropic-messages.ts";
import type {
  ProviderChatRequest,
  ProviderChatResponse,
} from "../../src/llm-provider/types.ts";

function baseRequest(
  overrides: Partial<ProviderChatRequest> = {},
): ProviderChatRequest {
  return {
    model: "claude-haiku-4-5",
    messages: [{ role: "user", content: "Hi" }],
    ...overrides,
  };
}

/* ------------------------------------------------------------------------ */
/* toAnthropicRequest                                                       */
/* ------------------------------------------------------------------------ */

test("toAnthropicRequest: carries model + max_tokens (default 4096)", () => {
  const out = toAnthropicRequest(baseRequest(), "claude-haiku-4-5") as Record<string, unknown>;
  assert.equal(out.model, "claude-haiku-4-5");
  assert.equal(out.max_tokens, 4096);
});

test("toAnthropicRequest: lifts system messages to a top-level string", () => {
  const out = toAnthropicRequest(
    baseRequest({
      messages: [
        { role: "system", content: "You are helpful." },
        { role: "user", content: "Hi" },
      ],
    }),
    "claude-haiku-4-5",
  ) as Record<string, unknown>;
  assert.equal(out.system, "You are helpful.");
  assert.ok(Array.isArray(out.messages));
  assert.equal((out.messages as unknown[]).length, 1);
});

test("toAnthropicRequest: joins multiple system messages with \\n\\n", () => {
  const out = toAnthropicRequest(
    baseRequest({
      messages: [
        { role: "system", content: "First." },
        { role: "system", content: "Second." },
        { role: "user", content: "Hi" },
      ],
    }),
    "claude-haiku-4-5",
  ) as Record<string, unknown>;
  assert.equal(out.system, "First.\n\nSecond.");
});

test("toAnthropicRequest: omits system when no system messages are present", () => {
  const out = toAnthropicRequest(
    baseRequest({ messages: [{ role: "user", content: "Hi" }] }),
    "claude-haiku-4-5",
  ) as Record<string, unknown>;
  assert.equal(out.system, undefined);
});

test("toAnthropicRequest: emits user messages with content: string", () => {
  const out = toAnthropicRequest(
    baseRequest({ messages: [{ role: "user", content: "Hello" }] }),
    "claude-haiku-4-5",
  ) as { messages: Array<Record<string, unknown>> };
  assert.equal(out.messages.length, 1);
  assert.equal(out.messages[0]!.role, "user");
  assert.equal(out.messages[0]!.content, "Hello");
});

test("toAnthropicRequest: emits plain assistant text as content string", () => {
  const out = toAnthropicRequest(
    baseRequest({
      messages: [
        { role: "user", content: "Hi" },
        { role: "assistant", content: "Hello!" },
      ],
    }),
    "claude-haiku-4-5",
  ) as { messages: Array<Record<string, unknown>> };
  const ast = out.messages[1]!;
  assert.equal(ast.role, "assistant");
  assert.equal(ast.content, "Hello!");
});

test("toAnthropicRequest: assistant with tool_calls -> content blocks array", () => {
  const out = toAnthropicRequest(
    baseRequest({
      messages: [
        { role: "user", content: "What's the weather?" },
        {
          role: "assistant",
          content: "",
          tool_calls: [
            { id: "toolu_01", name: "get_weather", arguments: { city: "SF" } },
          ],
        },
      ],
    }),
    "claude-haiku-4-5",
  ) as { messages: Array<{ content: unknown }> };
  const ast = out.messages[1]!.content as Array<Record<string, unknown>>;
  assert.ok(Array.isArray(ast));
  assert.equal(ast.length, 1);
  assert.equal(ast[0]!.type, "tool_use");
  assert.equal(ast[0]!.id, "toolu_01");
  assert.equal(ast[0]!.name, "get_weather");
  assert.deepEqual(ast[0]!.input, { city: "SF" });
});

test("toAnthropicRequest: assistant with text AND tool_calls -> [text, tool_use] blocks", () => {
  const out = toAnthropicRequest(
    baseRequest({
      messages: [
        { role: "user", content: "Hi" },
        {
          role: "assistant",
          content: "Looking it up...",
          tool_calls: [
            { id: "toolu_99", name: "x", arguments: { q: 1 } },
          ],
        },
      ],
    }),
    "claude-haiku-4-5",
  ) as { messages: Array<{ content: unknown }> };
  const ast = out.messages[1]!.content as Array<Record<string, unknown>>;
  assert.equal(ast.length, 2);
  assert.equal(ast[0]!.type, "text");
  assert.equal(ast[0]!.text, "Looking it up...");
  assert.equal(ast[1]!.type, "tool_use");
});

test("toAnthropicRequest: tool role -> Anthropic user message with tool_result block", () => {
  const out = toAnthropicRequest(
    baseRequest({
      messages: [
        { role: "user", content: "What's the weather?" },
        {
          role: "assistant",
          content: "",
          tool_calls: [
            { id: "toolu_01", name: "get_weather", arguments: { city: "SF" } },
          ],
        },
        {
          role: "tool",
          content: "72F sunny",
          tool_call_id: "toolu_01",
        },
      ],
    }),
    "claude-haiku-4-5",
  ) as { messages: Array<{ content: unknown }> };
  assert.equal(out.messages.length, 3);
  const tr = out.messages[2]!;
  assert.equal(tr.role, "user");
  const blocks = tr.content as Array<Record<string, unknown>>;
  assert.equal(blocks.length, 1);
  assert.equal(blocks[0]!.type, "tool_result");
  assert.equal(blocks[0]!.tool_use_id, "toolu_01");
  assert.equal(blocks[0]!.content, "72F sunny");
});

test("toAnthropicRequest: emits tools[] with name + input_schema (NOT parameters)", () => {
  const out = toAnthropicRequest(
    baseRequest({
      tools: [
        {
          name: "get_weather",
          description: "Get the weather",
          parameters: {
            type: "object",
            properties: { city: { type: "string" } },
            required: ["city"],
          },
        },
      ],
    }),
    "claude-haiku-4-5",
  ) as { tools?: Array<Record<string, unknown>> };
  assert.ok(Array.isArray(out.tools));
  assert.equal(out.tools!.length, 1);
  const t = out.tools![0]!;
  assert.equal(t.name, "get_weather");
  assert.equal(t.description, "Get the weather");
  assert.ok(t.input_schema);
  assert.equal(t.parameters, undefined);
  assert.deepEqual(t.input_schema, {
    type: "object",
    properties: { city: { type: "string" } },
    required: ["city"],
  });
});

test("toAnthropicRequest: omits tools[] when no tools supplied", () => {
  const out = toAnthropicRequest(baseRequest(), "claude-haiku-4-5") as Record<string, unknown>;
  assert.equal(out.tools, undefined);
});

test("toAnthropicRequest: forwards temperature / stream when present", () => {
  const out = toAnthropicRequest(
    baseRequest({ temperature: 0.2, stream: false }),
    "claude-haiku-4-5",
  ) as Record<string, unknown>;
  assert.equal(out.temperature, 0.2);
  assert.equal(out.stream, false);
});

test("toAnthropicRequest: respects explicit maxTokens", () => {
  const out = toAnthropicRequest(
    baseRequest({ maxTokens: 128 }),
    "claude-haiku-4-5",
  ) as Record<string, unknown>;
  assert.equal(out.max_tokens, 128);
});

test("toAnthropicRequest: forwards extra fields (e.g. top_k, stop_sequences)", () => {
  const out = toAnthropicRequest(
    baseRequest({ extra: { top_k: 50, stop_sequences: ["END"] } }),
    "claude-haiku-4-5",
  ) as Record<string, unknown>;
  assert.equal(out.top_k, 50);
  assert.deepEqual(out.stop_sequences, ["END"]);
});

/* ------------------------------------------------------------------------ */
/* fromAnthropicResponse                                                   */
/* ------------------------------------------------------------------------ */

function makeAnthropicResponse(
  overrides: Partial<{
    content: unknown;
    stop_reason: string | null;
    usage: Record<string, number | undefined>;
    model: string;
    id: string;
  }> = {},
): unknown {
  const u = overrides.usage ?? {};
  return {
    id: overrides.id ?? "msg_01HZX",
    type: "message",
    role: "assistant",
    model: overrides.model ?? "claude-haiku-4-5",
    content: overrides.content ?? [{ type: "text", text: "Hello!" }],
    stop_reason: overrides.stop_reason ?? "end_turn",
    usage: {
      input_tokens: u["input_tokens"] ?? 100,
      output_tokens: u["output_tokens"] ?? 50,
      ...(u["cache_read_input_tokens"] !== undefined
        ? { cache_read_input_tokens: u["cache_read_input_tokens"] }
        : {}),
      ...(u["cache_creation_input_tokens"] !== undefined
        ? {
            cache_creation_input_tokens:
              u["cache_creation_input_tokens"],
          }
        : {}),
    },
  };
}

test("fromAnthropicResponse: text-only content -> ProviderChatResponse.content", () => {
  const raw = makeAnthropicResponse({
    content: [{ type: "text", text: "Hello!" }],
  });
  const r = fromAnthropicResponse(raw as Parameters<typeof fromAnthropicResponse>[0]);
  assert.equal(r.content, "Hello!");
  assert.equal(r.toolCalls, undefined);
  assert.equal(r.id, "msg_01HZX");
  assert.equal(r.model, "claude-haiku-4-5");
});

test("fromAnthropicResponse: concatenated text content for multi-block text", () => {
  const raw = makeAnthropicResponse({
    content: [
      { type: "text", text: "Hello" },
      { type: "text", text: ", world!" },
    ],
  });
  const r = fromAnthropicResponse(raw as Parameters<typeof fromAnthropicResponse>[0]);
  assert.equal(r.content, "Hello, world!");
});

test("fromAnthropicResponse: tool_use blocks -> toolCalls", () => {
  const raw = makeAnthropicResponse({
    content: [
      { type: "text", text: "Looking up..." },
      {
        type: "tool_use",
        id: "toolu_01",
        name: "get_weather",
        input: { city: "SF" },
      },
    ],
  });
  const r = fromAnthropicResponse(raw as Parameters<typeof fromAnthropicResponse>[0]);
  assert.equal(r.content, "Looking up...");
  assert.ok(r.toolCalls);
  assert.equal(r.toolCalls!.length, 1);
  assert.equal(r.toolCalls![0]!.id, "toolu_01");
  assert.equal(r.toolCalls![0]!.name, "get_weather");
  assert.deepEqual(r.toolCalls![0]!.arguments, { city: "SF" });
});

test("fromAnthropicResponse: tool_use with missing/empty id coerced to empty string", () => {
  const raw = makeAnthropicResponse({
    content: [{ type: "tool_use", name: "f", input: {} }],
  });
  const r = fromAnthropicResponse(raw as Parameters<typeof fromAnthropicResponse>[0]);
  assert.ok(r.toolCalls);
  assert.equal(r.toolCalls![0]!.id, "");
  assert.equal(r.toolCalls![0]!.name, "f");
});

test("fromAnthropicResponse: cache_read_input_tokens -> cacheReadTokens", () => {
  const raw = makeAnthropicResponse({
    usage: {
      input_tokens: 100,
      output_tokens: 50,
      cache_read_input_tokens: 80,
    },
  });
  const r = fromAnthropicResponse(raw as Parameters<typeof fromAnthropicResponse>[0]);
  assert.equal(r.usage.cacheReadTokens, 80);
  assert.equal(r.usage.cacheWriteTokens, undefined);
});

test("fromAnthropicResponse: cache_creation_input_tokens -> cacheWriteTokens", () => {
  const raw = makeAnthropicResponse({
    usage: {
      input_tokens: 100,
      output_tokens: 50,
      cache_creation_input_tokens: 20,
    },
  });
  const r = fromAnthropicResponse(raw as Parameters<typeof fromAnthropicResponse>[0]);
  assert.equal(r.usage.cacheWriteTokens, 20);
  assert.equal(r.usage.cacheReadTokens, undefined);
});

test("fromAnthropicResponse: usage totals fall back when provided", () => {
  const raw = makeAnthropicResponse({
    usage: { input_tokens: 100, output_tokens: 50 },
  });
  const r = fromAnthropicResponse(raw as Parameters<typeof fromAnthropicResponse>[0]);
  assert.equal(r.usage.inputTokens, 100);
  assert.equal(r.usage.outputTokens, 50);
  assert.equal(r.usage.totalTokens, 150);
});

test("fromAnthropicResponse: usage totals default to input+output when totalTokens omitted", () => {
  const raw = {
    id: "msg_x",
    type: "message",
    role: "assistant",
    model: "m",
    content: [{ type: "text", text: "ok" }],
    stop_reason: "end_turn",
    usage: { input_tokens: 7, output_tokens: 3 },
  };
  const r = fromAnthropicResponse(raw as Parameters<typeof fromAnthropicResponse>[0]);
  assert.equal(r.usage.totalTokens, 10);
});

/* ------------------------------------------------------------------------ */
/* finishReason mapping                                                    */
/* ------------------------------------------------------------------------ */

function rawWith(reason: string | null): Parameters<typeof fromAnthropicResponse>[0] {
  return {
    id: "msg_x",
    type: "message",
    role: "assistant",
    model: "m",
    content: [{ type: "text", text: "ok" }],
    stop_reason: reason,
    usage: { input_tokens: 1, output_tokens: 1 },
  };
}

test("fromAnthropicResponse: stop_reason end_turn -> end_turn", () => {
  assert.equal(fromAnthropicResponse(rawWith("end_turn")).finishReason, "end_turn");
});
test("fromAnthropicResponse: stop_reason tool_use -> tool_use", () => {
  assert.equal(fromAnthropicResponse(rawWith("tool_use")).finishReason, "tool_use");
});
test("fromAnthropicResponse: stop_reason max_tokens -> max_tokens", () => {
  assert.equal(fromAnthropicResponse(rawWith("max_tokens")).finishReason, "max_tokens");
});
test("fromAnthropicResponse: stop_reason stop_sequence -> stop", () => {
  assert.equal(fromAnthropicResponse(rawWith("stop_sequence")).finishReason, "stop");
});
test("fromAnthropicResponse: stop_reason null/undefined -> stop", () => {
  assert.equal(fromAnthropicResponse(rawWith(null)).finishReason, "stop");
});
test("fromAnthropicResponse: unknown stop_reason passes through as-is", () => {
  const r = fromAnthropicResponse(rawWith("custom_reason"));
  assert.equal(r.finishReason, "custom_reason");
});

test("fromAnthropicResponse: raw envelope is preserved on response.raw", () => {
  const raw = makeAnthropicResponse();
  const r = fromAnthropicResponse(raw as Parameters<typeof fromAnthropicResponse>[0]);
  assert.equal(r.raw, raw);
});

/* ------------------------------------------------------------------------ */
/* Provider instance behavior                                              */
/* ------------------------------------------------------------------------ */

test("AnthropicMessagesProvider: name, default fields, baseURL default", () => {
  const p = new AnthropicMessagesProvider({ baseURL: "https://example.test" });
  assert.equal(p.name, "anthropic-messages");
  assert.equal(p.defaultModel, "claude-haiku-4-5");
  assert.equal(p.apiVersion, "2023-06-01");
  assert.equal(p.timeoutMs, 30000);
  assert.equal(p.maxRetries, 2);
  assert.equal(p.baseURL, "https://example.test");
});

test("AnthropicMessagesProvider: empty baseURL falls back to api.anthropic.com", () => {
  const p = new AnthropicMessagesProvider({ baseURL: "" });
  assert.equal(p.baseURL, "https://api.anthropic.com/v1");
});

test("AnthropicMessagesProvider: applies user-supplied defaults", () => {
  const p = new AnthropicMessagesProvider({
    baseURL: "https://api.minimax.io/anthropic/v1",
    apiKey: "MINIMAX_KEY_FROM_ENV",
    defaultModel: "MiniMax-M3",
    apiVersion: "2023-06-01",
    timeoutMs: 5000,
    maxRetries: 0,
  });
  assert.equal(p.baseURL, "https://api.minimax.io/anthropic/v1");
  assert.equal(p.apiKey, "MINIMAX_KEY_FROM_ENV");
  assert.equal(p.defaultModel, "MiniMax-M3");
  assert.equal(p.apiVersion, "2023-06-01");
  assert.equal(p.timeoutMs, 5000);
  assert.equal(p.maxRetries, 0);
});

test("AnthropicMessagesProvider: chat() sends JSON to {baseURL}/messages with x-api-key", async () => {
  const originalFetch = globalThis.fetch;
  let lastUrl: string | null = null;
  let lastInit: RequestInit | null = null;
  let lastBody: unknown = null;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    lastUrl = typeof input === "string" ? input : input.toString();
    lastInit = init ?? null;
    if (typeof init?.body === "string") {
      try {
        lastBody = JSON.parse(init.body);
      } catch {
        lastBody = init.body;
      }
    }
    return new Response(
      JSON.stringify({
        id: "msg_test",
        type: "message",
        role: "assistant",
        model: "claude-haiku-4-5",
        content: [{ type: "text", text: "Hi!" }],
        stop_reason: "end_turn",
        usage: { input_tokens: 5, output_tokens: 2 },
      }),
      { status: 200, headers: { "content-type": "application/json" } },
    );
  }) as typeof fetch;
  try {
    const provider = new AnthropicMessagesProvider({
      baseURL: "https://api.minimax.io/anthropic/v1",
      apiKey: "MINIMAX_KEY_FROM_ENV",
      defaultModel: "MiniMax-M3",
    });
    const result: ProviderChatResponse = await provider.chat({
      model: "MiniMax-M3",
      messages: [{ role: "user", content: "Hi" }],
    });
    assert.equal(lastUrl, "https://api.minimax.io/anthropic/v1/messages");
    const headers = (lastInit!.headers ?? {}) as Record<string, string>;
    assert.equal(headers["x-api-key"], "MINIMAX_KEY_FROM_ENV");
    assert.equal(headers["anthropic-version"], "2023-06-01");
    assert.equal(headers["Content-Type"], "application/json");
    assert.deepEqual((lastBody as Record<string, unknown>).model, "MiniMax-M3");
    assert.deepEqual(
      (lastBody as Record<string, unknown>).messages,
      [{ role: "user", content: "Hi" }],
    );
    assert.equal(result.content, "Hi!");
    assert.equal(result.finishReason, "end_turn");
    assert.equal(result.model, "claude-haiku-4-5");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("AnthropicMessagesProvider: chat() falls back to defaultModel when request omits model", async () => {
  const originalFetch = globalThis.fetch;
  let body: Record<string, unknown> | null = null;
  globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
    if (typeof init?.body === "string") {
      try {
        body = JSON.parse(init.body);
      } catch {
        body = {};
      }
    }
    return new Response(
      JSON.stringify({
        id: "msg_t",
        type: "message",
        role: "assistant",
        model: "default-model",
        content: [{ type: "text", text: "ok" }],
        stop_reason: "end_turn",
        usage: { input_tokens: 1, output_tokens: 1 },
      }),
      { status: 200, headers: { "content-type": "application/json" } },
    );
  }) as typeof fetch;
  try {
    const provider = new AnthropicMessagesProvider({
      baseURL: "https://example.test",
      defaultModel: "default-model",
    });
    await provider.chat({ model: "", messages: [{ role: "user", content: "go" }] });
    assert.equal(body!.model, "default-model");
  } finally {
    globalThis.fetch = originalFetch;
  }
});
