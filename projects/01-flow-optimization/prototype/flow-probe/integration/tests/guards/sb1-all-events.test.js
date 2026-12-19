/*
 * sb1-all-events.test.ts — guards for the sb-1.jsonl recipe.
 *
 * sb-1 is the "all 14 events" minimal deterministic scenario. The
 * recipe declares 21 `expect_event` assertions covering every event
 * type at least once, plus min_count=2 and min_count=3 accumulators
 * for the multi-turn tool/model pairs.
 *
 * Two layers of guards:
 *
 *   1. Static — sb-1.jsonl parses, loads, and declares ≥ 14 distinct
 *      event types in its expect_event steps.
 *   2. Runtime (simulated) — an in-memory `Manifest` fixture mirroring
 *      what a correct adapter WOULD emit for sb-1 satisfies the same
 *      coverage. We assert:
 *        - all 14 event types appear
 *        - run_started is the first event in ts order
 *        - run_finished is the last event in ts order
 *        - ts_ns is strictly increasing
 *        - the fixture validates against flowprobe-schema
 *        - canonical-JSON encoding of two fixtures is byte-identical
 *          when event_id + ts_ns are pinned (proves byte-stable replay
 *          is feasible for sb-1's output shape).
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { collectExpectedEvents, loadRecipe, } from "../../../recipes/src/loader.ts";
import { validateManifest } from "../../../schema/src/validator.ts";
import { canonicalize } from "../../../common/src/canonical_json.ts";
const SB1_PATH = "<REPO_ROOT>\\projects\\01-flow-optimization\\prototype\\flow-probe\\recipes\\sb-1.jsonl";
const ALL_14_EVENT_TYPES = [
    "run_started",
    "context_discovered",
    "context_transformed",
    "model_requested",
    "model_completed",
    "tool_planned",
    "tool_started",
    "tool_completed",
    "state_changed",
    "memory_read",
    "memory_written",
    "action_committed",
    "action_recovered",
    "run_finished",
];
const VALID_SHA = "sha256:" + "0".repeat(64);
/* -------------------------------------------------------------------------- */
/*  Static guards                                                            */
/* -------------------------------------------------------------------------- */
describe("sb-1: recipe format", () => {
    it("loads + validates + has ≥ 14 expect_event steps covering all 14 types", () => {
        const result = loadRecipe(SB1_PATH);
        assert.equal(result.jsonlErrors.length, 0, `JSONL parse errors: ${JSON.stringify(result.jsonlErrors)}`);
        assert.ok(result.validation.valid, `validation errors: ${JSON.stringify(result.validation.errors)}`);
        const events = collectExpectedEvents(result.recipe);
        assert.ok(events.length >= 14, `sb-1 must have ≥ 14 expect_event steps, has ${events.length}`);
        const seen = new Set(events.map((e) => e.type));
        for (const t of ALL_14_EVENT_TYPES) {
            assert.ok(seen.has(t), `sb-1 must reference event type '${t}'; saw ${[...seen].join(",")}`);
        }
    });
    it("has min_count >= 2 for model_requested/model_completed/tool_planned/tool_started/tool_completed (multi-turn)", () => {
        const result = loadRecipe(SB1_PATH);
        const events = collectExpectedEvents(result.recipe);
        const types = [
            "model_requested",
            "model_completed",
            "tool_planned",
            "tool_started",
            "tool_completed",
        ];
        for (const t of types) {
            const matches = events.filter((e) => e.type === t);
            const max = Math.max(...matches.map((e) => e.minCount));
            assert.ok(max >= 2, `sb-1 must assert min_count>=2 for ${t} (multi-turn), ` +
                `got max=${max} across ${matches.length} assertions`);
        }
    });
    it("declares an expect_tools_count of 3 (matches setup.tools length)", () => {
        const result = loadRecipe(SB1_PATH);
        const counts = result.recipe.steps
            .filter((s) => s.step === "expect_tools_count")
            .map((s) => s.count);
        assert.ok(counts.length >= 1, `sb-1 must declare expect_tools_count, has ${counts.length}`);
        assert.equal(counts[0], 3, `sb-1 expect_tools_count should be 3 (echo+read+write), got ${counts[0]}`);
    });
    it("declares tool_schema / system / user / memory expect_segment assertions", () => {
        const result = loadRecipe(SB1_PATH);
        const segs = result.recipe.steps
            .filter((s) => s.step === "expect_segment");
        const sources = new Set(segs.map((s) => s.source));
        for (const src of ["system", "user", "tool_schema", "memory"]) {
            assert.ok(sources.has(src), `sb-1 must reference expect_segment source '${src}'; saw ${[...sources].join(",")}`);
        }
    });
});
/**
 * Build a Manifest fixture representing what a correct adapter would
 * emit for sb-1: every one of the 14 event types appears exactly once,
 * plus the multi-turn accumulator counts.
 *
 * Layout:
 *   turn 0 (session-level):  run_started
 *   turn 1: context_discovered, context_transformed,
 *           model_requested, model_completed,
 *           memory_read, tool_planned, tool_started, tool_completed,
 *           state_changed, memory_written, action_committed
 *   turn 2: model_requested, model_completed,
 *           tool_planned, tool_started, tool_completed,
 *           action_recovered
 *   turn 0 (session-level):  run_finished
 */
