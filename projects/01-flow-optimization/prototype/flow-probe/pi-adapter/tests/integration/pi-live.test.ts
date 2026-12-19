/*
 * pi-live.test.ts — Scenario C integration test from runs/pi/feasibility-report.md §6.
 *
 * Goal: verify that `makeFlowProbeFactory(...)` produces a Pi-compatible
 * factory that, when invoked with an ExtensionAPI-shaped object, registers
 * every Pi lifecycle hook we care about and routes them to the right
 * FlowProbeExtension methods. The test does NOT import real Pi code
 * (offline constraint, see feasibility-report §1): it drives a hand-rolled
 * `MockExtensionAPI` that records every `on(event, handler)` call, then
 * fires the recorded handlers and asserts that the JSONL written by
 * FlowProbeExtension contains the expected event sequence.
 *
 * The mock here is intentionally richer than the synthetic test in
 * `extension.test.ts`: it simulates Pi's actual event order
 * (session_start → context → before_provider_request → message_start →
 * message_update → message_end → after_provider_response → tool_call →
 * tool_result → session_shutdown) so we can prove the shim wires the
 * D2 events (message_*, after_provider_response) correctly.
 */

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { makeFlowProbeFactory, type FlowProbeExtensionAPI, type FlowProbePiCtx } from "../../src/pi_extension_factory.ts";
import { ulid } from "../../../common/src/hash.js";
import type { Event } from "../../../schema/src/types.ts";
import { validateManifest } from "../../../schema/src/validator.ts";
const PI_RECIPE_COMMIT = "a1f955e9f47fd3379b44f4aace65ab916c80519a";
const PI_RECIPE_NAME = "pi-coding-agent";
const PI_RECIPE_SOURCE =
  "https://github.com/earendil-works/pi/tree/a1f955e9f47fd3379b44f4aace65ab916c80519a";

let tmpRoot = "";

before(async () => {
  tmpRoot = await mkdtemp(join(tmpdir(), "fp-pi-live-"));
});

after(async () => {
  if (tmpRoot) await rm(tmpRoot, { recursive: true, force: true });
});

/** Records every `on(event, handler)` call so the test can replay the
 *  handlers in Pi's natural event order without depending on real Pi. */
class MockExtensionAPI implements FlowProbeExtensionAPI {
  readonly handlers = new Map<string, Array<(event: unknown, ctx: FlowProbePiCtx) => unknown>>();
  on(event: string, handler: (event: unknown, ctx: FlowProbePiCtx) => unknown): void {
    const arr = this.handlers.get(event) ?? [];
    arr.push(handler);
    this.handlers.set(event, arr);
  }
  /** Fire the first handler registered for `event` and return its awaited result. */
  async fire<T = unknown>(event: string, payload: unknown, ctx: FlowProbePiCtx = mockCtx("01HZX")): Promise<T | void> {
    const arr = this.handlers.get(event);
    if (!arr || arr.length === 0) return undefined;
    const fn = arr[0]!;
    return await fn(payload, ctx) as T | void;
  }
}

