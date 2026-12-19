import { EVAL_RUNNER_ROOT, REPLAY_ENGINE_ROOT } from "../src/_lib.ts";
interface SmokeCheck {
    name: string;
    passed: boolean;
    detail: string;
}
interface SmokeReport {
    pass: boolean;
    timestamp: string;
    durationMs: number;
    checks: SmokeCheck[];
    artifacts: {
        adapterJsonl: string;
        replayJsonl: string | null;
        evalReport: unknown | null;
    };
    notes: string[];
}
/**
 * Locate the most recent smoke-report.json under the system tmp dir.
 * Used by the runner script after the node:test invocation finishes so
 * it can pretty-print a summary regardless of test-runner exit codes.
 */
export declare function findLatestSmokeReport(): Promise<string | null>;
export declare function loadSmokeReport(path: string): Promise<SmokeReport>;
export declare function hashAdapterJsonl(path: string): Promise<string>;
export { EVAL_RUNNER_ROOT, REPLAY_ENGINE_ROOT };
//# sourceMappingURL=smoke.test.d.ts.map