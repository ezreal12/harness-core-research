/**
 * Type definitions for the FlowProbe mock LLM server.
 *
 * Covers the subset of the OpenAI Chat Completions API and OpenAI
 * Responses API that the mock server actually emits/accepts. Adapter
 * implementations send requests against `/v1/chat/completions`
 * (Hermes-style) or `/v1/responses` (Pi's Responses API path);
 * byte-stable replay requires the response shape to be OpenAI-compatible.
 */

export type ChatRole = "system" | "user" | "assistant" | "tool" | "developer";

export interface ContentPartText {
  type: "text" | "input_text" | "output_text";
  text: string;
}

export type MessageContent = string | ContentPartText[] | null;

export interface ChatToolCall {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
}

export interface ChatMessage {
  role: ChatRole;
  content: MessageContent;
  name?: string;
  tool_call_id?: string;
  tool_calls?: ChatToolCall[];
}

export interface ToolSpecFunction {
  name: string;
  description?: string;
  parameters?: unknown;
  strict?: boolean;
}

export interface ToolSpec {
  type: "function";
  function: ToolSpecFunction;
}

export interface ChatRequest {
  model?: string;
  messages?: ChatMessage[];
  tools?: ToolSpec[];
  tool_choice?: unknown;
  temperature?: number;
  top_p?: number;
  max_tokens?: number;
  stream?: boolean;
  /**
   * OpenAI Responses API path uses `input` instead of `messages`.
   * The mock server accepts the same body on `/v1/responses`.
   */
  input?: string | ResponseInputItem[];
  /** Some Responses API requests also carry an `instructions` system prompt. */
  instructions?: string;
  /** Allow vendor-specific extensions without losing type safety. */
  [k: string]: unknown;
}

export interface ResponseInputItem {
  type: "message" | "function_call" | "function_call_output" | "reasoning";
  role?: ChatRole;
  content?: string | ContentPartText[];
  call_id?: string;
  name?: string;
  arguments?: string;
  output?: string;
}

/* ----------------------------- Responses ------------------------------- */

export type ResponseOutputItem =
  | {
      type: "message";
      id: string;
      role: "assistant";
      status: "completed" | "in_progress";
      content: ContentPartText[];
    }
  | {
      type: "function_call";
      id: string;
      call_id: string;
      name: string;
      arguments: string;
      status: "completed" | "in_progress";
    };

export interface ResponsesResponse {
  id: string;
  object: "response";
  created: number;
  model: string;
  status: "completed";
  output: ResponseOutputItem[];
  usage: Usage;
}

/* --------------------------- Chat response ---------------------------- */

export type FinishReason = "stop" | "length" | "tool_calls" | "content_filter";

export interface ChatChoice {
  index: number;
  message: ChatMessage;
  finish_reason: FinishReason;
}

export interface ChatResponse {
  id: string;
  object: "chat.completion";
  created: number;
  model: string;
  choices: ChatChoice[];
  usage: Usage;
}

export interface ChatChunkDelta {
  role?: ChatRole;
  content?: string;
  tool_calls?: ChatToolCall[];
}

export interface ChatChunkChoice {
  index: number;
  delta: ChatChunkDelta;
  finish_reason: FinishReason | null;
}

export interface ChatChunk {
  id: string;
  object: "chat.completion.chunk";
  created: number;
  model: string;
  choices: ChatChunkChoice[];
  usage?: Usage;
}

/* ------------------------------- Usage --------------------------------- */

export interface PromptTokensDetails {
  cached_tokens: number;
  /** OpenAI Responses API exposes cache_write_tokens; we always set it. */
  cache_write_tokens?: number;
}

export interface Usage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  prompt_tokens_details: PromptTokensDetails;
}

/* -------------------- Response queue + health ------------------------- */

/**
 * A queued response is the minimal descriptor the server needs to render
 * either a Chat Completions response or a Responses API response. Strings
 * are accepted as a shorthand for `{ content: <string> }`.
 */
export interface QueuedResponse {
  /** Assistant text content. */
  content: string;
  /** Optional tool call emitted alongside the content. */
  tool_call?: {
    id?: string;
    name: string;
    /** Object form — server stringifies at render time. */
    arguments: Record<string, unknown>;
  };
  /** Override finish_reason; default is "stop" or "tool_calls" if tool_call set. */
  finish_reason?: FinishReason;
}

export type ResponseItem = QueuedResponse | string;

/* ------------------------- Cache simulator ----------------------------- */

export interface CacheLookupResult {
  hitTokens: number;
  writeTokens: number;
  cacheKey: string;
}

export interface CacheEntry {
  tokens: number;
  expiresAt: number;
}

export interface CacheState {
  size: number;
  entries: Array<{ key: string; tokens: number; expiresAt: number }>;
}

/* ------------------------------- Misc ---------------------------------- */

export interface HealthResponse {
  status: "ok";
  seed: number;
  response_queue_size: number;
}

export interface ResetRequest {
  seed?: number;
  queue?: ResponseItem[];
}

export interface ErrorResponse {
  error: {
    message: string;
    type: string;
    code?: string;
  };
}
