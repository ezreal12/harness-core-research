#!/usr/bin/env node
/*
 * run-smoke.mjs — CLI smoke runner.
 *
 * Spawns the integration smoke test, waits for it to finish, then prints
 * a human-readable summary based on the most-recent smoke-report.json
 * the test wrote. Exits 0 on success, 1 on failure.
 *
 * Usage:
 *   node scripts/run-smoke.mjs [--verbose]
 *
 * Optional flags:
 *   --verbose   Set FLOWPROBE_INTEGRATION_VERBOSE=1 for the spawned test.
 *
 * Exit codes:
 *   0  smoke test passed (every check in smoke-report.json is green)
 *   1  smoke test reported one or more failures
 *   2  smoke test crashed before writing the report
 */

import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { access, constants, readFile } from "node:fs/promises";

const here = dirname(fileURLToPath(import.meta.url));
const integrationRoot = resolve(here, "..");

const args = process.argv.slice(2);
const verbose =
  args.includes("--verbose") || args.includes("-v") ||
  process.env.FLOWPROBE_INTEGRATION_VERBOSE === "1" ||
  process.env.FLOWPROBE_INTEGRATION_VERBOSE === "true";

function printHeader(text) {
  process.stdout.write(`\n=== ${text} ===\n`);
}

function printOk(text) {
  process.stdout.write(`  \u2713 ${text}\n`);
}

function printFail(text) {
  process.stdout.write(`  \u2717 ${text}\n`);
}

async function exists(path) {
  try {
    await access(path, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

async function findLatestReport() {
  const base = process.env.TMP || process.env.TEMP || "/tmp";
  let best = null;
  try {
    const { readdir, stat } = await import("node:fs/promises");
    const entries = await readdir(base);
    for (const e of entries) {
      if (!e.startsWith("fp-int-")) continue;
      const candidate = resolve(base, e, "smoke-report.json");
      try {
        const s = await stat(candidate);
        if (!best || s.mtimeMs > best.mtime) best = { path: candidate, mtime: s.mtimeMs };
      } catch {
        /* not a report dir */
      }
    }
  } catch {
    /* tmp dir unreadable */
  }
  return best?.path ?? null;
}

async function loadReport(path) {
  const raw = await readFile(path, "utf8");
  return JSON.parse(raw);
}

async function main() {
  printHeader("FlowProbe integration smoke");

  const nodeArgs = [
    "--import",
    "./scripts/register_loader.mjs",
    "--experimental-strip-types",
    "--test",
    "tests/smoke.test.ts",
  ];
  if (verbose) {
    nodeArgs.push("--test-reporter=spec");
  }

  process.stdout.write(
    `[runner] cwd: ${integrationRoot}\n` +
      `[runner] cmd: node ${nodeArgs.join(" ")}\n` +
      `[runner] verbose: ${verbose ? "on" : "off"}\n`,
  );

  const env = { ...process.env };
  if (verbose) env.FLOWPROBE_INTEGRATION_VERBOSE = "1";

  const exitCode = await new Promise((resolveDone) => {
    const child = spawn(process.execPath, nodeArgs, {
      cwd: integrationRoot,
      env,
      stdio: ["ignore", "pipe", "pipe"],
    });
    const stderrChunks = [];
    child.stdout.on("data", (chunk) => {
      if (verbose) process.stdout.write(chunk);
    });
    child.stderr.on("data", (chunk) => {
      stderrChunks.push(chunk);
      if (verbose) process.stderr.write(chunk);
    });
    child.once("error", (err) => {
      process.stderr.write(`[runner] spawn error: ${err.message}\n`);
      resolveDone(2);
    });
    child.once("exit", (code) => {
      if (!verbose) {
        const tail = Buffer.concat(stderrChunks).toString("utf8").split("\n").slice(-25).join("\n");
        if (tail.trim().length > 0) process.stderr.write(`[runner] --- test stderr tail ---\n${tail}\n`);
      }
      resolveDone(code ?? 0);
    });
  });

  printHeader("Result");

  const reportPath = await findLatestReport();
  if (!reportPath) {
    process.stderr.write(
      `[runner] smoke test exited with code ${exitCode} but no smoke-report.json was found\n` +
        `         (test process may have crashed before reaching the report step)\n`,
    );
    process.exit(2);
  }

  let report;
  try {
    report = await loadReport(reportPath);
  } catch (err) {
    process.stderr.write(`[runner] failed to read smoke report at ${reportPath}: ${err.message}\n`);
    process.exit(2);
  }

  process.stdout.write(`[runner] report: ${reportPath}\n`);
  process.stdout.write(
    `[runner] pass:   ${report.pass ? "PASS" : "FAIL"} ` +
      `(duration=${report.durationMs} ms, checks=${report.checks.length})\n`,
  );

  for (const check of report.checks) {
    const line = `${check.name}: ${check.detail}`;
    if (check.passed) printOk(line);
    else printFail(line);
  }

  if (report.artifacts && report.artifacts.adapterJsonl) {
    printHeader("Artifacts");
    process.stdout.write(`  adapter JSONL : ${report.artifacts.adapterJsonl}\n`);
    if (report.artifacts.replayJsonl) {
      process.stdout.write(`  replay JSONL  : ${report.artifacts.replayJsonl}\n`);
    }
  }

  printHeader("Summary");
  const passed = report.checks.filter((c) => c.passed).length;
  const failed = report.checks.filter((c) => !c.passed).length;
  process.stdout.write(
    `  total checks : ${report.checks.length}\n` +
    `  passed       : ${passed}\n` +
    `  failed       : ${failed}\n`,
  );

  process.stdout.write(
    `\nFlowProbe smoke ${report.pass ? "PASSED" : "FAILED"} (test exit=${exitCode}, report pass=${report.pass})\n`,
  );
  process.exit(report.pass && exitCode === 0 ? 0 : 1);
}

main().catch((err) => {
  process.stderr.write(`[runner] fatal: ${err && err.stack ? err.stack : String(err)}\n`);
  process.exit(2);
});