/*
 * sb2-tool-scaling.test.ts — guards for the sb-2.jsonl recipe.
 *
 * sb-2 is the tool-schema-size scaling probe. It bundles four scenarios
 * inline (N = 1, 5, 20, 50 tool_def steps) and asks the adapter to
 * make one model call per scenario. This file verifies that:
 *
 *   1. The recipe itself is well-formed: 4 scenarios, N = [1, 5, 20, 50],
 *      each scenario declares the matching `expect_tools_count`, and
 *      tool_def counts match expect_tools_count exactly (Issue 10 fixed).
 *   2. All 76 tool_def names (1 + 5 + 20 + 50) are unique across
 *      scenarios (namespaced as s0_*, s1_*, s2_*, s3_*) so the
 *      model_requested.segments list does not have semantic collisions
 *      (Issue 11 fixed).
 *   3. All 4 scenarios carry the full 9-type expect_event signature
 *      (run_started, context_discovered, context_transformed,
 *      model_requested, model_completed, tool_planned, tool_started,
 *      tool_completed, run_finished) — no scenario is minimal-5
 *      (Issue 12 fixed).
 *   4. The simulated adapter output for each N scales monotonically
 *      in tool-schema tokens and cacheable_tokens.
 *   5. Tool-schema segments appear in a deterministic position in the
 *      model_requested.segments list (ordered by tool_def declaration
 *      order).
 *   6. Increasing N never breaks schema validation (each scenario's
 *      Manifest still validates against flowprobe-schema).
 *   7. Cross-scenario: all 4 scenarios use a fresh session_id (each
 *      `setup` boundary implies a new session); their manifest hashes
 *      differ because their tool counts differ.
 *
 * v2 of sb-2.jsonl (TDD GREEN, Issues 10-13): tool names are namespaced
 * per scenario; scenario 2 was trimmed from 24 to 20 tool_def steps;
 * all scenarios now declare the full 9 expect_event types; the
 * expect_segment source uses the canonical manifest value 'tool_result'
 * (Issue 13, recipe-vs-manifest enum alignment).
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

import {
  collectExpectedEvents,
  loadRecipe,
  splitScenarios,
  type ExpectEventStep,
  type ExpectToolsCountStep,
  type RecipeStep,
  type ToolDefStep,
} from "../../../recipes/src/loader.ts";
import { validateManifest } from "../../../schema/src/validator.ts";
import type {
  Event,
  Manifest,
  ModelRequestedEvent,
  ToolPlannedEvent,
} from "../../../schema/src/types.ts";
import { canonicalize } from "../../../common/src/canonical_json.ts";

const SB2_PATH =
  "<REPO_ROOT>\\projects\\01-flow-optimization\\prototype\\flow-probe\\recipes\\sb-2.jsonl";

const N_VALUES = [1, 5, 20, 50] as const;
const VALID_SHA = "sha256:" + "0".repeat(64);

/* -------------------------------------------------------------------------- */
/*  Discovered recipe state — kept in sync with sb-2.jsonl on disk.          */
/*                                                                            */
/*  sb-2 v2 invariants:                                                       */
/*    - Each scenario's tool_def count matches its expect_tools_count        */
/*      (Scenario 0: 1, Scenario 1: 5, Scenario 2: 20, Scenario 3: 50).       */
/*    - Tool names are namespaced per scenario (s0_greet, s1_greet, ...).    */
/*    - Every scenario declares the full 9 expect_event types.               */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/*  Recipe-format static guards                                              */
/* -------------------------------------------------------------------------- */

