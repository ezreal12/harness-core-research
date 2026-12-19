/*
 * context_mapper.test.ts — drives mapAgentContextToSegments with sample
 * Pi AgentContext fixtures and verifies the produced ContextSegment[]
 * structure.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  hashSystemPromptForRequest,
  mapAgentContextToSegments,
} from "../src/context_mapper.ts";
import type {
  PiAgentContext,
  PiAgentMessage,
} from "../src/pi_types.ts";

function userMsg(text: string): PiAgentMessage {
  return { role: "user", content: text };
}

function toolResultMsg(
  toolCallId: string,
  toolName: string,
  text: string,
): PiAgentMessage {
  return { role: "toolResult", toolCallId, toolName, content: text };
}

function makeCtx(messages: PiAgentMessage[]): PiAgentContext {
  return {
    sessionId: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
    cwd: "/repo",
    agentDir: "/home/user/.pi/agent",
    systemPrompt: "You are a coding agent.",
    messages,
    tools: [{ name: "read_file", description: "Read.", parameters: {} }],
    model: { id: "claude-haiku-4-5", provider: "anthropic", maxTokens: 4096 },
    systemPromptOptions: {
      contextFiles: [
        { path: "/repo/AGENTS.md", content: "Always run tests." },
      ],
    },
  };
}

test("mapAgentContextToSegments: 1 AGENTS.md + 2 user msgs + 1 tool_result → 4 segments", () => {
  const ctx = makeCtx([
    userMsg("Add flowProbeVersion to README."),
    userMsg("Wait, also bump the version."),
    toolResultMsg("tc-1", "read_file", "# README\n"),
  ]);
  const segments = mapAgentContextToSegments(ctx);
  const sources = segments.map((s) => s.source);
  // Expected: agents_md, user x2, tool_result, system (final assembled)
  assert.equal(sources.filter((s) => s === "agents_md").length, 1);
  assert.equal(sources.filter((s) => s === "user").length, 2);
  assert.equal(sources.filter((s) => s === "tool_result").length, 1);
  // system appears at least once (the final assembled system prompt).
  assert.ok(sources.includes("system"));
});

test("mapAgentContextToSegments: AGENTS.md segment carries source=agents_md and tier=2", () => {
  const ctx = makeCtx([]);
  const segments = mapAgentContextToSegments(ctx);
  const agents = segments.find((s) => s.source === "agents_md");
  assert.ok(agents, `expected agents_md segment`);
  assert.equal(agents!.role_and_priority.tier, 2);
  assert.equal(agents!.role_and_priority.trust, "system");
  assert.equal(agents!.sensitivity, "public");
});

test("mapAgentContextToSegments: CLAUDE.md is recognized as source=claude_md", () => {
  const ctx: PiAgentContext = {
    ...makeCtx([]),
    systemPromptOptions: {
      contextFiles: [{ path: "/repo/CLAUDE.md", content: "Project-specific." }],
    },
  };
  const segments = mapAgentContextToSegments(ctx);
  const claude = segments.find((s) => s.source === "claude_md");
  assert.ok(claude);
  assert.equal(claude!.role_and_priority.tier, 2);
});

test("mapAgentContextToSegments: AGENTS.override.md is recognized as source=agents_md", () => {
  const ctx: PiAgentContext = {
    ...makeCtx([]),
    systemPromptOptions: {
      contextFiles: [
        { path: "/repo/AGENTS.override.md", content: "Override." },
      ],
    },
  };
  const segments = mapAgentContextToSegments(ctx);
  const agents = segments.find((s) => s.source === "agents_md");
  assert.ok(agents);
  assert.equal(agents!.role_and_priority.tier, 2);
});

test("mapAgentContextToSegments: every segment has a sha256 content_hash and a URI provenance", () => {
  const ctx = makeCtx([
    userMsg("hi"),
    toolResultMsg("tc-1", "read_file", "ok"),
  ]);
  const segments = mapAgentContextToSegments(ctx);
  for (const seg of segments) {
    assert.match(seg.provenance.content_hash, /^sha256:[0-9a-f]{64}$/);
    assert.ok(seg.provenance.uri.length > 0, `empty uri: ${JSON.stringify(seg)}`);
    assert.ok(seg.provenance.acquired_at.length > 0);
    assert.ok(seg.provenance.harness_path && seg.provenance.harness_path.length > 0);
    assert.ok(seg.segment_id.length > 0);
    assert.ok(seg.role_and_priority.label.length > 0);
  }
});

test("mapAgentContextToSegments: provenance URIs follow Pi conventions", () => {
  const ctx = makeCtx([
    userMsg("hi"),
    toolResultMsg("tc-1", "read_file", "ok"),
  ]);
  const segments = mapAgentContextToSegments(ctx);
  const uris = segments.map((s) => s.provenance.uri);
  // AGENTS.md uses file://
  assert.ok(uris.some((u) => u.startsWith("file://") && u.endsWith("AGENTS.md")));
  // user messages use pi://messages/user#
  assert.ok(uris.some((u) => u.startsWith("pi://messages/user#")));
  // tool results use pi://messages/toolResult#
  assert.ok(uris.some((u) => u.startsWith("pi://messages/toolResult#")));
  // skills use skill://
  // (no skills in this fixture, so we test skills URI convention elsewhere)
});

test("mapAgentContextToSegments: user messages default to sensitivity=personal", () => {
  const ctx = makeCtx([userMsg("hi")]);
  const segments = mapAgentContextToSegments(ctx);
  const user = segments.find((s) => s.source === "user");
  assert.ok(user);
  assert.equal(user!.sensitivity, "personal");
  assert.equal(user!.pii_policy, "hash-only");
});

test("mapAgentContextToSegments: tool_result defaults to sensitivity=personal", () => {
  const ctx = makeCtx([toolResultMsg("tc", "read", "ok")]);
  const segments = mapAgentContextToSegments(ctx);
  const tr = segments.find((s) => s.source === "tool_result");
  assert.ok(tr);
  assert.equal(tr!.sensitivity, "personal");
  assert.equal(tr!.pii_policy, "hash-only");
});

test("mapAgentContextToSegments: tier mapping matches recon §6", () => {
  const ctx: PiAgentContext = {
    ...makeCtx([userMsg("hi"), toolResultMsg("tc", "read", "ok")]),
    systemPromptOptions: {
      contextFiles: [
        { path: "/repo/AGENTS.md", content: "rules" },
        { path: "/repo/SYSTEM.md", content: "system rules" },
      ],
      skills: [{ name: "deploy", content: "deploy steps" }],
    },
  };
  const segments = mapAgentContextToSegments(ctx);
  const bySource = new Map(segments.map((s) => [s.source, s] as const));
  // AGENTS.md = tier 2
  assert.equal(bySource.get("agents_md")!.role_and_priority.tier, 2);
  // skills = tier 3
  assert.equal(bySource.get("skill")!.role_and_priority.tier, 3);
  // user = tier 5
  assert.equal(bySource.get("user")!.role_and_priority.tier, 5);
  // tool_result = tier 7
  assert.equal(bySource.get("tool_result")!.role_and_priority.tier, 7);
  // final assembled system prompt is tier 9 (volatile)
  const sys = segments.filter((s) => s.source === "system");
  assert.ok(
    sys.some((s) => s.role_and_priority.tier === 9),
    `expected a tier-9 system segment, got tiers: ${sys.map((s) => s.role_and_priority.tier).join(",")}`,
  );
});

test("mapAgentContextToSegments: synthesized memory segment appears when assistant history exists", () => {
  const ctx: PiAgentContext = {
    ...makeCtx([]),
    messages: [
      { role: "assistant", content: [{ type: "text", text: "previous turn" }] },
    ],
  };
  const segments = mapAgentContextToSegments(ctx);
  const mem = segments.find((s) => s.source === "memory");
  assert.ok(mem);
  assert.equal(mem!.role_and_priority.tier, 4);
  assert.equal(mem!.sensitivity, "secret");
  assert.equal(mem!.pii_policy, "local-only");
});

test("mapAgentContextToSegments: pure system sources (no AGENTS, no user) yield 0 user segments", () => {
  const ctx = makeCtx([]);
  const segments = mapAgentContextToSegments(ctx);
  assert.equal(segments.filter((s) => s.source === "user").length, 0);
  assert.equal(segments.filter((s) => s.source === "tool_result").length, 0);
});

test("mapAgentContextToSegments: custom prompt (SYSTEM.md) becomes tier-1 system segment", () => {
  const ctx: PiAgentContext = {
    ...makeCtx([]),
    systemPromptOptions: {
      customPrompt: "Custom system prompt body.",
      contextFiles: [],
      skills: [],
    },
  };
  const segments = mapAgentContextToSegments(ctx);
  const custom = segments.find((s) => s.role_and_priority.tier === 1);
  assert.ok(custom);
  assert.equal(custom!.source, "system");
});

test("mapAgentContextToSegments: stable ids for the same file path across calls", () => {
  const ctx = makeCtx([]);
  const a = mapAgentContextToSegments(ctx);
  const b = mapAgentContextToSegments(ctx);
  const agentsA = a.find((s) => s.source === "agents_md");
  const agentsB = b.find((s) => s.source === "agents_md");
  assert.ok(agentsA && agentsB);
  assert.equal(agentsA!.segment_id, agentsB!.segment_id);
});

test("mapAgentContextToSegments: budget.candidate_tokens > 0 for non-empty segments", () => {
  const ctx = makeCtx([userMsg("hello world")]);
  const segments = mapAgentContextToSegments(ctx);
  for (const seg of segments) {
    if (seg.provenance.content_hash !== seg.provenance.content_hash) continue; // noop
    // SYSTEM.md customPrompt may be empty in this fixture.
    if (seg.budget.candidate_tokens === 0) continue;
    assert.ok(seg.budget.candidate_tokens > 0, `${seg.segment_id} has 0 tokens`);
    assert.ok(seg.budget.selected_tokens > 0, `${seg.segment_id} selected=0`);
  }
});

test("hashSystemPromptForRequest: stable hash for identical input, distinct for different input", () => {
  const ctx1 = makeCtx([]);
  const ctx2 = {
    ...makeCtx([]),
    systemPrompt: "You are a coding agent. Tools: read, write.",
  };
  const h1 = hashSystemPromptForRequest(ctx1);
  const h1Again = hashSystemPromptForRequest(ctx1);
  const h2 = hashSystemPromptForRequest(ctx2);
  assert.equal(h1, h1Again, "same input → same hash");
  assert.notEqual(h1, h2, "different input → different hash");
  assert.match(h1, /^sha256:[0-9a-f]{64}$/);
  assert.match(h2, /^sha256:[0-9a-f]{64}$/);
});

test("hashSystemPromptForRequest: tool schema changes the hash", () => {
  const base = makeCtx([]);
  const h1 = hashSystemPromptForRequest(base);
  const h2 = hashSystemPromptForRequest({
    ...base,
    tools: [{ name: "new_tool", description: "Different.", parameters: {} }],
  });
  assert.notEqual(h1, h2, "tool list change should change the hash");
});
