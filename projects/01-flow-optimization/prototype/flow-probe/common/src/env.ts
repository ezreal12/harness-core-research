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

export interface FlowProbeEnv {
  MOCK_PORT: number;
  MOCK_PREFILL_MS_PER_TOK: number;
  MOCK_DECODE_MS_PER_TOK: number;
  RECIPES_DIR: string;
  RUNS_DIR: string;
  REPLAY_DETERMINISTIC: boolean;
  LOG_LEVEL: "DEBUG" | "INFO" | "WARN" | "ERROR";
}

export const LOG_LEVELS = ["DEBUG", "INFO", "WARN", "ERROR"] as const;
export type LogLevel = (typeof LOG_LEVELS)[number];

function readInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n)) {
    throw new Error(`env: ${name} must be an integer (got ${JSON.stringify(raw)})`);
  }
  return n;
}

function readString(name: string, fallback: string): string {
  const raw = process.env[name];
  return raw === undefined || raw === "" ? fallback : raw;
}

function readBool(name: string, fallback: boolean): boolean {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  return raw !== "0" && raw.toLowerCase() !== "false";
}

function readLogLevel(fallback: LogLevel): LogLevel {
  const raw = process.env["FLOWPROBE_LOG_LEVEL"];
  if (!raw) return fallback;
  const up = raw.toUpperCase();
  return (LOG_LEVELS as readonly string[]).includes(up)
    ? (up as LogLevel)
    : fallback;
}

let cached: FlowProbeEnv | null = null;

/**
 * Read all FLOWPROBE_* env vars and return a typed snapshot. Results are
 * memoised for the lifetime of the process; call `clearEnvCache()` from
 * tests after mutating `process.env`.
 */
export function getEnv(): FlowProbeEnv {
  if (cached) return cached;
  cached = {
    MOCK_PORT: readInt("FLOWPROBE_MOCK_PORT", 9999),
    MOCK_PREFILL_MS_PER_TOK: readInt(
      "FLOWPROBE_MOCK_PREFILL_MS_PER_TOK",
      30,
    ),
    MOCK_DECODE_MS_PER_TOK: readInt("FLOWPROBE_MOCK_DECODE_MS_PER_TOK", 15),
    RECIPES_DIR: readString("FLOWPROBE_RECIPES_DIR", ""),
    RUNS_DIR: readString("FLOWPROBE_RUNS_DIR", ""),
    REPLAY_DETERMINISTIC: readBool("FLOWPROBE_REPLAY_DETERMINISTIC", true),
    LOG_LEVEL: readLogLevel("INFO"),
  };
  return cached;
}

/** Reset the memoised snapshot; intended for tests. */
export function clearEnvCache(): void {
  cached = null;
}
