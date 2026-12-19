import { OpenCodeEventEmitter } from "./event_emitter.ts";
import type { OpenCodeChatMessageInput, OpenCodeChatMessageOutput, OpenCodeChatParamsInput, OpenCodeChatParamsOutput, OpenCodeToolBeforeInput, OpenCodeToolBeforeOutput, OpenCodeToolAfterInput, OpenCodeToolAfterOutput, OpenCodeMessagesTransformOutput, OpenCodeSystemTransformInput, OpenCodeSystemTransformOutput, OpenCodeChatHeadersInput, OpenCodeChatHeadersOutput, OpenCodePluginInput } from "./types.ts";
interface EmitterRegistry {
    bySession: Map<string, OpenCodeEventEmitter>;
}
export interface FlowProbeHooks {
    auth?: undefined;
    "chat.message"?: (input: OpenCodeChatMessageInput, output: OpenCodeChatMessageOutput) => Promise<void>;
    "chat.params"?: (input: OpenCodeChatParamsInput, output: OpenCodeChatParamsOutput) => Promise<void>;
    "chat.headers"?: (input: OpenCodeChatHeadersInput, output: OpenCodeChatHeadersOutput) => Promise<void>;
    "tool.execute.before"?: (input: OpenCodeToolBeforeInput, output: OpenCodeToolBeforeOutput) => Promise<void>;
    "tool.execute.after"?: (input: OpenCodeToolAfterInput, output: OpenCodeToolAfterOutput) => Promise<void>;
    "experimental.chat.messages.transform"?: (input: Record<string, never>, output: OpenCodeMessagesTransformOutput) => Promise<void>;
    "experimental.chat.system.transform"?: (input: OpenCodeSystemTransformInput, output: OpenCodeSystemTransformOutput) => Promise<void>;
}
export interface FlowProbePlugin extends FlowProbeHooks {
    __flowprobe?: {
        version: string;
        close: () => Promise<Record<string, string>>;
        paths: () => Record<string, string>;
        registry: EmitterRegistry;
    };
}
export declare function createFlowProbePlugin(ctx: OpenCodePluginInput): Promise<FlowProbePlugin>;
export default function FlowProbeOpenCodePlugin(ctx: OpenCodePluginInput): Promise<FlowProbeHooks>;
export { FlowProbeOpenCodePlugin };
export { OpenCodeEventEmitter } from "./event_emitter.ts";
export { buildToolPlanned, buildToolCompleted, mapRiskClass, redactArguments, riskRequiresApproval, } from "./tool_mapper.ts";
export { messagesToSegments, systemPromptToSegments, messageToSegment, toolResultToSegment, roleToSource, tierForSource, } from "./context_mapper.ts";
export type { OpenCodePluginInput, OpenCodeChatMessageInput, OpenCodeChatMessageOutput, OpenCodeChatParamsInput, OpenCodeChatParamsOutput, OpenCodeChatHeadersInput, OpenCodeChatHeadersOutput, OpenCodeToolBeforeInput, OpenCodeToolBeforeOutput, OpenCodeToolAfterInput, OpenCodeToolAfterOutput, OpenCodeMessagesTransformOutput, OpenCodeSystemTransformInput, OpenCodeSystemTransformOutput, } from "./types.ts";
//# sourceMappingURL=plugin.d.ts.map