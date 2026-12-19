/*
 * llm-eval.test.ts — smoke + parser tests for the LLM-judge module.
 *
 * Always runs against the deterministic MockProvider so it is
 * hermetic (no network). Real-provider integration coverage lives
 * under `integration/tests/guards/minimax-e2e.test.ts`.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildJudgePrompt, judgeCacheMisses, parseJudgeResponse, _internal, } from "../src/llm-eval.ts";
function minimalManifest(events) {
    return {
        schema: "flowprobe.manifest/v1",
        session_id: "01TESTLLMEVAL",
        harness: "pi",
        harness_version: "0.42.1",
        recipe: { name: "test", commit: "0".repeat(40) },
        started_at: "2026-08-26T01:23:45.678Z",
        flow_probe_version: "0.1.0",
        environment: { model_requested: "mock-model-v1", provider: "mock" },
        events,
    };
}
test("parseJudgeResponse: valid JSON object -> typed verdict", () => {
    const v = parseJudgeResponse('{"reason":"cold_prefix","confidence":0.92,"rationale":"first call"}');
    assert.equal(v.reason, "cold_prefix");
    assert.equal(v.confidence, 0.92);
    assert.equal(v.rationale, "first call");
});
test("parseJudgeResponse: clamps confidence into [0,1]", () => {
    const v = parseJudgeResponse('{"reason":"truncation","confidence":1.7,"rationale":"high"}');
    assert.equal(v.confidence, 1);
});
test("parseJudgeResponse: trims surrounding text and un-fences JSON", () => {
    const v = parseJudgeResponse("Here is my answer:\n```json\n{\"reason\":\"compaction\",\"confidence\":0.5,\"rationale\":\"x\"}\n```\n");
    assert.equal(v.reason, "compaction");
    assert.equal(v.confidence, 0.5);
});
test("parseJudgeResponse: unknown reason -> unclassified", () => {
    const v = parseJudgeResponse('{"reason":"made-up-reason","confidence":0.5,"rationale":"y"}');
    assert.equal(v.reason, "unclassified");
});
test("parseJudgeResponse: non-JSON response -> unclassified with rationale sample", () => {
    const v = parseJudgeResponse("I think it might be truncation but I'm not sure.");
    assert.equal(v.reason, "unclassified");
    assert.ok(v.rationale.length > 0);
});
test("buildJudgePrompt: includes request_id, included_tokens, cacheable_tokens, cached_*", () => {
    const p = buildJudgePrompt("req-1", 1024, 800, 500, 300);
    assert.ok(p.includes("req-1"));
    assert.ok(p.includes("1024"));
    assert.ok(p.includes("800"));
    assert.ok(p.includes("500"));
    assert.ok(p.includes("300"));
    assert.ok(p.includes("Allowed reasons"));
});
test("judgeCacheMisses: empty manifest -> empty verdict list", async () => {
    const result = await judgeCacheMisses(minimalManifest([]), { config: { provider: "mock" } });
    assert.equal(result.verdicts.length, 0);
    assert.equal(result.provider, "mock");
});
test("judgeCacheMisses: only iterates model_requested events", async () => {
    const events = [
        {
            event_id: "e1",
            type: "model_requested",
            ts_ns: 1,
            turn: 1,
            payload: {
                request_id: "r1",
                model_requested: "m",
                operation: "chat",
                messages_count: 1,
                tools_count: 0,
                segments: [],
                included_tokens: 100,
                excluded_tokens: 0,
                cacheable_tokens: 50,
                pii_policy: "aggregate-only",
            },
        },
        {
            event_id: "e2",
            type: "run_finished",
            ts_ns: 2,
            turn: 0,
            payload: {
                status: "success",
                total_usage: { input_tokens: 0, output_tokens: 0 },
                total_cost_usd: 0,
                exit_reason: "task_complete",
            },
        },
    ];
    const result = await judgeCacheMisses(minimalManifest(events), { config: { provider: "mock" } });
    assert.equal(result.verdicts.length, 1);
    assert.equal(result.provider, "mock");
});
test("judgeCacheMisses: provider error -> unclassified verdict with redacted message", async () => {
    const events = [
        {
            event_id: "e1",
            type: "model_requested",
            ts_ns: 1,
            turn: 1,
            payload: {
                request_id: "r1",
                model_requested: "m",
                operation: "chat",
                messages_count: 1,
                tools_count: 0,
                segments: [],
                included_tokens: 100,
                excluded_tokens: 0,
                cacheable_tokens: 50,
                pii_policy: "aggregate-only",
            },
        },
    ];
    // Force the provider to throw by passing a config it can't build.
    const result = await judgeCacheMisses(minimalManifest(events), {
        config: { provider: "mock", maxRetries: 0, timeoutMs: 1 },
    });
    assert.equal(result.verdicts.length, 1);
    // Even on error the verdict is appended so the report does not skip the event.
    assert.equal(result.verdicts[0].reason, "unclassified");
});
test("_internal: taxonomy covers all 9 reasons", () => {
    const t = _internal.emptyTaxonomy();
    assert.equal(Object.keys(t).length, 9);
    assert.equal(t["cold_prefix"], 0);
    assert.equal(t["unclassified"], 0);
});
//# sourceMappingURL=llm-eval.test.js.map