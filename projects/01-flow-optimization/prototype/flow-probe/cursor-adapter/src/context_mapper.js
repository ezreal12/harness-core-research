/*
 * context_mapper.ts — map Cursor's context-source vocabulary to the
 * FlowProbe v1 `$defs/Source` enum.
 *
 * FlowProbe source enum (see schema/flowprobe.schema.json §$defs/Source):
 *   user | system | skill | agents_md | claude_md | memory | retrieval |
 *   tool_result | plugin | sub_agent_result | developer
 *
 * Cursor exposes context through:
 *   - "AGENTS.md" file content embedded by Cursor at session start
 *     → agents_md
 *   - "codebase" retrieval snippets from Cursor's code retrieval
 *     → retrieval
 *   - "selection" — text the user selected in the editor (platform-injected)
 *     → system
 *   - "toolResult" — output of a previous tool call
 *     → tool_result
 *   - "chatHistory" — past user/assistant messages
 *     → user
 *
 * The mapper is intentionally tiny and pure so it can be unit-tested with
 * the simple "Cursor term → FlowProbe term" table the deliverable asks for.
 */
const CURSOR_TO_FLOWPROBE = {
    "AGENTS.md": "agents_md",
    "codebase": "retrieval",
    "selection": "system",
    "toolResult": "tool_result",
    "chatHistory": "user",
    "skill": "skill",
    "memory": "memory",
    "developer": "developer",
    "plugin": "plugin",
};
/**
 * Translate a Cursor-native source label to a FlowProbe Source. Unknown
 * labels fall back to "system" (the most generic, vendor-attributed
 * channel) so the adapter never crashes on an unfamiliar value.
 */
export function toFlowProbeSource(cursorSource) {
    if (Object.prototype.hasOwnProperty.call(CURSOR_TO_FLOWPROBE, cursorSource)) {
        return CURSOR_TO_FLOWPROBE[cursorSource];
    }
    return "system";
}
/**
 * The closed mapping table the deliverable requires. Exposed for tests
 * so we can assert each entry without poking at the private map.
 */
export const CURSOR_SOURCE_MAPPING = CURSOR_TO_FLOWPROBE;
//# sourceMappingURL=context_mapper.js.map