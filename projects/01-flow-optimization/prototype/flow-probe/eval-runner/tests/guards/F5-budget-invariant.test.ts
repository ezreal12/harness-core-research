/*
 * F5-budget-invariant.test.ts — guard tests for failure mode F5.
 *
 * F5 (per `references/round-1/04-first-task-suite.md` §6):
 *   Budget invariant violation. Cache measurements are meaningless
 *   if the underlying token counters violate their basic invariants:
 *   `included_tokens ≥ 0`, `cacheable_tokens ≥ 0`,
 *   `omitted_tokens ≥ 0`, `tool_schema_tokens ≥ 0`. A negative or
 *   impossible state (e.g., `included_tokens > total input`) means
 *   the token-calculation module itself is broken.
 *
 * The eval-runner does not yet ship a dedicated budget-invariant
 * check. The inline check below walks:
 *
 *   - `model_requested.payload.{included,excluded,cacheable}_tokens`
 *   - `run_finished.payload.total_usage.input_tokens / output_tokens`
 *   - the optional extended `segments[].budget.tool_schema_tokens`
 *
 * and aggregates per-segment totals to compare against the run-level
 * totals reported by `run_finished`. The check is documented so the
 * production version can be lifted into `src/budget_check.ts` without
 * behaviour drift.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  makeFullManifest,
} from "../_fixtures.ts";
import type {
  ContextSegment,
  Event,
  Manifest,
  ModelCompletedPayload,
  ModelRequestedPayload,
  RunFinishedPayload,
} from "../../../schema/src/types.ts";

interface BudgetViolation {
  eventId: string;
  field: string;
  value: number;
  rule: string;
}

interface BudgetCheckResult {
  passed: boolean;
  violations: BudgetViolation[];
  totalIncluded: number;
  totalExcluded: number;
  totalUsageInput: number | null;
}

interface ExtendedManifest extends Manifest {
  segments?: ContextSegment[];
}

function isModelRequested(e: Event): e is Event & { payload: ModelRequestedPayload } {
  return e.type === "model_requested";
}

function isModelCompleted(e: Event): e is Event & { payload: ModelCompletedPayload } {
  return e.type === "model_completed";
}

function isRunFinished(e: Event): e is Event & { payload: RunFinishedPayload } {
  return e.type === "run_finished";
}

/**
 * Minimal inline budget-invariant check.
 *
 * Rules enforced:
 *   1. included_tokens ≥ 0, excluded_tokens ≥ 0, cacheable_tokens ≥ 0
 *      on every model_requested event.
 *   2. tool_schema_tokens ≥ 0 on every attached ContextSegment.budget
 *      (extended envelope).
 *   3. run_finished.total_usage.{input,output}_tokens ≥ 0.
 *   4. The sum of model_requested.included_tokens across the run must
 *      not exceed run_finished.total_usage.input_tokens (else the
 *      runner is double-counting or the harness mis-reported).
 */
export function checkBudgetInvariant(manifest: Manifest): BudgetCheckResult {
  const violations: BudgetViolation[] = [];
  let totalIncluded = 0;
  let totalExcluded = 0;
  let totalUsageInput: number | null = null;

  // 1. per-event model_requested invariants
  for (const evt of manifest.events) {
    if (isModelRequested(evt)) {
      const p = evt.payload;
      totalIncluded += p.included_tokens;
      totalExcluded += p.excluded_tokens;
      if (p.included_tokens < 0) {
        violations.push({
          eventId: evt.event_id,
          field: "included_tokens",
          value: p.included_tokens,
          rule: "≥ 0",
        });
      }
      if (p.excluded_tokens < 0) {
        violations.push({
          eventId: evt.event_id,
          field: "excluded_tokens",
          value: p.excluded_tokens,
          rule: "≥ 0",
        });
      }
      if (p.cacheable_tokens < 0) {
        violations.push({
          eventId: evt.event_id,
          field: "cacheable_tokens",
          value: p.cacheable_tokens,
          rule: "≥ 0",
        });
      }
    }
  }

  // 2. tool_schema_tokens on extended segments
  const ext = manifest as ExtendedManifest;
  if (Array.isArray(ext.segments)) {
    for (const seg of ext.segments) {
      const t = seg.budget?.tool_schema_tokens;
      if (typeof t === "number" && t < 0) {
        violations.push({
          eventId: seg.segment_id,
          field: "budget.tool_schema_tokens",
          value: t,
          rule: "≥ 0",
        });
      }
    }
  }

  // 3. run_finished.total_usage invariants + 4. aggregate consistency
  for (const evt of manifest.events) {
    if (isRunFinished(evt)) {
      const u = evt.payload.total_usage;
      if (u.input_tokens < 0) {
        violations.push({
          eventId: evt.event_id,
          field: "total_usage.input_tokens",
          value: u.input_tokens,
          rule: "≥ 0",
        });
      }
      if (u.output_tokens < 0) {
        violations.push({
          eventId: evt.event_id,
          field: "total_usage.output_tokens",
          value: u.output_tokens,
          rule: "≥ 0",
        });
      }
      totalUsageInput = u.input_tokens;
      if (totalIncluded > u.input_tokens) {
        violations.push({
          eventId: evt.event_id,
          field: "Σ model_requested.included_tokens > run_finished.total_usage.input_tokens",
          value: totalIncluded,
          rule: `≤ ${u.input_tokens}`,
        });
      }
    }
  }

  return {
    passed: violations.length === 0,
    violations,
    totalIncluded,
    totalExcluded,
    totalUsageInput,
  };
}

function withModelRequested(m: Manifest, mut: (p: ModelRequestedPayload) => void): Manifest {
  const evt = m.events.find((e) => e.type === "model_requested");
  assert.ok(evt, "fixture must contain model_requested");
  mut(evt.payload as ModelRequestedPayload);
  return m;
}

