/*
 * context_mapper.ts — Pi AgentContext → FlowProbe ContextSegment[].
 *
 * Per references/round-1/02-pi-recon.md §3–§6 and 01-manifest-schema-v1.md §3,
 * each segment must carry:
 *   - source            (enum: user | system | skill | agents_md | claude_md |
 *                                memory | retrieval | tool_result | developer)
 *   - provenance        (uri, content_hash, acquired_at, harness_path)
 *   - role_and_priority (tier, trust, label)
 *   - sensitivity       (public | personal | org_internal | secret | regulated)
 *   - transforms        (always [] at discovery time — passthrough)
 *   - budget            (candidate / selected / omitted / tool_schema_tokens)
 *   - pii_policy        (per-segment override; default derived from sensitivity)
 *
 * Tier table (per recon §6 / task spec):
 *   system root = 1, AGENTS.md = 2, skill = 3, memory = 4,
 *   user = 5, tool_result = 7, volatile = 9.
 *
 * Sensitivity defaults (per task spec):
 *   system → public, user / tool_result → personal, memory → secret.
 *
 * The mapper is purely structural — it never inspects message content for
 * semantics (the LLM does that). Its job is to surface every discrete
 * "piece of context" the harness assembled for the LLM, in a form the
 * 14-event manifest can record.
 */

import { canonicalize, type JsonValue } from "../../common/src/canonical_json.js";
import { segmentHash } from "../../common/src/hash.js";
import { countTokens } from "../../common/src/token_counter.js";
import type {
  ContextSegment,
  PiiPolicy,
  Sensitivity,
  Source,
} from "../../schema/src/types.js";
import type {
  PiAgentContext,
  PiAgentMessage,
  PiAssistantMessage,
  PiContextFile,
  PiSkill,
  PiSystemPromptOptions,
  PiToolResultMessage,
  PiUserMessage,
} from "./pi_types.js";

const ISO_NOW = (): string => new Date().toISOString();

interface SegmentInput {
  readonly source: Source;
  readonly uri: string;
  readonly content: string;
  readonly tier: number;
  readonly trust: ContextSegment["role_and_priority"]["trust"];
  readonly label: string;
  readonly sensitivity: Sensitivity;
  readonly piiPolicy: PiiPolicy;
  readonly harnessPath: string;
  readonly acquiredAt?: string;
}

const DEFAULT_PII_BY_SENSITIVITY: Record<Sensitivity, PiiPolicy> = {
  public: "unrestricted",
  personal: "hash-only",
  org_internal: "aggregate-only",
  secret: "local-only",
  regulated: "local-only",
};

function defaultPiiFor(s: Sensitivity): PiiPolicy {
  return DEFAULT_PII_BY_SENSITIVITY[s];
}

function emptyBudget(content: string): ContextSegment["budget"] {
  const candidate = countTokens(content);
  return {
    candidate_tokens: candidate,
    selected_tokens: candidate,
    omitted_tokens: 0,
    tool_schema_tokens: 0,
  };
}

function buildSegment(input: SegmentInput, segmentId: string): ContextSegment {
  const content_hash = segmentHash(input.content, input.source);
  const provenance: ContextSegment["provenance"] = {
    uri: input.uri,
    content_hash,
    acquired_at: input.acquiredAt ?? ISO_NOW(),
    harness_path: input.harnessPath,
  };
  return {
    segment_id: segmentId,
    source: input.source,
    provenance,
    role_and_priority: {
      tier: input.tier,
      trust: input.trust,
      label: input.label,
    },
    sensitivity: input.sensitivity,
    transforms: [],
    budget: emptyBudget(input.content),
    pii_policy: input.piiPolicy,
  };
}

function userTextFromContent(content: PiUserMessage["content"]): string {
  if (typeof content === "string") return content;
  return content
    .filter((b): b is { type: "text"; text: string } => b.type === "text")
    .map((b) => b.text)
    .join("\n");
}

function toolResultText(content: PiToolResultMessage["content"]): string {
  if (typeof content === "string") return content;
  return content
    .filter((b): b is { type: "text"; text: string } => b.type === "text")
    .map((b) => b.text)
    .join("\n");
}

function assistantSummary(msg: PiAssistantMessage): string {
  const parts: string[] = [];
  for (const b of msg.content) {
    if (b.type === "text") parts.push(b.text);
    else if (b.type === "thinking") parts.push(`[thinking] ${b.thinking}`);
    else if (b.type === "tool_use")
      parts.push(`[tool_use:${b.name}]`);
  }
  return parts.join("\n");
}

function isUserMessage(m: PiAgentMessage): m is PiUserMessage {
  return m.role === "user";
}

function isAssistantMessage(m: PiAgentMessage): m is PiAssistantMessage {
  return m.role === "assistant";
}

function isToolResultMessage(m: PiAgentMessage): m is PiToolResultMessage {
  return m.role === "toolResult";
}

