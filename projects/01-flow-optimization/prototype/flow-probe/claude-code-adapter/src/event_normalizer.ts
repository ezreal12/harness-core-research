/*
 * event_normalizer.ts — translate a Claude Code hook payload into one
 * FlowProbe v1 Event envelope.
 *
 * Mapping (per the claude-code-adapter deliverable spec):
 *
 *   Claude Code hook        FlowProbe event        Notes
 *   ------------------------ --------------------- -----------------------------------------------
 *   SessionStart             run_started            session-level start; source field
 *                                                  (startup/resume/clear/compact/fork) feeds the
 *                                                  user_input hash salt.
 *   UserPromptSubmit         model_requested        user prompt becomes the next chat call.
 *                                                  operation="chat", pii_policy="hash-only".
 *   PreToolUse               tool_planned           tool_name from input; arguments are redacted.
 *                                                  risk_class derived from tool_name.
 *   PostToolUse              tool_completed         status="ok", result redacted.
 *   PostToolUseFailure       action_recovered       recovery_kind="retry" (Claude Code retries
 *                                                  failed tools by default), outcome maps from
 *                                                  error string.
 *   PreCompact               context_transformed    opaque_compaction; trigger="manual|auto"
 *                                                  becomes the rule label.
 *   SessionEnd               run_finished           session-level exit; reason maps to status.
 *   Notification             state_changed          generic system notification; scope="session".
 *   Stop                     run_finished           final assistant stop; status="success".
 *   SubagentStop             run_finished           sub-agent loop ended; status from outcome.
 *
 * Each event carries:
 *   event_id   = ULID
 *   ts_ns      = Date.now() * 1e6 (wall-clock ns)
 *   turn       = 0 (prototype — see README "Turn tracking")
 *   span_id    = null
 *   parent_event_id = null (Claude Code doesn't surface this link yet)
 *
 * The function returns `null` for unknown hooks so the CLI can warn and
 * exit 0 without crashing the agent loop.
 */

import { createHash, randomBytes } from "node:crypto";

import { ulid } from "../../common/src/hash.js";
import { countTokens } from "../../common/src/token_counter.js";

import type {
  ClaudeCodeHookInput,
  SupportedHookName,
} from "./hook_types.js";

import type {
  ActionRecoveredEvent,
  ActionRecoveredPayload,
  ContextTransformedEvent,
  ContextTransformedPayload,
  Event,
  EventType,
  ModelRequestedEvent,
  ModelRequestedPayload,
  RedactedField,
  RunFinishedEvent,
  RunFinishedPayload,
  RunStartedEvent,
  RunStartedPayload,
  StateChangedEvent,
  StateChangedPayload,
  ToolCompletedEvent,
  ToolCompletedPayload,
  ToolPlannedEvent,
  ToolPlannedPayload,
} from "../../schema/src/types.js";

// ─── helpers ────────────────────────────────────────────────────────────

const ZERO_HASH: `sha256:${string}` = `sha256:${"0".repeat(64)}` as `sha256:${string}`;

function sha256Hex(s: string): string {
  return createHash("sha256").update(s, "utf8").digest("hex");
}

function sha256Segment(content: string, prefix: string = ""): `sha256:${string}` {
  const h = createHash("sha256");
  if (prefix.length > 0) h.update(prefix, "utf8");
  h.update(content, "utf8");
  return `sha256:${h.digest("hex")}` as `sha256:${string}`;
}

function newEventId(): string {
  return ulid();
}

function tsNs(): number {
  return Date.now() * 1_000_000;
}

function tokenize(text: string): number {
  if (typeof text !== "string" || text.length === 0) return 0;
  return countTokens(text);
}

function redactedFor(
  content: string,
  ...arg_keys: string[]
): RedactedField {
  const field: RedactedField = {
    hash: sha256Segment(content, "claude-code:args"),
  };
  const tokens = tokenize(content);
  if (tokens > 0) field.tokens = tokens;
  const sizeBytes = Buffer.byteLength(content, "utf8");
  if (sizeBytes > 0) field.size_bytes = sizeBytes;
  if (arg_keys.length > 0) field.arg_keys = arg_keys;
  return field;
}

