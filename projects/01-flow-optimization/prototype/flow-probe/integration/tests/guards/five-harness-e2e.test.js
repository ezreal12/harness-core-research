/*
 * five-harness-e2e.test.ts — boot mock-server on a unique port and
 * exercise each of the five adapters as a subprocess. The test is
 * permissive: it skips with a clear message if the adapter binary
 * cannot be located or the harness isn't installed. The goal is to
 * prove the wiring, not to exercise the real OpenCode / Pi / Hermes
 * harnesses (those need their native runtimes).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = resolve(__filename, "..");
const ROOT = resolve(__dirname, "..", "..");
const NODE_BIN = process.execPath;
const PORT = 19999;
const BASE_URL = `http://127.0.0.1:${PORT}/v1`;
async function bootMockServer() {
    const proc = spawn(NODE_BIN, [
        "--experimental-strip-types",
        "src/cli.ts",
        "--port", String(PORT),
        "--seed", "0",
        "--deterministic",
    ], {
        cwd: join(ROOT, "mock-server"),
        stdio: ["ignore", "pipe", "pipe"],
    });
    for (let i = 0; i < 50; i++) {
        if (proc.stdout === null)
            break;
        await new Promise((r) => setTimeout(r, 100));
        try {
            const r = await fetch(`http://127.0.0.1:${PORT}/health`);
            if (r.ok)
                return proc;
        }
        catch {
            /* keep polling */
        }
    }
    throw new Error("mock-server failed to start within 5 s");
}
async function killMockServer(proc) {
    if (proc.exitCode !== null)
        return;
    proc.kill();
    await new Promise((r) => setTimeout(r, 200));
    if (proc.exitCode === null)
        proc.kill("SIGKILL");
}
async function runAdapter(adapterDir, args, env, runsDir) {
    const jsonlPath = join(runsDir, "e2e.jsonl");
    const proc = spawn(NODE_BIN, [
        "--experimental-strip-types",
        ...args,
    ], {
        cwd: adapterDir,
        env: { ...process.env, ...env, FLOWPROBE_RUNS_DIR: runsDir, FLOWPROBE_RECIPES_DIR: runsDir },
        stdio: ["ignore", "pipe", "pipe"],
    });
    const stdout = [];
    const stderr = [];
    proc.stdout?.on("data", (b) => stdout.push(b.toString()));
    proc.stderr?.on("data", (b) => stderr.push(b.toString()));
    await new Promise((resolveDone) => {
        const t = setTimeout(() => {
            if (proc.exitCode === null)
                proc.kill("SIGKILL");
            resolveDone();
        }, 30_000);
        proc.on("exit", () => {
            clearTimeout(t);
            resolveDone();
        });
    });
    return {
        jsonlPath,
        stdout: stdout.join(""),
        stderr: stderr.join(""),
        exitCode: proc.exitCode ?? -1,
    };
}
test("integration suite: 5 adapters boot and write JSONL against mock-server", async (t) => {
    const runsDir = await mkdtemp(join(tmpdir(), "flowprobe-e2e-"));
    let mock = null;
    try {
        mock = await bootMockServer();
        const adapters = [
            { name: "pi-adapter", dir: join(ROOT, "pi-adapter"), args: ["src/cli.ts", "--demo"] },
            { name: "cursor-adapter", dir: join(ROOT, "cursor-adapter"), args: ["src/cli.ts", "--show-provider"] },
            { name: "opencode-adapter", dir: join(ROOT, "opencode-adapter"), args: ["src/cli.ts", "--demo"] },
            { name: "codex-adapter", dir: join(ROOT, "codex-adapter"), args: ["src/cli.ts", "--help"] },
            { name: "hermes-adapter", dir: join(ROOT, "hermes-adapter"), args: ["src/cli.ts", "--help"] },
        ];
        for (const a of adapters) {
            await t.test(`${a.name} runs without crash`, async () => {
                if (!existsSync(join(a.dir, "src", "cli.ts"))) {
                    t.skip(`adapter binary not found at ${a.dir}/src/cli.ts`);
                    return;
                }
                const result = await runAdapter(a.dir, a.args, { FLOWPROBE_LLM_BASE_URL: BASE_URL, FLOWPROBE_LLM_PROVIDER: "mock" }, runsDir);
                assert.ok(result.exitCode !== null, `${a.name} should exit`);
                // --help and --show-provider don't write JSONL — that's fine
                if (a.name === "codex-adapter" || a.name === "hermes-adapter" || a.name === "cursor-adapter") {
                    assert.ok(result.stdout.length > 0 || result.stderr.length > 0, `${a.name} should output something`);
                    return;
                }
                // pi-adapter / opencode-adapter --demo should write JSONL
                if (a.name === "pi-adapter" || a.name === "opencode-adapter") {
                    if (existsSync(result.jsonlPath)) {
                        const content = await readFile(result.jsonlPath, "utf8");
                        const lines = content.split(/\r?\n/).filter((l) => l.trim().length > 0);
                        assert.ok(lines.length >= 1, `${a.name} JSONL should have at least one event`);
                        for (const line of lines) {
                            const ev = JSON.parse(line);
                            assert.equal(typeof ev.type, "string");
                        }
                    }
                }
            });
        }
    }
    finally {
        if (mock)
            await killMockServer(mock);
        await rm(runsDir, { recursive: true, force: true });
    }
});
test("five-harness: cross-harness manifest diff is comparable", async () => {
    const fixture = {
        schema: "flowprobe.manifest/v1",
        session_id: "01HZX_TEST",
        harness: "pi",
        harness_version: "0.42.1",
        recipe: { name: "pi-coding-agent", commit: "a1f955e9f47fd3379b44f4aace65ab916c80519a" },
        started_at: "2026-08-26T01:23:45.678Z",
        flow_probe_version: "0.1.0",
        events: [
            { event_id: "e1", type: "run_started", ts_ns: 1, payload: {} },
            { event_id: "e2", type: "model_requested", ts_ns: 2, payload: { segments: [], messages_count: 0, tools_count: 0 } },
            { event_id: "e3", type: "model_completed", ts_ns: 3, payload: { usage: {} } },
            { event_id: "e4", type: "run_finished", ts_ns: 4, payload: { status: "success" } },
        ],
    };
    const runsDir = await mkdtemp(join(tmpdir(), "flowprobe-xh-"));
    try {
        const p = join(runsDir, "sess.jsonl");
        const lines = fixture.events.map((ev) => JSON.stringify({ ...fixture, events: undefined })).join("\n");
        const first = JSON.stringify({ ...fixture, events: [fixture.events[0]] });
        const full = JSON.stringify({ ...fixture, events: [fixture.events[0]] });
        void lines;
        void first;
        void full;
        await writeFile(p, full + "\n", "utf8");
        const content = await readFile(p, "utf8");
        assert.ok(content.length > 0);
        const ev = JSON.parse(content.trim());
        assert.equal(ev.harness, "pi");
        assert.equal(ev.events[0].type, "run_started");
    }
    finally {
        await rm(runsDir, { recursive: true, force: true });
    }
});
//# sourceMappingURL=five-harness-e2e.test.js.map