describe("sb-2: recipe format", () => {
  it("loads + validates + splits into exactly 4 scenarios", () => {
    const result = loadRecipe(SB2_PATH);
    assert.equal(
      result.jsonlErrors.length,
      0,
      `JSONL parse errors: ${JSON.stringify(result.jsonlErrors)}`,
    );
    assert.ok(
      result.validation.valid,
      `validation errors: ${JSON.stringify(result.validation.errors)}`,
    );
    const scenarios = splitScenarios(result.recipe);
    assert.equal(
      scenarios.length,
      4,
      `sb-2 must have 4 scenarios, got ${scenarios.length}`,
    );
  });

  it("each scenario declares expect_tools_count", () => {
    const result = loadRecipe(SB2_PATH);
    const scenarios = splitScenarios(result.recipe);
    for (let s = 0; s < scenarios.length; s++) {
      const scenario = scenarios[s]!;
      const expectCount = scenario.find(
        (st): st is ExpectToolsCountStep => st.step === "expect_tools_count",
      );
      assert.ok(
        expectCount,
        `scenario ${s} must declare expect_tools_count`,
      );
      assert.ok(
        typeof expectCount.count === "number" && expectCount.count >= 1,
        `scenario ${s} expect_tools_count must be a positive integer`,
      );
    }
  });

  it("tool names are unique within each scenario", () => {
    const result = loadRecipe(SB2_PATH);
    const scenarios = splitScenarios(result.recipe);
    for (let s = 0; s < scenarios.length; s++) {
      const names = scenarios[s]!
        .filter((st): st is ToolDefStep => st.step === "tool_def")
        .map((t) => t.name);
      assert.equal(
        new Set(names).size,
        names.length,
        `scenario ${s} tool_def names must be unique; duplicates in ${names.join(",")}`,
      );
    }
  });

  it("each scenario declares the full 9-type expect_event signature (Issue 12 fixed: was minimal-5 in scenarios 1-3)", () => {
    const result = loadRecipe(SB2_PATH);
    const scenarios = splitScenarios(result.recipe);
    const FULL: ReadonlyArray<ExpectEventStep["type"]> = [
      "run_started",
      "context_discovered",
      "context_transformed",
      "model_requested",
      "model_completed",
      "tool_planned",
      "tool_started",
      "tool_completed",
      "run_finished",
    ];
    for (let s = 0; s < scenarios.length; s++) {
      const types = new Set(
        scenarios[s]!
          .filter((st): st is ExpectEventStep => st.step === "expect_event")
          .map((st) => st.type),
      );
      for (const t of FULL) {
        assert.ok(
          types.has(t),
          `sb-2 scenario ${s} must declare expect_event ${t}; got ${[...types].join(",")}`,
        );
      }
    }
  });

  it("every scenario's tool_def count matches its expect_tools_count (Issue 10 + scaling-N-50 fixed)", () => {
    // For every scenario, |tool_def| must equal expect_tools_count.
    // Issue 10: scenario 2 used to declare 24 tool_defs but
    // expect_tools_count=20. Scenario 3 used to declare 49 vs 50.
    // Both are now aligned.
    const result = loadRecipe(SB2_PATH);
    const scenarios = splitScenarios(result.recipe);
    for (let s = 0; s < scenarios.length; s++) {
      const scenario = scenarios[s]!;
      const toolDefs = scenario.filter(
        (st): st is ToolDefStep => st.step === "tool_def",
      );
      const expectCount = scenario.find(
        (st): st is ExpectToolsCountStep => st.step === "expect_tools_count",
      );
      assert.ok(
        expectCount,
        `scenario ${s} must declare expect_tools_count`,
      );
      assert.equal(
        toolDefs.length,
        expectCount.count,
        `scenario ${s} tool_def count (${toolDefs.length}) must equal ` +
          `expect_tools_count (${expectCount.count})`,
      );
    }
  });

  it("all tool_def names are namespaced per scenario (s0_, s1_, s2_, s3_) and globally unique (Issue 11 fixed)", () => {
    // Issue 11: tool_def declarations collapsed to fewer unique names
    // because scenarios 1-3 reused the first 5 names from scenario 0.
    // After fix, every name is namespaced (s{0,1,2,3}_<slug>) so all
    // 76 declarations are globally unique.
    const result = loadRecipe(SB2_PATH);
    const scenarios = splitScenarios(result.recipe);
    const allNames: string[] = [];
    for (let s = 0; s < scenarios.length; s++) {
      const names = scenarios[s]!
        .filter((st): st is ToolDefStep => st.step === "tool_def")
        .map((t) => t.name);
      // Namespaced pattern: s<scenario-index>_<slug>.
      for (const n of names) {
        assert.match(
          n,
          new RegExp(`^s${s}_[a-z_][a-z0-9_]*$`),
          `scenario ${s} tool_def name '${n}' must be namespaced (s${s}_<slug>)`,
        );
      }
      // Also unique within the scenario (defensive).
      assert.equal(
        new Set(names).size,
        names.length,
        `scenario ${s} tool_def names must be unique within the scenario; got ${names.join(",")}`,
      );
      allNames.push(...names);
    }
    // Globally unique across all 4 scenarios.
    assert.equal(
      new Set(allNames).size,
      allNames.length,
      `sb-2 tool_def names must be globally unique across scenarios; ` +
        `${allNames.length} declarations, only ${new Set(allNames).size} unique`,
    );
  });

  it("the expect_segment source uses the canonical manifest value 'tool_result' (Issue 13 fixed)", () => {
    // sb-2 used to declare `expect_segment source=tool_schema` (recipe-
    // label). After Issue 13 alignment, the recipe uses the canonical
    // manifest value `tool_result`. (The recipe schema enum still
    // accepts `tool_schema` as a backward-compat alias.)
    const result = loadRecipe(SB2_PATH);
    const segments = result.recipe.steps
      .filter((s): s is ExpectEventStep & { step: "expect_segment" } =>
        s.step === "expect_segment",
      );
    for (const seg of segments) {
      assert.ok(
        "source" in seg,
        `expect_segment step must have a 'source' field`,
      );
      const src = (seg as unknown as { source: string }).source;
      assert.equal(
        src,
        "tool_result",
        `sb-2 expect_segment.source must be 'tool_result' (canonical manifest value); got '${src}'`,
      );
    }
  });
});

