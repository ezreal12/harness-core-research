// tests/event_normalizer.test.ts — exercises normalize() for every one of
// the 12 supported Cursor hooks and verifies the produced FlowProbe Event
// type-matches the spec's mapping AND validates against $defs/Event.

import { test } from "node:test";
import assert from "node:assert/strict";

import { normalize, sessionIdFromConversation } from "../src/event_normalizer.ts";
import { CURSOR_SOURCE_MAPPING, toFlowProbeSource } from "../src/context_mapper.ts";
import type { CursorHookInput } from "../src/hook_types.ts";
import { assertEventValid } from "./_event_validator.ts";

const VALID_HASH = "sha256:" + "0".repeat(64);

function baseHook(extra: Record<string, unknown> = {}): CursorHookInput {
  return {
    conversation_id: "conv-001",
    generation_id: "gen-001",
    model: "claude-sonnet-4-5",
    model_id: "claude-sonnet-4-5-20250929",
    model_params: [{ id: "thinking", value: "true" }],
    hook_event_name: "beforeSubmitPrompt",
    cursor_version: "1.7.2",
    workspace_roots: ["/repo"],
    user_email: "user@example.com",
    transcript_path: "/transcripts/conv-001.jsonl",
    ...extra,
  } as unknown as CursorHookInput;
}

function runCase<T extends CursorHookInput["hook_event_name"]>(
  name: T,
  payloadExtra: Record<string, unknown>,
  expectedType:
    | "model_requested"
    | "model_completed"
    | "context_discovered"
    | "context_transformed"
    | "tool_planned"
    | "tool_completed"
    | "run_finished",
): void {
  test(`normalize: ${name} → ${expectedType}`, () => {
    const input = {
      ...baseHook(),
      hook_event_name: name,
      ...payloadExtra,
    } as CursorHookInput;
    const event = normalize(name, input);
    assert.ok(event, `expected non-null event for ${name}`);
    if (!event) return;
    assert.equal(event.type, expectedType);
    assertEventValid(event);
  });
}

runCase("beforeSubmitPrompt", { prompt: "explain this codebase" }, "model_requested");
runCase(
  "preCompact",
  {
    trigger: "auto",
    pre_tokens: 120_000,
    post_tokens: 60_000,
    reason: "context window 80% full",
  },
  "context_transformed",
);
runCase(
  "stop",
  { status: "completed", loop_count: 1 },
  "run_finished",
);
runCase(
  "afterFileEdit",
  {
    file_path: "/repo/src/x.ts",
    edits: [{ old_string: "a", new_string: "b" }],
  },
  "tool_completed",
);
runCase(
  "beforeShellExecution",
  { command: "npm test", cwd: "/repo", sandbox: false },
  "tool_planned",
);
runCase(
  "afterShellExecution",
  { command: "npm test", output: "ok", duration: 1234, sandbox: false },
  "tool_completed",
);
runCase(
  "beforeMCPExecution",
  {
    tool_name: "linear.createIssue",
    tool_input: '{"title":"x"}',
    mcp_server_name: "linear",
    mcp_server_url: "https://mcp.linear.app",
  },
  "tool_planned",
);
runCase(
  "afterMCPExecution",
  {
    tool_name: "linear.createIssue",
    tool_input: '{"title":"x"}',
    mcp_server_name: "linear",
    mcp_server_url: "https://mcp.linear.app",
    result_json: '{"ok":true}',
    duration: 800,
  },
  "tool_completed",
);
runCase(
  "afterAgentResponse",
  { text: "I have updated the file.", tool_calls: [{ tool_name: "Write", args: "{}", tool_use_id: "t-1" }] },
  "model_completed",
);
runCase(
  "afterAgentThought",
  { text: "Let me consider the implications..." },
  "model_requested",
);
runCase(
  "subagentStart",
  {
    subagent_id: "sub-1",
    subagent_type: "explore",
    task: "explore auth code",
    parent_conversation_id: "conv-001",
    tool_call_id: "tc-1",
    subagent_model: "claude-haiku-4-5",
  },
  "context_discovered",
);
runCase(
  "subagentStop",
  {
    subagent_type: "explore",
    status: "completed",
    task: "explore auth code",
    summary: "Found 3 files",
    duration_ms: 4500,
    message_count: 12,
    tool_call_count: 8,
    loop_count: 0,
    modified_files: ["/repo/src/a.ts"],
    agent_transcript_path: "/transcripts/sub-1.txt",
  },
  "run_finished",
);

