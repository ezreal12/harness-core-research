/*
 * providers/openai-chat.ts — OpenAI Chat Completions API provider.
 *
 * Talks to {baseURL}/chat/completions using the well-known OpenAI
 * schema. Compatible with OpenAI, OpenRouter, Azure OpenAI (with
 * appropriate baseURL), and any other vendor that exposes the same
 * wire format.
 *
 * Uses native fetch (Node 24+). No external SDK.
 */

import type { LLMProvider } from "../interface.ts";
import type {
  ProviderChatRequest,
  ProviderChatResponse,
  ProviderTool,
  ProviderToolCall,
  ProviderMessage,
} from "../types.ts";
import { LLMError } from "../errors.ts";
import { postJson } from "./http.ts";

export interface OpenAIChatProviderOptions {
  baseURL: string;
  apiKey?: string;
  defaultModel?: string;
  timeoutMs?: number;
  maxRetries?: number;
}

interface OpenAIToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}

interface OpenAIChatRequest {
  model: string;
  messages: Array<Record<string, unknown>>;
  tools?: Array<Record<string, unknown>>;
  tool_choice?: unknown;
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

interface OpenAIChatResponse {
  id: string;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: "assistant";
      content: string | null;
      tool_calls?: OpenAIToolCall[];
    };
    finish_reason: string;
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
    prompt_tokens_details?: {
      cached_tokens?: number;
      reasoning_tokens?: number;
    };
    completion_tokens_details?: {
      reasoning_tokens?: number;
    };
  };
}

const DEFAULT_BASE_URL = "https://api.openai.com/v1";

export class OpenAIChatProvider implements LLMProvider {
  readonly name = "openai-chat";
  readonly baseURL: string;
  readonly apiKey?: string;
  readonly defaultModel: string;
  readonly timeoutMs: number;
  readonly maxRetries: number;

  constructor(opts: OpenAIChatProviderOptions) {
    this.baseURL = opts.baseURL || DEFAULT_BASE_URL;
    this.apiKey = opts.apiKey;
    this.defaultModel = opts.defaultModel ?? "gpt-4o-mini";
    this.timeoutMs = opts.timeoutMs ?? 30000;
    this.maxRetries = opts.maxRetries ?? 2;
  }

  async chat(request: ProviderChatRequest): Promise<ProviderChatResponse> {
    const model = request.model || this.defaultModel;
    const body = toOpenAIRequest(request, model);
    const raw = await postJson<OpenAIChatResponse>({
      baseURL: this.baseURL,
      path: "/chat/completions",
      apiKey: this.apiKey,
      body,
      timeoutMs: this.timeoutMs,
      maxRetries: this.maxRetries,
      providerName: this.name,
    });
    return fromOpenAIResponse(raw);
  }
}

export function toOpenAIRequest(
  request: ProviderChatRequest,
  model: string,
): OpenAIChatRequest {
  const messages = request.messages.map((m) => openAIMessage(m));
  const out: OpenAIChatRequest = {
    model,
    messages,
  };
  if (request.tools && request.tools.length > 0) {
    out.tools = request.tools.map(openAITool);
  }
  if (request.temperature !== undefined) out.temperature = request.temperature;
  if (request.maxTokens !== undefined) out.max_tokens = request.maxTokens;
  if (request.stream !== undefined) out.stream = request.stream;
  return out;
}

function openAIMessage(m: ProviderMessage): Record<string, unknown> {
  const out: Record<string, unknown> = { role: m.role, content: m.content };
  if (m.role === "tool" && m.tool_call_id) {
    out.tool_call_id = m.tool_call_id;
  }
  if (m.role === "assistant" && m.tool_calls && m.tool_calls.length > 0) {
    out.tool_calls = m.tool_calls.map((tc) => ({
      id: tc.id,
      type: "function",
      function: {
        name: tc.name,
        arguments: JSON.stringify(tc.arguments ?? {}),
      },
    }));
  }
  return out;
}

function openAITool(t: ProviderTool): Record<string, unknown> {
  return {
    type: "function",
    function: {
      name: t.name,
      description: t.description ?? "",
      parameters: t.parameters,
    },
  };
}

export function fromOpenAIResponse(raw: OpenAIChatResponse): ProviderChatResponse {
  const first = raw.choices?.[0];
  if (!first) {
    throw new LLMError("openai-chat: response has no choices", 502, "openai-chat", raw);
  }
  const msg = first.message;
  const content = typeof msg.content === "string" ? msg.content : "";
  const toolCalls: ProviderToolCall[] | undefined = msg.tool_calls?.map((tc) => ({
    id: tc.id,
    name: tc.function.name,
    arguments: safeParseArgs(tc.function.arguments),
  }));
  const usage = raw.usage ?? {};
  const inputTokens = usage.prompt_tokens ?? 0;
  const outputTokens = usage.completion_tokens ?? 0;
  const usageOut: ProviderChatResponse["usage"] = {
    inputTokens,
    outputTokens,
    totalTokens: usage.total_tokens ?? inputTokens + outputTokens,
  };
  if (usage.prompt_tokens_details?.cached_tokens !== undefined) {
    usageOut.cacheReadTokens = usage.prompt_tokens_details.cached_tokens;
  }
  const reasoning =
    usage.completion_tokens_details?.reasoning_tokens ??
    usage.prompt_tokens_details?.reasoning_tokens;
  if (reasoning !== undefined) usageOut.reasoningTokens = reasoning;
  return {
    id: raw.id,
    model: raw.model,
    content,
    toolCalls,
    finishReason: mapFinishReason(first.finish_reason),
    usage: usageOut,
    raw,
  };
}

function mapFinishReason(reason: string | undefined): ProviderChatResponse["finishReason"] {
  switch (reason) {
    case "stop":
      return "stop";
    case "length":
      return "max_tokens";
    case "tool_calls":
      return "tool_use";
    case "content_filter":
      return "error";
    default:
      return reason ?? "stop";
  }
}

function safeParseArgs(s: string): Record<string, unknown> {
  if (!s) return {};
  try {
    const v = JSON.parse(s);
    return v && typeof v === "object" && !Array.isArray(v)
      ? (v as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}
