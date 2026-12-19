/*
 * types.ts — public types for the FlowProbe replay engine.
 *
 * The replay engine is harness-neutral: it takes a Manifest produced by
 * any adapter (Pi, Hermes, …), mutates it through `segment_ops`, and
 * re-executes the resulting model_requested events against a mock LLM
 * server to produce a comparable Manifest. This file is the *only*
 * place types shared across modules are defined.
 *
 * Naming convention:
 *   - `ReplayOptions`  : what the caller asks for in a single replay call
 *   - `ReplayResult`   : what the engine returns
 *   - `ReplayComparison`: per-segment diff plus aggregate counters
 *   - `SegmentDiff`    : one row of the diff table
 *   - `VariantLabel`   : a stable, filesystem-safe tag for the run
 */

import type {
  ContextSegment,
  Event,
  Manifest,
  PiiPolicy,
} from "../../schema/src/types.js";

export interface ReplayOptions {
  /** Segment ids to remove entirely from the manifest. */
  remove?: string[];
  /** segment_id → new content replacement. */
  replace?: Record<string, string>;
  /** Segment ids whose content must be redacted (`[redacted]`). */
  redact?: string[];
  /** Override the PII policy applied to redacted/replaced segments. */
  piiPolicy?: PiiPolicy;
  /** Optional: tag this replay run (used in output filename). */
  variant?: string;
  /** Optional: stream SSE responses from the mock server. Default: false. */
  stream?: boolean;
  /** Optional: per-call timeout in ms. Default: 30_000. */
  timeoutMs?: number;
}

export interface SegmentDiff {
  /** Stable segment id; absent when the row is a synthetic "added" entry. */
  segment_id: string | null;
  /** What happened to the segment in the replay. */
  op: "unchanged" | "removed" | "replaced" | "redacted" | "added";
  /** included_tokens attributed to this segment on the original side. */
  original_tokens: number | null;
  /** included_tokens attributed to this segment on the replay side. */
  new_tokens: number | null;
  /** original_tokens − new_tokens (signed). */
  delta_tokens: number;
  /** Whether the original `model_requested` recorded a cache hit. */
  original_cache_hit: "hit" | "miss" | "write" | "unknown" | null;
  /** Whether the replay's `model_requested` recorded a cache hit. */
  new_cache_hit: "hit" | "miss" | "write" | "unknown" | null;
  /** estimated_cost_usd attributed to this segment on the original side. */
  original_cost_usd: number;
  /** estimated_cost_usd attributed to this segment on the replay side. */
  new_cost_usd: number;
  /** signed cost delta. */
  delta_cost_usd: number;
  /** provenance.uri if available. */
  provenance_uri?: string | null;
  /** source enum if available. */
  source?: string | null;
}

export interface ReplayComparison {
  /** Per-segment rows, in stable order: original first, then any added. */
  segments: SegmentDiff[];
  /** Set of segment_ids present in the original but not the replay. */
  removed_segment_ids: string[];
  /** Set of segment_ids present in the replay but not the original. */
  added_segment_ids: string[];
  /** Jaccard index over segment_id sets; 1.0 == identical sets. */
  segment_jaccard: number;
  /** aggregate input tokens on the original side. */
  total_input_tokens_original: number;
  /** aggregate input tokens on the replay side. */
  total_input_tokens_new: number;
  /** aggregate output tokens on the original side. */
  total_output_tokens_original: number;
  /** aggregate output tokens on the replay side. */
  total_output_tokens_new: number;
  /** total cost (USD) on the original side. */
  total_cost_usd_original: number;
  /** total cost (USD) on the replay side. */
  total_cost_usd_new: number;
  /** signed cost delta. */
  delta_cost_usd: number;
  /** median latency across model_completed events on each side. */
  latency_p50_ms_original: number;
  latency_p50_ms_new: number;
  /** 95th-percentile latency on each side. */
  latency_p95_ms_original: number;
  latency_p95_ms_new: number;
  /** Number of model_requested → model_completed pairs in each side. */
  model_calls_original: number;
  model_calls_new: number;
}

export interface ReplayResult {
  /** The modified manifest (counterfactual: true, ops applied). */
  manifest: Manifest;
  /** End-to-end wall-clock duration of the replay, ms. */
  durationMs: number;
  /** Per-segment + aggregate diff. */
  comparison: ReplayComparison;
  /** Absolute path of the JSONL file written under `${runsDir}/replay/`. */
  outputPath: string;
  /** Tags for downstream consumers (e.g. eval-runner). */
  variant: VariantLabel;
  /** Number of HTTP POSTs to the mock LLM. */
  httpCalls: number;
}

export type VariantLabel = string;

/** Internal helper used by replayer + cli. */
export interface AppliedOps {
  remove: Set<string>;
  redact: Set<string>;
  replace: Map<string, string>;
}

/** Re-export commonly-shared types for barrel convenience. */
export type { ContextSegment, Event, Manifest, PiiPolicy };
