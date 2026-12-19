#!/usr/bin/env node
/*
 * cli.ts — entry point for the FlowProbe Codex adapter CLI.
 *
 * Usage:
 *   flow-probe-codex --codex-bin codex --prompt "fix the bug in foo.py" --runs-dir ./runs
 *   flow-probe-codex --codex-bin /usr/local/bin/codex --session-id rw1-task42 --prompt "..." --runs-dir ./runs
 *
 * Exit codes:
 *   0  Codex exited cleanly and the JSONL was written.
 *   2  Bad CLI arguments.
 *   3  Codex subprocess failed (non-zero exit).
 *   4  Codex subprocess crashed without emitting thread.completed.
 *   5  Codex subprocess was aborted (cancel / signal).
 */

import { argv, exit, stderr, stdout } from "node:process";
import { randomUUID } from "node:crypto";

import { CodexWrapper } from "./wrapper.ts";
import type { CodexWrapperOptions, CodexWrapperSummary } from "./wrapper.ts";

interface CliArgs {
  codexBin?: string;
  prompt?: string;
  runsDir?: string;
  sessionId?: string;
  cwd?: string;
  help?: boolean;
  extraArgs: string[];
}

function printHelp(): void {
  stdout.write(
    [
      "flow-probe-codex — Codex CLI subprocess wrapper for FlowProbe",
      "",
      "Usage: flow-probe-codex [flags]",
      "",
      "Required:",
      "  --codex-bin <path>        path to the Codex CLI binary (or `codex` on $PATH)",
      "  --prompt <text>           prompt to forward to Codex",
      "  --runs-dir <dir>          directory to write the JSONL run manifest into",
      "",
      "Optional:",
      "  --session-id <id>         session id (default: random UUID)",
      "  --cwd <dir>               Codex working directory (default: cwd)",
      "  -- <args...>              extra args forwarded to Codex (after `--json --prompt`)",
      "  -h, --help                show this help and exit",
      "",
      "Exit codes:",
      "  0  success",
      "  2  bad arguments",
      "  3  codex subprocess failed",
      "  4  codex subprocess crashed without a thread.completed event",
      "  5  codex subprocess aborted (cancel / signal)",
      "",
    ].join("\n"),
  );
}

function parseArgs(argv: readonly string[]): CliArgs {
  const out: CliArgs = { extraArgs: [] };
  let passThrough = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === undefined) continue;
    if (passThrough) {
      out.extraArgs.push(arg);
      continue;
    }
    const eq = arg.indexOf("=");
    const head = eq >= 0 ? arg.slice(0, eq) : arg;
    const tail = eq >= 0 ? arg.slice(eq + 1) : argv[i + 1];
    switch (head) {
      case "-h":
      case "--help":
        out.help = true;
        break;
      case "--codex-bin":
        out.codexBin = String(tail);
        if (eq < 0) i++;
        break;
      case "--prompt":
        out.prompt = String(tail);
        if (eq < 0) i++;
        break;
      case "--runs-dir":
        out.runsDir = String(tail);
        if (eq < 0) i++;
        break;
      case "--session-id":
        out.sessionId = String(tail);
        if (eq < 0) i++;
        break;
      case "--cwd":
        out.cwd = String(tail);
        if (eq < 0) i++;
        break;
      case "--":
        passThrough = true;
        break;
      default:
        if (head.startsWith("--")) {
          stderr.write(`Unknown flag: ${head}\n`);
        }
    }
  }
  return out;
}

function missingRequired(name: string): never {
  stderr.write(`Error: --${name} is required\n`);
  exit(2);
  throw new Error("unreachable");
}

async function main(): Promise<void> {
  const args = parseArgs(argv.slice(2));
  if (args.help === true) {
    printHelp();
    exit(0);
  }
  const codexBin = args.codexBin ?? process.env["FLOWPROBE_CODEX_BIN"];
  if (!codexBin) missingRequired("codex-bin");
  const prompt = args.prompt ?? process.env["FLOWPROBE_CODEX_PROMPT"];
  if (!prompt) missingRequired("prompt");
  const runsDir = args.runsDir ?? process.env["FLOWPROBE_RUNS_DIR"] ?? "./runs";
  const sessionId = args.sessionId ?? `s-${randomUUID()}`;

  const opts: CodexWrapperOptions = {
    runsDir,
    sessionId,
    prompt,
    extraArgs: args.extraArgs,
  };
  if (args.cwd !== undefined) opts.cwd = args.cwd;

  const wrapper = new CodexWrapper(codexBin!, opts);
  let summary: CodexWrapperSummary;
  try {
    summary = await wrapper.run();
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    stderr.write(`flow-probe-codex: fatal: ${message}\n`);
    exit(1);
    throw err;
  }

  stdout.write(
    [
      `flow-probe-codex: status=${summary.status}`,
      `exit=${String(summary.exitCode)}`,
      `signal=${summary.signal ?? "null"}`,
      `events=${String(summary.eventCount)}`,
      `duration_ms=${String(summary.durationMs)}`,
      `jsonl=${summary.jsonlPath}`,
      "",
    ].join(" "),
  );

  switch (summary.status) {
    case "success":
      exit(0);
      break;
    case "error":
      exit(3);
      break;
    case "timeout":
      exit(4);
      break;
    case "aborted":
      exit(5);
      break;
  }
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  stderr.write(`flow-probe-codex: unhandled: ${message}\n`);
  exit(1);
});
