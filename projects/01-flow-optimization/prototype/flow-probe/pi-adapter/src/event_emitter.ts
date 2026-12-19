/*
 * event_emitter.ts — emits the 14-event common observation format from
 * Pi's runtime hook inputs.
 *
 * The emitter is the only place in the pi-adapter that constructs Event
 * envelopes. It is responsible for:
 *   1. monotonic timestamps (`process.hrtime.bigint()` + epoch offset, so
 *      values are nanoseconds-since-epoch and never go backwards between
 *      successive emits within a session);
 *   2. ULID event_ids;
 *   3. the right `type` discriminator + matching payload contract per
 *      schema/src/types.ts;
 *   4. running every event through `enforcePolicy` before it is written
 *      to the JSONL sink (manifest-schema-v1 §8 privacy rules).
 *
 * The emitter does NOT know about Pi specifically — it accepts the same
 * shapes defined in pi_types.ts, mapped into FlowProbe payloads by the
 * extension (extension.ts). This keeps the emitter testable without
 * importing Pi itself.
 */

import { enforcePolicy } from "../../common/src/pii_scrubber.js";
import {
  ManifestWriter,
  type ManifestWriterOptions,
} from "../../common/src/manifest_writer.js";
import { segmentHash, sha256Hex, ulid } from "../../common/src/hash.js";
import { countTokens } from "../../common/src/token_counter.js";
import { canonicalize, type JsonValue } from "../../common/src/canonical_json.js";
import type {
  ContextDiscoveredEvent,
  ContextSegment,
  ContextTransformedEvent,
  Event,
  ModelCompletedEvent,
  ModelRequestedEvent,
  PiiPolicy,
  RunFinishedEvent,
  RunStartedEvent,
  ToolCompletedEvent,
  ToolPlannedEvent,
} from "../../schema/src/types.js";
import type {
  PiAgentContext,
  PiAgentTool,
  PiModel,
  PiProviderRequestPayload,
  PiProviderResponse,
  PiToolCall,
  PiToolResult,
} from "./pi_types.js";

export interface PiEventEmitterOptions {
  readonly writer: ManifestWriter;
  readonly sessionId: string;
  readonly harnessVersion: string;
  readonly recipeName: string;
  readonly recipeCommit: string;
  readonly recipeSource?: string;
  readonly flowProbeVersion?: string;
}

export interface RunStartedInput {
  readonly taskId: string;
  readonly userInput: string;
  readonly environment?: Record<string, unknown>;
  readonly harnessConfig?: {
    readonly maxTokens?: number;
    readonly temperature?: number;
    readonly reasoningEffort?: string;
    readonly [extra: string]: unknown;
  };
}

export interface RunFinishedInput {
  readonly status: "success" | "error" | "timeout" | "aborted";
  readonly exitReason: string;
  readonly summaryText?: string;
  readonly totalUsage: {
    readonly inputTokens: number;
    readonly outputTokens: number;
    readonly cachedReadTokens?: number;
    readonly cachedWriteTokens?: number;
    readonly reasoningTokens?: number;
    readonly toolCalls?: number;
    readonly subAgentCalls?: number;
  };
  readonly totalCostUsd?: number;
}

export interface ContextTransformedInput {
  readonly segmentId: string;
  readonly sourceBefore: ContextSegment["source"];
  readonly sourceAfter: ContextSegment["source"];
  readonly beforeContent: string;
  readonly afterContent: string;
  readonly reason: string;
  readonly kind?: ContextTransformedEvent["payload"]["applied_transforms"][number]["kind"];
}

let counter = 0;

function newEventId(): string {
  // ULID is already sortable + unique; we append a local counter to defeat
  // collision when several emits land in the same millisecond inside the
  // same process. The prefix stays a valid ULID because we only append
  // extra characters; consumers slice the leading 26 if needed.
  counter = (counter + 1) >>> 0;
  return `${ulid()}-${counter.toString(36)}`;
}

function turnOf(eventType: Event["type"]): number {
  // Session-level events get turn=0; turn-bound events get turn=1 by default
  // (the extension can override). model_requested/completed may carry a
  // higher turn index; we leave room for that in callers.
  if (
    eventType === "run_started" ||
    eventType === "run_finished" ||
    eventType === "state_changed" ||
    eventType === "memory_read" ||
    eventType === "memory_written" ||
    eventType === "context_discovered" ||
    eventType === "context_transformed"
  ) {
    return 0;
  }
  return 1;
}

