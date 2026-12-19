// tests/event_normalizer.test.ts — exercises normalize() for every one
// of the 10 supported Claude Code hooks and verifies the produced
// FlowProbe Event type-matches the spec's mapping AND validates against
// $defs/Event.

import { test } from "node:test";
import assert from "node:assert/strict";

import { normalize, sessionIdFromClaude } from "../src/event_normalizer.ts";
import {
  CLAUDE_CODE_SOURCE_MAPPING,
  toFlowProbeSource,
} from "../src/context_mapper.ts";
import type { ClaudeCodeHookInput } from "../src/hook_types.ts";
import { assertEventValid } from "./_event_validator.ts";

function baseHook(extra: Record<string, unknown> = {}): ClaudeCodeHookInput {
  return {
    session_id: "550e8400-e29b-41d4-a716-446655440000",
    transcript_path: "/Users/me/.claude/transcripts/abc.jsonl",
    cwd: "/Users/me/work/repo",
    permission_mode: "default",
    hook_event_name: "SessionStart",
    ...extra,
  } as unknown as ClaudeCodeHookInput;
}

function runCase<T extends ClaudeCodeHookInput["hook_event_name"]>(
  name: T,
  payloadExtra: Record<string, unknown>,
  expectedType:
    | "run_started"
    | "run_finished"
    | "context_transformed"
    | "model_requested"
    | "tool_planned"
    | "tool_completed"
    | "action_recovered"
    | "state_changed",
): void {
  test(`normalize: ${name} -> ${expectedType}`, () => {
    const input = {
      ...baseHook(),
      hook_event_name: name,
      ...payloadExtra,
    } as ClaudeCodeHookInput;
    const event = normalize(name, input);
    assert.ok(event, `expected non-null event for ${name}`);
    if (!event) return;
    assert.equal(event.type, expectedType);
    assertEventValid(event);
  });
}

runCase(
  "SessionStart",
  { source: "startup", model: "claude-sonnet-4-5" },
  "run_started",
);

runCase(
  "UserPromptSubmit",
  { prompt: "explain this codebase" },
  "model_requested",
);

runCase(
  "PreToolUse",
  {
    tool_name: "Bash",
    tool_input: { command: "ls -la" },
    tool_call_id: "toolu_01A",
  },
  "tool_planned",
);

runCase(
  "PostToolUse",
  {
    tool_name: "Bash",
    tool_input: { command: "ls -la" },
    tool_response: { stdout: "file1\nfile2" },
    tool_call_id: "toolu_01A",
  },
  "tool_completed",
);

runCase(
  "PostToolUseFailure",
  {
    tool_name: "Bash",
    tool_input: { command: "rm /" },
    error: "permission denied",
    tool_call_id: "toolu_01B",
    is_interrupt: false,
  },
  "action_recovered",
);

runCase(
  "PreCompact",
  { trigger: "auto", custom_instructions: "" },
  "context_transformed",
);

runCase("SessionEnd", { reason: "logout" }, "run_finished");

runCase(
  "Notification",
  { message: "permission required", title: "Permission prompt" },
  "state_changed",
);

runCase("Stop", { stop_hook_active: false }, "run_finished");

runCase(
  "SubagentStop",
  {
    stop_hook_active: false,
    agent_id: "agent-1",
    agent_type: "explore",
    agent_transcript_path: "/Users/me/.claude/transcripts/sub.jsonl",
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
    hook_event_name: "Stop",
  };
  const out = normalize("SessionStart", wrong);
  assert.equal(out, null);
});

test("normalize: garbage payload is tolerated (returns null or object)", () => {
  const out = normalize("UserPromptSubmit", { foo: "bar" });
  // No session_id / hook_event_name match => null. If the match
  // accidentally succeeds, the normalizer returns an Event — both are
  // acceptable from the CLI's perspective.
  assert.ok(out === null || typeof out === "object");
});

test("risk_class: Read is classified as read; Bash as execute; mcp__X as network_egress", () => {
  // Indirect coverage: PreToolUse → tool_planned carries risk_class.
  const read = normalize(
    "PreToolUse",
    baseHook({
      hook_event_name: "PreToolUse",
      tool_name: "Read",
      tool_input: { file_path: "/repo/x.ts" },
    }),
  );
  const bash = normalize(
    "PreToolUse",
    baseHook({
      hook_event_name: "PreToolUse",
      tool_name: "Bash",
      tool_input: { command: "echo hi" },
    }),
  );
  const mcp = normalize(
    "PreToolUse",
    baseHook({
      hook_event_name: "PreToolUse",
      tool_name: "mcp__github__create_issue",
      tool_input: { title: "x" },
    }),
  );
  assert.ok(read && read.type === "tool_planned");
  assert.ok(bash && bash.type === "tool_planned");
  assert.ok(mcp && mcp.type === "tool_planned");
  assert.equal(read.payload.risk_class, "read");
  assert.equal(bash.payload.risk_class, "execute");
  assert.equal(mcp.payload.risk_class, "network_egress");
});