function basename(path: string): string {
  const idx = path.lastIndexOf("/");
  return idx >= 0 ? path.slice(idx + 1) : path;
}

function classifyContextFile(
  path: string,
): "agents_md" | "claude_md" | "system" {
  const name = basename(path).toLowerCase();
  if (name === "agents.md" || name === "agents.override.md" || name === "agents.md.md") {
    return "agents_md";
  }
  if (name === "claude.md") return "claude_md";
  return "system";
}

function systemFileSource(
  path: string,
): { source: Source; tier: number } {
  const kind = classifyContextFile(path);
  if (kind === "agents_md") return { source: "agents_md", tier: 2 };
  if (kind === "claude_md") return { source: "claude_md", tier: 2 };
  return { source: "system", tier: 1 };
}

/**
 * Extract a stable id for a context file based on its path. Files with the
 * same path share the segment_id across sessions (path-based identity); the
 * content_hash in provenance differentiates versions.
 */
function fileSegmentId(path: string, prefix: string): string {
  const safe = path.replace(/[^a-zA-Z0-9._-]+/g, "_");
  return `seg-${prefix}-${safe}`;
}

function contextFileSegment(
  file: PiContextFile,
  index: number,
): ContextSegment {
  const { source, tier } = systemFileSource(file.path);
  const kind = classifyContextFile(file.path);
  const trust: ContextSegment["role_and_priority"]["trust"] =
    file.trust === "untrusted" ? "untrusted" : "system";
  const sensitivity: Sensitivity =
    file.trust === "untrusted" ? "personal" : "public";
  const label =
    kind === "agents_md"
      ? `AGENTS.md (${basename(file.path)})`
      : kind === "claude_md"
        ? `CLAUDE.md (${basename(file.path)})`
        : `system file ${basename(file.path)}`;
  return buildSegment(
    {
      source,
      uri: `file://${file.path}`,
      content: file.content,
      tier,
      trust,
      label,
      sensitivity,
      piiPolicy: defaultPiiFor(sensitivity),
      harnessPath: `pi.resource_loader.${kind}#${index}`,
    },
    fileSegmentId(file.path, kind),
  );
}

function skillSegment(skill: PiSkill, index: number): ContextSegment {
  const sensitivity: Sensitivity = "public";
  return buildSegment(
    {
      source: "skill",
      uri: `skill://${skill.name}`,
      content: skill.content,
      tier: 3,
      trust: "system",
      label: `skill:${skill.name}`,
      sensitivity,
      piiPolicy: defaultPiiFor(sensitivity),
      harnessPath: `pi.resource_loader.skill#${index}`,
    },
    `seg-skill-${skill.name.replace(/[^a-zA-Z0-9._-]+/g, "_")}`,
  );
}

function systemPromptSegment(
  systemPrompt: string,
  options: PiSystemPromptOptions | undefined,
): ContextSegment {
  // The harness-built system prompt is a separate segment from the source
  // files (those are emitted as their own segments above). It is treated
  // as volatile (tier 9) for the purposes of cache-break analysis since
  // it changes every turn when tools or skills are added/removed.
  const sensitivity: Sensitivity = "public";
  const content = systemPrompt;
  const label = options?.customPrompt
    ? "system prompt (custom)"
    : "system prompt (default)";
  return buildSegment(
    {
      source: "system",
      uri: "pi://system-prompt",
      content,
      tier: 9,
      trust: "system",
      label,
      sensitivity,
      piiPolicy: defaultPiiFor(sensitivity),
      harnessPath: "pi.system_prompt.buildSystemPrompt#0",
    },
    "seg-system-prompt",
  );
}

function userMessageSegment(
  msg: PiUserMessage,
  index: number,
): ContextSegment {
  const content = userTextFromContent(msg.content);
  const sensitivity: Sensitivity = "personal";
  return buildSegment(
    {
      source: "user",
      uri: `pi://messages/user#${index}`,
      content,
      tier: 5,
      trust: "user",
      label: `user message #${index + 1}`,
      sensitivity,
      piiPolicy: defaultPiiFor(sensitivity),
      harnessPath: `pi.agent.messages#${index}`,
      acquiredAt: msg.timestamp,
    },
    `seg-user-${index.toString().padStart(4, "0")}`,
  );
}

function toolResultSegment(
  msg: PiToolResultMessage,
  index: number,
): ContextSegment {
  const content = toolResultText(msg.content);
  const sensitivity: Sensitivity = "personal";
  return buildSegment(
    {
      source: "tool_result",
      uri: `pi://messages/toolResult#${index}`,
      content,
      tier: 7,
      trust: "tool",
      label: `${msg.toolName} result`,
      sensitivity,
      piiPolicy: defaultPiiFor(sensitivity),
      harnessPath: `pi.agent.messages#${index}`,
      acquiredAt: msg.timestamp,
    },
    `seg-tool-result-${index.toString().padStart(4, "0")}`,
  );
}

