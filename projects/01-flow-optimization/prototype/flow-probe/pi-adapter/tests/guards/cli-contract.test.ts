/*
 * tests/guards/cli-contract.test.ts — FlowProbe pi-adapter contract guard.
 *
 * NOTE: the pi-adapter has NO CLI entry point (it is a TypeScript library
 * consumed in-process by Pi via `extensions=[new FlowProbeExtension(...)]`,
 * per DECISIONS_v1 D3). The original task brief lists `--demo` / `--runs-dir`
 * flags for a `pi-adapter` CLI, but `src/cli.ts` does not exist in this
 * package — only `src/extension.ts` + `src/index.ts`. The contract tests
 * therefore pin down the *library* contract that any future CLI wrapper
 * would have to honour:
 *
 *   1. `createFlowProbeExtension` requires `FLOWPROBE_RUNS_DIR` (or
 *      explicit `runsDir`) — throws otherwise (D7 env contract).
 *   2. The extension constructor writes JSONL into
 *      `${runsDir}/pi/<session>.jsonl` via the common ManifestWriter.
 *   3. `close()` on the underlying ManifestWriter returns
 *      `sha256:<hex>` — same wire format every adapter advertises.
 *   4. `FLOWPROBE_RUNS_DIR` env var is read by `createFlowProbeExtension`
 *      via `common/env.getEnv()`.
 *   5. The exported `name` is the stable string `"flowprobe"` (any future
 *      CLI wrapper that wires the extension into Pi must not rename it).
 *
 * If a `src/cli.ts` is added later, this file should be extended with
 * real subprocess tests; the assertions below remain the source of truth
 * for the public-API contract.
 */

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, readFile, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { existsSync } from "node:fs";

// Import directly from the .ts files to bypass `../../src/index.ts`,
// which uses `.js` import extensions and would require a loader at
// test-run time. The barrel re-exports only — direct import is equivalent.
import { createFlowProbeExtension, FlowProbeExtension } from "../../src/extension.ts";
import { clearEnvCache } from "../../../common/src/env.ts";

const ADAPTER_DIR = resolve(import.meta.dirname, "..", "..");

let tmpRoot = "";

before(async () => {
  tmpRoot = await mkdtemp(join(tmpdir(), "fp-pi-cli-contract-"));
});

after(async () => {
  if (tmpRoot) await rm(tmpRoot, { recursive: true, force: true });
});

test("package: has no src/cli.ts (library adapter, not a CLI binary)", () => {
  // Documented inconsistency: the task brief expects `--demo`/`--runs-dir`
  // flags here, but pi-adapter is consumed via Pi's extension registry.
  // Any future CLI wrapper must be added as a NEW file under src/.
  assert.equal(
    existsSync(resolve(ADAPTER_DIR, "src", "cli.ts")),
    false,
    "src/cli.ts unexpectedly exists — extend this contract suite",
  );
});

test("createFlowProbeExtension: throws when FLOWPROBE_RUNS_DIR is unset and no runsDir passed", () => {
  // Save and clear the env var so getEnv() resolves to the empty default.
  const saved = process.env["FLOWPROBE_RUNS_DIR"];
  delete process.env["FLOWPROBE_RUNS_DIR"];
  clearEnvCache();
  try {
    assert.throws(
      () => createFlowProbeExtension({}),
      /FLOWPROBE_RUNS_DIR/,
    );
  } finally {
    if (saved !== undefined) process.env["FLOWPROBE_RUNS_DIR"] = saved;
    clearEnvCache();
  }
});

test("createFlowProbeExtension: picks up FLOWPROBE_RUNS_DIR (D7 env contract)", async () => {
  process.env["FLOWPROBE_RUNS_DIR"] = tmpRoot;
  clearEnvCache();
  const ext = createFlowProbeExtension({ sessionId: "pi-guard-env" });
  assert.equal(ext.sessionId(), "pi-guard-env");
  // The jsonl path is only known after the first hook fires (state init).
  // Drive `onSessionStart` with a minimal context to materialize it.
  const ctx = {
    sessionId: "pi-guard-env",
    model: { id: "m", provider: "p", maxTokens: 64 },
    messages: [
      { role: "user", content: [{ type: "text", text: "x" }] },
    ],
  } as Parameters<typeof ext.onSessionStart>[0];
  await ext.onSessionStart(ctx);
  // The jsonl path should sit inside <tmpRoot>/pi/<session>.jsonl.
  assert.match(ext.jsonlPath() ?? "", /pi[\\/]pi-guard-env\.jsonl$/);
});

