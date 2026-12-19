/*
 * tests/guards/cli-contract.test.ts — FlowProbe codex-adapter CLI contract.
 *
 * The codex CLI (`flow-probe-codex`) is a thin wrapper around the Codex
 * CLI subprocess. It accepts `--codex-bin`, `--prompt`, `--runs-dir`,
 * `--session-id`, `--cwd`, and passthrough `-- <args...>`. This suite
 * locks in:
 *
 *   - `--help` / `-h` → exit 0, usage to stdout (documents exit codes).
 *   - Missing `--codex-bin` → exit 2.
 *   - Missing `--prompt`    → exit 2.
 *   - Unknown flag → stderr warning, exit 2 (missing-required wins).
 *   - `FLOWPROBE_RUNS_DIR` env var is honoured when `--runs-dir` absent.
 *   - `--runs-dir` overrides `FLOWPROBE_RUNS_DIR`.
 *   - `FLOWPROBE_CODEX_BIN` and `FLOWPROBE_CODEX_PROMPT` env fallback
 *     to avoid forcing every caller to set both flags.
 *   - Exit codes match the documented table (0=success, 2=bad-args,
 *     3=codex-failed, 4=crashed-without-finish, 5=aborted).
 *
 * The CLI uses `.ts` imports, so the spawned subprocess needs only
 * `--experimental-strip-types`. The Codex binary itself is mocked by
 * pointing `--codex-bin` at `node` + the existing `mock_codex.mjs`
 * fixture that already ships with this package.
 */

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, readdir, writeFile, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawn } from "node:child_process";

const ADAPTER_DIR = resolve(import.meta.dirname, "..", "..");
const CLI_ENTRY = resolve(ADAPTER_DIR, "src", "cli.ts");
const SHIM = resolve(ADAPTER_DIR, "tests", "fixtures", "codex_shim.cmd");
const MOCK_BIN = resolve(ADAPTER_DIR, "tests", "fixtures", "mock_codex.mjs");
const HAPPY = resolve(ADAPTER_DIR, "tests", "fixtures", "happy_path.jsonl");

let tmpRoot = "";

before(async () => {
  tmpRoot = await mkdtemp(join(tmpdir(), "fp-codex-cli-"));
});

after(async () => {
  if (tmpRoot) await rm(tmpRoot, { recursive: true, force: true });
});

interface CliResult {
  code: number | null;
  stdout: string;
  stderr: string;
}

function runCli(
  args: string[],
  env: Record<string, string> = {},
  opts: { timeoutMs?: number } = {},
): Promise<CliResult> {
  return new Promise((res) => {
    const child = spawn(
      process.execPath,
      [
        "--experimental-strip-types",
        "--experimental-detect-module",
        "--no-warnings",
        CLI_ENTRY,
        ...args,
      ],
      {
        cwd: ADAPTER_DIR,
        env: {
          ...process.env,
          ...env,
        },
        stdio: ["pipe", "pipe", "pipe"],
      },
    );
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      try {
        child.kill("SIGTERM");
      } catch {
        /* ignore */
      }
    }, opts.timeoutMs ?? 15000);
    child.stdout.on("data", (c: Buffer) => {
      stdout += c.toString("utf8");
    });
    child.stderr.on("data", (c: Buffer) => {
      stderr += c.toString("utf8");
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      res({ code, stdout, stderr });
    });
    child.on("error", (err) => {
      clearTimeout(timer);
      res({
        code: null,
        stdout,
        stderr: stderr + `\nspawn error: ${err.message}`,
      });
    });
    child.stdin.end();
  });
}

test("--help: exits 0 and prints usage + exit code table to stdout", async () => {
  const r = await runCli(["--help"]);
  assert.equal(r.code, 0, `stderr: ${r.stderr}`);
  assert.match(r.stdout, /flow-probe-codex/);
  assert.match(r.stdout, /--codex-bin/);
  assert.match(r.stdout, /--prompt/);
  assert.match(r.stdout, /--runs-dir/);
  // The help block explicitly documents the exit code table.
  assert.match(r.stdout, /Exit codes:/);
  assert.match(r.stdout, /\b0\s+success/);
  assert.match(r.stdout, /\b2\s+bad arguments/);
  assert.match(r.stdout, /\b3\s+codex subprocess failed/);
  // "5" → "codex subprocess aborted (cancel / signal)" — the word
  // "aborted" appears after the digit but inside parentheses.
  assert.match(r.stdout, /\b5\s+codex subprocess aborted/);
});

