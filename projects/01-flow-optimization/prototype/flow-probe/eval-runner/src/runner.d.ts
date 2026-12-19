import type { Manifest } from "../../schema/src/types.ts";
import { type AdapterCommand } from "./replay_check.ts";
import { type HarnessInput } from "./cross_harness_diff.ts";
import { type EvalReport } from "./types.ts";
export interface RunAllOptions {
    /** Adapter command to spawn for byte-stable replay (optional). */
    adapterCmd?: AdapterCommand;
    /** Number of replay runs (default 5 per §5.1). */
    replayCount?: number;
    /**
     * Per-replay-run timeout in ms (default 30 s).
     */
    replayTimeoutMs?: number;
    /**
     * Cross-harness manifests to diff. When omitted, the cross-harness
     * section is left out of the report.
     */
    crossHarness?: HarnessInput[];
    /**
     * Caller-supplied envelope. Used when the JSONL contains only
     * event lines (no envelope line at the top).
     */
    envelopeHint?: Partial<Manifest>;
}
export declare class EvalRunner {
    readonly version: string;
    /**
     * Run all four core checks on `jsonlPath` and (optionally) the
     * cross-harness diff. Returns an `EvalReport` regardless of pass/fail;
     * the `pass` flag is `true` only when every check passes.
     */
    runAll(jsonlPath: string, options?: RunAllOptions): Promise<EvalReport>;
}
//# sourceMappingURL=runner.d.ts.map