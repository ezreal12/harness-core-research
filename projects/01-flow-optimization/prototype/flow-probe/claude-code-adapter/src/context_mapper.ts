/*
 * context_mapper.ts — map Claude Code context-source vocabulary to the
 * FlowProbe v1 `$defs/Source` enum.
 *
 * FlowProbe source enum (see schema/flowprobe.schema.json §$defs/Source):
 *   user | system | skill | agents_md | claude_md | memory | retrieval |
 *   tool_result | plugin | sub_agent_result | developer
 *
 * Claude Code surfaces context through:
 *   - CLAUDE.md file content embedded by Claude Code at session start
 *     → claude_md
 *   - user prompt text typed in the REPL
 *     → user
 *   - tool_result / Bash output / Read output
 *     → tool_result
 *   - sub-agent transcripts injected after SubagentStop
 *     → sub_agent_result
 *   - permission / plan system messages
 *     → system
 *
 * The mapper is intentionally tiny and pure so it can be unit-tested with
 * the simple "Claude Code term → FlowProbe term" table.
 */
import type { Source } from "../../schema/src/types.js";

const CLAUDE_CODE_TO_FLOWPROBE: Record<string, Source> = {
  "CLAUDE.md": "claude_md",
  "user": "user",
  "assistant": "system",
  "tool_result": "tool_result",
  "system": "system",
  "permission": "system",
  "plan": "system",
  "memory": "memory",
  "skill": "skill",
  "developer": "developer",
  "sub_agent_result": "sub_agent_result",
  "plugin": "plugin",
};

/**
 * Translate a Claude Code context-source label to a FlowProbe Source.
 * Unknown labels fall back to "system" so the adapter never crashes on an
 * unfamiliar value.
 */
export function toFlowProbeSource(claudeCodeSource: string): Source {
  if (Object.prototype.hasOwnProperty.call(CLAUDE_CODE_TO_FLOWPROBE, claudeCodeSource)) {
    return CLAUDE_CODE_TO_FLOWPROBE[claudeCodeSource]!;
  }
  return "system";
}

/**
 * The closed mapping table. Exposed for tests so we can assert each entry
 * without poking at the private map.
 */
export const CLAUDE_CODE_SOURCE_MAPPING: Readonly<Record<string, Source>> =
  CLAUDE_CODE_TO_FLOWPROBE;
