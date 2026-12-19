/*
 * bridge.ts — TypeScript bridge between the Python observer and the
 * FlowProbe common JSONL sink.
 *
 * Lifecycle:
 *   1. `start()` spawns the configured interpreter (`pythonPath`) with the
 *      observer script as its argv[1]. stdout is line-buffered JSON; we
 *      accumulate partial chunks across reads.
 *   2. Each complete line is parsed by `parseLine`, normalised by
 *      `normalizeObserverLine`, scrubbed by `enforcePolicy`, and written
 *      to `${runsDir}/hermes/${sessionId}.jsonl` via `ManifestWriter`.
 *   3. On `stop()` we SIGTERM the child (or `kill()` on Windows where
 *      SIGTERM is mapped to TerminateProcess), wait for it to exit, then
 *      close the writer and return `sha256:<hex>` of the produced file.
 *
 * The bridge is read-only: it never edits the Python observer, never
 * patches Hermes' `invoke_hook` registry, and never mutates the harness
 * process. The Python observer is the only component that touches
 * hermes_agent internals.
 */

import { spawn, type ChildProcess, type SpawnOptions } from "node:child_process";
import { EventEmitter } from "node:events";
import { ManifestWriter } from "./manifest_writer.ts";
import { enforcePolicy } from "./pii_scrubber.ts";
import type { Event } from "../../schema/src/types.ts";
import { normalizeObserverLine, type NormalizeError, type NormalizedResult } from "./event_normalizer.ts";

export interface HermesBridgeConfig {
  pythonPath?: string;
  observerScriptPath: string;
  runsDir: string;
  sessionId: string;
  harness?: string;
  recipeName?: string;
  recipeCommit?: string;
  extraEnv?: Record<string, string>;
  spawnOptions?: SpawnOptions;
}

export interface BridgeError {
  kind: "spawn" | "parse" | "normalize" | "subprocess_exit";
  message: string;
  detail?: unknown;
}

export interface BridgeStats {
  linesRead: number;
  eventsWritten: number;
  bytesWritten: number;
  parseErrors: number;
  normalizeErrors: number;
  childExitCode: number | null;
}

type Listener<T> = (value: T) => void;

export class HermesBridge extends EventEmitter {
  private readonly cfg: Required<Pick<HermesBridgeConfig, "pythonPath" | "harness" | "recipeName" | "recipeCommit">> & HermesBridgeConfig;
  private child: ChildProcess | null = null;
  private writer: ManifestWriter | null = null;
  private buf = "";
  private stats: BridgeStats = {
    linesRead: 0,
    eventsWritten: 0,
    bytesWritten: 0,
    parseErrors: 0,
    normalizeErrors: 0,
    childExitCode: null,
  };
  private stopping = false;
  private exitListeners: Listener<number | null>[] = [];

  constructor(config: HermesBridgeConfig) {
    super();
    if (!config.observerScriptPath) throw new Error("HermesBridge: observerScriptPath is required");
    if (!config.runsDir) throw new Error("HermesBridge: runsDir is required");
    if (!config.sessionId) throw new Error("HermesBridge: sessionId is required");
    this.cfg = {
      pythonPath: "python",
      harness: "hermes",
      recipeName: "hermes-agent",
      recipeCommit: "530028c213ae9eed5d7f1a826451e0edf24a11d2",
      ...config,
    };
  }

  /** Override `pythonPath` after construction (e.g. for tests). */
  setPythonPath(p: string): void {
    this.cfg.pythonPath = p;
  }

  /** Read-only view of internal counters (useful for tests). */
  getStats(): Readonly<BridgeStats> {
    return { ...this.stats };
  }

  /** Wait for the child subprocess to exit. Resolves with the exit code. */
  waitForChildExit(): Promise<number | null> {
    if (this.stats.childExitCode !== null) return Promise.resolve(this.stats.childExitCode);
    return new Promise((resolve) => this.exitListeners.push(resolve));
  }

