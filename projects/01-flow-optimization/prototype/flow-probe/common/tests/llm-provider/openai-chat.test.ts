/*
 * openai-chat.test.ts — verify OpenAI Chat Completions conversion.
 *
 * We don't hit the real OpenAI API. Instead we spin up a tiny
 * in-process HTTP server (Node's `node:http`) that records the
 * request body and returns a canned response. This exercises
 * the full code path: fetch → JSON → response mapping.
 */

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import {
  OpenAIChatProvider,
  toOpenAIRequest,
  fromOpenAIResponse,
} from "../../src/llm-provider/providers/openai-chat.ts";
import { LLMAuthError, LLMRateLimitError, LLMError } from "../../src/llm-provider/errors.ts";

interface RecordedRequest {
  method: string;
  path: string;
  headers: Record<string, string>;
  body: unknown;
}

let server: ReturnType<typeof createServer>;
let baseURL = "";
let lastReq: RecordedRequest | undefined;

function startServer(handler: (req: RecordedRequest, res: ServerResponse) => void) {
  return new Promise<{ server: ReturnType<typeof createServer>; baseURL: string }>(
    (resolve) => {
      const srv = createServer((req: IncomingMessage, res: ServerResponse) => {
        const chunks: Buffer[] = [];
        req.on("data", (c: Buffer) => chunks.push(c));
        req.on("end", () => {
          const raw = Buffer.concat(chunks).toString("utf8");
          let body: unknown = raw;
          try {
            body = raw.length > 0 ? JSON.parse(raw) : null;
          } catch {
            /* leave as text */
          }
          const recorded: RecordedRequest = {
            method: req.method ?? "",
            path: req.url ?? "",
            headers: req.headers as Record<string, string>,
            body,
          };
          lastReq = recorded;
          handler(recorded, res);
        });
      });
      srv.listen(0, "127.0.0.1", () => {
        const addr = srv.address() as AddressInfo;
        resolve({
          server: srv,
          baseURL: `http://127.0.0.1:${addr.port}`,
        });
      });
    },
  );
}

