/*
 * loader.ts — JSONL recipe loader for FlowProbe.
 *
 * A recipe is one JSON object per line; each line is a discriminated
 * `RecipeStep` keyed by the `step` field. The loader reads, parses,
 * and validates against `recipe_schema.json` (Ajv 2020-12). It returns
 * a structured `Recipe` object plus per-step validation errors with
 * 1-based JSONL line numbers.
 *
 * No npm install required — depends only on `ajv` (workspace-hoisted)
 * and Node built-ins (`node:fs`, `node:path`, `node:url`).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
// ---------------------------------------------------------------------------
// Public types — mirror `recipe_schema.json` discriminated union
// ---------------------------------------------------------------------------
/** All legal `step` discriminator values. */
export const STEP_TYPES = [
    "setup",
    "user",
    "expect_event",
    "expect_files_after",
    "expect_test_pass",
    "expect_tools_count",
    "expect_segment",
    "setup_repo",
    "setup_dirs",
    "issue",
    "tool_def",
];
// ---------------------------------------------------------------------------
// Schema loading + Ajv setup
// ---------------------------------------------------------------------------
function loadSchema() {
    const here = dirname(fileURLToPath(import.meta.url));
    const schemaPath = resolve(here, "..", "recipe_schema.json");
    const raw = readFileSync(schemaPath, "utf8");
    return JSON.parse(raw);
}
const schemaJson = loadSchema();
const ajv = new Ajv2020({
    allErrors: true,
    strict: false,
    allowUnionTypes: true,
});
const validator = ajv.compile(schemaJson);
/**
 * Parse a JSONL buffer into an array of records. Blank lines are
 * skipped silently; lines with whitespace-only content are ignored.
 * A non-blank line that fails `JSON.parse` is reported as an error but
 * does not abort the rest of the parse.
 */
export function parseJsonl(text) {
    const records = [];
    const errors = [];
    const lines = text.split(/\r?\n/);
    let lineNumber = 0;
    for (const raw of lines) {
        lineNumber += 1;
        const line = raw.trim();
        if (line.length === 0)
            continue;
        try {
            records.push(JSON.parse(line));
        }
        catch (err) {
            errors.push({
                line: lineNumber,
                message: err instanceof Error ? err.message : String(err),
            });
        }
    }
    return { records, errors };
}
/**
 * Load a recipe from a JSONL file path. Returns the parsed recipe,
 * any JSONL parse errors, and the validation outcome (per-step Ajv
 * errors with line numbers).
 */
export function loadRecipe(path, options = {}) {
    const raw = readFileSync(path, "utf8");
    const { records, errors: jsonlErrors } = parseJsonl(raw);
    const steps = records;
    const recipe = { path, steps };
    const validation = validateRecipe(recipe, jsonlErrors);
    if (options.strictJsonl && jsonlErrors.length > 0) {
        return {
            recipe,
            jsonlErrors,
            validation: { valid: false, errors: validation.errors },
        };
    }
    return { recipe, jsonlErrors, validation };
}
/**
 * Validate an already-parsed Recipe against the JSON Schema. Useful
 * for library consumers who build recipes in memory. Accepts an
 * optional `jsonlErrors` list (from `parseJsonl`) so each Ajv error
 * gets a stable 1-based line number.
 */
export function validateRecipe(recipe, jsonlErrors = []) {
    if (!recipe || !Array.isArray(recipe.steps)) {
        return {
            valid: false,
            errors: [
                {
                    line: 1,
                    stepIndex: -1,
                    keyword: "type",
                    instancePath: "",
                    message: "recipe.steps must be an array",
                },
            ],
        };
    }
    const ok = validator({ steps: recipe.steps });
    if (ok) {
        return { valid: true, errors: [] };
    }
    const ajvErrors = (validator.errors ?? []);
    const errors = ajvErrors.map((e) => {
        const stepIndex = inferStepIndex(e.instancePath, jsonlErrors.length);
        const line = stepIndex >= 0 ? stepIndex + 1 : null;
        return {
            line: line ?? -1,
            stepIndex,
            keyword: e.keyword ?? "unknown",
            instancePath: e.instancePath ?? "",
            message: e.message ?? "validation failed",
        };
    });
    // Surface JSONL parse errors first so they show up in the report
    // alongside structural issues. line/stepIndex default to the top.
    for (const je of jsonlErrors) {
        errors.unshift({
            line: je.line,
            stepIndex: -1,
            keyword: "jsonl",
            instancePath: "",
            message: `JSONL parse error: ${je.message}`,
        });
    }
    return { valid: false, errors };
}
/**
 * Walk the JSON pointer (`/steps/3/type`) to recover the 0-based step
 * index inside `recipe.steps`. Returns -1 if the path does not address
 * a step. Ajv instancePath always starts with `/steps/`.
 */
function inferStepIndex(instancePath, jsonlErrorCount) {
    if (!instancePath)
        return -1;
    const m = /^\/steps\/(\d+)/.exec(instancePath);
    if (!m)
        return -1;
    return Number.parseInt(m[1] ?? "", 10);
}
// ---------------------------------------------------------------------------
// Convenience helpers for downstream consumers (eval-runner, CLI)
// ---------------------------------------------------------------------------
/** Collect every distinct event-type assertion in the recipe. */
export function collectExpectedEvents(recipe) {
    return recipe.steps
        .map((s, i) => {
        if (s.step !== "expect_event")
            return null;
        const minCount = typeof s.min_count === "number" ? s.min_count : 1;
        return { type: s.type, minCount, stepIndex: i };
    })
        .filter((x) => x !== null);
}
/** Collect every distinct segment assertion in the recipe. */
export function collectExpectedSegments(recipe) {
    return recipe.steps
        .map((s, i) => {
        if (s.step !== "expect_segment")
            return null;
        const step = s;
        const out = {
            source: step.source,
            label: step.label,
            stepIndex: i,
        };
        if (step.in_cwd !== undefined) {
            out.in_cwd = step.in_cwd;
        }
        return out;
    })
        .filter((x) => x !== null);
}
/** Group recipe steps into logical "scenarios" split at every `setup` or `setup_dirs` step. */
export function splitScenarios(recipe) {
    const scenarios = [];
    let current = [];
    for (const step of recipe.steps) {
        if (step.step === "setup" || step.step === "setup_dirs" || step.step === "setup_repo") {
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
//# sourceMappingURL=loader.js.map