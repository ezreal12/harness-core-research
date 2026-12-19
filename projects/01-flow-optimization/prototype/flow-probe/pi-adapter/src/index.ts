/*
 * index.ts — barrel re-export of the FlowProbe Pi adapter.
 *
 * Public surface:
 *   - FlowProbeExtension : class implementing Pi's ExtensionRunner hooks
 *   - createFlowProbeExtension : factory pulling runsDir from FLOWPROBE_RUNS_DIR
 *   - PiEventEmitter : the 14-event builder
 *   - context_mapper : Pi AgentContext → FlowProbe ContextSegment[]
 *   - pi_types : local mirrors of Pi's runtime types
 *
 * Adapters in sibling packages (hermes, opencode, cursor) follow the same
 * barrel shape so eval-runner tests can import uniformly.
 */

export {
  FlowProbeExtension,
  createFlowProbeExtension,
  type FlowProbeExtensionOptions,
  type FlowProbeExtensionRecipe,
} from "./extension.js";

export {
  PiEventEmitter,
  type PiEventEmitterOptions,
  type RunStartedInput,
  type RunFinishedInput,
  type ContextTransformedInput,
} from "./event_emitter.js";

export {
  mapAgentContextToSegments,
  hashSystemPromptForRequest,
} from "./context_mapper.js";

export type {
  PiAgentContext,
  PiAgentMessage,
  PiAgentTool,
  PiAssistantMessage,
  PiContentBlock,
  PiContextFile,
  PiCustomMessage,
  PiExtensionHooks,
  PiModel,
  PiProviderRequestPayload,
  PiProviderResponse,
  PiSkill,
  PiSystemPromptOptions,
  PiToolCall,
  PiToolResult,
  PiToolResultMessage,
  PiUserMessage,
  PiUsage,
} from "./pi_types.js";

export {
  detectConfigFromEnv,
  getLLMProvider,
  minimaxConfigFromEnv,
  presetConfig,
} from "./llm_provider_helper.js";
export type { LLMProvider, LlmConfig, ProviderName } from "./llm_provider_helper.js";
export type { LLMProvider, LlmConfig, ProviderName } from "./llm_provider_helper.js";

export {
  makeFlowProbeFactory,
  type FlowProbeFactoryOptions,
  type FlowProbeExtensionAPI,
  type FlowProbeExtensionFactory,
  type FlowProbePiCtx,
} from "./pi_extension_factory.js";