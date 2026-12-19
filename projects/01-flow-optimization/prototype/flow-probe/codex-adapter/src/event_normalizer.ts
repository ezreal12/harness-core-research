/*
 * event_normalizer.ts — Codex JSON events → FlowProbe 14-event stream.
 *
 * The Codex CLI (`codex exec --json`) emits a stream of typed events on
 * stdout, one JSON object per line. We translate each one to zero or more
 * FlowProbe events using the 14-event discriminated union defined in
 * `references/round-1/01-manifest-schema-v1.md` §4.
 *
 * Mapping table (canonical):
 *
 *   Codex event                 FlowProbe event(s)
 *   ─────────────────────────────────────────────────────────────────────
 *   thread.started              run_started
 *   turn.started                context_discovered (turn boundary marker)
 *   item.created (message/dev)  context_discovered + tool_planned? no
 *                               (developer/system message → source=system)
 *   item.created (message/user) context_discovered + tool_planned? no
 *   item.created (tool_call)    tool_planned (no parent request_id yet)
 *   item.created (reasoning)    context_discovered (reasoning/system)
 *   item.completed (tool_call)  tool_started (clock the start at completion
 *                               since Codex doesn't emit started separately)
 *   item.completed (tool_result) tool_completed + effect_summary
 *   item.completed (message)    context_transformed (passthrough)
 *   turn.completed              model_completed
 *   thread.completed            run_finished
 *   error                       state_changed (session-scope, error reason)
 *   log                         (dropped — debug info, not user data)
 *
 * The normaliser is intentionally pure (no I/O). It returns an ordered
 * array of zero or more FlowProbe events; the wrapper is responsible for
 * assigning ts_ns and event_id, then forwarding each to the ManifestWriter.
 *
 * Final `run_finished` payload is also returned separately by the wrapper
 * based on the thread.completed event so the caller can read it without
 * parsing the JSONL.
 */

import {
  countTokens,
  sha256Hex,
  segmentHash,
} from "../../common/src/index.ts";
import { mapItem, messageSource, reasoningSource } from "./context_mapper.ts";
import type {
  ContextMapperDeps,
} from "./context_mapper.ts";
import type {
  ContextDiscoveredPayload,
  ContextSegment,
  CodexEvent,
  CodexItem,
  CodexItemCompletedEvent,
  CodexItemCreatedEvent,
  CodexMessageItem,
  CodexReasoningItem,
  CodexThreadCompletedEvent,
  CodexThreadStartedEvent,
  CodexToolCallItem,
  CodexToolResultItem,
  CodexTurnCompletedEvent,
  CodexTurnStartedEvent,
  CodexUsage,
  EventEnvelope,
  FlowProbeEvent,
  ModelCompletedPayload,
  ModelRequestedPayload,
  RunFinishedPayload,
  RunStartedPayload,
  Source,
  StateChangedPayload,
  ToolCompletedPayload,
  ToolPlannedPayload,
  ToolStartedPayload,
} from "./types.ts";

const CODEX_HARNESS_NAME = "codex";
const CODEX_RECIPE_NAME = "codex-cli";
const CODEX_RECIPE_COMMIT_PLACEHOLDER = "0000000000000000000000000000000000000000";

let counter = 0;
function nextEventId(): string {
  counter += 1;
  return `evt-${String(counter).padStart(6, "0")}`;
}

function resetEventCounter(): void {
  counter = 0;
}

/** @internal exposed for tests. */
export function _resetEventCounterForTests(): void {
  resetEventCounter();
}

function currentTurn(turnCounter: number): number {
  return turnCounter;
}

function tsNow(): number {
  const [sec, nano] = process.hrtime();
  return sec * 1_000_000_000 + nano;
}

function userInputFromPrompt(prompt: string): RunStartedPayload["user_input"] {
  const tokens = countTokens(prompt);
  return {
    redacted: true,
    hash: segmentHash(prompt, "codex/run_started/user_input"),
    token_estimate: tokens,
  };
}

function roleOfMessage(item: CodexMessageItem): Source {
  return messageSource(item.role);
}

function itemSource(item: CodexItem): Source {
  switch (item.type) {
    case "message":
      return roleOfMessage(item);
    case "tool_call":
    case "tool_result":
      return "tool_result";
    case "reasoning":
      return reasoningSource();
  }
}

