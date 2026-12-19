/*
 * replay-byte-stable.test.ts — T0.4 verification.
 *
 * Verifies the byte-stable replay contract on top of the four Q1
 * manifests produced by the pi-adapter:
 *
 *   1. The same recipe, driven 3× through `driveRecipe()`, produces 3
 *      manifests whose structural fingerprint (after stripping per-run
 *      noise like `event_id` ULIDs and `ts_ns`) is identical, and
 *      whose `compareManifests()` output is `op === "unchanged"` on
 *      every segment row.
 *   2. Two different recipes produce manifests whose structural
 *      fingerprint differs (the `included_tokens` derived from each
 *      recipe's distinct system-prompt content provides the signal).
 *   3. A round-trip through `segment_ops.applyOps()` produces a
 *      manifest `compareManifests()` detects as mutated (≥1 row is
 *      `removed` / `replaced` / `redacted` / `added`).
 *   4. `ManifestLoader` correctly assembles each adapter-emitted JSONL
 *      into a schema-valid `Manifest`.
 *
 * `driveRecipe()` mirrors the implementation in
 * `tests/q1/adapter-emit.test.ts` (the pattern referenced by the task
 * brief). It is duplicated here rather than imported because
 * `adapter-emit.test.ts` does not export it; the duplication keeps this
 * test self-contained.
 *
 * Run:
 *   node --test --experimental-strip-types --experimental-detect-module \
 *     --import ./pi-adapter/register_loader.mjs tests/q1/replay-byte-stable.test.ts
 */

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  loadRecipe,
  type Recipe,
} from "../../recipes/src/loader.ts";

import { ulid } from "../../common/src/hash.ts";

import { FlowProbeExtension } from "../../pi-adapter/src/extension.ts";
import type {
  PiAgentContext,
  PiAgentMessage,
  PiProviderRequestPayload,
  PiToolCall,
  PiToolResult,
} from "../../pi-adapter/src/pi_types.ts";

import { ManifestLoader } from "../../replay-engine/src/manifest_loader.ts";
import { compareManifests } from "../../replay-engine/src/comparator.ts";
import { applyOps } from "../../replay-engine/src/segment_ops.ts";
import { validateManifest } from "../../schema/src/validator.ts";
import type { Event, Manifest } from "../../schema/src/types.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const PROTOTYPE_ROOT = resolve(HERE, "..", "..");
const Q1_DIR = resolve(PROTOTYPE_ROOT, "recipes", "q1");
const EXPECTED_ANSWERS_PATH = resolve(Q1_DIR, "expected_answers.json");

const Q1_RECIPES = [
  "context_full",
  "compaction_on",
  "no_compression",
  "tool_result_truncated",
] as const;

const PI_RECIPE_COMMIT = "a1f955e9f47fd3379b44f4aace65ab916c80519a";
const PI_RECIPE_NAME = "pi-coding-agent";
const PI_RECIPE_SOURCE =
  "https://github.com/earendil-works/pi/tree/a1f955e9f47fd3379b44f4aace65ab916c80519a";

let tmpRoot = "";

before(async () => {
  tmpRoot = await mkdtemp(resolve(tmpdir(), "fp-q1-byte-"));
});

after(async () => {
  if (tmpRoot) await rm(tmpRoot, { recursive: true, force: true });
});

function userMsg(text: string): PiAgentMessage {
  return { role: "user", content: text, timestamp: "2026-08-26T01:23:46.000Z" };
}

function asMockContext(recipe: Recipe, sessionId: string): PiAgentContext {
  const setup = recipe.steps.find((s) => s.step === "setup");
  if (!setup || setup.step !== "setup") {
    throw new Error("recipe has no setup step");
  }
  const user = recipe.steps.find((s) => s.step === "user");
  const userText = user && user.step === "user" ? user.content : "";
  return {
    sessionId,
    cwd: "/home/user/project",
    agentDir: "/home/user/.pi/agent",
    systemPrompt: setup.system_prompt,
    messages: userText ? [userMsg(userText)] : [],
    tools: [],
    model: {
      id: "claude-haiku-4-5",
      provider: "anthropic",
      maxTokens: 4096,
    },
  };
}

