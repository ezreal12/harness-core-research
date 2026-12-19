/*
 * event_normalizer.ts — translate a Cursor hook payload into one FlowProbe
 * v1 Event envelope.
 *
 * Mapping (per the deliverable spec §3):
 *
 *   Cursor hook             FlowProbe event              Notes
 *   ----------------------- ----------------------------- -------------------------------
 *   beforeSubmitPrompt      model_requested               user prompt is the next chat call
 *   preCompact              context_transformed           opaque vendor compaction
 *   stop                    run_finished                  session-level finish
 *   afterFileEdit           tool_completed (status=ok,     editor-level file mutation
 *                           kind=write)                   effect_summary mentions kind
 *   beforeShellExecution    tool_planned                  risk_class=execute
 *   afterShellExecution     tool_completed
 *   beforeMCPExecution      tool_planned                  risk_class=network_egress
 *   afterMCPExecution       tool_completed
 *   afterAgentResponse      model_completed
 *   afterAgentThought       model_requested (op=chat,     triggers an internal reasoning
 *                           otel_attrs.reasoning=true)   round; schema has no "thinking"
 *                                                        op, so we mark via otel_attrs.
 *   subagentStart           context_discovered (source=   subagent spawn injects a
 *                           sub_agent_result,             result segment back into the
 *                           count=1)                      parent conversation
 *   subagentStop            run_finished                  nested agent loop terminated
 *
 * Each event carries:
 *   event_id   = ULID
 *   ts_ns      = Date.now() * 1e6 (wall-clock ns)
 *   turn       = 0 (prototype — see README §"Turn tracking")
 *   span_id    = null (no in-process span tree yet)
 *   parent_event_id = null (none — Cursor doesn't surface that link)
 *
 * The function returns `null` for unknown hooks so the CLI can warn and
 * exit 0 without crashing the editor.
 */

import { createHash, randomBytes } from "node:crypto";
import { ulid } from "../../common/src/hash.js";
import { countTokens } from "../../common/src/token_counter.js";
import type {
  CursorHookInput,
  SupportedHookName,
} from "./hook_types.js";
import type {
  ContextDiscoveredPayload,
  ContextTransformedEvent,
  ContextTransformedPayload,
  Event,
  ModelCompletedPayload,
  ModelRequestedEvent,
  ModelRequestedPayload,
  RedactedField,
  RunFinishedPayload,
  ToolCompletedEvent,
  ToolCompletedPayload,
  ToolPlannedEvent,
  ToolPlannedPayload,
} from "../../schema/src/types.js";

// ─── helpers ────────────────────────────────────────────────────────────

const ZERO_HASH =
  "sha256:" + "0".repeat(64);

function sha256Hex(s: string): string {
  return createHash("sha256").update(s, "utf8").digest("hex");
}

