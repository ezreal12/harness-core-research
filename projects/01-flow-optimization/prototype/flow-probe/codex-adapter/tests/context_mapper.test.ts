/*
 * tests/context_mapper.test.ts — exercise the Codex item → ContextSegment
 * mapping rules locked in §5 of the task brief.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  mapItem,
  mapMessage,
  mapReasoning,
  mapToolCall,
  mapToolResult,
  messageSource,
  reasoningSource,
  toolCallSource,
  toolResultSource,
} from "../src/context_mapper.ts";
import type {
  CodexMessageItem,
  CodexReasoningItem,
  CodexToolCallItem,
  CodexToolResultItem,
} from "../src/types.ts";

const OPTS = { sessionId: "sess-test", turn: 1 };

function mkMessage(
  role: CodexMessageItem["role"],
  content: string,
  id = "msg-1",
): CodexMessageItem {
  return { type: "message", id, role, content };
}

function mkToolCall(name = "shell", id = "tc-1"): CodexToolCallItem {
  return {
    type: "tool_call",
    id,
    call_id: `call-${id}`,
    name,
    arguments: { cmd: "ls -la" },
  };
}

function mkToolResult(callId = "call-tc-1", id = "tr-1"): CodexToolResultItem {
  return {
    type: "tool_result",
    id,
    call_id: callId,
    output: "stdout: ...",
    status: "ok",
    latency_ms: 12,
  };
}

function mkReasoning(
  text: string,
  encrypted: boolean,
  id = "rs-1",
): CodexReasoningItem {
  return { type: "reasoning", id, text, encrypted };
}

test("mapper: messageSource maps roles per §5", () => {
  assert.equal(messageSource("developer"), "system");
  assert.equal(messageSource("system"), "system");
  assert.equal(messageSource("user"), "user");
  assert.equal(messageSource("assistant"), "user");
});

test("mapper: toolCallSource / toolResultSource / reasoningSource", () => {
  assert.equal(toolCallSource(), "tool_result");
  assert.equal(toolResultSource(), "tool_result");
  assert.equal(reasoningSource(), "system");
});

test("mapper: mapMessage(developer) → source=system, tier=1, sensitivity=public", () => {
  const seg = mapMessage(mkMessage("developer", "You are Codex."), {}, OPTS);
  assert.equal(seg.source, "system");
  assert.equal(seg.role_and_priority.tier, 1);
  assert.equal(seg.role_and_priority.trust, "system");
  assert.equal(seg.sensitivity, "public");
  assert.match(seg.provenance.content_hash, /^sha256:[0-9a-f]{64}$/);
  assert.equal(seg.transforms.length, 0);
  assert.ok(seg.budget.candidate_tokens >= 1);
});

test("mapper: mapMessage(system) → source=system, tier=1", () => {
  const seg = mapMessage(mkMessage("system", "Internal note"), {}, OPTS);
  assert.equal(seg.source, "system");
  assert.equal(seg.role_and_priority.tier, 1);
  assert.equal(seg.sensitivity, "public");
});

test("mapper: mapMessage(user) → source=user, tier=10, sensitivity=personal", () => {
  const seg = mapMessage(mkMessage("user", "fix foo.py"), {}, OPTS);
  assert.equal(seg.source, "user");
  assert.equal(seg.role_and_priority.tier, 10);
  assert.equal(seg.role_and_priority.trust, "user");
  assert.equal(seg.sensitivity, "personal");
});

test("mapper: mapMessage(assistant) → source=user, tier=10, sensitivity=personal", () => {
  const seg = mapMessage(
    mkMessage("assistant", "Let me look at foo.py."),
    {},
    OPTS,
  );
  assert.equal(seg.source, "user");
  assert.equal(seg.role_and_priority.tier, 10);
  assert.equal(seg.role_and_priority.trust, "developer");
  assert.equal(seg.sensitivity, "personal");
});

test("mapper: mapMessage(content: array of parts) joins text parts", () => {
  const item: CodexMessageItem = {
    type: "message",
    id: "msg-mp",
    role: "user",
    content: [
      { type: "text", text: "line1" },
      { type: "text", text: "line2" },
      { type: "refusal", refusal: "I won't" },
    ],
  };
  const seg = mapMessage(item, {}, OPTS);
  assert.ok(seg.budget.candidate_tokens >= 1);
  assert.equal(seg.source, "user");
});

test("mapper: mapToolCall → source=tool_result, tier=8, sensitivity=org_internal", () => {
  const seg = mapToolCall(mkToolCall("read_file"), {}, OPTS);
  assert.equal(seg.source, "tool_result");
  assert.equal(seg.role_and_priority.tier, 8);
  assert.equal(seg.role_and_priority.trust, "tool");
  assert.equal(seg.sensitivity, "org_internal");
  assert.equal(seg.provenance.harness_path, "codex.item.tool_call#read_file");
});

test("mapper: mapToolResult → source=tool_result, tier=8", () => {
  const seg = mapToolResult(mkToolResult("call-tc-1"), {}, OPTS);
  assert.equal(seg.source, "tool_result");
  assert.equal(seg.role_and_priority.tier, 8);
  assert.equal(seg.role_and_priority.trust, "tool");
});

test("mapper: mapReasoning(plain) → source=system, tier=2, sensitivity=personal", () => {
  const seg = mapReasoning(mkReasoning("thinking out loud", false), {}, OPTS);
  assert.equal(seg.source, "system");
  assert.equal(seg.role_and_priority.tier, 2);
  assert.equal(seg.role_and_priority.trust, "system");
  assert.equal(seg.sensitivity, "personal");
  assert.equal(
    seg.provenance.harness_path,
    "codex.item.reasoning#plain",
  );
});

test("mapper: mapReasoning(encrypted=true) → sensitivity=secret", () => {
  const seg = mapReasoning(
    mkReasoning("encrypted opaque blob", true),
    {},
    OPTS,
  );
  assert.equal(seg.sensitivity, "secret");
  assert.equal(seg.provenance.harness_path, "codex.item.reasoning#encrypted");
});

test("mapper: provenancePrefix namespaces content_hash", () => {
  const a = mapMessage(mkMessage("user", "hello"), {}, OPTS);
  const b = mapMessage(
    mkMessage("user", "hello"),
    { provenancePrefix: "alt-prefix" },
    OPTS,
  );
  assert.notEqual(a.provenance.content_hash, b.provenance.content_hash);
});

test("mapper: piiPolicy override propagates to segment", () => {
  const seg = mapMessage(
    mkMessage("user", "secret"),
    {},
    { ...OPTS, piiPolicy: "local-only" },
  );
  assert.equal(seg.pii_policy, "local-only");
});

test("mapper: segment_id is 'seg-<item.id>'", () => {
  const seg = mapMessage(mkMessage("user", "x", "msg-abc"), {}, OPTS);
  assert.equal(seg.segment_id, "seg-msg-abc");
});

test("mapper: budget candidate_tokens === selected_tokens for passthrough items", () => {
  const seg = mapMessage(mkMessage("user", "abcdef"), {}, OPTS);
  assert.equal(seg.budget.candidate_tokens, seg.budget.selected_tokens);
  assert.equal(seg.budget.omitted_tokens, 0);
  assert.equal(seg.budget.tool_schema_tokens, 0);
});

test("mapper: mapItem dispatches by item.type", () => {
  assert.equal(mapItem(mkMessage("user", "x"), {}, OPTS).source, "user");
  assert.equal(mapItem(mkToolCall(), {}, OPTS).source, "tool_result");
  assert.equal(mapItem(mkToolResult(), {}, OPTS).source, "tool_result");
  assert.equal(mapItem(mkReasoning("t", false), {}, OPTS).source, "system");
});

test("mapper: provenance.uri encodes session + turn + item id", () => {
  const seg = mapReasoning(mkReasoning("x", false, "rs-99"), {}, {
    sessionId: "sess-X",
    turn: 4,
  });
  assert.equal(
    seg.provenance.uri,
    "codex://thread/sess-X/turn/4/reasoning/rs-99",
  );
  assert.match(seg.provenance.acquired_at, /^\d{4}-\d{2}-\d{2}T/);
});
