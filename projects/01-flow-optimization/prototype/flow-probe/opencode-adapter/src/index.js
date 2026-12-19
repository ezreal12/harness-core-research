/*
 * opencode-adapter/src/index.ts — barrel re-export.
 *
 * The OpenCode plugin entry point is the default export of `./plugin.ts`;
 * adapters / eval-runner can also use the named exports to drive the
 * OpenCodeEventEmitter directly from synthetic hook payloads.
 */
export { default, createFlowProbePlugin, FlowProbeOpenCodePlugin, } from "./plugin.ts";
export { OpenCodeEventEmitter } from "./event_emitter.ts";
export { buildToolPlanned, buildToolCompleted, mapRiskClass, redactArguments, riskRequiresApproval, KNOWN_TOOL_NAMES, isFlowProbeRiskClass, } from "./tool_mapper.ts";
export { messagesToSegments, systemPromptToSegments, messageToSegment, toolResultToSegment, roleToSource, tierForSource, } from "./context_mapper.ts";
//# sourceMappingURL=index.js.map