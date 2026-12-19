import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { clearEnvCache, getEnv } from "../src/env.ts";
const KEYS = [
    "FLOWPROBE_MOCK_PORT",
    "FLOWPROBE_MOCK_PREFILL_MS_PER_TOK",
    "FLOWPROBE_MOCK_DECODE_MS_PER_TOK",
    "FLOWPROBE_RECIPES_DIR",
    "FLOWPROBE_RUNS_DIR",
    "FLOWPROBE_REPLAY_DETERMINISTIC",
    "FLOWPROBE_LOG_LEVEL",
];
afterEach(() => {
    for (const k of KEYS)
        delete process.env[k];
    clearEnvCache();
});
test("env: defaults applied when nothing set", () => {
    clearEnvCache();
    const e = getEnv();
    assert.equal(e.MOCK_PORT, 9999);
    assert.equal(e.MOCK_PREFILL_MS_PER_TOK, 30);
    assert.equal(e.MOCK_DECODE_MS_PER_TOK, 15);
    assert.equal(e.RECIPES_DIR, "");
    assert.equal(e.RUNS_DIR, "");
    assert.equal(e.REPLAY_DETERMINISTIC, true);
    assert.equal(e.LOG_LEVEL, "INFO");
});
test("env: FLOWPROBE_MOCK_PORT override", () => {
    process.env["FLOWPROBE_MOCK_PORT"] = "12345";
    clearEnvCache();
    assert.equal(getEnv().MOCK_PORT, 12345);
});
test("env: FLOWPROBE_MOCK_PREFILL_MS_PER_TOK override", () => {
    process.env["FLOWPROBE_MOCK_PREFILL_MS_PER_TOK"] = "12";
    clearEnvCache();
    assert.equal(getEnv().MOCK_PREFILL_MS_PER_TOK, 12);
});
test("env: FLOWPROBE_MOCK_DECODE_MS_PER_TOK override", () => {
    process.env["FLOWPROBE_MOCK_DECODE_MS_PER_TOK"] = "8";
    clearEnvCache();
    assert.equal(getEnv().MOCK_DECODE_MS_PER_TOK, 8);
});
test("env: FLOWPROBE_RECIPES_DIR / FLOWPROBE_RUNS_DIR override", () => {
    process.env["FLOWPROBE_RECIPES_DIR"] = "/tmp/recipes";
    process.env["FLOWPROBE_RUNS_DIR"] = "/tmp/runs";
    clearEnvCache();
    const e = getEnv();
    assert.equal(e.RECIPES_DIR, "/tmp/recipes");
    assert.equal(e.RUNS_DIR, "/tmp/runs");
});
test("env: FLOWPROBE_REPLAY_DETERMINISTIC accepts 0/false as off", () => {
    process.env["FLOWPROBE_REPLAY_DETERMINISTIC"] = "0";
    clearEnvCache();
    assert.equal(getEnv().REPLAY_DETERMINISTIC, false);
    process.env["FLOWPROBE_REPLAY_DETERMINISTIC"] = "false";
    clearEnvCache();
    assert.equal(getEnv().REPLAY_DETERMINISTIC, false);
    process.env["FLOWPROBE_REPLAY_DETERMINISTIC"] = "1";
    clearEnvCache();
    assert.equal(getEnv().REPLAY_DETERMINISTIC, true);
});
test("env: FLOWPROBE_LOG_LEVEL accepts all four levels, normalises case", () => {
    process.env["FLOWPROBE_LOG_LEVEL"] = "debug";
    clearEnvCache();
    assert.equal(getEnv().LOG_LEVEL, "DEBUG");
    process.env["FLOWPROBE_LOG_LEVEL"] = "WARN";
    clearEnvCache();
    assert.equal(getEnv().LOG_LEVEL, "WARN");
    process.env["FLOWPROBE_LOG_LEVEL"] = "error";
    clearEnvCache();
    assert.equal(getEnv().LOG_LEVEL, "ERROR");
});
test("env: invalid integer throws", () => {
    process.env["FLOWPROBE_MOCK_PORT"] = "not-a-number";
    clearEnvCache();
    assert.throws(() => getEnv());
});
test("env: unknown log level falls back to INFO", () => {
    process.env["FLOWPROBE_LOG_LEVEL"] = "FATAL";
    clearEnvCache();
    assert.equal(getEnv().LOG_LEVEL, "INFO");
});
//# sourceMappingURL=env.test.js.map