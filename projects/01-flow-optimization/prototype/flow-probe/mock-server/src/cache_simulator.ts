import { createHash } from "node:crypto";
import type {
  CacheEntry,
  CacheLookupResult,
  CacheState,
  ChatRequest,
} from "./types.ts";
import { canonicalJson } from "./canonical_json.ts";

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

export class CacheSimulator {
  private readonly ttlMs: number;
  private readonly entries: Map<string, CacheEntry> = new Map();

  constructor(opts: CacheSimulatorOptions = {}) {
    this.ttlMs = opts.ttlMs ?? 5 * 60 * 1000;
  }

  /**
   * Look up a prefix. If the entry is fresh, return hit/write split; if it
   * has expired or never existed, write the whole `totalTokens` and start
   * a new TTL window.
   */
  lookup(prefixHash: string, totalTokens: number): CacheLookupResult {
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
  static prefixHashFor(req: ChatRequest): string {
    const source = canonicalJson({
      model: req.model ?? "",
      messages: req.messages ?? null,
      tools: req.tools ?? [],
      instructions: req.instructions ?? null,
    });
    return createHash("sha256").update(source).digest("hex");
  }

  size(): number {
    return this.entries.size;
  }

  clear(): void {
    this.entries.clear();
  }

  state(): CacheState {
    const entries: CacheState["entries"] = [];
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
  _forceExpire(prefixHash: string): boolean {
    const entry = this.entries.get(prefixHash);
    if (!entry) return false;
    entry.expiresAt = 0;
    return true;
  }

  /** Test-only helper to inspect raw entry state. */
  _get(prefixHash: string): CacheEntry | undefined {
    return this.entries.get(prefixHash);
  }
}