function redactedResult(
  content: string,
  tokenEstimate?: number,
): RedactedField {
  const field: RedactedField = {
    hash: sha256Segment(content, "claude-code:result"),
  };
  const tokens = tokenEstimate ?? tokenize(content);
  if (tokens > 0) field.tokens = tokens;
  const sizeBytes = Buffer.byteLength(content, "utf8");
  if (sizeBytes > 0) field.size_bytes = sizeBytes;
  return field;
}

/**
 * Derive a stable tool_call_id from a Claude Code hook payload. Claude Code
 * surfaces `tool_call_id` on tool events; if missing we fall back to a
 * hash of the hook input so before/after pairs can still be matched.
 */
function toolCallId(input: ClaudeCodeHookInput, suffixSeed: string): string {
  const raw =
    (input as unknown as { tool_call_id?: unknown }).tool_call_id ??
    JSON.stringify(input, Object.keys(input).sort());
  if (typeof raw === "string" && raw.length > 0) return raw;
  return `tcid_${sha256Hex(`${suffixSeed}|${JSON.stringify(input)}`).slice(0, 24)}`;
}

function parentRequestId(input: ClaudeCodeHookInput): string {
  return `req_${sha256Hex(input.session_id).slice(0, 16)}`;
}

// ─── risk classification ────────────────────────────────────────────────

type RiskClass =
  | "read"
  | "write"
  | "send"
  | "purchase"
  | "delete"
  | "execute"
  | "network_egress";

/**
 * Heuristic risk_class lookup keyed on Claude Code's canonical tool names.
 * Anything we don't know defaults to "execute" (safest classification
 * since Read/Write/Glob etc. are captured by name but new MCP tools fall
 * through here).
 */
const TOOL_RISK_CLASS: Record<string, RiskClass> = {
  Read: "read",
  Write: "write",
  Edit: "write",
  MultiEdit: "write",
  NotebookEdit: "write",
  Glob: "read",
  Grep: "read",
  Bash: "execute",
  KillBash: "execute",
  WebFetch: "network_egress",
  WebSearch: "network_egress",
  Agent: "execute",
  TodoWrite: "write",
};

function riskClassFor(toolName: string): RiskClass {
  // MCP tools are conventionally named "mcp__<server>__<tool>".
  if (toolName.startsWith("mcp__")) return "network_egress";
  return TOOL_RISK_CLASS[toolName] ?? "execute";
}

// ─── per-hook emitters ─────────────────────────────────────────────────

function normalizeSessionStart(
  input: Extract<ClaudeCodeHookInput, { hook_event_name: "SessionStart" }>,
): RunStartedEvent {
  const userInputText = `source=${input.source}`;
  const payload: RunStartedPayload = {
    task_id: input.session_id,
    user_input: {
      redacted: true,
      hash: sha256Segment(userInputText, "claude-code:start"),
    },
    recipe: {
      name: "claude-code-cli",
      commit: "a1f955e9f47fd3379b44f4aace65ab916c80519a",
    },
    environment: {
      cwd: input.cwd,
      permission_mode: input.permission_mode,
      transcript_path: input.transcript_path,
      ...(input.model !== undefined ? { model: input.model } : {}),
      ...(input.agent_type !== undefined ? { agent_type: input.agent_type } : {}),
    },
    harness_config: {
      claude_code_permission_mode: input.permission_mode,
    },
    pii_policy: "hash-only",
  };
  return make("run_started", payload);
}

function normalizeUserPromptSubmit(
  input: Extract<ClaudeCodeHookInput, { hook_event_name: "UserPromptSubmit" }>,
): ModelRequestedEvent {
  const prompt = input.prompt ?? "";
  const segments = ["seg-user-prompt"];
  const includedTokens = tokenize(prompt);
  const payload: ModelRequestedPayload = {
    request_id: parentRequestId(input),
    model_requested: input.permission_mode === "plan" ? "plan-mode" : "unknown",
    operation: "chat",
    messages_count: 1,
    tools_count: 0,
    segments,
    included_tokens: includedTokens,
    excluded_tokens: 0,
    cacheable_tokens: 0,
    pii_policy: "hash-only",
  };
  const otel: Record<string, unknown> = {
    "claude_code.permission_mode": input.permission_mode,
    "claude_code.cwd": input.cwd,
  };
  if (input.attachments !== undefined) {
    otel["claude_code.attachment_count"] = input.attachments.length;
  }
  payload.otel_attrs = otel;
  return make("model_requested", payload);
}

