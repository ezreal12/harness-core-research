import { createHash } from "node:crypto";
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
export class ResponseQueue {
    _seed;
    items;
    index = 0;
    counter = 0;
    constructor(seed, queue) {
        this._seed = Number.isFinite(seed) ? seed : 0;
        this.items = (queue ?? []).map(normalizeResponseItem);
    }
    /**
     * Return the next response. Falls back to a deterministic generation
     * once the queue is exhausted.
     */
    next() {
        if (this.index < this.items.length) {
            const item = this.items[this.index];
            this.index++;
            if (item !== undefined)
                return item;
        }
        return this.generateFallback();
    }
    /** Current seed (used by /health). */
    getSeed() {
        return this._seed;
    }
    /** Number of remaining *queued* items (not including future fallbacks). */
    remaining() {
        return Math.max(0, this.items.length - this.index);
    }
    /** Total queue length including items already consumed. */
    size() {
        return this.items.length;
    }
    /** Number of fallbacks generated so far. */
    fallbackCount() {
        return this.counter;
    }
    /**
     * Replace the queue contents (and optionally the seed) and reset
     * consumption counters. Used by the `/reset` admin endpoint.
     */
    reset(seed, queue) {
        if (seed !== undefined)
            this._seed = seed;
        this.items.length = 0;
        if (queue) {
            for (const item of queue) {
                this.items.push(normalizeResponseItem(item));
            }
        }
        this.index = 0;
        this.counter = 0;
    }
    generateFallback() {
        this.counter += 1;
        const c = this.counter;
        const s = this._seed;
        const hash = createHash("sha256")
            .update(`${s}:${c}`)
            .digest("hex")
            .slice(0, 8);
        return { content: `[mock] response ${s}.${c} (hash=${hash})` };
    }
}
/**
 * Coerce the loose `ResponseItem` shape (string shorthand or
 * `QueuedResponse`) into a normalized `QueuedResponse`.
 */
function normalizeResponseItem(item) {
    if (item === undefined) {
        throw new TypeError("ResponseQueue: queue items cannot be undefined");
    }
    if (typeof item === "string") {
        return { content: item };
    }
    if (item.tool_call) {
        const tc = item.tool_call;
        const id = tc.id ??
            "call_" +
                createHash("sha256")
                    .update(JSON.stringify({ name: tc.name, arguments: tc.arguments }))
                    .digest("hex")
                    .slice(0, 24);
        return {
            content: item.content,
            tool_call: {
                id,
                name: tc.name,
                arguments: tc.arguments,
            },
            ...(item.finish_reason !== undefined ? { finish_reason: item.finish_reason } : {}),
        };
    }
    const normalized = { content: item.content };
    if (item.finish_reason !== undefined) {
        normalized.finish_reason = item.finish_reason;
    }
    return normalized;
}
//# sourceMappingURL=response_queue.js.map