function asManifest(events: Event[], sessionId: string): Manifest {
  return {
    schema: "flowprobe.manifest/v1",
    session_id: sessionId,
    harness: "pi",
    harness_version: "0.42.1",
    recipe: {
      name: PI_RECIPE_NAME,
      commit: PI_RECIPE_COMMIT,
      source: PI_RECIPE_SOURCE,
    },
    started_at: "2026-08-26T01:23:45.678Z",
    flow_probe_version: "0.1.0",
    environment: { model_requested: "claude-haiku-4-5", provider: "anthropic" },
    events,
  };
}

/**
 * Drive FlowProbeExtension through one Q1 recipe. Mirrors
 * `driveRecipe()` from `tests/q1/adapter-emit.test.ts`: session start,
 * context change, before_provider_request (async), optional one tool
 * call + result, session end.
 */
async function driveRecipe(
  recipeName: (typeof Q1_RECIPES)[number],
): Promise<{ jsonlPath: string; sessionId: string; events: Event[] }> {
  const recipePath = resolve(Q1_DIR, `${recipeName}.jsonl`);
  const { recipe } = loadRecipe(recipePath);
  const setup = recipe.steps.find((s) => s.step === "setup");
  if (!setup || setup.step !== "setup") {
    throw new Error(`${recipeName}: no setup step`);
  }
  const sessionId = ulid();
  const ctx = asMockContext(recipe, sessionId);

  const ext = new FlowProbeExtension({
    runsDir: tmpRoot,
    sessionId,
    userInput: "Q1 byte-stable",
  });

  await ext.onSessionStart(ctx);
  await ext.onContextChange!(ctx.messages ?? [], ctx);

  const reqPayload: PiProviderRequestPayload = {
    model: "claude-haiku-4-5",
    messages: (ctx.messages ?? []).map((m) => ({
      role: m.role,
      content: typeof m.content === "string" ? m.content : "",
    })),
    system: ctx.systemPrompt,
    tools: setup.tools.map((t) => ({ name: t.name, description: t.description })),
  };
  await ext.before_provider_request_async!(reqPayload, ctx);

  if (setup.tools.length > 0) {
    const firstTool = setup.tools[0]!;
    const call: PiToolCall = {
      toolCallId: "tc-q1-bytes",
      toolName: firstTool.name,
      input: { label: "SEG-3" },
    };
    await ext.onToolCall_async!(call, ctx);
    const result: PiToolResult = {
      toolCallId: "tc-q1-bytes",
      toolName: firstTool.name,
      content: "NEEDLE: 42",
      latencyMs: 5,
    };
    await ext.onToolResult_async!(result, ctx);
  }

  await ext.onSessionEnd(ctx);

  const jsonlPath = ext.jsonlPath();
  assert.ok(jsonlPath, `no jsonl path produced for ${recipeName}`);
  const content = await readFile(jsonlPath, "utf8");
  const lines = content.split("\n").filter((l) => l.length > 0);
  const events = lines.map((l) => JSON.parse(l) as Event);
  return { jsonlPath, sessionId, events };
}

/**
 * Structural fingerprint: every field that is determined solely by
 * recipe + harness contract, dropping per-run noise (event_id ULIDs,
 * ts_ns, run_started `environment.host_os`, etc.). This is the
 * fingerprint the byte-stable replay contract is defined against.
 */