function safeJsonSize(value: JsonValue | undefined): number {
  if (value === undefined) return 0;
  try {
    return Buffer.byteLength(canonicalize(value), "utf8");
  } catch {
    return 0;
  }
}

function argKeys(input: JsonValue | undefined): string[] {
  if (!input || typeof input !== "object" || Array.isArray(input)) return [];
  return Object.keys(input as Record<string, unknown>).sort();
}

function countUsageTokens(usage: PiModel["maxTokens"], fallback: number): number {
  if (typeof usage === "number" && Number.isFinite(usage)) return usage;
  return fallback;
}

function modelFromContext(ctx: PiAgentContext): string {
  return ctx.model?.id ?? ctx.model?.name ?? "unknown";
}

function providerFromContext(ctx: PiAgentContext): string {
  return ctx.model?.provider ?? "unknown";
}

export class PiEventEmitter {
  private readonly opts: PiEventEmitterOptions;
  private readonly writer: ManifestWriter;
  private monotonicPrevNs: bigint = 0n;
  private epochNs: bigint;
  private turnCounter: number = 1;

  constructor(opts: PiEventEmitterOptions) {
    this.opts = opts;
    this.writer = opts.writer;
    // We base monotonic timestamps on `process.hrtime.bigint()` (monotonic)
    // offset to the wall-clock at construction so that emitted ts_ns is
    // comparable to events from other processes / harnesses.
    const wallNs = BigInt(Date.now()) * 1_000_000n;
    this.epochNs = wallNs;
  }

  /** Nanoseconds since epoch, strictly non-decreasing across calls. */
  nextTsNs(): bigint {
    const now = this.epochNs + process.hrtime.bigint();
    if (now > this.monotonicPrevNs) this.monotonicPrevNs = now;
    else this.monotonicPrevNs = this.monotonicPrevNs + 1n;
    return this.monotonicPrevNs;
  }

  private bumpTurn(): number {
    const t = this.turnCounter;
    this.turnCounter += 1;
    return t;
  }

  private async writeEvent<T extends Event>(event: T): Promise<T> {
    const scrubbed = enforcePolicy(
      event as unknown as Record<string, unknown>,
    ) as unknown as T;
    await this.writer.write(scrubbed);
    return scrubbed;
  }

  async emitRunStarted(
    input: RunStartedInput,
    ctx: PiAgentContext,
  ): Promise<RunStartedEvent> {
    const ts = this.nextTsNs();
    const userHash = `sha256:${sha256Hex(input.userInput)}`;
    const payload: RunStartedEvent["payload"] = {
      task_id: input.taskId,
      user_input: {
        redacted: true,
        hash: userHash,
        token_estimate: countTokens(input.userInput),
      },
      recipe: {
        name: this.opts.recipeName,
        commit: this.opts.recipeCommit,
      },
      environment: {
        model_requested: modelFromContext(ctx),
        provider: providerFromContext(ctx),
        cwd_redacted: true,
        host_os: process.platform,
        ...(input.environment ?? {}),
      },
      harness_config: input.harnessConfig ?? {},
      pii_policy: "local-only",
    };
    const ev: RunStartedEvent = {
      event_id: newEventId(),
      type: "run_started",
      ts_ns: Number(ts),
      turn: turnOf("run_started"),
      payload,
    };
    return this.writeEvent(ev);
  }

  async emitContextDiscovered(
    segments: readonly ContextSegment[],
    turn: number = 1,
  ): Promise<ContextDiscoveredEvent[]> {
    // Group by source so the manifest carries one event per source-kind,
    // matching the example in 01-manifest-schema-v1.md §9 where Pi emits
    // one `context_discovered` per source rather than per segment.
    const buckets = new Map<ContextSegment["source"], ContextSegment[]>();
    for (const s of segments) {
      const arr = buckets.get(s.source) ?? [];
      arr.push(s);
      buckets.set(s.source, arr);
    }
    const events: ContextDiscoveredEvent[] = [];
    for (const [source, items] of buckets) {
      const ts = this.nextTsNs();
      const tokens = items.reduce((n, s) => n + s.budget.candidate_tokens, 0);
      const ev: ContextDiscoveredEvent = {
        event_id: newEventId(),
        type: "context_discovered",
        ts_ns: Number(ts),
        turn,
        payload: {
          source,
          count: items.length,
          candidate_tokens: tokens,
          segment_ids: items.map((s) => s.segment_id),
        },
      };
      events.push(await this.writeEvent(ev));
    }
    return events;
  }