function normalizePreToolUse(
  input: Extract<ClaudeCodeHookInput, { hook_event_name: "PreToolUse" }>,
): ToolPlannedEvent {
  const tcid = toolCallId(input, "tool");
  const argKeys = Object.keys(input.tool_input ?? {});
  const argString = JSON.stringify(input.tool_input ?? {});
  const payload: ToolPlannedPayload = {
    tool_call_id: tcid,
    tool_name: input.tool_name,
    arguments_redacted: redactedFor(argString, ...argKeys),
    parent_request_id: parentRequestId(input),
    risk_class: riskClassFor(input.tool_name),
    approval_required: riskClassFor(input.tool_name) !== "read",
  };
  return make("tool_planned", payload);
}

function normalizePostToolUse(
  input: Extract<ClaudeCodeHookInput, { hook_event_name: "PostToolUse" }>,
): ToolCompletedEvent {
  const tcid = toolCallId(input, "tool");
  const resultString =
    typeof input.tool_response === "string"
      ? input.tool_response
      : JSON.stringify(input.tool_response);
  const payload: ToolCompletedPayload = {
    tool_call_id: tcid,
    status: "ok",
    result_redacted: redactedResult(resultString),
    latency_ms: 0,
    effect_summary: `tool=${input.tool_name} cwd=${input.cwd}`,
  };
  return make("tool_completed", payload);
}

function normalizePostToolUseFailure(
  input: Extract<ClaudeCodeHookInput, { hook_event_name: "PostToolUseFailure" }>,
): ActionRecoveredEvent {
  const tcid = toolCallId(input, "tool");
  const payload: ActionRecoveredPayload = {
    action_id: tcid,
    recovery_kind: input.is_interrupt === true ? "abandon" : "retry",
    outcome: "failed",
    recovered_effect_summary: `tool=${input.tool_name} error=${(input.error ?? "").slice(0, 200)}`,
  };
  return make("action_recovered", payload);
}

function normalizePreCompact(
  input: Extract<ClaudeCodeHookInput, { hook_event_name: "PreCompact" }>,
): ContextTransformedEvent {
  const beforeText = `claude-code:${input.session_id}:pre`;
  const afterText = `claude-code:${input.session_id}:post`;
  const payload: ContextTransformedPayload = {
    segment_id: `seg-cmp-${input.session_id.slice(-8)}`,
    applied_transforms: [
      {
        kind: "opaque_compaction",
        before_hash: "null",
        after_hash: sha256Segment(afterText, "claude-code:compact"),
        after_tokens: 0,
        reason: input.custom_instructions
          ? `user_compact_instructions:${input.custom_instructions}`
          : `claude-code_preCompact(${input.trigger})`,
        rule: input.trigger === "auto" ? "auto-compact" : "manual-compact",
        opaque: true,
        vendor_metadata: {
          vendor: "claude-code",
          compaction_kind: input.trigger,
        },
      },
    ],
    before_hash: ZERO_HASH,
    after_hash: sha256Segment(afterText, "claude-code:compact"),
    source_before: "system",
    source_after: "system",
    pii_policy: "hash-only",
  };
  void beforeText;
  return make("context_transformed", payload);
}

function normalizeSessionEnd(
  input: Extract<ClaudeCodeHookInput, { hook_event_name: "SessionEnd" }>,
): RunFinishedEvent {
  const statusMap: Record<string, RunFinishedPayload["status"]> = {
    clear: "success",
    logout: "success",
    prompt_input_exit: "success",
    other: "aborted",
  };
  const payload: RunFinishedPayload = {
    status: statusMap[input.reason] ?? "aborted",
    total_usage: { input_tokens: 0, output_tokens: 0 },
    total_cost_usd: 0,
    exit_reason: input.reason,
  };
  return {
    type: "run_finished",
    event_id: newEventId(),
    ts_ns: tsNs(),
    turn: 0,
    payload,
  };
}

function normalizeNotification(
  input: Extract<ClaudeCodeHookInput, { hook_event_name: "Notification" }>,
): StateChangedEvent {
  const payload: StateChangedPayload = {
    key: input.notification_type ?? "notification",
    before_hash: ZERO_HASH,
    after_hash: sha256Segment(input.message ?? "", "claude-code:notification"),
    scope: "session",
    reason: input.title ?? input.message ?? "claude-code notification",
  };
  return make("state_changed", payload);
}

