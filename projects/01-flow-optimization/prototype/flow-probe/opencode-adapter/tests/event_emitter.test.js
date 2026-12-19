import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { OpenCodeEventEmitter } from "../src/event_emitter.ts";
let tmpRoot = "";
before(async () => {
    tmpRoot = await mkdtemp(join(tmpdir(), "fp-opencode-emitter-"));
});
after(async () => {
    if (tmpRoot)
        await rm(tmpRoot, { recursive: true, force: true });
});
function emitterFor(sessionId) {
    return new OpenCodeEventEmitter({
        runsDir: tmpRoot,
        harness: "opencode",
        sessionId,
        recipe: {
            name: "opencode",
            commit: "0000000000000000000000000000000000000000",
            source: "https://github.com/anomalyco/opencode",
        },
        flowProbeVersion: "0.1.0",
        harnessVersion: "dev",
    });
}
function chatMessageInput(sessionID) {
    return {
        sessionID,
        agent: "default",
        model: { providerID: "anthropic", modelID: "claude-haiku-4-5" },
        messageID: `msg-${sessionID}-1`,
    };
}
function chatMessageOutput(text) {
    return {
        message: {
            id: "msg-1",
            sessionID: "s",
            role: "user",
            parts: [{ type: "text", text }],
        },
        parts: [{ type: "text", text }],
    };
}
function chatParamsInput(sessionID) {
    return {
        sessionID,
        agent: "default",
        model: { providerID: "anthropic", modelID: "claude-haiku-4-5" },
        provider: { source: "config", info: {}, options: {} },
        message: {
            id: "msg-1",
            sessionID,
            role: "user",
            parts: [{ type: "text", text: "hi" }],
        },
    };
}
function chatParamsOutput() {
    return {
        temperature: 0.2,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 4096,
        options: {},
    };
}
async function readEvents(emitter) {
    const p = emitter.path();
    await emitter.close();
    let exists = true;
    try {
        await stat(p);
    }
    catch {
        exists = false;
    }
    if (!exists)
        return [];
    const lines = (await readFile(p, "utf8"))
        .split("\n")
        .filter((l) => l.length > 0);
    return lines.map((l) => JSON.parse(l));
}
test("onChatMessage first call emits run_started", async () => {
    const e = emitterFor("sess-run-started-1");
    await e.onChatMessage(chatMessageInput("sess-run-started-1"), chatMessageOutput("hi"));
    const events = await readEvents(e);
    assert.equal(events.length, 2);
    assert.equal(events[0]?.["type"], "run_started");
    assert.equal(events[1]?.["type"], "context_discovered");
});
test("onChatMessage second call does not re-emit run_started", async () => {
    const e = emitterFor("sess-run-started-2");
    await e.onChatMessage(chatMessageInput("sess-run-started-2"), chatMessageOutput("first"));
    await e.onChatMessage(chatMessageInput("sess-run-started-2"), chatMessageOutput("second"));
    const events = await readEvents(e);
    const started = events.filter((ev) => ev.type === "run_started");
    const discovered = events.filter((ev) => ev.type === "context_discovered");
    assert.equal(started.length, 1);
    assert.equal(discovered.length, 2);
});
test("onChatMessage emits context_discovered with source=user", async () => {
    const e = emitterFor("sess-context-discovered");
    await e.onChatMessage(chatMessageInput("sess-context-discovered"), chatMessageOutput("hello"));
    const events = await readEvents(e);
    const discovered = events.find((ev) => ev.type === "context_discovered");
    assert.ok(discovered);
    assert.equal(discovered.payload.source, "user");
    assert.ok(discovered.payload.segment_ids.length >= 1);
});
test("onChatParams emits context_transformed + model_requested", async () => {
    const e = emitterFor("sess-chat-params");
    await e.onChatMessage(chatMessageInput("sess-chat-params"), chatMessageOutput("hi"));
    await e.onChatParams(chatParamsInput("sess-chat-params"), chatParamsOutput());
    const events = await readEvents(e);
    const types = events.map((ev) => ev.type);
    assert.ok(types.includes("context_transformed"));
    assert.ok(types.includes("model_requested"));
    const modelReq = events.find((ev) => ev.type === "model_requested");
    assert.equal(modelReq.payload.model_requested, "anthropic/claude-haiku-4-5");
    assert.equal(modelReq.payload.otel_attrs.temperature, 0.2);
});
test("onToolExecuteBefore emits tool_planned with read risk class", async () => {
    const e = emitterFor("sess-tool-before");
    await e.onToolExecuteBefore({ tool: "read", sessionID: "sess-tool-before", callID: "c-1" }, { args: { filePath: "src/x.ts" } });
    const events = await readEvents(e);
    assert.equal(events.length, 1);
    const planned = events[0];
    assert.equal(planned.type, "tool_planned");
    assert.equal(planned.payload.tool_name, "read");
    assert.equal(planned.payload.risk_class, "read");
    assert.equal(planned.payload.approval_required, false);
    assert.deepEqual(planned.payload.arguments_redacted.arg_keys, ["filePath"]);
});
test("onToolExecuteAfter emits tool_completed with status=ok", async () => {
    const e = emitterFor("sess-tool-after");
    await e.onToolExecuteBefore({ tool: "bash", sessionID: "sess-tool-after", callID: "c-2" }, { args: { command: "echo hi" } });
    await e.onToolExecuteAfter({
        tool: "bash",
        sessionID: "sess-tool-after",
        callID: "c-2",
        args: { command: "echo hi" },
    }, {
        title: "echo hi",
        output: "hi\n",
        metadata: {},
    });
    const events = await readEvents(e);
    const completed = events.find((ev) => ev.type === "tool_completed");
    assert.ok(completed);
    assert.equal(completed.payload.status, "ok");
    assert.match(completed.payload.tool_call_id, /^[0-9A-HJKMNP-TV-Z]{26}$/);
});
test("onToolExecuteAfter without matching Before still emits tool_completed", async () => {
    const e = emitterFor("sess-tool-after-orphan");
    await e.onToolExecuteAfter({
        tool: "webfetch",
        sessionID: "sess-tool-after-orphan",
        callID: "orphan-1",
        args: { url: "https://example.com" },
    }, { title: "fetch", output: "<html></html>", metadata: {} });
    const events = await readEvents(e);
    const completed = events.find((ev) => ev.type === "tool_completed");
    assert.ok(completed);
});
test("onChatHeaders / onMessagesTransform / onSystemTransform / onAuth are no-op", async () => {
    const e = emitterFor("sess-noop");
    await e.onChatHeaders({
        sessionID: "sess-noop",
        agent: "default",
        model: { providerID: "anthropic", modelID: "claude-haiku-4-5" },
        provider: { source: "config", info: {}, options: {} },
        message: {
            id: "msg-1",
            sessionID: "sess-noop",
            role: "user",
            parts: [{ type: "text", text: "x" }],
        },
    }, { headers: {} });
    await e.onMessagesTransform({}, {
        messages: [
            {
                info: { role: "user" },
                parts: [{ type: "text", text: "x" }],
            },
        ],
    });
    await e.onSystemTransform({ model: { providerID: "anthropic", modelID: "claude-haiku-4-5" } }, { system: ["you are a helper"] });
    await e.onAuth("anthropic");
    const events = await readEvents(e);
    assert.equal(events.length, 0);
});
//# sourceMappingURL=event_emitter.test.js.map