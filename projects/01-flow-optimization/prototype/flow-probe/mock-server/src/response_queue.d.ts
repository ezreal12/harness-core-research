import type { QueuedResponse, ResponseItem } from "./types.ts";
/**
 * FIFO response queue with deterministic fallback generation.
 *
 * Constructor takes a seed (controls fallback shape) and an optional
 * pre-loaded queue. `next()` returns the next queued item; once exhausted,
 * it returns a deterministic fallback of the form:
 *
 *   `[mock] response {seed}.{counter} (hash={8-hex-sha256-of(seed:counter)})`
 *
 * Same seed → same fallback sequence (FIFO exhaustion point + counter both
 * participate). This is the byte-stability guarantee the harness adapters
 * rely on for replay tests (DECISIONS D2 + first-task-suite §5.1).
 */
export declare class ResponseQueue {
    private _seed;
    private readonly items;
    private index;
    private counter;
    constructor(seed: number, queue?: ResponseItem[]);
    /**
     * Return the next response. Falls back to a deterministic generation
     * once the queue is exhausted.
     */
    next(): QueuedResponse;
    /** Current seed (used by /health). */
    getSeed(): number;
    /** Number of remaining *queued* items (not including future fallbacks). */
    remaining(): number;
    /** Total queue length including items already consumed. */
    size(): number;
    /** Number of fallbacks generated so far. */
    fallbackCount(): number;
    /**
     * Replace the queue contents (and optionally the seed) and reset
     * consumption counters. Used by the `/reset` admin endpoint.
     */
    reset(seed?: number, queue?: ResponseItem[]): void;
    private generateFallback;
}
//# sourceMappingURL=response_queue.d.ts.map