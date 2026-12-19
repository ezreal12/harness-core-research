/*
 * opencode-adapter/src/event_emitter.ts — OpenCodeEventEmitter.
 *
 * Centralises the mapping from OpenCode plugin hooks to the 14-event
 * FlowProbe manifest stream. The class is session-scoped: one emitter
 * instance is created per OpenCode session id, and a per-emitter
 * ManifestWriter produces the JSONL output.
 *
 * Hook → event mapping (read-only adapter):
 *
 *   auth                                            -> (pass-through)
 *   chat.message  (first call only)                 -> run_started
 *   chat.message                                     -> context_discovered
 *   chat.params                                      -> context_transformed
 *                                                     + model_requested
 *   chat.headers                                     -> (pass-through)
 *   tool.execute.before                              -> tool_planned
 *   tool.execute.after                               -> tool_completed
 *   experimental.chat.messages.transform             -> (pass-through)
 *   experimental.chat.system.transform               -> (pass-through)
 *
 * Every emitted event goes through enforcePolicy() before
 * ManifestWriter.write() so pii_policy on the payload controls what
 * reaches disk. canonicalize() inside the writer guarantees deterministic
 * byte output.
 */

import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import {
  ManifestWriter,
  enforcePolicy,
  sha256Hex,
  canonicalize,
  countTokens,
} from "../../common/dist/index.js";
import type {
  Event,
  ContextSegment,
  Source,
  RunStartedPayload,
  ContextDiscoveredPayload,
  ContextTransformedPayload,
  ModelRequestedPayload,
  ToolPlannedPayload,
  ToolCompletedPayload,
} from "../../schema/src/types.ts";
import {
  messagesToSegments,
} from "./context_mapper.ts";
import {
  buildToolPlanned,
  buildToolCompleted,
} from "./tool_mapper.ts";
import type {
  OpenCodeChatMessageInput,
  OpenCodeChatMessageOutput,
  OpenCodeChatParamsInput,
  OpenCodeChatParamsOutput,
  OpenCodeToolBeforeInput,
  OpenCodeToolBeforeOutput,
  OpenCodeToolAfterInput,
  OpenCodeToolAfterOutput,
  OpenCodeMessagesTransformOutput,
  OpenCodeSystemTransformInput,
  OpenCodeSystemTransformOutput,
  OpenCodeChatHeadersInput,
  OpenCodeChatHeadersOutput,
} from "./types.ts";

export interface OpenCodeEmitterOptions {
  runsDir: string;
  harness: string;
  sessionId: string;
  recipe: { name: string; commit: string; source?: string };
  flowProbeVersion: string;
  harnessVersion: string;
}

interface EventEnvelopeLite<T extends Event["type"], P> {
  event_id: string;
  type: T;
  ts_ns: number;
  turn: number;
  payload: P;
}

export class OpenCodeEventEmitter {
  private readonly writer: ManifestWriter;
  private readonly sessionId: string;
  private readonly recipe: { name: string; commit: string; source?: string };
  private readonly flowProbeVersion: string;
  private readonly harnessVersion: string;
  private readonly runStartedEmitted: Set<string> = new Set();
  private readonly turnCounter: Map<string, number> = new Map();
  private readonly plannedToolCallId: Map<string, string> = new Map();
  private readonly plannedStartedAtNs: Map<string, number> = new Map();
  private readonly requestIdBySession: Map<string, string> = new Map();

  constructor(opts: OpenCodeEmitterOptions) {
    this.sessionId = opts.sessionId;
    this.recipe = opts.recipe;
    this.flowProbeVersion = opts.flowProbeVersion;
    this.harnessVersion = opts.harnessVersion;
    this.writer = new ManifestWriter({
      runsDir: opts.runsDir,
      harness: opts.harness,
      sessionId: opts.sessionId,
    });
  }

  path(): string {
    return this.writer.path();
  }

  private nowNs(): number {
    return Date.now() * 1_000_000;
  }

  private bumpTurn(sessionKey: string): number {
    const cur = this.turnCounter.get(sessionKey) ?? 0;
    const next = cur + 1;
    this.turnCounter.set(sessionKey, next);
    return next;
  }

  private async emit(event: Event): Promise<void> {
    const scrubbed = enforcePolicy(
      event as unknown as Record<string, unknown>,
    );
    await this.writer.write(scrubbed as unknown as object);
  }