function withRunFinished(m: Manifest, mut: (p: RunFinishedPayload) => void): Manifest {
  const evt = m.events.find((e) => e.type === "run_finished");
  assert.ok(evt, "fixture must contain run_finished");
  mut(evt.payload as RunFinishedPayload);
  return m;
}

function attachSegments(m: Manifest, segs: ContextSegment[]): Manifest {
  (m as ExtendedManifest).segments = segs;
  return m;
}

test("F5: model_requested.included_tokens ≥ 0 — passes when >= 0; fails when negative", () => {
  const good = checkBudgetInvariant(makeFullManifest());
  assert.equal(good.passed, true);

  const bad = checkBudgetInvariant(
    withModelRequested(makeFullManifest(), (p) => {
      (p as unknown as Record<string, unknown>)["included_tokens"] = -5;
    }),
  );
  assert.equal(bad.passed, false);
  const v = bad.violations.find((x) => x.field === "included_tokens");
  assert.ok(v, "expected included_tokens violation");
  assert.equal(v.value, -5);
});

test("F5: model_requested.cacheable_tokens ≥ 0 — fails when negative", () => {
  const bad = checkBudgetInvariant(
    withModelRequested(makeFullManifest(), (p) => {
      (p as unknown as Record<string, unknown>)["cacheable_tokens"] = -42;
    }),
  );
  assert.equal(bad.passed, false);
  const v = bad.violations.find((x) => x.field === "cacheable_tokens");
  assert.ok(v);
  assert.equal(v.value, -42);
});

test("F5: model_requested.excluded_tokens ≥ 0 — fails when negative", () => {
  const bad = checkBudgetInvariant(
    withModelRequested(makeFullManifest(), (p) => {
      (p as unknown as Record<string, unknown>)["excluded_tokens"] = -1;
    }),
  );
  assert.equal(bad.passed, false);
  const v = bad.violations.find((x) => x.field === "excluded_tokens");
  assert.ok(v);
});

test("F5: ContextSegment.budget.tool_schema_tokens ≥ 0 — fails when negative", () => {
  const bad = checkBudgetInvariant(
    attachSegments(makeFullManifest(), [
      {
        segment_id: "seg-x",
        source: "agents_md",
        provenance: {
          uri: "memory://x",
          content_hash: "sha256:" + "0".repeat(64),
          acquired_at: "2026-08-26T01:23:45.678Z",
        },
        role_and_priority: { tier: 5, trust: "system", label: "x" },
        sensitivity: "public",
        transforms: [],
        budget: {
          candidate_tokens: 10,
          selected_tokens: 10,
          omitted_tokens: 0,
          tool_schema_tokens: -1,
        },
        pii_policy: "unrestricted",
      },
    ]),
  );
  assert.equal(bad.passed, false);
  const v = bad.violations.find((x) => x.field === "budget.tool_schema_tokens");
  assert.ok(v, "expected budget.tool_schema_tokens violation");
  assert.equal(v.value, -1);
});

test("F5: aggregated run_finished.total_usage.input_tokens ≥ 0 — fails when negative", () => {
  const bad = checkBudgetInvariant(
    withRunFinished(makeFullManifest(), (p) => {
      (p.total_usage as unknown as Record<string, unknown>)["input_tokens"] = -100;
    }),
  );
  assert.equal(bad.passed, false);
  const v = bad.violations.find((x) => x.field === "total_usage.input_tokens");
  assert.ok(v);
  assert.equal(v.value, -100);
});

test("F5: model_requested.cacheable_tokens < 0 → check rejects (this is the headline invariant from §6)", () => {
  // The §6 wording is `budget.cacheable_tokens ≥ 0`. The cleanest
  // surface is the model_requested.cacheable_tokens field.
  const m = withModelRequested(makeFullManifest(), (p) => {
    (p as unknown as Record<string, unknown>)["cacheable_tokens"] = 0;
  });
  const zero = checkBudgetInvariant(m);
  assert.equal(zero.passed, true);

  const neg = checkBudgetInvariant(
    withModelRequested(makeFullManifest(), (p) => {
      (p as unknown as Record<string, unknown>)["cacheable_tokens"] = -1;
    }),
  );
  assert.equal(neg.passed, false);
  assert.ok(
    neg.violations.some((v) => v.field === "cacheable_tokens"),
    "expected cacheable_tokens violation",
  );
});

test("F5: model_requested.included_tokens > run_finished.total_usage.input_tokens → flagged (impossible state)", () => {
  // The minimal fixture from makeFullManifest has run_finished
  // input_tokens = 430 and a single model_requested included_tokens = 430
  // — these are consistent. We force inconsistency by inflating
  // model_requested.included_tokens beyond the run total.
  const bad = checkBudgetInvariant(
    withModelRequested(makeFullManifest(), (p) => {
      (p as unknown as Record<string, unknown>)["included_tokens"] = 9999;
    }),
  );
  assert.equal(bad.passed, false);
  const v = bad.violations.find((x) =>
    x.field.startsWith("Σ model_requested.included_tokens"),
  );
  assert.ok(v, "expected aggregate inconsistency violation");
  assert.ok(v.value > 430, "expected the included total to exceed 430");
  assert.match(v.rule, /^≤ \d+$/);
});

test("F5: clean manifest — no violations; aggregate totals consistent", () => {
  const result = checkBudgetInvariant(makeFullManifest());
  assert.equal(result.passed, true);
  assert.equal(result.violations.length, 0);
  assert.ok(result.totalIncluded >= 0);
  assert.ok(result.totalExcluded >= 0);
  assert.ok(result.totalUsageInput !== null);
  assert.ok(result.totalIncluded <= (result.totalUsageInput ?? Infinity));
});
