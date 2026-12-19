/*
 * opencode-adapter/src/index.ts — barrel re-export.
 *
 * The OpenCode plugin entry point is the default export of `./plugin.ts`;
 * adapters / eval-runner can also use the named exports to drive the
 * OpenCodeEventEmitter directly from synthetic hook payloads.
 */

export {
  default,
  createFlowProbePlugin,
  FlowProbeOpenCodePlugin,
} from "./plugin.ts";
export type { FlowProbeHooks, FlowProbePlugin } from "./plugin.ts";

export { OpenCodeEventEmitter } from "./event_emitter.ts";
export type { OpenCodeEmitterOptions } from "./event_emitter.ts";

export {
  buildToolPlanned,
  buildToolCompleted,
  mapRiskClass,
  redactArguments,
  riskRequiresApproval,
  KNOWN_TOOL_NAMES,
  isFlowProbeRiskClass,
} from "./tool_mapper.ts";
export type { RedactedArguments, BuildToolPlannedOptions } from "./tool_mapper.ts";

export {
  messagesToSegments,
  systemPromptToSegments,
  messageToSegment,
  toolResultToSegment,
  roleToSource,
  tierForSource,
} from "./context_mapper.ts";
export type { MessageLike, SystemPromptInput } from "./context_mapper.ts";

export type {
  OpenCodePluginInput,
  OpenCodeModel,
  OpenCodeProviderContext,
  OpenCodeChatMessageInput,
  OpenCodeChatMessageOutput,
  OpenCodeChatParamsInput,
  OpenCodeChatParamsOutput,
  OpenCodeChatHeadersInput,
  OpenCodeChatHeadersOutput,
  OpenCodeToolBeforeInput,
  OpenCodeToolBeforeOutput,
  OpenCodeToolAfterInput,
  OpenCodeToolAfterOutput,
  OpenCodeMessagesTransformOutput,
  OpenCodeSystemTransformInput,
  OpenCodeSystemTransformOutput,
  OpenCodeHookName,
  OpenCodeRiskClass,
  OpenCodeToolCallShape,
} from "./types.ts";