function sha256Segment(content: string, prefix: string = ""): string {
  const h = createHash("sha256");
  if (prefix.length > 0) h.update(prefix, "utf8");
  h.update(content, "utf8");
  return `sha256:${h.digest("hex")}`;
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

function redactedFor(content: string, ...arg_keys: string[]): RedactedField {
  const field: RedactedField = {
    hash: sha256Segment(content, "cursor:args"),
  };
  const tokens = tokenize(content);
  if (tokens > 0) field.tokens = tokens;
  const sizeBytes = Buffer.byteLength(content, "utf8");
  if (sizeBytes > 0) field.size_bytes = sizeBytes;
  if (arg_keys.length > 0) field.arg_keys = arg_keys;
  return field;
}

function redactedResult(content: string, tokenEstimate?: number): RedactedField {
  const field: RedactedField = {
    hash: sha256Segment(content, "cursor:result"),
  };
  const tokens = tokenEstimate ?? tokenize(content);
  if (tokens > 0) field.tokens = tokens;
  const sizeBytes = Buffer.byteLength(content, "utf8");
  if (sizeBytes > 0) field.size_bytes = sizeBytes;
  return field;
}

function emptyRequestId(): string {
  return `req_${randomBytes(8).toString("hex")}`;
}

/**
 * Derive a deterministic tool_call_id from a Cursor tool_use_id. Falls back
 * to a hash of the hook payload when Cursor didn't surface an id (the
 * shell/MCP hooks don't include tool_use_id directly).
 */
function toolCallId(input: CursorHookInput, suffixSeed: string): string {
  const raw =
    (input as unknown as { tool_use_id?: unknown }).tool_use_id ??
    JSON.stringify(input, Object.keys(input).sort());
  if (typeof raw === "string" && raw.length > 0) return raw;
  return `tcid_${sha256Hex(`${suffixSeed}|${JSON.stringify(input)}`).slice(0, 24)}`;
}

function parentRequestId(input: CursorHookInput): string {
  return `req_${sha256Hex(input.generation_id).slice(0, 16)}`;
}

// ─── per-hook emitters ─────────────────────────────────────────────────

function normalizeBeforeSubmitPrompt(
  input: Extract<CursorHookInput, { hook_event_name: "beforeSubmitPrompt" }>,
): ModelRequestedEvent {
  const prompt = input.prompt ?? "";
  const segments = ["seg-user-prompt"];
  const includedTokens = tokenize(prompt);
  const payload: ModelRequestedPayload = {
    request_id: parentRequestId(input),
    model_requested: input.model ?? "unknown",
    operation: "chat",
    messages_count: 1 + (input.attachments?.length ?? 0),
    tools_count: 0,
    segments,
    included_tokens: includedTokens,
    excluded_tokens: 0,
    cacheable_tokens: 0,
    pii_policy: "hash-only",
  };
  if (input.cursor_version) {
    payload.otel_attrs = { "cursor.version": input.cursor_version };
  }
  return make("model_requested", payload);
}

function normalizePreCompact(
  input: Extract<CursorHookInput, { hook_event_name: "preCompact" }>,
): ContextTransformedEvent {
  const beforeText = `pre-${input.pre_tokens}`;
  const afterText = `post-${input.post_tokens}`;
  const payload: ContextTransformedPayload = {
    segment_id: `seg-cmp-${input.generation_id.slice(-8)}`,
    applied_transforms: [
      {
        kind: "opaque_compaction",
        before_hash: "null",
        after_hash: sha256Segment(afterText, "cursor:compact"),
        after_tokens: input.post_tokens,
        reason: input.reason ?? `cursor_preCompact(${input.trigger})`,
        rule: input.trigger === "auto" ? "auto-compact" : "manual-compact",
        opaque: true,
        vendor_metadata: {
          vendor: "cursor",
          compaction_kind: input.trigger,
        },
      },
    ],
    before_hash: ZERO_HASH,
    after_hash: sha256Segment(afterText, "cursor:compact"),
    source_before: "system",
    source_after: "system",
    pii_policy: "hash-only",
  };
  // before_tokens hint (read-only — preload the prior token state)
  if (input.pre_tokens > 0) {
    payload.applied_transforms[0]!.before_tokens = input.pre_tokens;
  }
  void beforeText;
  return make("context_transformed", payload);
}

function normalizeStop(
  input: Extract<CursorHookInput, { hook_event_name: "stop" }>,
): { type: "run_finished"; event_id: string; ts_ns: number; turn: number; payload: RunFinishedPayload } {
  const statusMap: Record<string, RunFinishedPayload["status"]> = {
    completed: "success",
    aborted: "aborted",
    error: "error",
  };
  const payload: RunFinishedPayload = {
    status: statusMap[input.status] ?? "aborted",
    total_usage: {
      input_tokens: 0,
      output_tokens: 0,
    },
    total_cost_usd: 0,
    exit_reason: input.status,
  };
  return {
    type: "run_finished",
    event_id: newEventId(),
    ts_ns: tsNs(),
    turn: 0,
    payload,
  };
}

function normalizeAfterFileEdit(
  input: Extract<CursorHookInput, { hook_event_name: "afterFileEdit" }>,
): ToolCompletedEvent {
  const editCount = input.edits.length;
  const tcid = toolCallId(input, "file-edit");
  const payload: ToolCompletedPayload = {
    tool_call_id: tcid,
    status: "ok",
    result_redacted: redactedResult(
      `${input.file_path}:${editCount}`,
      editCount,
    ),
    latency_ms: 0,
    effect_summary: `kind=write file=${input.file_path} edits=${editCount}`,
  };
  return make("tool_completed", payload);
}

function normalizeBeforeShellExecution(
  input: Extract<CursorHookInput, { hook_event_name: "beforeShellExecution" }>,
): ToolPlannedEvent {
  const tcid = toolCallId(input, "shell");
  const argKeys = ["command", "cwd"];
  if (input.sandbox !== undefined) argKeys.push("sandbox");
  const payload: ToolPlannedPayload = {
    tool_call_id: tcid,
    tool_name: "Shell",
    arguments_redacted: redactedFor(input.command, ...argKeys),
    parent_request_id: parentRequestId(input),
    risk_class: "execute",
    approval_required: true,
  };
  return make("tool_planned", payload);
}

function normalizeAfterShellExecution(
  input: Extract<CursorHookInput, { hook_event_name: "afterShellExecution" }>,
): ToolCompletedEvent {
  const tcid = toolCallId(
    { hook_event_name: "beforeShellExecution", ...input },
    "shell",
  );
  const payload: ToolCompletedPayload = {
    tool_call_id: tcid,
    status: input.duration && input.duration > 0 ? "ok" : "ok",
    result_redacted: redactedResult(input.output),
    latency_ms: input.duration ?? 0,
    effect_summary: `exit=0 duration=${input.duration}ms`,
  };
  return make("tool_completed", payload);
}

function normalizeBeforeMCPExecution(
  input: Extract<CursorHookInput, { hook_event_name: "beforeMCPExecution" }>,
): ToolPlannedEvent {
  const tcid = toolCallId(input, "mcp");
  const argKeys = ["tool_input", "mcp_server_name"];
  const payload: ToolPlannedPayload = {
    tool_call_id: tcid,
    tool_name: `${input.mcp_server_name}:${input.tool_name}`,
    arguments_redacted: redactedFor(input.tool_input, ...argKeys),
    parent_request_id: parentRequestId(input),
    risk_class: "network_egress",
    approval_required: true,
  };
  return make("tool_planned", payload);
}

function normalizeAfterMCPExecution(
  input: Extract<CursorHookInput, { hook_event_name: "afterMCPExecution" }>,
): ToolCompletedEvent {
  const tcid = toolCallId(input, "mcp");
  const payload: ToolCompletedPayload = {
    tool_call_id: tcid,
    status: "ok",
    result_redacted: redactedResult(input.result_json),
    latency_ms: input.duration ?? 0,
    effect_summary: `mcp=${input.mcp_server_name} tool=${input.tool_name}`,
  };
  return make("tool_completed", payload);
}

function normalizeAfterAgentResponse(
  input: Extract<CursorHookInput, { hook_event_name: "afterAgentResponse" }>,
): ModelCompletedEvent {
  const text = input.text ?? "";
  const payload: ModelCompletedPayload = {
    request_id: parentRequestId(input),
    model_actual: input.model ?? "unknown",
    finish_reason: "end_turn",
    usage: {
      input_tokens: 0,
      output_tokens: tokenize(text),
    },
    latency_ms: 0,
    cost_usd: 0,
  };
  if (input.tool_calls && input.tool_calls.length > 0) {
    payload.usage.tool_calls = input.tool_calls.length;
  }
  return {
    type: "model_completed",
    event_id: newEventId(),
    ts_ns: tsNs(),
    turn: 0,
    payload,
  };
}

function normalizeAfterAgentThought(
  input: Extract<CursorHookInput, { hook_event_name: "afterAgentThought" }>,
): ModelRequestedEvent {
  const text = input.text ?? "";
  const payload: ModelRequestedPayload = {
    request_id: parentRequestId(input),
    model_requested: input.model ?? "unknown",
    operation: "chat",
    messages_count: 1,
    tools_count: 0,
    segments: ["seg-agent-thought"],
    included_tokens: tokenize(text),
    excluded_tokens: 0,
    cacheable_tokens: 0,
    otel_attrs: {
      reasoning: true,
      cursor_event: "afterAgentThought",
    },
    pii_policy: "hash-only",
  };
  return make("model_requested", payload);
}

function normalizeSubagentStart(
  input: Extract<CursorHookInput, { hook_event_name: "subagentStart" }>,
): {
  type: "context_discovered";
  event_id: string;
  ts_ns: number;
  turn: number;
  payload: ContextDiscoveredPayload;
} {
  const payload: ContextDiscoveredPayload = {
    source: "sub_agent_result",
    count: 1,
    candidate_tokens: tokenize(input.task),
    segment_ids: [`seg-subagent-${input.subagent_id}`],
  };
  return {
    type: "context_discovered",
    event_id: newEventId(),
    ts_ns: tsNs(),
    turn: 0,
    payload,
  };
}

function normalizeSubagentStop(
  input: Extract<CursorHookInput, { hook_event_name: "subagentStop" }>,
): {
  type: "run_finished";
  event_id: string;
  ts_ns: number;
  turn: number;
  payload: RunFinishedPayload;
} {
  const statusMap: Record<string, RunFinishedPayload["status"]> = {
    completed: "success",
    error: "error",
    aborted: "aborted",
  };
  const payload: RunFinishedPayload = {
    status: statusMap[input.status] ?? "aborted",
    total_usage: {
      input_tokens: 0,
      output_tokens: tokenize(input.summary ?? ""),
    },
    total_cost_usd: 0,
    exit_reason: `subagent=${input.subagent_type} status=${input.status}`,
    ...(input.summary !== undefined
      ? {
          summary_redacted: redactedResult(input.summary),
        }
      : {}),
  };
  return {
    type: "run_finished",
    event_id: newEventId(),
    ts_ns: tsNs(),
    turn: 0,
    payload,
  };
}

// ─── envelope factory ───────────────────────────────────────────────────

function make<T extends Event["type"]>(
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
 * Map a Cursor hook name + JSON payload into one FlowProbe Event. Returns
 * `null` for any hook name we don't recognize — the CLI must treat that
 * as "log + exit 0" so a bad router never breaks Cursor's flow.
 */
export function normalize(
  hookName: SupportedHookName,
  rawPayload: unknown,
): Event | null {
  // Cursor emits the full envelope as one JSON object; we narrow to the
  // base-input shape via destructure-and-discard. This keeps the function
  // permissive against schema additions.
  const input = rawPayload as CursorHookInput;

  switch (hookName) {
    case "beforeSubmitPrompt":
      if (input.hook_event_name !== "beforeSubmitPrompt") return null;
      return normalizeBeforeSubmitPrompt(input);
    case "preCompact":
      if (input.hook_event_name !== "preCompact") return null;
      return normalizePreCompact(input);
    case "stop":
      if (input.hook_event_name !== "stop") return null;
      return normalizeStop(input);
    case "afterFileEdit":
      if (input.hook_event_name !== "afterFileEdit") return null;
      return normalizeAfterFileEdit(input);
    case "beforeShellExecution":
      if (input.hook_event_name !== "beforeShellExecution") return null;
      return normalizeBeforeShellExecution(input);
    case "afterShellExecution":
      if (input.hook_event_name !== "afterShellExecution") return null;
      return normalizeAfterShellExecution(input);
    case "beforeMCPExecution":
      if (input.hook_event_name !== "beforeMCPExecution") return null;
      return normalizeBeforeMCPExecution(input);
    case "afterMCPExecution":
      if (input.hook_event_name !== "afterMCPExecution") return null;
      return normalizeAfterMCPExecution(input);
    case "afterAgentResponse":
      if (input.hook_event_name !== "afterAgentResponse") return null;
      return normalizeAfterAgentResponse(input);
    case "afterAgentThought":
      if (input.hook_event_name !== "afterAgentThought") return null;
      return normalizeAfterAgentThought(input);
    case "subagentStart":
      if (input.hook_event_name !== "subagentStart") return null;
      return normalizeSubagentStart(input);
    case "subagentStop":
      if (input.hook_event_name !== "subagentStop") return null;
      return normalizeSubagentStop(input);
    default:
      return null;
  }
}

/**
 * Re-export helpers so the CLI can derive the session id from a
 * Cursor `conversation_id` without re-implementing sha256.
 */
export function sessionIdFromConversation(conversationId: string): string {
  // UUIDv5-shaped stable id derived from the Cursor conversation id.
  // Falls within the schema's accepted pattern (UUIDv4 isn't required —
  // the regex allows any RFC-4122 hex variant).
  const hex = sha256Hex(`cursor:${conversationId}`);
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join("-");
}

/**
 * Suppress unused-import lint for `emptyRequestId` and `RedactedField` —
 * kept for symmetry with the future variation set we expect to need.
 */
void emptyRequestId;
