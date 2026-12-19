/*
 * opencode-adapter/src/tool_mapper.ts — OpenCode tool {id, name, args}
 * → FlowProbe tool_planned payload.
 *
 * Mapping (per task spec):
 *   read     -> risk_class = "read"
 *   write    -> risk_class = "write"
 *   bash     -> risk_class = "execute"
 *   webfetch -> risk_class = "network_egress"
 *
 * tool_call_id is generated as a fresh ULID for every call. The original
 * OpenCode `callID` is preserved in the harness confirmation carrier.
 */
import { ulid, sha256Hex, countTokens, canonicalize, } from "../../common/dist/index.js";
export const KNOWN_TOOL_NAMES = new Set([
    "read",
    "write",
    "bash",
    "webfetch",
]);
export function mapRiskClass(name) {
    switch (name) {
        case "read":
            return "read";
        case "write":
            return "write";
        case "bash":
            return "execute";
        case "webfetch":
            return "network_egress";
        default:
            return "execute";
    }
}
export function isFlowProbeRiskClass(v) {
    return (v === "read" ||
        v === "write" ||
        v === "send" ||
        v === "purchase" ||
        v === "delete" ||
        v === "execute" ||
        v === "network_egress");
}
export function redactArguments(args) {
    const canonical = canonicalize(args ?? null);
    const hash = `sha256:${sha256Hex(canonical)}`;
    const sizeBytes = Buffer.byteLength(canonical, "utf8");
    const argKeys = collectArgKeys(args);
    return {
        redacted: {
            hash,
            size_bytes: sizeBytes,
            arg_keys: argKeys,
        },
    };
}
function collectArgKeys(value) {
    const seen = new Set();
    walk(value, seen);
    return Array.from(seen).sort();
}
function walk(value, seen) {
    if (value === null || typeof value !== "object")
        return;
    if (Array.isArray(value)) {
        for (const item of value)
            walk(item, seen);
        return;
    }
    for (const k of Object.keys(value)) {
        seen.add(k);
        walk(value[k], seen);
    }
}
export function buildToolPlanned(call, opts) {
    const { redacted } = redactArguments(call.args);
    const toolCallId = ulid();
    const risk = mapRiskClass(call.name);
    return {
        tool_call_id: toolCallId,
        tool_name: call.name,
        arguments_redacted: redacted,
        parent_request_id: opts.parentRequestId,
        risk_class: risk,
        approval_required: riskRequiresApproval(risk),
        policy_decision: {
            verdict: "pass-through",
            rule: "opencode.adapter.read-only",
        },
    };
}
export function riskRequiresApproval(risk) {
    return (risk === "write" ||
        risk === "execute" ||
        risk === "delete" ||
        risk === "purchase" ||
        risk === "send" ||
        risk === "network_egress");
}
export function buildToolCompleted(call, toolCallId, startedAtNs, output, ok) {
    const resultBytes = Buffer.byteLength(output?.output ?? "", "utf8");
    const resultHash = `sha256:${sha256Hex(canonicalize(output?.output ?? null))}`;
    const endedAtNs = Date.now() * 1_000_000;
    const latencyMs = Math.max(0, Math.round((endedAtNs - startedAtNs) / 1_000_000));
    const resultRedacted = {
        hash: resultHash,
        size_bytes: resultBytes,
        truncated: false,
    };
    return {
        tool_call_id: toolCallId,
        status: ok ? "ok" : "error",
        result_redacted: resultRedacted,
        latency_ms: latencyMs,
        effect_summary: summarizeOutput(call.name, output),
    };
}
function summarizeOutput(name, output) {
    if (!output)
        return `tool:${name}:no-output`;
    if (output.title)
        return output.title;
    const tokens = countTokens(output.output);
    return tokens > 0
        ? `tool:${name}:tokens=${tokens}`
        : `tool:${name}:empty`;
}
//# sourceMappingURL=tool_mapper.js.map