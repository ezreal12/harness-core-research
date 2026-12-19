/*
 * hook_types.ts — TypeScript types for Cursor Hooks API payloads.
 *
 * Cursor's closed-source IDE exposes its agent-loop to third-party scripts via
 * the `.cursor/hooks.json` protocol documented at:
 *   https://cursor.com/docs/hooks
 *
 * Each hook receives a JSON object on stdin with `hook_event_name` set to the
 * matching hook name. The script must exit 0 on success, 2 to block the action,
 * or any other code to fail-open. JSON on stdout is consumed by Cursor on the
 * few hooks that return a structured response (`stop`, `subagentStop`,
 * `beforeShellExecution`, `beforeMCPExecution`, `postToolUse`, `subagentStart`).
 *
 * Every payload carries a COMMON BASE block documented as "Input (all hooks)":
 *   conversation_id, generation_id, model, hook_event_name, cursor_version,
 *   workspace_roots, transcript_path
 * and a few optional fields: model_id, model_params, user_email.
 *
 * The hook-specific shapes below mirror the published Cursor docs as of
 * 2026-08. We keep them structurally loose (additional fields allowed) so
 * that minor upstream additions do not break the adapter.
 */
/**
 * The closed set of hook names this adapter understands. Anything outside
 * this set is logged as a warning and dropped (the adapter never refuses
 * to process — it is strictly read-only and must not break Cursor's flow).
 */
export const SUPPORTED_HOOKS = [
    "beforeSubmitPrompt",
    "preCompact",
    "stop",
    "afterFileEdit",
    "beforeShellExecution",
    "afterShellExecution",
    "beforeMCPExecution",
    "afterMCPExecution",
    "afterAgentResponse",
    "afterAgentThought",
    "subagentStart",
    "subagentStop",
];
export function isSupportedHookName(name) {
    return typeof name === "string" && SUPPORTED_HOOKS.includes(name);
}
//# sourceMappingURL=hook_types.js.map