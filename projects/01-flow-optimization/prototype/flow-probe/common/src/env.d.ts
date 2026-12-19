export interface FlowProbeEnv {
    MOCK_PORT: number;
    MOCK_PREFILL_MS_PER_TOK: number;
    MOCK_DECODE_MS_PER_TOK: number;
    RECIPES_DIR: string;
    RUNS_DIR: string;
    REPLAY_DETERMINISTIC: boolean;
    LOG_LEVEL: "DEBUG" | "INFO" | "WARN" | "ERROR";
}
export declare const LOG_LEVELS: readonly ["DEBUG", "INFO", "WARN", "ERROR"];
export type LogLevel = (typeof LOG_LEVELS)[number];
/**
 * Read all FLOWPROBE_* env vars and return a typed snapshot. Results are
 * memoised for the lifetime of the process; call `clearEnvCache()` from
 * tests after mutating `process.env`.
 */
export declare function getEnv(): FlowProbeEnv;
/** Reset the memoised snapshot; intended for tests. */
export declare function clearEnvCache(): void;
//# sourceMappingURL=env.d.ts.map