  async emitContextTransformed(
    input: ContextTransformedInput,
  ): Promise<ContextTransformedEvent> {
    const ts = this.nextTsNs();
    const beforeHash = segmentHash(input.beforeContent, "before");
    const afterHash = segmentHash(input.afterContent, "after");
    const beforeTokens = countTokens(input.beforeContent);
    const afterTokens = countTokens(input.afterContent);
    const ev: ContextTransformedEvent = {
      event_id: newEventId(),
      type: "context_transformed",
      ts_ns: Number(ts),
      turn: 1,
      payload: {
        segment_id: input.segmentId,
        source_before: input.sourceBefore,
        source_after: input.sourceAfter,
        applied_transforms: [
          {
            kind: input.kind ?? "passthrough",
            before_hash: beforeHash,
            after_hash: afterHash,
            before_tokens: beforeTokens,
            after_tokens: afterTokens,
            reason: input.reason,
            opaque: false,
          },
        ],
        before_hash: beforeHash,
        after_hash: afterHash,
        pii_policy: "hash-only",
      },
    };
    return this.writeEvent(ev);
  }

  async emitModelRequested(
    payload: PiProviderRequestPayload | unknown,
    ctx: PiAgentContext,
    segments: readonly ContextSegment[],
  ): Promise<ModelRequestedEvent> {
    const ts = this.nextTsNs();
    const p = (payload ?? {}) as PiProviderRequestPayload;
    const messages = Array.isArray(p.messages) ? p.messages : [];
    const tools = Array.isArray(p.tools) ? p.tools : [];
    const systemPrompt = ctx.systemPrompt ?? "";
    const systemPromptHash = `sha256:${sha256Hex(systemPrompt)}`;
    const includedTokens = segments.reduce(
      (n, s) => n + s.budget.selected_tokens,
      0,
    );
    const totalBudget = segments.reduce(
      (n, s) => n + s.budget.candidate_tokens,
      0,
    );
    const omitted = Math.max(0, totalBudget - includedTokens);
    const cacheable = segments
      .filter((s) => s.source === "agents_md" || s.source === "system")
      .reduce((n, s) => n + s.budget.candidate_tokens, 0);
    const ev: ModelRequestedEvent = {
      event_id: newEventId(),
      type: "model_requested",
      ts_ns: Number(ts),
      turn: this.bumpTurn(),
      payload: {
        request_id: `req-${ts.toString(16)}`,
        model_requested: p.model ?? modelFromContext(ctx),
        operation: "chat",
        messages_count: messages.length,
        tools_count: tools.length,
        segments: segments.map((s) => s.segment_id),
        system_prompt_hash: systemPromptHash,
        included_tokens: includedTokens,
        excluded_tokens: omitted,
        cacheable_tokens: cacheable,
        pii_policy: "aggregate-only",
      },
    };
    return this.writeEvent(ev);
  }

  async emitModelCompleted(
    response: PiProviderResponse,
    requestId: string,
    latencyMs: number,
  ): Promise<ModelCompletedEvent> {
    const ts = this.nextTsNs();
    const usage = response.usage ?? {};
    const ev: ModelCompletedEvent = {
      event_id: newEventId(),
      type: "model_completed",
      ts_ns: Number(ts),
      turn: this.turnCounter,
      payload: {
        request_id: requestId,
        response_id: response.id,
        model_actual: response.model ?? "unknown",
        finish_reason: (response.stopReason as ModelCompletedEvent["payload"]["finish_reason"]) ?? "end_turn",
        usage: {
          input_tokens: countUsageTokens(usage.input, 0),
          output_tokens: countUsageTokens(usage.output, 0),
          cached_read_tokens: countUsageTokens(usage.cacheRead, 0) || undefined,
          cached_write_tokens: countUsageTokens(usage.cacheWrite, 0) || undefined,
          reasoning_tokens: countUsageTokens(usage.reasoning, 0) || undefined,
        },
        latency_ms: Math.max(0, Math.round(latencyMs)),
      },
    };
    return this.writeEvent(ev);
  }

