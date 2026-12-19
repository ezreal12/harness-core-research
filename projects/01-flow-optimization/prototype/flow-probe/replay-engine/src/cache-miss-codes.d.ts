export type CacheVendor = "anthropic" | "openai" | "gemini" | "bedrock" | "vllm" | "lmcache";
export type MissCategory = "ttl_expired" | "prefix_changed" | "explicit_invalidation" | "eviction" | "below_min_size" | "compaction" | "version_mismatch" | "unknown";
export declare const VENDOR_MISS_CODES: Record<CacheVendor, Record<string, MissCategory>>;
/**
 * Vendor-specific display label for a code; used in reports so the
 * human reader sees the original terminology, not just the normalised
 * category.
 */
export declare const VENDOR_CODE_LABEL: Record<CacheVendor, Record<string, string>>;
/** Categories that we expect to see across all six vendors. */
export declare const COMMON_CATEGORIES: MissCategory[];
/** Categories unique to specific vendors. */
export declare const VENDOR_SPECIFIC_CATEGORIES: Partial<Record<CacheVendor, MissCategory[]>>;
//# sourceMappingURL=cache-miss-codes.d.ts.map