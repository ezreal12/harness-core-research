/*
 * interface.ts — the contract every LLM provider must satisfy.
 *
 * `chat()` is required; `stream()` is optional. Adapters that don't
 * need streaming can simply omit `stream` from their implementation.
 */

import type {
  ProviderChatRequest,
  ProviderChatResponse,
  ProviderChatChunk,
} from "./types.ts";

export interface LLMProvider {
  readonly name: string;
  chat(request: ProviderChatRequest): Promise<ProviderChatResponse>;
  stream?(request: ProviderChatRequest): AsyncIterable<ProviderChatChunk>;
}
