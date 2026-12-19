/*
 * extension.test.ts — drives FlowProbeExtension through a representative
 * Pi session and verifies the JSONL output against the manifest schema.
 *
 * Uses a `MockAgentContext` helper to fabricate Pi-shaped inputs (the
 * adapter is read-only and never imports Pi, so we can drive it with
 * structural fixtures). Validates the resulting events with the shared
 * flowprobe-schema validator.
 */

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { FlowProbeExtension } from "../src/extension.ts";
import type {
  PiAgentContext,
  PiAgentMessage,
  PiToolCall,
  PiToolResult,
  PiProviderRequestPayload,
  PiProviderResponse,
} from "../src/pi_types.ts";
import { mapAgentContextToSegments } from "../src/context_mapper.ts";
import type { Event, Manifest } from "../../schema/src/types.ts";
import { validateManifest } from "../../schema/src/validator.ts";

const PI_RECIPE_COMMIT = "a1f955e9f47fd3379b44f4aace65ab916c80519a";
const PI_RECIPE_NAME = "pi-coding-agent";
const PI_RECIPE_SOURCE =
  "https://github.com/earendil-works/pi/tree/a1f955e9f47fd3379b44f4aace65ab916c80519a";
const VALID_SHA = "sha256:" + "0".repeat(64);

let tmpRoot = "";

before(async () => {
  tmpRoot = await mkdtemp(join(tmpdir(), "fp-pi-ext-"));
});

after(async () => {
  if (tmpRoot) await rm(tmpRoot, { recursive: true, force: true });
});

function makeMockContext(opts: {
  messages?: PiAgentMessage[];
  systemPrompt?: string;
  systemPromptOptions?: PiAgentContext["systemPromptOptions"];
  tools?: PiAgentContext["tools"];
  cwd?: string;
} = {}): PiAgentContext {
  return {
    sessionId: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
    cwd: opts.cwd ?? "/home/user/project",
    agentDir: "/home/user/.pi/agent",
    systemPrompt:
      opts.systemPrompt ??
      "You are a coding agent. Tools: read, write. AGENTS.md rules apply.",
    messages: opts.messages ?? [],
    tools: opts.tools ?? [],
    model: { id: "claude-haiku-4-5", provider: "anthropic", maxTokens: 4096 },
    systemPromptOptions: opts.systemPromptOptions,
  };
}

function userMsg(text: string): PiAgentMessage {
  return { role: "user", content: text, timestamp: "2026-08-26T01:23:46.000Z" };
}

function assistantMsg(text: string): PiAgentMessage {
  return {
    role: "assistant",
    content: [{ type: "text", text }],
    model: "claude-haiku-4-5",
    stopReason: "end_turn",
    usage: { input: 50, output: 20 },
    timestamp: "2026-08-26T01:23:48.000Z",
  };
}

function toolResultMsg(
  toolCallId: string,
  toolName: string,
  text: string,
): PiAgentMessage {
  return {
    role: "toolResult",
    toolCallId,
    toolName,
    content: text,
    isError: false,
    timestamp: "2026-08-26T01:23:48.500Z",
  };
}

function asManifest(events: Event[]): Manifest {
  return {
    schema: "flowprobe.manifest/v1",
    session_id: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
    harness: "pi",
    harness_version: "0.42.1",
    recipe: { name: PI_RECIPE_NAME, commit: PI_RECIPE_COMMIT, source: PI_RECIPE_SOURCE },
    started_at: "2026-08-26T01:23:45.678Z",
    flow_probe_version: "0.1.0",
    environment: { model_requested: "claude-haiku-4-5", provider: "anthropic" },
    events,
  };
}