function normalizeStop(
  _input: Extract<ClaudeCodeHookInput, { hook_event_name: "Stop" }>,
): RunFinishedEvent {
  const payload: RunFinishedPayload = {
    status: "success",
    total_usage: { input_tokens: 0, output_tokens: 0 },
    total_cost_usd: 0,
    exit_reason: "claude-code stop",
  };
  return {
    type: "run_finished",
    event_id: newEventId(),
    ts_ns: tsNs(),
    turn: 0,
    payload,
  };
}

function normalizeSubagentStop(
  input: Extract<ClaudeCodeHookInput, { hook_event_name: "SubagentStop" }>,
): RunFinishedEvent {
  const stopPayload: RunFinishedPayload = {
    status: "success",
    total_usage: { input_tokens: 0, output_tokens: 0 },
    total_cost_usd: 0,
    exit_reason: `subagent=${input.agent_type} id=${input.agent_id}`,
  };
  return {
    type: "run_finished",
    event_id: newEventId(),
    ts_ns: tsNs(),
    turn: 0,
    payload: stopPayload,
  };
}

// ─── envelope factory ───────────────────────────────────────────────────

function make<T extends EventType>(
  _type: T,
  payload: Extract<Event, { type: T }>["payload"],
): Extract<Event, { type: T }> {
  return {
    event_id: newEventId(),
    ts_ns: tsNs(),
    turn: 0,
    span_id: null,
    parent_event_id: null,
    type: _type,
    payload,
  } as unknown as Extract<Event, { type: T }>;
}

// ─── public surface ─────────────────────────────────────────────────────

/**
 * Map a Claude Code hook name + JSON payload into one FlowProbe Event.
 * Returns `null` for any hook name we don't recognize — the CLI must treat
 * that as "log + exit 0" so a bad router never breaks the agent loop.
 */
export function normalize(
  hookName: SupportedHookName,
  rawPayload: unknown,
): Event | null {
  // Claude Code emits the full envelope as one JSON object; we narrow to
  // the base-input shape via destructure-and-discard. This keeps the
  // function permissive against schema additions.
  const input = rawPayload as ClaudeCodeHookInput;

  switch (hookName) {
    case "SessionStart":
      if (input.hook_event_name !== "SessionStart") return null;
      return normalizeSessionStart(input);
    case "UserPromptSubmit":
      if (input.hook_event_name !== "UserPromptSubmit") return null;
      return normalizeUserPromptSubmit(input);
    case "PreToolUse":
      if (input.hook_event_name !== "PreToolUse") return null;
      return normalizePreToolUse(input);
    case "PostToolUse":
      if (input.hook_event_name !== "PostToolUse") return null;
      return normalizePostToolUse(input);
    case "PostToolUseFailure":
      if (input.hook_event_name !== "PostToolUseFailure") return null;
      return normalizePostToolUseFailure(input);
    case "PreCompact":
      if (input.hook_event_name !== "PreCompact") return null;
      return normalizePreCompact(input);
    case "SessionEnd":
      if (input.hook_event_name !== "SessionEnd") return null;
      return normalizeSessionEnd(input);
    case "Notification":
      if (input.hook_event_name !== "Notification") return null;
      return normalizeNotification(input);
    case "Stop":
      if (input.hook_event_name !== "Stop") return null;
      return normalizeStop(input);
    case "SubagentStop":
      if (input.hook_event_name !== "SubagentStop") return null;
      return normalizeSubagentStop(input);
    default:
      return null;
  }
}

/**
 * Derive a deterministic session id from Claude Code's `session_id`. The
 * upstream value is already a stable UUID/ULID-shaped identifier, but
 * FlowProbe's schema allows either. We pass it through unchanged when it
 * matches the accepted pattern; we re-shape via sha256 only as a safety
 * fallback for malformed upstream ids.
 */
export function sessionIdFromClaude(sessionId: string): string {
  if (
    /^[0-9A-HJKMNP-TV-Z]{26}$/.test(sessionId) ||
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(
      sessionId,
    )
  ) {
    return sessionId;
  }
  const hex = sha256Hex(`claude-code:${sessionId}`);
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join("-");
}

/**
 * Suppress unused-import lint for helpers kept for symmetry with the
 * future variation set we expect to need.
 */
void randomBytes;