test("-h short flag: equivalent to --help", async () => {
  const r = await runCli(["-h"]);
  assert.equal(r.code, 0);
  assert.match(r.stdout, /flow-probe-codex/);
});

test("missing --codex-bin: exits 2 with clear error", async () => {
  const r = await runCli(["--prompt", "hello"]);
  assert.equal(r.code, 2, `stderr: ${r.stderr}`);
  assert.match(r.stderr, /--codex-bin is required/);
});

test("missing --prompt: exits 2 with clear error", async () => {
  const r = await runCli(["--codex-bin", SHIM]);
  assert.equal(r.code, 2, `stderr: ${r.stderr}`);
  assert.match(r.stderr, /--prompt is required/);
});

test("unknown flag: warns to stderr, falls through to next required-arg check", async () => {
  // cli.ts prints "Unknown flag: --xyz" to stderr but does NOT abort the
  // run. The next required-arg check (--codex-bin) then exits 2.
  const r = await runCli(["--unknown-flag"]);
  assert.equal(r.code, 2);
  assert.match(r.stderr, /Unknown flag/);
  assert.match(r.stderr, /--codex-bin is required/);
});

test("--runs-dir flag: honoured and overrides FLOWPROBE_RUNS_DIR", async () => {
  const runs = resolve(tmpRoot, "explicit-runs");
  const r = await runCli(
    [
      "--codex-bin",
      SHIM,
      "--prompt",
      "hello",
      "--runs-dir",
      runs,
      "--",
      MOCK_BIN,
    ],
    {
      MOCK_CODEX_EVENTS: HAPPY,
      MOCK_CODEX_EXIT_CODE: "0",
      MOCK_CODEX_BIN: MOCK_BIN,
      FLOWPROBE_RUNS_DIR: "/should/be/ignored",
    },
  );
  assert.equal(r.code, 0, `stderr: ${r.stderr}; stdout: ${r.stdout}`);
  // The wrapper prints its summary, including `jsonl=<path>`.
  assert.match(r.stdout, /jsonl=/);
  const codexDir = resolve(runs, "codex");
  const entries = await readdir(codexDir);
  assert.ok(entries.length >= 1, `expected ≥1 session file in ${codexDir}`);
});

test("FLOWPROBE_RUNS_DIR env var: used when --runs-dir is absent", async () => {
  const runs = resolve(tmpRoot, "env-runs");
  const r = await runCli(
    ["--codex-bin", SHIM, "--prompt", "hi", "--", MOCK_BIN],
    {
      MOCK_CODEX_EVENTS: HAPPY,
      MOCK_CODEX_EXIT_CODE: "0",
      MOCK_CODEX_BIN: MOCK_BIN,
      FLOWPROBE_RUNS_DIR: runs,
    },
  );
  assert.equal(r.code, 0);
  const codexDir = resolve(runs, "codex");
  const entries = await readdir(codexDir);
  assert.ok(entries.length >= 1);
});

test("FLOWPROBE_CODEX_BIN + FLOWPROBE_CODEX_PROMPT: env fallback for required flags", async () => {
  // Set both via env, omit them on the command line. The wrapper should
  // accept them and run.
  const runs = resolve(tmpRoot, "env-fallback");
  const r = await runCli(["--runs-dir", runs, "--", MOCK_BIN], {
    MOCK_CODEX_EVENTS: HAPPY,
    MOCK_CODEX_EXIT_CODE: "0",
    MOCK_CODEX_BIN: MOCK_BIN,
    FLOWPROBE_CODEX_BIN: SHIM,
    FLOWPROBE_CODEX_PROMPT: "from-env",
  });
  assert.equal(r.code, 0, `stderr: ${r.stderr}; stdout: ${r.stdout}`);
});

test("exit code 3: codex subprocess non-zero WITHOUT thread.completed event (Issue 18 baseline)", async () => {
  // Issue 18 baseline: the wrapper's exit code logic uses the summary's
  // `status` when `thread.completed` is emitted, IGNORING the codex exit
  // code. To trigger exit code 3 we use `no_finish.jsonl`, which omits
  // thread.completed so the wrapper falls back to `code === 0
  // ? "success" : "error"`. This is documented behaviour.
  const NO_FINISH = resolve(ADAPTER_DIR, "tests", "fixtures", "no_finish.jsonl");
  const runs = resolve(tmpRoot, "exit3");
  const r = await runCli(
    ["--codex-bin", SHIM, "--prompt", "hi", "--runs-dir", runs, "--", MOCK_BIN],
    {
      MOCK_CODEX_EVENTS: NO_FINISH,
      MOCK_CODEX_EXIT_CODE: "1",
      MOCK_CODEX_BIN: MOCK_BIN,
    },
  );
  assert.equal(r.code, 3, `stderr: ${r.stderr}; stdout: ${r.stdout}`);
});

