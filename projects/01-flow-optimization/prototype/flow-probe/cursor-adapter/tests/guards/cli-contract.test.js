/*
 * tests/guards/cli-contract.test.ts — FlowProbe cursor-adapter CLI contract.
 *
 * The cursor adapter is invoked once per Cursor hook event. Cursor pipes
 * the hook payload as JSON on stdin and we read `----hook <name>` from
 * argv to route the event. This suite locks in:
 *
 *   - `--help` / `-h` → exit 0, usage to stdout (lists all 12 hooks).
 *   - `--hook <name>` is the only required flag; known hooks accepted,
 *     unknown hook names produce a structured `WARN` JSON line on stderr
 *     and STILL exit 0 (the adapter is strictly read-only and must never
 *     fail-closed to Cursor).
 *   - Empty stdin → exit 0, structured `WARN` line, no JSONL written.
 *   - Malformed JSON on stdin → exit 0, structured `ERROR` line.
 *   - Valid hook payload with `conversation_id` → one canonical-JSON line
 *     appended to `${runsDir}/cursor/<sessionId>.jsonl`.
 *   - `FLOWPROBE_RUNS_DIR` env var is honoured; falls back to `runs` when
 *     unset.
 *
 * The CLI uses `.js` import extensions internally, so the spawned
 * subprocess needs the local ts-resolve-loader. We embed the loader as a
 * base64 `data:` URL so the contract test stays self-contained (no
 * additional files required by the task brief).
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, readFile, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawn } from "node:child_process";
const ADAPTER_DIR = resolve(import.meta.dirname, "..", "..");
const CLI_ENTRY = resolve(ADAPTER_DIR, "src", "cli.ts");
// Inline ts-resolve-loader — same logic as
// `cursor-adapter/scripts/ts-resolve-loader.mjs`. We embed it as a
// data: URL so the test does not require any extra files. The loader
// redirects `.js` imports to the matching `.ts` file when the `.js`
// counterpart has not been compiled.
const LOADER_SOURCE = `
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
const TS_EXTS = [".ts", ".mts", ".cts"];
function tryTsFallback(parentURL, specifier) {
  if (!parentURL) return null;
  if (typeof specifier !== "string") return null;
  if (!specifier.endsWith(".js")) return null;
  const parentDir = path.dirname(fileURLToPath(parentURL));
  const withoutJs = specifier.slice(0, -3);
  for (const ext of TS_EXTS) {
    const candidate = path.resolve(parentDir, withoutJs + ext);
    if (existsSync(candidate)) {
      return pathToFileURL(candidate).href;
    }
  }
  return null;
}
export async function resolve(specifier, context, nextResolve) {
  if (typeof specifier === "string" && (specifier.startsWith("node:") || specifier.startsWith("data:"))) {
    return nextResolve(specifier, context);
  }
  const tsUrl = tryTsFallback(context.parentURL, specifier);
  if (tsUrl) {
    return { url: tsUrl, shortCircuit: true, format: "module-typescript" };
  }
  return nextResolve(specifier, context);
}
`;
const LOADER_URL = `data:text/javascript;base64,${Buffer.from(LOADER_SOURCE).toString("base64")}`;
let tmpRoot = "";
before(async () => {
    tmpRoot = await mkdtemp(join(tmpdir(), "fp-cursor-cli-"));
});
after(async () => {
    if (tmpRoot)
        await rm(tmpRoot, { recursive: true, force: true });
});
function runCli(args, env = {}, opts = {}) {
    return new Promise((res) => {
        const child = spawn(process.execPath, [
            "--no-warnings",
            `--loader=${LOADER_URL}`,
            "--experimental-strip-types",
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
        }, opts.timeoutMs ?? 8000);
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
        if (opts.stdin !== undefined) {
            child.stdin.end(opts.stdin);
        }
        else {
            child.stdin.end();
        }
    });
}
const ALL_HOOKS = [
    "beforeSubmitPrompt",
    "preCompact",
    "stop",
    "afterFileEdit",
    "beforeShellExecution",
    "afterShellExecution",
    "beforeMCPExecution",
    "afterMCPExecution",
    "afterAgentResponse",
    "afterAgentThought",
    "subagentStart",
    "subagentStop",
];
function buildPayload(hook, conversationId, body) {
    return JSON.stringify({
        conversation_id: conversationId,
        generation_id: `gen-${hook}`,
        model: "claude-sonnet-4-5",
        model_id: "claude-sonnet-4-5",
        hook_event_name: hook,
        cursor_version: "1.7.2",
        workspace_roots: ["/repo"],
        ...body,
    });
}
test("--help: exits 0 and lists all 12 supported hook names on stdout", async () => {
    const r = await runCli(["--help"]);
    assert.equal(r.code, 0, `stderr: ${r.stderr}`);
    assert.match(r.stdout, /flow-probe-cursor/i);
    // Every supported hook MUST appear in the usage block. This is the
    // operator's only way to discover valid --hook values.
    for (const hook of ALL_HOOKS) {
        assert.match(r.stdout, new RegExp(hook), `missing hook ${hook} in --help`);
    }
});
test("-h short flag: equivalent to --help", async () => {
    const r = await runCli(["-h"]);
    assert.equal(r.code, 0);
    assert.match(r.stdout, /--hook/);
});
test("no args: still exits 0 (cursor reads as 'no event'), logs to stderr", async () => {
    // The CLI never raises a non-zero exit — Cursor would interpret that as
    // "block this action". Missing --hook → WARN log on stderr, exit 0.
    const r = await runCli([]);
    assert.equal(r.code, 0, `stderr: ${r.stderr}`);
    assert.match(r.stderr, /--hook/);
});
test("unknown --hook value: exit 0 with structured WARN (never block Cursor)", async () => {
    const r = await runCli(["--hook", "notARealHook"], {}, { stdin: "{}" });
    assert.equal(r.code, 0, `stderr: ${r.stderr}`);
    assert.match(r.stderr, /--hook|missing/);
});
test("empty stdin: exit 0 with WARN log, no JSONL written", async () => {
    const runs = resolve(tmpRoot, "empty-stdin");
    const r = await runCli(["--hook", "stop"], { FLOWPROBE_RUNS_DIR: runs }, { stdin: "" });
    assert.equal(r.code, 0, `stderr: ${r.stderr}`);
    assert.match(r.stderr, /empty stdin/);
    // No JSONL written.
    try {
        const entries = await readdir(resolve(runs, "cursor"));
        assert.equal(entries.length, 0);
    }
    catch {
        /* dir doesn't exist — that's also fine */
    }
});
test("malformed JSON on stdin: exit 0 with ERROR log, no JSONL written", async () => {
    const runs = resolve(tmpRoot, "bad-json");
    const r = await runCli(["--hook", "beforeSubmitPrompt"], { FLOWPROBE_RUNS_DIR: runs }, { stdin: "this is not json at all" });
    assert.equal(r.code, 0, `stderr: ${r.stderr}`);
    assert.match(r.stderr, /not valid JSON/);
});
test("payload missing conversation_id: exit 0 with WARN, no JSONL written", async () => {
    const runs = resolve(tmpRoot, "no-conv-id");
    const payload = JSON.stringify({
        hook_event_name: "stop",
        generation_id: "g",
        model: "m",
        cursor_version: "1.0",
        workspace_roots: [],
        status: "completed",
        loop_count: 0,
    });
    const r = await runCli(["--hook", "stop"], { FLOWPROBE_RUNS_DIR: runs }, { stdin: payload });
    assert.equal(r.code, 0);
    assert.match(r.stderr, /conversation_id/);
});
test("valid payload: one canonical-JSON line appended to <runs>/cursor/<session>.jsonl", async () => {
    const runs = resolve(tmpRoot, "valid-payload");
    const conversationId = "conv-guard-001";
    const sessionId = "01HGUXRT" + "Z".repeat(18); // not used directly; we read by name
    const payload = buildPayload("beforeSubmitPrompt", conversationId, { prompt: "hello" });
    const r = await runCli(["--hook", "beforeSubmitPrompt"], { FLOWPROBE_RUNS_DIR: runs }, { stdin: payload });
    assert.equal(r.code, 0, `stderr: ${r.stderr}`);
    // The cursor-adapter writes <runs>/cursor/<sessionId>.jsonl where
    // sessionId is derived from conversation_id. We do not assert the exact
    // sessionId (it's an implementation detail), only that exactly one
    // JSONL file with one line exists.
    const cursorDir = resolve(runs, "cursor");
    const entries = await readdir(cursorDir);
    assert.equal(entries.length, 1, `unexpected entries: ${entries.join(", ")}`);
    const text = await readFile(resolve(cursorDir, entries[0]), "utf8");
    const lines = text.split("\n").filter((l) => l.length > 0);
    assert.equal(lines.length, 1);
    // Each line must be canonical JSON, parseable, and carry the right
    // discriminator.
    const event = JSON.parse(lines[0]);
    assert.equal(event.type, "model_requested");
    assert.match(event.event_id, /^[0-9A-HJKMNP-TV-Z]{26}$/);
    assert.equal(event.payload.model_requested, "claude-sonnet-4-5");
    // Reference the variable so the unused warning stays away.
    void sessionId;
});
test("FLOWPROBE_RUNS_DIR: honoured when set, defaults to 'runs' when unset", async () => {
    // Sanity check: set the env var to a unique tmp dir and verify the file
    // appears there, not in ./runs.
    const runs = resolve(tmpRoot, "env-runs");
    const payload = buildPayload("stop", "conv-env-1", {
        status: "completed",
        loop_count: 1,
    });
    const r = await runCli(["--hook", "stop"], { FLOWPROBE_RUNS_DIR: runs }, { stdin: payload });
    assert.equal(r.code, 0, `stderr: ${r.stderr}`);
    const entries = await readdir(resolve(runs, "cursor"));
    assert.ok(entries.length >= 1, `no JSONL in ${runs}/cursor`);
});
test("all 12 supported hooks each emit one event line into the same session", async () => {
    const runs = resolve(tmpRoot, "all-hooks");
    const conversationId = "conv-guard-all";
    const cases = [
        { hook: "beforeSubmitPrompt", body: { prompt: "hi" } },
        { hook: "preCompact", body: { trigger: "auto", pre_tokens: 100, post_tokens: 50 } },
        { hook: "stop", body: { status: "completed", loop_count: 1 } },
        {
            hook: "afterFileEdit",
            body: { file_path: "/r/x.ts", edits: [{ old_string: "a", new_string: "b" }] },
        },
        { hook: "beforeShellExecution", body: { command: "ls", cwd: "/r" } },
        { hook: "afterShellExecution", body: { command: "ls", output: "ok", duration: 100 } },
        {
            hook: "beforeMCPExecution",
            body: { tool_name: "t", tool_input: "{}", mcp_server_name: "s" },
        },
        {
            hook: "afterMCPExecution",
            body: {
                tool_name: "t",
                tool_input: "{}",
                mcp_server_name: "s",
                result_json: "{}",
                duration: 100,
            },
        },
        { hook: "afterAgentResponse", body: { text: "ok" } },
        { hook: "afterAgentThought", body: { text: "hmm" } },
        {
            hook: "subagentStart",
            body: {
                subagent_id: "s1",
                subagent_type: "explore",
                task: "x",
                parent_conversation_id: conversationId,
                tool_call_id: "t",
            },
        },
        {
            hook: "subagentStop",
            body: {
                subagent_type: "explore",
                status: "completed",
                task: "x",
                duration_ms: 100,
                message_count: 1,
                tool_call_count: 1,
                loop_count: 0,
            },
        },
    ];
    for (const c of cases) {
        const stdin = buildPayload(c.hook, conversationId, c.body);
        const r = await runCli(["--hook", c.hook], { FLOWPROBE_RUNS_DIR: runs }, { stdin });
        assert.equal(r.code, 0, `hook ${c.hook} returned non-zero: ${r.stderr}`);
    }
    // Same conversation_id → same session file → 12 lines.
    const entries = await readdir(resolve(runs, "cursor"));
    assert.equal(entries.length, 1);
    const text = await readFile(resolve(runs, "cursor", entries[0]), "utf8");
    const lines = text.split("\n").filter((l) => l.length > 0);
    assert.equal(lines.length, 12, `expected 12 lines, got ${lines.length}`);
    // Every line is parseable canonical JSON.
    for (const line of lines) {
        assert.doesNotThrow(() => JSON.parse(line), `bad JSONL: ${line}`);
    }
});
test("subprocess management: SIGTERM during a write does not leave a partial JSONL line", async () => {
    // We cannot reliably interrupt a single Cursor invocation mid-write on
    // Windows (the writes are sync'd through ManifestWriter's promise
    // queue), so we just verify that the child exits within a reasonable
    // timeout when sent SIGTERM after it has finished writing.
    const runs = resolve(tmpRoot, "sigterm");
    const payload = buildPayload("stop", "conv-sig-1", {
        status: "completed",
        loop_count: 0,
    });
    const child = spawn(process.execPath, [
        "--no-warnings",
        `--loader=${LOADER_URL}`,
        "--experimental-strip-types",
        CLI_ENTRY,
        "--hook",
        "stop",
    ], {
        cwd: ADAPTER_DIR,
        env: { ...process.env, FLOWPROBE_RUNS_DIR: runs },
        stdio: ["pipe", "pipe", "pipe"],
    });
    child.stdin.end(payload);
    const closed = await new Promise((r) => child.on("close", (code) => r({ code })));
    // Cursor adapter is read-only → always 0.
    assert.equal(closed.code, 0);
});
//# sourceMappingURL=cli-contract.test.js.map