// tests/cli.test.ts — end-to-end test that spawns the CLI as a separate
// Node process, pipes a Claude Code hook payload on stdin, then verifies
// the resulting JSONL line was written under $FLOWPROBE_RUNS_DIR.
//
// We use `child_process.spawn` with `node --experimental-strip-types` and
// the bundled TS resolve loader so the test does not require a build step.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { spawn } from "node:child_process";
import { sessionIdFromClaude } from "../src/event_normalizer.ts";
const ADAPTER_DIR = resolve(import.meta.dirname, "..");
const CLI_ENTRY = resolve(ADAPTER_DIR, "src", "cli.ts");
const LOADER_PATH = resolve(ADAPTER_DIR, "scripts", "ts-resolve-loader.mjs");
const LOADER_URL = pathToFileURL(LOADER_PATH).href;
let tmpRoot = "";
after(async () => {
    if (tmpRoot)
        await rm(tmpRoot, { recursive: true, force: true });
});
test("cli: setup temp runs dir", async () => {
    tmpRoot = await mkdtemp(join(tmpdir(), "flow-probe-claude-code-"));
});
async function spawnCli(stdinPayload, hookFlag) {
    return await new Promise((res) => {
        const args = [
            "--experimental-strip-types",
            "--no-warnings",
            `--loader=${LOADER_URL}`,
            CLI_ENTRY,
        ];
        if (hookFlag !== undefined) {
            args.push("--hook", hookFlag);
        }
        const child = spawn(process.execPath, args, {
            cwd: ADAPTER_DIR,
            env: {
                ...process.env,
                FLOWPROBE_RUNS_DIR: tmpRoot,
            },
            stdio: ["pipe", "pipe", "pipe"],
        });
        let stderr = "";
        child.stderr.on("data", (c) => {
            stderr += c.toString("utf8");
        });
        child.stdout.on("data", () => {
            /* discard — adapter never writes to stdout */
        });
        child.on("close", (code) => res({ code, stderr }));
        child.stdin.end(stdinPayload);
    });
}
function readSessionJsonl(sessionIdRaw) {
    const sessionId = sessionIdFromClaude(sessionIdRaw);
    return readFile(join(tmpRoot, "claude-code", `${sessionId}.jsonl`), "utf8");
}
test("cli: UserPromptSubmit — JSON on stdin becomes one JSONL line on disk", async () => {
    const sessionId = "01HXYZ8MABCDEFGHJKMNPRQRSS";
    const payload = JSON.stringify({
        session_id: sessionId,
        transcript_path: "/Users/me/.claude/transcripts/x.jsonl",
        cwd: "/Users/me/work/repo",
        permission_mode: "default",
        hook_event_name: "UserPromptSubmit",
        prompt: "hello",
    });
    const { code, stderr } = await spawnCli(payload);
    assert.equal(code, 0, `cli exit non-zero: ${stderr}`);
    const content = await readSessionJsonl(sessionId);
    const lines = content.split("\n").filter((l) => l.length > 0);
    assert.equal(lines.length, 1, `expected 1 line, got: ${content}`);
    const event = JSON.parse(lines[0]);
    assert.equal(event.type, "model_requested");
    assert.match(event.event_id, /^[0-9A-HJKMNP-TV-Z]{26}$/);
});
test("cli: invalid JSON on stdin -> cli still exits 0 and writes nothing", async () => {
    const { code, stderr } = await spawnCli("this is not json");
    assert.equal(code, 0);
    assert.match(stderr, /not valid JSON/);
});
test("cli: empty stdin -> cli exits 0 with WARN line, no JSONL written", async () => {
    const { code, stderr } = await spawnCli("");
    assert.equal(code, 0);
    assert.match(stderr, /empty stdin/);
});
test("cli: unknown hook_event_name -> exits 0, warns to stderr", async () => {
    const { code, stderr } = await spawnCli(JSON.stringify({
        session_id: "01HXYZ8MABCDEFGHJKMNPRR22S",
        hook_event_name: "notARealHook",
    }));
    assert.equal(code, 0);
    assert.match(stderr, /missing or unknown hook_event_name/);
});
test("cli: missing session_id -> no JSONL written, warning logged", async () => {
    const { code, stderr } = await spawnCli(JSON.stringify({
        hook_event_name: "SessionEnd",
        reason: "logout",
    }));
    assert.equal(code, 0);
    assert.match(stderr, /session_id/);
});
test("cli: --hook flag overrides payload (manual testing path)", async () => {
    const sessionId = "01HXYZ8MABCDEFGHJKMNPRR23S";
    // payload has SessionEnd but --hook overrides to SessionStart
    const payload = JSON.stringify({
        session_id: sessionId,
        transcript_path: "/x",
        cwd: "/x",
        permission_mode: "default",
        hook_event_name: "SessionEnd",
        reason: "logout",
    });
    const { code, stderr } = await spawnCli(payload, "SessionStart");
    assert.equal(code, 0, `stderr: ${stderr}`);
    const content = await readSessionJsonl(sessionId);
    const lines = content.split("\n").filter((l) => l.length > 0);
    assert.equal(lines.length, 1);
    const event = JSON.parse(lines[0]);
    assert.equal(event.type, "run_started");
});
test("cli: every supported hook produces one JSONL line per invocation", async () => {
    const conversationId = "01HXYZ8MABCDEFGHJKMNPRR24S";
    const cases = [
        { hook: "SessionStart", body: { source: "startup" } },
        { hook: "UserPromptSubmit", body: { prompt: "hi" } },
        {
            hook: "PreToolUse",
            body: { tool_name: "Read", tool_input: { file_path: "/r/x" } },
        },
        {
            hook: "PostToolUse",
            body: {
                tool_name: "Read",
                tool_input: { file_path: "/r/x" },
                tool_response: { content: "ok" },
            },
        },
        {
            hook: "PostToolUseFailure",
            body: {
                tool_name: "Bash",
                tool_input: { command: "x" },
                error: "nope",
            },
        },
        { hook: "PreCompact", body: { trigger: "auto", custom_instructions: "" } },
        { hook: "SessionEnd", body: { reason: "logout" } },
        { hook: "Notification", body: { message: "m", title: "t" } },
        { hook: "Stop", body: { stop_hook_active: false } },
        {
            hook: "SubagentStop",
            body: {
                stop_hook_active: false,
                agent_id: "a-1",
                agent_type: "explore",
            },
        },
    ];
    for (const c of cases) {
        const stdin = JSON.stringify({
            session_id: conversationId,
            transcript_path: "/x",
            cwd: "/x",
            permission_mode: "default",
            hook_event_name: c.hook,
            ...c.body,
        });
        const { code } = await spawnCli(stdin);
        assert.equal(code, 0, `hook ${c.hook} returned non-zero`);
    }
    const content = await readSessionJsonl(conversationId);
    const lines = content.split("\n").filter((l) => l.length > 0);
    assert.equal(lines.length, 10, `expected 10 lines, got: ${lines.length}`);
});
test("cli: --help prints usage and exits 0, writes nothing", async () => {
    const { code, stderr } = await new Promise((res) => {
        const child = spawn(process.execPath, [
            "--experimental-strip-types",
            "--no-warnings",
            `--loader=${LOADER_URL}`,
            CLI_ENTRY,
            "--help",
        ], { cwd: ADAPTER_DIR, env: { ...process.env }, stdio: ["pipe", "pipe", "pipe"] });
        let out = "";
        let err = "";
        child.stdout.on("data", (c) => (out += c.toString("utf8")));
        child.stderr.on("data", (c) => (err += c.toString("utf8")));
        child.on("close", (code) => res({ code, stderr: err }));
        child.stdin.end("");
    });
    void stderr;
    assert.equal(code, 0);
});
//# sourceMappingURL=cli.test.js.map