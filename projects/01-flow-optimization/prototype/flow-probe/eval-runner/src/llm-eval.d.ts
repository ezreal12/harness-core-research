import { createProvider } from "../../common/src/llm-provider/index.ts";
import type { Manifest } from "../../schema/src/types.ts";
export type CacheMissReason = "cold_prefix" | "stale_cache_ttl" | "truncation" | "compaction" | "tool_result_mutation" | "preference_invalidation" | "user_rewrite" | "context_window_exceeded" | "unclassified";
export interface CacheMissVerdict {
    reason: CacheMissReason;
    confidence: number;
    rationale: string;
}
export interface JudgeOptions {
    /** Override the provider resolver. Defaults to detectConfigFromEnv(). */
    config?: Parameters<typeof createProvider>[0];
    /** Override the model id (defaults to the config's defaultModel). */
    model?: string;
    /** Optional strict mode (parses JSON exactly) vs lenient (regex fallback). */
    strict?: boolean;
}
export interface JudgeRunResult {
    /** Cache miss reasons assigned to the run, one per event judged. */
    verdicts: CacheMissVerdict[];
    /** Provider name that produced the verdicts. */
    provider: string;
    /** Model used. */
    model: string;
    /** Total tokens reported by the provider (sum across judge calls). */
    totalTokens: number;
    /** Reasons returned, deduplicated for the summary report. */
    taxonomy: Record<CacheMissReason, number>;
}
declare function isCacheMissReason(s: string): s is CacheMissReason;
declare function emptyTaxonomy(): Record<CacheMissReason, number>;
/**
 * Build a single judge prompt for a (turn, model_requested event) pair.
 * The model only sees event type + ts + request_id + a brief summary of
 * `included_tokens / cacheable_tokens / cached_*`; never the raw payload.
 */
export declare function buildJudgePrompt(requestId: string, includedTokens: number, cacheableTokens: number, cachedReadTokens: number | undefined, cachedWriteTokens: number | undefined): string;
/** Parse a model response into a verdict. Defensive against extra text. */
export declare function parseJudgeResponse(raw: string): CacheMissVerdict;
/**
 * Run the LLM judge over every `model_requested` event in `manifest`.
 *
 * Returns deterministic taxonomy counts even when the underlying
 * provider errors — errors are downgraded to `unclassified` verdicts
 * so the eval report can proceed.
 */
export declare function judgeCacheMisses(manifest: Manifest, opts?: JudgeOptions): Promise<JudgeRunResult>;
export declare const _internal: {
    ALLOWED_REASONS: readonly CacheMissReason[];
    isCacheMissReason: typeof isCacheMissReason;
    emptyTaxonomy: typeof emptyTaxonomy;
    EVENT_TYPE_JUDGED: string;
};
export {};
//# sourceMappingURL=llm-eval.d.ts.map