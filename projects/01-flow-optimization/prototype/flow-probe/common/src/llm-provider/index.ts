/*
 * index.ts — barrel re-export for the llm-provider module.
 *
 * Public surface (stable, depended on by other agents):
 *   - Types:        ProviderMessage, ProviderTool, ProviderToolCall,
 *                   ProviderChatRequest, ProviderChatResponse,
 *                   ProviderChatChunk, ProviderUsage, ProviderFinishReason
 *   - Interface:    LLMProvider
 *   - Errors:       LLMError, LLMAuthError, LLMRateLimitError
 *   - Config:       LlmConfig, ProviderName, detectConfigFromEnv()
 *   - Registry:     createProvider(), isProviderName()
 *   - Presets:      PRESETS
 *   - Implementations: MockProvider, OpenAIChatProvider,
 *                      OpenAIResponsesProvider, AnthropicMessagesProvider
 *   - Wire conversion helpers: toOpenAIRequest, fromOpenAIResponse,
 *                      toResponsesRequest, fromResponsesResponse,
 *                      toAnthropicRequest, fromAnthropicResponse
 */

export type {
  ProviderMessage,
  ProviderTool,
  ProviderToolCall,
  ProviderChatRequest,
  ProviderChatResponse,
  ProviderChatChunk,
  ProviderUsage,
  ProviderFinishReason,
} from "./types.ts";

export type { LLMProvider } from "./interface.ts";

export { LLMError, LLMAuthError, LLMRateLimitError } from "./errors.ts";

export type { LlmConfig, ProviderName } from "./config.ts";
export { detectConfigFromEnv } from "./config.ts";

export { createProvider, isProviderName } from "./registry.ts";
export { PRESETS, getPreset } from "./presets.ts";

export { MockProvider } from "./providers/mock.ts";
export { OpenAIChatProvider } from "./providers/openai-chat.ts";
export {
  toOpenAIRequest,
  fromOpenAIResponse,
} from "./providers/openai-chat.ts";
export type { OpenAIChatProviderOptions } from "./providers/openai-chat.ts";

export { OpenAIResponsesProvider } from "./providers/openai-responses.ts";
export {
  toResponsesRequest,
  fromResponsesResponse,
} from "./providers/openai-responses.ts";
export type {
  OpenAIResponsesProviderOptions,
} from "./providers/openai-responses.ts";

export { AnthropicMessagesProvider } from "./providers/anthropic-messages.ts";
export {
  toAnthropicRequest,
  fromAnthropicResponse,
} from "./providers/anthropic-messages.ts";
export type {
  AnthropicMessagesProviderOptions,
} from "./providers/anthropic-messages.ts";
