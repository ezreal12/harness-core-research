import { createHash } from "node:crypto";
import { canonicalJson } from "./canonical_json.ts";
export class CacheSimulator {
    ttlMs;
    entries = new Map();
    constructor(opts = {}) {
        this.ttlMs = opts.ttlMs ?? 5 * 60 * 1000;
    }
    /**
     * Look up a prefix. If the entry is fresh, return hit/write split; if it
     * has expired or never existed, write the whole `totalTokens` and start
     * a new TTL window.
     */
    lookup(prefixHash, totalTokens) {
        const now = Date.now();
        const existing = this.entries.get(prefixHash);
        if (existing && existing.expiresAt > now) {
            const hitTokens = Math.min(existing.tokens, totalTokens);
            const writeTokens = Math.max(0, totalTokens - existing.tokens);
            existing.tokens = Math.max(existing.tokens, totalTokens);
            existing.expiresAt = now + this.ttlMs;
            return { hitTokens, writeTokens, cacheKey: prefixHash };
        }
        this.entries.set(prefixHash, {
            tokens: totalTokens,
            expiresAt: now + this.ttlMs,
        });
        return { hitTokens: 0, writeTokens: totalTokens, cacheKey: prefixHash };
    }
    /**
     * Compute a deterministic prefix hash for a request payload. The hash
     * covers `{ model, messages, tools }` so two requests with identical
     * context hit the same prefix. Mutations to any of those three (including
     * re-ordering) produce a new hash → cold write.
     */
    static prefixHashFor(req) {
        const source = canonicalJson({
            model: req.model ?? "",
            messages: req.messages ?? null,
            tools: req.tools ?? [],
            instructions: req.instructions ?? null,
        });
        return createHash("sha256").update(source).digest("hex");
    }
    size() {
        return this.entries.size;
    }
    clear() {
        this.entries.clear();
    }
    state() {
        const entries = [];
        for (const [key, value] of this.entries.entries()) {
            entries.push({
                key,
                tokens: value.tokens,
                expiresAt: value.expiresAt,
            });
        }
        return { size: entries.length, entries };
    }
    /** Test-only helper to force an entry to expire immediately. */
    _forceExpire(prefixHash) {
        const entry = this.entries.get(prefixHash);
        if (!entry)
            return false;
        entry.expiresAt = 0;
        return true;
    }
    /** Test-only helper to inspect raw entry state. */
    _get(prefixHash) {
        return this.entries.get(prefixHash);
    }
}
//# sourceMappingURL=cache_simulator.js.map