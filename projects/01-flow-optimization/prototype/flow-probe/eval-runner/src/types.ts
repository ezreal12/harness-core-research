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

import type { ErrorObject } from "ajv/dist/2020.js";
import type {
  Event,
  EventType,
  Manifest,
  PiiPolicy,
  Source,
} from "../../schema/src/types.ts";

// Re-export schema types we want publicly addressable from the runner.
export type {
  Event,
  EventType,
  Manifest,
  PiiPolicy,
  Source,
} from "../../schema/src/types.ts";

// ---------------------------------------------------------------------------
// Ajv error wrapper
// ---------------------------------------------------------------------------

/**
 * Ajv error plus a 1-based JSONL line number pointing at the offending
 * record. When the error applies to the envelope rather than a single
 * line, `line` is `null`. `eventType` (when known) lets the runner group
 * violations by event type in the formatted report.
 */
export interface LocatedAjvError extends ErrorObject {
  line: number | null;
  eventType: EventType | null;
  eventId: string | null;
}

// ---------------------------------------------------------------------------
// Schema check
// ---------------------------------------------------------------------------

export interface SchemaResult {
  /** True iff every JSONL line parsed and the assembled Manifest is valid. */
  valid: boolean;
  /**
   * Errors collected while assembling or validating the manifest.
   * Empty when `valid === true`. Each error carries a line number when
   * attributable to a single JSONL record.
   */
  errors: LocatedAjvError[];
  /** Total non-empty JSONL lines observed. */
  parsedLines: number;
  /** True iff the input file was readable and contained at least one event. */
  assembled: boolean;
}

// ---------------------------------------------------------------------------
// Event coverage check
// ---------------------------------------------------------------------------

/**
 * The required event set (must appear in every complete run) per §5.3
 * of the task suite. Listed here so the runner does not have to import
 * the list from a stringly-typed constant elsewhere.
 */
export const REQUIRED_EVENTS: readonly EventType[] = [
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
] as const;

/**
 * Optional event set (may be absent, but if absent must be explicitly
 * recorded via the `events_absent` manifest meta-field or the absence
 * will be flagged). Per §5.3, `memory_read`, `memory_written`,
 * `state_changed`, `action_recovered` are optional — Pi lacks native
 * memory, and the others fire only on recovery/special conditions.
 */
export const OPTIONAL_EVENTS: readonly EventType[] = [
  "memory_read",
  "memory_written",
  "state_changed",
  "action_recovered",
] as const;

export interface CoverageResult {
  /** Required events present in the manifest. */
  requiredCovered: EventType[];
  /** Required events that are missing → this is a hard fail. */
  requiredAbsent: EventType[];
  /** Optional events present in the manifest. */
  optionalCovered: EventType[];
  /** Optional events absent from the manifest. */
  optionalAbsent: EventType[];
  /**
   * Optional events that were absent *and* explicitly recorded as such
   * (e.g. via a top-level `events_absent` array). Absence is fine for
   * optional events; the explicit recording is what §5.3 wants.
   */
  optionalAbsentMarked: EventType[];
  /**
   * Optional events that were absent from `events[]` but not recorded
   * in `events_absent`. §5.3 calls this "조용한 fail" — runner flags.
   */
  optionalAbsentUnmarked: EventType[];
  /** Convenience: union of requiredCovered ∪ optionalCovered. */
  covered: EventType[];
  /** Convenience: union of requiredAbsent ∪ optionalAbsent. */
  absent: EventType[];
  /** True iff requiredAbsent and optionalAbsentUnmarked are both empty. */
  passed: boolean;
}

// ---------------------------------------------------------------------------
// Byte-stable replay check
// ---------------------------------------------------------------------------

export interface ReplayResult {
  /**
   * True iff all observed sha256s (across `count` runs) match. For the
   * reference runner this is just `[inputSha256, inputSha256, ...]`
   * because we only spawn subprocesses when the user wires `count` with
   * the adapter CLI; with the default (count=1) it is trivially `true`.
   */
  stable: boolean;
  /** sha256 of the supplied input JSONL, in `sha256:<hex>` form. */
  inputSha256: string;
  /** sha256s produced by each replay run, in the same format. */
  replaySha256s: string[];
  /** Number of replay attempts requested (default 5 per §5.1). */
  count: number;
  /**
   * Notes for the formatted report (e.g. "deterministic mode off" or
   * "subprocess replay skipped — adapter command not provided").
   */
  notes: string[];
}

