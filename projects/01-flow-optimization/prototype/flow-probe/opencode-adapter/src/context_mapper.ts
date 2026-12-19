/*
 * opencode-adapter/src/context_mapper.ts — map OpenCode chat payloads
 * to FlowProbe ContextSegment arrays.
 *
 * Tiering (per task spec):
 *   - chat history (user / assistant messages) -> tier 5 ("context")
 *   - system prompt                           -> tier 1 ("system")
 *   - tool definitions / tool_result          -> tier 9 ("volatile")
 *
 * Source enum follows references/round-1/01-manifest-schema-v1.md §3.
 * OpenCode's pass-through transform records a kind = "passthrough".
 */

import {
  segmentHash,
  countTokens,
} from "../../common/dist/index.js";
import type {
  ContextSegment,
  Source,
  Sensitivity,
  TransformRecord,
} from "../../schema/src/types.ts";

const OPENCODE_PROVENANCE_PREFIX = "opencode";
const DEFAULT_TRUST: Record<
  Source,
  ContextSegment["role_and_priority"]["trust"]
> = {
  user: "user",
  system: "system",
  skill: "developer",
  agents_md: "system",
  claude_md: "system",
  memory: "system",
  retrieval: "system",
  tool_result: "tool",
  plugin: "developer",
  sub_agent_result: "system",
  developer: "developer",
};

const DEFAULT_SENSITIVITY: Record<Source, Sensitivity> = {
  user: "personal",
  system: "public",
  skill: "org_internal",
  agents_md: "org_internal",
  claude_md: "org_internal",
  memory: "personal",
  retrieval: "org_internal",
  tool_result: "org_internal",
  plugin: "org_internal",
  sub_agent_result: "org_internal",
  developer: "org_internal",
};

export function tierForSource(source: Source): number {
  switch (source) {
    case "system":
    case "agents_md":
    case "claude_md":
    case "developer":
      return 1;
    case "memory":
    case "skill":
      return 2;
    case "retrieval":
    case "plugin":
    case "sub_agent_result":
      return 4;
    case "user":
    case "tool_result":
      return 5;
    default:
      return 5;
  }
}

export function roleToSource(role: string): Source {
  const r = role.toLowerCase();
  if (r === "system") return "system";
  if (r === "developer") return "developer";
  if (r === "assistant" || r === "model" || r === "tool") {
    return "tool_result";
  }
  return "user";
}

export interface MessageLike {
  role: string;
  content: string;
}

export function messageToSegment(
  msg: MessageLike,
  index: number,
  sessionID: string,
): ContextSegment {
  const source = roleToSource(msg.role);
  const tier = tierForSource(source);
  const tokens = countTokens(msg.content);
  const contentHash = segmentHash(
    msg.content,
    `${OPENCODE_PROVENANCE_PREFIX}/${source}`,
  ) as `sha256:${string}`;
  const provenance: ContextSegment["provenance"] = {
    uri: `opencode://session/${sessionID}/messages/${index}`,
    content_hash: contentHash,
    acquired_at: new Date().toISOString(),
    harness_path: `chat.message.parts[${index}]`,
  };
  const passthrough: TransformRecord = {
    kind: "passthrough",
    before_hash: contentHash,
    after_hash: contentHash,
    before_tokens: tokens,
    after_tokens: tokens,
    reason: "opencode.adapter.read-only",
    opaque: false,
  };
  return {
    segment_id: `seg-${sessionID}-msg-${String(index).padStart(4, "0")}`,
    source,
    provenance,
    role_and_priority: {
      tier,
      trust: DEFAULT_TRUST[source],
      label: `${source} message #${index}`,
    },
    sensitivity: DEFAULT_SENSITIVITY[source],
    transforms: [passthrough],
    budget: {
      candidate_tokens: tokens,
      selected_tokens: tokens,
      omitted_tokens: 0,
      tool_schema_tokens: 0,
    },
    pii_policy: "hash-only",
  };
}

export function messagesToSegments(
  messages: MessageLike[],
  sessionID: string,
): ContextSegment[] {
  const out: ContextSegment[] = [];
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i];
    if (!m) continue;
    out.push(messageToSegment(m, i, sessionID));
  }
  return out;
}

export interface SystemPromptInput {
  system: string[];
  sessionID: string;
  model?: { providerID: string; modelID: string } | undefined;
}

export function systemPromptToSegments(
  input: SystemPromptInput,
): ContextSegment[] {
  const out: ContextSegment[] = [];
  for (let i = 0; i < input.system.length; i++) {
    const text = input.system[i] ?? "";
    const tokens = countTokens(text);
    const contentHash = segmentHash(
      text,
      `${OPENCODE_PROVENANCE_PREFIX}/system`,
    ) as `sha256:${string}`;
    const passthrough: TransformRecord = {
      kind: "passthrough",
      before_hash: contentHash,
      after_hash: contentHash,
      before_tokens: tokens,
      after_tokens: tokens,
      reason: "opencode.adapter.system.read-only",
      opaque: false,
    };
    const session = input.sessionID ?? "anon";
    const uri =
      input.model !== undefined
        ? `opencode://session/${session}/system/${input.model.providerID}/${input.model.modelID}#${i}`
        : `opencode://session/${session}/system#${i}`;
    const seg: ContextSegment = {
      segment_id: `seg-${session}-sys-${String(i).padStart(4, "0")}`,
      source: "system",
      provenance: {
        uri,
        content_hash: contentHash,
        acquired_at: new Date().toISOString(),
        harness_path: `experimental.chat.system.transform[${i}]`,
      },
      role_and_priority: {
        tier: 1,
        trust: "system",
        label: `system prompt #${i}`,
      },
      sensitivity: "public",
      transforms: [passthrough],
      budget: {
        candidate_tokens: tokens,
        selected_tokens: tokens,
        omitted_tokens: 0,
        tool_schema_tokens: 0,
      },
      pii_policy: "hash-only",
    };
    out.push(seg);
  }
  return out;
}

export function toolResultToSegment(
  callID: string,
  content: string,
  sessionID: string,
): ContextSegment {
  const tokens = countTokens(content);
  const contentHash = segmentHash(
    content,
    `${OPENCODE_PROVENANCE_PREFIX}/tool_result/${callID}`,
  ) as `sha256:${string}`;
  const passthrough: TransformRecord = {
    kind: "passthrough",
    before_hash: contentHash,
    after_hash: contentHash,
    before_tokens: tokens,
    after_tokens: tokens,
    reason: "opencode.adapter.tool_result.read-only",
    opaque: false,
  };
  return {
    segment_id: `seg-${sessionID}-tool-${callID}`,
    source: "tool_result",
    provenance: {
      uri: `opencode://session/${sessionID}/tool/${callID}`,
      content_hash: contentHash,
      acquired_at: new Date().toISOString(),
      harness_path: `tool.execute.after.callID=${callID}`,
    },
    role_and_priority: {
      tier: tierForSource("tool_result"),
      trust: DEFAULT_TRUST["tool_result"],
      label: `tool result ${callID}`,
    },
    sensitivity: DEFAULT_SENSITIVITY["tool_result"],
    transforms: [passthrough],
    budget: {
      candidate_tokens: tokens,
      selected_tokens: tokens,
      omitted_tokens: 0,
      tool_schema_tokens: 0,
    },
    pii_policy: "hash-only",
  };
}