function memorySegmentFromHistory(
  messages: readonly PiAgentMessage[],
): ContextSegment | null {
  // Pi has no native memory subsystem (pi-recon §10 Q5). We synthesize a
  // "memory" segment from prior assistant turns when an explicit
  // `AGENTS.md` does not exist, so the manifest still surfaces a stable
  // project-facts carrier at tier 4.
  const assistants = messages.filter(isAssistantMessage);
  if (assistants.length === 0) return null;
  const summary = assistants.map(assistantSummary).join("\n\n");
  if (summary.trim().length === 0) return null;
  const sensitivity: Sensitivity = "secret";
  return buildSegment(
    {
      source: "memory",
      uri: "pi://memory/session-history",
      content: summary,
      tier: 4,
      trust: "system",
      label: "session history (synthesized memory)",
      sensitivity,
      piiPolicy: defaultPiiFor(sensitivity),
      harnessPath: "pi.session_manager.synthesized#0",
    },
    "seg-memory-session-history",
  );
}

/**
 * Extract every discrete context piece assembled by Pi into a flat
 * ContextSegment[] suitable for emitting via `context_discovered` /
 * `model_requested`.
 *
 * Ordering (matches recon §4 stack order, top → bottom of the system
 * prompt; user/tool content after that):
 *   1. SYSTEM.md / customPrompt       → source=system,    tier=1
 *   2. AGENTS.md / CLAUDE.md files    → source=agents_md, tier=2
 *   3. skills                         → source=skill,     tier=3
 *   4. synthesized memory (if any)    → source=memory,    tier=4
 *   5. user messages                  → source=user,      tier=5
 *   6. tool result messages           → source=tool_result, tier=7
 *   7. final assembled system prompt  → source=system,    tier=9 (volatile)
 *
 * The returned array contains NO duplicates; each file path / message index
 * yields exactly one segment. Segment ids are deterministic in their inputs
 * so byte-stable replay is possible.
 */
export function mapAgentContextToSegments(
  agentCtx: PiAgentContext,
): ContextSegment[] {
  const segments: ContextSegment[] = [];
  const opts = agentCtx.systemPromptOptions;

  // (1) SYSTEM.md / customPrompt (Pi path: ~/.pi/agent/SYSTEM.md or .pi/SYSTEM.md).
  if (opts?.customPrompt && opts.customPrompt.length > 0) {
    segments.push(
      buildSegment(
        {
          source: "system",
          uri: "file://SYSTEM.md",
          content: opts.customPrompt,
          tier: 1,
          trust: "system",
          label: "SYSTEM.md (customPrompt)",
          sensitivity: "public",
          piiPolicy: "unrestricted",
          harnessPath: "pi.resource_loader.SYSTEM.md#0",
        },
        "seg-system-custom",
      ),
    );
  }

  // (2) AGENTS.md / CLAUDE.md files, one segment per file.
  const ctxFiles = opts?.contextFiles ?? [];
  ctxFiles.forEach((f, i) => segments.push(contextFileSegment(f, i)));

  // (3) skills.
  const skills = opts?.skills ?? agentCtx.availableSkills ?? [];
  skills.forEach((s, i) => segments.push(skillSegment(s, i)));

  // (4) synthesized memory (assistant history summary).
  const messages = agentCtx.messages ?? [];
  const mem = memorySegmentFromHistory(messages);
  if (mem) segments.push(mem);

  // (5) user messages + (6) tool result messages, in order they appear.
  messages.forEach((m, i) => {
    if (isUserMessage(m)) segments.push(userMessageSegment(m, i));
    else if (isToolResultMessage(m)) segments.push(toolResultSegment(m, i));
    // assistant / custom / bashExecution / branchSummary / compactionSummary
    // are intentionally collapsed into the synthesized-memory segment
    // above rather than emitted individually — Pi treats them as opaque
    // for cache purposes (recon §2.3 #2).
  });

  // (7) final assembled system prompt, emitted last so cache analysis can
  // observe the post-build delta against the source-file segments above.
  if (agentCtx.systemPrompt && agentCtx.systemPrompt.length > 0) {
    segments.push(systemPromptSegment(agentCtx.systemPrompt, opts));
  }

  return segments;
}

/**
 * Convenience helper used by `model_requested` instrumentation: hash the
 * joined content of the system prompt + tools schema for the `system_prompt_hash`
 * field, which `model_requested` carries directly.
 */
export function hashSystemPromptForRequest(
  agentCtx: PiAgentContext,
): string {
  const parts: JsonValue[] = [];
  if (agentCtx.systemPrompt) parts.push(agentCtx.systemPrompt);
  const tools = agentCtx.tools ?? [];
  for (const t of tools) {
    parts.push({ name: t.name, parameters: t.parameters });
  }
  return segmentHash(canonicalize(parts), "pi/system+tools");
}
