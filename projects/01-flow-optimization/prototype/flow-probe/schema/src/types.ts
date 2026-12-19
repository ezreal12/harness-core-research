/* eslint-disable */
// Auto-generated reference types for FlowProbe manifest v1.
// Hand-maintained mirror of ../flowprobe.schema.json (JSON Schema 2020-12).
// The schema is the single source of truth; this file is for TypeScript
// consumers and must be kept in sync if $defs change.

export const MANIFEST_SCHEMA_ID = "flowprobe.manifest/v1";
export const MANIFEST_SCHEMA_URL =
  "https://harness-core-research.local/schemas/flowprobe/manifest/v1.json";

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

export type TransformKind =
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

export type Trust =
  | "system"
  | "developer"
  | "user"
  | "tool"
  | "untrusted";

export type CacheHit = "unknown" | "hit" | "miss" | "write";

export type SessionIdPattern =
  | string
  | `${string}-${string}-${string}-${string}-${string}`;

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

export type ExcludedReason =
  | "budget"
  | "policy"
  | "sensitivity"
  | "tool_discovery"
  | "dup"
  | "memory.top_k_filter"
  | "memory.budget";

export type MissReason =
  | "prefix_changed"
  | "expired"
  | "evicted"
  | "below_min";

export interface CacheRecord {
  segment_hash: `sha256:${string}`;
  breakpoint_after: boolean;
  hit: CacheHit;
  provider_cache_key?: string;
  ttl_seconds?: number;
  miss_reason?: MissReason | null;
}

export interface Effect {
  included: boolean;
  excluded_reason?: ExcludedReason | null;
  downstream_token_count?: number;
  downstream_hash?: `sha256:${string}`;
}

export interface VendorMetadata {
  vendor?: string;
  compaction_kind?: string;
  [key: string]: unknown;
}

export interface TransformRecord {
  kind: TransformKind;
  before_hash: `sha256:${string}` | "null";
  after_hash: `sha256:${string}`;
  before_tokens?: number;
  after_tokens: number;
  reason: string;
  rule?: string;
  parameters?: Record<string, unknown>;
  opaque: boolean;
  vendor_metadata?: VendorMetadata;
}

export interface RedactedField {
  hash: `sha256:${string}`;
  tokens?: number;
  size_bytes?: number;
  truncated?: boolean;
  arg_keys?: string[];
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
  cache?: CacheRecord;
  effect?: Effect;
}

export type SpanKind =
  | "LLM"
  | "EMBEDDING"
  | "CHAIN"
  | "RETRIEVER"
  | "RERANKER"
  | "TOOL"
  | "AGENT"
  | "GUARDRAIL"
  | "EVALUATOR"
  | "PROMPT";

export interface SpanRef {
  span_id: string;
  name: string;
  kind: SpanKind;
  start_ns: number;
  parent_span_id?: string | null;
  end_ns?: number | null;
  attributes?: Record<string, unknown>;
}

export interface Recipe {
  name: string;
  commit: string;
  source?: string;
}

export interface Usage {
  input_tokens: number;
  output_tokens: number;
  cached_read_tokens?: number;
  cached_write_tokens?: number;
  reasoning_tokens?: number;
  tool_calls?: number;
  sub_agent_calls?: number;
}

export interface Approval {
  verdict: "granted" | "denied" | "ask" | "not_required";
  approver?: string;
  at_ns?: number;
  rule?: string;
}

export type ModelOperation =
  | "chat"
  | "text_completion"
  | "generate_content"
  | "responses";

export type FinishReason =
  | "end_turn"
  | "stop"
  | "length"
  | "tool_use"
  | "content_filter"
  | "error";

export type ToolStatus = "ok" | "error" | "timeout" | "denied";

export type RiskClass =
  | "read"
  | "write"
  | "send"
  | "purchase"
  | "delete"
  | "execute"
  | "network_egress";

export type StateScope = "session" | "working_dir" | "repo" | "global";

export type MemoryKind =
  | "user_preference"
  | "project_fact"
  | "decision"
  | "experience"
  | "inference";

export type ActionKind =
  | "external_send"
  | "file_write"
  | "shell_exec"
  | "git_commit"
  | "git_push"
  | "db_write"
  | "deployment"
  | "purchase"
  | "permission_change"
  | "sub_agent_spawn"
  | "external_api_call";

export type RecoveryKind =
  | "retry"
  | "resume"
  | "rollback"
  | "compensate"
  | "abandon";

export type RecoveryOutcome = "success" | "failed" | "partial";

export type RunStatus = "success" | "error" | "timeout" | "aborted";

export interface RunStartedUserInput {
  redacted: true;
  hash: `sha256:${string}`;
  token_estimate?: number;
}

export interface RunStartedRecipe {
  name: string;
  commit: string;
}

export interface RunStartedPayload {
  task_id: string;
  user_input: RunStartedUserInput;
  recipe: RunStartedRecipe;
  environment?: Record<string, unknown>;
  harness_config?: {
    max_tokens?: number;
    temperature?: number;
    reasoning_effort?: string;
    [key: string]: unknown;
  };
  pii_policy?: PiiPolicy;
}

export interface ContextDiscoveredPayload {
  source: Source;
  count: number;
  candidate_tokens: number;
  segment_ids: string[];
}

export interface ContextTransformedPayload {
  segment_id: string;
  applied_transforms: TransformRecord[];
  before_hash: `sha256:${string}`;
  after_hash: `sha256:${string}`;
  source_before?: Source;
  source_after?: Source;
  pii_policy?: PiiPolicy;
}

