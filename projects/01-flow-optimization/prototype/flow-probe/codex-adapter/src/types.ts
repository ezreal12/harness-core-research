/*
 * types.ts — TypeScript types for the OpenAI Codex CLI JSON event stream
 * and the narrow slice of FlowProbe shapes this adapter needs.
 *
 * We deliberately define the FlowProbe types we consume inline (mirroring
 * `flowprobe-schema`'s `src/types.ts`) and import the rest via relative
 * path so the adapter works before the workspace `npm install` step has
 * created `node_modules/flowprobe-schema`.
 *
 * Codex's `codex exec --json` mode (and the corresponding interactive mode)
 * writes one JSON object per line to stdout. Anything we don't recognise
 * is passed through as `unknown` and dropped by the normaliser (with a
 * logged warning), so we stay forward-compatible when Codex adds new
 * event types.
 */

// ─── Codex event taxonomy ─────────────────────────────────────────────────

export type CodexItemType =
  | "message"
  | "tool_call"
  | "tool_result"
  | "reasoning";

export interface CodexMessageItem {
  type: "message";
  id: string;
  role: "developer" | "user" | "assistant" | "system";
  content: string | CodexContentPart[];
}

export interface CodexToolCallItem {
  type: "tool_call";
  id: string;
  call_id?: string;
  name: string;
  arguments: unknown;
  risk_class?: string;
}

export interface CodexToolResultItem {
  type: "tool_result";
  id: string;
  call_id: string;
  output: unknown;
  status?: "ok" | "error" | "timeout" | "denied";
  error_message?: string;
  latency_ms?: number;
}

export interface CodexReasoningItem {
  type: "reasoning";
  id: string;
  text: string;
  encrypted?: boolean;
}

export type CodexItem =
  | CodexMessageItem
  | CodexToolCallItem
  | CodexToolResultItem
  | CodexReasoningItem;

export interface CodexContentPart {
  type: "text" | "image" | "refusal";
  text?: string;
  refusal?: string;
}

export interface CodexUsage {
  input_tokens?: number;
  output_tokens?: number;
  cached_read_tokens?: number;
  cached_write_tokens?: number;
  reasoning_tokens?: number;
  total_tokens?: number;
}

export interface CodexThreadStartedEvent {
  type: "thread.started";
  thread_id: string;
  started_at?: string;
  harness_version?: string;
  model?: string;
}

export interface CodexTurnStartedEvent {
  type: "turn.started";
  turn_id: string;
  thread_id?: string;
}

export interface CodexItemCreatedEvent {
  type: "item.created";
  item: CodexItem;
  thread_id?: string;
  turn_id?: string;
}

export interface CodexItemCompletedEvent {
  type: "item.completed";
  item: CodexItem;
  thread_id?: string;
  turn_id?: string;
}

export interface CodexItemUpdatedEvent {
  type: "item.updated";
  item: CodexItem;
  thread_id?: string;
  turn_id?: string;
}

export interface CodexTurnCompletedEvent {
  type: "turn.completed";
  turn_id: string;
  usage?: CodexUsage;
  finish_reason?: string;
  thread_id?: string;
}

export interface CodexThreadCompletedEvent {
  type: "thread.completed";
  thread_id: string;
  status: "success" | "error" | "timeout" | "aborted";
  exit_reason?: string;
  total_usage?: CodexUsage;
  total_cost_usd?: number;
}

export interface CodexErrorEvent {
  type: "error";
  message: string;
  code?: string;
  thread_id?: string;
}

export interface CodexLogEvent {
  type: "log";
  level: "debug" | "info" | "warn" | "error";
  message: string;
  thread_id?: string;
}

export type CodexEvent =
  | CodexThreadStartedEvent
  | CodexTurnStartedEvent
  | CodexItemCreatedEvent
  | CodexItemCompletedEvent
  | CodexItemUpdatedEvent
  | CodexTurnCompletedEvent
  | CodexThreadCompletedEvent
  | CodexErrorEvent
  | CodexLogEvent;

export interface CodexParseResult {
  ok: boolean;
  event?: CodexEvent;
  raw: string;
  error?: string;
}

/**
 * Type-narrow helper: returns true when the raw object is one of the known
 * Codex top-level event shapes. Used by the wrapper to reject malformed
 * lines without throwing.
 */
export function isCodexEvent(value: unknown): value is CodexEvent {
  if (value === null || typeof value !== "object") return false;
  const t = (value as { type?: unknown }).type;
  if (typeof t !== "string") return false;
  return (
    t === "thread.started" ||
    t === "turn.started" ||
    t === "item.created" ||
    t === "item.updated" ||
    t === "item.completed" ||
    t === "turn.completed" ||
    t === "thread.completed" ||
    t === "error" ||
    t === "log"
  );
}

// ─── FlowProbe shapes (mirror of flowprobe-schema/src/types.ts) ───────────
//
// We re-declare the narrow set we use inline so the adapter is self-contained
// when no `npm install` has been run. After workspace install these stay in
// lockstep with the schema via the eval-runner byte-stable snapshot test.

export type PiiPolicy =
  | "local-only"
  | "hash-only"
  | "aggregate-only"
  | "unrestricted";

export type Sensitivity =
  | "public"
  | "personal"
  | "org_internal"
  | "secret"
  | "regulated";

export type Source =
  | "user"
  | "system"
  | "skill"
  | "agents_md"
  | "claude_md"
  | "memory"
  | "retrieval"
  | "tool_result"
  | "plugin"
  | "sub_agent_result"
  | "developer";

export type Trust =
  | "system"
  | "developer"
  | "user"
  | "tool"
  | "untrusted";

