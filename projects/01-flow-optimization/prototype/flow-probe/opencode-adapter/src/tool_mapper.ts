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

import {
  ulid,
  sha256Hex,
  countTokens,
  canonicalize,
} from "../../common/dist/index.js";
import type {
  RedactedField,
  ToolPlannedPayload,
  ToolCompletedPayload,
  RiskClass,
} from "../../schema/src/types.ts";
import type {
  OpenCodeToolCallShape,
  OpenCodeToolAfterOutput,
  OpenCodeRiskClass,
} from "./types.ts";

export const KNOWN_TOOL_NAMES: ReadonlySet<string> = new Set([
  "read",
  "write",
  "bash",
  "webfetch",
]);

export function mapRiskClass(name: string): OpenCodeRiskClass {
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

export function isFlowProbeRiskClass(v: string): v is RiskClass {
  return (
    v === "read" ||
    v === "write" ||
    v === "send" ||
    v === "purchase" ||
    v === "delete" ||
    v === "execute" ||
    v === "network_egress"
  );
}

export interface RedactedArguments {
  redacted: RedactedField;
}

export function redactArguments(args: unknown): RedactedArguments {
  const canonical = canonicalize(args ?? null);
  const hash = `sha256:${sha256Hex(canonical)}` as `sha256:${string}`;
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

function collectArgKeys(value: unknown): string[] {
  const seen = new Set<string>();
  walk(value, seen);
  return Array.from(seen).sort();
}

function walk(value: unknown, seen: Set<string>): void {
  if (value === null || typeof value !== "object") return;
  if (Array.isArray(value)) {
    for (const item of value) walk(item, seen);
    return;
  }
  for (const k of Object.keys(value as Record<string, unknown>)) {
    seen.add(k);
    walk((value as Record<string, unknown>)[k], seen);
  }
}

export interface BuildToolPlannedOptions {
  parentRequestId: string;
  harnessCallID?: string;
}

export function buildToolPlanned(
  call: OpenCodeToolCallShape,
  opts: BuildToolPlannedOptions,
): ToolPlannedPayload {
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

export function riskRequiresApproval(risk: OpenCodeRiskClass): boolean {
  return (
    risk === "write" ||
    risk === "execute" ||
    risk === "delete" ||
    risk === "purchase" ||
    risk === "send" ||
    risk === "network_egress"
  );
}

export function buildToolCompleted(
  call: OpenCodeToolCallShape,
  toolCallId: string,
  startedAtNs: number,
  output: OpenCodeToolAfterOutput | null,
  ok: boolean,
): ToolCompletedPayload {
  const resultBytes = Buffer.byteLength(output?.output ?? "", "utf8");
  const resultHash = `sha256:${sha256Hex(canonicalize(output?.output ?? null))}` as `sha256:${string}`;
  const endedAtNs = Date.now() * 1_000_000;
  const latencyMs = Math.max(0, Math.round((endedAtNs - startedAtNs) / 1_000_000));
  const resultRedacted: RedactedField = {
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

function summarizeOutput(
  name: string,
  output: OpenCodeToolAfterOutput | null,
): string | undefined {
  if (!output) return `tool:${name}:no-output`;
  if (output.title) return output.title;
  const tokens = countTokens(output.output);
  return tokens > 0
    ? `tool:${name}:tokens=${tokens}`
    : `tool:${name}:empty`;
}
