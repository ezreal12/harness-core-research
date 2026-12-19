/*
 * tests/wrapper.test.ts — end-to-end Codex subprocess harness.
 *
 * Spawns the mock Codex binary in `tests/fixtures/mock_codex.mjs`, which
 * replays canned JSONL events to stdout. We then assert the wrapper
 * produces a correctly-shaped JSONL run manifest.
 *
 * The wrapper spawns `<codexBin> exec --json --prompt <text> <extras>`.
 * For the mock we point `codexBin` at `process.execPath` (Node) and put
 * the mock script path as the first extra arg; Node treats it as the
 * script to execute and forwards the remaining argv to it.
 */

import { test, after, before } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { CodexWrapper } from "../src/wrapper.ts";

const FIXTURES_DIR = join(
  "<REPO_ROOT>\\projects\\01-flow-optimization\\prototype\\flow-probe\\codex-adapter\\tests\\fixtures",
);
const SHIM = join(FIXTURES_DIR, "codex_shim.cmd");
const MOCK_BIN = join(FIXTURES_DIR, "mock_codex.mjs");
const HAPPY = join(FIXTURES_DIR, "happy_path.jsonl");
const MINIMAL = join(FIXTURES_DIR, "minimal.jsonl");

let tmpRoot = "";

before(async () => {
  tmpRoot = await mkdtemp(join(tmpdir(), "fp-codex-"));
});

after(async () => {
  if (tmpRoot) await rm(tmpRoot, { recursive: true, force: true });
});

function runWrapper(
  eventsFile: string,
  options: { exitCode?: number; sessionId?: string; delayMs?: number } = {},
): Promise<Awaited<ReturnType<CodexWrapper["run"]>>> {
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    MOCK_CODEX_EVENTS: eventsFile,
    MOCK_CODEX_EXIT_CODE: String(options.exitCode ?? 0),
    MOCK_CODEX_BIN: MOCK_BIN,
  };
  if (options.delayMs !== undefined) {
    env["MOCK_CODEX_DELAY_MS"] = String(options.delayMs);
  }
  const wrapper = new CodexWrapper(SHIM, {
    runsDir: tmpRoot,
    sessionId: options.sessionId ?? "sess-wrapper",
    prompt: "test prompt",
    extraArgs: [],
    env,
  });
  return wrapper.run();
}

async function readJsonl(p: string): Promise<unknown[]> {
  const raw = await readFile(p, "utf8");
  return raw
    .split("\n")
    .filter((l) => l.trim().length > 0)
    .map((l) => JSON.parse(l));
}

test("wrapper: happy-path spawns mock and writes JSONL with 14-event types", async () => {
  const summary = await runWrapper(HAPPY, { sessionId: "sess-happy" });

  assert.equal(summary.status, "success");
  assert.equal(summary.exitCode, 0);
  assert.equal(summary.signal, null);
  assert.ok(summary.eventCount > 0);
  assert.match(summary.jsonlPath, /codex[\\/]sess-happy\.jsonl$/);

  const jsonl = (await readJsonl(summary.jsonlPath)) as Array<{
    type: string;
    payload?: Record<string, unknown>;
  }>;
  const types = jsonl.map((e) => e.type);
  assert.ok(types.includes("run_started"));
  assert.ok(types.includes("model_requested"));
  assert.ok(types.includes("model_completed"));
  assert.ok(types.includes("tool_planned"));
  assert.ok(types.includes("tool_completed"));
  assert.equal(types[types.length - 1], "run_finished");
});

test("wrapper: minimal event sequence still produces run_started + run_finished", async () => {
  const summary = await runWrapper(MINIMAL, { sessionId: "sess-min" });
  assert.equal(summary.status, "success");
  const jsonl = (await readJsonl(summary.jsonlPath)) as Array<{
    type: string;
  }>;
  assert.equal(jsonl[0]!.type, "run_started");
  assert.equal(jsonl[jsonl.length - 1]!.type, "run_finished");
});

test("wrapper: thread.completed with status=success → final status=success (authoritative)", async () => {
  // Even when the wrapper's process exits non-zero, if Codex emitted a
  // thread.completed with status=success, the wrapper reports success.
  // The exit code is captured in the summary but does not override the
  // authoritative harness-level status.
  const summary = await runWrapper(HAPPY, {
    sessionId: "sess-success-override",
    exitCode: 7,
  });
  assert.equal(summary.status, "success");
  assert.equal(summary.exitCode, 7);
});

test("wrapper: missing thread.completed + non-zero exit → synthesized status=error", async () => {
  // When Codex exits without emitting thread.completed, the wrapper
  // synthesizes a run_finished event from the exit code. Non-zero → error.
  const NO_FINISH = join(FIXTURES_DIR, "no_finish.jsonl");
  const summary = await runWrapper(NO_FINISH, {
    sessionId: "sess-fail",
    exitCode: 3,
  });
  assert.equal(summary.status, "error");
  assert.equal(summary.exitCode, 3);
  assert.match(summary.finished.exit_reason, /^codex\.exit\./);
});

test("wrapper: cancel() sends SIGTERM and produces aborted summary", async () => {
  const wrapper = new CodexWrapper(SHIM, {
    runsDir: tmpRoot,
    sessionId: "sess-cancel",
    prompt: "test prompt",
    extraArgs: [],
    env: {
      ...process.env,
      MOCK_CODEX_EVENTS: HAPPY,
      MOCK_CODEX_DELAY_MS: "500",
      MOCK_CODEX_BIN: MOCK_BIN,
    },
  });
  const pending = wrapper.run();
  await new Promise((r) => setTimeout(r, 50));
  await wrapper.cancel();
  const summary = await pending;
  assert.equal(summary.status, "aborted");
});

test("wrapper: invalid JSON lines on Codex stdout are dropped, not fatal", async () => {
  const junkFile = join(tmpRoot, "junk.jsonl");
  await writeFile(
    junkFile,
    [
      JSON.stringify({ type: "thread.started", thread_id: "th-1" }),
      "this is not json",
      JSON.stringify({ type: "turn.started", turn_id: "t-1" }),
      JSON.stringify({ type: "turn.completed", turn_id: "t-1" }),
      JSON.stringify({
        type: "thread.completed",
        thread_id: "th-1",
        status: "success",
      }),
    ].join("\n"),
    "utf8",
  );
  const summary = await runWrapper(junkFile, { sessionId: "sess-junk" });
  assert.equal(summary.status, "success");
  const jsonl = (await readJsonl(summary.jsonlPath)) as Array<{
    type: string;
  }>;
  assert.equal(jsonl[0]!.type, "run_started");
  assert.equal(jsonl[jsonl.length - 1]!.type, "run_finished");
});

test("wrapper: JSONL file is created at <runsDir>/codex/<sessionId>.jsonl", async () => {
  const summary = await runWrapper(MINIMAL, { sessionId: "sess-path-check" });
  const statInfo = await stat(summary.jsonlPath);
  assert.ok(statInfo.isFile());
  assert.ok(summary.jsonlPath.endsWith(join("codex", "sess-path-check.jsonl")));
});

test("wrapper: summary.total_cost_usd reflects thread.completed when present", async () => {
  const summary = await runWrapper(HAPPY, { sessionId: "sess-cost" });
  assert.equal(summary.finished.total_cost_usd, 0.00012);
});