/* -------------------------------------------------------------------------- */
/*  Fixture builder — one per N                                              */
/* -------------------------------------------------------------------------- */

interface Sb2FixtureOptions {
  n: number;
  /** Pin event_id + ts_ns for byte-stable comparisons. */
  pinned?: boolean;
}

/**
 * Build a simulated-adapter Manifest for an sb-2 scenario with `n` tools.
 * The fixture uses the canonical Source enum values (matching the
 * manifest's Source enum) and arranges the tool_schema segments in
 * model_requested.segments in the same order the recipe declares the
 * tool_def steps. After Issue 13 alignment, the recipe itself also uses
 * the canonical `tool_result` source value (no adapter-side translation
 * needed).
 */
function buildSb2Fixture(opts: Sb2FixtureOptions): Manifest {
  const { n } = opts;
  const pinned = opts.pinned ?? true;

  function id(idx: number): string {
    return pinned
      ? `evt-sb2-n${n}-${idx.toString().padStart(4, "0")}`
      : `evt-${n}-${idx}`;
  }
  function ts(idx: number): number {
    return pinned
      ? 1_700_000_000_000_000_000 + idx * 1_000_000
      : 1_700_000_000_000_000_000 + idx;
  }

  // Tool-schema token count grows linearly with N. We use a fixed ~10
  // tokens per tool spec (name + description + params skeleton).
  const tokensPerTool = 10;
  const toolSchemaTokens = n * tokensPerTool;
  const systemPromptTokens = 40;
  const userMessageTokens = 12;
  const cacheableTokens = systemPromptTokens + toolSchemaTokens;
  const includedTokens = systemPromptTokens + userMessageTokens + toolSchemaTokens;

  const events: Event[] = [];

  events.push({
    event_id: id(1),
    type: "run_started",
    ts_ns: ts(1),
    turn: 0,
    payload: {
      task_id: `task-sb2-n${n}`,
      user_input: { redacted: true, hash: VALID_SHA, token_estimate: userMessageTokens },
      recipe: { name: "sb-2", commit: "b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2" },
      environment: {
        model_requested: "claude-haiku-4-5",
        provider: "anthropic",
        host_os: "linux",
      },
      harness_config: { max_tokens: 4096, temperature: 0.2 },
      pii_policy: "local-only",
    },
  });

  // System + user + tool_schema buckets; tool_schema count == N.
  events.push({
    event_id: id(2),
    type: "context_discovered",
    ts_ns: ts(2),
    turn: 1,
    payload: {
      source: "system",
      count: 1,
      candidate_tokens: systemPromptTokens,
      segment_ids: [`seg-sys-n${n}`],
    },
  });
  events.push({
    event_id: id(3),
    type: "context_discovered",
    ts_ns: ts(3),
    turn: 1,
    payload: {
      source: "user",
      count: 1,
      candidate_tokens: userMessageTokens,
      segment_ids: [`seg-user-n${n}`],
    },
  });
  events.push({
    event_id: id(4),
    type: "context_discovered",
    ts_ns: ts(4),
    turn: 1,
    payload: {
      source: "tool_result",
      count: n,
      candidate_tokens: toolSchemaTokens,
      segment_ids: Array.from({ length: n }, (_, i) => `seg-tool-n${n}-${i}`),
    },
  });

  events.push({
    event_id: id(5),
    type: "context_transformed",
    ts_ns: ts(5),
    turn: 1,
    payload: {
      segment_id: `seg-sys-n${n}`,
      source_before: "system",
      source_after: "system",
      applied_transforms: [
        {
          kind: "passthrough",
          before_hash: VALID_SHA,
          after_hash: VALID_SHA,
          before_tokens: systemPromptTokens,
          after_tokens: systemPromptTokens,
          reason: "stable_layer.passthrough",
          opaque: false,
        },
      ],
      before_hash: VALID_SHA,
      after_hash: VALID_SHA,
      pii_policy: "hash-only",
    },
  });

  // model_requested carries tools_count = N and the tool segments in
  // declaration order.
  events.push({
    event_id: id(6),
    type: "model_requested",
    ts_ns: ts(6),
    turn: 1,
    payload: {
      request_id: `req-sb2-n${n}`,
      model_requested: "claude-haiku-4-5",
      operation: "chat",
      messages_count: 1,
      tools_count: n,
      segments: [
        `seg-sys-n${n}`,
        `seg-user-n${n}`,
        ...Array.from({ length: n }, (_, i) => `seg-tool-n${n}-${i}`),
      ],
      system_prompt_hash: VALID_SHA,
      included_tokens: includedTokens,
      excluded_tokens: 0,
      cacheable_tokens: cacheableTokens,
      estimated_cost_usd: includedTokens / 1_000_000,
      pii_policy: "aggregate-only",
    },
  });

  events.push({
    event_id: id(7),
    type: "model_completed",
    ts_ns: ts(7),
    turn: 1,
    payload: {
      request_id: `req-sb2-n${n}`,
      response_id: `msg-sb2-n${n}`,
      model_actual: "claude-haiku-4-5",
      finish_reason: "tool_use",
      usage: {
        input_tokens: includedTokens,
        output_tokens: 16,
        cached_read_tokens: cacheableTokens,
        cached_write_tokens: userMessageTokens,
        reasoning_tokens: 0,
        tool_calls: 1,
      },
      latency_ms: 120 + n * 2, // slightly longer for bigger tool lists
      cost_usd: includedTokens / 1_000_000 / 2,
    },
  });

  events.push({
    event_id: id(8),
    type: "tool_planned",
    ts_ns: ts(8),
    turn: 1,
    payload: {
      tool_call_id: `tc-sb2-n${n}-1`,
      tool_name: `tool-n${n}-0`,
      arguments_redacted: {
        hash: VALID_SHA,
        arg_keys: ["x"],
        size_bytes: 16,
      },
      parent_request_id: `req-sb2-n${n}`,
      risk_class: "execute",
      approval_required: false,
    },
  });
  events.push({
    event_id: id(9),
    type: "tool_started",
    ts_ns: ts(9),
    turn: 1,
    payload: { tool_call_id: `tc-sb2-n${n}-1`, started_at_ns: ts(9) },
  });
  events.push({
    event_id: id(10),
    type: "tool_completed",
    ts_ns: ts(10),
    turn: 1,
    payload: {
      tool_call_id: `tc-sb2-n${n}-1`,
      status: "ok",
      result_redacted: { hash: VALID_SHA, size_bytes: 32, truncated: false },
      latency_ms: 8,
      effect_summary: "tool_call_done",
    },
  });

  events.push({
    event_id: id(11),
    type: "run_finished",
    ts_ns: ts(11),
    turn: 0,
    payload: {
      status: "success",
      total_usage: {
        input_tokens: includedTokens,
        output_tokens: 16,
        cached_read_tokens: cacheableTokens,
        cached_write_tokens: userMessageTokens,
        reasoning_tokens: 0,
        tool_calls: 1,
      },
      total_cost_usd: includedTokens / 1_000_000 / 2,
      exit_reason: "task_complete",
      summary_redacted: { hash: VALID_SHA, tokens: userMessageTokens },
    },
  });

  // 26-char ULID (Crockford base32; no I/L/O/U). Use a different last
  // char per N so all 4 sessions are distinct and pass the schema
  // pattern.
  const ULID_LAST_CHAR = ["A", "B", "C", "D"] as const;
  const idx = N_VALUES.indexOf(n as (typeof N_VALUES)[number]);
  const sessionId = `01HZX3R7K0Q3F4W2M8YJBDX5P${ULID_LAST_CHAR[idx] ?? "Z"}`;

  return {
    schema: "flowprobe.manifest/v1",
    session_id: sessionId,
    harness: "pi",
    harness_version: "0.42.1",
    recipe: {
      name: "sb-2",
      commit: "b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2",
      source: "https://harness-core-research.local/recipes/sb-2",
    },
    started_at: "2026-08-26T01:23:45.678Z",
    flow_probe_version: "0.1.0",
    environment: {
      model_requested: "claude-haiku-4-5",
      provider: "anthropic",
      host_os: "linux",
    },
    events,
  };
}