test("FlowProbeExtension: emits run_started → context_discovered → model_requested → tool_planned → tool_completed → run_finished", async () => {
  const ext = new FlowProbeExtension({
    runsDir: tmpRoot,
    sessionId: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
    userInput: "Add a flowProbeVersion field to the README.",
  });
  const ctx = makeMockContext({
    systemPromptOptions: {
      contextFiles: [
        {
          path: "/home/user/project/AGENTS.md",
          content: "Always run tests before committing.",
        },
        {
          path: "/home/user/project/CLAUDE.md",
          content: "Project-specific overrides.",
        },
      ],
      skills: [{ name: "git-commit", content: "Use Conventional Commits." }],
    },
    messages: [userMsg("Add a flowProbeVersion field to the README.")],
  });

  // 1. session start
  await ext.onSessionStart(ctx);

  // 2. context change (turn 1)
  await ext.onContextChange(ctx.messages ?? [], ctx);

  // 3. before_provider_request (sync path)
  const payload: PiProviderRequestPayload = {
    model: "claude-haiku-4-5",
    messages: [
      { role: "user", content: "Add a flowProbeVersion field to the README." },
    ],
    tools: [
      { name: "read_file", description: "Read a file from disk." },
    ],
    system: "You are a coding agent.",
  };
  // Use the async variant so we deterministically wait for the write.
  const returned = await ext.before_provider_request_async!(payload, ctx);
  assert.equal(returned, payload, "before_provider_request must pass through");

  // 4. tool call + result
  const call: PiToolCall = {
    toolCallId: "tc-001",
    toolName: "read_file",
    input: { path: "/home/user/project/README.md" },
  };
  await ext.onToolCall_async!(call, ctx);
  const toolResult: PiToolResult = {
    toolCallId: "tc-001",
    toolName: "read_file",
    content: "# README\n",
    latencyMs: 12,
  };
  await ext.onToolResult_async!(toolResult, ctx);

  // 5. model completed (emitted by adapter-side code path, here we drive
  // it via emitter indirectly by reusing the writer path).
  // For this test we call onSessionEnd directly; the harness would emit
  // model_completed via after_provider_response in real Pi.
  const ctxWithAssistant: PiAgentContext = {
    ...ctx,
    messages: [
      ...(ctx.messages ?? []),
      assistantMsg("I'll edit the README to add flowProbeVersion."),
    ],
  };

  // 6. session end
  await ext.onSessionEnd(ctxWithAssistant);

  // Verify the JSONL file exists and has the right shape.
  const jsonlPath = ext.jsonlPath();
  assert.ok(jsonlPath, "jsonlPath should be defined after onSessionStart");
  assert.ok(jsonlPath!.endsWith("01HZX3R7K0Q3F4W2M8YJBDX5PE.jsonl"));
  assert.ok(jsonlPath!.includes(`${join("pi", "")}`));

  const content = await readFile(jsonlPath!, "utf8");
  const lines = content.split("\n").filter((l) => l.length > 0);
  assert.equal(lines.length, 7, `expected 7 events, got ${lines.length}: ${content}`);

  const events = lines.map((l) => JSON.parse(l)) as Event[];
  assert.equal(events[0]!.type, "run_started");
  assert.equal(events[events.length - 1]!.type, "run_finished");

  // context_discovered is emitted in two buckets: one for system files
  // (AGENTS.md + CLAUDE.md + skill + system prompt), one for user.
  const cdEvents = events.filter((e) => e.type === "context_discovered");
  assert.ok(cdEvents.length >= 2, `expected ≥2 context_discovered events, got ${cdEvents.length}`);

  // model_requested payload includes messages_count / tools_count /
  // system_prompt_hash and references segments.
  const mr = events.find((e) => e.type === "model_requested");
  assert.ok(mr, "expected a model_requested event");
  if (mr && mr.type === "model_requested") {
    assert.equal(mr.payload.messages_count, 1);
    assert.equal(mr.payload.tools_count, 1);
    assert.match(mr.payload.system_prompt_hash, /^sha256:[0-9a-f]{64}$/);
    assert.ok(mr.payload.segments.length > 0);
  }

  // tool_planned has the expected shape.
  const tp = events.find((e) => e.type === "tool_planned");
  assert.ok(tp, "expected a tool_planned event");
  if (tp && tp.type === "tool_planned") {
    assert.equal(tp.payload.tool_call_id, "tc-001");
    assert.equal(tp.payload.tool_name, "read_file");
    assert.equal(tp.payload.risk_class, "read");
    assert.match(tp.payload.arguments_redacted.hash, /^sha256:[0-9a-f]{64}$/);
  }

  // tool_completed references the same call_id and reports ok status.
  const tc = events.find((e) => e.type === "tool_completed");
  assert.ok(tc, "expected a tool_completed event");
  if (tc && tc.type === "tool_completed") {
    assert.equal(tc.payload.tool_call_id, "tc-001");
    assert.equal(tc.payload.status, "ok");
    assert.ok(tc.payload.latency_ms >= 0);
  }

  // Schema validation: the assembled manifest (just the events) must
  // validate against the shared JSON Schema.
  const result = validateManifest(asManifest(events));
  assert.equal(
    result.valid,
    true,
    `expected schema-valid manifest; got ${JSON.stringify(result, null, 2)}`,
  );
});

