export type SessionStartSource = "startup" | "resume" | "clear" | "compact" | "fork";
export interface SessionStartInput {
    session_id: string;
    transcript_path: string;
    cwd: string;
    permission_mode: string;
    hook_event_name: "SessionStart";
    source: SessionStartSource;
    model?: string;
    agent_type?: string;
    env?: Record<string, string>;
}
export interface UserPromptSubmitInput {
    session_id: string;
    transcript_path: string;
    cwd: string;
    permission_mode: string;
    hook_event_name: "UserPromptSubmit";
    prompt: string;
    attachments?: unknown[];
    env?: Record<string, string>;
}
export interface PreToolUseInput {
    session_id: string;
    transcript_path: string;
    cwd: string;
    permission_mode: string;
    hook_event_name: "PreToolUse";
    tool_name: string;
    tool_input?: Record<string, unknown>;
    tool_call_id?: string;
    env?: Record<string, string>;
}
export interface PostToolUseInput {
    session_id: string;
    transcript_path: string;
    cwd: string;
    permission_mode: string;
    hook_event_name: "PostToolUse";
    tool_name: string;
    tool_input?: Record<string, unknown>;
    tool_response?: unknown;
    tool_call_id?: string;
    env?: Record<string, string>;
}
export interface PostToolUseFailureInput {
    session_id: string;
    transcript_path: string;
    cwd: string;
    permission_mode: string;
    hook_event_name: "PostToolUseFailure";
    tool_name: string;
    tool_input?: Record<string, unknown>;
    error?: string;
    is_interrupt?: boolean;
    tool_call_id?: string;
    env?: Record<string, string>;
}
export interface PreCompactInput {
    session_id: string;
    transcript_path: string;
    cwd: string;
    permission_mode: string;
    hook_event_name: "PreCompact";
    trigger: "manual" | "auto";
    custom_instructions?: string;
    env?: Record<string, string>;
}
export interface SessionEndInput {
    session_id: string;
    transcript_path: string;
    cwd: string;
    permission_mode: string;
    hook_event_name: "SessionEnd";
    reason: "clear" | "logout" | "prompt_input_exit" | "other";
    env?: Record<string, string>;
}
export interface NotificationInput {
    session_id: string;
    transcript_path: string;
    cwd: string;
    permission_mode: string;
    hook_event_name: "Notification";
    notification_type?: string;
    title?: string;
    message?: string;
    env?: Record<string, string>;
}
export interface StopInput {
    session_id: string;
    transcript_path: string;
    cwd: string;
    permission_mode: string;
    hook_event_name: "Stop";
    env?: Record<string, string>;
}
export interface SubagentStopInput {
    session_id: string;
    transcript_path: string;
    cwd: string;
    permission_mode: string;
    hook_event_name: "SubagentStop";
    agent_id: string;
    agent_type: string;
    agent_transcript_path?: string;
    env?: Record<string, string>;
}
export type ClaudeCodeHookInput = SessionStartInput | UserPromptSubmitInput | PreToolUseInput | PostToolUseInput | PostToolUseFailureInput | PreCompactInput | SessionEndInput | NotificationInput | StopInput | SubagentStopInput;
/**
 * The closed set of hook names this adapter understands. Anything outside
 * this set is logged as a warning and dropped (the adapter never refuses
 * to process — it is strictly read-only and must not break Claude Code).
 */
export declare const SUPPORTED_HOOKS: readonly ["SessionStart", "UserPromptSubmit", "PreToolUse", "PostToolUse", "PostToolUseFailure", "PreCompact", "SessionEnd", "Notification", "Stop", "SubagentStop"];
export type SupportedHookName = (typeof SUPPORTED_HOOKS)[number];
export declare function isSupportedHookName(name: unknown): name is SupportedHookName;
//# sourceMappingURL=hook_types.d.ts.map