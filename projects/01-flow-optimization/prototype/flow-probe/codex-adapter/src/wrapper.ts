/*
 * wrapper.ts — CodexWrapper: spawn Codex CLI as a subprocess, capture JSON
 * events from stdout, normalise to FlowProbe 14-event JSONL.
 *
 * `codex exec --json --prompt "..."` (or `codex -q --json` in some versions)
 * writes one JSON object per line to stdout. The wrapper parses each line,
 * routes it through `event_normalizer.ts`, and writes the resulting events
 * via `ManifestWriter` so they are byte-stable JSONL on disk.
 *
 * The wrapper is **subprocess-based**, not in-process attach. The CLI binary
 * is opaque to us — we only depend on its `--json` event stream contract.
 *
 * Lifecycle:
 *   1. constructor stores config (codexBin, runsDir, sessionId, prompt)
 *   2. run() spawns the subprocess, sets up readline over stdout, drains
 *      stderr into a buffer for the run_finished summary
 *   3. cancel() SIGTERMs the subprocess and waits up to a timeout
 *   4. process close triggers a final run_finished emission (status=aborted
 *      when cancelled) and resolves with the summary
 *
 * Cancellation: cancel() returns a promise that resolves once the process
 * has actually exited. After it resolves, run()'s promise resolves with the
 * summary.
 */

import { spawn, type ChildProcess, type SpawnOptions } from "node:child_process";
import { createInterface } from "node:readline";
import type { Readable } from "node:stream";
import { createHash } from "node:crypto";

import { JsonlWriter } from "./jsonl_writer.ts";
import {
  createNormalizerState,
  normalize,
  type NormalizerState,
} from "./event_normalizer.ts";
import type { NormalizerOptions } from "./event_normalizer.ts";
import type { CodexEvent, RunFinishedPayload } from "./types.ts";

export interface CodexWrapperOptions {
  runsDir: string;
  sessionId: string;
  prompt: string;
  /** Extra CLI flags appended after `--json` and `--prompt`. */
  extraArgs?: readonly string[];
  /** Codex working directory. Defaults to `process.cwd()`. */
  cwd?: string;
  /** Override the default event-counter clock (used by tests). */
  clockNs?: () => number;
  /** Override normalizer options (recipeCommit, mapper deps, …). */
  normalizer?: NormalizerOptions;
  /** Optional env passthrough (merged over `process.env`). */
  env?: NodeJS.ProcessEnv;
  /** Kill timeout in ms for cancel(). Defaults to 5000. */
  killTimeoutMs?: number;
}

export interface CodexWrapperSummary {
  sessionId: string;
  status: "success" | "error" | "timeout" | "aborted";
  exitCode: number | null;
  signal: NodeJS.Signals | null;
  finished: RunFinishedPayload;
  jsonlPath: string;
  eventCount: number;
  durationMs: number;
}

const DEFAULT_KILL_TIMEOUT_MS = 5_000;

export class CodexWrapper {
  private readonly codexBin: string;
  private readonly options: Required<
    Pick<CodexWrapperOptions, "runsDir" | "sessionId" | "prompt">
  > &
    CodexWrapperOptions;

  private child: ChildProcess | null = null;
  private writer: JsonlWriter | null = null;
  private state: NormalizerState | null = null;
  private events: unknown[] = [];
  private stderrBuf = "";
  private finalSummary: RunFinishedPayload | null = null;
  private startedAt = 0;
  private runPromise: Promise<CodexWrapperSummary> | null = null;
  private cancelResolve: (() => void) | null = null;
  private cancelled = false;

  constructor(codexBin: string, options: CodexWrapperOptions) {
    if (!codexBin) throw new Error("CodexWrapper: codexBin is required");
    if (!options.sessionId) throw new Error("CodexWrapper: sessionId is required");
    if (!options.prompt) throw new Error("CodexWrapper: prompt is required");
    if (!options.runsDir) throw new Error("CodexWrapper: runsDir is required");
    this.codexBin = codexBin;
    this.options = { ...options };
  }

  /**
   * Spawn the Codex subprocess and run it to completion. Returns a promise
   * that resolves with the final summary once the process has exited and
   * the JSONL file has been closed.
   */
  run(): Promise<CodexWrapperSummary> {
    if (this.runPromise !== null) return this.runPromise;
    this.startedAt = Date.now();
    this.runPromise = this._run();
    return this.runPromise;
  }

  /**
   * SIGTERM the Codex subprocess. Returns a promise that resolves once the
   * process has actually exited (or the kill timeout has fired).
   */
  cancel(): Promise<void> {
    return new Promise<void>((resolve) => {
      if (this.child === null || this.child.exitCode !== null) {
        resolve();
        return;
      }
      this.cancelled = true;
      this.cancelResolve = resolve;
      try {
        this.child.kill("SIGTERM");
      } catch {
        // already dead
        resolve();
      }
      const timeoutMs = this.options.killTimeoutMs ?? DEFAULT_KILL_TIMEOUT_MS;
      const killTimer = setTimeout(() => {
        if (this.child !== null && this.child.exitCode === null) {
          try {
            this.child.kill("SIGKILL");
          } catch {
            // already dead
          }
        }
        if (this.cancelResolve) {
          const r = this.cancelResolve;
          this.cancelResolve = null;
          r();
        }
      }, timeoutMs);
      killTimer.unref?.();
    });
  }

  private buildArgv(): string[] {
    const argv: string[] = ["exec", "--json", "--prompt", this.options.prompt];
    if (this.options.extraArgs) argv.push(...this.options.extraArgs);
    return argv;
  }

