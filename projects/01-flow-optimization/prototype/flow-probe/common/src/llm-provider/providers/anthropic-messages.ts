/*
 * providers/anthropic-messages.ts — Anthropic Messages API provider.
 *
 * Anthropic is the protocol MiniMax uses (it exposes its models
 * behind an Anthropic-compatible endpoint), so getting this right
 * is the highest-priority piece of the abstraction.
 *
 * Wire format quirks worth remembering:
 *   - `system` is a TOP-LEVEL field, not a message role.
 *     Multiple system messages we receive are joined with "\n\n".
 *   - Tools use `input_schema` (JSON Schema), not `parameters`.
 *   - Response content is an ARRAY of typed blocks: `text`, `tool_use`,
 *     `image`, etc. We extract text into `content` and tool_use blocks
 *     into `toolCalls`.
 *   - Stop reasons: end_turn, max_tokens, tool_use, stop_sequence.
 *   - Usage exposes cache_read_input_tokens / cache_creation_input_tokens,
 *     which we surface as cacheReadTokens / cacheWriteTokens.
 *
 * Auth header: `x-api-key: <KEY>` + `anthropic-version: 2023-06-01`.
 */

import type { LLMProvider } from "../interface.ts";
import type {
  ProviderChatRequest,
  ProviderChatResponse,
  ProviderMessage,
  ProviderTool,
  ProviderToolCall,
} from "../types.ts";
import { LLMError } from "../errors.ts";
import { postJson } from "./http.ts";

export interface AnthropicMessagesProviderOptions {
  baseURL: string;
  apiKey?: string;
  defaultModel?: string;
  timeoutMs?: number;
  maxRetries?: number;
  /** Override the Anthropic API version header. */
  apiVersion?: string;
}

interface AnthropicMessage {
  role: "user" | "assistant";
  content:
    | string
    | Array<Record<string, unknown>>;
}

interface AnthropicTool {
  name: string;
  description?: string;
  input_schema: Record<string, unknown>;
}

interface AnthropicRequest {
  model: string;
  messages: AnthropicMessage[];
  system?: string;
  tools?: AnthropicTool[];
  max_tokens: number;
  temperature?: number;
  stream?: boolean;
}

interface AnthropicResponse {
  id: string;
  type: "message";
  role: "assistant";
  content: Array<{
    type: string;
    text?: string;
    id?: string;
    name?: string;
    input?: unknown;
  }>;
  stop_reason: string | null;
  usage: {
    input_tokens: number;
    output_tokens: number;
    cache_read_input_tokens?: number;
    cache_creation_input_tokens?: number;
  };
  model: string;
}

const DEFAULT_BASE_URL = "https://api.anthropic.com/v1";
const DEFAULT_API_VERSION = "2023-06-01";
const DEFAULT_MAX_TOKENS = 4096;

export class AnthropicMessagesProvider implements LLMProvider {
  readonly name = "anthropic-messages";
  readonly baseURL: string;
  readonly apiKey?: string;
  readonly defaultModel: string;
  readonly timeoutMs: number;
  readonly maxRetries: number;
  readonly apiVersion: string;

  constructor(opts: AnthropicMessagesProviderOptions) {
    this.baseURL = opts.baseURL || DEFAULT_BASE_URL;
    this.apiKey = opts.apiKey;
    this.defaultModel = opts.defaultModel ?? "claude-haiku-4-5";
    this.timeoutMs = opts.timeoutMs ?? 30000;
    this.maxRetries = opts.maxRetries ?? 2;
    this.apiVersion = opts.apiVersion ?? DEFAULT_API_VERSION;
  }

  async chat(request: ProviderChatRequest): Promise<ProviderChatResponse> {
    const model = request.model || this.defaultModel;
    const body = toAnthropicRequest(request, model);
    const raw = await postJson<AnthropicResponse>({
      baseURL: this.baseURL,
      path: "/messages",
      apiKey: this.apiKey,
      body,
      timeoutMs: this.timeoutMs,
      maxRetries: this.maxRetries,
      providerName: this.name,
      extraHeaders: {
        "anthropic-version": this.apiVersion,
        ...(this.apiKey ? { "x-api-key": this.apiKey } : {}),
      },
    });
    return fromAnthropicResponse(raw);
  }
}

