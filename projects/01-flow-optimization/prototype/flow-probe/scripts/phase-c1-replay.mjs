// Phase C1 driver — replays the same scenario as tests/integration/pi-live.test.ts
// (the "full Pi-like session" test), but writes its runsDir to the project's
// runs/ directory (not a tempdir) so the resulting JSONL can be copied.
//
// Run from the flow-probe/ project root so the relative .ts imports resolve.
//   cd <flow-probe>
//   node --import ./pi-adapter/register_loader.mjs scripts/phase-c1-replay.mjs

import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { ulid } from "../common/src/hash.ts";
import { makeFlowProbeFactory } from "../pi-adapter/src/pi_extension_factory.ts";

const RUNS_DIR = "./runs";
console.log("RUNS_DIR (cwd-relative) =", RUNS_DIR);

function mockCtx(sessionId) {
  return {
    cwd: "/home/user/project",
    sessionId,
    getSystemPrompt: () =>
      "You are a coding agent. Tools: read, write. AGENTS.md rules apply.",
    model: {
      id: "claude-haiku-4-5",
      name: "Claude 4.5 Haiku",
      provider: "anthropic",
      maxTokens: 4096,
    },
  };
}

function mockAssistantMessage(extra = {}) {
  return {
    role: "assistant",
    content: [{ type: "text", text: "Hello back." }],
    model: "claude-haiku-4-5",
    stopReason: "end_turn",
    usage: { input: 50, output: 12 },
    timestamp: "2026-08-26T01:23:48.000Z",
    ...extra,
  };
}

class MockExtensionAPI {
  constructor() { this.handlers = new Map(); }
  on(event, handler) {
    const arr = this.handlers.get(event) ?? [];
    arr.push(handler);
    this.handlers.set(event, arr);
  }
  async fire(event, payload, ctx) {
    const arr = this.handlers.get(event);
    if (!arr || arr.length === 0) return undefined;
    return await arr[0](payload, ctx);
  }
}

await mkdir(RUNS_DIR, { recursive: true });
const sessionId = ulid();
const factory = makeFlowProbeFactory({ runsDir: RUNS_DIR, sessionId, userInput: "echo hi" });
const api = new MockExtensionAPI();
await factory(api);

const ctx = mockCtx(sessionId);

await api.fire("session_start", { type: "session_start", reason: "new" }, ctx);
await api.fire("context", { messages: [] }, ctx);
const payload = {
  model: "claude-haiku-4-5",
  messages: [{ role: "user", content: "echo hi" }],
  tools: [{ name: "read_file", description: "Read a file." }],
  system: "You are a coding agent.",
};
await api.fire("before_provider_request", { payload }, ctx);
const assistant = mockAssistantMessage();
await api.fire("message_start", { message: assistant }, ctx);
await api.fire("message_update", { message: assistant, assistantMessageEvent: { type: "text_delta", delta: "Hello" } }, ctx);
await api.fire("message_end", { message: assistant }, ctx);
await api.fire("after_provider_response", { status: 200, headers: { "x-request-id": "req-1" } }, ctx);
await api.fire(
  "tool_call",
  { type: "tool_call", toolCallId: "tc-001", toolName: "read_file", input: { path: "/home/user/project/README.md" } },
  ctx
);
await api.fire(
  "tool_result",
  { type: "tool_result", toolCallId: "tc-001", toolName: "read_file", content: [{ type: "text", text: "# README\n" }], isError: false },
  ctx
);
await api.fire("session_shutdown", { type: "session_shutdown", reason: "quit" }, ctx);

const jsonlPath = join(RUNS_DIR, "pi", `${sessionId}.jsonl`);
const content = await readFile(jsonlPath, "utf8");
const events = content.split("\n").filter((l) => l.length > 0).map((l) => JSON.parse(l));
const sessionIdFromEvent = events[0].event_id.split("-")[0];
console.log(JSON.stringify({ sessionId, sessionIdFromEvent, jsonlPath, eventCount: events.length, types: events.map((e) => e.type) }, null, 2));

