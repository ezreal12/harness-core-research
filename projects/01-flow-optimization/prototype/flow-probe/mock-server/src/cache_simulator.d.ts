import type { CacheEntry, CacheLookupResult, CacheState, ChatRequest } from "./types.ts";
/**
 * In-memory prefix-cache simulator.
 *
 * Maps `prefix_hash → { tokens, expiresAt }`. On `lookup`, returns
 * `hitTokens = min(stored, totalTokens)` and `writeTokens = totalTokens - hitTokens`
 * (clamped to ≥ 0). A miss writes the full token count and starts a fresh TTL.
 *
 * The mock semantics intentionally mirror the "full prefix hits, write new"
 * shape the manifest's `cache` field expects (DECISIONS D2 §Cache simulation),
 * not a real provider's block-level prefix cache. The 5-minute TTL matches
 * Anthropic / OpenAI in-memory retention; entries auto-expire on lookup.
 */
export interface CacheSimulatorOptions {
    /** TTL in milliseconds. Defaults to 5 minutes (Anthropic / OpenAI). */
    ttlMs?: number;
}
export declare class CacheSimulator {
    private readonly ttlMs;
    private readonly entries;
    constructor(opts?: CacheSimulatorOptions);
    /**
     * Look up a prefix. If the entry is fresh, return hit/write split; if it
     * has expired or never existed, write the whole `totalTokens` and start
     * a new TTL window.
     */
    lookup(prefixHash: string, totalTokens: number): CacheLookupResult;
    /**
     * Compute a deterministic prefix hash for a request payload. The hash
     * covers `{ model, messages, tools }` so two requests with identical
     * context hit the same prefix. Mutations to any of those three (including
     * re-ordering) produce a new hash → cold write.
     */
    static prefixHashFor(req: ChatRequest): string;
    size(): number;
    clear(): void;
    state(): CacheState;
    /** Test-only helper to force an entry to expire immediately. */
    _forceExpire(prefixHash: string): boolean;
    /** Test-only helper to inspect raw entry state. */
    _get(prefixHash: string): CacheEntry | undefined;
}
//# sourceMappingURL=cache_simulator.d.ts.map