// ---------------------------------------------------------------------------
// Privacy preservation check
// ---------------------------------------------------------------------------

export interface PrivacyViolation {
  /** Source JSONL path (for formatted report; tests pass a fixture name). */
  file: string;
  /** 1-based line number in the JSONL. */
  line: number;
  /** Event type at the offending line, when identifiable. */
  eventType: EventType | null;
  /** Event id at the offending line, when present. */
  eventId: string | null;
  /** Dotted path of the offending field, e.g. `payload.user_input`. */
  fieldPath: string;
  /** Policy the field was being governed by. */
  policy: PiiPolicy;
  /**
   * Where the policy was sourced from:
   *   - `"payload.pii_policy"` — explicit event-level override
   *   - `"pii_policy"` — envelope-level override
   *   - `"(schema-default)"` — fell back to schema §8 default rule
   *   - `"(default)"` — fell back to `unrestricted`
   */
  policyPath: string;
  /** Why this was flagged (raw text under non-`unrestricted`, etc.). */
  reason: string;
  /** Truncated sample (≤80 chars) so the report can show *what* leaked. */
  sample: string;
}

export interface PrivacyResult {
  clean: boolean;
  violations: PrivacyViolation[];
  scannedLines: number;
}

// ---------------------------------------------------------------------------
// Cross-harness diff
// ---------------------------------------------------------------------------

/**
 * Eight context-piece field groups from `01-manifest-schema-v1.md` §3
 * and §5.2. For each harness we record whether at least one of the
 * fields in the group appears non-empty in any segment / event.
 */
export const FIELD_GROUPS: readonly string[] = [
  "source",
  "provenance",
  "role_and_priority",
  "sensitivity",
  "transform",
  "budget",
  "cache",
  "effect",
] as const;

export interface FieldGroupCoverageEntry {
  /** Number of segments / events contributing a non-empty field in this group. */
  fieldsObserved: number;
  /** True iff at least one field of this group was observed non-empty. */
  covered: boolean;
}

export type FieldGroupCoverage = {
  [group: string]: { [harness: string]: FieldGroupCoverageEntry };
};

export type SourceEnumCoverage = {
  [source: string]: { [harness: string]: boolean };
};

export interface CrossHarnessDiff {
  harnesses: string[];
  /**
   * Per-group coverage table. Keyed by group name → harness → entry.
   */
  fieldGroupCoverage: FieldGroupCoverage;
  /**
   * Which `source` enum values appear in each harness' manifest.
   */
  sourceEnumCoverage: SourceEnumCoverage;
  /**
   * Per-harness total included_tokens, summed across `model_requested`
   * events (mirrors §5.5's measurable trade-off axis).
   */
  tokens: { [harness: string]: number };
  /**
   * Per-harness segment hashes (segment_id → segment_hash) harvested
   * from `context_discovered` payload references and any
   * `context_transformed` records that expose `after_hash`.
   */
  segmentHashes: { [harness: string]: { [segmentId: string]: string } };
  /**
   * True iff every harness covers every `FIELD_GROUPS` entry
   * (mirrors §5.2: 8/8 groups non-empty in Pi and Hermes).
   */
  passed: boolean;
  notes: string[];
}

// ---------------------------------------------------------------------------
// Top-level eval report
// ---------------------------------------------------------------------------

export interface EvalReport {
  pass: boolean;
  results: {
    schema: SchemaResult;
    coverage: CoverageResult;
    replay: ReplayResult;
    privacy: PrivacyResult;
    crossHarness?: CrossHarnessDiff;
  };
  summary: {
    passed: string[];
    failed: string[];
  };
  timestamp: string;
  /** Schema version of the eval runner that produced this report. */
  runnerVersion: string;
}

export const EVAL_RUNNER_VERSION = "0.1.0";
