/*
 * cache-miss-analyzer.ts — read a FlowProbe manifest JSONL and produce a
 * per-vendor cache-miss report. The report counts occurrences and
 * affected tokens, then correlates categories across vendors so a
 * downstream dashboard can highlight which misses are systemic vs
 * vendor-specific.
 *
 * The code/category mapping lives in `./cache-miss-codes.ts`; this file
 * is pure analysis (no I/O outside `node:fs/promises` and
 * `node:path`).
 */
import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import { COMMON_CATEGORIES, VENDOR_MISS_CODES, VENDOR_CODE_LABEL, VENDOR_SPECIFIC_CATEGORIES, } from "./cache-miss-codes.ts";
function readJsonl(path) {
    return readFile(path, "utf8").then((text) => text
        .split(/\r?\n/)
        .filter((line) => line.trim().length > 0)
        .map((line) => JSON.parse(line)));
}
function deriveSessionAndHarness(events, path) {
    for (const ev of events) {
        if (ev.type === "run_started" && ev.payload) {
            const p = ev.payload;
            const recipe = p.recipe;
            const harness = typeof p.harness === "string"
                ? p.harness
                : typeof recipe?.name === "string"
                    ? recipe.name
                    : "unknown";
            const sessionId = typeof p.session_id === "string"
                ? p.session_id
                : basename(path).replace(/\.[^.]+$/, "");
            return { session_id: sessionId, harness };
        }
    }
    return { session_id: basename(path).replace(/\.[^.]+$/, ""), harness: "unknown" };
}
function classifyMiss(code, vendor) {
    const table = VENDOR_MISS_CODES[vendor];
    return table[code] ?? "unknown";
}
function describeMiss(code, vendor) {
    return VENDOR_CODE_LABEL[vendor]?.[code] ?? `unrecognised miss code: ${code}`;
}
export async function analyzeCacheMisses(manifestPath, vendor) {
    const events = await readJsonl(manifestPath);
    const { session_id, harness } = deriveSessionAndHarness(events, manifestPath);
    const byCategory = {};
    const byCode = {};
    const reasons = [];
    const byCodeDetail = new Map();
    let totalMissedTokens = 0;
    for (const ev of events) {
        const cache = ev.payload?.cache;
        if (!cache)
            continue;
        if (cache.hit === "miss" && typeof cache.miss_reason === "string") {
            const code = cache.miss_reason;
            const category = classifyMiss(code, vendor);
            const tokens = typeof ev.payload?.affected_tokens === "number"
                ? ev.payload.affected_tokens
                : 0;
            const eventId = ev.event_id ?? "<no-id>";
            byCategory[category] = (byCategory[category] ?? 0) + 1;
            byCode[code] = (byCode[code] ?? 0) + 1;
            totalMissedTokens += tokens;
            const existing = byCodeDetail.get(code);
            if (existing) {
                existing.affected_tokens += tokens;
                existing.event_ids.push(eventId);
            }
            else {
                const reason = {
                    vendor,
                    code,
                    category,
                    description: describeMiss(code, vendor),
                    affected_tokens: tokens,
                    event_ids: [eventId],
                };
                byCodeDetail.set(code, reason);
                reasons.push(reason);
            }
        }
        if (cache.hit === "write" && ev.payload?.applied_transforms) {
            for (const tr of ev.payload.applied_transforms) {
                if (tr.kind === "opaque_compaction" && tr.opaque === true) {
                    const tokens = typeof ev.payload?.affected_tokens === "number"
                        ? ev.payload.affected_tokens
                        : 0;
                    const code = "compacted_session_items";
                    const category = "compaction";
                    const eventId = ev.event_id ?? "<no-id>";
                    byCategory[category] = (byCategory[category] ?? 0) + 1;
                    byCode[code] = (byCode[code] ?? 0) + 1;
                    totalMissedTokens += tokens;
                    const existing = byCodeDetail.get(code);
                    if (existing) {
                        existing.affected_tokens += tokens;
                        existing.event_ids.push(eventId);
                    }
                    else {
                        reasons.push({
                            vendor,
                            code,
                            category,
                            description: describeMiss(code, vendor),
                            affected_tokens: tokens,
                            event_ids: [eventId],
                        });
                        byCodeDetail.set(code, reasons[reasons.length - 1]);
                    }
                }
            }
        }
    }
    const vendorSpecific = {};
    for (const [v, cats] of Object.entries(VENDOR_SPECIFIC_CATEGORIES)) {
        if (v === vendor)
            vendorSpecific[v] = cats;
    }
    return {
        session_id,
        harness,
        vendor,
        total_misses: reasons.reduce((n, r) => n + r.event_ids.length, 0),
        total_missed_tokens: totalMissedTokens,
        by_category: byCategory,
        by_code: byCode,
        reasons,
        cross_provider_correlation: {
            common_to_all_vendors: COMMON_CATEGORIES.filter((c) => c in byCategory),
            vendor_specific: vendorSpecific,
        },
        source_path: manifestPath,
    };
}
/**
 * Quick analysis over an already-parsed event array. Useful for tests
 * that build fixtures in memory without writing JSONL files to disk.
 */
