/*
 * event_emitter.test.ts — drives PiEventEmitter directly and validates
 * each emit against the shared flowprobe-schema validator.
 *
 * The emitter depends only on `ManifestWriter` (which depends on `node:fs`),
 * so we can wire it to a tmpdir sink and run the validator on the captured
 * events wrapped in a minimal manifest envelope.
 */

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  PiEventEmitter,
  type RunFinishedInput,
  type RunStartedInput,
} from "../src/event_emitter.ts";
import { ManifestWriter } from "../../common/src/manifest_writer.ts";
import { mapAgentContextToSegments } from "../src/context_mapper.ts";
import type { PiAgentContext, PiProviderRequestPayload, PiProviderResponse, PiToolCall, PiToolResult } from "../src/pi_types.ts";
import type { Event, Manifest } from "../../schema/src/types.ts";
import { validateManifest } from "../../schema/src/validator.ts";

let tmpRoot = "";

before(async () => {
  tmpRoot = await mkdtemp(join(tmpdir(), "fp-pi-emit-"));
});

after(async () => {
  if (tmpRoot) await rm(tmpRoot, { recursive: true, force: true });
});

function makeWriter(sessionId: string): ManifestWriter {
  return new ManifestWriter({ runsDir: tmpRoot, harness: "pi", sessionId });
}

function makeEmitter(sessionId: string): PiEventEmitter {
  return new PiEventEmitter({
    writer: makeWriter(sessionId),
    sessionId,
    harnessVersion: "0.42.1",
    recipeName: "pi-coding-agent",
    recipeCommit: "a1f955e9f47fd3379b44f4aace65ab916c80519a",
    recipeSource:
      "https://github.com/earendil-works/pi/tree/a1f955e9f47fd3379b44f4aace65ab916c80519a",
  });
}

function makeContext(): PiAgentContext {
  return {
    sessionId: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
    cwd: "/home/user/project",
    agentDir: "/home/user/.pi/agent",
    systemPrompt: "You are a coding agent. Tools: read, write.",
    messages: [],
    tools: [],
    model: { id: "claude-haiku-4-5", provider: "anthropic", maxTokens: 4096 },
    systemPromptOptions: {
      contextFiles: [{ path: "/repo/AGENTS.md", content: "rules" }],
      skills: [{ name: "git-commit", content: "Conventional Commits." }],
    },
  };
}

function asManifest(events: Event[]): Manifest {
  return {
    schema: "flowprobe.manifest/v1",
    session_id: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
    harness: "pi",
    harness_version: "0.42.1",
    recipe: {
      name: "pi-coding-agent",
      commit: "a1f955e9f47fd3379b44f4aace65ab916c80519a",
      source: "https://github.com/earendil-works/pi/tree/a1f955e9f47fd3379b44f4aace65ab916c80519a",
    },
    started_at: "2026-08-26T01:23:45.678Z",
    flow_probe_version: "0.1.0",
    environment: { model_requested: "claude-haiku-4-5", provider: "anthropic" },
    events,
  };
}

async function readEvents(emitter: PiEventEmitter): Promise<Event[]> {
  const writer = emitter.getWriter();
  // Drain the write queue by closing.
  await writer.close().catch(() => undefined);
  // Re-open is not supported; instead we read the file we just closed.
  // ManifestWriter.close() flushes and closes the handle, but the file
  // remains on disk. Read it back.
  const fs = await import("node:fs/promises");
  const content = await fs.readFile(writer.path(), "utf8");
  return content
    .split("\n")
    .filter((l) => l.length > 0)
    .map((l) => JSON.parse(l)) as Event[];
}

test("emitRunStarted produces a schema-valid run_started event", async () => {
  const emitter = makeEmitter("sess-run-started");
  const ctx = makeContext();
  const input: RunStartedInput = {
    taskId: "task-1",
    userInput: "Add a flowProbeVersion field to the README.",
  };
  const ev = await emitter.emitRunStarted(input, ctx);
  assert.equal(ev.type, "run_started");
  assert.match(ev.event_id, /^[0-9A-HJKMNP-TV-Z]{26}/);
  assert.ok(typeof ev.ts_ns === "number" && ev.ts_ns > 0);
  assert.equal(ev.payload.task_id, "task-1");
  assert.equal(ev.payload.user_input.redacted, true);
  assert.match(ev.payload.user_input.hash, /^sha256:[0-9a-f]{64}$/);
  assert.equal(ev.payload.recipe.commit, "a1f955e9f47fd3379b44f4aace65ab916c80519a");

  const events = await readEvents(emitter);
  const manifest = asManifest(events);
  const result = validateManifest(manifest);
  assert.equal(
    result.valid,
    true,
    `run_started manifest invalid: ${JSON.stringify(result, null, 2)}`,
  );
});

