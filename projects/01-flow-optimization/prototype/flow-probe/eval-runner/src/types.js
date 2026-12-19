/*
 * types.ts — public type surface for the FlowProbe eval runner.
 *
 * The runner's job is to consume JSONL session files emitted by the
 * adapters (see `flowprobe-common/src/manifest_writer.ts`) and emit a
 * pass/fail report covering four rubric areas from
 * `references/round-1/04-first-task-suite.md` §5:
 *
 *   - schema conformance (ajv, from `flowprobe-schema`)
 *   - 14-event coverage (must-have vs may-be-absent)
 *   - byte-stable replay (sha256 over the canonicalised JSONL)
 *   - privacy preservation (raw text must be redacted under
 *     `pii_policy != unrestricted`)
 *
 * Plus a cross-harness diff that compares two manifests side-by-side
 * for the §5.2 field-group coverage check.
 *
 * Each individual check has a `*Result` shape; `EvalReport` is the
 * envelope `EvalRunner.runAll` returns to callers. CLI / library
 * consumers import the `*Result` types from here for typing.
 */
// ---------------------------------------------------------------------------
// Event coverage check
// ---------------------------------------------------------------------------
/**
 * The required event set (must appear in every complete run) per §5.3
 * of the task suite. Listed here so the runner does not have to import
 * the list from a stringly-typed constant elsewhere.
 */
export const REQUIRED_EVENTS = [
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
/**
 * Optional event set (may be absent, but if absent must be explicitly
 * recorded via the `events_absent` manifest meta-field or the absence
 * will be flagged). Per §5.3, `memory_read`, `memory_written`,
 * `state_changed`, `action_recovered` are optional — Pi lacks native
 * memory, and the others fire only on recovery/special conditions.
 */
export const OPTIONAL_EVENTS = [
    "memory_read",
    "memory_written",
    "state_changed",
    "action_recovered",
];
// ---------------------------------------------------------------------------
// Cross-harness diff
// ---------------------------------------------------------------------------
/**
 * Eight context-piece field groups from `01-manifest-schema-v1.md` §3
 * and §5.2. For each harness we record whether at least one of the
 * fields in the group appears non-empty in any segment / event.
 */
export const FIELD_GROUPS = [
    "source",
    "provenance",
    "role_and_priority",
    "sensitivity",
    "transform",
    "budget",
    "cache",
    "effect",
];
export const EVAL_RUNNER_VERSION = "0.1.0";
//# sourceMappingURL=types.js.map