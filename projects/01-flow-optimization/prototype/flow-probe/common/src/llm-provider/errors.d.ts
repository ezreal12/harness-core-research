export declare class LLMError extends Error {
    readonly status?: number;
    readonly provider?: string;
    readonly raw?: unknown;
    constructor(message: string, status?: number, provider?: string, raw?: unknown);
}
export declare class LLMAuthError extends LLMError {
    constructor(message: string, status?: number, provider?: string, raw?: unknown);
}
export declare class LLMRateLimitError extends LLMError {
    constructor(message: string, status?: number, provider?: string, raw?: unknown);
}
//# sourceMappingURL=errors.d.ts.map