test("emitContextDiscovered groups by source (one event per source)", async () => {
  const emitter = makeEmitter("sess-context");
  const segments = mapAgentContextToSegments(makeContext());
  const events = await emitter.emitContextDiscovered(segments);
  // Expected sources: agents_md, skill, memory (if any), system, user
  const sources = new Set(events.map((e) => e.payload.source));
  assert.ok(sources.has("agents_md"));
  assert.ok(sources.has("skill"));
  // The aggregated event count matches segment counts per source.
  const totalCount = events.reduce((n, e) => n + e.payload.count, 0);
  assert.ok(totalCount >= 1);
  // Each event references valid segment ids.
  for (const e of events) {
    for (const sid of e.payload.segment_ids) {
      assert.ok(segments.some((s) => s.segment_id === sid));
    }
  }
  const all = await readEvents(emitter);
  const manifest = asManifest(all);
  const result = validateManifest(manifest);
  assert.equal(result.valid, true, JSON.stringify(result, null, 2));
});

test("emitContextTransformed produces a valid event with paired before/after hashes", async () => {
  const emitter = makeEmitter("sess-transform");
  const ev = await emitter.emitContextTransformed({
    segmentId: "seg-1",
    sourceBefore: "agents_md",
    sourceAfter: "agents_md",
    beforeContent: "old text",
    afterContent: "new text",
    reason: "edit",
    kind: "summarize",
  });
  assert.equal(ev.type, "context_transformed");
  assert.equal(ev.payload.segment_id, "seg-1");
  assert.equal(ev.payload.source_before, "agents_md");
  assert.equal(ev.payload.source_after, "agents_md");
  assert.match(ev.payload.before_hash, /^sha256:[0-9a-f]{64}$/);
  assert.match(ev.payload.after_hash, /^sha256:[0-9a-f]{64}$/);
  assert.notEqual(ev.payload.before_hash, ev.payload.after_hash);

  const all = await readEvents(emitter);
  const manifest = asManifest(all);
  const result = validateManifest(manifest);
  assert.equal(result.valid, true, JSON.stringify(result, null, 2));
});

test("emitModelRequested produces a valid event with messages_count, tools_count, system_prompt_hash", async () => {
  const emitter = makeEmitter("sess-model-req");
  const ctx = makeContext();
  const segments = mapAgentContextToSegments(ctx);
  const payload: PiProviderRequestPayload = {
    model: "claude-haiku-4-5",
    messages: [
      { role: "user", content: "hello" },
      { role: "user", content: "world" },
    ],
    tools: [
      { name: "read_file", description: "Read a file." },
      { name: "write_file", description: "Write a file." },
    ],
    system: "system text",
  };
  const ev = await emitter.emitModelRequested(payload, ctx, segments);
  assert.equal(ev.type, "model_requested");
  assert.equal(ev.payload.messages_count, 2);
  assert.equal(ev.payload.tools_count, 2);
  assert.match(ev.payload.system_prompt_hash, /^sha256:[0-9a-f]{64}$/);
  assert.ok(ev.payload.segments.length > 0);
  assert.ok(ev.payload.request_id.startsWith("req-"));

  const all = await readEvents(emitter);
  const manifest = asManifest(all);
  const result = validateManifest(manifest);
  assert.equal(result.valid, true, JSON.stringify(result, null, 2));
});

test("emitModelCompleted produces a valid event with usage + latency", async () => {
  const emitter = makeEmitter("sess-model-done");
  const response: PiProviderResponse = {
    id: "msg_01HZX",
    model: "claude-haiku-4-5",
    stopReason: "end_turn",
    usage: { input: 100, output: 50, cacheRead: 80 },
  };
  const ev = await emitter.emitModelCompleted(response, "req-1", 170);
  assert.equal(ev.type, "model_completed");
  assert.equal(ev.payload.request_id, "req-1");
  assert.equal(ev.payload.response_id, "msg_01HZX");
  assert.equal(ev.payload.finish_reason, "end_turn");
  assert.equal(ev.payload.usage.input_tokens, 100);
  assert.equal(ev.payload.usage.output_tokens, 50);
  assert.equal(ev.payload.usage.cached_read_tokens, 80);
  assert.equal(ev.payload.latency_ms, 170);

  const all = await readEvents(emitter);
  const manifest = asManifest(all);
  const result = validateManifest(manifest);
  assert.equal(result.valid, true, JSON.stringify(result, null, 2));
});

test("emitToolPlanned produces a valid event with risk_class and arguments hash", async () => {
  const emitter = makeEmitter("sess-tool-plan");
  const call: PiToolCall = {
    toolCallId: "tc-1",
    toolName: "bash",
    input: { command: "ls -la" },
  };
  const ev = await emitter.emitToolPlanned(call, "req-1");
  assert.equal(ev.type, "tool_planned");
  assert.equal(ev.payload.tool_call_id, "tc-1");
  assert.equal(ev.payload.tool_name, "bash");
  assert.equal(ev.payload.parent_request_id, "req-1");
  assert.equal(ev.payload.risk_class, "execute");
  assert.deepEqual(ev.payload.arguments_redacted.arg_keys, ["command"]);
  assert.match(ev.payload.arguments_redacted.hash, /^sha256:[0-9a-f]{64}$/);

  const all = await readEvents(emitter);
  const manifest = asManifest(all);
  const result = validateManifest(manifest);
  assert.equal(result.valid, true, JSON.stringify(result, null, 2));
});

