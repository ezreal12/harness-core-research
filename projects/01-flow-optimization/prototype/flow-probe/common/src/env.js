/*
 * env.ts — typed accessor for `FLOWPROBE_*` environment variables.
 *
 * Per DECISIONS_v1 D7, the canonical names and defaults are:
 *
 *   FLOWPROBE_MOCK_PORT              -> 9999
 *   FLOWPROBE_MOCK_PREFILL_MS_PER_TOK -> 30
 *   FLOWPROBE_MOCK_DECODE_MS_PER_TOK  -> 15
 *   FLOWPROBE_RECIPES_DIR             -> ''
 *   FLOWPROBE_RUNS_DIR                -> ''
 *   FLOWPROBE_REPLAY_DETERMINISTIC    -> 1
 *   FLOWPROBE_LOG_LEVEL               -> 'INFO'
 *
 * `getEnv()` reads `process.env` at call time, so tests can mutate the
 * environment between assertions without re-importing.
 */
export const LOG_LEVELS = ["DEBUG", "INFO", "WARN", "ERROR"];
function readInt(name, fallback) {
    const raw = process.env[name];
    if (raw === undefined || raw === "")
        return fallback;
    const n = Number.parseInt(raw, 10);
    if (!Number.isFinite(n)) {
        throw new Error(`env: ${name} must be an integer (got ${JSON.stringify(raw)})`);
    }
    return n;
}
function readString(name, fallback) {
    const raw = process.env[name];
    return raw === undefined || raw === "" ? fallback : raw;
}
function readBool(name, fallback) {
    const raw = process.env[name];
    if (raw === undefined || raw === "")
        return fallback;
    return raw !== "0" && raw.toLowerCase() !== "false";
}
function readLogLevel(fallback) {
    const raw = process.env["FLOWPROBE_LOG_LEVEL"];
    if (!raw)
        return fallback;
    const up = raw.toUpperCase();
    return LOG_LEVELS.includes(up)
        ? up
        : fallback;
}
let cached = null;
/**
 * Read all FLOWPROBE_* env vars and return a typed snapshot. Results are
 * memoised for the lifetime of the process; call `clearEnvCache()` from
 * tests after mutating `process.env`.
 */
export function getEnv() {
    if (cached)
        return cached;
    cached = {
        MOCK_PORT: readInt("FLOWPROBE_MOCK_PORT", 9999),
        MOCK_PREFILL_MS_PER_TOK: readInt("FLOWPROBE_MOCK_PREFILL_MS_PER_TOK", 30),
        MOCK_DECODE_MS_PER_TOK: readInt("FLOWPROBE_MOCK_DECODE_MS_PER_TOK", 15),
        RECIPES_DIR: readString("FLOWPROBE_RECIPES_DIR", ""),
        RUNS_DIR: readString("FLOWPROBE_RUNS_DIR", ""),
        REPLAY_DETERMINISTIC: readBool("FLOWPROBE_REPLAY_DETERMINISTIC", true),
        LOG_LEVEL: readLogLevel("INFO"),
    };
    return cached;
}
/** Reset the memoised snapshot; intended for tests. */
export function clearEnvCache() {
    cached = null;
}
//# sourceMappingURL=env.js.map