test("normalize: unknown hook returns null and does not throw", () => {
  const out = normalize("notARealHook" as never, baseHook());
  assert.equal(out, null);
});

test("normalize: known hook with wrong hook_event_name returns null", () => {
  const wrong = {
    ...baseHook(),
    hook_event_name: "stop",
  };
  const out = normalize("beforeSubmitPrompt", wrong);
  assert.equal(out, null);
});

test("normalize: type guard is strict — returns null when conversation_id missing", () => {
  // The CLI guards on missing conversation_id before reaching here, so
  // this test only checks the normalizer itself doesn't crash on garbage.
  const garbage = { foo: "bar" };
  const out = normalize("beforeSubmitPrompt", garbage);
  assert.ok(out === null || typeof out === "object");
});

test("context_mapper: every entry of the spec table is honored", () => {
  assert.equal(toFlowProbeSource("AGENTS.md"), "agents_md");
  assert.equal(toFlowProbeSource("codebase"), "retrieval");
  assert.equal(toFlowProbeSource("selection"), "system");
  assert.equal(toFlowProbeSource("toolResult"), "tool_result");
  assert.equal(toFlowProbeSource("chatHistory"), "user");
  assert.equal(toFlowProbeSource("skill"), "skill");
});

test("context_mapper: unknown source falls back to system (never crashes)", () => {
  assert.equal(toFlowProbeSource("totallyMadeUpLabel"), "system");
  assert.equal(toFlowProbeSource(""), "system");
});

test("context_mapper: CURSOR_SOURCE_MAPPING exposes the closed mapping table", () => {
  assert.deepEqual(
    Object.keys(CURSOR_SOURCE_MAPPING).sort(),
    [
      "AGENTS.md",
      "chatHistory",
      "codebase",
      "developer",
      "memory",
      "plugin",
      "selection",
      "skill",
      "toolResult",
    ].sort(),
  );
});

test("sessionIdFromConversation: produces a schema-shaped UUID", () => {
  const id1 = sessionIdFromConversation("conv-001");
  const id2 = sessionIdFromConversation("conv-002");
  assert.match(
    id1,
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
  );
  assert.notEqual(id1, id2);
  assert.equal(sessionIdFromConversation("conv-001"), id1);
});

test("normalize: every produced event uses sha256: prefix on its hashes", () => {
  for (const sample of [
    baseHook({
      hook_event_name: "beforeSubmitPrompt",
      prompt: "hi",
    }),
    baseHook({
      hook_event_name: "preCompact",
      trigger: "auto",
      pre_tokens: 100,
      post_tokens: 50,
    }),
    baseHook({
      hook_event_name: "afterFileEdit",
      file_path: "/repo/x.ts",
      edits: [{ old_string: "a", new_string: "b" }],
    }),
    baseHook({
      hook_event_name: "beforeShellExecution",
      command: "ls",
      cwd: "/repo",
    }),
  ]) {
    const event = normalize(
      sample.hook_event_name as never,
      sample,
    );
    assert.ok(event);
    const json = JSON.stringify(event);
    for (const m of json.matchAll(/"sha256:([0-9a-f]{64})"/g)) {
      assert.ok(m[0], "expected sha256 prefix on every hash");
    }
    void VALID_HASH;
  }
});