test("FlowProbeExtension: read-only — before_provider_request returns payload unchanged", async () => {
  const ext = new FlowProbeExtension({
    runsDir: tmpRoot,
    sessionId: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
  });
  const ctx = makeMockContext();
  await ext.onSessionStart(ctx);
  const payload = { model: "m", messages: [] };
  const out = await ext.before_provider_request_async!(payload, ctx);
  assert.equal(out, payload);
});

test("FlowProbeExtension: read-only — before_provider_headers returns headers unchanged", () => {
  const ext = new FlowProbeExtension({
    runsDir: tmpRoot,
    sessionId: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
  });
  const ctx = makeMockContext();
  const headers = { "x-anthropic-version": "2023-06-01", "content-type": "application/json" };
  const out = ext.before_provider_headers!(headers, ctx);
  assert.equal(out, headers);
});

test("FlowProbeExtension: read-only — onContextChange returns messages unchanged", async () => {
  const ext = new FlowProbeExtension({
    runsDir: tmpRoot,
    sessionId: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
  });
  const ctx = makeMockContext({ messages: [userMsg("hi")] });
  await ext.onSessionStart(ctx);
  const out = await ext.onContextChange!(ctx.messages ?? [], ctx);
  assert.deepEqual([...out], [...(ctx.messages ?? [])]);
});

test("FlowProbeExtension: read-only — onToolCall / onToolResult return inputs unchanged", async () => {
  const ext = new FlowProbeExtension({
    runsDir: tmpRoot,
    sessionId: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
  });
  const ctx = makeMockContext();
  await ext.onSessionStart(ctx);
  const call: PiToolCall = { toolCallId: "tc", toolName: "read_file", input: { x: 1 } };
  const outCall = await ext.onToolCall_async!(call, ctx);
  assert.equal(outCall, call);
  const result: PiToolResult = { toolCallId: "tc", toolName: "read_file", content: "ok" };
  const outRes = await ext.onToolResult_async!(result, ctx);
  assert.equal(outRes, result);
});

test("FlowProbeExtension: AGENTS.md segment carries source=agents_md and tier=2", async () => {
  const ctx = makeMockContext({
    systemPromptOptions: {
      contextFiles: [
        {
          path: "/repo/AGENTS.md",
          content: "Always run tests before committing.",
        },
      ],
    },
  });
  const segments = mapAgentContextToSegments(ctx);
  const agents = segments.find((s) => s.source === "agents_md");
  assert.ok(agents, `expected an agents_md segment, got: ${JSON.stringify(segments.map((s) => s.source))}`);
  assert.equal(agents!.role_and_priority.tier, 2);
  assert.equal(agents!.role_and_priority.trust, "system");
  assert.equal(agents!.sensitivity, "public");
  assert.match(agents!.provenance.content_hash, /^sha256:[0-9a-f]{64}$/);
  assert.match(agents!.provenance.uri, /^file:\/\/.+AGENTS\.md$/);
});

