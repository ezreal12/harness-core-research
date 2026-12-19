/*
 * loader.test.ts — unit tests for the FlowProbe recipe loader.
 *
 * Verifies that:
 *   - Every shipped recipe (sb-1, sb-2, sb-3, rw-1) loads and validates.
 *   - The 14-event types are all referenced at least once across sb-1.
 *   - An invalid step type (e.g. unknown discriminator) yields a
 *     validation error.
 *   - An empty recipe is structurally valid (no steps, no errors).
 *   - Helper collectors (collectExpectedEvents, collectExpectedSegments,
 *     splitScenarios) behave correctly.
 *
 * Run with:
 *   node --test --experimental-strip-types --experimental-detect-module \
 *     tests/loader.test.ts
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { collectExpectedEvents, collectExpectedSegments, loadRecipe, parseJsonl, splitScenarios, validateRecipe, } from "../src/loader.ts";
const RECIPES_DIR = new URL("../", import.meta.url);
function recipePath(name) {
    return fileURLToPath(new URL(`${name}.jsonl`, RECIPES_DIR));
}
describe("parseJsonl", () => {
    it("parses a simple 3-line buffer", () => {
        const text = '{"a":1}\n{"b":2}\n\n{"c":3}\n';
        const { records, errors } = parseJsonl(text);
        assert.equal(records.length, 3);
        assert.equal(errors.length, 0);
        assert.deepEqual(records[0], { a: 1 });
        assert.deepEqual(records[2], { c: 3 });
    });
    it("reports JSON parse errors with line numbers", () => {
        const text = '{"a":1}\n{bad json}\n{"c":3}\n';
        const { records, errors } = parseJsonl(text);
        assert.equal(records.length, 2);
        assert.equal(errors.length, 1);
        assert.equal(errors[0].line, 2);
    });
    it("treats blank / whitespace-only lines as no-op", () => {
        const text = '\n   \n{"a":1}\n\t\n';
        const { records, errors } = parseJsonl(text);
        assert.equal(records.length, 1);
        assert.equal(errors.length, 0);
    });
});
describe("loadRecipe — shipped recipes", () => {
    const shipped = ["sb-1", "sb-2", "sb-3", "rw-1"];
    for (const name of shipped) {
        it(`${name}.jsonl loads and validates`, () => {
            const result = loadRecipe(recipePath(name));
            assert.equal(result.jsonlErrors.length, 0, `unexpected JSONL errors: ${JSON.stringify(result.jsonlErrors)}`);
            assert.ok(result.validation.valid, `validation errors: ${JSON.stringify(result.validation.errors)}`);
            assert.ok(result.recipe.steps.length > 0, `${name} is empty`);
        });
    }
});
describe("loadRecipe — sb-1 14-event coverage", () => {
    it("exercises every 14-event type at least once", () => {
        const required = [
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
        const { recipe } = loadRecipe(recipePath("sb-1"));
        const seen = new Set();
        for (const s of recipe.steps) {
            if (s.step === "expect_event") {
                seen.add(s.type);
            }
        }
        for (const e of required) {
            assert.ok(seen.has(e), `sb-1 must reference event type ${e}; saw ${[...seen].join(",")}`);
        }
    });
    it("has at least 30 lines (project requirement)", () => {
        const { recipe } = loadRecipe(recipePath("sb-1"));
        assert.ok(recipe.steps.length >= 30, `sb-1 must have >=30 steps, has ${recipe.steps.length}`);
    });
});
describe("validateRecipe — failure paths", () => {
    it("rejects an unknown step type", () => {
        const recipe = {
            steps: [
                {
                    step: "totally_made_up_step",
                    whatever: 1,
                },
            ],
        };
        const out = validateRecipe(recipe);
        assert.equal(out.valid, false);
        assert.ok(out.errors.length > 0);
        const hasUnknownEnum = out.errors.some((e) => e.keyword === "enum" || e.keyword === "oneOf");
        assert.ok(hasUnknownEnum, `expected enum / oneOf error, got: ${JSON.stringify(out.errors)}`);
    });
    it("rejects a setup step missing required fields", () => {
        const recipe = {
            steps: [{ step: "setup", system_prompt: "hi" }],
        };
        const out = validateRecipe(recipe);
        assert.equal(out.valid, false);
        assert.ok(out.errors.some((e) => e.keyword === "required"));
    });
    it("rejects an expect_event with a non-enum event type", () => {
        const recipe = {
            steps: [{ step: "expect_event", type: "not_a_real_event" }],
        };
        const out = validateRecipe(recipe);
        assert.equal(out.valid, false);
        assert.ok(out.errors.some((e) => e.keyword === "enum"));
    });
    it("reports an error line number aligned with the JSONL line", () => {
        // Line 1 is valid; line 2 has the bad discriminator.
        const text = '{"step":"setup","system_prompt":"hi","tools":[]}\n{"step":"NOPE"}\n';
        const { records } = parseJsonl(text);
        const recipe = { steps: records };
        const out = validateRecipe(recipe, []);
        assert.equal(out.valid, false);
        const bad = out.errors.find((e) => e.stepIndex === 1 && e.keyword === "enum");
        assert.ok(bad, `expected stepIndex=1 enum error, got: ${JSON.stringify(out.errors)}`);
    });
});
describe("validateRecipe — empty / happy paths", () => {
    it("treats an empty recipe as valid (no steps)", () => {
        const out = validateRecipe({ steps: [] });
        assert.equal(out.valid, true);
        assert.deepEqual(out.errors, []);
    });
    it("accepts every legal step type at least once", () => {
        const recipe = {
            steps: [
                { step: "setup", system_prompt: "hi", tools: [] },
                { step: "user", content: "hello" },
                { step: "expect_event", type: "run_started" },
                { step: "expect_files_after", foo: "bar" },
                { step: "expect_test_pass", path: "x.py" },
                { step: "expect_tools_count", count: 0 },
                { step: "expect_segment", source: "system", label: "x" },
                { step: "setup_repo", files: { "a.py": "x = 1\n" } },
                { step: "setup_dirs", tree: { "AGENTS.md": "root" } },
                { step: "issue", description: "fix bug", test_path: "x_test.py" },
                {
                    step: "tool_def",
                    name: "x",
                    description: "y",
                    params: {},
                },
            ],
        };
        const out = validateRecipe(recipe);
        assert.equal(out.valid, true, JSON.stringify(out.errors));
    });
});
describe("collectExpectedEvents", () => {
    it("returns one entry per expect_event step with default min_count = 1", () => {
        const recipe = {
            steps: [
                { step: "setup", system_prompt: "hi", tools: [] },
                { step: "expect_event", type: "run_started" },
                { step: "expect_event", type: "model_requested", min_count: 3 },
                { step: "user", content: "hi" },
            ],
        };
        const out = collectExpectedEvents(recipe);
        assert.equal(out.length, 2);
        assert.equal(out[0].type, "run_started");
        assert.equal(out[0].minCount, 1);
        assert.equal(out[1].type, "model_requested");
        assert.equal(out[1].minCount, 3);
    });
});
describe("collectExpectedSegments", () => {
    it("includes in_cwd when provided", () => {
        const recipe = {
            steps: [
                { step: "expect_segment", source: "AGENTS.md", label: "deep", in_cwd: "sub/deep" },
                { step: "expect_segment", source: "system", label: "sys" },
            ],
        };
        const out = collectExpectedSegments(recipe);
        assert.equal(out.length, 2);
        assert.equal(out[0].in_cwd, "sub/deep");
        assert.equal(out[1].in_cwd, undefined);
    });
});
describe("splitScenarios", () => {
    it("splits at setup / setup_repo / setup_dirs boundaries", () => {
        const recipe = {
            steps: [
                { step: "setup", system_prompt: "a", tools: [] },
                { step: "user", content: "1" },
                { step: "user", content: "2" },
                { step: "setup_repo", files: {} },
                { step: "user", content: "3" },
                { step: "setup_dirs", tree: {} },
                { step: "user", content: "4" },
            ],
        };
        const out = splitScenarios(recipe);
        assert.equal(out.length, 3);
        assert.equal(out[0].length, 3);
        assert.equal(out[1].length, 2);
        assert.equal(out[2].length, 2);
    });
});
//# sourceMappingURL=loader.test.js.map