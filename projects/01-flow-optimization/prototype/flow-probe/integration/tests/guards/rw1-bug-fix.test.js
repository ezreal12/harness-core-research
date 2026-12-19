/*
 * rw1-bug-fix.test.ts — guards for the rw-1.jsonl recipe.
 *
 * rw-1 is the real-workflow single-file bug-fix task:
 *   1. setup_repo materialises hello.py (buggy) + test_hello.py (test).
 *   2. issue describes the bug ("greet should return 'Hi <name>!'").
 *   3. user asks the adapter to fix it.
 *   4. expect_event / expect_files_after / expect_test_pass lock the
 *      correct outcome (file contents + pytest result).
 *
 * This file verifies the recipe is well-formed, the simulated adapter
 * output is consistent, and the expected file contents match what an
 * LLM would produce to make test_hello.py pass.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { loadRecipe, splitScenarios, } from "../../../recipes/src/loader.ts";
import { validateManifest } from "../../../schema/src/validator.ts";
const RW1_PATH = "<REPO_ROOT>\\projects\\01-flow-optimization\\prototype\\flow-probe\\recipes\\rw-1.jsonl";
const VALID_SHA = "sha256:" + "0".repeat(64);
/* -------------------------------------------------------------------------- */
/*  Recipe-format static guards                                              */
/* -------------------------------------------------------------------------- */
describe("rw-1: recipe format", () => {
    it("loads + validates as a single scenario", () => {
        const result = loadRecipe(RW1_PATH);
        assert.equal(result.jsonlErrors.length, 0, `JSONL parse errors: ${JSON.stringify(result.jsonlErrors)}`);
        assert.ok(result.validation.valid, `validation errors: ${JSON.stringify(result.validation.errors)}`);
        const scenarios = splitScenarios(result.recipe);
        assert.equal(scenarios.length, 1, `rw-1 must have 1 scenario (one setup_repo), got ${scenarios.length}`);
    });
    it("declares setup_repo with hello.py + test_hello.py", () => {
        const { recipe } = loadRecipe(RW1_PATH);
        const setup = recipe.steps.find((s) => s.step === "setup_repo");
        assert.ok(setup, "rw-1 must have setup_repo");
        assert.ok(Object.prototype.hasOwnProperty.call(setup.files, "hello.py"), "rw-1 setup_repo.files must include 'hello.py'");
        assert.ok(Object.prototype.hasOwnProperty.call(setup.files, "test_hello.py"), "rw-1 setup_repo.files must include 'test_hello.py'");
        // The bug: greet currently returns just 'Hi'.
        const helloPy = setup.files["hello.py"];
        assert.match(helloPy, /def greet\(name\)/, "hello.py must define greet(name)");
        assert.match(helloPy, /return\s+['"]Hi['"]/, "hello.py must currently return just 'Hi' (the bug)");
        // The test: greet('world') should equal 'Hi world!'.
        const test = setup.files["test_hello.py"];
        assert.match(test, /assert\s+greet\(['"]world['"]\)\s*==\s*['"]Hi world!['"]/);
    });
    it("declares issue with description + test_path=test_hello.py", () => {
        const { recipe } = loadRecipe(RW1_PATH);
        const issue = recipe.steps.find((s) => s.step === "issue");
        assert.ok(issue, "rw-1 must have issue step");
        assert.equal(issue.test_path, "test_hello.py", "rw-1 issue.test_path must be 'test_hello.py'");
        assert.ok(issue.description.length > 20, "rw-1 issue.description must be a substantive paragraph");
        assert.match(issue.description, /Hi <name>!/, "rw-1 issue.description must mention 'Hi <name>!' (the expected return)");
    });
    it("declares expect_files_after.hello.py with the corrected source", () => {
        const { recipe } = loadRecipe(RW1_PATH);
        const fa = recipe.steps.find((s) => s.step === "expect_files_after");
        assert.ok(fa, "rw-1 must have expect_files_after");
        assert.ok(Object.prototype.hasOwnProperty.call(fa, "hello.py"), "rw-1 expect_files_after must include hello.py");
        const corrected = fa["hello.py"];
        assert.match(corrected, /def greet\(name\):/);
        assert.match(corrected, /f['"]Hi \{name\}!['"]/);
    });
    it("declares expect_test_pass with command=pytest test_hello.py", () => {
        const { recipe } = loadRecipe(RW1_PATH);
        const tp = recipe.steps.find((s) => s.step === "expect_test_pass");
        assert.ok(tp, "rw-1 must have expect_test_pass");
        assert.equal(tp.path, "test_hello.py");
        assert.equal(tp.command, "pytest test_hello.py");
    });
    it("requires ≥ 3 tool calls (read hello.py + edit hello.py + run pytest)", () => {
        const { recipe } = loadRecipe(RW1_PATH);
        const tp = recipe.steps.find((s) => s.step === "expect_event" && s.type === "tool_planned");
        assert.ok(tp, "rw-1 must declare expect_event tool_planned");
        assert.ok((tp.min_count ?? 1) >= 3, `tool_planned min_count must be ≥ 3, got ${tp.min_count}`);
        const ts = recipe.steps.find((s) => s.step === "expect_event" && s.type === "tool_started");
        assert.ok(ts);
        assert.ok((ts.min_count ?? 1) >= 3);
        const tc = recipe.steps.find((s) => s.step === "expect_event" && s.type === "tool_completed");
        assert.ok(tc);
        assert.ok((tc.min_count ?? 1) >= 3);
    });
    it("declares action_committed (at least 1 — the file write)", () => {
        const { recipe } = loadRecipe(RW1_PATH);
        const ac = recipe.steps.find((s) => s.step === "expect_event" && s.type === "action_committed");
        assert.ok(ac);
        assert.ok((ac.min_count ?? 1) >= 1);
    });
    it("declares the 8 required event types (no memory / recovery — expected absent per rubric §6 F1/F7)", () => {
        const { recipe } = loadRecipe(RW1_PATH);
        const REQUIRED = [
            "run_started",
            "context_discovered",
            "context_transformed",
            "model_requested",
            "model_completed",
            "tool_planned",
            "tool_started",
            "tool_completed",
            "action_committed",
            "run_finished",
        ];
        const types = new Set(recipe.steps
            .filter((s) => s.step === "expect_event")
            .map((s) => s.type));
        for (const t of REQUIRED) {
            assert.ok(types.has(t), `rw-1 must declare expect_event ${t}; got ${[...types].join(",")}`);
        }
    });
    it("does NOT declare memory_read / memory_written / action_recovered (per rubric §6)", () => {
        const { recipe } = loadRecipe(RW1_PATH);
        const types = new Set(recipe.steps
            .filter((s) => s.step === "expect_event")
            .map((s) => s.type));
        for (const t of ["memory_read", "memory_written", "action_recovered"]) {
            assert.ok(!types.has(t), `rw-1 must NOT declare ${t} (optional event absent per rubric); got ${[...types].join(",")}`);
        }
    });
});
function buildRw1Fixture(opts = {}) {
    const pinned = opts.pinned ?? true;
    function id(i) {
        return pinned ? `evt-rw1-${i.toString().padStart(4, "0")}` : `evt-${i}`;
    }
    function ts(i) {
        return pinned
            ? 1_700_000_000_000_000_000 + i * 1_000_000
            : 1_700_000_000_000_000_000 + i;
    }
    const events = [];
    events.push({
        event_id: id(1),
        type: "run_started",
        ts_ns: ts(1),
        turn: 0,
        payload: {
            task_id: "task-rw1-001",
            user_input: { redacted: true, hash: VALID_SHA, token_estimate: 18 },
            recipe: { name: "rw-1", commit: "c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1" },
            environment: {
                model_requested: "claude-haiku-4-5",
                provider: "anthropic",
                host_os: "linux",
            },
            harness_config: { max_tokens: 4096, temperature: 0.2 },
            pii_policy: "local-only",
        },
    });
    events.push({
        event_id: id(2),
        type: "context_discovered",
        ts_ns: ts(2),
        turn: 1,
        payload: {
            source: "user",
            count: 1,
            candidate_tokens: 18,
            segment_ids: ["seg-user-issue"],
        },
    });
    events.push({
        event_id: id(3),
        type: "context_transformed",
        ts_ns: ts(3),
        turn: 1,
        payload: {
            segment_id: "seg-user-issue",
            source_before: "user",
            source_after: "user",
            applied_transforms: [
                {
                    kind: "passthrough",
                    before_hash: VALID_SHA,
                    after_hash: VALID_SHA,
                    before_tokens: 18,
                    after_tokens: 18,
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
        event_id: id(4),
        type: "model_requested",
        ts_ns: ts(4),
        turn: 1,
        payload: {
            request_id: "req-rw1-1",
            model_requested: "claude-haiku-4-5",
            operation: "chat",
            messages_count: 1,
            tools_count: 3,
            segments: ["seg-user-issue"],
            included_tokens: 28,
            excluded_tokens: 0,
            cacheable_tokens: 0,
            pii_policy: "aggregate-only",
        },
    });
    events.push({
        event_id: id(5),
        type: "model_completed",
        ts_ns: ts(5),
        turn: 1,
        payload: {
            request_id: "req-rw1-1",
            response_id: "msg-rw1-1",
            model_actual: "claude-haiku-4-5",
            finish_reason: "tool_use",
            usage: {
                input_tokens: 28,
                output_tokens: 40,
                reasoning_tokens: 0,
                tool_calls: 1,
            },
            latency_ms: 180,
            cost_usd: 0.00004,
        },
    });
    // Tool 1: read hello.py
    events.push({
        event_id: id(6),
        type: "tool_planned",
        ts_ns: ts(6),
        turn: 1,
        payload: {
            tool_call_id: "tc-rw1-1",
            tool_name: "read",
            arguments_redacted: { hash: VALID_SHA, arg_keys: ["path"], size_bytes: 16 },
            parent_request_id: "req-rw1-1",
            risk_class: "read",
            approval_required: false,
        },
    });
    events.push({
        event_id: id(7),
        type: "tool_started",
        ts_ns: ts(7),
        turn: 1,
        payload: { tool_call_id: "tc-rw1-1", started_at_ns: ts(7) },
    });
    events.push({
        event_id: id(8),
        type: "tool_completed",
        ts_ns: ts(8),
        turn: 1,
        payload: {
            tool_call_id: "tc-rw1-1",
            status: "ok",
            result_redacted: { hash: VALID_SHA, size_bytes: 64, truncated: false },
            latency_ms: 4,
            effect_summary: "file_read",
        },
    });
    events.push({
        event_id: id(9),
        type: "model_requested",
        ts_ns: ts(9),
        turn: 2,
        payload: {
            request_id: "req-rw1-2",
            model_requested: "claude-haiku-4-5",
            operation: "chat",
            messages_count: 2,
            tools_count: 3,
            segments: ["seg-user-issue"],
            included_tokens: 92,
            excluded_tokens: 0,
            cacheable_tokens: 0,
            pii_policy: "aggregate-only",
        },
    });
    events.push({
        event_id: id(10),
        type: "model_completed",
        ts_ns: ts(10),
        turn: 2,
        payload: {
            request_id: "req-rw1-2",
            response_id: "msg-rw1-2",
            model_actual: "claude-haiku-4-5",
            finish_reason: "tool_use",
            usage: {
                input_tokens: 92,
                output_tokens: 30,
                reasoning_tokens: 0,
                tool_calls: 1,
            },
            latency_ms: 200,
            cost_usd: 0.00009,
        },
    });
    // Tool 2: edit hello.py (write the corrected source).
    events.push({
        event_id: id(11),
        type: "tool_planned",
        ts_ns: ts(11),
        turn: 2,
        payload: {
            tool_call_id: "tc-rw1-2",
            tool_name: "edit",
            arguments_redacted: { hash: VALID_SHA, arg_keys: ["path", "content"], size_bytes: 96 },
            parent_request_id: "req-rw1-2",
            risk_class: "write",
            approval_required: false,
        },
    });
    events.push({
        event_id: id(12),
        type: "tool_started",
        ts_ns: ts(12),
        turn: 2,
        payload: { tool_call_id: "tc-rw1-2", started_at_ns: ts(12) },
    });
    events.push({
        event_id: id(13),
        type: "tool_completed",
        ts_ns: ts(13),
        turn: 2,
        payload: {
            tool_call_id: "tc-rw1-2",
            status: "ok",
            result_redacted: { hash: VALID_SHA, size_bytes: 32, truncated: false },
            latency_ms: 8,
            effect_summary: "file_write",
        },
    });
    // Action committed for the file write.
    events.push({
        event_id: id(14),
        type: "action_committed",
        ts_ns: ts(14),
        turn: 2,
        payload: {
            action_id: "act-rw1-1",
            kind: "file_write",
            effect: "write",
            reversible: true,
            idempotency_key: "idemp-rw1-1",
            precondition_hash: VALID_SHA,
            postcondition_hash: VALID_SHA,
            target_redacted: { hash: VALID_SHA, tokens: 12 },
        },
    });
    events.push({
        event_id: id(15),
        type: "model_requested",
        ts_ns: ts(15),
        turn: 3,
        payload: {
            request_id: "req-rw1-3",
            model_requested: "claude-haiku-4-5",
            operation: "chat",
            messages_count: 3,
            tools_count: 3,
            segments: ["seg-user-issue"],
            included_tokens: 124,
            excluded_tokens: 0,
            cacheable_tokens: 0,
            pii_policy: "aggregate-only",
        },
    });
    events.push({
        event_id: id(16),
        type: "model_completed",
        ts_ns: ts(16),
        turn: 3,
        payload: {
            request_id: "req-rw1-3",
            response_id: "msg-rw1-3",
            model_actual: "claude-haiku-4-5",
            finish_reason: "tool_use",
            usage: {
                input_tokens: 124,
                output_tokens: 16,
                reasoning_tokens: 0,
                tool_calls: 1,
            },
            latency_ms: 190,
            cost_usd: 0.00012,
        },
    });
    // Tool 3: run pytest test_hello.py.
    events.push({
        event_id: id(17),
        type: "tool_planned",
        ts_ns: ts(17),
        turn: 3,
        payload: {
            tool_call_id: "tc-rw1-3",
            tool_name: "bash",
            arguments_redacted: { hash: VALID_SHA, arg_keys: ["command"], size_bytes: 32 },
            parent_request_id: "req-rw1-3",
            risk_class: "execute",
            approval_required: false,
        },
    });
    events.push({
        event_id: id(18),
        type: "tool_started",
        ts_ns: ts(18),
        turn: 3,
        payload: { tool_call_id: "tc-rw1-3", started_at_ns: ts(18) },
    });
    events.push({
        event_id: id(19),
        type: "tool_completed",
        ts_ns: ts(19),
        turn: 3,
        payload: {
            tool_call_id: "tc-rw1-3",
            status: "ok",
            result_redacted: { hash: VALID_SHA, size_bytes: 128, truncated: false },
            latency_ms: 320,
            effect_summary: "pytest_pass",
        },
    });
    events.push({
        event_id: id(20),
        type: "run_finished",
        ts_ns: ts(20),
        turn: 0,
        payload: {
            status: "success",
            total_usage: {
                input_tokens: 244,
                output_tokens: 86,
                reasoning_tokens: 0,
                tool_calls: 3,
            },
            total_cost_usd: 0.00025,
            exit_reason: "task_complete",
            summary_redacted: { hash: VALID_SHA, tokens: 18 },
        },
    });
    return {
        schema: "flowprobe.manifest/v1",
        session_id: "01HZX3R7K0Q3F4W2M8YJBDX5P1",
        harness: "pi",
        harness_version: "0.42.1",
        recipe: {
            name: "rw-1",
            commit: "c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1",
            source: "https://harness-core-research.local/recipes/rw-1",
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
describe("rw-1: expected adapter behavior (fixture)", () => {
    it("emits at least one of every event type the recipe expects", () => {
        const { recipe } = loadRecipe(RW1_PATH);
        const expected = recipe.steps
            .filter((s) => s.step === "expect_event")
            .map((s) => s.type);
        const m = buildRw1Fixture();
        const seen = new Set(m.events.map((e) => e.type));
        for (const t of expected) {
            assert.ok(seen.has(t), `fixture must emit at least one ${t} event; saw ${[...seen].join(",")}`);
        }
    });
    it("emits ≥ 3 tool calls (read, edit, pytest)", () => {
        const m = buildRw1Fixture();
        const tools = m.events.filter((e) => e.type === "tool_planned");
        assert.ok(tools.length >= 3, `fixture must emit ≥ 3 tool_planned events, got ${tools.length}`);
        const names = new Set(tools.map((e) => e.payload.tool_name));
        // Expect at least one of each: read, edit, bash (the pytest invocation).
        assert.ok(names.has("read"), "fixture must include a 'read' tool call");
        assert.ok(names.has("edit"), "fixture must include an 'edit' tool call");
        assert.ok(names.has("bash"), "fixture must include a 'bash' tool call");
    });
    it("emits multiple model_requested / model_completed pairs (multi-turn)", () => {
        const m = buildRw1Fixture();
        const mrCount = m.events.filter((e) => e.type === "model_requested").length;
        const mcCount = m.events.filter((e) => e.type === "model_completed").length;
        assert.ok(mrCount >= 2, `model_requested count must be ≥ 2, got ${mrCount}`);
        assert.equal(mrCount, mcCount, "model_requested count must match model_completed");
    });
    it("emits at least one action_committed (the file write)", () => {
        const m = buildRw1Fixture();
        const ac = m.events.filter((e) => e.type === "action_committed");
        assert.ok(ac.length >= 1, `fixture must emit ≥ 1 action_committed, got ${ac.length}`);
        for (const e of ac) {
            const p = e.payload;
            assert.equal(p.kind, "file_write");
            assert.equal(p.effect, "write");
        }
    });
    it("fixture validates against flowprobe-schema", () => {
        const m = buildRw1Fixture();
        const result = validateManifest(m);
        assert.equal(result.valid, true, `fixture failed schema validation; errors=${JSON.stringify(result.valid === false ? result.errors : [])}`);
    });
    it("ts_ns is strictly increasing", () => {
        const m = buildRw1Fixture();
        for (let i = 1; i < m.events.length; i++) {
            assert.ok(m.events[i].ts_ns > m.events[i - 1].ts_ns, `event ${i} ts_ns must be > prev`);
        }
    });
});
/* -------------------------------------------------------------------------- */
/*  Bug-fix verification (logical)                                           */
/* -------------------------------------------------------------------------- */
describe("rw-1: bug-fix verification (logical)", () => {
    it("expect_files_after.hello.py is exactly what makes test_hello.py pass", () => {
        const { recipe } = loadRecipe(RW1_PATH);
        const fa = recipe.steps.find((s) => s.step === "expect_files_after");
        const corrected = fa["hello.py"];
        // The expected corrected source — f-string interpolating {name}.
        const expected = `def greet(name):\n    return f'Hi {name}!'\n`;
        assert.equal(corrected, expected, `expect_files_after.hello.py must equal ${JSON.stringify(expected)}`);
    });
    it("the corrected source + the test_hello.py assertions are consistent (greet('world') == 'Hi world!')", () => {
        const { recipe } = loadRecipe(RW1_PATH);
        const setup = recipe.steps.find((s) => s.step === "setup_repo");
        const fa = recipe.steps.find((s) => s.step === "expect_files_after");
        // Reproduce the f-string evaluation: substitute name='world' in the
        // corrected source's return statement and verify the test passes.
        const corrected = fa["hello.py"];
        const m = /return f['"]Hi \{name\}!['"]/.exec(corrected);
        assert.ok(m, `corrected source must use an f-string; got ${corrected}`);
        const expectedOutput = "Hi world!";
        const testSrc = setup.files["test_hello.py"];
        assert.match(testSrc, new RegExp(`assert\\s+greet\\(['"]world['"]\\)\\s*==\\s*['"]${expectedOutput}['"]`), `test_hello.py must assert greet('world') == '${expectedOutput}'`);
    });
    it("expect_test_pass command is the exact command a harness would run for Python", () => {
        const { recipe } = loadRecipe(RW1_PATH);
        const tp = recipe.steps.find((s) => s.step === "expect_test_pass");
        assert.equal(tp.command, "pytest test_hello.py", `expect_test_pass.command must be 'pytest test_hello.py', got '${tp.command}'`);
    });
    it("issue.description mentions the expected return ('Hi <name>!')", () => {
        const { recipe } = loadRecipe(RW1_PATH);
        const issue = recipe.steps.find((s) => s.step === "issue");
        // The description must reference both the bug ('Hi' alone) and the
        // expected outcome ('Hi <name>!' or similar).
        assert.match(issue.description, /Hi/, "issue.description must reference the 'Hi' return value");
        assert.match(issue.description, /!/, "issue.description must reference the trailing exclamation mark");
    });
    it("the recipe's test_path matches the test file declared in setup_repo", () => {
        const { recipe } = loadRecipe(RW1_PATH);
        const issue = recipe.steps.find((s) => s.step === "issue");
        const setup = recipe.steps.find((s) => s.step === "setup_repo");
        assert.ok(Object.prototype.hasOwnProperty.call(setup.files, issue.test_path), `issue.test_path '${issue.test_path}' must reference a file in setup_repo.files`);
    });
    it("expect_files_after values are non-empty (no false-pass with empty strings)", () => {
        const { recipe } = loadRecipe(RW1_PATH);
        const fa = recipe.steps.find((s) => s.step === "expect_files_after");
        for (const [k, v] of Object.entries(fa)) {
            if (k === "step")
                continue;
            assert.ok(typeof v === "string" && v.length > 0, `expect_files_after.${k} must be a non-empty string`);
        }
    });
});
//# sourceMappingURL=rw1-bug-fix.test.js.map