export function analyzeCacheMissesSync(events, vendor, sourcePath = "<in-memory>") {
    const { session_id, harness } = deriveSessionAndHarness(events, sourcePath);
    const byCategory = {};
    const byCode = {};
    const reasons = [];
    const byCodeDetail = new Map();
    let totalMissedTokens = 0;
    for (const ev of events) {
        const cache = ev.payload?.cache;
        if (!cache)
            continue;
        if (cache.hit === "miss" && typeof cache.miss_reason === "string") {
            const code = cache.miss_reason;
            const category = classifyMiss(code, vendor);
            const tokens = typeof ev.payload?.affected_tokens === "number" ? ev.payload.affected_tokens : 0;
            const eventId = ev.event_id ?? "<no-id>";
            byCategory[category] = (byCategory[category] ?? 0) + 1;
            byCode[code] = (byCode[code] ?? 0) + 1;
            totalMissedTokens += tokens;
            const existing = byCodeDetail.get(code);
            if (existing) {
                existing.affected_tokens += tokens;
                existing.event_ids.push(eventId);
            }
            else {
                const reason = {
                    vendor,
                    code,
                    category,
                    description: describeMiss(code, vendor),
                    affected_tokens: tokens,
                    event_ids: [eventId],
                };
                byCodeDetail.set(code, reason);
                reasons.push(reason);
            }
        }
        if (cache.hit === "write" && ev.payload?.applied_transforms) {
            for (const tr of ev.payload.applied_transforms) {
                if (tr.kind === "opaque_compaction" && tr.opaque === true) {
                    const tokens = typeof ev.payload?.affected_tokens === "number" ? ev.payload.affected_tokens : 0;
                    const code = "compacted_session_items";
                    const category = "compaction";
                    const eventId = ev.event_id ?? "<no-id>";
                    byCategory[category] = (byCategory[category] ?? 0) + 1;
                    byCode[code] = (byCode[code] ?? 0) + 1;
                    totalMissedTokens += tokens;
                    const existing = byCodeDetail.get(code);
                    if (existing) {
                        existing.affected_tokens += tokens;
                        existing.event_ids.push(eventId);
                    }
                    else {
                        const reason = {
                            vendor,
                            code,
                            category,
                            description: describeMiss(code, vendor),
                            affected_tokens: tokens,
                            event_ids: [eventId],
                        };
                        byCodeDetail.set(code, reason);
                        reasons.push(reason);
                    }
                }
            }
        }
    }
    const vendorSpecific = {};
    for (const [v, cats] of Object.entries(VENDOR_SPECIFIC_CATEGORIES)) {
        if (v === vendor)
            vendorSpecific[v] = cats;
    }
    return {
        session_id,
        harness,
        vendor,
        total_misses: reasons.reduce((n, r) => n + r.event_ids.length, 0),
        total_missed_tokens: totalMissedTokens,
        by_category: byCategory,
        by_code: byCode,
        reasons,
        cross_provider_correlation: {
            common_to_all_vendors: COMMON_CATEGORIES.filter((c) => c in byCategory),
            vendor_specific: vendorSpecific,
        },
        source_path: sourcePath,
    };
}
//# sourceMappingURL=cache-miss-analyzer.js.map