test("FlowProbeExtension: timestamps in the emitted JSONL are strictly non-decreasing", async () => {
  const ext = new FlowProbeExtension({
    runsDir: tmpRoot,
    sessionId: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
  });
  const ctx = makeMockContext({
    systemPromptOptions: {
      contextFiles: [{ path: "/repo/AGENTS.md", content: "rules" }],
    },
    messages: [userMsg("hi")],
  });
  await ext.onSessionStart(ctx);
  await ext.onContextChange!(ctx.messages ?? [], ctx);
  await ext.before_provider_request_async!({ model: "m", messages: [] }, ctx);
  await ext.onToolCall_async!({ toolCallId: "tc", toolName: "read", input: {} }, ctx);
  await ext.onToolResult_async!({ toolCallId: "tc", toolName: "read", content: "ok" }, ctx);
  await ext.onSessionEnd(ctx);

  const content = await readFile(ext.jsonlPath()!, "utf8");
  const events = content
    .split("\n")
    .filter((l) => l.length > 0)
    .map((l) => JSON.parse(l)) as Array<{ ts_ns: number }>;
  for (let i = 1; i < events.length; i++) {
    assert.ok(
      events[i]!.ts_ns >= events[i - 1]!.ts_ns,
      `ts_ns went backwards at index ${i}: ${events[i - 1]!.ts_ns} → ${events[i]!.ts_ns}`,
    );
  }
});

test("FlowProbeExtension: tool_result with isError maps to status=error", async () => {
  const ext = new FlowProbeExtension({
    runsDir: tmpRoot,
    sessionId: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
  });
  const ctx = makeMockContext();
  await ext.onSessionStart(ctx);
  await ext.onToolCall_async!({ toolCallId: "tc-err", toolName: "bash", input: { c: "ls" } }, ctx);
  await ext.onToolResult_async!(
    { toolCallId: "tc-err", toolName: "bash", content: "fail", isError: true },
    ctx,
  );
  await ext.onSessionEnd(ctx);

  const content = await readFile(ext.jsonlPath()!, "utf8");
  const tc = (content
    .split("\n")
    .filter((l) => l.length > 0)
    .map((l) => JSON.parse(l)) as Event[]).find(
    (e) => e.type === "tool_completed",
  );
  assert.ok(tc && tc.type === "tool_completed");
  if (tc && tc.type === "tool_completed") {
    assert.equal(tc.payload.status, "error");
  }
});

test("FlowProbeExtension: name property is 'flowprobe'", () => {
  const ext = new FlowProbeExtension({ runsDir: tmpRoot });
  assert.equal(ext.name, "flowprobe");
});

test("FlowProbeExtension: requires runsDir", () => {
  assert.throws(
    () =>
      new FlowProbeExtension({
        runsDir: "",
      }),
    /runsDir/,
  );
});

test("FlowProbeExtension: onSessionEnd is idempotent (only first call emits run_finished)", async () => {
  const ext = new FlowProbeExtension({
    runsDir: tmpRoot,
    sessionId: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
  });
  const ctx = makeMockContext();
  await ext.onSessionStart(ctx);
  await ext.onSessionEnd(ctx);
  await ext.onSessionEnd(ctx); // second call should be a no-op
  const content = await readFile(ext.jsonlPath()!, "utf8");
  const finishes = content
    .split("\n")
    .filter((l) => l.length > 0)
    .map((l) => JSON.parse(l))
    .filter((e: Event) => e.type === "run_finished");
  assert.equal(finishes.length, 1);
});

test("FlowProbeExtension: extension state survives multiple model_requested cycles", async () => {
  const ext = new FlowProbeExtension({
    runsDir: tmpRoot,
    sessionId: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
  });
  const ctx = makeMockContext({ messages: [userMsg("first")] });
  await ext.onSessionStart(ctx);
  await ext.before_provider_request_async!({ model: "m", messages: [] }, ctx);
  await ext.before_provider_request_async!({ model: "m", messages: [] }, ctx);
  await ext.onSessionEnd(ctx);
  const content = await readFile(ext.jsonlPath()!, "utf8");
  const mrs = content
    .split("\n")
    .filter((l) => l.length > 0)
    .map((l) => JSON.parse(l))
    .filter((e: Event) => e.type === "model_requested");
  assert.equal(mrs.length, 2);
  // request_ids should differ between turns.
  const ids = new Set(mrs.map((e: { payload: { request_id: string } }) => e.payload.request_id));
  assert.equal(ids.size, 2);
});
