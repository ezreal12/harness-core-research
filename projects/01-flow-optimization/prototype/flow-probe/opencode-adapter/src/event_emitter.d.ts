import type { OpenCodeChatMessageInput, OpenCodeChatMessageOutput, OpenCodeChatParamsInput, OpenCodeChatParamsOutput, OpenCodeToolBeforeInput, OpenCodeToolBeforeOutput, OpenCodeToolAfterInput, OpenCodeToolAfterOutput, OpenCodeMessagesTransformOutput, OpenCodeSystemTransformInput, OpenCodeSystemTransformOutput, OpenCodeChatHeadersInput, OpenCodeChatHeadersOutput } from "./types.ts";
export interface OpenCodeEmitterOptions {
    runsDir: string;
    harness: string;
    sessionId: string;
    recipe: {
        name: string;
        commit: string;
        source?: string;
    };
    flowProbeVersion: string;
    harnessVersion: string;
}
export declare class OpenCodeEventEmitter {
    private readonly writer;
    private readonly sessionId;
    private readonly recipe;
    private readonly flowProbeVersion;
    private readonly harnessVersion;
    private readonly runStartedEmitted;
    private readonly turnCounter;
    private readonly plannedToolCallId;
    private readonly plannedStartedAtNs;
    private readonly requestIdBySession;
    constructor(opts: OpenCodeEmitterOptions);
    path(): string;
    private nowNs;
    private bumpTurn;
    private emit;
    private envelopeFor;
    private asEvent;
    isRunStarted(sessionKey: string): boolean;
    onChatMessage(input: OpenCodeChatMessageInput, output: OpenCodeChatMessageOutput): Promise<void>;
    onChatParams(input: OpenCodeChatParamsInput, output: OpenCodeChatParamsOutput): Promise<void>;
    onChatHeaders(_input: OpenCodeChatHeadersInput, _output: OpenCodeChatHeadersOutput): Promise<void>;
    onToolExecuteBefore(input: OpenCodeToolBeforeInput, output: OpenCodeToolBeforeOutput): Promise<void>;
    onToolExecuteAfter(input: OpenCodeToolAfterInput, output: OpenCodeToolAfterOutput): Promise<void>;
    onMessagesTransform(_input: Record<string, never>, _output: OpenCodeMessagesTransformOutput): Promise<void>;
    onSystemTransform(_input: OpenCodeSystemTransformInput, _output: OpenCodeSystemTransformOutput): Promise<void>;
    onAuth(_provider: string): Promise<void>;
    close(): Promise<string>;
}
//# sourceMappingURL=event_emitter.d.ts.map