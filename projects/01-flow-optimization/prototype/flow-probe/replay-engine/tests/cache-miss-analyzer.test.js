/*
 * cache-miss-analyzer.test.ts — verify the analyzer correctly maps
 * vendor-specific miss codes to normalised categories and produces
 * correct cross-provider correlation reports.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzeCacheMissesSync } from "../src/cache-miss-analyzer.ts";
import { VENDOR_MISS_CODES, COMMON_CATEGORIES, } from "../src/cache-miss-codes.ts";
const baseEvent = (overrides = {}) => ({
    type: "context_transformed",
    ts_ns: 1734567426000000000,
    event_id: "evt-" + Math.random().toString(36).slice(2, 8),
    payload: {
        cache: {
            hit: "miss",
            miss_reason: "unknown",
        },
        affected_tokens: 100,
    },
    ...overrides,
});
test("Anthropic: cache_control_ttl_expired → ttl_expired", () => {
    const ev = baseEvent({
        payload: { cache: { hit: "miss", miss_reason: "cache_control_ttl_expired" }, affected_tokens: 150 },
    });
    const report = analyzeCacheMissesSync([ev], "anthropic");
    assert.equal(report.total_misses, 1);
    assert.equal(report.by_category.ttl_expired, 1);
    assert.equal(report.by_code.cache_control_ttl_expired, 1);
    assert.equal(report.reasons[0]?.category, "ttl_expired");
    assert.equal(report.reasons[0]?.affected_tokens, 150);
});
test("OpenAI: automatic_invalidation_5_to_10_min → ttl_expired", () => {
    const ev = baseEvent({
        payload: { cache: { hit: "miss", miss_reason: "automatic_invalidation_5_to_10_min" }, affected_tokens: 200 },
    });
    const report = analyzeCacheMissesSync([ev], "openai");
    assert.equal(report.by_category.ttl_expired, 1);
});
test("OpenAI: compacted_session_items → compaction", () => {
    const ev = baseEvent({
        payload: { cache: { hit: "miss", miss_reason: "compacted_session_items" }, affected_tokens: 50 },
    });
    const report = analyzeCacheMissesSync([ev], "openai");
    assert.equal(report.by_category.compaction, 1);
    assert.ok(report.cross_provider_correlation.vendor_specific.openai?.includes("compaction"));
});
test("Gemini: implicit_cache_TTL_expired → ttl_expired", () => {
    const ev = baseEvent({
        payload: { cache: { hit: "miss", miss_reason: "implicit_cache_TTL_expired" }, affected_tokens: 80 },
    });
    const report = analyzeCacheMissesSync([ev], "gemini");
    assert.equal(report.by_category.ttl_expired, 1);
});
test("Bedrock: anthropic_cache_TTL_expired → ttl_expired", () => {
    const ev = baseEvent({
        payload: { cache: { hit: "miss", miss_reason: "anthropic_cache_TTL_expired" }, affected_tokens: 120 },
    });
    const report = analyzeCacheMissesSync([ev], "bedrock");
    assert.equal(report.by_category.ttl_expired, 1);
});
test("vLLM: block_hash_mismatch → prefix_changed", () => {
    const ev = baseEvent({
        payload: { cache: { hit: "miss", miss_reason: "block_hash_mismatch" }, affected_tokens: 60 },
    });
    const report = analyzeCacheMissesSync([ev], "vllm");
    assert.equal(report.by_category.prefix_changed, 1);
});
test("LMCache: model_or_engine_version_changed → version_mismatch", () => {
    const ev = baseEvent({
        payload: { cache: { hit: "miss", miss_reason: "model_or_engine_version_changed" }, affected_tokens: 200 },
    });
    const report = analyzeCacheMissesSync([ev], "lmcache");
    assert.equal(report.by_category.version_mismatch, 1);
    assert.ok(report.cross_provider_correlation.vendor_specific.lmcache?.includes("version_mismatch"));
});
test("Cross-provider correlation: prefix_changed common to all, ttl_expired missing for vllm", () => {
    const vendors = ["anthropic", "openai", "gemini", "bedrock", "vllm", "lmcache"];
    for (const v of vendors) {
        const prefixCode = Object.entries(VENDOR_MISS_CODES[v]).find(([, c]) => c === "prefix_changed")?.[0];
        assert.ok(prefixCode, `${v} should have a prefix_changed code`);
        const events = [
            baseEvent({ payload: { cache: { hit: "miss", miss_reason: prefixCode }, affected_tokens: 10 } }),
        ];
        const report = analyzeCacheMissesSync(events, v);
        assert.ok(report.cross_provider_correlation.common_to_all_vendors.includes("prefix_changed"), `${v} should report prefix_changed as common`);
        if (v === "vllm") {
            const ttlCode = Object.entries(VENDOR_MISS_CODES[v]).find(([, c]) => c === "ttl_expired")?.[0];
            assert.equal(ttlCode, undefined, "vLLM does not have TTL-based eviction");
        }
        else {
            const ttlCode = Object.entries(VENDOR_MISS_CODES[v]).find(([, c]) => c === "ttl_expired")?.[0];
            assert.ok(ttlCode, `${v} should have a ttl_expired code`);
        }
    }
});
test("Empty manifest: report has zero misses", () => {
    const report = analyzeCacheMissesSync([], "anthropic");
    assert.equal(report.total_misses, 0);
    assert.equal(report.total_missed_tokens, 0);
    assert.equal(Object.keys(report.by_category).length, 0);
    assert.equal(report.reasons.length, 0);
});
test("opaque_compaction: applied_transforms with opaque=true flagged as compaction", () => {
    const ev = baseEvent({
        payload: {
            cache: { hit: "write" },
            affected_tokens: 70,
            applied_transforms: [
                { kind: "opaque_compaction", opaque: true, before_hash: "x", after_hash: "y" },
            ],
        },
    });
    const report = analyzeCacheMissesSync([ev], "anthropic");
    assert.equal(report.by_category.compaction, 1);
    assert.equal(report.by_code.compacted_session_items, 1);
});
test("Unknown vendor code maps to unknown category", () => {
    const ev = baseEvent({
        payload: { cache: { hit: "miss", miss_reason: "some_future_code_we_dont_know" }, affected_tokens: 5 },
    });
    const report = analyzeCacheMissesSync([ev], "anthropic");
    assert.equal(report.by_category.unknown, 1);
});
test("COMMON_CATEGORIES is non-empty and stable", () => {
    assert.ok(COMMON_CATEGORIES.length >= 4);
    for (const c of COMMON_CATEGORIES) {
        assert.ok(["ttl_expired", "prefix_changed", "eviction", "below_min_size"].includes(c));
    }
});
test("Session metadata: session_id and harness derived from run_started", () => {
    const runStart = {
        type: "run_started",
        event_id: "evt-start",
        ts_ns: 0,
        payload: {
            session_id: "01HZX_TEST_SESSION",
            harness: "pi",
            recipe: { name: "pi-coding-agent" },
            user_input: { redacted: true, hash: "x" },
            environment: { model_requested: "claude-haiku-4-5" },
            harness_config: { max_tokens: 4096 },
            pii_policy: "local-only",
        },
    };
    const miss = baseEvent({
        payload: { cache: { hit: "miss", miss_reason: "cache_control_ttl_expired" }, affected_tokens: 10 },
    });
    const report = analyzeCacheMissesSync([runStart, miss], "anthropic");
    assert.equal(report.session_id, "01HZX_TEST_SESSION");
    assert.equal(report.harness, "pi");
});
//# sourceMappingURL=cache-miss-analyzer.test.js.map