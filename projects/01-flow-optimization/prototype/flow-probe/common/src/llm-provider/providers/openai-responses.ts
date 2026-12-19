/*
 * providers/openai-responses.ts — OpenAI Responses API provider.
 *
 * Talks to {baseURL}/responses using the OpenAI Responses schema
 * (input as string-or-array of input items, instructions as a
 * separate field, function_call outputs as input items).
 *
 * Used by Pi and any other adapter that targets the Responses API
 * rather than Chat Completions.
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

export interface OpenAIResponsesProviderOptions {
  baseURL: string;
  apiKey?: string;
  defaultModel?: string;
  timeoutMs?: number;
  maxRetries?: number;
}

interface ResponsesRequest {
  model: string;
  input: unknown;
  instructions?: string;
  tools?: Array<Record<string, unknown>>;
  temperature?: number;
  max_output_tokens?: number;
  stream?: boolean;
}

interface ResponsesOutputItem {
  type: string;
  id?: string;
  call_id?: string;
  name?: string;
  arguments?: string;
  content?: Array<{ type: string; text?: string }>;
  role?: string;
  status?: string;
}

interface ResponsesResponse {
  id: string;
  model: string;
  status?: string;
  output?: ResponsesOutputItem[];
  usage?: {
    input_tokens?: number;
    output_tokens?: number;
    total_tokens?: number;
    input_tokens_details?: { cached_tokens?: number };
    output_tokens_details?: { reasoning_tokens?: number };
  };
}

const DEFAULT_BASE_URL = "https://api.openai.com/v1";

export class OpenAIResponsesProvider implements LLMProvider {
  readonly name = "openai-responses";
  readonly baseURL: string;
  readonly apiKey?: string;
  readonly defaultModel: string;
  readonly timeoutMs: number;
  readonly maxRetries: number;

  constructor(opts: OpenAIResponsesProviderOptions) {
    this.baseURL = opts.baseURL || DEFAULT_BASE_URL;
    this.apiKey = opts.apiKey;
    this.defaultModel = opts.defaultModel ?? "gpt-4o-mini";
    this.timeoutMs = opts.timeoutMs ?? 30000;
    this.maxRetries = opts.maxRetries ?? 2;
  }

  async chat(request: ProviderChatRequest): Promise<ProviderChatResponse> {
    const model = request.model || this.defaultModel;
    const body = toResponsesRequest(request, model);
    const raw = await postJson<ResponsesResponse>({
      baseURL: this.baseURL,
      path: "/responses",
      apiKey: this.apiKey,
      body,
      timeoutMs: this.timeoutMs,
      maxRetries: this.maxRetries,
      providerName: this.name,
    });
    return fromResponsesResponse(raw);
  }
}

export function toResponsesRequest(
  request: ProviderChatRequest,
  model: string,
): ResponsesRequest {
  const systemMessages = request.messages.filter((m) => m.role === "system");
  const instructions =
    systemMessages.length === 0
      ? undefined
      : systemMessages.map((m) => m.content).join("\n\n");

  const input: unknown[] = [];
  for (const m of request.messages) {
    if (m.role === "system") continue;
    if (m.role === "tool") {
      input.push({
        type: "function_call_output",
        call_id: m.tool_call_id ?? "",
        output: m.content,
      });
      continue;
    }
    if (m.role === "assistant" && m.tool_calls && m.tool_calls.length > 0) {
      for (const tc of m.tool_calls) {
        input.push({
          type: "function_call",
          call_id: tc.id,
          name: tc.name,
          arguments: JSON.stringify(tc.arguments ?? {}),
        });
      }
      if (m.content) {
        input.push({
          type: "message",
          role: "assistant",
          content: [{ type: "output_text", text: m.content }],
        });
      }
      continue;
    }
    input.push({
      type: "message",
      role: m.role,
      content:
        m.role === "assistant"
          ? [{ type: "output_text", text: m.content }]
          : [{ type: "input_text", text: m.content }],
    });
  }

  const out: ResponsesRequest = { model, input };
  if (instructions !== undefined) out.instructions = instructions;
  if (request.tools && request.tools.length > 0) {
    out.tools = request.tools.map(responsesTool);
  }
  if (request.temperature !== undefined) out.temperature = request.temperature;
  if (request.maxTokens !== undefined) out.max_output_tokens = request.maxTokens;
  if (request.stream !== undefined) out.stream = request.stream;
  return out;
}

function responsesTool(t: ProviderTool): Record<string, unknown> {
  return {
    type: "function",
    name: t.name,
    description: t.description ?? "",
    parameters: t.parameters,
  };
}

export function fromResponsesResponse(raw: ResponsesResponse): ProviderChatResponse {
  const output = raw.output ?? [];
  let content = "";
  const toolCalls: ProviderToolCall[] = [];
  for (const item of output) {
    if (item.type === "message") {
      for (const part of item.content ?? []) {
        if (part.type === "output_text" || part.type === "text") {
          content += part.text ?? "";
        }
      }
    } else if (item.type === "function_call") {
      toolCalls.push({
        id: item.call_id ?? item.id ?? "",
        name: item.name ?? "",
        arguments: safeParseArgs(item.arguments),
      });
    }
  }
  const usage = raw.usage ?? {};
  const inputTokens = usage.input_tokens ?? 0;
  const outputTokens = usage.output_tokens ?? 0;
  const usageOut: ProviderChatResponse["usage"] = {
    inputTokens,
    outputTokens,
    totalTokens: usage.total_tokens ?? inputTokens + outputTokens,
  };
  if (usage.input_tokens_details?.cached_tokens !== undefined) {
    usageOut.cacheReadTokens = usage.input_tokens_details.cached_tokens;
  }
  if (usage.output_tokens_details?.reasoning_tokens !== undefined) {
    usageOut.reasoningTokens = usage.output_tokens_details.reasoning_tokens;
  }
  const finishReason = inferFinishReason(raw, toolCalls.length > 0);
  return {
    id: raw.id,
    model: raw.model,
    content,
    toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
    finishReason,
    usage: usageOut,
    raw,
  };
}

function inferFinishReason(
  raw: ResponsesResponse,
  hasToolCalls: boolean,
): ProviderChatResponse["finishReason"] {
  if (raw.status === "incomplete") return "max_tokens";
  if (hasToolCalls) return "tool_use";
  if (raw.status === "completed") return "stop";
  return raw.status ?? "stop";
}

function safeParseArgs(s: string | undefined): Record<string, unknown> {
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