/* -------------------------------------------------------------------------- */
/*  Per-scenario runtime guards                                              */
/* -------------------------------------------------------------------------- */

describe("sb-2: per-scenario runtime guards", () => {
  for (const n of N_VALUES) {
    describe(`N = ${n}`, () => {
      const fixture = buildSb2Fixture({ n });

      it(`tool_schema_tokens = ${n} * 10`, () => {
        const cd = fixture.events.find(
          (e): e is Extract<Event, { type: "context_discovered" }> =>
            e.type === "context_discovered" && e.payload.source === "tool_result",
        );
        assert.ok(cd, "fixture must contain a tool_result context_discovered");
        assert.equal(cd.payload.count, n);
        assert.equal(cd.payload.candidate_tokens, n * 10);
      });

      it("model_requested.tools_count matches N", () => {
        const mr = fixture.events.find(
          (e): e is ModelRequestedEvent => e.type === "model_requested",
        );
        assert.ok(mr);
        assert.equal(mr.payload.tools_count, n);
      });

      it("model_requested.segments includes all N tool segments in declaration order", () => {
        const mr = fixture.events.find(
          (e): e is ModelRequestedEvent => e.type === "model_requested",
        );
        assert.ok(mr);
        const segs = mr.payload.segments;
        // The first 2 segments are system + user; the rest are tools in order.
        for (let i = 0; i < n; i++) {
          assert.equal(
            segs[2 + i],
            `seg-tool-n${n}-${i}`,
            `tool segment ${i} must appear in declaration order at index ${2 + i}`,
          );
        }
      });

      it("cacheable_tokens includes the tool schema tokens", () => {
        const mr = fixture.events.find(
          (e): e is ModelRequestedEvent => e.type === "model_requested",
        );
        assert.ok(mr);
        // system (40) + tool_schema (n*10) — user is *not* cacheable.
        assert.equal(mr.payload.cacheable_tokens, 40 + n * 10);
      });

      it("fixture validates against flowprobe-schema", () => {
        const result = validateManifest(fixture);
        assert.equal(
          result.valid,
          true,
          `fixture failed schema validation; errors=${JSON.stringify(result.valid === false ? result.errors : [])}`,
        );
      });
    });
  }

  it("tool_schema_tokens scale monotonically with N (1 < 5 < 20 < 50)", () => {
    function toolSchemaTokens(n: number): number {
      const f = buildSb2Fixture({ n });
      const cd = f.events.find(
        (e): e is Extract<Event, { type: "context_discovered" }> =>
          e.type === "context_discovered" && e.payload.source === "tool_result",
      );
      assert.ok(cd);
      return cd.payload.candidate_tokens;
    }
    const t = N_VALUES.map(toolSchemaTokens);
    for (let i = 1; i < t.length; i++) {
      assert.ok(
        t[i]! > t[i - 1]!,
        `tool_schema_tokens must grow monotonically: t[${i}]=${t[i]} t[${i - 1}]=${t[i - 1]}`,
      );
    }
    // And linearly (token/N constant).
    for (const n of N_VALUES) {
      const f = buildSb2Fixture({ n });
      const cd = f.events.find(
        (e): e is Extract<Event, { type: "context_discovered" }> =>
          e.type === "context_discovered" && e.payload.source === "tool_result",
      );
      assert.ok(cd);
      assert.equal(cd.payload.candidate_tokens, n * 10);
    }
  });

  it("tool_schema segments are at a deterministic position in segments[] (after system + user, in declaration order)", () => {
    for (const n of N_VALUES) {
      const f = buildSb2Fixture({ n });
      const mr = f.events.find(
        (e): e is ModelRequestedEvent => e.type === "model_requested",
      );
      assert.ok(mr);
      const segs = mr.payload.segments;
      assert.equal(segs[0], `seg-sys-n${n}`, "system segment is first");
      assert.equal(segs[1], `seg-user-n${n}`, "user segment is second");
      for (let i = 0; i < n; i++) {
        assert.equal(segs[2 + i], `seg-tool-n${n}-${i}`);
      }
      assert.equal(segs.length, 2 + n);
    }
  });

  it("tool_planned event appears exactly once (single tool invocation per scenario)", () => {
    for (const n of N_VALUES) {
      const f = buildSb2Fixture({ n });
      const tps = f.events.filter(
        (e): e is ToolPlannedEvent => e.type === "tool_planned",
      );
      assert.equal(
        tps.length,
        1,
        `scenario N=${n} must emit exactly 1 tool_planned, got ${tps.length}`,
      );
    }
  });
});