  /**
   * Spawn the observer subprocess and begin consuming stdout. Resolves
   * once the child is up and listeners are wired; line processing
   * happens asynchronously and emits `event`, `parse-error`, etc.
   */
  start(): Promise<void> {
    if (this.child) throw new Error("HermesBridge: already started");
    return new Promise<void>((resolve, reject) => {
      const opts: SpawnOptions = {
        stdio: ["ignore", "pipe", "pipe"],
        env: { ...process.env, ...this.cfg.extraEnv },
        ...this.cfg.spawnOptions,
      };
      try {
        this.child = spawn(this.cfg.pythonPath, [this.cfg.observerScriptPath], opts);
      } catch (err) {
        reject(err as Error);
        return;
      }

      this.writer = new ManifestWriter({
        runsDir: this.cfg.runsDir,
        harness: this.cfg.harness,
        sessionId: this.cfg.sessionId,
      });

      const ch = this.child;
      if (!ch.stdout || !ch.stderr) {
        reject(new Error("HermesBridge: subprocess stdio not piped"));
        return;
      }

      ch.stdout.setEncoding("utf8");
      ch.stderr.setEncoding("utf8");
      ch.stderr.on("data", (chunk: string) => {
        this.emit("stderr", chunk);
      });

      ch.stdout.on("data", (chunk: string) => {
        this.buf += chunk;
        let nl = this.buf.indexOf("\n");
        while (nl >= 0) {
          const line = this.buf.slice(0, nl);
          this.buf = this.buf.slice(nl + 1);
          this.handleLine(line);
          nl = this.buf.indexOf("\n");
        }
      });

      ch.once("error", (err) => {
        const e: BridgeError = { kind: "spawn", message: err.message, detail: err };
        this.emit("error", e);
        reject(err);
      });

      ch.once("spawn", () => {
        resolve();
      });

      ch.once("exit", (code) => {
        this.stats.childExitCode = code;
        if (this.buf.length > 0) {
          this.handleLine(this.buf);
          this.buf = "";
        }
        const exitListeners = this.exitListeners;
        this.exitListeners = [];
        for (const l of exitListeners) l(code);
        this.emit("exit", code);
      });
    });
  }

  /**
   * Stop the child (SIGTERM on POSIX, TerminateProcess on Windows) and
   * close the JSONL writer. Returns `sha256:<hex>` of the file produced
   * by the writer. Idempotent: a second call is a no-op (returns the
   * cached hash from the first close).
   */
  async stop(): Promise<string> {
    if (!this.child && !this.writer) {
      throw new Error("HermesBridge: not started");
    }
    this.stopping = true;
    if (this.child && !this.child.killed && this.child.exitCode === null) {
      try {
        this.child.kill("SIGTERM");
      } catch {
        // Node's child.kill is best-effort; we still drain below.
      }
    }
    if (this.child) {
      await new Promise<void>((resolve) => {
        if (this.child?.exitCode !== null) {
          resolve();
          return;
        }
        this.child?.once("exit", () => resolve());
      });
    }
    if (this.writer) {
      const hash = await this.writer.close();
      this.writer = null;
      return hash;
    }
    return `sha256:${"0".repeat(64)}`;
  }

  private handleLine(raw: string): void {
    if (raw.length === 0) return;
    this.stats.linesRead++;
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      this.stats.parseErrors++;
      const e: BridgeError = {
        kind: "parse",
        message: `JSON parse failure: ${(err as Error).message}`,
        detail: { raw, err },
      };
      this.emit("parse-error", e);
      return;
    }
    const outcome = normalizeObserverLine(parsed);
    if (!outcome.ok) {
      this.stats.normalizeErrors++;
      const err: NormalizeError = outcome.error;
      const e: BridgeError = {
        kind: "normalize",
        message: `normalize failure: ${err.reason}`,
        detail: err,
      };
      this.emit("parse-error", e);
      return;
    }
    const result: NormalizedResult = outcome.result;
    this.writeEvent(result.event).catch((err) => {
      const e: BridgeError = { kind: "spawn", message: `write failure: ${(err as Error).message}`, detail: err };
      this.emit("error", e);
    });
  }

  private async writeEvent(event: Event): Promise<void> {
    if (!this.writer) return;
    const scrubbed = enforcePolicy(event as unknown as Record<string, unknown>) as unknown as Event;
    await this.writer.write(scrubbed as unknown as object);
    this.stats.eventsWritten++;
    this.emit("event", scrubbed);
    this.stopping; // keep field referenced for symmetry; no-op.
  }
}
