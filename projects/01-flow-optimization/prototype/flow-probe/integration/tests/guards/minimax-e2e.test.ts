/*
 * minimax-e2e.test.ts — live end-to-end test for the MiniMax provider.
 *
 * MiniMax exposes its models behind an Anthropic-compatible endpoint
 * (api.minimax.io/anthropic/v1). FlowProbe's `AnthropicMessagesProvider`
 * reaches it through the `anthropic-messages` provider name.
 *
 * The test is gated on `process.env.MINIMAX_API_KEY`:
 *   - present:  run a single chat request and verify the response shape
 *   - missing:  skip with a clear message; never hard-code a key.
 *
 * Run with:
 *   MINIMAX_API_KEY=sk-... node --test \
 *     prototype/flow-probe/integration/tests/guards/minimax-e2e.test.ts
 *
 * CI runs without the env var land in the skip path automatically.
 */

import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import { createProvider, detectConfigFromEnv } from "../../../common/src/llm-provider/index.ts";

const HAS_KEY = typeof process.env["MINIMAX_API_KEY"] === "string" &&
  process.env["MINIMAX_API_KEY"]!.length > 0;

/* Skip helpers — never throw on missing key. */
const tIf = (cond: boolean): typeof it =>
  ((name: string, fn: () => Promise<void> | void) =>
    cond ? it(name, fn) : it.skip(name, () => undefined)) as unknown as typeof it;

before(() => {
  if (!HAS_KEY) {
    // eslint-disable-next-line no-console
    console.warn(
      "[minimax-e2e] MINIMAX_API_KEY not set — skipping live round-trip. " +
        "Set MINIMAX_API_KEY in your environment to enable this test.",
    );
  }
});

describe("minimax-e2e: env gating", () => {
  it("detects MINIMAX_API_KEY presence / absence correctly", () => {
    if (!HAS_KEY) {
      assert.equal(
        process.env["MINIMAX_API_KEY"],
        undefined,
        "MINIMAX_API_KEY must be unset for the skip path",
      );
      const cfg = detectConfigFromEnv();
      const isMinimax =
        cfg.provider === "anthropic-messages" &&
        cfg.baseURL === "https://api.minimax.io/anthropic/v1";
      assert.equal(
        isMinimax,
        false,
        "without MINIMAX_API_KEY, detectConfigFromEnv must not pick the MiniMax endpoint",
      );
    } else {
      assert.notEqual(process.env["MINIMAX_API_KEY"], undefined);
      assert.ok(process.env["MINIMAX_API_KEY"]!.length > 0);
    }
  });
});

describe("minimax-e2e: live round-trip (skipped without MINIMAX_API_KEY)", () => {
  const itIfKey = tIf(HAS_KEY);

  itIfKey(
    "creates an AnthropicMessagesProvider aimed at api.minimax.io/anthropic/v1",
    () => {
      const cfg = detectConfigFromEnv();
      assert.equal(cfg.provider, "anthropic-messages");
      assert.equal(cfg.baseURL, "https://api.minimax.io/anthropic/v1");
      assert.ok(cfg.apiKey, "API key must be loaded from MINIMAX_API_KEY");
      const provider = createProvider(cfg);
      assert.equal(provider.name, "anthropic-messages");
    },
  );

  itIfKey(
    "chat() returns a structurally valid ProviderChatResponse",
    async () => {
      const cfg = detectConfigFromEnv();
      const provider = createProvider({
        ...cfg,
        timeoutMs: 20000,
        maxRetries: 1,
      });
      const response = await provider.chat({
        model: cfg.defaultModel ?? "MiniMax-M3",
        messages: [
          { role: "user", content: "Reply with the single word: pong" },
        ],
        maxTokens: 32,
        temperature: 0,
      });
      assert.ok(response.id.length > 0, "response.id should be non-empty");
      assert.ok(response.model.length > 0, "response.model should be non-empty");
      assert.ok(
        typeof response.content === "string",
        `response.content must be a string, got ${typeof response.content}`,
      );
      assert.ok(response.content.length > 0, "response.content should be non-empty");
      assert.ok(response.usage.inputTokens >= 0);
      assert.ok(response.usage.outputTokens >= 0);
      assert.ok(
        ["end_turn", "stop", "tool_use", "max_tokens", "error"].includes(
          String(response.finishReason),
        ),
        `finishReason ${String(response.finishReason)} is in an unexpected shape`,
      );
    },
  );
});
