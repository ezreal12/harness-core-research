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
/**
 * Verify byte-stable replay for the JSONL at `jsonlPath`.
 *
 * Returns a `ReplayResult` with hashes per run plus a `stable` flag.
 * When `adapterCmd` is supplied, the adapter is spawned `count` times;
 * each spawn is independent (no shared state). The check passes iff
 * all hashes match the input hash AND (when subprocess is invoked) all
 * subprocesses exit with code 0.
 */
export declare function checkByteStableReplay(jsonlPath: string, count?: number, options?: ReplayCheckOptions): Promise<ReplayResult>;
//# sourceMappingURL=replay_check.d.ts.map