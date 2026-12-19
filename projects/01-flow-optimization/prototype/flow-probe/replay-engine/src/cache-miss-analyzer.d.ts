import { type CacheVendor, type MissCategory } from "./cache-miss-codes.ts";
export interface CacheMissReason {
    vendor: CacheVendor;
    code: string;
    category: MissCategory;
    description: string;
    affected_tokens: number;
    event_ids: string[];
}
export interface CacheMissReport {
    session_id: string;
    harness: string;
    vendor: CacheVendor;
    total_misses: number;
    total_missed_tokens: number;
    by_category: Partial<Record<MissCategory, number>>;
    by_code: Record<string, number>;
    reasons: CacheMissReason[];
    cross_provider_correlation: {
        common_to_all_vendors: MissCategory[];
        vendor_specific: Partial<Record<CacheVendor, MissCategory[]>>;
    };
    source_path: string;
}
interface RawEvent {
    event_id?: string;
    type?: string;
    ts_ns?: number;
    payload?: {
        applied_transforms?: Array<{
            kind?: string;
            opaque?: boolean;
            after_hash?: string;
            before_hash?: string;
        }>;
        cache?: {
            hit?: "unknown" | "hit" | "miss" | "write";
            miss_reason?: string;
            segment_hash?: string;
        };
        affected_tokens?: number;
        segment_id?: string;
    };
}
export declare function analyzeCacheMisses(manifestPath: string, vendor: CacheVendor): Promise<CacheMissReport>;
/**
 * Quick analysis over an already-parsed event array. Useful for tests
 * that build fixtures in memory without writing JSONL files to disk.
 */
export declare function analyzeCacheMissesSync(events: RawEvent[], vendor: CacheVendor, sourcePath?: string): Omit<CacheMissReport, "source_path"> & {
    source_path: string;
};
export {};
//# sourceMappingURL=cache-miss-analyzer.d.ts.map