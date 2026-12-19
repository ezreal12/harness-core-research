import { test } from "node:test";
import assert from "node:assert/strict";
import { messagesToSegments, messageToSegment, systemPromptToSegments, toolResultToSegment, roleToSource, tierForSource, } from "../src/context_mapper.ts";
test("roleToSource: maps OpenCode roles to FlowProbe sources", () => {
    assert.equal(roleToSource("user"), "user");
    assert.equal(roleToSource("assistant"), "tool_result");
    assert.equal(roleToSource("model"), "tool_result");
    assert.equal(roleToSource("system"), "system");
    assert.equal(roleToSource("developer"), "developer");
    assert.equal(roleToSource("tool"), "tool_result");
    assert.equal(roleToSource("USER"), "user");
});
test("tierForSource: system=1, user=5, tool_result=5", () => {
    assert.equal(tierForSource("system"), 1);
    assert.equal(tierForSource("agents_md"), 1);
    assert.equal(tierForSource("claude_md"), 1);
    assert.equal(tierForSource("developer"), 1);
    assert.equal(tierForSource("user"), 5);
    assert.equal(tierForSource("tool_result"), 5);
    assert.equal(tierForSource("memory"), 2);
    assert.equal(tierForSource("skill"), 2);
});
test("messageToSegment: user message gets source=user, tier=5", () => {
    const seg = messageToSegment({ role: "user", content: "hello world" }, 0, "sess-1");
    assert.equal(seg.source, "user");
    assert.equal(seg.role_and_priority.tier, 5);
    assert.equal(seg.role_and_priority.trust, "user");
    assert.match(seg.segment_id, /^seg-sess-1-msg-0000$/);
    assert.match(seg.provenance.content_hash, /^sha256:[0-9a-f]{64}$/);
    assert.equal(seg.transforms.length, 1);
    assert.equal(seg.transforms[0]?.kind, "passthrough");
    assert.equal(seg.sensitivity, "personal");
    assert.equal(seg.pii_policy, "hash-only");
    assert.ok(seg.budget.candidate_tokens > 0);
});
test("messageToSegment: assistant role maps to tool_result with tier 5", () => {
    const seg = messageToSegment({ role: "assistant", content: "ok" }, 1, "sess-2");
    assert.equal(seg.source, "tool_result");
    assert.equal(seg.role_and_priority.tier, 5);
});
test("messageToSegment: system role maps to system with tier 1", () => {
    const seg = messageToSegment({ role: "system", content: "you are a helper" }, 2, "sess-3");
    assert.equal(seg.source, "system");
    assert.equal(seg.role_and_priority.tier, 1);
    assert.equal(seg.role_and_priority.trust, "system");
});
test("messagesToSegments: produces N segments for N messages with stable ids", () => {
    const segs = messagesToSegments([
        { role: "system", content: "sys" },
        { role: "user", content: "hi" },
    ], "sess-4");
    assert.equal(segs.length, 2);
    // messagesToSegments uses msg- prefix in segment_id regardless of role
    assert.match(segs[0]?.segment_id ?? "", /-msg-0000$/);
    assert.match(segs[1]?.segment_id ?? "", /-msg-0001$/);
});
test("systemPromptToSegments: each system string becomes a tier-1 system segment", () => {
    const segs = systemPromptToSegments({
        system: ["you are a coding agent", "tools available"],
        sessionID: "sess-5",
        model: { providerID: "anthropic", modelID: "claude-haiku-4-5" },
    });
    assert.equal(segs.length, 2);
    for (const seg of segs) {
        assert.equal(seg.source, "system");
        assert.equal(seg.role_and_priority.tier, 1);
        assert.equal(seg.role_and_priority.trust, "system");
        assert.equal(seg.sensitivity, "public");
        assert.match(seg.provenance.uri, /^opencode:\/\/session\/sess-5\/system\//);
    }
    assert.match(segs[0]?.segment_id ?? "", /-sys-0000$/);
    assert.match(segs[1]?.segment_id ?? "", /-sys-0001$/);
});
test("systemPromptToSegments: no model → generic uri", () => {
    const segs = systemPromptToSegments({
        system: ["x"],
        sessionID: "sess-6",
    });
    assert.equal(segs.length, 1);
    assert.match(segs[0]?.provenance.uri ?? "", /^opencode:\/\/session\/sess-6\/system#0$/);
});
test("toolResultToSegment: produces tool_result source + tier 5", () => {
    const seg = toolResultToSegment("call-1", "file contents", "sess-7");
    assert.equal(seg.source, "tool_result");
    assert.equal(seg.role_and_priority.tier, 5);
    assert.equal(seg.role_and_priority.trust, "tool");
    assert.equal(seg.segment_id, "seg-sess-7-tool-call-1");
    assert.equal(seg.sensitivity, "org_internal");
});
//# sourceMappingURL=context_mapper.test.js.map