function fingerprint(events: readonly Event[]): string {
  const lines: string[] = [];
  for (const ev of events) {
    if (ev.type === "run_started") {
      // task_id and user_input.hash both derive from per-run
      // sessionId/ulid so we drop them from the fingerprint.
      lines.push(
        JSON.stringify({
          type: ev.type,
          recipe: ev.payload.recipe,
        }),
      );
    } else if (ev.type === "context_discovered") {
      lines.push(
        JSON.stringify({
          type: ev.type,
          source: ev.payload.source,
          count: ev.payload.count,
          segment_ids: ev.payload.segment_ids,
        }),
      );
    } else if (ev.type === "context_transformed") {
      lines.push(
        JSON.stringify({
          type: ev.type,
          segment_id: ev.payload.segment_id,
          applied_kinds: ev.payload.applied_transforms.map((t) => t.kind),
        }),
      );
    } else if (ev.type === "model_requested") {
      // request_id carries the wall-clock ts suffix
      // (`req-<hex-of-ts-ns>`), so we drop it from the fingerprint.
      lines.push(
        JSON.stringify({
          type: ev.type,
          model_requested: ev.payload.model_requested,
          operation: ev.payload.operation,
          messages_count: ev.payload.messages_count,
          tools_count: ev.payload.tools_count,
          segments: ev.payload.segments,
          included_tokens: ev.payload.included_tokens,
          excluded_tokens: ev.payload.excluded_tokens,
          cacheable_tokens: ev.payload.cacheable_tokens,
          system_prompt_hash: ev.payload.system_prompt_hash,
        }),
      );
    } else if (ev.type === "model_completed") {
      lines.push(
        JSON.stringify({
          type: ev.type,
          request_id: ev.payload.request_id,
          model_actual: ev.payload.model_actual,
          finish_reason: ev.payload.finish_reason,
          usage: ev.payload.usage,
        }),
      );
    } else if (
      ev.type === "tool_planned" ||
      ev.type === "tool_started" ||
      ev.type === "tool_completed"
    ) {
      lines.push(
        JSON.stringify({
          type: ev.type,
          tool_name: (ev.payload as { tool_name?: string }).tool_name ?? null,
          tool_call_id: (ev.payload as { tool_call_id: string }).tool_call_id,
        }),
      );
    } else {
      lines.push(JSON.stringify({ type: ev.type }));
    }
  }
  return createHash("sha256").update(lines.join("\n"), "utf8").digest("hex");
}

function segmentsAllUnchanged(c: ReturnType<typeof compareManifests>): boolean {
  return c.segments.length > 0 && c.segments.every((row) => row.op === "unchanged");
}

function pickFirstSegmentId(m: Manifest): string | null {
  for (const ev of m.events) {
    if (ev.type === "context_discovered" && ev.payload.segment_ids.length > 0) {
      return ev.payload.segment_ids[0]!;
    }
    if (ev.type === "context_transformed") {
      return ev.payload.segment_id;
    }
    if (ev.type === "model_requested" && ev.payload.segments.length > 0) {
      return ev.payload.segments[0]!;
    }
  }
  return null;
}

// --- Test 1: same recipe × 3 runs → fingerprint-equal comparator output ----

for (const name of Q1_RECIPES) {
  test(`replay-byte-stable (q1/${name}): 3 runs of the same recipe share a structural fingerprint`, async () => {
    const runs = await Promise.all([
      driveRecipe(name),
      driveRecipe(name),
      driveRecipe(name),
    ]);

    // Each run produced its own JSONL file under tmpRoot (distinct sessionId
    // via ulid()). Load each via the shared ManifestLoader and validate.
    const loader = new ManifestLoader();
    const manifests: Manifest[] = [];
    for (const r of runs) {
      const m = await loader.loadFromFile(r.jsonlPath);
      const v = validateManifest(asManifest(m.events, m.session_id));
      assert.equal(v.valid, true, `loader output invalid: ${JSON.stringify(v.errors)}`);
      manifests.push(m);
    }

    // Pairwise comparator output must show every segment as unchanged.
    const [a, b, c] = manifests;
    const ab = compareManifests(a, b);
    const ac = compareManifests(a, c);
    const bc = compareManifests(b, c);
    assert.ok(
      segmentsAllUnchanged(ab),
      `${name}: run-A vs run-B should be all-unchanged; rows=${JSON.stringify(ab.segments.map((s) => s.op))}`,
    );
    assert.ok(
      segmentsAllUnchanged(ac),
      `${name}: run-A vs run-C should be all-unchanged; rows=${JSON.stringify(ac.segments.map((s) => s.op))}`,
    );
    assert.ok(
      segmentsAllUnchanged(bc),
      `${name}: run-B vs run-C should be all-unchanged; rows=${JSON.stringify(bc.segments.map((s) => s.op))}`,
    );
    assert.equal(ab.segment_jaccard, 1.0);
    assert.equal(ac.segment_jaccard, 1.0);
    assert.equal(bc.segment_jaccard, 1.0);
    assert.equal(ab.delta_cost_usd, 0);
    assert.equal(ac.delta_cost_usd, 0);
    assert.equal(bc.delta_cost_usd, 0);

    // Structural fingerprint (ULID event_ids and ts_ns stripped) must
    // match across the three runs — that's the byte-stable contract.
    const fps = runs.map((r) => fingerprint(r.events));
    assert.equal(fps[0], fps[1], `${name}: fingerprint run0 != run1`);
    assert.equal(fps[1], fps[2], `${name}: fingerprint run1 != run2`);
  });
}