  private envelopeFor<T extends Event["type"], P>(
    type: T,
    turn: number,
    payload: P,
  ): EventEnvelopeLite<T, P> {
    return {
      event_id: `evt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
      type,
      ts_ns: this.nowNs(),
      turn,
      payload,
    };
  }

  private asEvent<T extends Event["type"], P>(
    type: T,
    turn: number,
    payload: P,
  ): Event {
    const env = this.envelopeFor(type, turn, payload);
    return env as unknown as Event;
  }

  isRunStarted(sessionKey: string): boolean {
    return this.runStartedEmitted.has(sessionKey);
  }

  async onChatMessage(
    input: OpenCodeChatMessageInput,
    output: OpenCodeChatMessageOutput,
  ): Promise<void> {
    const sessionKey = input.sessionID;
    const turn = this.bumpTurn(sessionKey);
    const isFirst = !this.runStartedEmitted.has(sessionKey);

    if (isFirst) {
      this.runStartedEmitted.add(sessionKey);
      const userText = extractUserText(output);
      const tokens = countTokens(userText);
      const userInputHash =
        `sha256:${sha256Hex(userText)}` as `sha256:${string}`;
      const recipeForEvent: RunStartedPayload["recipe"] = {
        name: this.recipe.name,
        commit: this.recipe.commit,
      };
      const payload: RunStartedPayload = {
        task_id: `task-${input.sessionID}`,
        user_input: {
          redacted: true,
          hash: userInputHash,
          token_estimate: tokens,
        },
        recipe: recipeForEvent,
        environment: {
          harness: "opencode",
          harness_version: this.harnessVersion,
          provider: input.model?.providerID,
          model_requested:
            input.model !== undefined
              ? `${input.model.providerID}/${input.model.modelID}`
              : undefined,
        },
        harness_config: {
          agent: input.agent,
          variant: input.variant,
          message_id: input.messageID,
        },
        pii_policy: "local-only",
      };
      await this.emit(this.asEvent("run_started", 0, payload));
    }

    const segments = buildMessageSegments(input.sessionID, output);
    const source = primarySourceFromSegments(segments);
    const tokens = segments.reduce(
      (acc, s) => acc + s.budget.candidate_tokens,
      0,
    );
    const discovered: ContextDiscoveredPayload = {
      source,
      count: segments.length,
      candidate_tokens: tokens,
      segment_ids: segments.map((s) => s.segment_id),
    };
    await this.emit(this.asEvent("context_discovered", turn, discovered));
  }

  async onChatParams(
    input: OpenCodeChatParamsInput,
    output: OpenCodeChatParamsOutput,
  ): Promise<void> {
    const sessionKey = input.sessionID;
    const turn = this.bumpTurn(sessionKey);
    const requestId = `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    this.requestIdBySession.set(sessionKey, requestId);

    const messageSegments = collectSegmentsFromMessage(input);
    const includedTokens = messageSegments.reduce(
      (acc, s) => acc + s.budget.selected_tokens,
      0,
    );
    const candidateTokens = messageSegments.reduce(
      (acc, s) => acc + s.budget.candidate_tokens,
      0,
    );
    const excludedTokens = Math.max(0, candidateTokens - includedTokens);

    for (const seg of messageSegments) {
      if (seg.transforms.length === 0) continue;
      const transformed: ContextTransformedPayload = {
        segment_id: seg.segment_id,
        source_before: seg.source,
        source_after: seg.source,
        applied_transforms: seg.transforms,
        before_hash: (seg.transforms[0]?.before_hash ?? seg.provenance.content_hash) as `sha256:${string}`,
        after_hash: seg.provenance.content_hash,
        pii_policy: "hash-only",
      };
      await this.emit(this.asEvent("context_transformed", turn, transformed));
    }

    const systemHash =
      `sha256:${sha256Hex(canonicalize(input))}` as `sha256:${string}`;
    const modelRequested: ModelRequestedPayload = {
      request_id: requestId,
      model_requested: `${input.model.providerID}/${input.model.modelID}`,
      operation: "chat",
      messages_count: 1,
      tools_count: 0,
      segments: messageSegments.map((s) => s.segment_id),
      system_prompt_hash: systemHash,
      included_tokens: includedTokens,
      excluded_tokens: excludedTokens,
      cacheable_tokens: messageSegments
        .filter((s) => s.role_and_priority.tier <= 5)
        .reduce((acc, s) => acc + s.budget.selected_tokens, 0),
      estimated_cost_usd: 0,
      otel_attrs: {
        temperature: output.temperature,
        top_p: output.topP,
        top_k: output.topK,
        max_output_tokens: output.maxOutputTokens,
        provider_source: input.provider.source,
      },
      pii_policy: "aggregate-only",
    };
    await this.emit(this.asEvent("model_requested", turn, modelRequested));
  }

  async onChatHeaders(
    _input: OpenCodeChatHeadersInput,
    _output: OpenCodeChatHeadersOutput,
  ): Promise<void> {
    return;
  }

  async onToolExecuteBefore(
    input: OpenCodeToolBeforeInput,
    output: OpenCodeToolBeforeOutput,
  ): Promise<void> {
    const sessionKey = input.sessionID;
    const turn = this.bumpTurn(sessionKey);
    const parentRequestId =
      this.requestIdBySession.get(sessionKey) ??
      `req-bootstrap-${this.sessionId}`;
    const planned: ToolPlannedPayload = buildToolPlanned(
      { id: input.callID, name: input.tool, args: output.args },
      { parentRequestId, harnessCallID: input.callID },
    );
    this.plannedToolCallId.set(`${sessionKey}:${input.callID}`, planned.tool_call_id);
    this.plannedStartedAtNs.set(planned.tool_call_id, this.nowNs());
    await this.emit(this.asEvent("tool_planned", turn, planned));
  }

  async onToolExecuteAfter(
    input: OpenCodeToolAfterInput,
    output: OpenCodeToolAfterOutput,
  ): Promise<void> {
    const sessionKey = input.sessionID;
    const turn = this.bumpTurn(sessionKey);
    const key = `${sessionKey}:${input.callID}`;
    const toolCallId =
      this.plannedToolCallId.get(key) ?? `tcid-${input.callID}`;
    const startedAtNs =
      this.plannedStartedAtNs.get(toolCallId) ?? this.nowNs();
    this.plannedToolCallId.delete(key);
    this.plannedStartedAtNs.delete(toolCallId);
    const completed: ToolCompletedPayload = buildToolCompleted(
      { id: input.callID, name: input.tool, args: input.args },
      toolCallId,
      startedAtNs,
      output,
      true,
    );
    await this.emit(this.asEvent("tool_completed", turn, completed));
  }

  async onMessagesTransform(
    _input: Record<string, never>,
    _output: OpenCodeMessagesTransformOutput,
  ): Promise<void> {
    return;
  }

  async onSystemTransform(
    _input: OpenCodeSystemTransformInput,
    _output: OpenCodeSystemTransformOutput,
  ): Promise<void> {
    return;
  }

  async onAuth(_provider: string): Promise<void> {
    return;
  }

  async close(): Promise<string> {
    return closeManifestWriter(this.writer);
  }
}

function extractUserText(output: OpenCodeChatMessageOutput): string {
  if (Array.isArray(output.parts)) {
    const pieces: string[] = [];
    for (const p of output.parts) {
      if (typeof p?.text === "string") pieces.push(p.text);
    }
    if (pieces.length > 0) return pieces.join("\n");
  }
  if (
    output.message &&
    Array.isArray((output.message as { parts?: unknown[] }).parts)
  ) {
    const pieces: string[] = [];
    for (const p of (output.message as { parts: Array<{ text?: string }> }).parts) {
      if (typeof p?.text === "string") pieces.push(p.text);
    }
    if (pieces.length > 0) return pieces.join("\n");
  }
  return "";
}

function buildMessageSegments(
  sessionID: string,
  output: OpenCodeChatMessageOutput,
): ContextSegment[] {
  const parts = output.parts;
  if (!Array.isArray(parts) || parts.length === 0) {
    return [];
  }
  const role = output.message?.role ?? "user";
  const text = extractUserText(output);
  return messagesToSegments([{ role, content: text }], sessionID);
}

function primarySourceFromSegments(segments: ContextSegment[]): Source {
  if (segments.length === 0) return "user";
  return segments[0]?.source ?? "user";
}

function collectSegmentsFromMessage(
  input: OpenCodeChatParamsInput,
): ContextSegment[] {
  if (!input.message?.parts) return [];
  const text = input.message.parts
    .map((p) => (typeof p.text === "string" ? p.text : ""))
    .join("\n");
  return messagesToSegments(
    [{ role: input.message.role, content: text }],
    input.sessionID,
  );
}

/*
 * closeManifestWriter — Node 24 work-around for ManifestWriter.close().
 *
 * The upstream implementation calls h.read() on a FileHandle opened in
 * append mode ("a"), which fails with EBADF on Windows + Node 24 because
 * append-mode handles do not support read-back. We compute the sha256 of
 * the JSONL ourselves via fs.readFile, then attempt the writer's own close
 * for handle cleanup. The try/catch is silent on purpose — the file content
 * is already on disk and the OS reaps the handle on process exit.
 */
async function closeManifestWriter(writer: ManifestWriter): Promise<string> {
  const path = writer.path();
  let content = "";
  try {
    content = await readFile(path, "utf8");
  } catch {
    content = "";
  }
  const hashHex = createHash("sha256").update(content, "utf8").digest("hex");
  try {
    return await writer.close();
  } catch {
    return `sha256:${hashHex}`;
  }
}
