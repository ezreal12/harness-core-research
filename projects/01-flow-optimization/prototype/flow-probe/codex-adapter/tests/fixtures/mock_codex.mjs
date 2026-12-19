#!/usr/bin/env node
/*
 * fixtures/mock_codex.mjs — minimal stand-in for `codex exec --json`.
 *
 * The real Codex CLI writes one JSON object per line to stdout. This mock
 * reads canned events from the file path passed via `MOCK_CODEX_EVENTS`
 * (newline-delimited JSON), writes them to stdout one per line, optionally
 * exits with the code in `MOCK_CODEX_EXIT_CODE` (default 0), and writes the
 * contents of `MOCK_CODEX_STDERR` (if any) to stderr.
 *
 * It accepts (and ignores) the Codex CLI argv shape: `exec --json --prompt
 * <text> <extras...>` so the wrapper can spawn it the same way it would
 * spawn the real binary.
 *
 * Intended for `CodexWrapper` integration tests only — keeps the test
 * hermetic by avoiding the need for a real Codex install or network.
 *
 * This file is plain JavaScript (no TS) so it can be invoked directly by
 * `node` without `--experimental-strip-types`. The shim `codex_shim.cmd`
 * spawns it.
 */

import { readFileSync } from "node:fs";

const eventsPath = process.env["MOCK_CODEX_EVENTS"];
const exitCode = Number.parseInt(
  process.env["MOCK_CODEX_EXIT_CODE"] ?? "0",
  10,
);
const stderrText = process.env["MOCK_CODEX_STDERR"] ?? "";
const delayMs = Number.parseInt(process.env["MOCK_CODEX_DELAY_MS"] ?? "0", 10);

const argv = process.argv.slice(2);
if (argv[0] !== "exec") {
  process.stderr.write(
    "mock_codex: expected first argv to be 'exec', got " +
      JSON.stringify(argv[0]) +
      "\n",
  );
  process.exit(2);
}
if (argv[1] !== "--json") {
  process.stderr.write("mock_codex: expected '--json' as second argv\n");
  process.exit(2);
}

if (!eventsPath) {
  process.stderr.write("mock_codex: MOCK_CODEX_EVENTS is not set\n");
  process.exit(2);
}

const raw = readFileSync(eventsPath, "utf8");
const lines = raw.split("\n").filter((l) => l.trim().length > 0);

function sleep(ms) {
  if (ms <= 0) return Promise.resolve();
  return new Promise((r) => setTimeout(r, ms));
}

await sleep(delayMs);

for (const line of lines) {
  process.stdout.write(line + "\n");
}

if (stderrText.length > 0) {
  process.stderr.write(stderrText + "\n");
}

process.exit(Number.isFinite(exitCode) ? exitCode : 0);
