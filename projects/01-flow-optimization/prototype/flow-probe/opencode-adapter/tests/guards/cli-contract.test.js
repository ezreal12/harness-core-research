/*
 * tests/guards/cli-contract.test.ts — FlowProbe opencode-adapter CLI contract.
 *
 * The opencode CLI is a smoke-test harness loader. Per cli.ts:
 *
 *   - Without args: loads the plugin default export and exits 0.
 *   - `--demo`: drives the plugin through every documented hook with a
 *     fake context, writes one event per hook, then prints the closing
 *     sha256 of the produced JSONL.
 *   - `--runs-dir <path>`: override `FLOWPROBE_RUNS_DIR` for the run.
 *   - `--help` / `-h` → exit 0, usage printed to stdout.
 *   - `FLOWPROBE_RUNS_DIR` env var is honoured when `--runs-dir` is absent.
 *
 * `opencode-adapter` imports from `../../common/dist/index.js` (the
 * compiled common package), so `--experimental-strip-types` alone is
 * enough — no custom loader is needed for the spawned subprocess.
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, readFile, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawn } from "node:child_process";
const ADAPTER_DIR = resolve(import.meta.dirname, "..", "..");
const CLI_ENTRY = resolve(ADAPTER_DIR, "src", "cli.ts");
let tmpRoot = "";
before(async () => {
    tmpRoot = await mkdtemp(join(tmpdir(), "fp-opencode-cli-"));
});
after(async () => {
    if (tmpRoot)
        await rm(tmpRoot, { recursive: true, force: true });
});
function runCli(args, env = {}, opts = {}) {
    return new Promise((res) => {
        const child = spawn(process.execPath, [
            "--experimental-strip-types",
            "--experimental-detect-module",
            "--no-warnings",
            CLI_ENTRY,
            ...args,
        ], {
            cwd: ADAPTER_DIR,
            env: {
                ...process.env,
                ...env,
            },
            stdio: ["pipe", "pipe", "pipe"],
        });
        let stdout = "";
        let stderr = "";
        const timer = setTimeout(() => {
            try {
                child.kill("SIGTERM");
            }
            catch {
                /* ignore */
            }
        }, opts.timeoutMs ?? 15000);
        child.stdout.on("data", (c) => {
            stdout += c.toString("utf8");
        });
        child.stderr.on("data", (c) => {
            stderr += c.toString("utf8");
        });
        child.on("close", (code) => {
            clearTimeout(timer);
            res({ code, stdout, stderr });
        });
        child.on("error", (err) => {
            clearTimeout(timer);
            res({
                code: null,
                stdout,
                stderr: stderr + `\nspawn error: ${err.message}`,
            });
        });
        child.stdin.end();
    });
}
test("no args: loads plugin default export, exits 0", async () => {
    // The CLI treats no-args as "smoke-load the plugin module". Useful for
    // sanity-checking that the package imports without error.
    const r = await runCli(["--runs-dir", tmpRoot]);
    assert.equal(r.code, 0, `stderr: ${r.stderr}`);
    assert.match(r.stdout, /plugin default export loaded/);
});
test("--help: exits 0 and prints usage to stdout (Issue 15 fix)", async () => {
    // Issue 15 fix: --help now prints usage information and exits 0 without
    // loading the plugin or touching the filesystem.
    const r = await runCli(["--help"]);
    assert.equal(r.code, 0, `stderr: ${r.stderr}`);
    assert.match(r.stdout, /flow-probe-opencode|--demo|--runs-dir/);
    // --help must NOT have triggered the plugin load path.
    assert.doesNotMatch(r.stdout, /plugin default export loaded/);
});
test("-h short flag: equivalent to --help (Issue 15 fix)", async () => {
    const r = await runCli(["-h"]);
    assert.equal(r.code, 0, `stderr: ${r.stderr}`);
    assert.match(r.stdout, /--demo|--runs-dir/);
});
test("--demo: runs synthetic session, writes <runs>/opencode/demo-session.jsonl, prints sha256", async () => {
    const runs = resolve(tmpRoot, "demo");
    // Issue 14 fix: cli.ts now honours FLOWPROBE_RUNS_DIR. We explicitly
    // pass --runs-dir to pin this test to the explicit path.
    const r = await runCli(["--demo", "--runs-dir", runs]);
    assert.equal(r.code, 0, `stderr: ${r.stderr}`);
    assert.match(r.stdout, /FlowProbe opencode-adapter demo run/);
    // Closing sha256 in stdout, one per session.
    assert.match(r.stdout, /"demo-session":\s*"sha256:[0-9a-f]{64}"/);
    // The JSONL file MUST exist on disk.
    const entries = await readdir(resolve(runs, "opencode"));
    assert.ok(entries.includes("demo-session.jsonl"), `missing demo-session.jsonl`);
    // Every line must be parseable JSON.
    const text = await readFile(resolve(runs, "opencode", "demo-session.jsonl"), "utf8");
    const lines = text.split("\n").filter((l) => l.length > 0);
    assert.ok(lines.length >= 1, "demo produced no events");
    for (const line of lines) {
        const evt = JSON.parse(line);
        assert.equal(typeof evt.event_id, "string");
        assert.equal(typeof evt.type, "string");
        assert.equal(typeof evt.ts_ns, "number");
    }
});
test("--runs-dir flag: written output lives under <runs>/opencode/", async () => {
    const explicitRuns = resolve(tmpRoot, "explicit-runs");
    const r = await runCli(["--demo", "--runs-dir", explicitRuns]);
    assert.equal(r.code, 0, `stderr: ${r.stderr}`);
    // Stdout prints the runs dir; it must reflect --runs-dir.
    assert.match(r.stdout, new RegExp(explicitRuns.replace(/\\/g, "\\\\")));
    const entries = await readdir(resolve(explicitRuns, "opencode"));
    assert.ok(entries.includes("demo-session.jsonl"));
});
test("FLOWPROBE_RUNS_DIR env var: honoured when --runs-dir is absent (Issue 14 fix)", async () => {
    // Issue 14 fix: cli.ts now reads FLOWPROBE_RUNS_DIR before falling back
    // to mkdtempSync. The env var MUST win over the tmp fallback.
    const envRuns = resolve(tmpRoot, "env-runs");
    const r = await runCli(["--demo"], { FLOWPROBE_RUNS_DIR: envRuns });
    assert.equal(r.code, 0, `stderr: ${r.stderr}`);
    // The output dir printed in stdout must reflect the env var.
    assert.match(r.stdout, new RegExp(envRuns.replace(/\\/g, "\\\\")));
    // The JSONL must land under <envRuns>/opencode/.
    const entries = await readdir(resolve(envRuns, "opencode"));
    assert.ok(entries.includes("demo-session.jsonl"), `missing demo-session.jsonl in ${envRuns}/opencode`);
});
test("unknown flag: silently ignored, exit 0 (documented behaviour)", async () => {
    // The CLI parser does not reject unknown flags; it falls through to the
    // load+exit-0 path. Documented behaviour.
    const r = await runCli(["--unknown-flag", "--runs-dir", tmpRoot]);
    assert.equal(r.code, 0);
    assert.match(r.stdout, /plugin default export loaded/);
});
test("subprocess management: --demo finishes within timeout and exits cleanly", async () => {
    const r = await runCli(["--demo", "--runs-dir", tmpRoot], {}, { timeoutMs: 10000 });
    assert.equal(r.code, 0, `cli should finish under 10s, got ${r.code}: ${r.stderr}`);
});
test("closing sha256: matches sha256:<64-hex> for every session in the demo", async () => {
    const runs = resolve(tmpRoot, "close-sha");
    const r = await runCli(["--demo", "--runs-dir", runs]);
    assert.equal(r.code, 0);
    // Match every "sid": "sha256:..." entry in the printed JSON block.
    const matches = r.stdout.match(/"sha256:[0-9a-f]{64}"/g);
    assert.ok(matches && matches.length >= 1, `expected ≥1 sha256 line, got: ${r.stdout}`);
    for (const m of matches) {
        const hex = m.slice('"sha256:'.length, -1);
        assert.equal(hex.length, 64);
    }
});
//# sourceMappingURL=cli-contract.test.js.map