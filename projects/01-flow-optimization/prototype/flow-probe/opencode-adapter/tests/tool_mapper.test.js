import { test } from "node:test";
import assert from "node:assert/strict";
import { mapRiskClass, buildToolPlanned, buildToolCompleted, redactArguments, riskRequiresApproval, KNOWN_TOOL_NAMES, isFlowProbeRiskClass, } from "../src/tool_mapper.ts";
test("mapRiskClass: read -> read", () => {
    assert.equal(mapRiskClass("read"), "read");
});
test("mapRiskClass: write -> write", () => {
    assert.equal(mapRiskClass("write"), "write");
});
test("mapRiskClass: bash -> execute", () => {
    assert.equal(mapRiskClass("bash"), "execute");
});
test("mapRiskClass: webfetch -> network_egress", () => {
    assert.equal(mapRiskClass("webfetch"), "network_egress");
});
test("mapRiskClass: unknown name falls back to execute", () => {
    assert.equal(mapRiskClass("custom-tool"), "execute");
});
test("KNOWN_TOOL_NAMES: contains exactly the four mapped categories", () => {
    assert.deepEqual(Array.from(KNOWN_TOOL_NAMES).sort(), ["bash", "read", "webfetch", "write"]);
});
test("isFlowProbeRiskClass: recognises the seven valid risk values", () => {
    for (const r of [
        "read",
        "write",
        "send",
        "purchase",
        "delete",
        "execute",
        "network_egress",
    ]) {
        assert.ok(isFlowProbeRiskClass(r));
    }
    assert.ok(!isFlowProbeRiskClass("nope"));
});
test("riskRequiresApproval: read does not require approval", () => {
    assert.equal(riskRequiresApproval("read"), false);
});
test("riskRequiresApproval: execute/write/delete/network_egress require approval", () => {
    for (const r of ["execute", "write", "delete", "network_egress", "send", "purchase"]) {
        assert.equal(riskRequiresApproval(r), true, `${r} should require approval`);
    }
});
test("buildToolPlanned: produces a ULID tool_call_id and propagates name/args", () => {
    const payload = buildToolPlanned({ id: "call-1", name: "read", args: { filePath: "src/x.ts" } }, { parentRequestId: "req-1", harnessCallID: "call-1" });
    assert.match(payload.tool_call_id, /^[0-9A-HJKMNP-TV-Z]{26}$/);
    assert.equal(payload.tool_name, "read");
    assert.equal(payload.risk_class, "read");
    assert.equal(payload.parent_request_id, "req-1");
    assert.equal(payload.approval_required, false);
    assert.equal(payload.policy_decision?.rule, "opencode.adapter.read-only");
    assert.match(payload.arguments_redacted.hash, /^sha256:[0-9a-f]{64}$/);
    assert.deepEqual(payload.arguments_redacted.arg_keys, ["filePath"]);
});
test("buildToolPlanned: bash tool marked execute + approval_required", () => {
    const payload = buildToolPlanned({ id: "call-2", name: "bash", args: { command: "ls -la" } }, { parentRequestId: "req-2" });
    assert.equal(payload.risk_class, "execute");
    assert.equal(payload.approval_required, true);
});
test("redactArguments: returns hash + size + sorted arg keys", () => {
    const out = redactArguments({ b: 2, a: { nested: true }, list: [1, 2] });
    assert.match(out.redacted.hash, /^sha256:[0-9a-f]{64}$/);
    assert.equal(typeof out.redacted.size_bytes, "number");
    assert.deepEqual(out.redacted.arg_keys, ["a", "b", "list", "nested"]);
});
test("redactArguments: null arg still produces a hash", () => {
    const out = redactArguments(null);
    assert.match(out.redacted.hash, /^sha256:[0-9a-f]{64}$/);
    assert.deepEqual(out.redacted.arg_keys, []);
});
test("buildToolCompleted: includes status=ok and effect_summary", () => {
    const payload = buildToolCompleted({ id: "c-1", name: "read", args: { filePath: "x" } }, "01AAAAAAAAAAAAAAAAAAAAAAAA", Date.now() * 1_000_000 - 2_000_000, { title: "read x", output: "hello\nworld", metadata: {} }, true);
    assert.equal(payload.tool_call_id, "01AAAAAAAAAAAAAAAAAAAAAAAA");
    assert.equal(payload.status, "ok");
    assert.equal(typeof payload.latency_ms, "number");
    assert.ok(payload.latency_ms >= 0);
    assert.match(payload.result_redacted.hash, /^sha256:[0-9a-f]{64}$/);
    assert.equal(payload.result_redacted.truncated, false);
    assert.equal(payload.effect_summary, "read x");
});
test("buildToolCompleted: null output produces generic effect_summary", () => {
    const payload = buildToolCompleted({ id: "c-1", name: "write", args: {} }, "01AAAAAAAAAAAAAAAAAAAAAAAA", Date.now() * 1_000_000 - 1_000_000, null, true);
    assert.equal(payload.status, "ok");
    assert.equal(payload.effect_summary, "tool:write:no-output");
});
test("buildToolCompleted: ok=false marks status=error", () => {
    const payload = buildToolCompleted({ id: "c-1", name: "bash", args: {} }, "01AAAAAAAAAAAAAAAAAAAAAAAA", Date.now() * 1_000_000 - 1_000_000, null, false);
    assert.equal(payload.status, "error");
});
//# sourceMappingURL=tool_mapper.test.js.map