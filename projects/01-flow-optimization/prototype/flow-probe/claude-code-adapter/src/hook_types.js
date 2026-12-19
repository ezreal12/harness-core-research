/*
 * hook_types.ts — TypeScript types for Claude Code hook payloads.
 *
 * Claude Code's CLI exposes its agent loop to third-party scripts via the
 * `~/.claude/settings.json` (or `<workspace>/.claude/settings.json`)
 * `hooks` configuration documented at:
 *   https://code.claude.com/docs/en/hooks
 *
 * Each hook receives a JSON object on stdin describing the event. The
 * script must exit 0 to allow the action (or print JSON to stdout on
 * `PreToolUse` / `UserPromptSubmit` to inject context / block).
 *
 * For FlowProbe purposes we are STRICTLY OBSERVATIONAL: we ignore any
 * stdout the hook emits. The adapter exits 0 unconditionally and never
 * sends `continue: false` / `decision: "block"` back to Claude Code.
 *
 * Every payload carries a COMMON BASE block:
 *   session_id, transcript_path, cwd, permission_mode, hook_event_name
 * plus optional context (env vars etc.). The hook-specific shapes below
 * mirror the public Claude Code docs as of 2026-08 and are kept
 * structurally loose (additional fields allowed) so minor upstream
 * additions do not break the adapter.
 */
/**
 * The closed set of hook names this adapter understands. Anything outside
 * this set is logged as a warning and dropped (the adapter never refuses
 * to process — it is strictly read-only and must not break Claude Code).
 */
export const SUPPORTED_HOOKS = [
    "SessionStart",
    "UserPromptSubmit",
    "PreToolUse",
    "PostToolUse",
    "PostToolUseFailure",
    "PreCompact",
    "SessionEnd",
    "Notification",
    "Stop",
    "SubagentStop",
];
export function isSupportedHookName(name) {
    return (typeof name === "string" &&
        SUPPORTED_HOOKS.includes(name));
}
//# sourceMappingURL=hook_types.js.map