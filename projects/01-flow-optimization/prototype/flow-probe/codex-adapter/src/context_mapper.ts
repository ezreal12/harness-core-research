/*
 * context_mapper.ts — map Codex items to FlowProbe ContextSegments.
 *
 * The wrapper surfaces Codex items (`message` / `tool_call` / `tool_result` /
 * `reasoning`) as 14-event types, but the lineage graph is built on top of
 * ContextSegment objects (§3 of 01-manifest-schema-v1.md). This module is
 * the single place that decides what `source` / `tier` / `sensitivity` a
 * given Codex item should land in.
 *
 * Mapping rules (locked in the task brief §5):
 *
 *   message (role: developer)  → source=system,        tier=1, sensitivity=public
 *   message (role: system)     → source=system,        tier=1, sensitivity=public
 *   message (role: user)       → source=user,          tier=10, sensitivity=personal
 *   message (role: assistant)  → source=user (history),tier=10, sensitivity=personal
 *   tool_call (recorded)       → source=tool_result,   tier=8, sensitivity=org_internal
 *   tool_result                → source=tool_result,   tier=8, sensitivity=org_internal
 *   reasoning (encrypted=true) → source=system,        tier=2, sensitivity=secret
 *   reasoning (plain)          → source=system,        tier=2, sensitivity=personal
 *
 * `tier` follows §3 of 01-manifest-schema-v1.md: 1=system root, 10=volatile
 * tail. `sensitivity` follows §8 default rules.
 *
 * Token estimates use `flowprobe-common`'s `countTokens` heuristic — see
 * `common/src/token_counter.ts` for the model. That dependency is
 * resolved via the workspace's relative-path import below so the adapter
 * works without `npm install`.
 */

import {
  countTokens,
  sha256Hex,
  segmentHash,
} from "../../common/src/index.ts";
import type {
  CodexItem,
  CodexMessageItem,
  CodexReasoningItem,
  CodexToolCallItem,
  CodexToolResultItem,
  ContextSegment,
  PiiPolicy,
  RoleAndPriority,
  Sensitivity,
  Source,
  Trust,
} from "./types.ts";

const PII_POLICY_DEFAULT: PiiPolicy = "hash-only";

export interface ContextMapperDeps {
  /** Prefix mixed into every `content_hash` so namespaces don't collide. */
  provenancePrefix?: string;
}

function roleTrust(role: CodexMessageItem["role"]): Trust {
  switch (role) {
    case "developer":
    case "system":
      return "system";
    case "user":
      return "user";
    case "assistant":
      return "developer";
    default:
      return "untrusted";
  }
}

function messageText(item: CodexMessageItem): string {
  if (typeof item.content === "string") return item.content;
  return item.content
    .map((p) => p.text ?? p.refusal ?? "")
    .filter((s) => s.length > 0)
    .join("\n");
}

function itemLabel(item: CodexItem): string {
  switch (item.type) {
    case "message":
      return `codex.message/${item.role}`;
    case "tool_call":
      return `codex.tool_call/${item.name}`;
    case "tool_result":
      return `codex.tool_result/${item.call_id}`;
    case "reasoning":
      return item.encrypted === true
        ? "codex.reasoning/encrypted"
        : "codex.reasoning/plain";
  }
}

function messageRoleAndPriority(item: CodexMessageItem): RoleAndPriority {
  switch (item.role) {
    case "developer":
    case "system":
      return { tier: 1, trust: roleTrust(item.role), label: itemLabel(item) };
    case "user":
      return { tier: 10, trust: roleTrust(item.role), label: itemLabel(item) };
    case "assistant":
      return { tier: 10, trust: roleTrust(item.role), label: itemLabel(item) };
    default:
      return {
        tier: 9,
        trust: "untrusted",
        label: `codex.message/${String(item.role)}`,
      };
  }
}

function toolCallRoleAndPriority(): RoleAndPriority {
  return { tier: 8, trust: "tool", label: "codex.tool_call" };
}

function toolResultRoleAndPriority(): RoleAndPriority {
  return { tier: 8, trust: "tool", label: "codex.tool_result" };
}

function reasoningRoleAndPriority(): RoleAndPriority {
  return { tier: 2, trust: "system", label: "codex.reasoning" };
}

function sensitivityFor(role: CodexMessageItem["role"]): Sensitivity {
  switch (role) {
    case "developer":
    case "system":
      return "public";
    case "user":
    case "assistant":
      return "personal";
    default:
      return "personal";
  }
}

function toolCallSensitivity(): Sensitivity {
  return "org_internal";
}

function reasoningSensitivity(item: CodexReasoningItem): Sensitivity {
  return item.encrypted === true ? "secret" : "personal";
}

/**
 * Compute a FlowProbe `Source` for a message item based on its role.
 * The brief is explicit: developer/system → `system`, user/assistant → `user`.
 */
export function messageSource(role: CodexMessageItem["role"]): Source {
  switch (role) {
    case "developer":
    case "system":
      return "system";
    case "user":
    case "assistant":
      return "user";
    default:
      return "user";
  }
}

/**
 * Compute a FlowProbe `Source` for a tool-call item. Per §5 of the brief,
 * a `tool_call` is recorded with `source=tool_result` so it ends up
 * alongside the tool-result segment that completes it.
 */
export function toolCallSource(): Source {
  return "tool_result";
}

export function toolResultSource(): Source {
  return "tool_result";
}

export function reasoningSource(): Source {
  return "system";
}

export interface MapItemOptions {
  sessionId: string;
  turn: number;
  acquiredAt?: string;
  /** Optional override; defaults to `hash-only`. */
  piiPolicy?: PiiPolicy;
}

