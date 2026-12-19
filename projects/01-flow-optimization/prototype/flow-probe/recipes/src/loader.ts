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

import Ajv2020, {
  type ErrorObject,
  type ValidateFunction,
} from "ajv/dist/2020.js";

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
] as const;

export type StepType = (typeof STEP_TYPES)[number];

/** A tool spec carried inside `setup.tools[]` or `tool_def`. */
export interface ToolSpec {
  name: string;
  description: string;
  params: Record<string, unknown>;
}

export interface SetupStep {
  step: "setup";
  system_prompt: string;
  tools: ToolSpec[];
}

export interface UserStep {
  step: "user";
  content: string;
  cwd?: string;
}

export interface ExpectEventStep {
  step: "expect_event";
  /** 14-event FlowProbe event type the adapter must emit. */
  type: string;
  /** Minimum number of occurrences. Defaults to 1. */
  min_count?: number;
}

export interface ExpectFilesAfterStep {
  step: "expect_files_after";
  /**
   * Arbitrary map of workspace-relative file path to expected full
   * contents. At runtime the step holds whatever keys the recipe
   * supplies alongside `step`; we type it as an open map.
   */
  [path: string]: string | undefined;
}

export interface ExpectTestPassStep {
  step: "expect_test_pass";
  path: string;
  command?: string;
}

export interface ExpectToolsCountStep {
  step: "expect_tools_count";
  count: number;
}

export type SegmentSource =
  | "user"
  | "system"
  | "skill"
  | "AGENTS.md"
  | "CLAUDE.md"
  | "tool_result"
  | "memory"
  | "tool_schema";

export interface ExpectSegmentStep {
  step: "expect_segment";
  source: SegmentSource;
  label: string;
  in_cwd?: string;
}

export interface SetupRepoStep {
  step: "setup_repo";
  /** Map of workspace-relative file path to full contents. */
  files: Record<string, string>;
}

export interface SetupDirsStep {
  step: "setup_dirs";
  /** Map of nested file path to full contents. */
  tree: Record<string, string>;
}

export interface IssueStep {
  step: "issue";
  description: string;
  test_path: string;
}

export interface ToolDefStep {
  step: "tool_def";
  name: string;
  description: string;
  params: Record<string, unknown>;
}

export type RecipeStep =
  | SetupStep
  | UserStep
  | ExpectEventStep
  | ExpectFilesAfterStep
  | ExpectTestPassStep
  | ExpectToolsCountStep
  | ExpectSegmentStep
  | SetupRepoStep
  | SetupDirsStep
  | IssueStep
  | ToolDefStep;

export interface Recipe {
  /** Path the recipe was loaded from. Undefined for in-memory recipes. */
  path?: string;
  /** Ordered list of validated recipe steps. */
  steps: RecipeStep[];
}

/** A single step-validation error with 1-based JSONL line number. */
export interface RecipeValidationError {
  /** 1-based JSONL line number where the error was detected. */
  line: number;
  /** 0-based step index inside `recipe.steps`. */
  stepIndex: number;
  /** Ajv keyword that failed (e.g. `required`, `enum`). */
  keyword: string;
  /** JSON pointer to the offending field. */
  instancePath: string;
  /** Human-readable error message. */
  message: string;
}

export interface ValidationOutcome {
  valid: boolean;
  errors: RecipeValidationError[];
}

// ---------------------------------------------------------------------------
// Schema loading + Ajv setup
// ---------------------------------------------------------------------------

function loadSchema(): unknown {
  const here = dirname(fileURLToPath(import.meta.url));
  const schemaPath = resolve(here, "..", "recipe_schema.json");
  const raw = readFileSync(schemaPath, "utf8");
  return JSON.parse(raw) as unknown;
}

const schemaJson: unknown = loadSchema();

const ajv = new Ajv2020({
  allErrors: true,
  strict: false,
  allowUnionTypes: true,
});

const validator: ValidateFunction<{ steps: RecipeStep[] }> =
  ajv.compile<{ steps: RecipeStep[] }>(schemaJson as Parameters<typeof ajv.compile>[0]);

// ---------------------------------------------------------------------------
// JSONL parsing
// ---------------------------------------------------------------------------

export interface JsonlParseError {
  line: number;
  message: string;
}

export interface JsonlParseResult {
  records: unknown[];
  errors: JsonlParseError[];
}

