const CLAUDE_CODE_TO_FLOWPROBE = {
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
export function toFlowProbeSource(claudeCodeSource) {
    if (Object.prototype.hasOwnProperty.call(CLAUDE_CODE_TO_FLOWPROBE, claudeCodeSource)) {
        return CLAUDE_CODE_TO_FLOWPROBE[claudeCodeSource];
    }
    return "system";
}
/**
 * The closed mapping table. Exposed for tests so we can assert each entry
 * without poking at the private map.
 */
export const CLAUDE_CODE_SOURCE_MAPPING = CLAUDE_CODE_TO_FLOWPROBE;
//# sourceMappingURL=context_mapper.js.map