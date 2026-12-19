/*
 * providers/mock.ts — deterministic canned-response provider.
 *
 * Used for replay tests, offline dev, and CI environments where no
 * API keys are configured. Output is fully deterministic given the
 * same request shape, so adapter byte-stability tests can hash it.
 *
 * Behaviour:
 *   - Echoes back the last user message (or a deterministic string
 *     when no user message is present).
 *   - If `tools` is supplied, the model "decides" to call the first
 *     tool with empty arguments — gives callers a way to exercise
 *     the tool-use path without hitting a real network.
 *   - `usage` is a fixed token estimate derived from message length
 *     so output hashes still vary by input.
 */

import { createHash } from "node:crypto";
import type { LLMProvider } from "../interface.ts";
import type {
  ProviderChatRequest,
  ProviderChatResponse,
  ProviderToolCall,
} from "../types.ts";

function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

function deterministicContent(req: ProviderChatRequest): string {
  const lastUser = [...req.messages].reverse().find((m) => m.role === "user");
  const base = lastUser?.content ?? "";
  const seed = req.model;
  const hash = createHash("sha256")
    .update(`${seed}|${base}|${req.messages.length}`)
    .digest("hex")
    .slice(0, 8);
  return `[mock:${req.model}] ${base} (#${hash})`;
}

function maybeToolCall(req: ProviderChatRequest): ProviderToolCall[] | undefined {
  if (!req.tools || req.tools.length === 0) return undefined;
  const first = req.tools[0];
  if (!first) return undefined;
  return [
    {
      id: "call_mock_" + createHash("sha256").update(first.name).digest("hex").slice(0, 16),
      name: first.name,
      arguments: {},
    },
  ];
}

export class MockProvider implements LLMProvider {
  readonly name = "mock";
  readonly defaultModel: string;

  constructor(defaultModel: string = "mock-model-v1") {
    this.defaultModel = defaultModel;
  }

  async chat(request: ProviderChatRequest): Promise<ProviderChatResponse> {
    const model = request.model || this.defaultModel;
    const content = deterministicContent({ ...request, model });
    const tcs = maybeToolCall(request);
    const totalInput = request.messages.reduce(
      (n, m) => n + estimateTokens(m.content),
      0,
    );
    const finishReason: ProviderChatResponse["finishReason"] = tcs
      ? "tool_use"
      : "stop";
    const id =
      "mock_" +
      createHash("sha256")
        .update(`${model}|${content}|${request.messages.length}`)
        .digest("hex")
        .slice(0, 24);
    return {
      id,
      model,
      content,
      toolCalls: tcs,
      finishReason,
      usage: {
        inputTokens: totalInput,
        outputTokens: estimateTokens(content),
        totalTokens: totalInput + estimateTokens(content),
      },
      raw: { provider: "mock", request: { model } },
    };
  }
}
