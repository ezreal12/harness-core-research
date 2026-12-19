/*
 * index.ts — barrel re-export of the Codex adapter public surface.
 *
 * Consumers (eval-runner, CLI, downstream tooling) should import from here.
 * Internal module layout can change without ripple effects.
 */

export { CodexWrapper } from "./wrapper.ts";
export type {
  CodexWrapperOptions,
  CodexWrapperSummary,
} from "./wrapper.ts";

export {
  createNormalizerState,
  normalize,
} from "./event_normalizer.ts";
export type {
  NormalizeResult,
  NormalizerOptions,
  NormalizerState,
} from "./event_normalizer.ts";

export {
  mapItem,
  mapMessage,
  mapToolCall,
  mapToolResult,
  mapReasoning,
  messageSource,
  reasoningSource,
  toolCallSource,
  toolResultSource,
} from "./context_mapper.ts";
export type {
  ContextMapperDeps,
  MapItemOptions,
} from "./context_mapper.ts";

export { JsonlWriter } from "./jsonl_writer.ts";
export type { JsonlWriterOptions, JsonlCloseResult } from "./jsonl_writer.ts";

export type {
  CodexEvent,
  CodexItem,
  CodexUsage,
  CodexMessageItem,
  CodexToolCallItem,
  CodexToolResultItem,
  CodexReasoningItem,
} from "./types.ts";