before(async () => {
  const r = await startServer((req, res) => {
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(
      JSON.stringify({
        id: "chatcmpl-test",
        object: "chat.completion",
        created: 0,
        model: req.body && typeof req.body === "object" ? (req.body as { model?: string }).model ?? "m" : "m",
        choices: [
          {
            index: 0,
            message: {
              role: "assistant",
              content: "hi back",
            },
            finish_reason: "stop",
          },
        ],
        usage: {
          prompt_tokens: 11,
          completion_tokens: 5,
          total_tokens: 16,
        },
      }),
    );
  });
  server = r.server;
  baseURL = r.baseURL;
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

test("openai-chat: chat hits /chat/completions with POST + JSON", async () => {
  const p = new OpenAIChatProvider({ baseURL, apiKey: "sk-test", defaultModel: "m" });
  const r = await p.chat({
    model: "m",
    messages: [{ role: "user", content: "hi" }],
  });
  assert.equal(r.id, "chatcmpl-test");
  assert.equal(r.content, "hi back");
  assert.equal(r.finishReason, "stop");
  assert.equal(r.usage.inputTokens, 11);
  assert.equal(r.usage.outputTokens, 5);
  assert.equal(r.usage.totalTokens, 16);
  assert.equal(lastReq?.method, "POST");
  assert.equal(lastReq?.path, "/chat/completions");
  assert.equal(lastReq?.headers["authorization"], "Bearer sk-test");
});

test("openai-chat: toOpenAIRequest builds messages + tools", () => {
  const req = toOpenAIRequest(
    {
      model: "m",
      messages: [
        { role: "system", content: "sys" },
        { role: "user", content: "hi" },
      ],
      tools: [{ name: "f", parameters: { type: "object" } }],
      temperature: 0.5,
      maxTokens: 64,
    },
    "m",
  );
  assert.equal(req.model, "m");
  assert.equal(req.messages.length, 2);
  assert.equal(req.messages[0]?.role, "system");
  assert.equal(req.tools?.length, 1);
  assert.equal((req.tools?.[0] as { function?: { name?: string } })?.function?.name, "f");
  assert.equal(req.temperature, 0.5);
  assert.equal(req.max_tokens, 64);
});

test("openai-chat: fromOpenAIResponse maps tool_calls", () => {
  const r = fromOpenAIResponse({
    id: "x",
    object: "chat.completion",
    created: 0,
    model: "m",
    choices: [
      {
        index: 0,
        message: {
          role: "assistant",
          content: null,
          tool_calls: [
            {
              id: "call_1",
              type: "function",
              function: {
                name: "f",
                arguments: '{"a":1}',
              },
            },
          ],
        },
        finish_reason: "tool_calls",
      },
    ],
    usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
  });
  assert.equal(r.content, "");
  assert.equal(r.finishReason, "tool_use");
  assert.equal(r.toolCalls?.length, 1);
  assert.equal(r.toolCalls?.[0]?.name, "f");
  assert.deepEqual(r.toolCalls?.[0]?.arguments, { a: 1 });
});

test("openai-chat: fromOpenAIResponse maps length → max_tokens", () => {
  const r = fromOpenAIResponse({
    id: "x",
    object: "chat.completion",
    created: 0,
    model: "m",
    choices: [
      {
        index: 0,
        message: { role: "assistant", content: "trunc" },
        finish_reason: "length",
      },
    ],
    usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
  });
  assert.equal(r.finishReason, "max_tokens");
});

test("openai-chat: 401 → LLMAuthError (no retry)", async () => {
  const r = await startServer((req, res) => {
    res.statusCode = 401;
    res.end("unauthorized");
  });
  try {
    const p = new OpenAIChatProvider({
      baseURL: r.baseURL,
      apiKey: "k",
      maxRetries: 5,
    });
    await assert.rejects(
      () =>
        p.chat({ model: "m", messages: [{ role: "user", content: "x" }] }),
      (err: unknown) => err instanceof LLMAuthError,
    );
  } finally {
    await new Promise<void>((resolve) => r.server.close(() => resolve()));
  }
});

test("openai-chat: 429 → LLMRateLimitError after exhausting retries", async () => {
  let attempts = 0;
  const r = await startServer((req, res) => {
    attempts++;
    res.statusCode = 429;
    res.end("slow down");
  });
  try {
    const p = new OpenAIChatProvider({
      baseURL: r.baseURL,
      apiKey: "k",
      maxRetries: 2,
      timeoutMs: 1000,
    });
    await assert.rejects(
      () =>
        p.chat({ model: "m", messages: [{ role: "user", content: "x" }] }),
      (err: unknown) => err instanceof LLMRateLimitError,
    );
    assert.equal(attempts, 3); // 1 initial + 2 retries
  } finally {
    await new Promise<void>((resolve) => r.server.close(() => resolve()));
  }
});

test("openai-chat: 500 retries then succeeds", async () => {
  let attempts = 0;
  const r = await startServer((req, res) => {
    attempts++;
    if (attempts < 2) {
      res.statusCode = 500;
      res.end("boom");
    } else {
      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify({
          id: "ok",
          object: "chat.completion",
          created: 0,
          model: "m",
          choices: [
            {
              index: 0,
              message: { role: "assistant", content: "ok" },
              finish_reason: "stop",
            },
          ],
          usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
        }),
      );
    }
  });
  try {
    const p = new OpenAIChatProvider({
      baseURL: r.baseURL,
      apiKey: "k",
      maxRetries: 3,
      timeoutMs: 1000,
    });
    const res = await p.chat({
      model: "m",
      messages: [{ role: "user", content: "x" }],
    });
    assert.equal(res.content, "ok");
    assert.equal(attempts, 2);
  } finally {
    await new Promise<void>((resolve) => r.server.close(() => resolve()));
  }
});

test("openai-chat: empty apiKey skips Authorization header", async () => {
  const p = new OpenAIChatProvider({ baseURL, defaultModel: "m" });
  await p.chat({ model: "m", messages: [{ role: "user", content: "x" }] });
  assert.equal(lastReq?.headers["authorization"], undefined);
});