/**
 * Parse a JSONL buffer into an array of records. Blank lines are
 * skipped silently; lines with whitespace-only content are ignored.
 * A non-blank line that fails `JSON.parse` is reported as an error but
 * does not abort the rest of the parse.
 */
export function parseJsonl(text: string): JsonlParseResult {
  const records: unknown[] = [];
  const errors: JsonlParseError[] = [];
  const lines = text.split(/\r?\n/);
  let lineNumber = 0;
  for (const raw of lines) {
    lineNumber += 1;
    const line = raw.trim();
    if (line.length === 0) continue;
    try {
      records.push(JSON.parse(line));
    } catch (err) {
      errors.push({
        line: lineNumber,
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }
  return { records, errors };
}

// ---------------------------------------------------------------------------
// Recipe loading + validation
// ---------------------------------------------------------------------------

export interface LoadOptions {
  /** When true, treat JSONL parse errors as fatal. Default false. */
  strictJsonl?: boolean;
}

export interface LoadResult {
  recipe: Recipe;
  jsonlErrors: JsonlParseError[];
  validation: ValidationOutcome;
}

/**
 * Load a recipe from a JSONL file path. Returns the parsed recipe,
 * any JSONL parse errors, and the validation outcome (per-step Ajv
 * errors with line numbers).
 */
export function loadRecipe(
  path: string,
  options: LoadOptions = {},
): LoadResult {
  const raw = readFileSync(path, "utf8");
  const { records, errors: jsonlErrors } = parseJsonl(raw);

  const steps: RecipeStep[] = records as RecipeStep[];
  const recipe: Recipe = { path, steps };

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
export function validateRecipe(
  recipe: Recipe,
  jsonlErrors: JsonlParseError[] = [],
): ValidationOutcome {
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

  const ajvErrors = (validator.errors ?? []) as ErrorObject[];
  const errors: RecipeValidationError[] = ajvErrors.map((e) => {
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
function inferStepIndex(instancePath: string, jsonlErrorCount: number): number {
  if (!instancePath) return -1;
  const m = /^\/steps\/(\d+)/.exec(instancePath);
  if (!m) return -1;
  return Number.parseInt(m[1] ?? "", 10);
}

// ---------------------------------------------------------------------------
// Convenience helpers for downstream consumers (eval-runner, CLI)
// ---------------------------------------------------------------------------

/** Collect every distinct event-type assertion in the recipe. */
export function collectExpectedEvents(
  recipe: Recipe,
): { type: string; minCount: number; stepIndex: number }[] {
  return recipe.steps
    .map((s, i) => {
      if (s.step !== "expect_event") return null;
      const minCount = typeof s.min_count === "number" ? s.min_count : 1;
      return { type: s.type, minCount, stepIndex: i };
    })
    .filter((x): x is { type: string; minCount: number; stepIndex: number } =>
      x !== null,
    );
}

/** Collect every distinct segment assertion in the recipe. */
export function collectExpectedSegments(
  recipe: Recipe,
): { source: string; label: string; in_cwd?: string; stepIndex: number }[] {
  return recipe.steps
    .map((s, i) => {
      if (s.step !== "expect_segment") return null;
      const step: ExpectSegmentStep = s;
      const out: {
        source: string;
        label: string;
        in_cwd?: string;
        stepIndex: number;
      } = {
        source: step.source,
        label: step.label,
        stepIndex: i,
      };
      if (step.in_cwd !== undefined) {
        out.in_cwd = step.in_cwd;
      }
      return out;
    })
    .filter(
      (
        x,
      ): x is {
        source: string;
        label: string;
        in_cwd?: string;
        stepIndex: number;
      } => x !== null,
    );
}

/** Group recipe steps into logical "scenarios" split at every `setup` or `setup_dirs` step. */
export function splitScenarios(recipe: Recipe): RecipeStep[][] {
  const scenarios: RecipeStep[][] = [];
  let current: RecipeStep[] = [];
  for (const step of recipe.steps) {
    if (step.step === "setup" || step.step === "setup_dirs" || step.step === "setup_repo") {
      if (current.length > 0) scenarios.push(current);
      current = [step];
    } else {
      current.push(step);
    }
  }
  if (current.length > 0) scenarios.push(current);
  return scenarios;
}
