export interface CursorModelParam {
    id: string;
    value: string;
}
export interface CursorBaseInput {
    conversation_id: string;
    generation_id: string;
    model: string;
    model_id?: string;
    model_params?: CursorModelParam[];
    hook_event_name: string;
    cursor_version: string;
    workspace_roots: string[];
    user_email?: string | null;
    transcript_path?: string | null;
}
export interface CursorBeforeSubmitPromptInput extends CursorBaseInput {
    hook_event_name: "beforeSubmitPrompt";
    prompt: string;
    /** Optional context attachments the user attached (files, selections). */
    attachments?: Array<{
        kind: string;
        uri?: string;
        text?: string;
    }>;
    /** Cursor may attach a project AGENTS.md / .cursorrules hint here. */
    selection?: {
        file_path: string;
        start: number;
        end: number;
        text: string;
    };
}
export interface CursorPreCompactInput extends CursorBaseInput {
    hook_event_name: "preCompact";
    /** Compaction action Cursor is about to perform. */
    trigger: "auto" | "manual";
    /** Approximate token count BEFORE compaction. */
    pre_tokens: number;
    /** Approximate token count Cursor will compact TO. */
    post_tokens: number;
    /** Free-form reason string emitted by Cursor. */
    reason?: string;
}
export interface CursorStopInput extends CursorBaseInput {
    hook_event_name: "stop";
    /** Final agent status. */
    status: "completed" | "aborted" | "error";
    /** Number of stop-hook invocations so far for this generation. */
    loop_count: number;
}
export interface CursorAfterFileEditInput extends CursorBaseInput {
    hook_event_name: "afterFileEdit";
    file_path: string;
    edits: Array<{
        old_string: string;
        new_string: string;
    }>;
}
export interface CursorBeforeShellExecutionInput extends CursorBaseInput {
    hook_event_name: "beforeShellExecution";
    command: string;
    cwd: string;
    sandbox?: boolean;
}
export interface CursorAfterShellExecutionInput extends CursorBaseInput {
    hook_event_name: "afterShellExecution";
    command: string;
    output: string;
    duration: number;
    sandbox?: boolean;
}
export interface CursorBeforeMCPExecutionInput extends CursorBaseInput {
    hook_event_name: "beforeMCPExecution";
    tool_name: string;
    /** JSON-encoded parameter string (string per Cursor spec). */
    tool_input: string;
    mcp_server_name: string;
    /** HTTP/SSE servers only. */
    mcp_server_url?: string;
    url?: string;
    /** stdio servers only. */
    command?: string;
}
export interface CursorAfterMCPExecutionInput extends CursorBaseInput {
    hook_event_name: "afterMCPExecution";
    tool_name: string;
    /** JSON-encoded parameter string. */
    tool_input: string;
    mcp_server_name: string;
    mcp_server_url?: string;
    /** JSON-encoded result string from the tool. */
    result_json: string;
    duration: number;
}
export interface CursorAfterAgentResponseInput extends CursorBaseInput {
    hook_event_name: "afterAgentResponse";
    text: string;
    /** Optional structured tool calls the agent emitted in this response. */
    tool_calls?: Array<{
        tool_name: string;
        args: string;
        tool_use_id: string;
    }>;
}
export interface CursorAfterAgentThoughtInput extends CursorBaseInput {
    hook_event_name: "afterAgentThought";
    /** Cursor surfaces the internal "thinking" trace (may be redacted). */
    text: string;
}
export interface CursorSubagentStartInput extends CursorBaseInput {
    hook_event_name: "subagentStart";
    subagent_id: string;
    subagent_type: string;
    task: string;
    parent_conversation_id: string;
    tool_call_id: string;
    subagent_model?: string;
    is_parallel_worker?: boolean;
    git_branch?: string;
}
export interface CursorSubagentStopInput extends CursorBaseInput {
    hook_event_name: "subagentStop";
    subagent_type: string;
    status: "completed" | "error" | "aborted";
    task: string;
    description?: string;
    summary?: string;
    duration_ms: number;
    message_count: number;
    tool_call_count: number;
    loop_count: number;
    modified_files?: string[];
    agent_transcript_path?: string | null;
}
/**
 * Discriminated union over all twelve hooks the adapter supports.
 * Cursor fires one CLI invocation per event, so `hook_event_name` is a
 * redundant discriminator (also present in CLI `--hook` flag).
 */
export type CursorHookInput = CursorBeforeSubmitPromptInput | CursorPreCompactInput | CursorStopInput | CursorAfterFileEditInput | CursorBeforeShellExecutionInput | CursorAfterShellExecutionInput | CursorBeforeMCPExecutionInput | CursorAfterMCPExecutionInput | CursorAfterAgentResponseInput | CursorAfterAgentThoughtInput | CursorSubagentStartInput | CursorSubagentStopInput;
/**
 * The closed set of hook names this adapter understands. Anything outside
 * this set is logged as a warning and dropped (the adapter never refuses
 * to process — it is strictly read-only and must not break Cursor's flow).
 */
export declare const SUPPORTED_HOOKS: readonly ["beforeSubmitPrompt", "preCompact", "stop", "afterFileEdit", "beforeShellExecution", "afterShellExecution", "beforeMCPExecution", "afterMCPExecution", "afterAgentResponse", "afterAgentThought", "subagentStart", "subagentStop"];
export type SupportedHookName = (typeof SUPPORTED_HOOKS)[number];
export declare function isSupportedHookName(name: unknown): name is SupportedHookName;
//# sourceMappingURL=hook_types.d.ts.map