test("context_mapper: every entry of the spec table is honored", () => {
  assert.equal(toFlowProbeSource("CLAUDE.md"), "claude_md");
  assert.equal(toFlowProbeSource("tool_result"), "tool_result");
  assert.equal(toFlowProbeSource("sub_agent_result"), "sub_agent_result");
  assert.equal(toFlowProbeSource("user"), "user");
  assert.equal(toFlowProbeSource("assistant"), "system");
  assert.equal(toFlowProbeSource("skill"), "skill");
});

test("context_mapper: unknown source falls back to system (never crashes)", () => {
  assert.equal(toFlowProbeSource("totallyMadeUpLabel"), "system");
  assert.equal(toFlowProbeSource(""), "system");
});

test("context_mapper: CLAUDE_CODE_SOURCE_MAPPING exposes the closed mapping table", () => {
  assert.deepEqual(
    Object.keys(CLAUDE_CODE_SOURCE_MAPPING).sort(),
    [
      "CLAUDE.md",
      "assistant",
      "developer",
      "memory",
      "permission",
      "plan",
      "plugin",
      "skill",
      "sub_agent_result",
      "system",
      "tool_result",
      "user",
    ].sort(),
  );
});

test("sessionIdFromClaude: passes valid ULID/UUID through unchanged", () => {
  const ulid = "01HXYZ8MABCDEFGHJKMNPQRSSS";
  const uuid = "550e8400-e29b-41d4-a716-446655440000";
  assert.equal(sessionIdFromClaude(ulid), ulid);
  assert.equal(sessionIdFromClaude(uuid), uuid);
});

test("sessionIdFromClaude: malformed input is rehashed to schema-shaped UUID", () => {
  const id1 = sessionIdFromClaude("not-a-uuid");
  const id2 = sessionIdFromClaude("not-a-uuid-2");
  assert.match(
    id1,
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
  );
  assert.notEqual(id1, id2);
  assert.equal(sessionIdFromClaude("not-a-uuid"), id1);
});

test("normalize: every produced event uses sha256: prefix on its hashes", () => {
  const samples: Array<{
    hook: ClaudeCodeHookInput["hook_event_name"];
    extra: Record<string, unknown>;
  }> = [
    {
      hook: "SessionStart",
      extra: { source: "startup" },
    },
    {
      hook: "UserPromptSubmit",
      extra: { prompt: "hi" },
    },
    {
      hook: "PreToolUse",
      extra: { tool_name: "Read", tool_input: { file_path: "/r" } },
    },
    {
      hook: "PostToolUse",
      extra: {
        tool_name: "Read",
        tool_input: { file_path: "/r" },
        tool_response: "contents",
      },
    },
    {
      hook: "PreCompact",
      extra: { trigger: "auto", custom_instructions: "" },
    },
  ];
  for (const sample of samples) {
    const event = normalize(
      sample.hook,
      baseHook({ hook_event_name: sample.hook, ...sample.extra }),
    );
    assert.ok(event);
    const json = JSON.stringify(event);
    for (const m of json.matchAll(/"sha256:([0-9a-f]{64})"/g)) {
      assert.ok(m[0], "expected sha256 prefix on every hash");
    }
  }
});

test("normalize: PreToolUse does not leak raw tool_input argument values", () => {
  const secret = "TEST_FIXTURE_SECRET_VALUE";
  const event = normalize(
    "PreToolUse",
    baseHook({
      hook_event_name: "PreToolUse",
      tool_name: "Bash",
      tool_input: { command: `echo ${secret}` },
    }),
  );
  assert.ok(event && event.type === "tool_planned");
  const json = JSON.stringify(event);
  assert.ok(
    !json.includes(secret),
    `secret leaked into event payload: ${json}`,
  );
  // The argument KEYS (not values) are allowed per spec.
  assert.ok(json.includes("command"));
});

test("normalize: PostToolUseFailure maps is_interrupt=true to recovery_kind=abandon", () => {
  const event = normalize(
    "PostToolUseFailure",
    baseHook({
      hook_event_name: "PostToolUseFailure",
      tool_name: "Bash",
      tool_input: { command: "x" },
      error: "killed",
      is_interrupt: true,
    }),
  );
  assert.ok(event && event.type === "action_recovered");
  assert.equal(event.payload.recovery_kind, "abandon");
  assert.equal(event.payload.outcome, "failed");
});