function itemText(item: CodexItem): string {
  switch (item.type) {
    case "message":
      return typeof item.content === "string"
        ? item.content
        : item.content
            .map((p) => p.text ?? p.refusal ?? "")
            .filter((s) => s.length > 0)
            .join("\n");
    case "reasoning":
      return item.text ?? "";
    case "tool_call":
      return `${item.name}\n${JSON.stringify(item.arguments ?? null)}`;
    case "tool_result":
      return JSON.stringify(item.output ?? null);
  }
}

function mapUsage(usage: CodexUsage | undefined): ModelCompletedPayload["usage"] {
  return {
    input_tokens: usage?.input_tokens ?? 0,
    output_tokens: usage?.output_tokens ?? 0,
    cached_read_tokens: usage?.cached_read_tokens,
    cached_write_tokens: usage?.cached_write_tokens,
    reasoning_tokens: usage?.reasoning_tokens,
  };
}

function finishReasonFromCodex(
  reason: string | undefined,
): ModelCompletedPayload["finish_reason"] {
  switch (reason) {
    case "stop":
    case "end_turn":
      return "end_turn";
    case "length":
    case "max_tokens":
      return "length";
    case "tool_use":
    case "tool_calls":
      return "tool_use";
    case "content_filter":
      return "content_filter";
    case "error":
      return "error";
    default:
      return "end_turn";
  }
}

function riskClassFor(toolName: string): ToolPlannedPayload["risk_class"] {
  const lower = toolName.toLowerCase();
  if (
    lower.includes("write") ||
    lower.includes("create") ||
    lower.includes("update") ||
    lower.includes("edit")
  ) {
    return "write";
  }
  if (lower.includes("delete") || lower.includes("remove")) return "delete";
  if (lower.includes("shell") || lower.includes("exec") || lower.includes("bash"))
    return "execute";
  if (lower.includes("fetch") || lower.includes("http") || lower.includes("curl"))
    return "network_egress";
  if (lower.includes("send") || lower.includes("mail") || lower.includes("notify"))
    return "send";
  if (lower.includes("purchase") || lower.includes("pay") || lower.includes("buy"))
    return "purchase";
  if (lower.includes("read") || lower.includes("get") || lower.includes("find"))
    return "read";
  return "execute";
}

export interface NormalizerState {
  sessionId: string;
  prompt: string;
  turn: number;
  /** Stable id used to bridge turn.started → model_requested. */
  currentRequestId: string;
  /** tool_call_id → tool_call metadata (for joining call → result). */
  toolCalls: Map<string, CodexToolCallItem>;
  /** turn_id → mapped request_id (1:1). */
  turns: Map<string, string>;
  /** running totals for `run_finished`. */
  totalUsage: ModelCompletedPayload["usage"] & {
    tool_calls: number;
    sub_agent_calls: number;
  };
  totalCost: number;
  /** observed model name (last turn.completed wins). */
  observedModel: string | undefined;
  /** harness version, if known. */
  harnessVersion: string | undefined;
}

export function createNormalizerState(
  sessionId: string,
  prompt: string,
): NormalizerState {
  return {
    sessionId,
    prompt,
    turn: 0,
    currentRequestId: "req-initial",
    toolCalls: new Map(),
    turns: new Map(),
    totalUsage: {
      input_tokens: 0,
      output_tokens: 0,
      cached_read_tokens: 0,
      cached_write_tokens: 0,
      reasoning_tokens: 0,
      tool_calls: 0,
      sub_agent_calls: 0,
    },
    totalCost: 0,
    observedModel: undefined,
    harnessVersion: undefined,
  };
}

export interface NormalizeResult {
  events: FlowProbeEvent[];
  finished?: RunFinishedPayload;
}

export interface NormalizerOptions {
  contextMapperDeps?: ContextMapperDeps;
  /** Optional override for the default Codex recipe commit placeholder. */
  recipeCommit?: string;
  /** Wall-clock override for ts_ns (used by tests for byte-stable snapshots). */
  clockNs?: () => number;
}

function emitEnvelope<T extends FlowProbeEvent["type"]>(
  type: T,
  tsNs: number,
  turn: number,
  payload: Extract<FlowProbeEvent, { type: T }>["payload"],
): Extract<FlowProbeEvent, { type: T }> {
  const base: EventEnvelope<
    Extract<FlowProbeEvent, { type: T }>["payload"]
  > = {
    event_id: nextEventId(),
    type,
    ts_ns: tsNs,
    turn,
    payload,
  };
  return base as Extract<FlowProbeEvent, { type: T }>;
}

