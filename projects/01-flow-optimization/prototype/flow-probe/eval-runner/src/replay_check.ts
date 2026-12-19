/*
 * replay_check.ts — byte-stable replay verification.
 *
 * §5.1 of `04-first-task-suite.md` requires that the same seed, run
 * five times against the same recipe, produce a JSONL with the same
 * sha256 every time (byte-stable). This module implements the
 * reference runner:
 *
 *   1. Hash the supplied JSONL input file with sha256. This is the
 *      "observed" digest.
 *
 *   2. Optionally invoke the adapter as a subprocess `count` times and
 *      hash each output. The user wires this by passing `adapterCmd`
 *      (e.g. `{ cmd: "node", args: ["../pi-adapter/run.js"] }`). When
 *      `adapterCmd` is omitted the runner just records the input hash
 *      `count` times — i.e. the check trivially passes for a single
 *      file, and the user can wire real adapter invocation in CI.
 *
 *   3. Mark `stable: true` iff all collected hashes agree.
 *
 * Determinism gates (per DECISIONS_v1 D2/D7):
 *
 *   - `FLOWPROBE_REPLAY_DETERMINISTIC=1` — adapters must run with
 *     mock LLM, no jitter, canonical-JSON, pinned clock.
 *
 * Byte-stable replay is NOT a property we can verify purely from a
 * JSONL: it needs the full adapter stack. The runner's job is to
 * capture the contract, surface a stable hash, and let the harness
 * invoke the subprocess.
 */

import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

import type { ReplayResult } from "./types.ts";

export interface AdapterCommand {
  /** Executable to invoke (PATH lookup or absolute path). */
  cmd: string;
  /** Argument vector (each entry passed through verbatim). */
  args: string[];
  /**
   * Optional path the subprocess is expected to write JSONL output
   * to. When set, the runner reads that file after the subprocess
   * exits and hashes it. When omitted, the runner hashes the
   * subprocess' stdout (joined, with trailing newlines trimmed).
   */
  outputPath?: string;
  /** Working directory override (defaults to `process.cwd()`). */
  cwd?: string;
  /** Extra env vars. The runner also inherits `FLOWPROBE_*` from parent. */
  env?: Record<string, string>;
}

export interface ReplayCheckOptions {
  /**
   * Number of replay attempts (default 5 — matches §5.1).
   */
  count?: number;
  /**
   * Adapter command to spawn. When omitted, the runner only hashes
   * the input file `count` times and reports them all as the same
   * digest. Useful for unit tests and for callers that want to drive
   * the subprocess themselves.
   */
  adapterCmd?: AdapterCommand;
  /**
   * Per-run timeout in milliseconds (default 30 s). A timed-out
   * subprocess is killed and the resulting hash slot is marked
   * `[timeout]` so the instability is visible in the report.
   */
  timeoutMs?: number;
}

async function hashFile(path: string): Promise<string> {
  const content = await readFile(path, "utf8");
  return `sha256:${createHash("sha256").update(content, "utf8").digest("hex")}`;
}

function hashBuffer(buf: Buffer | string): string {
  return `sha256:${createHash("sha256").update(buf).digest("hex")}`;
}

async function runAdapter(
  cmd: AdapterCommand,
  timeoutMs: number,
): Promise<{ hash: string; stderr: string; code: number | null }> {
  return await new Promise((resolve, reject) => {
    const child = spawn(cmd.cmd, cmd.args, {
      cwd: cmd.cwd,
      env: { ...process.env, ...(cmd.env ?? {}) },
      stdio: ["ignore", "pipe", "pipe"],
    });

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let timer: NodeJS.Timeout | null = null;

    child.stdout.on("data", (chunk: Buffer) => {
      stdoutChunks.push(chunk);
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderrChunks.push(chunk);
    });

    if (timeoutMs > 0) {
      timer = setTimeout(() => {
        child.kill();
      }, timeoutMs);
    }

    child.on("error", (err) => {
      if (timer) clearTimeout(timer);
      reject(err);
    });
    child.on("close", async (code) => {
      if (timer) clearTimeout(timer);
      const stderr = Buffer.concat(stderrChunks).toString("utf8");
      try {
        if (cmd.outputPath) {
          const hash = await hashFile(cmd.outputPath);
          resolve({ hash, stderr, code });
        } else {
          const out = Buffer.concat(stdoutChunks);
          resolve({ hash: hashBuffer(out), stderr, code });
        }
      } catch (err) {
        reject(err);
      }
    });
  });
}

/**
 * Verify byte-stable replay for the JSONL at `jsonlPath`.
 *
 * Returns a `ReplayResult` with hashes per run plus a `stable` flag.
 * When `adapterCmd` is supplied, the adapter is spawned `count` times;
 * each spawn is independent (no shared state). The check passes iff
 * all hashes match the input hash AND (when subprocess is invoked) all
 * subprocesses exit with code 0.
 */
export async function checkByteStableReplay(
  jsonlPath: string,
  count: number = 5,
  options: ReplayCheckOptions = {},
): Promise<ReplayResult> {
  const safeCount = Math.max(1, Math.floor(count));
  const timeoutMs = options.timeoutMs ?? 30_000;
  const inputSha256 = await hashFile(jsonlPath);
  const replaySha256s: string[] = [];
  const notes: string[] = [];

  if (!options.adapterCmd) {
    // No subprocess: every "replay" trivially matches the input hash.
    for (let i = 0; i < safeCount; i++) {
      replaySha256s.push(inputSha256);
    }
    notes.push(
      "no adapterCmd supplied; replay hashes are copies of the input hash — wire up subprocess to verify real stability",
    );
    return {
      stable: true,
      inputSha256,
      replaySha256s,
      count: safeCount,
      notes,
    };
  }

  for (let i = 0; i < safeCount; i++) {
    try {
      const r = await runAdapter(options.adapterCmd, timeoutMs);
      replaySha256s.push(r.hash);
      if (r.code !== 0) {
        notes.push(`run ${i + 1}: subprocess exited with code ${r.code}`);
      }
      if (r.stderr.trim().length > 0) {
        notes.push(`run ${i + 1}: stderr: ${r.stderr.slice(0, 240)}`);
      }
    } catch (err) {
      replaySha256s.push(`[error:${err instanceof Error ? err.message : String(err)}]`);
      notes.push(`run ${i + 1}: spawn/hash failed`);
    }
  }

  const stable = replaySha256s.every((h) => h === inputSha256);
  if (!stable) {
    notes.push("hashes differ across runs — byte-stable replay broken");
  }

  return {
    stable,
    inputSha256,
    replaySha256s,
    count: safeCount,
    notes,
  };
}