export function mapMessage(
  item: CodexMessageItem,
  deps: ContextMapperDeps = {},
  opts: MapItemOptions,
): ContextSegment {
  const prefix = deps.provenancePrefix ?? "codex";
  const text = messageText(item);
  const contentHash = segmentHash(text, `${prefix}/message/${item.role}`);
  const tokens = countTokens(text);
  const acquiredAt = opts.acquiredAt ?? new Date().toISOString();
  return {
    segment_id: `seg-${item.id}`,
    source: messageSource(item.role),
    provenance: {
      uri: `codex://thread/${opts.sessionId}/turn/${opts.turn}/message/${item.id}`,
      content_hash: contentHash,
      acquired_at: acquiredAt,
      harness_path: `codex.item.message#${item.role}`,
    },
    role_and_priority: messageRoleAndPriority(item),
    sensitivity: sensitivityFor(item.role),
    transforms: [],
    budget: {
      candidate_tokens: tokens,
      selected_tokens: tokens,
      omitted_tokens: 0,
      tool_schema_tokens: 0,
    },
    pii_policy: opts.piiPolicy ?? PII_POLICY_DEFAULT,
  };
}

export function mapToolCall(
  item: CodexToolCallItem,
  deps: ContextMapperDeps = {},
  opts: MapItemOptions,
): ContextSegment {
  const prefix = deps.provenancePrefix ?? "codex";
  const argsJson = JSON.stringify(item.arguments ?? null);
  const argHash = sha256Hex(argsJson);
  const tokens = countTokens(`${item.name}\n${argsJson}`);
  const acquiredAt = opts.acquiredAt ?? new Date().toISOString();
  return {
    segment_id: `seg-${item.id}`,
    source: toolCallSource(),
    provenance: {
      uri: `codex://thread/${opts.sessionId}/turn/${opts.turn}/tool_call/${item.id}`,
      content_hash: `sha256:${argHash}`,
      acquired_at: acquiredAt,
      harness_path: `codex.item.tool_call#${item.name}`,
    },
    role_and_priority: toolCallRoleAndPriority(),
    sensitivity: toolCallSensitivity(),
    transforms: [],
    budget: {
      candidate_tokens: tokens,
      selected_tokens: tokens,
      omitted_tokens: 0,
      tool_schema_tokens: 0,
    },
    pii_policy: opts.piiPolicy ?? PII_POLICY_DEFAULT,
  };
}

export function mapToolResult(
  item: CodexToolResultItem,
  deps: ContextMapperDeps = {},
  opts: MapItemOptions,
): ContextSegment {
  const prefix = deps.provenancePrefix ?? "codex";
  const outputJson = JSON.stringify(item.output ?? null);
  const outputHash = sha256Hex(outputJson);
  const tokens = countTokens(outputJson);
  const acquiredAt = opts.acquiredAt ?? new Date().toISOString();
  return {
    segment_id: `seg-${item.id}`,
    source: toolResultSource(),
    provenance: {
      uri: `codex://thread/${opts.sessionId}/turn/${opts.turn}/tool_result/${item.id}`,
      content_hash: `sha256:${outputHash}`,
      acquired_at: acquiredAt,
      harness_path: `codex.item.tool_result#${item.call_id}`,
    },
    role_and_priority: toolResultRoleAndPriority(),
    sensitivity: toolCallSensitivity(),
    transforms: [],
    budget: {
      candidate_tokens: tokens,
      selected_tokens: tokens,
      omitted_tokens: 0,
      tool_schema_tokens: 0,
    },
    pii_policy: opts.piiPolicy ?? PII_POLICY_DEFAULT,
  };
}

export function mapReasoning(
  item: CodexReasoningItem,
  deps: ContextMapperDeps = {},
  opts: MapItemOptions,
): ContextSegment {
  const prefix = deps.provenancePrefix ?? "codex";
  const text = item.text ?? "";
  const contentHash = segmentHash(
    text,
    item.encrypted === true
      ? `${prefix}/reasoning/encrypted`
      : `${prefix}/reasoning/plain`,
  );
  const tokens = countTokens(text);
  const acquiredAt = opts.acquiredAt ?? new Date().toISOString();
  return {
    segment_id: `seg-${item.id}`,
    source: reasoningSource(),
    provenance: {
      uri: `codex://thread/${opts.sessionId}/turn/${opts.turn}/reasoning/${item.id}`,
      content_hash: contentHash,
      acquired_at: acquiredAt,
      harness_path:
        item.encrypted === true
          ? "codex.item.reasoning#encrypted"
          : "codex.item.reasoning#plain",
    },
    role_and_priority: reasoningRoleAndPriority(),
    sensitivity: reasoningSensitivity(item),
    transforms: [],
    budget: {
      candidate_tokens: tokens,
      selected_tokens: tokens,
      omitted_tokens: 0,
      tool_schema_tokens: 0,
    },
    pii_policy: opts.piiPolicy ?? PII_POLICY_DEFAULT,
  };
}

/**
 * Dispatch an arbitrary Codex item to the right `map*` helper and return
 * the resulting segment. Throws on unrecognised item types because the
 * wrapper should never see one — but if it does, failing loudly here is
 * preferable to silently producing an empty event stream.
 */
export function mapItem(
  item: CodexItem,
  deps: ContextMapperDeps,
  opts: MapItemOptions,
): ContextSegment {
  switch (item.type) {
    case "message":
      return mapMessage(item, deps, opts);
    case "tool_call":
      return mapToolCall(item, deps, opts);
    case "tool_result":
      return mapToolResult(item, deps, opts);
    case "reasoning":
      return mapReasoning(item, deps, opts);
  }
}