function buildRunStarted(
  state: NormalizerState,
  event: CodexThreadStartedEvent,
  tsNs: number,
  recipeCommit: string,
): FlowProbeEvent {
  if (event.harness_version) state.harnessVersion = event.harness_version;
  if (event.model) state.observedModel = event.model;
  const payload: RunStartedPayload = {
    task_id: `task-${state.sessionId}`,
    user_input: userInputFromPrompt(state.prompt),
    recipe: {
      name: CODEX_RECIPE_NAME,
      commit: recipeCommit,
      source: "https://github.com/openai/codex",
    },
    environment: {
      model_requested: event.model,
      provider: "openai",
      host_os: process.platform,
    },
    harness_config: {
      backend: CODEX_HARNESS_NAME,
    },
    pii_policy: "local-only",
  };
  return emitEnvelope("run_started", tsNs, 0, payload);
}

function buildContextDiscovered(
  source: Source,
  segments: ContextSegment[],
  tsNs: number,
  turn: number,
): FlowProbeEvent {
  const payload: ContextDiscoveredPayload = {
    source,
    count: segments.length,
    candidate_tokens: segments.reduce(
      (acc, s) => acc + s.budget.candidate_tokens,
      0,
    ),
    segment_ids: segments.map((s) => s.segment_id),
  };
  return emitEnvelope("context_discovered", tsNs, turn, payload);
}

function buildToolPlanned(
  toolCall: CodexToolCallItem,
  parentRequestId: string,
  tsNs: number,
  turn: number,
): FlowProbeEvent {
  const argsJson = JSON.stringify(toolCall.arguments ?? null);
  const sizeBytes = Buffer.byteLength(argsJson, "utf8");
  const argKeys =
    toolCall.arguments !== null && typeof toolCall.arguments === "object"
      ? Object.keys(toolCall.arguments as Record<string, unknown>)
      : [];
  const payload: ToolPlannedPayload = {
    tool_call_id: toolCall.call_id ?? toolCall.id,
    tool_name: toolCall.name,
    arguments_redacted: {
      hash: `sha256:${sha256Hex(argsJson)}`,
      arg_keys: argKeys,
      size_bytes: sizeBytes,
    },
    parent_request_id: parentRequestId,
    risk_class:
      (toolCall.risk_class as ToolPlannedPayload["risk_class"] | undefined) ??
      riskClassFor(toolCall.name),
    approval_required: false,
    policy_decision: { verdict: "granted", rule: "codex.default.allow" },
  };
  return emitEnvelope("tool_planned", tsNs, turn, payload);
}

function buildToolStarted(
  toolCall: CodexToolCallItem,
  tsNs: number,
  turn: number,
): FlowProbeEvent {
  const payload: ToolStartedPayload = {
    tool_call_id: toolCall.call_id ?? toolCall.id,
    started_at_ns: tsNs,
  };
  return emitEnvelope("tool_started", tsNs, turn, payload);
}

function buildToolCompleted(
  toolCall: CodexToolCallItem,
  result: CodexToolResultItem,
  tsNs: number,
  turn: number,
): FlowProbeEvent {
  const outputJson = JSON.stringify(result.output ?? null);
  const sizeBytes = Buffer.byteLength(outputJson, "utf8");
  const status = result.status ?? "ok";
  const payload: ToolCompletedPayload = {
    tool_call_id: result.call_id,
    status,
    result_redacted: {
      hash: `sha256:${sha256Hex(outputJson)}`,
      size_bytes: sizeBytes,
      truncated: false,
    },
    latency_ms: result.latency_ms ?? 0,
    effect_summary:
      status === "ok"
        ? `${toolCall.name}:ok`
        : `${toolCall.name}:${status}`,
  };
  return emitEnvelope("tool_completed", tsNs, turn, payload);
}

function buildModelRequested(
  state: NormalizerState,
  segments: ContextSegment[],
  tsNs: number,
): FlowProbeEvent {
  const totalSelected = segments.reduce(
    (acc, s) => acc + s.budget.selected_tokens,
    0,
  );
  const totalOmitted = segments.reduce(
    (acc, s) => acc + s.budget.omitted_tokens,
    0,
  );
  const payload: ModelRequestedPayload = {
    request_id: state.currentRequestId,
    model_requested: state.observedModel ?? "unknown",
    operation: "responses",
    messages_count: segments.filter((s) =>
      ["user", "system", "developer"].includes(s.source),
    ).length,
    tools_count: segments.filter((s) => s.source === "tool_result").length,
    segments: segments.map((s) => s.segment_id),
    included_tokens: totalSelected,
    excluded_tokens: totalOmitted,
    cacheable_tokens: Math.max(0, totalSelected - 64),
    system_prompt_hash:
      segments.length > 0
        ? segments[0]?.provenance.content_hash
        : undefined,
    pii_policy: "hash-only",
  };
  return emitEnvelope("model_requested", tsNs, currentTurn(state.turn), payload);
}

