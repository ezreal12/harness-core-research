/** All legal `step` discriminator values. */
export declare const STEP_TYPES: readonly ["setup", "user", "expect_event", "expect_files_after", "expect_test_pass", "expect_tools_count", "expect_segment", "setup_repo", "setup_dirs", "issue", "tool_def"];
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
export type SegmentSource = "user" | "system" | "skill" | "AGENTS.md" | "CLAUDE.md" | "tool_result" | "memory" | "tool_schema";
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
export type RecipeStep = SetupStep | UserStep | ExpectEventStep | ExpectFilesAfterStep | ExpectTestPassStep | ExpectToolsCountStep | ExpectSegmentStep | SetupRepoStep | SetupDirsStep | IssueStep | ToolDefStep;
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
export declare function parseJsonl(text: string): JsonlParseResult;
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
export declare function loadRecipe(path: string, options?: LoadOptions): LoadResult;
/**
 * Validate an already-parsed Recipe against the JSON Schema. Useful
 * for library consumers who build recipes in memory. Accepts an
 * optional `jsonlErrors` list (from `parseJsonl`) so each Ajv error
 * gets a stable 1-based line number.
 */
export declare function validateRecipe(recipe: Recipe, jsonlErrors?: JsonlParseError[]): ValidationOutcome;
/** Collect every distinct event-type assertion in the recipe. */
export declare function collectExpectedEvents(recipe: Recipe): {
    type: string;
    minCount: number;
    stepIndex: number;
}[];
/** Collect every distinct segment assertion in the recipe. */
export declare function collectExpectedSegments(recipe: Recipe): {
    source: string;
    label: string;
    in_cwd?: string;
    stepIndex: number;
}[];
/** Group recipe steps into logical "scenarios" split at every `setup` or `setup_dirs` step. */
export declare function splitScenarios(recipe: Recipe): RecipeStep[][];
//# sourceMappingURL=loader.d.ts.map