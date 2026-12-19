/*
 * cache-miss-codes.ts — vendor-specific cache-miss reason code catalogue.
 *
 * Each vendor exposes its own wire-side miss reason. We normalise them
 * to a small set of categories so cross-provider reports can aggregate.
 * Categories are intentionally narrow so the unified taxonomy in
 * references/round-1/05-cache-miss-taxonomy.md stays the single source
 * of truth — this file only maps `code → category`.
 */

export type CacheVendor =
  | "anthropic"
  | "openai"
  | "gemini"
  | "bedrock"
  | "vllm"
  | "lmcache";

export type MissCategory =
  | "ttl_expired"
  | "prefix_changed"
  | "explicit_invalidation"
  | "eviction"
  | "below_min_size"
  | "compaction"
  | "version_mismatch"
  | "unknown";

export const VENDOR_MISS_CODES: Record<CacheVendor, Record<string, MissCategory>> = {
  anthropic: {
    cache_control_ttl_expired: "ttl_expired",
    prompt_prefix_modified: "prefix_changed",
    cache_evicted_lru: "eviction",
    below_1024_tokens_min: "below_min_size",
    prompt_cache_break: "prefix_changed",
  },
  openai: {
    automatic_invalidation_5_to_10_min: "ttl_expired",
    cache_break_on_prompt_change: "prefix_changed",
    explicit_invalidation: "explicit_invalidation",
    below_1024_tokens_min: "below_min_size",
    compacted_session_items: "compaction",
    cache_break_on_tool_call: "prefix_changed",
  },
  gemini: {
    implicit_cache_TTL_expired: "ttl_expired",
    cache_break_on_content_change: "prefix_changed",
    cache_evicted_lru: "eviction",
    below_4096_tokens_min: "below_min_size",
    explicit_cache_invalidation: "explicit_invalidation",
  },
  bedrock: {
    anthropic_cache_TTL_expired: "ttl_expired",
    cache_break_on_marker_change: "prefix_changed",
    five_min_no_access_eviction: "eviction",
    below_1024_tokens_min: "below_min_size",
    cross_region_cache_miss: "eviction",
  },
  vllm: {
    block_hash_mismatch: "prefix_changed",
    block_evicted_lru: "eviction",
    below_16_tokens_per_block: "below_min_size",
    prefix_tokens_changed: "prefix_changed",
    automatic_eviction_no_TTL: "eviction",
    cache_disabled_by_admin: "explicit_invalidation",
  },
  lmcache: {
    configured_TTL_expired: "ttl_expired",
    cache_key_mismatch: "prefix_changed",
    evicted_by_LRU_or_memory_pressure: "eviction",
    below_configured_min_chunk_size: "below_min_size",
    model_or_engine_version_changed: "version_mismatch",
    storage_backend_offline: "explicit_invalidation",
  },
};

/**
 * Vendor-specific display label for a code; used in reports so the
 * human reader sees the original terminology, not just the normalised
 * category.
 */
export const VENDOR_CODE_LABEL: Record<CacheVendor, Record<string, string>> = {
  anthropic: {
    cache_control_ttl_expired: "cache_control TTL expired (default 5 min)",
    prompt_prefix_modified: "prompt prefix changed (broken cache key)",
    cache_evicted_lru: "cache evicted by LRU",
    below_1024_tokens_min: "below 1024-token minimum cache size",
    prompt_cache_break: "cache breakpoint marker changed",
  },
  openai: {
    automatic_invalidation_5_to_10_min: "automatic invalidation after 5-10 min idle",
    cache_break_on_prompt_change: "prompt prefix changed",
    explicit_invalidation: "explicit invalidation",
    below_1024_tokens_min: "below 1024-token minimum",
    compacted_session_items: "compacted session items",
    cache_break_on_tool_call: "tool call signature changed",
  },
  gemini: {
    implicit_cache_TTL_expired: "implicit cache TTL expired",
    cache_break_on_content_change: "content change broke prefix hash",
    cache_evicted_lru: "cache evicted by LRU",
    below_4096_tokens_min: "below 4096-token minimum",
    explicit_cache_invalidation: "explicit invalidation",
  },
  bedrock: {
    anthropic_cache_TTL_expired: "Anthropic cache TTL expired",
    cache_break_on_marker_change: "cache_control marker changed",
    five_min_no_access_eviction: "5-min no-access eviction",
    below_1024_tokens_min: "below 1024-token minimum",
    cross_region_cache_miss: "cross-region cache miss",
  },
  vllm: {
    block_hash_mismatch: "block hash mismatch (prefix changed)",
    block_evicted_lru: "block evicted by LRU",
    below_16_tokens_per_block: "below 16-token block minimum",
    prefix_tokens_changed: "prefix tokens changed",
  },
  lmcache: {
    configured_TTL_expired: "configured TTL expired",
    cache_key_mismatch: "cache key mismatch",
    evicted_by_LRU_or_memory_pressure: "evicted by LRU or memory pressure",
    below_configured_min_chunk_size: "below configured min chunk size",
    model_or_engine_version_changed: "model or engine version changed",
    storage_backend_offline: "storage backend offline",
  },
};

/** Categories that we expect to see across all six vendors. */
export const COMMON_CATEGORIES: MissCategory[] = [
  "ttl_expired",
  "prefix_changed",
  "eviction",
  "below_min_size",
];

/** Categories unique to specific vendors. */
export const VENDOR_SPECIFIC_CATEGORIES: Partial<Record<CacheVendor, MissCategory[]>> = {
  openai: ["compaction"],
  lmcache: ["version_mismatch", "explicit_invalidation"],
  gemini: ["explicit_invalidation"],
};