  private buildEnv(): NodeJS.ProcessEnv {
    return { ...process.env, ...(this.options.env ?? {}) };
  }

  private buildSpawnOptions(): SpawnOptions {
    const env = this.buildEnv();
    const opts: SpawnOptions = {
      stdio: ["ignore", "pipe", "pipe"],
      env,
      cwd: this.options.cwd ?? process.cwd(),
      windowsHide: true,
    };
    // On Windows, spawning a `.cmd` / `.bat` shim requires `shell: true`
    // unless the binary already has the right association. We opt-in here
    // based on the binary's extension so production code that points at
    // a real `codex` binary is unaffected.
    if (process.platform === "win32") {
      const lower = this.codexBin.toLowerCase();
      if (lower.endsWith(".cmd") || lower.endsWith(".bat")) {
        opts.shell = true;
      }
    }
    return opts;
  }

  private async _run(): Promise<CodexWrapperSummary> {
    const argv = this.buildArgv();
    const spawnOpts = this.buildSpawnOptions();
    const child = spawn(this.codexBin, argv, spawnOpts);
    this.child = child;
    this.writer = new JsonlWriter({
      runsDir: this.options.runsDir,
      harness: "codex",
      sessionId: this.options.sessionId,
    });
    this.state = createNormalizerState(this.options.sessionId, this.options.prompt);

    if (child.stdout === null || child.stderr === null) {
      throw new Error("CodexWrapper: child stdio not piped");
    }
    this.attachStderr(child.stderr as Readable);
    this.attachStdout(child.stdout as Readable);

    const exitInfo = await new Promise<{
      code: number | null;
      signal: NodeJS.Signals | null;
    }>((resolve) => {
      child.on("close", (code, signal) => resolve({ code, signal }));
      child.on("error", (err) => {
        this.stderrBuf += `\n[wrapper] spawn error: ${err.message}`;
        resolve({ code: 1, signal: null });
      });
    });

    // Drain any pending writes from the readline close.
    await new Promise<void>((r) => setImmediate(r));

    const finished = await this.finalizeRun(exitInfo.code, exitInfo.signal);
    return finished;
  }

  private attachStdout(stdout: Readable): void {
    const rl = createInterface({ input: stdout, crlfDelay: Infinity });
    rl.on("line", (line) => {
      this.handleLine(line);
    });
  }

  private attachStderr(stderr: Readable): void {
    const rl = createInterface({ input: stderr, crlfDelay: Infinity });
    rl.on("line", (line) => {
      this.stderrBuf += line + "\n";
    });
  }

  private handleLine(line: string): void {
    const trimmed = line.trim();
    if (trimmed.length === 0) return;
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      this.stderrBuf += `\n[wrapper] non-JSON line dropped: ${trimmed.slice(0, 200)}`;
      return;
    }
    if (!isCodexLikeEvent(parsed)) {
      this.stderrBuf += `\n[wrapper] unrecognised event shape: ${trimmed.slice(0, 200)}`;
      return;
    }
    const event = parsed as CodexEvent;
    if (this.state === null || this.writer === null) return;
    const result = normalize(event, this.state, this.options.normalizer);
    for (const evt of result.events) {
      this.events.push(evt);
      void this.writer.write(evt);
    }
    if (result.finished) {
      this.finalSummary = result.finished;
    }
  }

  private async finalizeRun(
    code: number | null,
    signal: NodeJS.Signals | null,
  ): Promise<CodexWrapperSummary> {
    if (this.writer === null) {
      throw new Error("CodexWrapper: writer not initialised");
    }
    let summary = this.finalSummary;
    let status: CodexWrapperSummary["status"];
    if (summary === null) {
      // Codex exited without a thread.completed event (crash, signal).
      status = this.cancelled
        ? "aborted"
        : signal !== null
          ? "aborted"
          : code === 0
            ? "success"
            : "error";
      summary = {
        status,
        total_usage: {
          input_tokens: 0,
          output_tokens: 0,
          tool_calls: 0,
          sub_agent_calls: 0,
        },
        total_cost_usd: 0,
        exit_reason: this.cancelled
          ? "codex.cancelled"
          : signal !== null
            ? `codex.signal.${signal}`
            : code === 0
              ? "codex.exit.0"
              : `codex.exit.${String(code)}`,
        summary_redacted: { hash: `sha256:${hashShort("no-finished-event")}`, tokens: 0 },
      };
    } else {
      status = this.cancelled ? "aborted" : summary.status;
      summary = { ...summary, status };
    }

    const runFinishedEvent = {
      event_id: nextEventId(),
      type: "run_finished" as const,
      ts_ns: Date.now() * 1_000_000,
      turn: 0,
      payload: summary,
    };
    this.events.push(runFinishedEvent);
    await this.writer.write(runFinishedEvent);
    await this.writer.close();
    const jsonlPath = this.writer.path();
    const eventCount = this.events.length;
    const durationMs = Date.now() - this.startedAt;

    if (this.cancelResolve) {
      const r = this.cancelResolve;
      this.cancelResolve = null;
      r();
    }

    return {
      sessionId: this.options.sessionId,
      status,
      exitCode: code,
      signal,
      finished: summary,
      jsonlPath,
      eventCount,
      durationMs,
    };
  }
}

function isCodexLikeEvent(value: unknown): boolean {
  if (value === null || typeof value !== "object") return false;
  const t = (value as { type?: unknown }).type;
  return typeof t === "string" && t.length > 0;
}

let eventCounter = 0;
function nextEventId(): string {
  eventCounter += 1;
  return `evt-fin-${String(eventCounter).padStart(6, "0")}`;
}

function hashShort(input: string): string {
  return createHash("sha256").update(input).digest("hex");
}
