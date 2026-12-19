import type { ContextSegment, Source } from "../../schema/src/types.ts";
export declare function tierForSource(source: Source): number;
export declare function roleToSource(role: string): Source;
export interface MessageLike {
    role: string;
    content: string;
}
export declare function messageToSegment(msg: MessageLike, index: number, sessionID: string): ContextSegment;
export declare function messagesToSegments(messages: MessageLike[], sessionID: string): ContextSegment[];
export interface SystemPromptInput {
    system: string[];
    sessionID: string;
    model?: {
        providerID: string;
        modelID: string;
    } | undefined;
}
export declare function systemPromptToSegments(input: SystemPromptInput): ContextSegment[];
export declare function toolResultToSegment(callID: string, content: string, sessionID: string): ContextSegment;
//# sourceMappingURL=context_mapper.d.ts.map