function mockCtx(sessionId: string): FlowProbePiCtx {
  // The shim's `mapAgentContext` reads only `cwd`, `sessionId`,
  // `getSystemPrompt`, and `model.{id,name,provider,maxTokens}`. We return
  // exactly those to keep the test self-contained.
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

function mockAssistantMessage(extra: Record<string, unknown> = {}) {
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

/** Per-test session id. Using a single session across tests would let
 *  earlier writes bleed into later tests because FlowProbeExtension's
 *  ManifestWriter appends to one file per (runsDir, harness, sessionId). */
function uniqueSessionId(_label: string): string {
  // The schema requires a strict ULID (Crockford base32, no I/L/O/U) or UUIDv7.
  // Reuse common/hash.ts::ulid() so we are schema-conformant.
  return ulid();
}

test("makeFlowProbeFactory: registers all 11 Pi lifecycle hooks (7 originals + 4 D2)", async () => {
  const sessionId = uniqueSessionId("reg");
  const factory = makeFlowProbeFactory({
    runsDir: tmpRoot,
    sessionId,
    userInput: "ping",
  });
  const api = new MockExtensionAPI();
  await factory(api);

  // Original 7.
  for (const ev of [
    "session_start",
    "context",
    "before_provider_request",
    "before_provider_headers",
    "tool_call",
    "tool_result",
    "session_shutdown",
  ]) {
    assert.ok(
      api.handlers.has(ev) && api.handlers.get(ev)!.length === 1,
      `expected ${ev} handler to be registered once`,
    );
  }

  // D2 (this commit): message_*, after_provider_response.
  for (const ev of [
    "message_start",
    "message_update",
    "message_end",
    "after_provider_response",
  ]) {
    assert.ok(
      api.handlers.has(ev) && api.handlers.get(ev)!.length === 1,
      `expected D2 ${ev} handler to be registered once`,
    );
  }

  // Total count must be 11.
  let total = 0;
  for (const arr of api.handlers.values()) total += arr.length;
  assert.equal(total, 11, `expected 11 handlers, got ${total}`);
});

test("makeFlowProbeFactory: drives a full Pi-like session and writes a valid JSONL", async () => {
  const sessionId = uniqueSessionId("full");
  const factory = makeFlowProbeFactory({
    runsDir: tmpRoot,
    sessionId,
    userInput: "echo hi",
  });
  const api = new MockExtensionAPI();
  await factory(api);

  const ctx = mockCtx(sessionId);

  // 1. session_start
  await api.fire("session_start", { type: "session_start", reason: "new" }, ctx);

  // 2. context (one user message)
  await api.fire("context", { messages: [] }, ctx);

  // 3. before_provider_request — pass through.
  const payload = {
    model: "claude-haiku-4-5",
    messages: [{ role: "user", content: "echo hi" }],
    tools: [{ name: "read_file", description: "Read a file." }],
    system: "You are a coding agent.",
  };
  const returned = await api.fire("before_provider_request", { payload }, ctx);
  assert.equal(returned, payload, "shim must pass payload through");

  // 4. message_start / message_update / message_end (D2) — only message_end
  //    should produce a model_completed event because the message is the
  //    assistant response.
  const assistant = mockAssistantMessage();
  await api.fire("message_start", { message: assistant }, ctx);
  await api.fire(
    "message_update",
    { message: assistant, assistantMessageEvent: { type: "text_delta", delta: "Hello" } },
    ctx,
  );
  await api.fire("message_end", { message: assistant }, ctx);

  // 5. after_provider_response (D2) — payload only carries status/headers.
  await api.fire(
    "after_provider_response",
    { status: 200, headers: { "x-request-id": "req-1" } },
    ctx,
  );

  // 6. tool_call / tool_result (a single read_file cycle).
  const toolCallEvent = {
    type: "tool_call" as const,
    toolCallId: "tc-001",
    toolName: "read_file",
    input: { path: "/home/user/project/README.md" },
  };
  await api.fire("tool_call", toolCallEvent, ctx);
  await api.fire(
    "tool_result",
    {
      type: "tool_result" as const,
      toolCallId: "tc-001",
      toolName: "read_file",
      content: [{ type: "text", text: "# README\n" }],
      isError: false,
    },
    ctx,
  );

  // 7. session_shutdown.
  await api.fire(
    "session_shutdown",
    { type: "session_shutdown", reason: "quit" },
    ctx,
  );

  // Find THIS test's JSONL file.
  const jsonlPath = await findJsonlFor(tmpRoot, sessionId);
  assert.ok(jsonlPath, `FlowProbeExtension should have written a JSONL. sessionId=${sessionId} expected=${join(tmpRoot, "pi", `${sessionId}.jsonl`)}`);

  const content = await readFile(jsonlPath!, "utf8");
  const events = content
    .split("\n")
    .filter((l) => l.length > 0)
    .map((l) => JSON.parse(l)) as Event[];

  // Expect the canonical sequence plus the D2-emitted model_completed.
  const types = events.map((e) => e.type);
  assert.equal(types[0], "run_started");
  assert.ok(types.includes("context_discovered"));
  assert.ok(types.includes("model_requested"));
  // Exactly one model_completed (from message_end). The shim does NOT
  // double-emit model_completed on after_provider_response because the
  // hook is a no-op by default (extension.ts:onAfterProviderResponse).
  const completions = events.filter((e) => e.type === "model_completed");
  assert.equal(completions.length, 1, `expected exactly 1 model_completed, got ${completions.length}`);
  assert.ok(types.includes("tool_planned"));
  assert.ok(types.includes("tool_completed"));
  assert.equal(types[types.length - 1], "run_finished");

  // The model_completed must reference the request_id from the model_requested.
  const mr = events.find((e) => e.type === "model_requested");
  const mc = completions[0]!;
  if (mr && mr.type === "model_requested" && mc.type === "model_completed") {
    assert.equal(mc.payload.request_id, mr.payload.request_id);
    // usage flowed from the assistant message through onMessageEnd.
    assert.equal(mc.payload.usage.input_tokens, 50);
    assert.equal(mc.payload.usage.output_tokens, 12);
    assert.equal(mc.payload.model_actual, "claude-haiku-4-5");
    assert.ok(mc.payload.latency_ms >= 0);
  }

  // Schema-validate the assembled manifest.
  const manifest = {
    schema: "flowprobe.manifest/v1" as const,
    session_id: sessionId,
    harness: "pi" as const,
    harness_version: "0.42.1",
    recipe: { name: PI_RECIPE_NAME, commit: PI_RECIPE_COMMIT, source: PI_RECIPE_SOURCE },
    started_at: "2026-08-26T01:23:45.678Z",
    flow_probe_version: "0.1.0",
    events,
  };
  const result = validateManifest(manifest);
  assert.equal(
    result.valid,
    true,
    `expected schema-valid manifest; got ${JSON.stringify(result, null, 2)}`,
  );
});

test("makeFlowProbeFactory: message_start / message_update are no-ops (no 15th event type)", async () => {
  const sessionId = uniqueSessionId("noop");
  const factory = makeFlowProbeFactory({
    runsDir: tmpRoot,
    sessionId,
  });
  const api = new MockExtensionAPI();
  await factory(api);
  const ctx = mockCtx(sessionId);
  await api.fire("session_start", { type: "session_start", reason: "new" }, ctx);
  await api.fire("message_start", { message: { role: "user" } }, ctx);
  await api.fire("message_update", { message: { role: "assistant" }, assistantMessageEvent: {} }, ctx);
  await api.fire("message_end", { message: { role: "user" } }, ctx); // non-assistant → no-op
  await api.fire("session_shutdown", { type: "session_shutdown", reason: "quit" }, ctx);

  const jsonlPath = await findJsonlFor(tmpRoot, sessionId);
  assert.ok(jsonlPath);
  const content = await readFile(jsonlPath!, "utf8");
  const events = content
    .split("\n")
    .filter((l) => l.length > 0)
    .map((l) => JSON.parse(l)) as Event[];
  // No model_completed should have been emitted (the message_end was filtered
  // out because role !== "assistant"; before_provider_request was never
  // fired either).
  const completions = events.filter((e) => e.type === "model_completed");
  assert.equal(completions.length, 0);
});
async function findJsonlFor(runsDir: string, sessionId: string): Promise<string | null> {
  // ManifestWriter writes to <runsDir>/pi/<sessionId>.jsonl (see common/manifest_writer).
  const candidate = join(runsDir, "pi", `${sessionId}.jsonl`);
  try {
    await readFile(candidate);
    return candidate;
  } catch {
    return null;
  }
}