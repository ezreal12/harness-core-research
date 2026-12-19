/*
 * index.ts — barrel re-export of the FlowProbe eval runner.
 *
 * Public surface:
 *   - EvalRunner       : main orchestrator class
 *   - validateManifestFromJsonl : low-level entry point (CLI / programmatic)
 *   - checkEventCoverage, checkByteStableReplay, checkPrivacy
 *                         : individual checks (also exposed for direct use)
 *   - diffManifests     : cross-harness diff
 *   - formatReport      : pretty-printer
 *   - assembleManifest  : JSONL → Manifest assembler
 *
 * Adapters and CI scripts import from here; internal module layout can
 * change without ripple effects.
 */

export { EvalRunner } from "./runner.ts";
export type { RunAllOptions } from "./runner.ts";

export {
  assembleManifest,
  buildSchemaResult,
  validateManifestFromJsonl,
} from "./schema_check.ts";
export type {
  AssembleOptions,
  AssembledManifest,
} from "./schema_check.ts";

export { checkEventCoverage } from "./event_coverage.ts";

export { checkByteStableReplay } from "./replay_check.ts";
export type {
  AdapterCommand,
  ReplayCheckOptions,
} from "./replay_check.ts";

export { checkPrivacy } from "./privacy_check.ts";

export { diffManifests } from "./cross_harness_diff.ts";
export type { HarnessInput } from "./cross_harness_diff.ts";

export { formatReport } from "./report.ts";
export type { ReportFormat } from "./report.ts";

export {
  judgeCacheMisses,
  buildJudgePrompt,
  parseJudgeResponse,
} from "./llm-eval.ts";
export type {
  CacheMissReason,
  CacheMissVerdict,
  JudgeOptions,
  JudgeRunResult,
} from "./llm-eval.ts";

export {
  EVAL_RUNNER_VERSION,
  REQUIRED_EVENTS,
  OPTIONAL_EVENTS,
  FIELD_GROUPS,
} from "./types.ts";
export type {
  CoverageResult,
  CrossHarnessDiff,
  EvalReport,
  FieldGroupCoverage,
  FieldGroupCoverageEntry,
  LocatedAjvError,
  PrivacyResult,
  PrivacyViolation,
  ReplayResult,
  SchemaResult,
  SourceEnumCoverage,
} from "./types.ts";