function buildModelCompleted(
  state: NormalizerState,
  event: CodexTurnCompletedEvent,
  tsNs: number,
  startedNs: number,
): FlowProbeEvent {
  const usage = mapUsage(event.usage);
  state.totalUsage.input_tokens += usage.input_tokens;
  state.totalUsage.output_tokens += usage.output_tokens;
  if (usage.cached_read_tokens !== undefined) {
    state.totalUsage.cached_read_tokens =
      (state.totalUsage.cached_read_tokens ?? 0) + usage.cached_read_tokens;
  }
  if (usage.cached_write_tokens !== undefined) {
    state.totalUsage.cached_write_tokens =
      (state.totalUsage.cached_write_tokens ?? 0) + usage.cached_write_tokens;
  }
  if (usage.reasoning_tokens !== undefined) {
    state.totalUsage.reasoning_tokens =
      (state.totalUsage.reasoning_tokens ?? 0) + usage.reasoning_tokens;
  }
  const latencyMs = Math.max(0, Math.round((tsNs - startedNs) / 1_000_000));
  const payload: ModelCompletedPayload = {
    request_id: state.currentRequestId,
    model_actual: state.observedModel ?? "unknown",
    finish_reason: finishReasonFromCodex(event.finish_reason),
    usage,
    latency_ms: latencyMs,
  };
  return emitEnvelope("model_completed", tsNs, currentTurn(state.turn), payload);
}

function buildRunFinished(
  state: NormalizerState,
  event: CodexThreadCompletedEvent,
  tsNs: number,
  promptTokens: number,
): RunFinishedPayload {
  const total: RunFinishedPayload["total_usage"] = {
    input_tokens: state.totalUsage.input_tokens,
    output_tokens: state.totalUsage.output_tokens,
    cached_read_tokens: state.totalUsage.cached_read_tokens,
    cached_write_tokens: state.totalUsage.cached_write_tokens,
    reasoning_tokens: state.totalUsage.reasoning_tokens,
    tool_calls: state.totalUsage.tool_calls,
    sub_agent_calls: state.totalUsage.sub_agent_calls,
  };
  return {
    status: event.status,
    total_usage: total,
    total_cost_usd: event.total_cost_usd ?? state.totalCost,
    exit_reason: event.exit_reason ?? `codex.${event.status}`,
    summary_redacted: {
      hash: segmentHash(state.prompt, "codex/run_finished/summary"),
      tokens: promptTokens,
    },
  };
}

function buildStateChangedError(
  message: string,
  tsNs: number,
): FlowProbeEvent {
  const beforeHash = `sha256:${sha256Hex("ok")}`;
  const afterHash = `sha256:${sha256Hex(message)}`;
  const payload: StateChangedPayload = {
    key: "codex/error",
    before_hash: beforeHash,
    after_hash: afterHash,
    scope: "session",
    reason: message,
  };
  return emitEnvelope("state_changed", tsNs, 0, payload);
}

function segmentsForItem(
  item: CodexItem,
  state: NormalizerState,
  mapperDeps: ContextMapperDeps,
): ContextSegment[] {
  const seg = mapItem(item, mapperDeps, {
    sessionId: state.sessionId,
    turn: state.turn,
  });
  return [seg];
}

/**
 * Apply one Codex event to `state` and produce the resulting FlowProbe
 * events plus (when applicable) the terminal run_finished payload.
 *
 * The function is intentionally pure: it reads/writes only its arguments.
 * The wrapper handles I/O (subprocess lifecycle, JSONL writes).
 */