// --- Test 2: two different recipes → fingerprint differs --------------------

test("replay-byte-stable (q1): context_full vs compaction_on fingerprints differ", async () => {
  const a = await driveRecipe("context_full");
  const b = await driveRecipe("compaction_on");

  const loader = new ManifestLoader();
  const [ma, mb] = await Promise.all([
    loader.loadFromFile(a.jsonlPath),
    loader.loadFromFile(b.jsonlPath),
  ]);

  const fpA = fingerprint(a.events);
  const fpB = fingerprint(b.events);
  assert.notEqual(
    fpA,
    fpB,
    `different recipes should fingerprint differently; A=${fpA}, B=${fpB}`,
  );

  // The signal that drives the fingerprint diff is `included_tokens`
  // on the model_requested event (the adapter's deterministic
  // token-count for the system prompt differs per recipe). Pull that
  // out as a more readable assertion.
  const incA = ma.events.find((e) => e.type === "model_requested")!.payload
    .included_tokens;
  const incB = mb.events.find((e) => e.type === "model_requested")!.payload
    .included_tokens;
  assert.notEqual(
    incA,
    incB,
    `expected included_tokens to differ between recipes; context_full=${incA}, compaction_on=${incB}`,
  );

  // The comparator itself returns `op === "unchanged"` for every row
  // because the four Q1 recipes share segment_ids (`seg-system-prompt`,
  // `seg-user-0000`); the diff lives at the payload-content level. We
  // assert this is the documented behaviour so a future change to
  // segment_ids would surface as a comparator failure.
  const cmp = compareManifests(ma, mb);
  assert.equal(cmp.segment_jaccard, 1.0);
  void cmp;
});

// --- Test 3: round-trip through segment_ops.applyOps is detected ---------

test("replay-byte-stable (q1): applyOps(remove) is detected by comparator", async () => {
  const { jsonlPath } = await driveRecipe("context_full");
  const loader = new ManifestLoader();
  const manifest = await loader.loadFromFile(jsonlPath);
  const firstSeg = pickFirstSegmentId(manifest);
  assert.ok(firstSeg, "could not pick a segment id from the manifest");

  const replay = applyOps(
    manifest,
    {
      remove: new Set([firstSeg]),
      redact: new Set(),
      replace: new Map(),
    },
    "q1-bytes-remove",
  );

  const cmp = compareManifests(manifest, replay);
  const removed = cmp.segments.find((s) => s.segment_id === firstSeg);
  assert.ok(removed, `expected a diff row for removed segment '${firstSeg}'`);
  assert.equal(removed!.op, "removed");
  assert.deepEqual(cmp.removed_segment_ids, [firstSeg]);
  // Sanity: the modified manifest must remain schema-valid.
  const v = validateManifest(replay);
  assert.equal(
    v.valid,
    true,
    `applyOps output should still validate; got ${JSON.stringify(v.errors)}`,
  );
  // session_id is preserved through applyOps.
  assert.equal(replay.session_id, manifest.session_id);
});