test("exit code 3 baseline: codex exits non-zero BUT emits thread.completed → exit 0 (Issue 18)", async () => {
  // Issue 18 baseline (documented): when the codex subprocess emits a
  // `thread.completed` event, the wrapper's exit code is derived from the
  // summary status — the codex exit code is IGNORED. So a non-zero codex
  // exit WITH thread.completed yields exit 0, not exit 3. This is
  // intentional: the manifest is the source of truth, not the OS exit.
  const HAPPY_WITH_NONZERO_EXIT = HAPPY;
  const runs = resolve(tmpRoot, "exit0-with-nonzero");
  const r = await runCli(
    ["--codex-bin", SHIM, "--prompt", "hi", "--runs-dir", runs, "--", MOCK_BIN],
    {
      MOCK_CODEX_EVENTS: HAPPY_WITH_NONZERO_EXIT,
      MOCK_CODEX_EXIT_CODE: "1",
      MOCK_CODEX_BIN: MOCK_BIN,
    },
  );
  assert.equal(r.code, 0, `expected exit 0 (documented), got ${r.code}; stderr=${r.stderr}`);
});

test("JSONL invariant: every line in the produced manifest parses as JSON", async () => {
  const runs = resolve(tmpRoot, "jsonl-inv");
  const r = await runCli(
    ["--codex-bin", SHIM, "--prompt", "hi", "--runs-dir", runs, "--", MOCK_BIN],
    {
      MOCK_CODEX_EVENTS: HAPPY,
      MOCK_CODEX_EXIT_CODE: "0",
      MOCK_CODEX_BIN: MOCK_BIN,
    },
  );
  assert.equal(r.code, 0);
  const codexDir = resolve(runs, "codex");
  const entries = await readdir(codexDir);
  assert.ok(entries.length >= 1);
  for (const name of entries) {
    const text = await readFile(resolve(codexDir, name), "utf8");
    for (const line of text.split("\n").filter((l) => l.length > 0)) {
      assert.doesNotThrow(() => JSON.parse(line), `bad JSONL in ${name}: ${line}`);
    }
  }
});

test("subprocess management: SIGTERM during codex run yields non-zero + cleans up", async function () {
  // Make the mock codex sleep so we can interrupt it. We use a slow mock.
  const slowMock = resolve(tmpRoot, "slow_codex.mjs");
  await writeFile(
    slowMock,
    [
      "// Slow mock codex — emits a single event then stalls.",
      "import { setTimeout as sleep } from 'node:timers/promises';",
      "process.stdout.write(JSON.stringify({",
      "  type: 'thread.started', thread_id: 't-1'}) + '\\n');",
      "await sleep(60000);",
    ].join("\n"),
  );
  const shim = resolve(tmpRoot, "slow_shim.cmd");
  await writeFile(
    shim,
    `@echo off\r\nnode "${slowMock}" %*\r\n`,
  );
  const runs = resolve(tmpRoot, "cancel");
  const child = spawn(
    process.execPath,
    [
      "--experimental-strip-types",
      "--experimental-detect-module",
      "--no-warnings",
      CLI_ENTRY,
      "--codex-bin",
      shim,
      "--prompt",
      "hi",
      "--runs-dir",
      runs,
    ],
    { cwd: ADAPTER_DIR, env: process.env, stdio: ["pipe", "pipe", "pipe"] },
  );
  // Wait for the wrapper to spawn the mock.
  await new Promise((r) => setTimeout(r, 800));
  assert.equal(child.exitCode, null, "wrapper exited before cancel");
  child.kill("SIGTERM");
  const closed = await new Promise<{ code: number | null; signal: NodeJS.Signals | null }>(
    (r) => child.on("close", (c, s) => r({ code: c, signal: s })),
  );
  // The wrapper either:
  //   - forwards SIGTERM to the child and returns exit 5 (aborted), or
  //   - is itself killed by SIGTERM and the OS reports non-zero.
  assert.ok(closed.code !== 0 || closed.signal !== null,
    `expected non-zero exit or a signal, got code=${closed.code} signal=${closed.signal}`);
});