export function normalize(
  event: CodexEvent,
  state: NormalizerState,
  opts: NormalizerOptions = {},
): NormalizeResult {
  const mapperDeps = opts.contextMapperDeps ?? {};
  const recipeCommit = opts.recipeCommit ?? CODEX_RECIPE_COMMIT_PLACEHOLDER;
  const ts = opts.clockNs ?? tsNow;

  switch (event.type) {
    case "thread.started": {
      const tsNs = ts();
      return {
        events: [buildRunStarted(state, event, tsNs, recipeCommit)],
      };
    }

    case "turn.started": {
      const tsNs = ts();
      const startEvent = event as CodexTurnStartedEvent;
      state.turn += 1;
      const requestId = `req-${startEvent.turn_id}`;
      state.currentRequestId = requestId;
      state.turns.set(startEvent.turn_id, requestId);
      const placeholder: ContextSegment[] = [];
      return {
        events: [
          buildContextDiscovered(
            "system",
            placeholder,
            tsNs,
            currentTurn(state.turn),
          ),
          buildModelRequested(state, placeholder, tsNs),
        ],
      };
    }

    case "item.created": {
      return handleItemCreated(event as CodexItemCreatedEvent, state, mapperDeps, ts);
    }

    case "item.updated": {
      // Codex streams partial updates; for v1 we treat as a discovery re-emit.
      return handleItemCreated(
        event as CodexItemCreatedEvent,
        state,
        mapperDeps,
        ts,
      );
    }

    case "item.completed": {
      return handleItemCompleted(event as CodexItemCompletedEvent, state, mapperDeps, ts);
    }

    case "turn.completed": {
      const tsNs = ts();
      const ev = event as CodexTurnCompletedEvent;
      const startedNs = tsNs - 1_000_000; // best-effort; Codex doesn't give start ns
      return {
        events: [buildModelCompleted(state, ev, tsNs, startedNs)],
      };
    }

    case "thread.completed": {
      const tsNs = ts();
      const ev = event as CodexThreadCompletedEvent;
      const finished = buildRunFinished(state, ev, tsNs, countTokens(state.prompt));
      return {
        events: [],
        finished,
      };
    }

    case "error": {
      const tsNs = ts();
      return {
        events: [
          buildStateChangedError(
            (event as { message: string }).message,
            tsNs,
          ),
        ],
      };
    }

    case "log": {
      return { events: [] };
    }
  }
}

function handleItemCreated(
  event: CodexItemCreatedEvent,
  state: NormalizerState,
  mapperDeps: ContextMapperDeps,
  ts: () => number,
): NormalizeResult {
  const tsNs = ts();
  const item = event.item;
  const segments = segmentsForItem(item, state, mapperDeps);
  const events: FlowProbeEvent[] = [];

  if (item.type === "tool_call") {
    const tc = item as CodexToolCallItem;
    state.toolCalls.set(tc.call_id ?? tc.id, tc);
    events.push(buildToolPlanned(tc, state.currentRequestId, tsNs, currentTurn(state.turn)));
    state.totalUsage.tool_calls += 1;
    return { events };
  }

  if (item.type === "tool_result") {
    const tr = item as CodexToolResultItem;
    const tc = state.toolCalls.get(tr.call_id);
    if (tc !== undefined) {
      events.push(buildToolStarted(tc, tsNs, currentTurn(state.turn)));
    }
    return { events };
  }

  if (item.type === "message" || item.type === "reasoning") {
    events.push(
      buildContextDiscovered(
        itemSource(item),
        segments,
        tsNs,
        currentTurn(state.turn),
      ),
    );
    return { events };
  }

  return { events };
}

function handleItemCompleted(
  event: CodexItemCompletedEvent,
  state: NormalizerState,
  mapperDeps: ContextMapperDeps,
  ts: () => number,
): NormalizeResult {
  const tsNs = ts();
  const item = event.item;
  const segments = segmentsForItem(item, state, mapperDeps);
  const events: FlowProbeEvent[] = [];

  if (item.type === "tool_result") {
    const tr = item as CodexToolResultItem;
    const tc = state.toolCalls.get(tr.call_id);
    if (tc !== undefined) {
      events.push(buildToolCompleted(tc, tr, tsNs, currentTurn(state.turn)));
    }
    return { events };
  }

  if (item.type === "tool_call") {
    // Codex often emits completed for the call spec when the matching
    // result arrives; we already emitted tool_planned at item.created.
    return { events };
  }

  if (item.type === "message" || item.type === "reasoning") {
    events.push(
      buildContextDiscovered(
        itemSource(item),
        segments,
        tsNs,
        currentTurn(state.turn),
      ),
    );
    return { events };
  }

  // Discard (item types we don't model — e.g. unknown future ones)
  void segments;
  return { events };
}