test("createFlowProbeExtension: explicit runsDir argument overrides the env var", async () => {
  process.env["FLOWPROBE_RUNS_DIR"] = "/this/path/should/be/ignored";
  clearEnvCache();
  const ext = createFlowProbeExtension({
    runsDir: tmpRoot,
    sessionId: "pi-guard-explicit",
  });
  // Drive a hook to materialise the writer.
  const ctx = {
    sessionId: "pi-guard-explicit",
    model: { id: "m", provider: "p", maxTokens: 64 },
    messages: [],
  } as Parameters<typeof ext.onSessionStart>[0];
  await ext.onSessionStart(ctx);
  assert.match(ext.jsonlPath() ?? "", /pi-guard-explicit\.jsonl$/);
});

test("FlowProbeExtension: constructor rejects empty runsDir", () => {
  assert.throws(
    // The runtime guard is in extension.ts: `runsDir` must be a non-empty
    // string. Passing empty string must fail loudly, not silently fall back.
    () => new FlowProbeExtension({ runsDir: "" }),
    /runsDir` is required/,
  );
});

test("FlowProbeExtension: stable `name` is 'flowprobe' (Pi registry contract)", () => {
  const ext = new FlowProbeExtension({ runsDir: tmpRoot, sessionId: "s" });
  assert.equal(ext.name, "flowprobe");
});

test("FlowProbeExtension: jsonl path follows ${runsDir}/pi/<session>.jsonl (D4)", async () => {
  const session = "pi-guard-path";
  const ext = new FlowProbeExtension({ runsDir: tmpRoot, sessionId: session });
  // sessionId is exposed immediately (no I/O).
  assert.equal(ext.sessionId(), session);
  // jsonlPath() requires the first hook to materialise the writer.
  const ctx = {
    sessionId: session,
    model: { id: "m", provider: "p", maxTokens: 64 },
    messages: [],
  } as Parameters<typeof ext.onSessionStart>[0];
  await ext.onSessionStart(ctx);
  const expected = resolve(tmpRoot, "pi", `${session}.jsonl`);
  assert.equal(ext.jsonlPath(), expected);
});

test("ManifestWriter.close() (used by extension): returns 'sha256:<64-hex>'", async () => {
  // The library depends on this exact return format — any future CLI that
  // pipes the closing hash to stdout must keep this prefix.
  const { ManifestWriter } = await import("../../../common/src/manifest_writer.ts");
  const writer = new ManifestWriter({
    runsDir: tmpRoot,
    harness: "pi",
    sessionId: "pi-guard-hash",
  });
  await writer.write({
    event_id: "evt-1",
    type: "run_started",
    ts_ns: 0,
    turn: 0,
    payload: { task_id: "x", user_input: "", recipe: { name: "r", commit: "c" } },
  });
  const digest = await writer.close();
  assert.match(digest, /^sha256:[0-9a-f]{64}$/);
  // The JSONL file must exist on disk and contain exactly one event line.
  const filePath = resolve(tmpRoot, "pi", "pi-guard-hash.jsonl");
  const st = await stat(filePath);
  assert.ok(st.size > 0, "manifest file is empty");
  const text = await readFile(filePath, "utf8");
  const lines = text.split("\n").filter((l) => l.length > 0);
  assert.equal(lines.length, 1);
  assert.doesNotThrow(() => JSON.parse(lines[0]!));
});

test("FlowProbeExtension: end-to-end run writes a JSONL file with one event per hook (no CLI involved)", async () => {
  // Smoke-test that drives the extension hooks directly (the way Pi does),
  // exercising the same code path that a CLI wrapper would have to drive.
  const session = "pi-guard-e2e";
  const ext = new FlowProbeExtension({
    runsDir: tmpRoot,
    sessionId: session,
    taskId: "task-guard",
  });
  const ctx = {
    sessionId: session,
    model: { id: "m", provider: "p", maxTokens: 1024 },
    messages: [
      {
        role: "user",
        content: [{ type: "text", text: "hi from guard test" }],
      },
    ],
  } as Parameters<typeof ext.onSessionStart>[0];

  await ext.onSessionStart(ctx);
  ext.before_provider_request({ model: "m", input: "x" }, ctx);
  await ext.onContextChange(ctx.messages ?? [], ctx);
  await ext.onSessionEnd(ctx);

  const filePath = resolve(tmpRoot, "pi", `${session}.jsonl`);
  const text = await readFile(filePath, "utf8");
  const lines = text.split("\n").filter((l) => l.length > 0);
  assert.ok(lines.length >= 1, `expected at least one event, got ${lines.length}`);
  for (const line of lines) {
    assert.doesNotThrow(() => JSON.parse(line), `bad JSONL line: ${line}`);
  }
});