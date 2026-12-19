import type { Manifest } from "../../schema/src/types.js";
import type { AppliedOps, ReplayComparison, ReplayOptions, ReplayResult } from "./types.js";
export interface ReplayerConfig {
    mockServerUrl: string;
    runsDir: string;
    /** Optional fetch impl override (used by tests for mocking). */
    fetchImpl?: typeof fetch;
    /** Optional clock override; default: `Date.now`. */
    now?: () => number;
    /** Optional ULID override; default: shared ulid(). */
    ulidFn?: () => string;
}
export declare class Replayer {
    private readonly mockServerUrl;
    private readonly runsDir;
    private readonly fetchImpl;
    private readonly now;
    private readonly ulidFn;
    constructor(config: ReplayerConfig);
    /**
     * Run a single replay pass. Returns the modified manifest, the
     * per-segment + aggregate comparison, the JSONL output path, and
     * timing.
     */
    replay(manifest: Manifest, opts?: ReplayOptions): Promise<ReplayResult>;
    private callMock;
    private writeReplay;
}
export type { ReplayOptions, ReplayResult, ReplayComparison, AppliedOps };
//# sourceMappingURL=replayer.d.ts.map