/**
 * Convert a ProviderChatRequest to the Anthropic Messages wire format.
 *
 * Exported (not just a private helper) because the test suite asserts
 * the exact shape.
 */
export function toAnthropicRequest(
  request: ProviderChatRequest,
  model: string,
): AnthropicRequest {
  const systemMessages = request.messages.filter((m) => m.role === "system");
  const system =
    systemMessages.length === 0
      ? undefined
      : systemMessages.map((m) => m.content).join("\n\n");

  const messages: AnthropicMessage[] = [];
  for (const m of request.messages) {
    if (m.role === "system") continue;
    if (m.role === "tool") {
      // Anthropic represents tool results as user-role messages with a
      // tool_result content block.
      messages.push({
        role: "user",
        content: [
          {
            type: "tool_result",
            tool_use_id: m.tool_call_id ?? "",
            content: m.content,
          },
        ],
      });
      continue;
    }
    if (m.role === "assistant" && m.tool_calls && m.tool_calls.length > 0) {
      const blocks: Array<Record<string, unknown>> = [];
      if (m.content) {
        blocks.push({ type: "text", text: m.content });
      }
      for (const tc of m.tool_calls) {
        blocks.push({
          type: "tool_use",
          id: tc.id,
          name: tc.name,
          input: tc.arguments ?? {},
        });
      }
      messages.push({ role: "assistant", content: blocks });
      continue;
    }
    messages.push({ role: m.role as "user" | "assistant", content: m.content });
  }

  const out: AnthropicRequest = {
    model,
    messages,
    max_tokens: request.maxTokens ?? DEFAULT_MAX_TOKENS,
  };
  if (system !== undefined) out.system = system;
  if (request.tools && request.tools.length > 0) {
    out.tools = request.tools.map(anthropicTool);
  }
  if (request.temperature !== undefined) out.temperature = request.temperature;
  if (request.stream !== undefined) out.stream = request.stream;
  if (request.extra) {
    for (const [k, v] of Object.entries(request.extra)) {
      (out as Record<string, unknown>)[k] = v;
    }
  }
  return out;
}

function anthropicTool(t: ProviderTool): AnthropicTool {
  const tool: AnthropicTool = {
    name: t.name,
    input_schema: t.parameters,
  };
  if (t.description !== undefined) tool.description = t.description;
  return tool;
}

/**
 * Convert an Anthropic response to the provider-neutral shape.
 *
 * Exported because the test suite asserts the exact mapping
 * (tool_use → toolCalls, end_turn → "end_turn", etc.).
 */
export function fromAnthropicResponse(raw: AnthropicResponse): ProviderChatResponse {
  let content = "";
  const toolCalls: ProviderToolCall[] = [];
  for (const block of raw.content ?? []) {
    if (block.type === "text" && typeof block.text === "string") {
      content += block.text;
    } else if (block.type === "tool_use") {
      toolCalls.push({
        id: block.id ?? "",
        name: block.name ?? "",
        arguments:
          block.input && typeof block.input === "object" && !Array.isArray(block.input)
            ? (block.input as Record<string, unknown>)
            : {},
      });
    }
  }
  const usage = raw.usage;
  const usageOut: ProviderChatResponse["usage"] = {
    inputTokens: usage?.input_tokens ?? 0,
    outputTokens: usage?.output_tokens ?? 0,
    totalTokens: (usage?.input_tokens ?? 0) + (usage?.output_tokens ?? 0),
  };
  if (usage?.cache_read_input_tokens !== undefined) {
    usageOut.cacheReadTokens = usage.cache_read_input_tokens;
  }
  if (usage?.cache_creation_input_tokens !== undefined) {
    usageOut.cacheWriteTokens = usage.cache_creation_input_tokens;
  }
  return {
    id: raw.id,
    model: raw.model,
    content,
    toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
    finishReason: mapStopReason(raw.stop_reason),
    usage: usageOut,
    raw,
  };
}

function mapStopReason(reason: string | null | undefined): ProviderChatResponse["finishReason"] {
  switch (reason) {
    case "end_turn":
      return "end_turn";
    case "tool_use":
      return "tool_use";
    case "max_tokens":
      return "max_tokens";
    case "stop_sequence":
      return "stop";
    case null:
    case undefined:
    case "":
      return "stop";
    default:
      return reason;
  }
}