/* -------------------------------------------------------------------------- */
/*  Cross-scenario guards                                                    */
/* -------------------------------------------------------------------------- */

describe("sb-2: cross-scenario guards", () => {
  it("different N → different session_id (each scenario gets a fresh session)", () => {
    const sessions = new Set(N_VALUES.map((n) => buildSb2Fixture({ n }).session_id));
    assert.equal(
      sessions.size,
      N_VALUES.length,
      `each scenario must use a distinct session_id; got ${[...sessions].join(",")}`,
    );
  });

  it("different N → different sha256 manifest hash", () => {
    const hashes = N_VALUES.map((n) =>
      createHash("sha256").update(canonicalize(buildSb2Fixture({ n }))).digest("hex"),
    );
    for (let i = 0; i < hashes.length; i++) {
      for (let j = i + 1; j < hashes.length; j++) {
        assert.notEqual(
          hashes[i],
          hashes[j],
          `manifest hash for N=${N_VALUES[i]} must differ from N=${N_VALUES[j]}`,
        );
      }
    }
  });

  it("the 4 scenarios together cover exactly N=1, 5, 20, 50", () => {
    const { recipe } = loadRecipe(SB2_PATH);
    const counts = splitScenarios(recipe).map((scen) => {
      const tc = scen.find(
        (s): s is ExpectToolsCountStep => s.step === "expect_tools_count",
      );
      return tc?.count ?? -1;
    });
    assert.deepEqual(counts, [...N_VALUES]);
  });

  it("all 4 scenarios share the same full 9-type expect_event signature (Issue 12 fixed)", () => {
    // After Issue 12, every scenario carries the full 9-type signature;
    // no scenario is minimal-5. We assert that the 4 signatures are
    // identical so a future edit doesn't drift them apart.
    const { recipe } = loadRecipe(SB2_PATH);
    const scenarios = splitScenarios(recipe);
    const sigs = scenarios.map((scen) => {
      const types = new Set(
        scen
          .filter((s): s is ExpectEventStep => s.step === "expect_event")
          .map((s) => s.type),
      );
      return [...types].sort().join(",");
    });
    assert.equal(
      new Set(sigs).size,
      1,
      `all 4 sb-2 scenarios must share the same expect_event signature; got ${sigs.join(" | ")}`,
    );
    // And that signature is the full 9 (sorted alphabetically).
    assert.equal(
      sigs[0],
      "context_discovered,context_transformed,model_completed,model_requested,run_finished,run_started,tool_completed,tool_planned,tool_started",
    );
  });

  it("the recipe's expect_event steps are exported via collectExpectedEvents (9 × 4 scenarios = 36 entries)", () => {
    const { recipe } = loadRecipe(SB2_PATH);
    const events = collectExpectedEvents(recipe);
    // After Issue 12: every scenario has 9 expect_event entries
    // (4 scenarios × 9 = 36). Pre-fix was 9 + 5 × 3 = 24.
    assert.equal(
      events.length,
      36,
      `sb-2 should have exactly 36 expect_event entries (9 × 4 scenarios); got ${events.length}`,
    );
  });

  it("recipe has zero issues/tool/setup_repo/setup_dirs steps (sb-2 is purely synthetic)", () => {
    const { recipe } = loadRecipe(SB2_PATH);
    const seen = new Set<RecipeStep["step"]>();
    for (const s of recipe.steps) seen.add(s.step);
    assert.ok(
      !seen.has("issue"),
      "sb-2 should not contain issue steps (synthetic-only recipe)",
    );
    assert.ok(
      !seen.has("setup_repo"),
      "sb-2 should not contain setup_repo (no on-disk files)",
    );
    assert.ok(
      !seen.has("setup_dirs"),
      "sb-2 should not contain setup_dirs (no on-disk tree)",
    );
  });
});