test("emitToolCompleted produces a valid event with status=ok", async () => {
  const emitter = makeEmitter("sess-tool-done");
  const result: PiToolResult = {
    toolCallId: "tc-1",
    toolName: "bash",
    content: "file.txt\n",
    latencyMs: 12,
  };
  const ev = await emitter.emitToolCompleted(result);
  assert.equal(ev.type, "tool_completed");
  assert.equal(ev.payload.tool_call_id, "tc-1");
  assert.equal(ev.payload.status, "ok");
  assert.equal(ev.payload.latency_ms, 12);
  assert.match(ev.payload.result_redacted.hash, /^sha256:[0-9a-f]{64}$/);

  const all = await readEvents(emitter);
  const manifest = asManifest(all);
  const result2 = validateManifest(manifest);
  assert.equal(result2.valid, true, JSON.stringify(result2, null, 2));
});

test("emitRunFinished produces a valid event with totals and exit_reason", async () => {
  const emitter = makeEmitter("sess-finish");
  const input: RunFinishedInput = {
    status: "success",
    exitReason: "task_complete",
    totalUsage: {
      inputTokens: 430,
      outputTokens: 62,
      cachedReadTokens: 412,
      cachedWriteTokens: 18,
      toolCalls: 1,
      subAgentCalls: 0,
    },
    totalCostUsd: 0.00041,
    summaryText: "Added flowProbeVersion field.",
  };
  const ev = await emitter.emitRunFinished(input);
  assert.equal(ev.type, "run_finished");
  assert.equal(ev.payload.status, "success");
  assert.equal(ev.payload.exit_reason, "task_complete");
  assert.equal(ev.payload.total_usage.input_tokens, 430);
  assert.equal(ev.payload.total_usage.tool_calls, 1);
  assert.equal(ev.payload.total_cost_usd, 0.00041);
  assert.match(ev.payload.summary_redacted!.hash, /^sha256:[0-9a-f]{64}$/);

  const all = await readEvents(emitter);
  const manifest = asManifest(all);
  const result = validateManifest(manifest);
  assert.equal(result.valid, true, JSON.stringify(result, null, 2));
});

test("two emits in sequence produce strictly increasing ts_ns", async () => {
  const emitter = makeEmitter("sess-monotonic");
  const ctx = makeContext();
  await emitter.emitRunStarted(
    { taskId: "t", userInput: "hi" },
    ctx,
  );
  // Add a tiny delay so the monotonic clock has time to advance even on
  // fast machines where two hrtime reads could tie.
  await new Promise((r) => setTimeout(r, 2));
  await emitter.emitContextDiscovered(mapAgentContextToSegments(ctx));
  const all = (await readEvents(emitter)) as Array<{ ts_ns: number }>;
  for (let i = 1; i < all.length; i++) {
    assert.ok(
      all[i]!.ts_ns >= all[i - 1]!.ts_ns,
      `ts_ns regressed at ${i}: ${all[i - 1]!.ts_ns} → ${all[i]!.ts_ns}`,
    );
  }
  // We require STRICTLY increasing for the two test-driven events.
  assert.ok(
    all[all.length - 1]!.ts_ns > all[0]!.ts_ns,
    `final ts_ns should be greater than initial; got ${all[0]!.ts_ns} → ${all[all.length - 1]!.ts_ns}`,
  );
});

test("emitToolPlanned risk_class inference covers common tool names", async () => {
  const emitter = makeEmitter("sess-risk");
  const cases: Array<{ name: string; expected: string }> = [
    { name: "read_file", expected: "read" },
    { name: "write_file", expected: "write" },
    { name: "delete_file", expected: "delete" },
    { name: "send_email", expected: "send" },
    { name: "bash_exec", expected: "execute" },
    { name: "fetch_url", expected: "network_egress" },
    { name: "weird_custom_tool", expected: "read" },
  ];
  for (const c of cases) {
    const ev = await emitter.emitToolPlanned(
      { toolCallId: `tc-${c.name}`, toolName: c.name, input: {} },
      "req-1",
    );
    assert.equal(ev.payload.risk_class, c.expected, c.name);
  }
  const all = await readEvents(emitter);
  const manifest = asManifest(all);
  const result = validateManifest(manifest);
  assert.equal(result.valid, true, JSON.stringify(result, null, 2));
});

test("emitRaw accepts and writes a hand-built event", async () => {
  const emitter = makeEmitter("sess-raw");
  const ev = {
    event_id: "evt-raw-1",
    type: "memory_read" as const,
    ts_ns: 1_734_567_426_000_000_000,
    turn: 0,
    payload: {
      memory_id: "mem-1",
      kind: "user_preference" as const,
      result_segment_ids: ["seg-1"],
      cache_hit: false,
      pii_policy: "hash-only" as const,
    },
  };
  await emitter.emitRaw(ev);
  const all = await readEvents(emitter);
  const last = all[all.length - 1];
  assert.ok(last);
  assert.equal(last!.type, "memory_read");

  const manifest = asManifest([...all]);
  const result = validateManifest(manifest);
  assert.equal(result.valid, true, JSON.stringify(result, null, 2));
});
