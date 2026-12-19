/*
 * types.ts — provider-neutral LLM message / request / response types.
 *
 * Adapters and the eval-runner talk to LLMProvider using these shapes.
 * Each provider module is responsible for converting these to/from its
 * wire format (OpenAI chat, OpenAI responses, Anthropic messages).
 *
 * Keep this file dependency-free — no Node built-ins, no imports.
 */

export interface ProviderMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  /** Required when role === "tool". */
  tool_call_id?: string;
  /** Emitted by the assistant when the model invokes tools. */
  tool_calls?: ProviderToolCall[];
}

export interface ProviderTool {
  name: string;
  description?: string;
  /** JSON Schema object describing the tool's parameters. */
  parameters: Record<string, unknown>;
}

export interface ProviderToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
}

export interface ProviderChatRequest {
  model: string;
  messages: ProviderMessage[];
  tools?: ProviderTool[];
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
  /**
   * Provider-specific passthrough. For example, Anthropic needs `system`
   * as a top-level field; some providers need `top_k`, `stop_sequences`,
   * or vendor-specific beta headers. Keys here are forwarded verbatim.
   */
  extra?: Record<string, unknown>;
}

export interface ProviderUsage {
  inputTokens: number;
  outputTokens: number;
  /** Anthropic: cache_read_input_tokens. */
  cacheReadTokens?: number;
  /** Anthropic: cache_creation_input_tokens. */
  cacheWriteTokens?: number;
  /** Anthropic extended thinking + o-series reasoning. */
  reasoningTokens?: number;
  totalTokens?: number;
}

export type ProviderFinishReason =
  | "end_turn"
  | "tool_use"
  | "max_tokens"
  | "stop"
  | "error"
  | (string & {});

export interface ProviderChatResponse {
  id: string;
  model: string;
  content: string;
  toolCalls?: ProviderToolCall[];
  finishReason: ProviderFinishReason;
  usage: ProviderUsage;
  /** Raw provider response for debugging / logging. */
  raw?: unknown;
}

export interface ProviderChatChunk {
  delta: { content?: string; toolCalls?: ProviderToolCall[] };
  finishReason?: ProviderFinishReason;
  usage?: ProviderUsage;
}
