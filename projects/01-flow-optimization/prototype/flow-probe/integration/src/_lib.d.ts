import { type ChildProcess } from "node:child_process";
import type { PiAgentContext, PiAgentMessage } from "../../pi-adapter/src/pi_types.ts";
import type { Event } from "../../schema/src/types.ts";
declare const VALID_SHA: string;
export declare const INTEGRATION_ROOT: string;
export declare const MOCK_SERVER_ROOT: string;
export declare const PI_ADAPTER_ROOT: string;
export declare const REPLAY_ENGINE_ROOT: string;
export declare const EVAL_RUNNER_ROOT: string;
export declare function log(msg: string): void;
export interface MockServerHandle {
    url: string;
    port: number;
    child: ChildProcess;
    /** Resolves once `/health` returns 200, or rejects on timeout. */
    ready: Promise<void>;
    close(): Promise<void>;
}
/**
 * Boot the mock-server as a child process and wait for `/health`. Uses
 * `--experimental-strip-types` since the mock-server is shipped as TS
 * source (no `dist/` build step is required).
 *
 * Throws on:
 *   - timeout (default 10 s) waiting for `/health`
 *   - the child exits before becoming ready
 */
export declare function startMockServer(opts?: {
    port?: number;
    seed?: number;
    host?: string;
    healthTimeoutMs?: number;
}): Promise<MockServerHandle>;
export interface TmpWorkspace {
    root: string;
    piRunsDir: string;
    evalRunsDir: string;
    recipePath: string;
    cleanup(): Promise<void>;
}
/**
 * Allocate a fresh temp workspace for one integration test. Layout:
 *
 *   ${root}/runs/pi/                — adapter output (JSONL)
 *   ${root}/runs/replay/            — replay-engine output (JSONL)
 *   ${root}/recipe.jsonl            — synthetic recipe fixture
 *
 * The `cleanup` method is idempotent.
 */
export declare function makeTmpWorkspace(): Promise<TmpWorkspace>;
export declare const PI_SESSION_ID = "01HZX3R7K0Q3F4W2M8YJBDX5PE";
export declare function makeMockContext(opts?: {
    userInput?: string;
    cwd?: string;
}): PiAgentContext;
export declare function userMsg(text: string): PiAgentMessage;
/**
 * Drive `FlowProbeExtension` through one representative session,
 * capturing ≥ 6 events into `${runsDir}/pi/${sessionId}.jsonl`.
 *
 * Returns the resolved path to the JSONL file so the caller can hash
 * / read it.
 */
export declare function drivePiAdapter(opts: {
    runsDir: string;
    sessionId?: string;
    userInput?: string;
    onWrite?: (path: string) => void;
}): Promise<string>;
export declare function readJsonlLines(path: string): Promise<Event[]>;
export declare function sha256File(path: string): Promise<string>;
export declare function sha256String(text: string): Promise<string>;
export declare function fileExists(path: string): Promise<boolean>;
export declare function writeJson(path: string, value: unknown): Promise<void>;
export { VALID_SHA };
//# sourceMappingURL=_lib.d.ts.map