import type { RedactedField, ToolPlannedPayload, ToolCompletedPayload, RiskClass } from "../../schema/src/types.ts";
import type { OpenCodeToolCallShape, OpenCodeToolAfterOutput, OpenCodeRiskClass } from "./types.ts";
export declare const KNOWN_TOOL_NAMES: ReadonlySet<string>;
export declare function mapRiskClass(name: string): OpenCodeRiskClass;
export declare function isFlowProbeRiskClass(v: string): v is RiskClass;
export interface RedactedArguments {
    redacted: RedactedField;
}
export declare function redactArguments(args: unknown): RedactedArguments;
export interface BuildToolPlannedOptions {
    parentRequestId: string;
    harnessCallID?: string;
}
export declare function buildToolPlanned(call: OpenCodeToolCallShape, opts: BuildToolPlannedOptions): ToolPlannedPayload;
export declare function riskRequiresApproval(risk: OpenCodeRiskClass): boolean;
export declare function buildToolCompleted(call: OpenCodeToolCallShape, toolCallId: string, startedAtNs: number, output: OpenCodeToolAfterOutput | null, ok: boolean): ToolCompletedPayload;
//# sourceMappingURL=tool_mapper.d.ts.map