  async emitToolPlanned(
    call: PiToolCall,
    parentRequestId: string,
  ): Promise<ToolPlannedEvent> {
    const ts = this.nextTsNs();
    const argsSize = safeJsonSize(call.input);
    const ev: ToolPlannedEvent = {
      event_id: newEventId(),
      type: "tool_planned",
      ts_ns: Number(ts),
      turn: this.turnCounter,
      payload: {
        tool_call_id: call.toolCallId,
        tool_name: call.toolName,
        arguments_redacted: {
          hash: segmentHash(canonicalize(call.input ?? null), "args"),
          size_bytes: argsSize,
          arg_keys: argKeys(call.input),
        },
        parent_request_id:
          parentRequestId || call.parentRequestId || `req-${ts.toString(16)}`,
        risk_class: inferRiskClass(call.toolName),
      },
    };
    return this.writeEvent(ev);
  }

  async emitToolCompleted(
    result: PiToolResult,
  ): Promise<ToolCompletedEvent> {
    const ts = this.nextTsNs();
    const contentCanonical = canonicalize(result.content as JsonValue);
    const sizeBytes = Buffer.byteLength(contentCanonical, "utf8");
    const status: ToolCompletedEvent["payload"]["status"] = result.isError
      ? "error"
      : "ok";
    const ev: ToolCompletedEvent = {
      event_id: newEventId(),
      type: "tool_completed",
      ts_ns: Number(ts),
      turn: this.turnCounter,
      payload: {
        tool_call_id: result.toolCallId,
        status,
        result_redacted: {
          hash: segmentHash(contentCanonical, "result"),
          size_bytes: sizeBytes,
          truncated: false,
        },
        latency_ms: Math.max(0, Math.round(result.latencyMs ?? 0)),
        effect_summary: `${result.toolName}:${status}`,
      },
    };
    return this.writeEvent(ev);
  }

  async emitRunFinished(
    input: RunFinishedInput,
  ): Promise<RunFinishedEvent> {
    const ts = this.nextTsNs();
    const summary = input.summaryText ?? "";
    const ev: RunFinishedEvent = {
      event_id: newEventId(),
      type: "run_finished",
      ts_ns: Number(ts),
      turn: turnOf("run_finished"),
      payload: {
        status: input.status,
        summary_redacted: {
          hash: `sha256:${sha256Hex(summary)}`,
          tokens: summary.length > 0 ? countTokens(summary) : undefined,
        },
        total_usage: {
          input_tokens: input.totalUsage.inputTokens,
          output_tokens: input.totalUsage.outputTokens,
          cached_read_tokens: input.totalUsage.cachedReadTokens,
          cached_write_tokens: input.totalUsage.cachedWriteTokens,
          reasoning_tokens: input.totalUsage.reasoningTokens,
          tool_calls: input.totalUsage.toolCalls ?? 0,
          sub_agent_calls: input.totalUsage.subAgentCalls ?? 0,
        },
        total_cost_usd: input.totalCostUsd ?? 0,
        exit_reason: input.exitReason,
      },
    };
    return this.writeEvent(ev);
  }

  /** Append an event whose envelope was constructed elsewhere. Used by
   *  tests and by the extension for any 14-event type not covered by the
   *  explicit emit methods above (e.g. memory_written, action_committed). */
  async emitRaw<E extends Event>(event: E): Promise<E> {
    return this.writeEvent(event);
  }

  getWriter(): ManifestWriter {
    return this.writer;
  }

  getSessionId(): string {
    return this.opts.sessionId;
  }
}

function inferRiskClass(name: string): ToolPlannedEvent["payload"]["risk_class"] {
  const n = name.toLowerCase();
  if (/(read|view|list|get|inspect|find|search|grep|cat|head|tail)/.test(n))
    return "read";
  if (/(write|edit|patch|create|append|save|store)/.test(n))
    return "write";
  if (/(delete|rm|drop|remove|truncate|unlink)/.test(n))
    return "delete";
  if (/(send|post|email|notify|publish|broadcast)/.test(n))
    return "send";
  if (/(shell|exec|run|bash|cmd|command|spawn|subprocess)/.test(n))
    return "execute";
  if (/(fetch|http|curl|wget|net|request|download|upload)/.test(n))
    return "network_egress";
  return "read";
}