test("replay-byte-stable (q1): applyOps(replace) marks segment as op=replaced", async () => {
  const { jsonlPath } = await driveRecipe("context_full");
  const loader = new ManifestLoader();
  const manifest = await loader.loadFromFile(jsonlPath);
  const firstSeg = pickFirstSegmentId(manifest);
  assert.ok(firstSeg, "could not pick a segment id from the manifest");

  const replay = applyOps(
    manifest,
    {
      remove: new Set(),
      redact: new Set(),
      replace: new Map([[firstSeg, "[replaced-content-for-byte-stable-test]"]]),
    },
    "q1-bytes-replace",
  );

  // The applyOps contract: env.counterfactual=true,
  // environment.transformed_segment_ids includes the replaced segment,
  // and a context_transformed event was appended.
  assert.ok(replay.environment, "environment should be present after applyOps");
  assert.equal(replay.environment!["counterfactual"], true);
  const transformedIds = replay.environment!["transformed_segment_ids"];
  assert.ok(
    Array.isArray(transformedIds) && transformedIds.includes(firstSeg),
    `expected ${firstSeg} in transformed_segment_ids; got ${JSON.stringify(transformedIds)}`,
  );
  const transformed = replay.events.filter((e) => e.type === "context_transformed");
  assert.ok(
    transformed.length >= 1,
    `replay should carry a context_transformed event after replace op; got ${transformed.length}`,
  );
  const cmp = compareManifests(manifest, replay);
  const row = cmp.segments.find((s) => s.segment_id === firstSeg);
  assert.ok(row);
  // The comparator walks `transformed_segment_ids` and marks the row
  // as op="replaced" — this is the structural signal a downstream
  // eval-runner keys off to detect a mutation.
  assert.equal(row!.op, "replaced");
});

test("replay-byte-stable (q1): applyOps(no-op) sets counterfactual marker but does not mutate events", async () => {
  const { jsonlPath } = await driveRecipe("no_compression");
  const loader = new ManifestLoader();
  const manifest = await loader.loadFromFile(jsonlPath);

  const replay = applyOps(
    manifest,
    { remove: new Set(), redact: new Set(), replace: new Map() },
    "q1-bytes-noop",
  );

  // Empty applyOps is a counterfactual marker only — events should be
  // preserved verbatim. This is the byte-stability contract for no-op
  // replays.
  assert.equal(replay.events.length, manifest.events.length);
  assert.equal(replay.environment!["counterfactual"], true);
  const cmp = compareManifests(manifest, replay);
  // Every segment row in the no-op replay is "unchanged" — that's the
  // structural contract byte-stable replay relies on.
  assert.ok(segmentsAllUnchanged(cmp));
});

// --- Test 4: ManifestLoader correctly loads adapter-emitted JSONL ----------

for (const name of Q1_RECIPES) {
  test(`replay-byte-stable (q1/${name}): ManifestLoader assembles a schema-valid Manifest`, async () => {
    const { jsonlPath, events } = await driveRecipe(name);
    const loader = new ManifestLoader();
    const m = await loader.loadFromFile(jsonlPath);
    assert.equal(m.schema, "flowprobe.manifest/v1");
    assert.equal(m.events.length, events.length);
    // session_id is derived deterministically from the first event_id by
    // ManifestLoader (it is NOT the adapter's ulid sessionId).
    assert.match(
      m.session_id,
      /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    // The first event's event_id must round-trip through the loader
    // unchanged (the loader preserves event order).
    assert.equal(m.events[0]!.event_id, events[0]!.event_id);
    // The loaded manifest must still validate against flowprobe.schema.json.
    const v = validateManifest(asManifest(m.events, m.session_id));
    assert.equal(
      v.valid,
      true,
      `${name}: loader output should validate; errors=${JSON.stringify(v.errors)}`,
    );
  });
}

// --- expected_answers.json presence check (sanity for the eval tests) ------

test("replay-byte-stable (q1): expected_answers.json is present at the documented path", async () => {
  const raw = await readFile(EXPECTED_ANSWERS_PATH, "utf8");
  const parsed = JSON.parse(raw) as Record<string, unknown>;
  assert.equal(parsed["task_id"], "q1_niah_needle42");
  assert.ok(parsed["expected_answers"], "expected_answers object missing");
});