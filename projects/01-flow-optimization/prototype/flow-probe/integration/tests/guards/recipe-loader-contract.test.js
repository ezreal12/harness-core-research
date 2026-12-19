/*
 * recipe-loader-contract.test.ts — generic contract tests that apply to
 * every shipped recipe (sb-1, sb-2, sb-3, rw-1).
 *
 * Two layers of guards:
 *
 *   1. Static invariants — the JSONL on disk must satisfy a set of
 *      structural rules: trailing newline, valid JSON per line, no
 *      absolute paths in `setup_repo.files` keys, no duplicate step
 *      discriminators within a single scenario, every `expect_event.type`
 *      must be one of the 14 event types, every `expect_segment.source`
 *      must be one of the documented SegmentSource values (legacy
 *      recipe-labels AND canonical manifest Source values).
 *
 *   2. Loader contract — `loadRecipe(path)` must return the same
 *      `Recipe` object on repeat invocations (idempotence) and must
 *      produce validation errors that pin-point the offending step
 *      index (so adapter runs can surface useful diagnostics).
 *
 *   3. Schema-level alignment — the recipe SegmentSource enum must
 *      contain the canonical manifest Source enum values (Issue 13).
 *      Specifically: each of (tool_schema, AGENTS.md, CLAUDE.md) has
 *      a manifest counterpart (tool_result, agents_md, claude_md),
 *      and both sides of each pair must be accepted by the schema.
 *
 * The tests stay recipe-agnostic: any future `sb-4.jsonl` / `rw-2.jsonl`
 * that lands under `recipes/` is automatically covered because we
 * glob the directory at test-discovery time.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadRecipe, parseJsonl, validateRecipe, } from "../../../recipes/src/loader.ts";
const RECIPES_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "recipes");
const EVENT_TYPES = [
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
const SEGMENT_SOURCES = [
    // Legacy recipe-labels (kept for backward compatibility with existing
    // recipes that predate the recipe-vs-manifest enum alignment).
    "AGENTS.md",
    "CLAUDE.md",
    "tool_schema",
    // Canonical manifest Source values (preferred for new recipes).
    "user",
    "system",
    "skill",
    "tool_result",
    "agents_md",
    "claude_md",
    "memory",
    "retrieval",
    "plugin",
    "sub_agent_result",
    "developer",
];
const SETUP_STEPS = [
    "setup",
    "setup_repo",
    "setup_dirs",
];
function listRecipes() {
    return readdirSync(RECIPES_DIR)
        .filter((f) => f.endsWith(".jsonl"))
        .map((f) => resolve(RECIPES_DIR, f))
        .sort();
}
function readLines(path) {
    const raw = readFileSync(path, "utf8");
    return raw.split(/\r?\n/);
}
function splitScenariosLocal(recipe) {
    const scenarios = [];
    let current = [];
    for (const step of recipe.steps) {
        if (SETUP_STEPS.includes(step.step)) {
            if (current.length > 0)
                scenarios.push(current);
            current = [step];
        }
        else {
            current.push(step);
        }
    }
    if (current.length > 0)
        scenarios.push(current);
    return scenarios;
}
function isRelativePath(p) {
    if (p.length === 0)
        return false;
    if (p.startsWith("/"))
        return false;
    if (/^[a-zA-Z]:[\\/]/.test(p))
        return false;
    if (p === ".." || p.startsWith("../") || p.includes("/../"))
        return false;
    if (p.endsWith("/..") || p.includes("\\..\\"))
        return false;
    return true;
}
describe("recipe loader — file-level invariants", () => {
    it("every shipped recipe ends with a trailing newline", () => {
        for (const path of listRecipes()) {
            const buf = readFileSync(path);
            assert.ok(buf.length > 0 && buf[buf.length - 1] === 0x0a, `${path} must end with a newline (POSIX text file convention); ` +
                `last byte = 0x${(buf[buf.length - 1] ?? 0).toString(16)}`);
        }
    });
    it("every non-blank line in every shipped recipe is valid JSON", () => {
        for (const path of listRecipes()) {
            const lines = readLines(path);
            for (let i = 0; i < lines.length; i++) {
                const line = lines[i].trim();
                if (line.length === 0)
                    continue;
                try {
                    JSON.parse(line);
                }
                catch (err) {
                    assert.fail(`${path}:${i + 1} failed to parse: ${err instanceof Error ? err.message : String(err)}\n` +
                        `  line=${JSON.stringify(line.slice(0, 80))}`);
                }
            }
        }
    });
    it("every shipped recipe parses with zero JSONL errors and validates", () => {
        for (const path of listRecipes()) {
            const result = loadRecipe(path);
            assert.equal(result.jsonlErrors.length, 0, `${path} produced JSONL parse errors: ${JSON.stringify(result.jsonlErrors)}`);
            assert.ok(result.validation.valid, `${path} failed validation: ${JSON.stringify(result.validation.errors)}`);
            assert.ok(result.recipe.steps.length > 0, `${path} is empty — expected ≥ 1 step`);
        }
    });
});
describe("recipe loader — step-discriminator invariants", () => {
    it("expect_event.type values are all valid 14-event names", () => {
        for (const path of listRecipes()) {
            const { recipe } = loadRecipe(path);
            for (let i = 0; i < recipe.steps.length; i++) {
                const s = recipe.steps[i];
                if (s.step !== "expect_event")
                    continue;
                const t = s.type;
                assert.ok(EVENT_TYPES.includes(t), `${path} step ${i}: expect_event.type='${t}' is not a valid event type; ` +
                    `valid=${EVENT_TYPES.join(",")}`);
            }
        }
    });
    it("expect_segment.source values are all valid SegmentSource enum values", () => {
        for (const path of listRecipes()) {
            const { recipe } = loadRecipe(path);
            for (let i = 0; i < recipe.steps.length; i++) {
                const s = recipe.steps[i];
                if (s.step !== "expect_segment")
                    continue;
                const src = s.source;
                assert.ok(SEGMENT_SOURCES.includes(src), `${path} step ${i}: expect_segment.source='${src}' is not a valid SegmentSource; ` +
                    `valid=${SEGMENT_SOURCES.join(",")}`);
            }
        }
    });
    it("setup_repo.files keys are workspace-relative (no .., no abs paths)", () => {
        for (const path of listRecipes()) {
            const { recipe } = loadRecipe(path);
            for (let i = 0; i < recipe.steps.length; i++) {
                const s = recipe.steps[i];
                if (s.step !== "setup_repo")
                    continue;
                const files = s.files;
                for (const key of Object.keys(files)) {
                    assert.ok(isRelativePath(key), `${path} step ${i}: setup_repo.files key='${key}' is not a valid ` +
                        `workspace-relative path (must not start with '/' or 'C:\\' and must not contain '..')`);
                }
            }
        }
    });
    it("setup_dirs.tree keys are workspace-relative (no .., no abs paths)", () => {
        for (const path of listRecipes()) {
            const { recipe } = loadRecipe(path);
            for (let i = 0; i < recipe.steps.length; i++) {
                const s = recipe.steps[i];
                if (s.step !== "setup_dirs")
                    continue;
                const tree = s.tree;
                for (const key of Object.keys(tree)) {
                    assert.ok(isRelativePath(key), `${path} step ${i}: setup_dirs.tree key='${key}' is not a valid ` +
                        `workspace-relative path (must not start with '/' or 'C:\\' and must not contain '..')`);
                }
            }
        }
    });
    it("issue step is unique per scenario (one task description per scenario)", () => {
        // setup / setup_repo / setup_dirs always *start* a new scenario by
        // definition (splitScenarios splits on them), so they cannot dupe
        // inside a single scenario. The only remaining step that carries a
        // unique payload and must not repeat is `issue` (one task description
        // per scenario). `user`, `tool_def`, and the `expect_*` family are
        // intentionally repeatable (multi-turn conversation, scaling N
        // tools, one assertion per line).
        for (const path of listRecipes()) {
            const { recipe } = loadRecipe(path);
            const scenarios = splitScenariosLocal(recipe);
            for (let s = 0; s < scenarios.length; s++) {
                let issueCount = 0;
                for (const step of scenarios[s]) {
                    if (step.step === "issue")
                        issueCount += 1;
                }
                assert.ok(issueCount <= 1, `${path} scenario ${s}: ${issueCount} 'issue' steps (max 1)`);
            }
        }
    });
});
describe("recipe loader — SegmentSource / manifest Source enum alignment (Issue 13)", () => {
    const SCHEMA_PATH = resolve(RECIPES_DIR, "recipe_schema.json");
    it("recipe_schema.json SegmentSource enum contains the canonical manifest Source values", () => {
        // Read the schema enum directly so the test does not depend on the
        // SEGMENT_SOURCES constant above. The canonical manifest Source
        // values must all be present in the recipe's SegmentSource enum.
        const raw = readFileSync(SCHEMA_PATH, "utf8");
        const schema = JSON.parse(raw);
        const enumValues = schema.$defs.expectSegmentStep.properties.source.enum;
        // Each manifest value that any current or future recipe may want
        // to emit must be in the recipe's enum (forward-compatible).
        const MANIFEST_SOURCE_VALUES = [
            "user",
            "system",
            "skill",
            "agents_md",
            "claude_md",
            "memory",
            "retrieval",
            "tool_result",
            "plugin",
            "sub_agent_result",
            "developer",
        ];
        for (const m of MANIFEST_SOURCE_VALUES) {
            assert.ok(enumValues.includes(m), `recipe SegmentSource enum must accept manifest Source value '${m}' ` +
                `for Issue 13 alignment; enum=${enumValues.join(",")}`);
        }
    });
    it("recipe_schema.json SegmentSource enum still accepts legacy recipe-labels (backward compat)", () => {
        // Existing recipes (sb-1, sb-3, rw-1) still use AGENTS.md,
        // CLAUDE.md, and tool_schema. The schema must remain backward-
        // compatible with those values while also accepting the manifest
        // values added in v2.
        const raw = readFileSync(SCHEMA_PATH, "utf8");
        const schema = JSON.parse(raw);
        const enumValues = schema.$defs.expectSegmentStep.properties.source.enum;
        const LEGACY_RECIPE_LABELS = ["AGENTS.md", "CLAUDE.md", "tool_schema"];
        for (const l of LEGACY_RECIPE_LABELS) {
            assert.ok(enumValues.includes(l), `recipe SegmentSource enum must keep legacy label '${l}' ` +
                `for backward compatibility; enum=${enumValues.join(",")}`);
        }
    });
    it("each recipe-label has a manifest-enum counterpart (alignment pairs)", () => {
        // The three legacy recipe-labels (Issue 13) and their canonical
        // manifest equivalents form alignment pairs. Both sides of every
        // pair must be in the schema enum so adapters can translate
        // recipe-label → manifest-enum without losing values.
        const raw = readFileSync(SCHEMA_PATH, "utf8");
        const schema = JSON.parse(raw);
        const enumValues = schema.$defs.expectSegmentStep.properties.source.enum;
        const ALIGNMENT_PAIRS = [
            ["tool_schema", "tool_result"],
            ["AGENTS.md", "agents_md"],
            ["CLAUDE.md", "claude_md"],
        ];
        for (const [recipe, manifest] of ALIGNMENT_PAIRS) {
            assert.ok(enumValues.includes(recipe), `recipe-label '${recipe}' must remain in SegmentSource enum`);
            assert.ok(enumValues.includes(manifest), `manifest-enum '${manifest}' must be in SegmentSource enum ` +
                `(Issue 13 alignment)`);
        }
    });
    it("SEGMENT_SOURCES (this test file) is a subset of the schema's SegmentSource enum", () => {
        // Defence in depth: the test constant and the schema must agree.
        const raw = readFileSync(SCHEMA_PATH, "utf8");
        const schema = JSON.parse(raw);
        const enumValues = schema.$defs.expectSegmentStep.properties.source.enum;
        for (const s of SEGMENT_SOURCES) {
            assert.ok(enumValues.includes(s), `SEGMENT_SOURCES constant has '${s}' but schema enum does not`);
        }
    });
});
describe("recipe loader — idempotence", () => {
    it("loadRecipe(path) called twice yields deep-equal Recipe objects", () => {
        for (const path of listRecipes()) {
            const a = loadRecipe(path);
            const b = loadRecipe(path);
            assert.deepEqual(b.recipe, a.recipe);
            assert.deepEqual(b.jsonlErrors, a.jsonlErrors);
            assert.equal(b.validation.valid, a.validation.valid);
            assert.deepEqual(b.validation.errors, a.validation.errors);
        }
    });
    it("parseJsonl is deterministic — same text → same records and same errors", () => {
        const text = readFileSync(listRecipes()[0], "utf8");
        const a = parseJsonl(text);
        const b = parseJsonl(text);
        assert.deepEqual(a.records, b.records);
        assert.deepEqual(a.errors, b.errors);
    });
});
describe("recipe loader — validation error messages", () => {
    it("invalid expect_event.type surfaces an error pinned to the step index", () => {
        const recipe = {
            steps: [
                { step: "setup", system_prompt: "hi", tools: [] },
                { step: "expect_event", type: "totally_made_up" },
            ],
        };
        const out = validateRecipe(recipe);
        assert.equal(out.valid, false);
        assert.ok(out.errors.length > 0);
        const bad = out.errors.find((e) => e.stepIndex === 1);
        assert.ok(bad, `expected an error for stepIndex=1, got: ${JSON.stringify(out.errors)}`);
        // The Ajv 2020-12 output for an oneOf-discriminated step with a bad
        // payload field is typically a 'required' or 'enum' keyword at the
        // step's instance path; both are equally useful for diagnostics.
        assert.ok(bad.keyword === "enum" ||
            bad.keyword === "oneOf" ||
            bad.keyword === "required" ||
            bad.keyword === "if", `expected a payload-level validation error keyword, got '${bad.keyword}'`);
        assert.ok(bad.instancePath.includes("/steps/1"), `error must point at step 1; instancePath='${bad.instancePath}'`);
    });
    it("invalid expect_segment.source surfaces an error pinned to the step index", () => {
        const recipe = {
            steps: [
                { step: "expect_segment", source: "not_a_source", label: "x" },
            ],
        };
        const out = validateRecipe(recipe);
        assert.equal(out.valid, false);
        const bad = out.errors.find((e) => e.stepIndex === 0);
        assert.ok(bad, `expected an error for stepIndex=0, got: ${JSON.stringify(out.errors)}`);
        assert.ok(bad.keyword === "enum" ||
            bad.keyword === "oneOf" ||
            bad.keyword === "required" ||
            bad.keyword === "if", `expected a payload-level validation error keyword, got '${bad.keyword}'`);
        assert.ok(bad.instancePath.includes("/steps/0"), `error must point at step 0; instancePath='${bad.instancePath}'`);
    });
    it("missing required fields surface a 'required' error with the step index", () => {
        const recipe = {
            steps: [
                { step: "setup", system_prompt: "hi" },
            ],
        };
        const out = validateRecipe(recipe);
        assert.equal(out.valid, false);
        const req = out.errors.find((e) => e.stepIndex === 0 && e.keyword === "required");
        assert.ok(req, `expected required error for stepIndex=0, got: ${JSON.stringify(out.errors)}`);
    });
    it("JSONL parse errors are surfaced first with their 1-based line number", () => {
        // Line 1 is valid; line 2 is malformed.
        const text = '{"step":"setup","system_prompt":"hi","tools":[]}\n{bad json}\n';
        const { records, errors } = parseJsonl(text);
        assert.equal(records.length, 1);
        assert.equal(errors.length, 1);
        assert.equal(errors[0].line, 2);
    });
});
//# sourceMappingURL=recipe-loader-contract.test.js.map