function buildSb1Fixture(opts = {}) {
    const pinned = opts.pinned ?? true;
    function id(idx) {
        return pinned ? `evt-sb1-${idx.toString().padStart(4, "0")}` : `evt-${idx}`;
    }
    function ts(idx) {
        return pinned
            ? 1_700_000_000_000_000_000 + idx * 1_000_000 // +1ms each
            : 1_700_000_000_000_000_000 + idx;
    }
    const events = [];
    // ---- session-level ---------------------------------------------------------
    events.push({
        event_id: id(1),
        type: "run_started",
        ts_ns: ts(1),
        turn: 0,
        payload: {
            task_id: "task-sb1-001",
            user_input: { redacted: true, hash: VALID_SHA, token_estimate: 22 },
            recipe: {
                name: "sb-1",
                commit: "b1b1b1b1b1b1b1b1b1b1b1b1b1b1b1b1b1b1b1b1",
            },
            environment: {
                model_requested: "claude-haiku-4-5",
                provider: "anthropic",
                host_os: "linux",
            },
            harness_config: { max_tokens: 4096, temperature: 0.2 },
            pii_policy: "local-only",
        },
    });
    // ---- turn 1: discover + transform + greet + memory + tool + state ---------
    events.push({
        event_id: id(2),
        type: "context_discovered",
        ts_ns: ts(2),
        turn: 1,
        payload: {
            source: "system",
            count: 1,
            candidate_tokens: 200,
            segment_ids: ["seg-sys-1"],
        },
    });
    events.push({
        event_id: id(3),
        type: "context_discovered",
        ts_ns: ts(3),
        turn: 1,
        payload: {
            source: "user",
            count: 1,
            candidate_tokens: 22,
            segment_ids: ["seg-user-1"],
        },
    });
    events.push({
        event_id: id(4),
        type: "context_discovered",
        ts_ns: ts(4),
        turn: 1,
        payload: {
            source: "tool_result",
            count: 3,
            candidate_tokens: 180,
            segment_ids: ["seg-tool-echo", "seg-tool-read", "seg-tool-write"],
        },
    });
    events.push({
        event_id: id(5),
        type: "context_transformed",
        ts_ns: ts(5),
        turn: 1,
        payload: {
            segment_id: "seg-sys-1",
            source_before: "system",
            source_after: "system",
            applied_transforms: [
                {
                    kind: "passthrough",
                    before_hash: VALID_SHA,
                    after_hash: VALID_SHA,
                    before_tokens: 200,
                    after_tokens: 200,
                    reason: "stable_layer.passthrough",
                    opaque: false,
                },
            ],
            before_hash: VALID_SHA,
            after_hash: VALID_SHA,
            pii_policy: "hash-only",
        },
    });
    events.push({
        event_id: id(6),
        type: "model_requested",
        ts_ns: ts(6),
        turn: 1,
        payload: {
            request_id: "req-sb1-1",
            model_requested: "claude-haiku-4-5",
            operation: "chat",
            messages_count: 1,
            tools_count: 3,
            segments: ["seg-sys-1", "seg-user-1", "seg-tool-echo", "seg-tool-read", "seg-tool-write"],
            system_prompt_hash: VALID_SHA,
            included_tokens: 402,
            excluded_tokens: 0,
            cacheable_tokens: 380,
            estimated_cost_usd: 0.000402,
            pii_policy: "aggregate-only",
        },
    });
    events.push({
        event_id: id(7),
        type: "model_completed",
        ts_ns: ts(7),
        turn: 1,
        payload: {
            request_id: "req-sb1-1",
            response_id: "msg-sb1-1",
            model_actual: "claude-haiku-4-5",
            finish_reason: "tool_use",
            usage: {
                input_tokens: 402,
                output_tokens: 38,
                cached_read_tokens: 380,
                cached_write_tokens: 22,
                reasoning_tokens: 0,
                tool_calls: 1,
            },
            latency_ms: 180,
            cost_usd: 0.00040,
        },
    });
    events.push({
        event_id: id(8),
        type: "memory_read",
        ts_ns: ts(8),
        turn: 1,
        payload: {
            memory_id: "mem-pref-001",
            kind: "user_preference",
            result_segment_ids: ["seg-mem-pref"],
            cache_hit: false,
            query_redacted: { hash: VALID_SHA, tokens: 8 },
            pii_policy: "local-only",
        },
    });
    events.push({
        event_id: id(9),
        type: "tool_planned",
        ts_ns: ts(9),
        turn: 1,
        payload: {
            tool_call_id: "tc-sb1-1",
            tool_name: "write",
            arguments_redacted: { hash: VALID_SHA, arg_keys: ["path", "content"], size_bytes: 128 },
            parent_request_id: "req-sb1-1",
            risk_class: "write",
            approval_required: false,
        },
    });
    events.push({
        event_id: id(10),
        type: "tool_started",
        ts_ns: ts(10),
        turn: 1,
        payload: { tool_call_id: "tc-sb1-1", started_at_ns: ts(10) },
    });
    events.push({
        event_id: id(11),
        type: "tool_completed",
        ts_ns: ts(11),
        turn: 1,
        payload: {
            tool_call_id: "tc-sb1-1",
            status: "ok",
            result_redacted: { hash: VALID_SHA, size_bytes: 64, truncated: false },
            latency_ms: 12,
            effect_summary: "file_write",
        },
    });
    events.push({
        event_id: id(12),
        type: "state_changed",
        ts_ns: ts(12),
        turn: 1,
        payload: {
            key: "memory_index",
            before_hash: VALID_SHA,
            after_hash: VALID_SHA,
            scope: "session",
            reason: "memory_write_committed",
        },
    });
    events.push({
        event_id: id(13),
        type: "memory_written",
        ts_ns: ts(13),
        turn: 1,
        payload: {
            memory_id: "mem-note-001",
            kind: "project_fact",
            source_turn: 1,
            confidence: 0.92,
            allowed_scope: ["session"],
            content_redacted: { hash: VALID_SHA, tokens: 24 },
            pii_policy: "local-only",
        },
    });
    events.push({
        event_id: id(14),
        type: "action_committed",
        ts_ns: ts(14),
        turn: 1,
        payload: {
            action_id: "act-sb1-1",
            kind: "file_write",
            effect: "write",
            reversible: true,
            idempotency_key: "idemp-sb1-1",
            precondition_hash: VALID_SHA,
            postcondition_hash: VALID_SHA,
            target_redacted: { hash: VALID_SHA, tokens: 8 },
        },
    });
    // ---- turn 2: echo uppercased greeting + recovery event --------------------
    events.push({
        event_id: id(15),
        type: "model_requested",
        ts_ns: ts(15),
        turn: 2,
        payload: {
            request_id: "req-sb1-2",
            model_requested: "claude-haiku-4-5",
            operation: "chat",
            messages_count: 2,
            tools_count: 3,
            segments: ["seg-sys-1", "seg-user-2"],
            system_prompt_hash: VALID_SHA,
            included_tokens: 420,
            excluded_tokens: 0,
            cacheable_tokens: 380,
            estimated_cost_usd: 0.00042,
            pii_policy: "aggregate-only",
        },
    });
    events.push({
        event_id: id(16),
        type: "model_completed",
        ts_ns: ts(16),
        turn: 2,
        payload: {
            request_id: "req-sb1-2",
            response_id: "msg-sb1-2",
            model_actual: "claude-haiku-4-5",
            finish_reason: "tool_use",
            usage: {
                input_tokens: 420,
                output_tokens: 24,
                cached_read_tokens: 380,
                cached_write_tokens: 40,
                reasoning_tokens: 0,
                tool_calls: 1,
            },
            latency_ms: 165,
            cost_usd: 0.00041,
        },
    });
    events.push({
        event_id: id(17),
        type: "tool_planned",
        ts_ns: ts(17),
        turn: 2,
        payload: {
            tool_call_id: "tc-sb1-2",
            tool_name: "echo",
            arguments_redacted: { hash: VALID_SHA, arg_keys: ["text"], size_bytes: 32 },
            parent_request_id: "req-sb1-2",
            risk_class: "execute",
            approval_required: false,
        },
    });
    events.push({
        event_id: id(18),
        type: "tool_started",
        ts_ns: ts(18),
        turn: 2,
        payload: { tool_call_id: "tc-sb1-2", started_at_ns: ts(18) },
    });
    events.push({
        event_id: id(19),
        type: "tool_completed",
        ts_ns: ts(19),
        turn: 2,
        payload: {
            tool_call_id: "tc-sb1-2",
            status: "ok",
            result_redacted: { hash: VALID_SHA, size_bytes: 48, truncated: false },
            latency_ms: 8,
            effect_summary: "echo_result",
        },
    });
    events.push({
        event_id: id(20),
        type: "action_recovered",
        ts_ns: ts(20),
        turn: 2,
        payload: {
            action_id: "act-sb1-1",
            recovery_kind: "compensate",
            outcome: "success",
            recovered_effect_summary: "rolled back partial write due to schema mismatch",
        },
    });
    // ---- session-level --------------------------------------------------------
    events.push({
        event_id: id(21),
        type: "run_finished",
        ts_ns: ts(21),
        turn: 0,
        payload: {
            status: "success",
            total_usage: {
                input_tokens: 822,
                output_tokens: 62,
                cached_read_tokens: 760,
                cached_write_tokens: 62,
                reasoning_tokens: 0,
                tool_calls: 2,
            },
            total_cost_usd: 0.00081,
            exit_reason: "task_complete",
            summary_redacted: { hash: VALID_SHA, tokens: 22 },
        },
    });
    return {
        schema: "flowprobe.manifest/v1",
        session_id: "01HZX3R7K0Q3F4W2M8YJBDX5P1",
        harness: "pi",
        harness_version: "0.42.1",
        recipe: {
            name: "sb-1",
            commit: "b1b1b1b1b1b1b1b1b1b1b1b1b1b1b1b1b1b1b1b1",
            source: "https://harness-core-research.local/recipes/sb-1",
        },
        started_at: "2026-08-26T01:23:45.678Z",
        flow_probe_version: "0.1.0",
        environment: {
            model_requested: "claude-haiku-4-5",
            provider: "anthropic",
            host_os: "linux",
        },
        events,
    };
}
/* -------------------------------------------------------------------------- */
/*  Simulated-adapter runtime guards                                         */
/* -------------------------------------------------------------------------- */
describe("sb-1: simulated adapter output (in-memory fixture)", () => {
    it("fixture carries every one of the 14 event types", () => {
        const m = buildSb1Fixture();
        const seen = new Set(m.events.map((e) => e.type));
        for (const t of ALL_14_EVENT_TYPES) {
            assert.ok(seen.has(t), `fixture missing event type '${t}'; saw ${[...seen].join(",")}`);
        }
    });
    it("first event is run_started, last event is run_finished", () => {
        const m = buildSb1Fixture();
        assert.equal(m.events[0].type, "run_started");
        assert.equal(m.events[m.events.length - 1].type, "run_finished");
    });
    it("ts_ns is strictly increasing across all events", () => {
        const m = buildSb1Fixture();
        for (let i = 1; i < m.events.length; i++) {
            const prev = m.events[i - 1].ts_ns;
            const cur = m.events[i].ts_ns;
            assert.ok(cur > prev, `event ${i} (${m.events[i].type}) ts_ns=${cur} must be > prev ts_ns=${prev}`);
        }
    });
    it("every event payload matches its type's contract (validated by schema)", () => {
        const m = buildSb1Fixture();
        const result = validateManifest(m);
        assert.equal(result.valid, true, `fixture failed schema validation; errors=${JSON.stringify(result.valid === false ? result.errors : [])}`);
    });
    it("model_requested carries tools_count == 3 (matches recipe expect_tools_count)", () => {
        const m = buildSb1Fixture();
        const modelRequested = m.events.filter((e) => e.type === "model_requested");
        assert.ok(modelRequested.length >= 2);
        for (const mr of modelRequested) {
            assert.equal(mr.payload.tools_count, 3);
        }
    });
    it("tool-schema source is emitted as 'tool_result' (recipe uses 'tool_schema', manifest uses 'tool_result')", () => {
        // The recipe's `expect_segment.source` enum includes 'tool_schema' as
        // a recipe-only label, but the manifest schema's Source enum uses
        // 'tool_result' (the tool schema bucket is reported as tool_result in
        // the manifest envelope). A correct adapter for sb-1 emits the
        // manifest-canonical value, which is why we use it here.
        const m = buildSb1Fixture();
        const toolEvents = m.events.filter((e) => e.type === "context_discovered");
        let foundToolResult = false;
        for (const ev of toolEvents) {
            if (ev.payload.source === "tool_result")
                foundToolResult = true;
            assert.notEqual(ev.payload.source, "tool_schema", `context_discovered payload.source='tool_schema' is NOT a valid manifest Source enum value`);
        }
        assert.ok(foundToolResult, "fixture must include a tool_result context_discovered");
    });
    it("multi-turn tool/model coverage satisfies min_count ≥ 2", () => {
        const m = buildSb1Fixture();
        function count(t) {
            return m.events.filter((e) => e.type === t).length;
        }
        for (const t of [
            "model_requested",
            "model_completed",
            "tool_planned",
            "tool_started",
            "tool_completed",
        ]) {
            assert.ok(count(t) >= 2, `fixture must emit ≥ 2 ${t} events (multi-turn), got ${count(t)}`);
        }
    });
});
/* -------------------------------------------------------------------------- */
/*  Byte-stable replay                                                       */
/* -------------------------------------------------------------------------- */
describe("sb-1: byte-stable replay (in-memory canonical form)", () => {
    it("two pinned copies of the fixture hash to identical sha256", () => {
        const a = buildSb1Fixture({ pinned: true });
        const b = buildSb1Fixture({ pinned: true });
        const canA = canonicalize(a);
        const canB = canonicalize(b);
        assert.equal(canA, canB, "pinned fixtures must produce identical canonical JSON");
        const sha = createHash("sha256").update(canA).digest("hex");
        assert.match(sha, /^[0-9a-f]{64}$/);
        // Run again — deterministic.
        const sha2 = createHash("sha256").update(canonicalize(a)).digest("hex");
        assert.equal(sha2, sha);
    });
    it("canonical JSON has no insignificant whitespace", () => {
        const a = buildSb1Fixture({ pinned: true });
        const can = canonicalize(a);
        assert.ok(!can.includes("\n"), "canonical JSON must not contain newlines");
        assert.ok(!can.includes("  "), "canonical JSON must not contain padding spaces");
        assert.ok(!can.includes(": "), "canonical JSON must not contain ': '");
    });
    it("canonical JSON sorts the envelope keys lexicographically", () => {
        // Build a small dedicated fixture whose envelope has no nested
        // objects sharing the same first-letter as envelope keys. Verify
        // the envelope's key order by parsing the canonical output and
        // checking that Object.keys() matches the lexically sorted list.
        const env = {
            schema: "flowprobe.manifest/v1",
            session_id: "01HZX3R7K0Q3F4W2M8YJBDX5P1",
            harness: "pi",
            harness_version: "0.42.1",
            recipe: { name: "x" },
            started_at: "2026-08-26T01:23:45.678Z",
            flow_probe_version: "0.1.0",
            events: [],
        };
        const can = canonicalize(env);
        const parsed = JSON.parse(can);
        const actualOrder = Object.keys(parsed);
        const expectedOrder = [...actualOrder].sort();
        assert.deepEqual(actualOrder, expectedOrder, `envelope keys must appear in lexical order; got ${actualOrder.join(",")}`);
        // Spot-check the first key alphabetically is 'events'.
        assert.equal(actualOrder[0], "events");
        assert.equal(actualOrder[actualOrder.length - 1], "started_at");
    });
    it("two unpinned fixtures still hash to identical sha256 (canonical key sort is independent of construction order)", () => {
        const a = buildSb1Fixture({ pinned: false });
        const b = buildSb1Fixture({ pinned: false });
        const shaA = createHash("sha256").update(canonicalize(a)).digest("hex");
        const shaB = createHash("sha256").update(canonicalize(b)).digest("hex");
        assert.equal(shaA, shaB, "unpinned fixtures must still be byte-stable because canonical_json sorts keys");
    });
});
//# sourceMappingURL=sb1-all-events.test.js.map