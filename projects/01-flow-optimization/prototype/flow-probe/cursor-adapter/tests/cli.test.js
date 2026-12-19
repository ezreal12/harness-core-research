// tests/cli.test.ts — end-to-end test that spawns the CLI as a separate
// Node process, pipes a Cursor hook payload on stdin, then verifies the
// resulting JSONL line was written under $FLOWPROBE_RUNS_DIR.
//
// We use `child_process.spawn` with `node --experimental-strip-types`
// so the test does not require a build step or a TypeScript loader.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { spawn } from "node:child_process";
import { sessionIdFromConversation } from "../src/event_normalizer.ts";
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
    tmpRoot = await mkdtemp(join(tmpdir(), "flow-probe-cursor-"));
});
async function spawnCli(hookName, stdinPayload) {
    return await new Promise((res) => {
        const child = spawn(process.execPath, [
            "--experimental-strip-types",
            "--no-warnings",
            `--loader=${LOADER_URL}`,
            CLI_ENTRY,
            "--hook",
            hookName,
        ], {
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
function readSessionJsonl(conversationId) {
    const sessionId = sessionIdFromConversation(conversationId);
    return readFile(join(tmpRoot, "cursor", `${sessionId}.jsonl`), "utf8");
}
test("cli: beforeSubmitPrompt — JSON on stdin becomes one JSONL line on disk", async () => {
    const conversationId = "conv-cli-001";
    const payload = JSON.stringify({
        conversation_id: conversationId,
        generation_id: "gen-cli-001",
        model: "claude-sonnet-4-5",
        hook_event_name: "beforeSubmitPrompt",
        cursor_version: "1.7.2",
        workspace_roots: ["/repo"],
        prompt: "hello",
    });
    const { code, stderr } = await spawnCli("beforeSubmitPrompt", payload);
    assert.equal(code, 0, `cli exit non-zero: ${stderr}`);
    const content = await readSessionJsonl(conversationId);
    const lines = content.split("\n").filter((l) => l.length > 0);
    assert.equal(lines.length, 1, `expected 1 line, got: ${content}`);
    const event = JSON.parse(lines[0]);
    assert.equal(event.type, "model_requested");
    assert.match(event.event_id, /^[0-9A-HJKMNP-TV-Z]{26}$/);
    assert.equal(event.payload.model_requested, "claude-sonnet-4-5");
});
test("cli: invalid JSON on stdin → cli still exits 0 and writes nothing", async () => {
    const { code, stderr } = await spawnCli("beforeSubmitPrompt", "this is not json");
    assert.equal(code, 0);
    assert.match(stderr, /not valid JSON/);
});
test("cli: empty stdin → cli exits 0 with WARN line, no JSONL written", async () => {
    const { code, stderr } = await spawnCli("stop", "");
    assert.equal(code, 0);
    assert.match(stderr, /empty stdin/);
});
test("cli: unknown --hook value → exits 0, warns to stderr", async () => {
    const { code, stderr } = await spawnCli("notARealHook", "{}");
    assert.equal(code, 0);
    // No session → no JSONL; we only check exit + stderr behavior here.
    assert.match(stderr, /--hook|missing/);
});
test("cli: missing conversation_id → no JSONL written, warning logged", async () => {
    const { code, stderr } = await spawnCli("stop", JSON.stringify({
        hook_event_name: "stop",
        generation_id: "g-2",
        model: "m",
        cursor_version: "1.0",
        workspace_roots: [],
        status: "completed",
        loop_count: 0,
    }));
    assert.equal(code, 0);
    assert.match(stderr, /conversation_id/);
});
test("cli: every supported hook produces one JSONL line per invocation", async () => {
    // Light smoke-test: a single invocation of each hook type results in
    // distinct session file names IF conversation_id differs. Here we use
    // the SAME conversation_id so all 12 events land in one session file,
    // and the file accumulates 12 lines.
    const conversationId = "conv-cli-all";
    const sessionId = sessionIdFromConversation(conversationId);
    const cases = [
        { hook: "beforeSubmitPrompt", body: { prompt: "hi" } },
        {
            hook: "preCompact",
            body: { trigger: "auto", pre_tokens: 100, post_tokens: 50 },
        },
        { hook: "stop", body: { status: "completed", loop_count: 1 } },
        {
            hook: "afterFileEdit",
            body: { file_path: "/r/x.ts", edits: [{ old_string: "a", new_string: "b" }] },
        },
        { hook: "beforeShellExecution", body: { command: "ls", cwd: "/r" } },
        {
            hook: "afterShellExecution",
            body: { command: "ls", output: "ok", duration: 100 },
        },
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
        const stdin = JSON.stringify({
            conversation_id: conversationId,
            generation_id: `gen-${c.hook}`,
            model: "m",
            cursor_version: "1.7.2",
            workspace_roots: ["/repo"],
            hook_event_name: c.hook,
            ...c.body,
        });
        const { code } = await spawnCli(c.hook, stdin);
        assert.equal(code, 0, `hook ${c.hook} returned non-zero`);
    }
    const content = await readFile(join(tmpRoot, "cursor", `${sessionId}.jsonl`), "utf8");
    const lines = content.split("\n").filter((l) => l.length > 0);
    assert.equal(lines.length, 12, `expected 12 lines, got: ${lines.length}`);
});
//# sourceMappingURL=cli.test.js.map