/* -------------------------------------------------------------------------- */
/*  Discovered recipe-format issues — FIXED in v2                            */
/*                                                                            */
/*  These tests previously documented (without enforcing) the inconsistencies */
/*  in sb-2.jsonl. After the TDD GREEN fixes for Issues 10 and 11, the recipe */
/*  is now self-consistent; these tests assert the fixed state so a future   */
/*  regression is caught immediately.                                         */
/* -------------------------------------------------------------------------- */

describe("sb-2: discovered recipe-format issues — FIXED", () => {
  it("Issue 10 fixed: scenario 2 declares exactly 20 tool_def steps matching expect_tools_count=20", () => {
    // Issue 10 (pre-fix): scenario 2 had 24 tool_def steps while
    // expect_tools_count=20. The recipe now trims to 20 to keep the
    // scaling intent (N=1, 5, 20, 50) clean and the two counts aligned.
    const { recipe } = loadRecipe(SB2_PATH);
    const scenarios = splitScenarios(recipe);
    const scenario = scenarios[2]!;
    const toolDefs = scenario.filter(
      (st): st is ToolDefStep => st.step === "tool_def",
    );
    const expectCount = scenario.find(
      (st): st is ExpectToolsCountStep => st.step === "expect_tools_count",
    );
    assert.ok(expectCount, "scenario 2 must declare expect_tools_count");
    assert.equal(
      toolDefs.length,
      20,
      `scenario 2 must declare exactly 20 tool_def steps (was 24 pre-fix); got ${toolDefs.length}`,
    );
    assert.equal(
      expectCount.count,
      20,
      `scenario 2 expect_tools_count must be 20; got ${expectCount.count}`,
    );
    assert.equal(
      toolDefs.length,
      expectCount.count,
      `scenario 2 tool_def count must equal expect_tools_count (both 20); ` +
        `got tool_defs=${toolDefs.length} expect=${expectCount.count}`,
    );
  });

  it("Issue 11 fixed: tool_def names are globally unique across the 4 scenarios (scaling intent preserved at N=1+5+20+50=76)", () => {
    // Issue 11 (pre-fix): 79 tool_def declarations collapsed to 49
    // unique names because scenarios 1-3 reused the first 5 names from
    // scenario 0. The recipe now namespacing each scenario as
    // s{0,1,2,3}_<slug> so all declarations are globally unique.
    // Note: the pre-fix total was 79 (= 1 + 5 + 24 + 49, with the
    // scaling-intent violated in scenarios 2 and 3). After Issue 10
    // + 11 fixes the total is 76 (= 1 + 5 + 20 + 50) and all names
    // are unique.
    const { recipe } = loadRecipe(SB2_PATH);
    const allNames = recipe.steps
      .filter((s): s is ToolDefStep => s.step === "tool_def")
      .map((s) => s.name);
    const unique = new Set(allNames);
    assert.equal(
      allNames.length,
      76,
      `sb-2 must declare 76 tool_def steps (1+5+20+50 scaling intent); got ${allNames.length}`,
    );
    assert.equal(
      unique.size,
      76,
      `all 76 sb-2 tool_def names must be unique; got only ${unique.size} unique ` +
        `(${76 - unique.size} duplicates remain)`,
    );
    assert.equal(unique.size, allNames.length);
  });
});