export interface ModelRequestedPayload {
  request_id: string;
  model_requested: string;
  operation: ModelOperation;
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

export interface CompactionMarker {
  compacted: boolean;
  kind?: "vendor-opaque" | "client-summary";
  vendor_item_hash?: `sha256:${string}`;
}

export interface ModelCompletedPayload {
  request_id: string;
  model_actual: string;
  finish_reason: FinishReason;
  usage: Usage;
  latency_ms: number;
  response_id?: string;
  cost_usd?: number;
  otel_attrs?: Record<string, unknown>;
  compaction_marker?: CompactionMarker;
}

export interface PolicyDecision {
  verdict?: string;
  rule?: string;
}

export interface ToolPlannedPayload {
  tool_call_id: string;
  tool_name: string;
  arguments_redacted: RedactedField;
  parent_request_id: string;
  risk_class: RiskClass;
  approval_required?: boolean;
  policy_decision?: PolicyDecision;
}

export interface ToolStartedPayload {
  tool_call_id: string;
  started_at_ns: number;
}

export interface ToolCompletedPayload {
  tool_call_id: string;
  status: ToolStatus;
  result_redacted: RedactedField;
  latency_ms: number;
  effect_summary?: string;
}

export interface StateChangedPayload {
  key: string;
  before_hash: `sha256:${string}`;
  after_hash: `sha256:${string}`;
  scope: StateScope;
  reason?: string;
}

export interface MemoryReadPayload {
  memory_id: string;
  kind: MemoryKind;
  result_segment_ids: string[];
  cache_hit: boolean;
  query_redacted?: RedactedField;
  pii_policy?: PiiPolicy;
}

export interface MemoryWrittenPayload {
  memory_id: string;
  kind: MemoryKind;
  source_turn: number;
  confidence: number;
  allowed_scope: string[];
  content_redacted?: RedactedField;
  valid_until?: string | null;
  supersedes?: string | null;
  pii_policy?: PiiPolicy;
}

export interface ActionCommittedPayload {
  action_id: string;
  kind: ActionKind;
  effect: RiskClass;
  reversible: boolean;
  idempotency_key: string;
  precondition_hash: `sha256:${string}`;
  postcondition_hash: `sha256:${string}`;
  target_redacted?: RedactedField;
  approval?: Approval;
  harness_confirmation?: string;
}

export interface ActionRecoveredPayload {
  action_id: string;
  recovery_kind: RecoveryKind;
  outcome: RecoveryOutcome;
  recovered_effect_summary?: string;
}

export interface RunFinishedPayload {
  status: RunStatus;
  total_usage: Usage;
  total_cost_usd: number;
  exit_reason: string;
  summary_redacted?: RedactedField;
}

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

export type RunStartedEvent = EventEnvelope<RunStartedPayload> & {
  type: "run_started";
};
export type ContextDiscoveredEvent = EventEnvelope<ContextDiscoveredPayload> & {
  type: "context_discovered";
};
export type ContextTransformedEvent = EventEnvelope<ContextTransformedPayload> & {
  type: "context_transformed";
};
export type ModelRequestedEvent = EventEnvelope<ModelRequestedPayload> & {
  type: "model_requested";
};
export type ModelCompletedEvent = EventEnvelope<ModelCompletedPayload> & {
  type: "model_completed";
};
export type ToolPlannedEvent = EventEnvelope<ToolPlannedPayload> & {
  type: "tool_planned";
};
export type ToolStartedEvent = EventEnvelope<ToolStartedPayload> & {
  type: "tool_started";
};
export type ToolCompletedEvent = EventEnvelope<ToolCompletedPayload> & {
  type: "tool_completed";
};
export type StateChangedEvent = EventEnvelope<StateChangedPayload> & {
  type: "state_changed";
};
export type MemoryReadEvent = EventEnvelope<MemoryReadPayload> & {
  type: "memory_read";
};
export type MemoryWrittenEvent = EventEnvelope<MemoryWrittenPayload> & {
  type: "memory_written";
};
export type ActionCommittedEvent = EventEnvelope<ActionCommittedPayload> & {
  type: "action_committed";
};
export type ActionRecoveredEvent = EventEnvelope<ActionRecoveredPayload> & {
  type: "action_recovered";
};
export type RunFinishedEvent = EventEnvelope<RunFinishedPayload> & {
  type: "run_finished";
};

export type Event =
  | RunStartedEvent
  | ContextDiscoveredEvent
  | ContextTransformedEvent
  | ModelRequestedEvent
  | ModelCompletedEvent
  | ToolPlannedEvent
  | ToolStartedEvent
  | ToolCompletedEvent
  | StateChangedEvent
  | MemoryReadEvent
  | MemoryWrittenEvent
  | ActionCommittedEvent
  | ActionRecoveredEvent
  | RunFinishedEvent;

export interface TrajectoryStep {
  turn: number;
  request_id: string;
  model: string;
  included_tokens: number;
  excluded_tokens: number;
  cacheable_tokens: number;
  latency_ms?: number;
  cost_usd?: number;
  finish_reason?: string;
  tool_call_count?: number;
}

export interface ManifestEnvironment {
  model_requested?: string;
  provider?: string;
  host_os?: string;
  [key: string]: unknown;
}

export interface Manifest {
  schema: "flowprobe.manifest/v1";
  session_id: string;
  harness: "pi" | "hermes" | "other";
  harness_version: string;
  recipe: Recipe;
  started_at: string;
  flow_probe_version: string;
  events: Event[];
  ended_at?: string | null;
  otel_mapping_version?: string;
  openinference_mapping_version?: string;
  environment?: ManifestEnvironment;
  spans?: SpanRef[];
  trajectory?: TrajectoryStep[];
}