export interface Provenance {
  uri: string;
  content_hash: `sha256:${string}`;
  acquired_at: string;
  version?: string;
  harness_path?: string;
}

export interface RoleAndPriority {
  tier: number;
  trust: Trust;
  label: string;
}

export interface Budget {
  candidate_tokens: number;
  selected_tokens: number;
  omitted_tokens: number;
  tool_schema_tokens: number;
}

export interface TransformRecord {
  kind:
    | "passthrough"
    | "select"
    | "exclude"
    | "dedup"
    | "summarize"
    | "compress"
    | "redact"
    | "serialize"
    | "opaque_compaction"
    | "re_encode"
    | "tool_discover";
  before_hash: `sha256:${string}` | "null";
  after_hash: `sha256:${string}`;
  before_tokens?: number;
  after_tokens: number;
  reason: string;
  rule?: string;
  parameters?: Record<string, unknown>;
  opaque: boolean;
}

export interface ContextSegment {
  segment_id: string;
  source: Source;
  provenance: Provenance;
  role_and_priority: RoleAndPriority;
  sensitivity: Sensitivity;
  transforms: TransformRecord[];
  budget: Budget;
  pii_policy: PiiPolicy;
}

// ─── FlowProbe 14-event envelope ──────────────────────────────────────────

export type EventType =
  | "run_started"
  | "context_discovered"
  | "context_transformed"
  | "model_requested"
  | "model_completed"
  | "tool_planned"
  | "tool_started"
  | "tool_completed"
  | "state_changed"
  | "memory_read"
  | "memory_written"
  | "action_committed"
  | "action_recovered"
  | "run_finished";

export interface EventEnvelope<TPayload> {
  event_id: string;
  type: EventType;
  ts_ns: number;
  turn: number;
  payload: TPayload;
  span_id?: string | null;
  parent_event_id?: string | null;
}

export interface RunStartedUserInput {
  redacted: true;
  hash: `sha256:${string}`;
  token_estimate?: number;
}

export interface RunStartedRecipe {
  name: string;
  commit: string;
  source?: string;
}

export interface RunStartedPayload {
  task_id: string;
  user_input: RunStartedUserInput;
  recipe: RunStartedRecipe;
  environment?: Record<string, unknown>;
  harness_config?: Record<string, unknown>;
  pii_policy?: PiiPolicy;
}

export interface ContextDiscoveredPayload {
  source: Source;
  count: number;
  candidate_tokens: number;
  segment_ids: string[];
}

export interface ModelRequestedPayload {
  request_id: string;
  model_requested: string;
  operation: "chat" | "text_completion" | "generate_content" | "responses";
  messages_count: number;
  tools_count: number;
  segments: string[];
  included_tokens: number;
  excluded_tokens: number;
  cacheable_tokens: number;
  system_prompt_hash?: `sha256:${string}`;
  estimated_cost_usd?: number;
  otel_attrs?: Record<string, unknown>;
  pii_policy?: PiiPolicy;
}

export interface ModelCompletedUsage {
  input_tokens: number;
  output_tokens: number;
  cached_read_tokens?: number;
  cached_write_tokens?: number;
  reasoning_tokens?: number;
}

export interface ModelCompletedPayload {
  request_id: string;
  model_actual: string;
  finish_reason:
    | "end_turn"
    | "stop"
    | "length"
    | "tool_use"
    | "content_filter"
    | "error";
  usage: ModelCompletedUsage;
  latency_ms: number;
  response_id?: string;
  cost_usd?: number;
  otel_attrs?: Record<string, unknown>;
}

export interface ToolPlannedPayload {
  tool_call_id: string;
  tool_name: string;
  arguments_redacted: {
    hash: `sha256:${string}`;
    arg_keys?: string[];
    size_bytes: number;
  };
  parent_request_id: string;
  risk_class:
    | "read"
    | "write"
    | "send"
    | "purchase"
    | "delete"
    | "execute"
    | "network_egress";
  approval_required?: boolean;
  policy_decision?: { verdict?: string; rule?: string };
}

export interface ToolStartedPayload {
  tool_call_id: string;
  started_at_ns: number;
}

export interface ToolCompletedPayload {
  tool_call_id: string;
  status: "ok" | "error" | "timeout" | "denied";
  result_redacted: {
    hash: `sha256:${string}`;
    size_bytes: number;
    truncated?: boolean;
  };
  latency_ms: number;
  effect_summary?: string;
}

export interface StateChangedPayload {
  key: string;
  before_hash: `sha256:${string}`;
  after_hash: `sha256:${string}`;
  scope: "session" | "working_dir" | "repo" | "global";
  reason?: string;
}

export interface RunFinishedPayload {
  status: "success" | "error" | "timeout" | "aborted";
  total_usage: ModelCompletedUsage & {
    tool_calls?: number;
    sub_agent_calls?: number;
  };
  total_cost_usd: number;
  exit_reason: string;
  summary_redacted?: {
    hash: `sha256:${string}`;
    tokens?: number;
  };
}

export type FlowProbeEvent =
  | (EventEnvelope<RunStartedPayload> & { type: "run_started" })
  | (EventEnvelope<ContextDiscoveredPayload> & { type: "context_discovered" })
  | (EventEnvelope<ModelRequestedPayload> & { type: "model_requested" })
  | (EventEnvelope<ModelCompletedPayload> & { type: "model_completed" })
  | (EventEnvelope<ToolPlannedPayload> & { type: "tool_planned" })
  | (EventEnvelope<ToolStartedPayload> & { type: "tool_started" })
  | (EventEnvelope<ToolCompletedPayload> & { type: "tool_completed" })
  | (EventEnvelope<StateChangedPayload> & { type: "state_changed" })
  | (EventEnvelope<RunFinishedPayload> & { type: "run_finished" });
